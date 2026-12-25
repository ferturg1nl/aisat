import { useEffect, useState } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import Sidebar from "./components/Sidebar.jsx";
import Logo from "./components/Logo.jsx";
import { ArrowRight, Asterisk, Menu } from "./components/Icons.jsx";
import { useAuth } from "./lib/auth.jsx";
import Home from "./pages/Home.jsx";
import QuestionBank from "./pages/QuestionBank.jsx";
import PracticePage from "./pages/Practice.jsx";
import Mistakes from "./pages/Mistakes.jsx";
import Vocabulary from "./pages/Vocabulary.jsx";
import Patterns from "./pages/Patterns.jsx";
import Saved from "./pages/Saved.jsx";
import Achievements from "./pages/Achievements.jsx";
import Exams from "./pages/Exams.jsx";
import ExamRunnerPage from "./pages/ExamRunner.jsx";
import Leaderboard from "./pages/Leaderboard.jsx";
import Diagnostic from "./pages/Diagnostic.jsx";
import Onboarding from "./pages/Onboarding.jsx";
import StudyPlan from "./pages/StudyPlan.jsx";
import DailyPlan from "./pages/DailyPlan.jsx";
import Analytics from "./pages/Analytics.jsx";
import Settings from "./pages/Settings.jsx";
import { SignupPage, LoginPage } from "./pages/Account.jsx";

function NotFound() {
  return (
    <div className="page not-found">
      <div className="container not-found-inner">
        <Asterisk size={56} strokeWidth={2.2} />
        <span className="mono-label">ERROR 404</span>
        <h1>That page is <em>off the map.</em></h1>
        <p>The link may be old, or the page may never have existed. The useful stuff is one click away.</p>
        <div className="not-found-actions">
          <Link className="btn btn-primary btn-lg" to="/">Back to dashboard <ArrowRight /></Link>
          <Link className="btn btn-outline btn-lg" to="/question-bank">Open the question bank</Link>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const focusMode = /^\/exam\/[^/]+/.test(location.pathname);

  useEffect(() => {
    if (!focusMode) window.scrollTo({ top: 0, behavior: "auto" });
  }, [location.pathname, focusMode]);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  const routes = (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/diagnostic" element={<Diagnostic />} />
      <Route path="/plan" element={<StudyPlan />} />
      <Route path="/daily" element={<DailyPlan />} />
      <Route path="/analytics" element={<Analytics />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/question-bank" element={<QuestionBank />} />
      <Route path="/mistakes" element={<Mistakes />} />
      <Route path="/vocabulary" element={<Vocabulary />} />
      <Route path="/patterns" element={<Patterns />} />
      <Route path="/saved" element={<Saved />} />
      <Route path="/achievements" element={<Achievements />} />
      <Route path="/practice" element={<PracticePage />} />
      <Route path="/exams" element={<Exams />} />
      <Route path="/exam/:examId" element={<ExamRunnerPage />} />
      <Route path="/leaderboard" element={<Leaderboard />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );

  if (focusMode) {
    return (
      <div className="app app-focus">
        <main>{routes}</main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      {menuOpen ? <button type="button" className="side-scrim" aria-label="Close menu" onClick={() => setMenuOpen(false)} /> : null}
      <div className="app-main">
        <header className="mobile-topbar">
          <button type="button" className="mobile-menu-btn" aria-label="Open menu" onClick={() => setMenuOpen(true)}>
            <Menu size={21} />
          </button>
          <Logo compact />
          <Link className="mobile-top-cta" to={user ? "/plan" : "/signup"}>
            {user ? "Study plan" : "Sign up"}
          </Link>
        </header>
        <main id="main-content" tabIndex="-1">{routes}</main>
      </div>
    </div>
  );
}
