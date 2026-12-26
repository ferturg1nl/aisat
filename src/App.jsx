import { Suspense, lazy, useEffect, useState } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import Sidebar from "./components/Sidebar.jsx";
import Logo from "./components/Logo.jsx";
import { ArrowRight, Asterisk, Menu } from "./components/Icons.jsx";
import { useAuth } from "./lib/auth.jsx";
const Home = lazy(() => import("./pages/Home.jsx"));
const QuestionBank = lazy(() => import("./pages/QuestionBank.jsx"));
const PracticePage = lazy(() => import("./pages/Practice.jsx"));
const Mistakes = lazy(() => import("./pages/Mistakes.jsx"));
const Vocabulary = lazy(() => import("./pages/Vocabulary.jsx"));
const Patterns = lazy(() => import("./pages/Patterns.jsx"));
const Saved = lazy(() => import("./pages/Saved.jsx"));
const Achievements = lazy(() => import("./pages/Achievements.jsx"));
const Exams = lazy(() => import("./pages/Exams.jsx"));
const ExamRunnerPage = lazy(() => import("./pages/ExamRunner.jsx"));
const Leaderboard = lazy(() => import("./pages/Leaderboard.jsx"));
const Diagnostic = lazy(() => import("./pages/Diagnostic.jsx"));
const Onboarding = lazy(() => import("./pages/Onboarding.jsx"));
const StudyPlan = lazy(() => import("./pages/StudyPlan.jsx"));
const DailyPlan = lazy(() => import("./pages/DailyPlan.jsx"));
const Analytics = lazy(() => import("./pages/Analytics.jsx"));
const Settings = lazy(() => import("./pages/Settings.jsx"));
const SignupPage = lazy(() => import("./pages/Account.jsx").then((m) => ({ default: m.SignupPage })));
const LoginPage = lazy(() => import("./pages/Account.jsx").then((m) => ({ default: m.LoginPage })));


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
    <Suspense fallback={<div className="page" style={{ padding: 40, textAlign: "center" }}>Loading…</div>}>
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
    </Suspense>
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
