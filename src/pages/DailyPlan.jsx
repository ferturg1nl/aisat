import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AccountGate from "../components/AccountGate.jsx";
import {
  ArrowRight,
  BookOpen,
  Check,
  Clipboard,
  Clock,
  FileExam,
  Sparkle,
  Target,
} from "../components/Icons.jsx";
import { useAuth } from "../lib/auth.jsx";
import { SECTION_LABELS } from "../data/index.js";
import { buildStudyPlan, planStats } from "../lib/diagnostic.js";
import {
  bumpStreak,
  getQotd,
  getStreak,
  isQotdFresh,
  setQotd,
} from "../lib/progress.js";
import { questions } from "../data/index.js";
import {
  daysUntil,
  formatTestDate,
  getLatestDiagnostic,
  getPlanProgress,
  setPlanTask,
} from "../lib/userData.js";

export default function DailyPlan() {
  const { user } = useAuth();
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

  if (!user) {
    return (
      <AccountGate
        title="Your daily plan starts with a free account."
        text="Create an account, take the diagnostic, and get a day-by-day plan built around your weakest domains."
      />
    );
  }

  const latest = getLatestDiagnostic(user.id);
  void tick;

  if (!latest) {
    return (
      <div className="page plan-page">
        <div className="container plan-wrap">
          <div className="panel plan-empty">
            <span className="gate-icon"><Clipboard size={26} /></span>
            <span className="mono-label">NO PLAN YET</span>
            <h1>Take the diagnostic first. <em>Then today&rsquo;s plan writes itself.</em></h1>
            <p>
              Your daily plan is built from your diagnostic results: the domains where you lost the most points become
              your first sessions. It takes about 35 minutes to unlock.
            </p>
            <div className="gate-actions">
              <Link className="btn btn-primary btn-lg" to="/diagnostic">Take the diagnostic <ArrowRight /></Link>
              <Link className="btn btn-outline btn-lg" to="/">Back to dashboard</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const plan = buildStudyPlan(latest, user);
  const progress = getPlanProgress(user.id);
  const stats = planStats(plan, progress);
  const streak = bumpStreak(user.id);
  const todayTasks = stats.next.slice(0, 3);

  // Question of the day.
  let qotd = getQotd(user.id);
  if (!isQotdFresh(user.id)) {
    const dayNum = Math.floor(Date.now() / 86400000);
    const pick = questions[dayNum % questions.length];
    qotd = { id: pick.id, day: new Date().toISOString().slice(0, 10) };
    setQotd(user.id, qotd);
  }
  const qotdQuestion = qotd ? questions.find((q) => q.id === qotd.id) : null;

  function toggleTask(taskId, done) {
    setPlanTask(user.id, taskId, done);
    setTick((value) => value + 1);
  }

  return (
    <div className="page plan-page">
      <div className="container plan-wrap">
        <section className="plan-head">
          <div>
            <span className="script-note">today&rsquo;s plan</span>
            <h1>What to do <em>today.</em></h1>
            <p>
              Three focused sessions for today, chosen from your plan. Tick each as you finish. Come back tomorrow for
              the next set.
            </p>
          </div>
          <div className="plan-head-side">
            <div><span>Streak</span><strong>{streak.current} 🔥</strong></div>
            <div><span>Days left</span><strong>{daysUntil(user.testDate) > 0 ? daysUntil(user.testDate) : "—"}</strong></div>
            <div><span>Plan progress</span><strong>{stats.percent}%</strong></div>
          </div>
        </section>

        {todayTasks.length ? (
          <div className="plan-task-list">
            {todayTasks.map((task) => {
              const done = Boolean(progress[task.id]);
              return (
                <div className={`plan-task${done ? " is-done" : ""}`} key={task.id}>
                  <button
                    type="button"
                    className={`task-check task-check-lg${done ? " is-checked" : ""}`}
                    aria-label={done ? `Mark ${task.title} as not done` : `Mark ${task.title} as done`}
                    aria-pressed={done}
                    onClick={() => toggleTask(task.id, !done)}
                  >
                    {done ? <Check size={15} /> : null}
                  </button>
                  <div className="plan-task-main">
                    <span>{task.day} · {task.minutes} min{task.section ? ` · ${SECTION_LABELS[task.section]}` : ""}</span>
                    <strong>{task.title}</strong>
                    <p>{task.detail}</p>
                  </div>
                  <Link className={`btn btn-xs ${done ? "btn-ghost" : "btn-outline"}`} to={task.href}>
                    {done ? "Revisit" : "Start"} <ArrowRight size={13} />
                  </Link>
                </div>
              );
            })}
          </div>
        ) : (
          <section className="panel plan-complete">
            <span className="gate-icon"><Sparkle size={24} /></span>
            <div>
              <span className="mono-label">ALL DONE TODAY</span>
              <h2>Every session is done. <em>Now prove it stuck.</em></h2>
              <p>Retake the diagnostic or sit a full-length exam. Then come back for a fresh plan.</p>
            </div>
            <Link className="btn btn-primary" to="/diagnostic">Retake diagnostic <ArrowRight /></Link>
          </section>
        )}

        <div className="dash-grid" style={{ marginTop: 24 }}>
          <section className="panel dash-quick">
            <div className="dash-panel-head">
              <div>
                <span className="mono-label">QUICK PRACTICE</span>
                <h3>Keep moving</h3>
              </div>
            </div>
            <Link to="/practice?mode=quick&count=10"><PencilIcon /> 10-question mixed set <ArrowRight size={14} /></Link>
            <Link to="/practice?mode=weak&count=10">Weak-skill drill <ArrowRight size={14} /></Link>
            <Link to="/question-bank"><BookOpen size={17} /> Open the question bank <ArrowRight size={14} /></Link>
            <Link to="/exams"><FileExam size={17} /> Sit a full-length exam <ArrowRight size={14} /></Link>
          </section>

          <aside className="panel dash-score-card">
            <div className="dash-score-head">
              <span className="mono-label">QUESTION OF THE DAY</span>
            </div>
            {qotdQuestion ? (
              <>
                <p style={{ fontSize: 13, margin: "6px 0 10px" }}>{qotdQuestion.prompt.slice(0, 140)}…</p>
                <Link className="btn btn-outline btn-block btn-sm" to={`/practice?mode=single&ids=${qotdQuestion.id}`}>Try it <ArrowRight size={14} /></Link>
              </>
            ) : (
              <p style={{ fontSize: 13 }}>No question today.</p>
            )}
            <div style={{ marginTop: 12 }}>
              <Link className="text-link" to="/plan">Full weekly plan <ArrowRight size={15} /></Link>
            </div>
          </aside>
        </div>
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
