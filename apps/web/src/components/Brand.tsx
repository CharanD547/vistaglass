import { Link } from "react-router-dom";

interface BrandProps {
  compact?: boolean;
}

export function Brand({ compact = false }: BrandProps) {
  return (
    <Link className="brand" to="/" aria-label="Vistaglass Lakeside Estates — home">
      <span className="brand-mark" aria-hidden="true">
        V
      </span>
      <span className="brand-type">
        <span className="brand-name">Vistaglass</span>
        {!compact && <span className="brand-sub">Lakeside Estates</span>}
      </span>
    </Link>
  );
}

export function ArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
