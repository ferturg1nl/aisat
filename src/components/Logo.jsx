import { Link } from "react-router-dom";

export default function Logo({ light = false, compact = false, to = "/" }) {
  return (
    <Link to={to} className={`logo${light ? " logo-light" : ""}${compact ? " logo-compact" : ""}`} aria-label="AISAT home">
      <span className="logo-mark" aria-hidden="true">A</span>
      <span className="logo-text">
        <strong>AISAT</strong>
        {!compact && <small>SAT PREP</small>}
      </span>
    </Link>
  );
}
