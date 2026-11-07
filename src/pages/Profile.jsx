import { Link, useParams, useSearchParams } from "react-router-dom";
import QuestionCard from "../components/QuestionCard.jsx";
import NotFound from "./NotFound.jsx";
import { useStore } from "../store.jsx";
import { timeAgo, useTitle } from "../lib.js";
import { Avatar } from "../components/ui.jsx";

export default function Profile() {
  const { handle } = useParams();
  const { questions, answers, getUser, answerLikes, resetDemo, session } = useStore();
  const [params, setParams] = useSearchParams();
  const user = getUser(handle);
  const tab = params.get("tab") === "answers" ? "answers" : "questions";
  useTitle(user ? user.name : "Not found");
  if (!user) return <NotFound />;

  const mine = handle === session;
  const asked = questions.filter((q) => q.author === handle);
  const given = answers.filter((a) => a.author === handle);

  return (
    <>
      <section className="pagehead dotted">
        <div className="container profile">
          <Avatar user={user} size={96} />
          <div>
            <h1>{user.name}</h1>
            <p className="lead">{user.role}</p>
            <p className="bio">{user.bio}</p>
            {mine && (
              <Link to="/profile/edit" className="btn btn--ghost btn--sm profile__edit">
                Edit profile
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="tabs" role="tablist">
          <button
            role="tab"
            aria-selected={tab === "questions"}
            className={tab === "questions" ? "on" : ""}
            onClick={() => setParams({})}
          >
            {asked.length} Questions
          </button>
          <button
            role="tab"
            aria-selected={tab === "answers"}
            className={tab === "answers" ? "on" : ""}
            onClick={() => setParams({ tab: "answers" })}
          >
            {given.length} Answers
          </button>
        </div>

        {tab === "questions" ? (
          asked.length ? (
            <div className="threads">
              {asked.map((q) => (
                <QuestionCard key={q.id} q={q} manage={mine} />
              ))}
            </div>
          ) : (
            <p className="empty">No questions yet.</p>
          )
        ) : (
          <div className="threads">
            {given.map((a) => {
              const q = questions.find((x) => x.id === a.questionId);
              if (!q) return null;
              const asker = getUser(q.author);
              const likes = answerLikes(a);
              return (
                <article key={a.id} className="thread">
                  <div className="msg">
                    <Avatar user={asker} />
                    <div className="bubble bubble--q">
                      <h3>
                        <Link to={`/question/${q.id}`} className="thread__link">
                          {q.title}
                        </Link>
                      </h3>
                      <p className="by">
                        <span>{asker.name}</span>
                      </p>
                    </div>
                  </div>
                  <div className="msg msg--a">
                    <Avatar user={user} size={32} />
                    <div className="bubble bubble--a">
                      <p className="by">
                        <span>{user.name}</span>
                        <time>
                          {timeAgo(a.createdAt)}
                          {a.editedAt ? " (edited)" : ""}
                        </time>
                      </p>
                      {a.body}
                      <span className="likes">
                        {likes} {likes === 1 ? "like" : "likes"}
                        {q.acceptedAnswerId === a.id ? ", best answer" : ""}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
            {given.length === 0 && <p className="empty">No answers yet.</p>}
          </div>
        )}

        {mine && (
          <button
            className="btn btn--ghost reset"
            onClick={() => window.confirm("Reset all demo data?") && resetDemo()}
          >
            Reset demo data
          </button>
        )}
      </section>
    </>
  );
}
