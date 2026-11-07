import { Link } from "react-router-dom";
import { useStore } from "../store.jsx";
import { formatCount, snippet, timeAgo } from "../lib.js";
import { Avatar, Tags } from "./ui.jsx";

export default function QuestionCard({ q, manage = false }) {
  const { getUser, rankedAnswers, answerLikes, likeCount, deleteQuestion } = useStore();
  const author = getUser(q.author);
  const list = rankedAnswers(q);
  const top = list[0];
  const topLikes = top ? answerLikes(top) : 0;
  const label = !top
    ? ""
    : q.acceptedAnswerId === top.id
      ? "Best answer"
      : topLikes > 0
        ? "Top answer"
        : "Answer";
  const people = [...new Set(list.map((a) => a.author))].slice(0, 3);

  return (
    <article className="thread">
      <div className="msg">
        <Avatar user={author} />
        <div className="bubble bubble--q">
          <Tags tags={q.tags} link />
          <h3>
            <Link to={`/question/${q.id}`} className="thread__link">
              {q.title}
            </Link>
          </h3>
          <p className="by">
            <Link to={`/u/${author.handle}`}>{author.name}</Link>
            <time>{timeAgo(q.createdAt)}</time>
          </p>
        </div>
      </div>
      {top && (
        <div className="msg msg--a">
          <Avatar user={getUser(top.author)} size={32} />
          <div className="bubble bubble--a">
            <strong>{label}</strong> {snippet(top.body)}{" "}
            <span className="likes">
              {topLikes} {topLikes === 1 ? "like" : "likes"}
            </span>
          </div>
        </div>
      )}
      <p className="thread__stats">
        <span className="faces">
          {people.map((h) => (
            <Avatar key={h} user={getUser(h)} size={24} />
          ))}
        </span>
        <span>
          {list.length} {list.length === 1 ? "answer" : "answers"}
        </span>
        <span>{formatCount(likeCount(q))} likes</span>
        <span>{formatCount(q.views)} views</span>
        {manage && (
          <span className="manage">
            <Link to={`/question/${q.id}/edit`}>Edit</Link>
            <button
              onClick={() =>
                window.confirm("Delete this question and its answers?") && deleteQuestion(q.id)
              }
            >
              Delete
            </button>
          </span>
        )}
      </p>
    </article>
  );
}
