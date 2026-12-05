import { Link } from "react-router-dom";
import { ArrowIcon, Brand } from "./Brand.js";

interface SiteHeaderProps {
  overlay?: boolean;
  context?: "landing" | "proposal";
}

export function SiteHeader({ overlay = false, context = "landing" }: SiteHeaderProps) {
  return (
    <header className={`site-header ${overlay ? "site-header--overlay" : "site-header--solid"}`}>
      <div className="site-header__inner">
        <Brand />
        <nav className="site-nav" aria-label="Primary">
          <Link to="/#estate">The estate</Link>
          <Link to="/#spaces">Spaces</Link>
          <Link to="/#proposal">Proposal</Link>
          {context === "proposal" ? (
            <Link className="nav-cta" to="/">
              Back to the estate
              <ArrowIcon />
            </Link>
          ) : (
            <Link className="nav-cta" to="/proposal">
              Enter proposal studio
              <ArrowIcon />
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
