import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AccountGate from "../components/AccountGate.jsx";
import {
  ArrowRight,
  Calendar,
  Check,
  Clipboard,
  Clock,
  Sparkle,
  Target,
} from "../components/Icons.jsx";
import { useAuth } from "../lib/auth.jsx";
import { SECTION_LABELS } from "../data/index.js";
import { buildStudyPlan, planStats } from "../lib/diagnostic.js";
import {
  daysUntil,
  formatTestDate,
  getLatestDiagnostic,
  getPlanProgress,
  setPlanTask,
} from "../lib/userData.js";

export default function StudyPlan() {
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
        title="Your study plan starts with a free account."
        text="Create an account, take the diagnostic, and we will build a week-by-week plan around your weakest domains."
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
            <h1>Take the diagnostic first. <em>Then the plan writes itself.</em></h1>
            <p>
              Your plan is built from your diagnostic results: the domains where you lost the most points become your first weekly
              drills. It takes about 35 minutes to unlock.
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
  const days = daysUntil(user.testDate);
  const next = stats.next[0];

  function toggleTask(taskId) {
    setPlanTask(user.id, taskId, !progress[taskId]);
    setTick((value) => value + 1);
  }

  return (
    <div className="page plan-page">
      <div className="container plan-wrap">
        <section className="plan-head">
          <div>
            <span className="script-note">your study plan</span>
            <h1>Built around <em>your gaps.</em></h1>
            <p>
              {plan.weeks.length} weeks of focused work, starting from your diagnostic on{" "}
              {new Date(latest.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}. Tick each session as you
              finish it. Retake the diagnostic any time to rebuild the plan.
            </p>
          </div>
          <div className="plan-head-side">
            <div><span>Test date</span><strong>{formatTestDate(user.testDate)}</strong></div>
            <div><span>Days left</span><strong>{days > 0 ? days : days === 0 ? "Today" : "—"}</strong></div>
            <div><span>Baseline</span><strong>{latest.score}</strong></div>
          </div>
        </section>

        <div className="panel plan-progress">
          <div className="plan-progress-top">
            <div>
              <span className="mono-label">PLAN PROGRESS</span>
              <strong>{stats.done} <i>of {stats.total} sessions complete</i></strong>
            </div>
            <span className="plan-progress-pct">{stats.percent}%</span>
          </div>
          <div className="plan-progress-track"><i style={{ width: `${stats.percent}%` }} /></div>
          <div className="plan-progress-focus">
            <span>Weakest domains from your diagnostic:</span>
            {latest.weakDomains.map((item) => (
              <b key={item.name}>{item.name} · {item.accuracy}%</b>
            ))}
          </div>
        </div>

        {next ? (
          <section className="panel plan-next">
            <div className="plan-next-copy">
              <span className="mono-label">
                UP NEXT · {next.section ? SECTION_LABELS[next.section].toUpperCase() : "REVIEW"}
              </span>
              <h2>{next.title}</h2>
              <p>{next.detail}</p>
              <div className="plan-next-meta">
                <span><Clock size={15} /> {next.minutes} min</span>
                <span>{next.day}</span>
                {next.domain ? <span>{next.domain}</span> : null}
              </div>
            </div>
            <div className="plan-next-actions">
              <Link className="btn btn-primary btn-lg" to={next.href}>Start session <ArrowRight /></Link>
              <button type="button" className="btn btn-outline" onClick={() => toggleTask(next.id)}>
                <Check size={16} /> Mark done
              </button>
            </div>
          </section>
        ) : (
          <section className="panel plan-complete">
            <span className="gate-icon"><Sparkle size={24} /></span>
            <div>
              <span className="mono-label">PLAN COMPLETE</span>
              <h2>Every session is done. <em>Now prove it stuck.</em></h2>
              <p>Retake the diagnostic or sit a full-length exam. Then come back for a fresh plan.</p>
            </div>
            <Link className="btn btn-primary" to="/diagnostic">Retake diagnostic <ArrowRight /></Link>
          </section>
        )}

        <div className="plan-weeks">
          {plan.weeks.map((week) => {
            const weekDone = week.tasks.filter((task) => progress[task.id]).length;
            return (
              <article className="panel plan-week" key={week.week}>
                <div className="plan-week-head">
                  <div className="plan-week-title">
                    <span className="plan-week-num">WEEK {week.week}</span>
                    <h2>{week.title}</h2>
                    <div className="plan-week-tags">
                      {week.focus.map((name) => <span key={name} className="psycho-chip chip-neutral chip-topic">{name}</span>)}
                    </div>
                  </div>
                  <div className="plan-week-count">
                    <strong>{weekDone}<i>/{week.tasks.length}</i></strong>
                    <span>sessions done</span>
                  </div>
                </div>
                <div className="plan-task-list">
                  {week.tasks.map((task) => {
                    const done = Boolean(progress[task.id]);
                    return (
                      <div className={`plan-task${done ? " is-done" : ""}`} key={task.id}>
                        <button
                          type="button"
                          className={`task-check task-check-lg${done ? " is-checked" : ""}`}
                          aria-label={done ? `Mark ${task.title} as not done` : `Mark ${task.title} as done`}
                          aria-pressed={done}
                          onClick={() => toggleTask(task.id)}
                        >
                          {done ? <Check size={15} /> : null}
                        </button>
                        <div className="plan-task-main">
                          <span>{task.day} · {task.minutes} min</span>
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
              </article>
            );
          })}
        </div>

        <div className="plan-footnote">
          <Target size={18} />
          <p>
            Plan sessions open a focused practice set filtered to the domain, or send you to missed questions and exams. Every link
            uses your merged question bank, including any licensed official questions loaded into the site.
          </p>
        </div>
      </div>
    </div>
  );
}
