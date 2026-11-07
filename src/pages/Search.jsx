import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import QuestionCard from "../components/QuestionCard.jsx";
import { useStore } from "../store.jsx";
import { TOPICS, useTitle } from "../lib.js";

export default function Search() {
  useTitle("Search");
  const { questions } = useStore();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const tag = params.get("tag") || "";
  const allTags = useMemo(
    () => TOPICS.filter((t) => questions.some((x) => x.tags.includes(t.id))),
    [questions],
  );

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    setParams(next, { replace: true });
  };

  const results = questions.filter((x) => {
    const hay = `${x.title} ${x.body} ${x.tags.join(" ")}`.toLowerCase();
    return hay.includes(q.toLowerCase()) && (!tag || x.tags.includes(tag));
  });

  return (
    <>
      <section className="pagehead dotted">
        <div className="container">
          <h1>Search</h1>
          <label htmlFor="q" className="sr">
            Search questions
          </label>
          <input
            id="q"
            className="bigsearch"
            type="search"
            value={q}
            onChange={(e) => update("q", e.target.value)}
            placeholder="Search questions, topics or keywords"
            autoFocus
          />
        </div>
      </section>
      <section className="container section">
        <div className="chips" role="group" aria-label="Filter by topic">
          <button
            className={`chip ${!tag ? "on" : ""}`}
            aria-pressed={!tag}
            onClick={() => update("tag", "")}
          >
            All topics
          </button>
          {allTags.map((t) => (
            <button
              key={t.id}
              className={`chip ${tag === t.id ? "on" : ""}`}
              aria-pressed={tag === t.id}
              onClick={() => update("tag", t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <p className="count" aria-live="polite">
          {results.length} {results.length === 1 ? "result" : "results"}
        </p>
        {results.length ? (
          <div className="threads">
            {results.map((r) => (
              <QuestionCard key={r.id} q={r} />
            ))}
          </div>
        ) : (
          <p className="empty">Nothing matches. Try a different word or clear the topic filter.</p>
        )}
      </section>
    </>
  );
}
