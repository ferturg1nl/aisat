import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import Logo from "./Logo.jsx";
import {
  ArrowRight,
  Bars,
  BookOpen,
  Calendar,
  Clipboard,
  Clock,
  Close,
  FileExam,
  Grid,
  LogOut,
  Pencil,
  Target,
  Trophy,
} from "./Icons.jsx";
import { useAuth } from "../lib/auth.jsx";
import { useTheme } from "../lib/theme.jsx";
import { daysUntil, formatTestDate, getLatestDiagnostic, getXP, levelFor } from "../lib/userData.js";

const NAV_HOME = [
  { to: "/", label: "Dashboard", icon: Grid, end: true },
  { to: "/daily", label: "Daily Plan", icon: Clipboard, badge: "NEW" },
  { to: "/plan", label: "Study Plan", icon: Clipboard },
  { to: "/analytics", label: "Analytics", icon: Bars },
  { to: "/settings", label: "Settings", icon: Bars },
  { to: "/leaderboard", label: "Study League", icon: Trophy },
];

const NAV_EXPLORE = [
  { to: "/onboarding", label: "Onboarding", icon: Target },
  { to: "/diagnostic", label: "Diagnostic Test", icon: Target },
  { to: "/question-bank", label: "Question Bank", icon: BookOpen },
  { to: "/practice?mode=quick&count=10", label: "Learn and practice", icon: Pencil, practice: true },
  { to: "/practice?mode=section&time=20&count=20", label: "Timed section", icon: Clock, practice: true },
  { to: "/practice?section=rw&domain=Standard%20English%20Conventions&count=10", label: "Grammar drill", icon: BookOpen, practice: true },
  { to: "/mistakes", label: "Mistake Review", icon: BookOpen },
  { to: "/saved", label: "Saved Questions", icon: BookOpen },
  { to: "/patterns", label: "Pattern Master", icon: Target },
  { to: "/vocabulary", label: "Vocabulary", icon: BookOpen },
  { to: "/achievements", label: "Achievements", icon: Trophy },
  { to: "/exams", label: "Practice Tests", icon: FileExam },
];

function ThemePicker() {
  const { theme, setTheme, themes } = useTheme();
  return (
    <div className="side-theme-row">
      <span>Theme</span>
      <div className="side-theme-options">
        {themes.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`side-theme-btn${theme === t.id ? " is-active" : ""}`}
            onClick={() => setTheme(t.id)}
            title={t.note}
          >
            {t.name}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Sidebar({ open = false, onClose }) {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const refresh = () => setTick((value) => value + 1);
    window.addEventListener("redline:data", refresh);
    window.addEventListener("redline:account", refresh);
    return () => {
      window.removeEventListener("redline:data", refresh);
      window.removeEventListener("redline:account", refresh);
    };
  }, []);

  useEffect(() => {
    if (onClose) onClose();
    // Close the mobile panel after a route change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, location.search]);

  const latest = user ? getLatestDiagnostic(user.id) : null;
  const days = user ? daysUntil(user.testDate) : null;
  void tick;

  function handleSignOut() {
    signOut();
    if (onClose) onClose();
  }

  return (
    <aside className={`sidebar${open ? " is-open" : ""}`} aria-label="Main navigation">
      <div className="side-top">
        <Logo light />
        <button type="button" className="side-close" aria-label="Close menu" onClick={onClose}>
          <Close size={18} />
        </button>
      </div>

      {user && latest ? (
        <Link to="/analytics" className="side-score" onClick={onClose}>
          <div className="side-score-head">
            <span>Score estimate</span>
            <i>Est.</i>
          </div>
          <div className="side-score-main">
            <strong>{latest.score}</strong>
            <div className="side-score-range">
              <span>Range {latest.range.low}–{latest.range.high}</span>
              <b>{latest.percentile}th percentile</b>
            </div>
          </div>
          <div className="side-score-split">
            <div>
              <span>R&amp;W</span>
              <strong>{latest.rwScore}</strong>
            </div>
            <div>
              <span>MATH</span>
              <strong>{latest.mathScore}</strong>
            </div>
          </div>
          <div className="side-score-foot">
            <Calendar size={15} />
            <span>{days > 0 ? `${days} days until your SAT` : days === 0 ? "Your SAT is today" : "Update your test date"}</span>
            <small>{formatTestDate(user.testDate)}</small>
          </div>
        </Link>
      ) : (
        <div className="side-score side-score-empty">
          <div className="side-score-head">
            <span>Score estimate</span>
            <i>New</i>
          </div>
          <strong className="side-empty-title">{user ? "No baseline yet" : "Your score starts here"}</strong>
          <p>
            {user
              ? "Take the 35-minute diagnostic. Get an estimated score and a plan built from your gaps."
              : "Create a free account, take the diagnostic, and unlock your estimate and study plan."}
          </p>
          <Link className="side-score-cta" to={user ? "/diagnostic" : "/signup"} onClick={onClose}>
            {user ? "Take diagnostic" : "Create account"} <ArrowRight size={15} />
          </Link>
        </div>
      )}

      <nav className="side-nav">
        <span className="side-section-label">Home</span>
        {NAV_HOME.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) => `side-link${isActive ? " is-active" : ""}`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
              {item.badge ? <em>{item.badge}</em> : null}
            </NavLink>
          );
        })}

        <span className="side-section-label side-section-gap">Explore</span>
        {NAV_EXPLORE.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) => `side-link${isActive && !item.practice ? " is-active" : ""}`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
              {!user && (item.to === "/diagnostic") ? <em className="side-lock">Account</em> : null}
            </NavLink>
          );
        })}
      </nav>

      <div className="side-theme">
        <ThemePicker />
      </div>
      <div className="side-bottom">
        {user ? (
          <div className="side-user">
            <div className="side-user-card">
              <span className="side-avatar" aria-hidden="true">{user.name.slice(0, 1).toUpperCase()}</span>
              <div className="side-user-text">
                <strong>{user.name}</strong>
                <small>@{user.username} · Lvl {levelFor(getXP(user.id)).level} Student</small>
              </div>
              <button type="button" className="side-logout" onClick={handleSignOut} aria-label="Sign out" title="Sign out">
                <LogOut size={17} />
              </button>
            </div>
            <p className="side-note">Independent SAT prep · Free forever</p>
          </div>
        ) : (
          <div className="side-account-cta">
            <Link className="btn btn-paper btn-block btn-sm" to="/signup" onClick={onClose}>
              Create free account <ArrowRight size={15} />
            </Link>
            <Link className="side-login-link" to="/login" onClick={onClose}>I already have an account</Link>
            <p className="side-note">Independent SAT prep · Free forever</p>
          </div>
        )}
      </div>
    </aside>
  );
}
