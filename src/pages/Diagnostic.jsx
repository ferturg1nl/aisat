import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AccountGate from "../components/AccountGate.jsx";
import QuestionPanel from "../components/QuestionPanel.jsx";
import {
  ArrowRight,
  Calendar,
  Check,
  ChevronLeft,
  Clock,
  Target,
  TrendUp,
} from "../components/Icons.jsx";
import { useAuth } from "../lib/auth.jsx";
import { DOMAINS, SECTION_LABELS } from "../data/index.js";
import {
  DIAGNOSTIC_MATH_COUNT,
  DIAGNOSTIC_MINUTES,
  DIAGNOSTIC_RW_COUNT,
  DIAGNOSTIC_TOTAL,
  buildDiagnosticQuestions,
  scoreDiagnostic,
} from "../lib/diagnostic.js";
import { formatClock, isAnswered } from "../lib/store.js";
import {
  formatTestDate,
  getDiagnosticHistory,
  saveDiagnostic,
  addXP,
} from "../lib/userData.js";

export default function Diagnostic() {
  const { user } = useAuth();
  const [tick, setTick] = useState(0);
  const [phase, setPhase] = useState("overview");
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(DIAGNOSTIC_MINUTES * 60);
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState(null);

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
    if (!user) {
      setPhase("overview");
      setQuestions([]);
      setAnswers({});
      setResult(null);
      setConfirming(false);
    }
  }, [user]);

  const history = user ? getDiagnosticHistory(user.id) : [];
  const latest = history[0] || null;
  void tick;

  const q = phase === "test" ? questions[Math.min(index, Math.max(0, questions.length - 1))] : null;
  const value = q ? answers[q.id] ?? (q.type === "mcq" ? null : "") : null;
  const answeredCount = useMemo(
    () => questions.filter((item) => isAnswered(item, answers[item.id])).length,
    [questions, answers]
  );

  function startTest() {
    const seed = history.length + 1;
    setQuestions(buildDiagnosticQuestions(seed));
    setIndex(0);
    setAnswers({});
    setSecondsLeft(DIAGNOSTIC_MINUTES * 60);
    setResult(null);
    setConfirming(false);
    setPhase("test");
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function finishTest(auto = false) {
    if (!user || !questions.length) return;
    const scored = scoreDiagnostic(questions, answers);
    saveDiagnostic(user.id, scored);
    addXP(user.id, Math.round(scored.score / 4));
    setResult({ ...scored, autoSubmitted: auto });
    setConfirming(false);
    setPhase("result");
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  useEffect(() => {
    if (phase !== "test") return undefined;
    const id = setInterval(() => {
      setSecondsLeft((value) => Math.max(0, value - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === "test" && secondsLeft === 0) finishTest(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, secondsLeft]);

  if (!user) {
    return (
      <AccountGate
        title="Create a free account to take the diagnostic."
        text="The diagnostic estimates your SAT score and builds your study plan. Create an account first so the result and plan can be saved to you."
      />
    );
  }

  if (phase === "test" && q) {
    function leaveTest() {
      if (window.confirm("Leave the diagnostic? Your answers in this attempt will be lost.")) {
        setPhase("overview");
        setConfirming(false);
      }
    }

    return (
      <div className="page diag-page diag-test-page">
        <div className="container diag-test-wrap">
          <div className="diag-test-head">
            <button type="button" className="text-btn" onClick={leaveTest}>
              <ChevronLeft size={15} /> Exit diagnostic
            </button>
            <span className="diag-test-title">Diagnostic test</span>
            <span className={`timer-pill${secondsLeft < 300 ? " is-low" : ""}`}>
              <Clock size={15} /> {formatClock(secondsLeft)}
            </span>
          </div>

          <div className="diag-test-progress">
            <div className="diag-test-progress-line">
              <span><strong>{String(index + 1).padStart(2, "0")}</strong> / {String(questions.length).padStart(2, "0")}</span>
              <span>{answeredCount} answered</span>
            </div>
            <div className="progress-rail" aria-hidden="true">
              <i style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
            </div>
          </div>

          <div className="diag-test-grid">
            <div className="diag-test-main">
              <QuestionPanel
                q={q}
                value={value}
                onChange={(next) => setAnswers((prev) => ({ ...prev, [q.id]: next }))}
                hideHint
              />

              <div className="diag-test-actions">
                <button type="button" className="btn btn-ghost" disabled={index === 0} onClick={() => setIndex((i) => Math.max(0, i - 1))}>
                  <ChevronLeft /> Previous
                </button>
                {index >= questions.length - 1 ? (
                  <button type="button" className="btn btn-primary" onClick={() => setConfirming(true)}>
                    Review &amp; submit <Check />
                  </button>
                ) : (
                  <button type="button" className="btn btn-primary" onClick={() => setIndex((i) => Math.min(questions.length - 1, i + 1))}>
                    Next question <ArrowRight />
                  </button>
                )}
              </div>
            </div>

            <aside className="panel diag-palette">
              <div className="diag-palette-head">
                <span className="mono-label">QUESTION MAP</span>
                <span>{answeredCount}/{questions.length}</span>
              </div>
              <div className="diag-palette-grid">
                {questions.map((item, i) => {
                  const done = isAnswered(item, answers[item.id]);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`${i === index ? "is-current" : ""}${done ? " is-done" : ""}`}
                      aria-label={`Go to question ${i + 1}${done ? ", answered" : ""}`}
                      onClick={() => setIndex(i)}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
              <div className="diag-palette-legend">
                <span><i className="is-done" /> Answered</span>
                <span><i className="is-current" /> Current</span>
                <span><i /> Blank</span>
              </div>
              <button type="button" className="btn btn-primary btn-block" onClick={() => setConfirming(true)}>
                Submit diagnostic
              </button>
              <p className="diag-palette-note">No feedback during the test. Submit to see your estimated score and plan.</p>
            </aside>
          </div>
        </div>

        {confirming ? (
          <div className="modal-backdrop" role="presentation">
            <div className="modal diag-modal" role="dialog" aria-modal="true" aria-labelledby="diag-submit-title">
              <span className="mono-label">SUBMIT DIAGNOSTIC</span>
              <h2 id="diag-submit-title">Ready to see your estimate?</h2>
              <p>
                You answered <strong>{answeredCount}</strong> of <strong>{questions.length}</strong> questions.
                {answeredCount < questions.length ? ` ${questions.length - answeredCount} blank questions will count as incorrect.` : " Every question has an answer."}
              </p>
              <p className="diag-modal-note">You can retake the diagnostic at any time. Each attempt saves to your account.</p>
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setConfirming(false)}>Go back</button>
                <button type="button" className="btn btn-primary" onClick={() => finishTest(false)}>
                  Submit &amp; see score <ArrowRight />
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  if (phase === "test") {
    return null;
  }

  const scored = result || latest;

  if (phase === "result" && scored) {
    const weak = scored.weakDomains || [];
    return (
      <div className="page diag-page">
        <div className="container diag-wrap">
          <div className="diag-result-hero panel">
            <div className="diag-result-copy">
              <span className="script-note">diagnostic complete</span>
              <h1>Your baseline is <em>{scored.score}.</em></h1>
              <p>
                {result?.autoSubmitted ? "Time ran out, so the test submitted automatically. " : ""}
                This is an estimate based on one short section of each subject. Your real SAT score can differ. The useful part
                is the breakdown: it shows where your plan should start.
              </p>
              <div className="diag-result-actions">
                <Link className="btn btn-primary btn-lg" to="/plan">Open my study plan <ArrowRight /></Link>
                <button type="button" className="btn btn-outline btn-lg" onClick={startTest}>Retake diagnostic</button>
              </div>
            </div>
            <div className="diag-result-score">
              <span className="mono-label">ESTIMATED TOTAL</span>
              <strong>{scored.score}</strong>
              <span className="diag-range">Range {scored.range.low}–{scored.range.high}</span>
              <span className="diag-percentile">{scored.percentile}th percentile</span>
            </div>
          </div>

          <div className="diag-result-grid">
            <div className="panel diag-section-panel">
              <div className="dash-panel-head">
                <div>
                  <span className="mono-label">SECTION ESTIMATES</span>
                  <h2>Where the score came from</h2>
                </div>
              </div>
              <div className="diag-section-row">
                <div className="diag-section-head">
                  <div><span>Reading &amp; Writing</span><strong>{scored.rwScore}</strong></div>
                  <small>{scored.rw.correct} of {scored.rw.total} correct</small>
                </div>
                <div className="diag-bar"><i style={{ width: `${(scored.rwScore / 800) * 100}%` }} /></div>
              </div>
              <div className="diag-section-row">
                <div className="diag-section-head">
                  <div><span>Math</span><strong>{scored.mathScore}</strong></div>
                  <small>{scored.math.correct} of {scored.math.total} correct</small>
                </div>
                <div className="diag-bar"><i style={{ width: `${(scored.mathScore / 800) * 100}%` }} /></div>
              </div>
              <div className="diag-result-stats">
                <div><span>Correct</span><strong>{scored.correct}/{scored.total}</strong></div>
                <div><span>Accuracy</span><strong>{scored.accuracy}%</strong></div>
                <div><span>Answered</span><strong>{scored.answeredCount}/{scored.total}</strong></div>
              </div>
            </div>

            <div className="panel diag-plan-preview">
              <span className="mono-label">YOUR PLAN STARTS WITH</span>
              <h2>The three domains to attack first.</h2>
              <div className="diag-weak-list">
                {weak.map((item, i) => (
                  <div key={item.name}>
                    <span className="diag-weak-num">0{i + 1}</span>
                    <div>
                      <strong>{item.name}</strong>
                      <small>{SECTION_LABELS[item.section]} · {item.accuracy}% on the diagnostic</small>
                    </div>
                  </div>
                ))}
              </div>
              <Link className="btn btn-primary btn-block" to="/plan">See the week-by-week plan <ArrowRight /></Link>
            </div>
          </div>

          <div className="panel diag-domain-panel">
            <div className="dash-panel-head">
              <div>
                <span className="mono-label">BY DOMAIN</span>
                <h2>Every domain, at a glance</h2>
              </div>
              <Link className="text-link" to="/analytics">Open analytics <ArrowRight size={15} /></Link>
            </div>
            <div className="diag-domain-grid">
              {scored.domains.map((row) => (
                <div className="diag-domain-row" key={row.name}>
                  <div className="diag-domain-label">
                    <span>{row.name}</span>
                    <strong>{row.accuracy}%</strong>
                  </div>
                  <div className="breakdown-track"><i style={{ width: `${row.accuracy}%` }} /></div>
                  <small>{SECTION_LABELS[row.section]} · {row.correct} of {row.total} correct</small>
                </div>
              ))}
            </div>
            <p className="diag-disclaimer">
              Redline is independent and not affiliated with College Board. Estimated scores are for practice only. Only College Board
              issues official SAT scores.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Overview
  return (
    <div className="page diag-page">
      <div className="container diag-wrap">
        <section className="diag-head">
          <div className="diag-head-copy">
            <span className="script-note">diagnostic test</span>
            <h1>Find your baseline.<br /><em>Build the plan.</em></h1>
            <p>
              {DIAGNOSTIC_TOTAL} questions across every domain. {DIAGNOSTIC_MINUTES} minutes. No feedback until you submit.
              At the end you get an estimated SAT score, your weakest domains, and a week-by-week study plan.
            </p>
            <div className="diag-head-actions">
              <button type="button" className="btn btn-primary btn-lg" onClick={startTest}>
                {latest ? "Retake diagnostic" : "Start diagnostic"} <ArrowRight />
              </button>
              {latest ? <Link className="btn btn-outline btn-lg" to="/plan">Open study plan</Link> : null}
            </div>
            <p className="diag-head-note">
              <Calendar size={15} /> {formatTestDate(user.testDate)} test date · {user.name}
            </p>
          </div>

          <div className="diag-facts panel">
            <div className="diag-facts-head">
              <span className="mono-label">WHAT YOU GET</span>
              <Target size={20} />
            </div>
            <div className="diag-fact-grid">
              <div><strong>{DIAGNOSTIC_TOTAL}</strong><span>questions</span></div>
              <div><strong>{DIAGNOSTIC_MINUTES}</strong><span>minutes</span></div>
              <div><strong>{DIAGNOSTIC_RW_COUNT}</strong><span>Reading &amp; Writing</span></div>
              <div><strong>{DIAGNOSTIC_MATH_COUNT}</strong><span>Math</span></div>
            </div>
            <ul className="diag-fact-list">
              <li><Check size={15} /> Estimated total and section scores (400–1600)</li>
              <li><Check size={15} /> Accuracy for all eight domains</li>
              <li><Check size={15} /> Personalized study plan saved to your account</li>
              <li><Check size={15} /> A score history you can track in Analytics</li>
            </ul>
          </div>
        </section>

        {latest ? (
          <section className="panel diag-last">
            <div className="diag-last-score">
              <span className="mono-label">LATEST ESTIMATE</span>
              <strong>{latest.score}</strong>
              <span>Range {latest.range.low}–{latest.range.high} · {latest.percentile}th percentile</span>
              <small>{new Date(latest.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</small>
            </div>
            <div className="diag-last-split">
              <div><span>Reading &amp; Writing</span><strong>{latest.rwScore}</strong><small>{latest.rw.correct}/{latest.rw.total} correct</small></div>
              <div><span>Math</span><strong>{latest.mathScore}</strong><small>{latest.math.correct}/{latest.math.total} correct</small></div>
            </div>
            <div className="diag-last-actions">
              <Link className="btn btn-primary" to="/analytics">See full analytics <TrendUp size={16} /></Link>
              <Link className="btn btn-outline" to="/plan">Open my plan</Link>
            </div>
          </section>
        ) : null}

        <section className="diag-how">
          <div className="dash-panel-head">
            <div>
              <span className="mono-label">HOW IT WORKS</span>
              <h2>One sitting. <em>Clear next steps.</em></h2>
            </div>
          </div>
          <div className="diag-how-grid">
            <article className="panel">
              <span className="diag-how-num">01</span>
              <h3>Sit the diagnostic</h3>
              <p>15 Reading &amp; Writing and 15 Math questions, drawn evenly from all eight domains. Use the question map to skip and return.</p>
            </article>
            <article className="panel">
              <span className="diag-how-num">02</span>
              <h3>Get your estimate</h3>
              <p>Each section is scored from 200–800, based on the share correct. The estimate comes with a range and a percentile.</p>
            </article>
            <article className="panel">
              <span className="diag-how-num">03</span>
              <h3>Follow your plan</h3>
              <p>Your weakest domains become weekly drills, missed-question reviews, checkpoints, and a final full-length exam.</p>
            </article>
          </div>
        </section>

        {history.length > 1 ? (
          <section className="panel diag-history-panel">
            <div className="dash-panel-head">
              <div>
                <span className="mono-label">PAST DIAGNOSTICS</span>
                <h2>Your history</h2>
              </div>
            </div>
            <div className="diag-history-rows">
              {history.map((item) => (
                <div key={item.id}>
                  <span>{new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                  <strong>{item.score}</strong>
                  <small>R&amp;W {item.rwScore} · Math {item.mathScore}</small>
                  <span>Range {item.range.low}–{item.range.high}</span>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <div className="diag-disclaimer-row">
          <span><Clock size={15} /> The timer runs for {DIAGNOSTIC_MINUTES} minutes and submits automatically at zero.</span>
          <span>Domains covered: {DOMAINS.length}. Independent practice only; not an official SAT score.</span>
        </div>
      </div>
    </div>
  );
}
