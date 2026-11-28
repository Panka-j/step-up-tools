import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <span>© {new Date().getFullYear()} StepUp Free Tools</span>
        <div><Link to="/">All tools</Link><span>Built to simplify everyday business work.</span></div>
      </div>
    </footer>
  );
}
