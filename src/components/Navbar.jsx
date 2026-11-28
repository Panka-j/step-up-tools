import { Link, NavLink } from "react-router-dom";

export default function Navbar() {
  return (
    <header className="site-header">
      <div className="nav-inner">
        <Link to="/" className="brand" aria-label="StepUp tools home">
          <span className="brand-mark">S</span>
          <span>StepUp <small>FREE TOOLS</small></span>
        </Link>
        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/tools/whatsapp-link-generator">WhatsApp</NavLink>
          <NavLink to="/tools/invoice-generator">Invoice</NavLink>
          <NavLink to="/tools/utm-builder">UTM Builder</NavLink>
        </nav>
      </div>
    </header>
  );
}
