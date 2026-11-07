import { Link } from "react-router-dom";
import QuestionCard from "../components/QuestionCard.jsx";
import { useStore } from "../store.jsx";
import { useTitle } from "../lib.js";

export default function Saved() {
  useTitle("Saved");
  const { questions, saved } = useStore();
  const list = questions.filter((q) => saved.includes(q.id));
  return (
    <>
      <section className="pagehead dotted">
        <div className="container">
          <h1>Saved</h1>
          <p className="lead">Questions you want to come back to.</p>
        </div>
      </section>
      <section className="container section">
        {list.length ? (
          <div className="threads">
            {list.map((q) => (
              <QuestionCard key={q.id} q={q} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <p>You have not saved anything yet. Open a question and press Save.</p>
            <Link to="/" className="btn btn--primary">
              Browse trending
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
