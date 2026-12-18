import { Link } from "react-router-dom";

export default function Logo({ light = false, compact = false, to = "/" }) {
  return (
    <Link to={to} className={`logo${light ? " logo-light" : ""}${compact ? " logo-compact" : ""}`} aria-label="AISAT home">
      <span className="logo-mark" aria-hidden="true">
        <svg viewBox="0 0 36 36" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="18" cy="18" r="15" stroke="currentColor" strokeWidth="2.4" />
          <circle cx="18" cy="18" r="9" stroke="currentColor" strokeWidth="2.4" />
          <circle cx="18" cy="18" r="3" fill="currentColor" />
          <path d="M18 1 L18 7 M18 29 L18 35 M1 18 L7 18 M29 18 L35 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </span>
      <span className="logo-text">
        <strong>AISAT</strong>
        {!compact && <small>SAT PREP</small>}
      </span>
    </Link>
  );
}
