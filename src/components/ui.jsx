import { Link } from "react-router-dom";
import { useGuard, useStore } from "../store.jsx";
import { Bookmark, Heart } from "./Icons.jsx";
import { formatCount, topicLabel } from "../lib.js";

export function Avatar({ user, size = 40 }) {
  if (user.avatar) {
    return (
      <img
        className="avatar avatar--img"
        src={user.avatar}
        alt=""
        style={{ width: size, height: size }}
      />
    );
  }
  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2);
  return (
    <span
      className="avatar"
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.34),
        background: `hsl(${user.hue} 70% 86%)`,
      }}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

export function Tags({ tags, link = false }) {
  return (
    <p className="tags">
      {tags.map((t) =>
        link ? (
          <Link key={t} to={`/search?tag=${t}`}>
            {topicLabel(t)}
          </Link>
        ) : (
          <span key={t}>{topicLabel(t)}</span>
        ),
      )}
    </p>
  );
}

export function LikeButton({ question }) {
  const { liked, toggleLike, likeCount } = useStore();
  const guard = useGuard();
  const on = liked.includes(question.id);
  return (
    <button
      className={`action ${on ? "is-on is-like" : ""}`}
      aria-pressed={on}
      onClick={guard(() => toggleLike(question.id))}
    >
      <Heart filled={on} /> {formatCount(likeCount(question))}
    </button>
  );
}

export function SaveButton({ question }) {
  const { saved, toggleSave } = useStore();
  const guard = useGuard();
  const on = saved.includes(question.id);
  return (
    <button
      className={`action ${on ? "is-on" : ""}`}
      aria-pressed={on}
      onClick={guard(() => toggleSave(question.id))}
    >
      <Bookmark filled={on} /> {on ? "Saved" : "Save"}
    </button>
  );
}
