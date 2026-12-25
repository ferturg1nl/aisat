import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AccountGate from "../components/AccountGate.jsx";
import { ArrowRight, Trophy } from "../components/Icons.jsx";
import { useAuth } from "../lib/auth.jsx";
import { getXP, levelFor } from "../lib/userData.js";
import { getAttempts } from "../lib/store.js";
import { getMistakeMeta } from "../lib/mistakes.js";
import { getVocabProgress } from "../lib/vocab.js";
import { getDiagnosticHistory } from "../lib/userData.js";
import { allAchievements, getAchievements, evaluateAchievements } from "../lib/progress.js";

export default function Achievements() {
  const { user } = useAuth();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const refresh = () => setTick((v) => v + 1);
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
        title="Achievements need an account."
        text="Create a free account to track badges and progress."
      />
    );
  }

  const attempts = Object.values(getAttempts());
  const correct = attempts.filter((a) => a.status === "correct").length;
  const diag = getDiagnosticHistory(user.id);
  const xp = getXP(user.id);
  const lvl = levelFor(xp);
  const mistakeMeta = getMistakeMeta(user.id);
  const corrected = Object.values(mistakeMeta).filter((m) => m.corrected).length;
  const vocabCount = Object.values(getVocabProgress(user.id)).filter((v) => v.saved).length;
  const exams = 0; // could be derived; keep simple

  const ctx = {
    diagnostics: diag.length,
    correct,
    streak: 0,
    exams,
    corrected,
    vocab: vocabCount,
    score: diag[0]?.score || 0,
    perfectSets: 0,
  };

  // bump streak implicitly via daily visit
  evaluateAchievements(user.id, ctx);
  const unlocked = new Set(getAchievements(user.id));
  void tick;

  return (
    <div className="page achievements-page">
      <section className="page-head">
        <div className="container">
          <p className="eyebrow"><span>ACHIEVEMENTS</span> Badges and milestones</p>
          <h1>Your badges.<br /><em>Keep collecting.</em></h1>
          <p className="page-lede">
            Badges unlock as you study. They are saved on this device with your account.
          </p>
        </div>
      </section>
      <div className="container">
        <div className="dash-stats" style={{ marginBottom: 20 }}>
          <div><span>Level</span><strong>{lvl.level}</strong><small>{xp} XP</small></div>
          <div><span>Unlocked</span><strong>{unlocked.size}</strong><small>of {allAchievements().length}</small></div>
          <div><span>Correct</span><strong>{correct}</strong><small>answers</small></div>
          <div><span>Diags</span><strong>{diag.length}</strong><small>taken</small></div>
        </div>
        <div className="bank-list">
          {allAchievements().map((a) => {
            const done = unlocked.has(a.id);
            return (
              <article className={`bank-q${done ? " is-answered is-correct" : ""}`} key={a.id}>
                <div className="bank-q-num">{done ? "★" : "☆"}</div>
                <div className="bank-q-main">
                  <div className="bank-q-tags">
                    <span className={`status-pill ${done ? "status-correct" : "status-skipped"}`}>{done ? "Unlocked" : "Locked"}</span>
                  </div>
                  <p className="bank-q-prompt" style={{ fontWeight: 600 }}>{a.name}</p>
                  <p style={{ fontSize: 13, color: "var(--ink-soft, #555)" }}>{a.desc}</p>
                </div>
              </article>
            );
          })}
        </div>
        <div style={{ marginTop: 20 }}>
          <Link className="btn btn-outline" to="/">Back to dashboard <ArrowRight size={14} /></Link>
        </div>
      </div>
    </div>
  );
}
