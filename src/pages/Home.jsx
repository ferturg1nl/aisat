import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Bars,
  BookOpen,
  Check,
  Clipboard,
  Clock,
  FileExam,
  Sparkle,
  Target,
  TrendUp,
} from "../components/Icons.jsx";
import { useAuth } from "../lib/auth.jsx";
import { DOMAINS, SECTION_LABELS, TOTAL_QUESTIONS, questions } from "../data/index.js";
import { bumpStreak, getStreak, getQotd, setQotd, isQotdFresh, evaluateAchievements } from "../lib/progress.js";
import { getAttempts } from "../lib/store.js";
import { getMistakeMeta } from "../lib/mistakes.js";
import { getVocabProgress } from "../lib/vocab.js";
import { buildStudyPlan, planStats } from "../lib/diagnostic.js";
import {
  countdownParts,
  formatTestDate,
  getDiagnosticHistory,
  getLatestDiagnostic,
  getPlanProgress,
  setPlanTask,
} from "../lib/userData.js";

function GuestHome() {
  const rwCount = DOMAINS.filter((d) => d.section === "rw").reduce((sum, d) => sum + d.count, 0);
  const mathCount = DOMAINS.filter((d) => d.section === "math").reduce((sum, d) => sum + d.count, 0);

  return (
    <div className="page dash-page">
      <div className="container">
        <section className="dash-welcome dash-welcome-guest">
          <div className="dash-welcome-copy">
            <span className="script-note">free SAT prep studio</span>
            <h1>Your score starts with <em>a baseline.</em></h1>
            <p className="dash-lede">
              Create a free account, take one short diagnostic, and get a study plan built around the exact skills
              costing you points.
            </p>
            <div className="dash-welcome-actions">
              <Link className="btn btn-primary btn-lg" to="/signup">
                Create free account <ArrowRight />
              </Link>
              <Link className="btn btn-outline btn-lg" to="/question-bank">
                Browse {TOTAL_QUESTIONS} questions
              </Link>
            </div>
          </div>

          <aside className="dash-hero-card" aria-label="What your dashboard will show">
            <div className="dash-hero-card-head">
              <span>Score estimate</span>
              <i>Preview</i>
            </div>
            <div className="dash-hero-score">
              <strong>—</strong>
              <div>
                <span>Range —</span>
                <b>Take the diagnostic</b>
              </div>
            </div>
            <div className="dash-hero-split">
              <div><span>R&amp;W</span><strong>—</strong></div>
              <div><span>MATH</span><strong>—</strong></div>
            </div>
            <div className="dash-hero-next">
              <span className="mono-label">NEXT UP</span>
              <strong>Diagnostic test · 35 min</strong>
              <p>15 Reading &amp; Writing questions, 15 Math questions. Your estimate appears the moment you finish.</p>
            </div>
          </aside>
        </section>

        <div className="dash-stats dash-stats-guest">
          <div><span>Questions in the bank</span><strong>{TOTAL_QUESTIONS}</strong><small>{rwCount} R&amp;W · {mathCount} Math</small></div>
          <div><span>Content domains</span><strong>8</strong><small>Covered in every diagnostic</small></div>
          <div><span>Full-length exams</span><strong>3</strong><small>Adaptive, timed, 98 questions</small></div>
          <div><span>Price</span><strong>$0</strong><small>No card, no ads, no paywall</small></div>
        </div>

        <section className="panel dash-onboard">
          <div className="dash-panel-head">
            <div>
              <span className="mono-label">HOW IT WORKS</span>
              <h2>Three steps from <em>guess</em> to a plan.</h2>
            </div>
            <Sparkle size={28} />
          </div>
          <div className="dash-steps">
            <article>
              <span className="step-orbit">01</span>
              <Target size={22} />
              <h3>Take the diagnostic</h3>
              <p>30 questions across every domain. No feedback during the test. A clear estimated score at the end.</p>
            </article>
            <article>
              <span className="step-orbit">02</span>
              <Clipboard size={22} />
              <h3>Get your study plan</h3>
              <p>We rank your weakest domains and turn them into weekly drills, review sessions, and checkpoints.</p>
            </article>
            <article>
              <span className="step-orbit">03</span>
              <BookOpen size={22} />
              <h3>Practice and re-test</h3>
              <p>Use the {TOTAL_QUESTIONS}-question bank and three full exams. Retake the diagnostic to watch your estimate move.</p>
            </article>
          </div>
        </section>

        <section className="dash-guest-links">
          <Link className="panel dash-link-card" to="/question-bank">
            <BookOpen size={22} />
            <div>
              <strong>{TOTAL_QUESTIONS} exam-format questions</strong>
              <span>Filter by section, domain, difficulty, and status.</span>
            </div>
            <ArrowUpRight size={18} />
          </Link>
          <Link className="panel dash-link-card" to="/exams">
            <FileExam size={22} />
            <div>
              <strong>3 full-length adaptive exams</strong>
              <span>98 questions, 134 minutes, the real module order.</span>
            </div>
            <ArrowUpRight size={18} />
          </Link>
          <Link className="panel dash-link-card" to="/leaderboard">
            <TrendUp size={22} />
            <div>
              <strong>Study League</strong>
              <span>Post a full exam or practice set and take your place.</span>
            </div>
            <ArrowUpRight size={18} />
          </Link>
        </section>
      </div>
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const refresh = () => setTick((value) => value + 1);
    window.addEventListener("redline:data", refresh);
    window.addEventListener("redline:account", refresh);
    const id = setInterval(refresh, 30000);
    return () => {
      window.removeEventListener("redline:data", refresh);
      window.removeEventListener("redline:account", refresh);
      clearInterval(id);
    };
  }, []);

  if (!user) return <GuestHome />;

  const latest = getLatestDiagnostic(user.id);
  const history = getDiagnosticHistory(user.id);
  const progress = getPlanProgress(user.id);
  const plan = latest ? buildStudyPlan(latest, user) : null;
  const stats = planStats(plan, progress);
  const attempts = getAttempts();
  const attemptList = Object.values(attempts);
  const streak = user ? bumpStreak(user.id) : { current: 0, longest: 0 };
  if (user) {
    const attempts = getAttempts();
    const correct = Object.values(attempts).filter((a) => a.status === "correct").length;
    const diag = getDiagnosticHistory(user.id);
    const mistakeMeta = getMistakeMeta(user.id);
    const corrected = Object.values(mistakeMeta).filter((m) => m.corrected).length;
    const vocabCount = Object.values(getVocabProgress(user.id)).filter((v) => v.saved).length;
    evaluateAchievements(user.id, {
      diagnostics: diag.length,
      correct,
      streak: streak.current,
      exams: 0,
      corrected,
      vocab: vocabCount,
      score: diag[0]?.score || 0,
      perfectSets: 0,
    });
  }

  // Daily question of the day.
  let qotd = user ? getQotd(user.id) : null;
  if (user && !isQotdFresh(user.id)) {
    const dayNum = Math.floor(Date.now() / 86400000);
    const pick = questions[dayNum % questions.length];
    qotd = { id: pick.id, day: new Date().toISOString().slice(0, 10) };
    setQotd(user.id, qotd);
  }
  const qotdQuestion = qotd ? questions.find((q) => q.id === qotd.id) : null;
  const solved = attemptList.length;
  const correctAttempts = attemptList.filter((item) => item.status === "correct").length;
  const accuracy = solved ? Math.round((correctAttempts / solved) * 100) : 0;
  const countdown = countdownParts(user.testDate);
  const firstName = user.name.split(/\s+/)[0] || user.name;
  void tick;

  function completeTask(taskId) {
    setPlanTask(user.id, taskId, true);
  }

  return (
    <div className="page dash-page">
      <div className="container">
        <section className="dash-welcome">
          <div className="dash-welcome-copy">
            <span className="script-note">welcome back</span>
            <h1>Hey, <mark>{firstName}.</mark></h1>
            <p className="dash-lede">Here is how your prep is looking.</p>
          </div>
          <div className="dash-countdown" aria-label="Countdown to test day">
            <span className="mono-label">UNTIL THE SAT</span>
            {countdown.passed ? (
              <strong className="dash-countdown-passed">Test day is here.</strong>
            ) : (
              <div className="dash-countdown-row">
                <div><strong>{countdown.days}</strong><span>days</span></div>
                <div><strong>{countdown.hours}</strong><span>hrs</span></div>
                <div><strong>{countdown.minutes}</strong><span>min</span></div>
              </div>
            )}
            <small>{formatTestDate(user.testDate)}</small>
          </div>
        </section>

        <div className="dash-stats panel">
          <div>
            <span>Diagnostic estimate</span>
            <strong>{latest ? latest.score : "—"}</strong>
            <small>{latest ? `Range ${latest.range.low}–${latest.range.high}` : "No baseline yet"}</small>
          </div>
          <div>
            <span>Questions solved</span>
            <strong>{solved}</strong>
            <small>in this browser</small>
          </div>
          <div>
            <span>Accuracy</span>
            <strong>{solved ? `${accuracy}%` : "—"}</strong>
            <small>{solved ? `${correctAttempts} correct` : "Start a practice set"}</small>
          </div>
          <div>
            <span>Plan progress</span>
            <strong>{plan ? `${stats.percent}%` : "—"}</strong>
            <small>{plan ? `${stats.done} of ${stats.total} sessions` : "Unlocks after diagnostic"}</small>
          </div>
        </div>

        <div className="dash-grid">
          <section className="panel dash-today">
            <div className="dash-panel-head">
              <div>
                <span className="mono-label">TODAY&rsquo;S STUDY PLAN</span>
                <h2>Your next move</h2>
              </div>
              {plan ? (
                <Link className="text-link" to="/plan">
                  Full plan <ArrowRight size={15} />
                </Link>
              ) : null}
            </div>

            {!latest ? (
              <div className="dash-empty">
                <span className="dash-empty-icon"><Target size={28} /></span>
                <h3>Start with the diagnostic.</h3>
                <p>
                  You cannot build a useful plan without a baseline. Take 30 questions across all eight domains. The
                  diagnostic estimates your score and builds your weekly plan in one sitting.
                </p>
                <div className="dash-empty-meta">
                  <span><Clock size={15} /> 35 minutes</span>
                  <span>15 R&amp;W</span>
                  <span>15 Math</span>
                  <span>No feedback until the end</span>
                </div>
                <Link className="btn btn-primary btn-lg" to="/diagnostic">
                  Take the diagnostic <ArrowRight />
                </Link>
              </div>
            ) : stats.next.length ? (
              <>
                <div className="dash-next">
                  <div>
                    <span className="mono-label">
                      UP NEXT · {stats.next[0].section ? SECTION_LABELS[stats.next[0].section].toUpperCase() : "REVIEW"}
                    </span>
                    <h3>{stats.next[0].title}</h3>
                    <p>{stats.next[0].detail}</p>
                    <div className="dash-next-meta">
                      <span>{stats.next[0].day}</span>
                      <span>{stats.next[0].minutes} min</span>
                      {stats.next[0].domain ? <span>{stats.next[0].domain}</span> : null}
                    </div>
                  </div>
                  <div className="dash-next-actions">
                    <Link className="btn btn-primary" to={stats.next[0].href}>
                      Start session <ArrowRight size={16} />
                    </Link>
                    <button type="button" className="btn btn-ghost-light btn-sm" onClick={() => completeTask(stats.next[0].id)}>
                      <Check size={16} /> Mark done
                    </button>
                  </div>
                </div>

                {stats.next.slice(1).map((task) => (
                  <div className="dash-task" key={task.id}>
                    <button
                      type="button"
                      className="task-check"
                      aria-label={`Mark ${task.title} done`}
                      onClick={() => completeTask(task.id)}
                    >
                      <Check size={14} />
                    </button>
                    <div className="dash-task-main">
                      <span>{task.day} · {task.minutes} min</span>
                      <strong>{task.title}</strong>
                    </div>
                    <Link className="btn btn-outline btn-xs" to={task.href}>
                      Start <ArrowRight size={13} />
                    </Link>
                  </div>
                ))}
              </>
            ) : (
              <div className="dash-empty">
                <span className="dash-empty-icon"><Check size={28} /></span>
                <h3>Plan complete.</h3>
                <p>Every session in this plan is done. Retake the diagnostic to refresh your estimate and build a new plan.</p>
                <Link className="btn btn-primary" to="/diagnostic">Retake diagnostic <ArrowRight /></Link>
              </div>
            )}
          </section>

          <aside className="dash-side">
            <div className="panel dash-score-card">
              <div className="dash-score-head">
                <span className="mono-label">YOUR ESTIMATE</span>
                <Link to="/analytics" aria-label="Open analytics"><Bars size={18} /></Link>
              </div>
              {latest ? (
                <>
                  <div className="dash-score-big">
                    <strong>{latest.score}</strong>
                    <div>
                      <span>Range {latest.range.low}–{latest.range.high}</span>
                      <b>{latest.percentile}th percentile</b>
                    </div>
                  </div>
                  <div className="dash-score-split">
                    <div>
                      <span>Reading &amp; Writing</span>
                      <strong>{latest.rwScore}</strong>
                      <div className="dash-mini-track"><i style={{ width: `${((latest.rwScore - 200) / 600) * 100}%` }} /></div>
                    </div>
                    <div>
                      <span>Math</span>
                      <strong>{latest.mathScore}</strong>
                      <div className="dash-mini-track"><i style={{ width: `${((latest.mathScore - 200) / 600) * 100}%` }} /></div>
                    </div>
                  </div>
                  <div className="dash-weak-list">
                    <span className="mono-label">WEAKEST DOMAINS</span>
                    {latest.weakDomains.map((row) => (
                      <Link key={row.name} to={`/question-bank?domain=${encodeURIComponent(row.name)}`}>
                        <span className={`psycho-chip ${row.section === "math" ? "chip-math" : "chip-rw"} chip-topic`}>{row.name}</span>
                        <b>{row.accuracy}%</b>
                      </Link>
                    ))}
                  </div>
                  <Link className="btn btn-outline btn-block btn-sm" to="/analytics">
                    Open analytics <ArrowRight size={15} />
                  </Link>
                </>
              ) : (
                <div className="dash-score-empty">
                  <p>Your estimated score, range, and weakest domains appear here after the diagnostic.</p>
                  <Link className="btn btn-primary btn-block btn-sm" to="/diagnostic">
                    Take diagnostic <ArrowRight size={15} />
                  </Link>
                </div>
              )}
            </div>

            <div className="panel dash-quick">
              <div className="dash-panel-head">
                <div>
                  <span className="mono-label">QUICK PRACTICE</span>
                  <h3>Keep moving</h3>
                </div>
              </div>
              <Link to="/practice?mode=quick&count=10"><PencilIcon /> 10-question mixed set <ArrowRight size={14} /></Link>
              <Link to="/practice?mode=weak&count=10&adaptive=1">Weak-skill drill (adaptive) <ArrowRight size={14} /></Link>
              <Link to="/question-bank"><BookOpen size={17} /> Open the {TOTAL_QUESTIONS}-question bank <ArrowRight size={14} /></Link>
              <Link to="/exams"><FileExam size={17} /> Sit a full-length exam <ArrowRight size={14} /></Link>
            </div>

            <div className="panel dash-score-card">
              <div className="dash-score-head">
                <span className="mono-label">DAILY STREAK</span>
                <span style={{ fontWeight: 700 }}>{streak.current} 🔥</span>
              </div>
              <p style={{ fontSize: 13, margin: "6px 0 10px" }}>Longest: {streak.longest} days. Keep studying daily.</p>
              {qotdQuestion ? (
                <>
                  <span className="mono-label">QUESTION OF THE DAY</span>
                  <p style={{ fontSize: 13, margin: "6px 0 10px" }}>{qotdQuestion.prompt.slice(0, 120)}…</p>
                  <Link className="btn btn-outline btn-block btn-sm" to={`/practice?mode=single&ids=${qotdQuestion.id}`}>Try it <ArrowRight size={14} /></Link>
                </>
              ) : null}
              <div style={{ marginTop: 12 }}>
                <span className="mono-label">QUESTION OF THE WEEK</span>
                <p style={{ fontSize: 13, margin: "6px 0 10px" }}>A harder challenge. Try a 5-question hard set.</p>
                <Link className="btn btn-outline btn-block btn-sm" to="/practice?difficulty=9&count=5">Try hard set <ArrowRight size={14} /></Link>
              </div>
            </div>
          </aside>
        </div>

        {history.length > 1 ? (
          <section className="panel dash-history">
            <div className="dash-panel-head">
              <div>
                <span className="mono-label">DIAGNOSTIC HISTORY</span>
                <h2>Your last {history.length} check-ins</h2>
              </div>
              <Link className="text-link" to="/analytics">See score journey <ArrowRight size={15} /></Link>
            </div>
            <div className="dash-history-list">
              {history.slice(0, 5).map((item) => (
                <div key={item.id}>
                  <span>{new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                  <strong>{item.score}</strong>
                  <small>R&amp;W {item.rwScore} · Math {item.mathScore}</small>
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}

function PencilIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1zM14.5 6.5l3 3" />
    </svg>
  );
}
