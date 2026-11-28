import { Link } from "react-router-dom";
export default function NotFound() {
  return <div className="not-found"><h1>Page not found</h1><p>The tool you are looking for does not exist.</p><Link className="button button-primary" to="/">Back to home</Link></div>;
}
