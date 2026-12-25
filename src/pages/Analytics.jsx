import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AccountGate from "../components/AccountGate.jsx";
import {
  ArrowRight,
  Bars,
  Calendar,
  Clipboard,
  Target,
  TrendUp,
} from "../components/Icons.jsx";
import { useAuth } from "../lib/auth.jsx";
import { SECTION_LABELS, questionById } from "../data/index.js";
import { getAttempts } from "../lib/store.js";
import { getMistakeMeta } from "../lib/mistakes.js";
import {
  daysUntil,
  formatTestDate,
  getDiagnosticHistory,
  getLatestDiagnostic,
} from "../lib/userData.js";

function ScoreChart({ history }) {
  const points = [...history].reverse().slice(-8);
  if (!points.length) return null;

  const width = 560;
  const height = 220;
  const left = 46;
  const right = 20;
  const top = 20;
  const bottom = 34;
  const scores = points.map((item) => item.score);
  let min = Math.max(400, Math.floor((Math.min(...scores) - 50) / 50) * 50);
  let max = Math.min(1600, Math.ceil((Math.max(...scores) + 50) / 50) * 50);
  if (max - min < 100) {
    max = Math.min(1600, min + 100);
    if (max - min < 100) min = Math.max(400, max - 100);
  }
  const plotW = width - left - right;
  const plotH = height - top - bottom;
  const xFor = (i) => (points.length === 1 ? left + plotW / 2 : left + (i * plotW) / (points.length - 1));
  const yFor = (score) => top + (1 - (score - min) / (max - min)) * plotH;
  const ticks = [min, Math.round((min + max) / 2), max];
  const sameDay = new Set(points.map((item) => new Date(item.createdAt).toDateString())).size === 1;
  const path = points.map((item, i) => `${i === 0 ? "M" : "L"} ${xFor(i).toFixed(1)} ${yFor(item.score).toFixed(1)}`).join(" ");

  return (
    <svg className="analytics-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Estimated score over your diagnostic attempts">
      {ticks.map((tick) => (
        <g key={tick}>
          <line x1={left} x2={width - right} y1={yFor(tick)} y2={yFor(tick)} stroke="rgba(26,21,18,0.1)" strokeDasharray="3 5" />
          <text x={left - 10} y={yFor(tick) + 4} textAnchor="end" fontSize="11" fill="#746a63" fontFamily="IBM Plex Mono, monospace">{tick}</text>
        </g>
      ))}
      {points.length > 1 ? (
        <path d={`${path} L ${xFor(points.length - 1).toFixed(1)} ${height - bottom} L ${xFor(0).toFixed(1)} ${height - bottom} Z`} fill="rgba(125,31,42,0.07)" />
      ) : null}
      <path d={path} fill="none" stroke="#7d1f2a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((item, i) => (
        <g key={item.id}>
          <circle cx={xFor(i)} cy={yFor(item.score)} r="5" fill="#fffdf9" stroke="#7d1f2a" strokeWidth="2.5" />
          <text x={xFor(i)} y={yFor(item.score) - 12} textAnchor="middle" fontSize="11" fontWeight="600" fill="#1a1512">{item.score}</text>
          <text x={xFor(i)} y={height - 10} textAnchor="middle" fontSize="10" fill="#746a63" fontFamily="IBM Plex Mono, monospace">
            {sameDay
              ? new Date(item.createdAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
              : new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function Analytics() {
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
        title="Analytics is part of your free account."
        text="Create an account and take the diagnostic to see your estimated score, score history, and domain accuracy."
      />
    );
  }

  const latest = getLatestDiagnostic(user.id);
  const history = getDiagnosticHistory(user.id);
  const attempts = getAttempts();
  const mistakeMeta = getMistakeMeta(user.id);
  // Weakness dashboard: domains with most misses.
  const domainMiss = {};
  for (const [id, a] of Object.entries(attempts)) {
    const q = questionById[id];
    if (!q) continue;
    if (!domainMiss[q.domain]) domainMiss[q.domain] = { name: q.domain, section: q.section, missed: 0, total: 0 };
    domainMiss[q.domain].total += 1;
    if (a.status !== "correct") domainMiss[q.domain].missed += 1;
  }
  const weakDomains = Object.values(domainMiss)
    .filter((d) => d.total >= 3)
    .sort((a, b) => b.missed / b.total - a.missed / a.total)
    .slice(0, 6);
  void tick;
  const days = daysUntil(user.testDate);

  if (!latest) {
    return (
      <div className="page analytics-page">
        <div className="container analytics-wrap">
          <div className="panel plan-empty">
            <span className="gate-icon"><Bars size={26} /></span>
            <span className="mono-label">NO DATA YET</span>
            <h1>Your analytics start with <em>one diagnostic.</em></h1>
            <p>Take the 35-minute diagnostic to get an estimated score, a range, and a domain-by-domain breakdown.</p>
            <div className="gate-actions">
              <Link className="btn btn-primary btn-lg" to="/diagnostic">Take the diagnostic <ArrowRight /></Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const previous = history[1] || null;
  const delta = previous ? latest.score - previous.score : null;

  return (
    <div className="page analytics-page">
      <div className="container analytics-wrap">
        <section className="analytics-head">
          <div>
            <span className="script-note">where you stand</span>
            <h1>Analytics</h1>
            <p>Your live estimate, score history, and the domains holding your score back.</p>
          </div>
          <div className="analytics-head-actions">
            <button type="button" className="analytics-filter is-active">All</button>
            <Link className="btn btn-outline btn-sm" to="/diagnostic">Retake diagnostic</Link>
          </div>
        </section>

        <div className="analytics-grid">
          <section className="panel analytics-score-card">
            <span className="mono-label">LIVE SAT ESTIMATE</span>
            <div className="analytics-score-main">
              <strong>{latest.score}</strong>
              <span className="analytics-held">Est.</span>
            </div>
            <p className="analytics-range">Estimated range {latest.range.low}–{latest.range.high}</p>
            <div className="analytics-test-row">
              <Calendar size={16} />
              <span>{days > 0 ? `${days} days until your SAT` : days === 0 ? "Your SAT is today" : "Test date has passed"}</span>
              <b>{formatTestDate(user.testDate)}</b>
            </div>
            <div className="analytics-section-split">
              <div>
                <span>Reading &amp; Writing</span>
                <strong>{latest.rwScore}</strong>
                <div className="analytics-track"><i style={{ width: `${((latest.rwScore - 200) / 600) * 100}%` }} /></div>
                <small>{latest.rw.correct} of {latest.rw.total} correct on diagnostic</small>
              </div>
              <div>
                <span>Math</span>
                <strong>{latest.mathScore}</strong>
                <div className="analytics-track"><i style={{ width: `${((latest.mathScore - 200) / 600) * 100}%` }} /></div>
                <small>{latest.math.correct} of {latest.math.total} correct on diagnostic</small>
              </div>
            </div>
            <div className="analytics-percentile">
              <span><b>{latest.percentile}th</b> percentile</span>
              <small>Approximate, based on your estimated total. Not an official SAT score.</small>
            </div>
            <Link className="analytics-next-step" to="/plan">
              <div>
                <span>BEST NEXT STEP</span>
                <strong>Open your {days > 0 ? `${Math.min(6, Math.max(2, Math.ceil(days / 7)))}-week` : ""} study plan</strong>
                <small>Start with {latest.weakDomains[0]?.name || "your weakest domain"}.</small>
              </div>
              <ArrowRight size={20} />
            </Link>
          </section>

          <div className="analytics-main">
            <section className="panel analytics-journey">
              <div className="dash-panel-head">
                <div>
                  <span className="mono-label">SCORE JOURNEY</span>
                  <h2>Your estimates over time</h2>
                </div>
                {delta !== null ? (
                  <span className={`analytics-delta${delta >= 0 ? " is-up" : " is-down"}`}>
                    <TrendUp size={15} /> {delta >= 0 ? "+" : ""}{delta} vs last
                  </span>
                ) : (
                  <span className="analytics-delta"><Target size={15} /> First baseline</span>
                )}
              </div>
              <ScoreChart history={history} />
              <div className="analytics-summary-strip">
                <div><span>Latest total</span><strong>{latest.score}</strong></div>
                <div><span>Reading &amp; Writing</span><strong>{latest.rwScore}</strong></div>
                <div><span>Math</span><strong>{latest.mathScore}</strong></div>
                <div><span>Attempts</span><strong>{history.length}</strong></div>
              </div>
            </section>

            <section className="panel analytics-domains">
              <div className="dash-panel-head">
                <div>
                  <span className="mono-label">THE SKILLS BEHIND YOUR SCORE</span>
                  <h2>Accuracy by domain</h2>
                </div>
                <Link className="text-link" to="/question-bank">Practice by domain <ArrowRight size={15} /></Link>
              </div>
              <div className="analytics-domain-list">
                {latest.domains.map((row) => (
                  <div className="analytics-domain-row" key={row.name}>
                    <div className="analytics-domain-main">
                      <span className={`psycho-chip ${row.section === "math" ? "chip-math" : "chip-rw"} chip-topic`}>{row.section === "rw" ? "R&W" : "MATH"}</span>
                      <div>
                        <strong>{row.name}</strong>
                        <small>{SECTION_LABELS[row.section]} · {row.correct}/{row.total} correct</small>
                      </div>
                    </div>
                    <div className="analytics-domain-bar">
                      <div className="breakdown-track"><i style={{ width: `${row.accuracy}%` }} /></div>
                    </div>
                    <b className={row.accuracy < 60 ? "is-low" : row.accuracy >= 80 ? "is-high" : ""}>{row.accuracy}%</b>
                  </div>
                ))}
              </div>
            </section>

            <section className="panel analytics-domains">
              <div className="dash-panel-head">
                <div>
                  <span className="mono-label">WEAKNESS DASHBOARD</span>
                  <h2>Domains you miss most in practice</h2>
                </div>
                <Link className="text-link" to="/mistakes">Mistake review <ArrowRight size={15} /></Link>
              </div>
              {weakDomains.length === 0 ? (
                <p style={{ fontSize: 14, color: "#6b6560" }}>Practice more questions to see your weakness dashboard.</p>
              ) : (
                <div className="analytics-domain-list">
                  {weakDomains.map((row) => (
                    <div className="analytics-domain-row" key={row.name}>
                      <div className="analytics-domain-main">
                        <span className={`psycho-chip ${row.section === "math" ? "chip-math" : "chip-rw"} chip-topic`}>{row.section === "rw" ? "R&W" : "MATH"}</span>
                        <div>
                          <strong>{row.name}</strong>
                          <small>{row.missed} missed of {row.total} attempted</small>
                        </div>
                      </div>
                      <div className="analytics-domain-bar">
                        <div className="breakdown-track"><i style={{ width: `${(row.missed / row.total) * 100}%` }} /></div>
                      </div>
                      <b className="is-low">{Math.round((row.missed / row.total) * 100)}%</b>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="panel analytics-history">
              <div className="dash-panel-head">
                <div>
                  <span className="mono-label">ALL ATTEMPTS</span>
                  <h2>Diagnostic history</h2>
                </div>
                <Link className="btn btn-outline btn-xs" to="/plan"><Clipboard size={14} /> Study plan</Link>
              </div>
              <div className="analytics-history-list">
                {history.map((item) => (
                  <div key={item.id}>
                    <span>{new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                    <strong>{item.score}</strong>
                    <small>R&amp;W {item.rwScore} · Math {item.mathScore}</small>
                    <small>{item.correct}/{item.total} correct · {item.percentile}th percentile</small>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
