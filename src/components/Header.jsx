import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import Logo from "./Logo.jsx";
import { ArrowRight, Close, Menu } from "./Icons.jsx";
import { TOTAL_QUESTIONS } from "../data/index.js";

const NAV = [
  { to: "/question-bank", label: "Question bank" },
  { to: "/exams", label: "Exam room" },
  { to: "/leaderboard", label: "Leaderboard" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <header className="site-header">
      <div className="topbar">
        <div className="container topbar-inner">
          <span>Independent SAT preparation</span>
          <span className="topbar-right">
            <i aria-hidden="true" />
            Complimentary access · No account required
          </span>
        </div>
      </div>
      <div className="nav-wrap">
        <div className="container nav-inner">
          <Logo />
          <nav className={`main-nav${open ? " is-open" : ""}`} aria-label="Main">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-link${isActive ? " is-active" : ""}`}
              >
                {item.label}
              </NavLink>
            ))}
            <Link className="btn btn-primary btn-sm nav-mobile-cta" to="/practice?mode=quick&count=10">
              Begin with 10 questions <ArrowRight size={15} />
            </Link>
            <div className="nav-mobile-foot">
              <span>{TOTAL_QUESTIONS} questions</span>
              <span>3 full exams</span>
              <span>$0 forever</span>
            </div>
          </nav>
          <div className="nav-actions">
            <Link className="btn btn-primary btn-sm nav-cta" to="/practice?mode=quick&count=10">
              Begin practice <ArrowRight size={15} />
            </Link>
            <button
              type="button"
              className="menu-btn"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <Close /> : <Menu />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
