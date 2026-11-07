import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import NotFound from "./NotFound.jsx";
import { useStore } from "../store.jsx";
import { cleanTopic, matchTopics, TOPICS, useTitle } from "../lib.js";
import { Avatar, Tags } from "../components/ui.jsx";

const MAX_TOPICS = 3;

export default function Ask() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { questions, addQuestion, updateQuestion, requestTopic, getUser, session } = useStore();
  const existing = id ? questions.find((q) => String(q.id) === id) : null;
  const editing = Boolean(id);
  useTitle(editing ? "Edit question" : "Ask a question");
  const me = getUser(session);
  const [form, setForm] = useState({ title: existing?.title ?? "", body: existing?.body ?? "" });
  const [selected, setSelected] = useState(existing?.tags ?? []);
  const [find, setFind] = useState("");
  const [requested, setRequested] = useState(existing?.requestedTopic ?? "");
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const toggle = (id) =>
    setSelected((s) =>
      s.includes(id) ? s.filter((x) => x !== id) : s.length < MAX_TOPICS ? [...s, id] : s,
    );
  if (editing && (!existing || existing.author !== session)) return <NotFound />;
  const full = selected.length >= MAX_TOPICS;
  const typed = find.trim();
  const matches = typed ? matchTopics(typed) : [];
  const noMatch = cleanTopic(typed).length >= 3 && matches.length === 0;

  const pick = (id) => {
    toggle(id);
    setFind("");
  };
  const request = () => {
    const topic = cleanTopic(typed);
    requestTopic(topic);
    setRequested(topic);
    if (!selected.includes("other")) toggle("other");
    setFind("");
  };

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (form.title.trim().length < 15)
      next.title = "Make the title a full question (at least 15 characters).";
    else if (!form.title.trim().endsWith("?")) next.title = "End your title with a question mark.";
    if (form.body.trim().length < 20) next.body = "Add some context (at least 20 characters).";
    if (selected.length === 0) next.tags = "Pick at least one topic.";
    setErrors(next);
    if (Object.keys(next).length) return;
    const data = {
      title: form.title.trim(),
      body: form.body.trim(),
      tags: selected,
      requestedTopic: selected.includes("other") && requested ? requested : undefined,
    };
    if (editing) {
      updateQuestion(existing.id, data);
      navigate(`/question/${existing.id}`);
    } else navigate(`/question/${addQuestion(data)}`);
  };

  const field = (name, label, el) => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {el}
      {errors[name] && (
        <p id={`${name}-err`} className="error" role="alert">
          {errors[name]}
        </p>
      )}
    </div>
  );

  return (
    <>
      <section className="pagehead dotted">
        <div className="container">
          <h1>{editing ? "Edit your question" : "Ask a question"}</h1>
          <p className="lead">
            {editing
              ? "Fix a typo, add detail or change the topics."
              : "Be specific and share what you have tried. Good questions get good answers."}
          </p>
        </div>
      </section>
      <div className="container ask">
        <form className="panel form" onSubmit={submit} noValidate>
          {field(
            "title",
            "Your question",
            <input
              id="title"
              value={form.title}
              onChange={set("title")}
              aria-invalid={!!errors.title}
              aria-describedby="title-err"
              placeholder="Why does my ...?"
            />,
          )}
          {field(
            "body",
            "Details",
            <textarea
              id="body"
              rows={6}
              value={form.body}
              onChange={set("body")}
              aria-invalid={!!errors.body}
              aria-describedby="body-err"
              placeholder="What happened? What have you already tried?"
            />,
          )}

          <fieldset className="topics">
            <legend>
              Topics <small>(pick up to {MAX_TOPICS})</small>
            </legend>
            <div className="chips">
              {TOPICS.map((t) => {
                const on = selected.includes(t.id);
                return (
                  <button
                    type="button"
                    key={t.id}
                    className={`chip ${on ? "on" : ""}`}
                    aria-pressed={on}
                    disabled={full && !on}
                    onClick={() => toggle(t.id)}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
            {errors.tags && (
              <p id="tags-err" className="error" role="alert">
                {errors.tags}
              </p>
            )}

            <div className="finder">
              <label htmlFor="topic-find">Not sure which one? Type what it is about</label>
              <input
                id="topic-find"
                value={find}
                onChange={(e) => {
                  setFind(e.target.value);
                  setRequested("");
                }}
                placeholder="for example: cook, dog, laptop"
                autoComplete="off"
              />
              {matches.length > 0 && (
                <div role="status">
                  <p>Did you mean:</p>
                  <div className="chips">
                    {matches.map((t) => (
                      <button
                        type="button"
                        key={t.id}
                        className="chip"
                        disabled={full && !selected.includes(t.id)}
                        onClick={() => pick(t.id)}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {noMatch && (
                <div role="status">
                  <p>We do not have a topic for "{typed}" yet.</p>
                  <button
                    type="button"
                    className="linkbtn"
                    onClick={request}
                    disabled={full && !selected.includes("other")}
                  >
                    Request it and file this under Other
                  </button>
                </div>
              )}
              {requested && (
                <p role="status">
                  Thanks. We will review "{requested}" as a new topic. For now this question is
                  filed under Other.
                </p>
              )}
            </div>
          </fieldset>

          <div className="row">
            <button className="btn btn--primary" type="submit">
              {editing ? "Save changes" : "Post question"}
            </button>
            {editing && (
              <Link to={`/question/${existing.id}`} className="btn btn--ghost">
                Cancel
              </Link>
            )}
          </div>
        </form>

        <aside className="preview" aria-label="Preview">
          <h2 className="h-sub">Preview</h2>
          <div className="msg">
            <Avatar user={me} size={48} />
            <div className="bubble bubble--q">
              {selected.length > 0 && <Tags tags={selected} />}
              <h3 className={form.title ? "" : "placeholder"}>
                {form.title || "Your question will appear here"}
              </h3>
              {form.body && <p className="prose">{form.body}</p>}
              <p className="by">
                <span>{me.name}</span>
                <time>just now</time>
              </p>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
