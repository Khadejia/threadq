import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import QuestionCard from "../components/QuestionCard.jsx";
import { Back, Heart } from "../components/Icons.jsx";
import NotFound from "./NotFound.jsx";
import { useGuard, useStore } from "../store.jsx";
import { formatCount, timeAgo, useTitle } from "../lib.js";
import { Avatar, LikeButton, SaveButton, Tags } from "../components/ui.jsx";

export default function Question() {
  const { id } = useParams();
  const navigate = useNavigate();
  const s = useStore();
  const guard = useGuard();
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState("");
  const q = s.questions.find((x) => String(x.id) === id);
  useTitle(q ? q.title : "Not found");
  if (!q) return <NotFound />;

  const author = s.getUser(q.author);
  const me = s.session ? s.getUser(s.session) : null;
  const isOwner = q.author === s.session;
  const list = s.rankedAnswers(q);
  const related = s.questions
    .filter((x) => x.id !== q.id && x.tags.some((t) => q.tags.includes(t)))
    .slice(0, 3);

  const submit = (e) => {
    e.preventDefault();
    if (text.trim().length < 10)
      return setError("Write at least 10 characters so your answer is useful.");
    s.addAnswer(q.id, text.trim());
    setText("");
    setError("");
  };
  const startEdit = (a) => {
    setEditing(a.id);
    setDraft(a.body);
  };
  const saveEdit = (e) => {
    e.preventDefault();
    if (draft.trim().length < 10) return;
    s.updateAnswer(editing, draft.trim());
    setEditing(null);
  };

  return (
    <div className="container detail">
      <div>
        <Link to="/" className="back">
          <Back /> Back to trending
        </Link>

        <div className="msg msg--lg">
          <Avatar user={author} size={48} />
          <div className="bubble bubble--q bubble--lg">
            <Tags tags={q.tags} link />
            {q.requestedTopic && <p className="note">New topic requested: {q.requestedTopic}</p>}
            <h1>{q.title}</h1>
            <p className="prose">{q.body}</p>
            <p className="by">
              <Link to={`/u/${author.handle}`}>{author.name}</Link>
              <time>
                {timeAgo(q.createdAt)}
                {q.editedAt ? " (edited)" : ""}
              </time>
              <span>{formatCount(q.views)} views</span>
            </p>
          </div>
        </div>
        <div className="actions">
          <LikeButton question={q} />
          <SaveButton question={q} />
          {isOwner && (
            <Link to={`/question/${q.id}/edit`} className="action">
              Edit
            </Link>
          )}
          {isOwner && (
            <button
              className="action action--danger"
              onClick={() =>
                window.confirm("Delete this question and all its answers?") &&
                (s.deleteQuestion(q.id), navigate("/"))
              }
            >
              Delete
            </button>
          )}
        </div>

        <h2 className="h-sub">
          {list.length} {list.length === 1 ? "answer" : "answers"}
        </h2>
        <div className="replies">
          {list.map((a, i) => {
            const u = s.getUser(a.author);
            const mine = a.author === s.session;
            const best = q.acceptedAnswerId === a.id;
            const likes = s.answerLikes(a);
            const liked = s.likedAnswers.includes(a.id);
            const badge = best ? "Best answer" : i === 0 && likes > 0 ? "Top answer" : "";
            return (
              <div key={a.id} className="msg msg--a">
                <Avatar user={u} size={40} />
                <div className={`bubble bubble--a ${best ? "is-best" : ""}`}>
                  {badge && (
                    <p className="badge">
                      {badge}
                      {best && " (chosen by the asker)"}
                    </p>
                  )}
                  <p className="by">
                    <Link to={`/u/${u.handle}`}>{u.name}</Link>
                    <time>
                      {timeAgo(a.createdAt)}
                      {a.editedAt ? " (edited)" : ""}
                    </time>
                  </p>
                  {editing === a.id ? (
                    <form onSubmit={saveEdit} className="inline-edit">
                      <label htmlFor={`edit-${a.id}`} className="sr">
                        Edit your answer
                      </label>
                      <textarea
                        id={`edit-${a.id}`}
                        rows={4}
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                      />
                      <div className="row">
                        <button className="btn btn--primary btn--sm" type="submit">
                          Save
                        </button>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => setEditing(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <p className="prose">{a.body}</p>
                  )}
                  <div className="answer-actions">
                    {mine ? (
                      <span className="mini mini--static">
                        <Heart /> {likes} {likes === 1 ? "like" : "likes"}
                      </span>
                    ) : (
                      <button
                        className={`mini ${liked ? "is-on" : ""}`}
                        aria-pressed={liked}
                        onClick={guard(() => s.toggleAnswerLike(a.id))}
                      >
                        <Heart filled={liked} /> {likes} {likes === 1 ? "like" : "likes"}
                      </button>
                    )}
                    {isOwner && !mine && (
                      <button
                        className={`mini ${best ? "is-on" : ""}`}
                        aria-pressed={best}
                        onClick={() => s.acceptAnswer(q.id, a.id)}
                      >
                        {best ? "Best answer" : "Mark as best"}
                      </button>
                    )}
                    {mine && editing !== a.id && (
                      <button className="mini" onClick={() => startEdit(a)}>
                        Edit
                      </button>
                    )}
                    {mine && (
                      <button
                        className="mini mini--danger"
                        onClick={() =>
                          window.confirm("Delete your answer?") && s.deleteAnswer(a.id)
                        }
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {list.length === 0 && <p className="empty">No answers yet. Be the first to help.</p>}
        </div>

        {me ? (
          <form className="composer" onSubmit={submit} noValidate>
            <label htmlFor="answer">Reply as {me.name}</label>
            <textarea
              id="answer"
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              aria-invalid={!!error}
              aria-describedby={error ? "answer-err" : undefined}
              placeholder="Share what worked for you"
            />
            {error && (
              <p id="answer-err" className="error" role="alert">
                {error}
              </p>
            )}
            <button className="btn btn--primary" type="submit">
              Post answer
            </button>
          </form>
        ) : (
          <div className="composer composer--login">
            <p>Log in to reply to this question.</p>
            <Link to="/login" state={{ from: `/question/${q.id}` }} className="btn btn--primary">
              Log in
            </Link>
          </div>
        )}
      </div>

      {related.length > 0 && (
        <aside aria-label="Related questions">
          <h2 className="h-sub">Related</h2>
          <div className="threads threads--tight">
            {related.map((r) => (
              <QuestionCard key={r.id} q={r} />
            ))}
          </div>
        </aside>
      )}
    </div>
  );
}
