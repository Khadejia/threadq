import { Link } from "react-router-dom";
import { useTitle } from "../lib.js";

export default function NotFound() {
  useTitle("Page not found");
  return (
    <section className="container notfound">
      <h1>That page does not exist</h1>
      <p>The link may be broken, or the question was removed.</p>
      <Link to="/" className="btn btn--primary">
        Back to trending
      </Link>
    </section>
  );
}
