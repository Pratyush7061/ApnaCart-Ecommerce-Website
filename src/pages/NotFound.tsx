import { Link } from "react-router-dom";

export function NotFound() {
  return (
    <section className="page-width inner-page">
      <div className="empty-state">
        <div className="empty-icon">404</div>
        <h2>This page wandered off.</h2>
        <p>Let's get you back to the good things.</p>
        <Link to="/" className="button button-dark">
          Back to shop
        </Link>
      </div>
    </section>
  );
}
