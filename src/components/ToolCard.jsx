import { Link } from "react-router-dom";

export default function ToolCard({ icon, title, description, to, tag }) {
  return (
    <Link className="tool-card" to={to}>
      <div className="tool-card-top">
        <span className="tool-icon" aria-hidden="true">{icon}</span>
        <span className="tag">{tag}</span>
      </div>
      <h2>{title}</h2>
      <p>{description}</p>
      <span className="card-link">Open tool <span aria-hidden="true">→</span></span>
    </Link>
  );
}
