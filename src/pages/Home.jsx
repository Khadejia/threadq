import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import HeroChat from "../components/HeroChat.jsx";
import QuestionCard from "../components/QuestionCard.jsx";
import { Search } from "../components/Icons.jsx";
import { useStore } from "../store.jsx";
import { TOPICS, useTitle } from "../lib.js";

export default function Home() {
  useTitle("");
  const navigate = useNavigate();
  const { questions, likeCount } = useStore();
  const [term, setTerm] = useState("");
  const [topic, setTopic] = useState("all");

  const topics = useMemo(
    () => [
      { id: "all", label: "All topics" },
      ...TOPICS.filter((t) => questions.some((q) => q.tags.includes(t.id))),
    ],
    [questions],
  );
  const list = useMemo(
    () =>
      questions
        .filter((q) => topic === "all" || q.tags.includes(topic))
        .sort((a, b) => likeCount(b) - likeCount(a)),
    [questions, topic, likeCount],
  );

  const submit = (e) => {
    e.preventDefault();
    navigate(term.trim() ? `/search?q=${encodeURIComponent(term.trim())}` : "/search");
  };

  return (
    <>
      <section className="hero dotted">
        <div className="container hero__grid">
          <div>
            <h1>Every question starts a conversation.</h1>
            <p className="hero__lead">
              Ask about anything, from sourdough to car loans, and hear from people who have been
              there.
            </p>
            <form className="searchbar" onSubmit={submit} role="search">
              <Search />
              <label htmlFor="home-search" className="sr">
                Search questions
              </label>
              <input
                id="home-search"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="Search questions and topics"
              />
              <button className="btn btn--primary" type="submit">
                Search
              </button>
            </form>
          </div>
          <HeroChat />
        </div>
      </section>

      <section className="container section">
        <div className="section__head">
          <h2>Trending questions</h2>
          <div className="chips" role="group" aria-label="Filter by topic">
            {topics.map((t) => (
              <button
                key={t.id}
                className={`chip ${topic === t.id ? "on" : ""}`}
                aria-pressed={topic === t.id}
                onClick={() => setTopic(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div className="threads">
          {list.map((q) => (
            <QuestionCard key={q.id} q={q} />
          ))}
        </div>
      </section>
    </>
  );
}
