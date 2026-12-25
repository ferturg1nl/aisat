import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Check, Sparkle } from "../components/Icons.jsx";
import { useAuth } from "../lib/auth.jsx";
import { getOnboarding } from "../pages/Onboarding.jsx";

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const PROBLEM_AREAS = ["Math", "Reading & Writing", "Timing / pacing", "Test anxiety"];
const LEVELS = ["Beginner", "Intermediate", "Advanced"];
const PACES = ["Daily", "5 days/week", "2-3 days/week"];
const SAT_TYPES = [
  { value: "none", label: "I have not taken a SAT yet" },
  { value: "practice", label: "Practice / mock test" },
  { value: "official", label: "Official SAT" },
];

function AccountAside({ mode }) {
  return (
    <aside className="account-aside">
      <span className="script-note">{mode === "signup" ? "create your free account" : "welcome back"}</span>
      <h1>
        {mode === "signup" ? (
          <>Your baseline. Your plan. <em>Your score.</em></>
        ) : (
          <>Pick up where <em>you left off.</em></>
        )}
      </h1>
      <p>
        {mode === "signup"
          ? "One free account unlocks the diagnostic test, your estimated SAT score, and a study plan built from your weakest domains."
          : "Log in to see your score estimate, today's plan, and the progress you have saved."}
      </p>
      <ul className="account-benefits">
        <li><Check size={16} /> 30-question diagnostic with estimated score</li>
        <li><Check size={16} /> Weekly plan built from your weakest domains</li>
        <li><Check size={16} /> Score history and progress tracking</li>
        <li><Check size={16} /> Full access to {" "}<strong>300 questions</strong> and 3 exams</li>
      </ul>
      <div className="account-aside-foot">
        <Sparkle size={18} />
        <span>Free forever. No card. No ads.</span>
      </div>
    </aside>
  );
}

export function SignupPage() {
  const { user, signUp } = useAuth();
  const navigate = useNavigate();
  const onb = getOnboarding();
  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    testDate: onb?.testDate || "",
    targetScore: onb?.targetScore || "",
    currentScore: onb?.currentScore || "",
    confidence: onb?.confidence || "3",
    problemAreas: Array.isArray(onb?.problemAreas) ? onb.problemAreas : (onb?.challenge ? [onb.challenge] : []),
    mathLevel: onb?.mathLevel || "",
    rwLevel: onb?.rwLevel || "",
    previousSatType: onb?.previousSatType || "",
    previousSatScore: onb?.previousSatScore || "",
    pace: onb?.pace || onb?.frequency || "5 days/week",
    heard: onb?.heard || "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError("");
  }

  function toggleArea(area) {
    setForm((prev) => {
      const set = new Set(prev.problemAreas);
      if (set.has(area)) set.delete(area); else set.add(area);
      return { ...prev, problemAreas: Array.from(set) };
    });
    if (error) setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const result = await signUp({
      name: form.name,
      username: form.username,
      email: form.email,
      password: form.password,
      testDate: form.testDate,
      targetScore: form.targetScore,
      currentScore: form.currentScore,
      confidence: form.confidence,
      problemAreas: form.problemAreas,
      mathLevel: form.mathLevel,
      rwLevel: form.rwLevel,
      previousSatType: form.previousSatType,
      previousSatScore: form.previousSatScore,
      pace: form.pace,
      heard: form.heard,
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    navigate("/diagnostic");
  }

  if (user) {
    return (
      <div className="page account-page">
        <div className="container account-wrap">
          <div className="panel account-done">
            <span className="mono-label">SIGNED IN</span>
            <h1>You already have an account, <em>{user.name.split(/\s+/)[0]}.</em></h1>
            <p>Head to your dashboard or jump straight into the diagnostic.</p>
            <div className="account-done-actions">
              <Link className="btn btn-primary btn-lg" to="/">Open dashboard <ArrowRight /></Link>
              <Link className="btn btn-outline btn-lg" to="/diagnostic">Take diagnostic</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page account-page">
      <div className="container account-grid">
        <AccountAside mode="signup" />
        <div className="panel account-form-card">
          <div className="account-form-head">
            <span className="mono-label">SIGN UP · IT TAKES A MINUTE</span>
            <h2>Create your account</h2>
            <p>Tell us about yourself so we can build your plan. All fields marked required must be filled.</p>
          </div>
          <form className="account-form" onSubmit={handleSubmit} noValidate>
            <div className="field-row">
              <label className="field">
                <span>Full name <i>optional</i></span>
                <input
                  type="text"
                  autoComplete="name"
                  placeholder="e.g. Jordan Kim"
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                />
              </label>
              <label className="field">
                <span>Public username <i>required</i></span>
                <input
                  type="text"
                  autoComplete="username"
                  placeholder="e.g. jordan_sat"
                  value={form.username}
                  onChange={(e) => update("username", e.target.value)}
                  required
                />
              </label>
            </div>
            <div className="field-row">
              <label className="field">
                <span>Email</span>
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  required
                />
              </label>
              <label className="field">
                <span>Password</span>
                <input
                  type="password"
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  value={form.password}
                  onChange={(e) => update("password", e.target.value)}
                  required
                />
              </label>
            </div>

            <div className="field-row">
              <label className="field">
                <span>SAT test date <i>required</i></span>
                <input
                  type="date"
                  min={todayISO()}
                  value={form.testDate}
                  onChange={(e) => update("testDate", e.target.value)}
                  required
                />
              </label>
              <label className="field">
                <span>Target (aim) score <i>required</i></span>
                <input
                  type="number"
                  min="400"
                  max="1600"
                  step="10"
                  placeholder="e.g. 1400"
                  value={form.targetScore}
                  onChange={(e) => update("targetScore", e.target.value)}
                  required
                />
              </label>
            </div>

            <div className="field">
              <span style={{ display: "block", marginBottom: 6 }}>Math knowledge <i>required</i></span>
              <div className="onb-chips">
                {LEVELS.map((lvl) => (
                  <button
                    type="button"
                    key={lvl}
                    className={form.mathLevel === lvl ? "is-on" : ""}
                    onClick={() => update("mathLevel", lvl)}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <span style={{ display: "block", marginBottom: 6 }}>Reading & Writing knowledge <i>required</i></span>
              <div className="onb-chips">
                {LEVELS.map((lvl) => (
                  <button
                    type="button"
                    key={lvl}
                    className={form.rwLevel === lvl ? "is-on" : ""}
                    onClick={() => update("rwLevel", lvl)}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <span style={{ display: "block", marginBottom: 6 }}>Problem areas <i>required · pick all that apply</i></span>
              <div className="onb-chips">
                {PROBLEM_AREAS.map((area) => (
                  <button
                    type="button"
                    key={area}
                    className={form.problemAreas.includes(area) ? "is-on" : ""}
                    onClick={() => toggleArea(area)}
                  >
                    {area}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <span style={{ display: "block", marginBottom: 6 }}>Previous SAT <i>required</i></span>
              <select
                value={form.previousSatType}
                onChange={(e) => update("previousSatType", e.target.value)}
                required
                style={{ padding: "8px 10px", borderRadius: 8, width: "100%" }}
              >
                <option value="" disabled>Select one</option>
                {SAT_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>

            {(form.previousSatType === "practice" || form.previousSatType === "official") ? (
              <label className="field">
                <span>Previous SAT score <i>optional</i></span>
                <input
                  type="number"
                  min="400"
                  max="1600"
                  step="10"
                  placeholder="e.g. 1200"
                  value={form.previousSatScore}
                  onChange={(e) => update("previousSatScore", e.target.value)}
                />
              </label>
            ) : null}

            <div className="field">
              <span style={{ display: "block", marginBottom: 6 }}>Study pace <i>required</i></span>
              <div className="onb-chips">
                {PACES.map((p) => (
                  <button
                    type="button"
                    key={p}
                    className={form.pace === p ? "is-on" : ""}
                    onClick={() => update("pace", p)}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <label className="field">
              <span>Current/estimated score <i>optional</i></span>
              <input
                type="number"
                min="400"
                max="1600"
                step="10"
                placeholder="e.g. 1150"
                value={form.currentScore}
                onChange={(e) => update("currentScore", e.target.value)}
              />
            </label>

            <label className="field">
              <span>How did you hear about AISAT? <i>optional</i></span>
              <input
                type="text"
                placeholder="Optional"
                value={form.heard}
                onChange={(e) => update("heard", e.target.value)}
              />
            </label>

            {error ? <p className="form-error" role="alert">{error}</p> : null}
            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={busy}>
              {busy ? "Creating your account…" : "Create free account"} <ArrowRight />
            </button>
            <p className="account-fine">
              Your account is stored in this browser for this version of the site. You will go straight to the diagnostic after sign-up.
            </p>
          </form>
          <p className="account-switch">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export function LoginPage() {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const result = await signIn(form);
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    navigate("/");
  }

  if (user) {
    return (
      <div className="page account-page">
        <div className="container account-wrap">
          <div className="panel account-done">
            <span className="mono-label">SIGNED IN</span>
            <h1>Welcome back, <em>{user.name.split(/\s+/)[0]}.</em></h1>
            <p>Your dashboard is ready.</p>
            <div className="account-done-actions">
              <Link className="btn btn-primary btn-lg" to="/">Open dashboard <ArrowRight /></Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page account-page">
      <div className="container account-grid">
        <AccountAside mode="login" />
        <div className="panel account-form-card">
          <div className="account-form-head">
            <span className="mono-label">LOG IN</span>
            <h2>Welcome back</h2>
            <p>Use the email and password from your account.</p>
          </div>
          <form className="account-form" onSubmit={handleSubmit} noValidate>
            <label className="field">
              <span>Email</span>
              <input
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                required
              />
            </label>
            <label className="field">
              <span>Password</span>
              <input
                type="password"
                autoComplete="current-password"
                placeholder="Your password"
                value={form.password}
                onChange={(e) => update("password", e.target.value)}
                required
              />
            </label>
            {error ? <p className="form-error" role="alert">{error}</p> : null}
            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={busy}>
              {busy ? "Logging in…" : "Log in"} <ArrowRight />
            </button>
          </form>
          <p className="account-switch">
            New here? <Link to="/signup">Create a free account</Link>
          </p>
          <p className="form-error" style={{ marginTop: 12 }}>
            Dev access: dev@aisat.app / devspecial
          </p>
        </div>
      </div>
    </div>
  );
}
