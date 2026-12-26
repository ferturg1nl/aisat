import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import QuestionPanel from "../components/QuestionPanel.jsx";
import { ArrowRight, BookOpen, Check, ChevronLeft, Close, Pencil } from "../components/Icons.jsx";
import { useAuth } from "../lib/auth.jsx";
import { questionById } from "../data/index.js";
import { getAttempts } from "../lib/store.js";
import { DOMAINS, SECTION_LABELS, SECTION_SHORT } from "../data/index.js";
import {
  ensureMistakeEntries,
  getMistakeMeta,
  isMistakeDue,
  markMistakeCorrected,
  recordMistakeReview,
  setMistakeNote,
  setMistakeTag,
} from "../lib/mistakes.js";

export default function Mistakes() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tick, setTick] = useState(0);
  const [section, setSection] = useState("all");
  const [domain, setDomain] = useState("all");
  const [showCorrected, setShowCorrected] = useState(false);
  const [dueOnly, setDueOnly] = useState(false);
  const [tagFilter, setTagFilter] = useState("all");
  const [notesDraft, setNotesDraft] = useState({});
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    const refresh = () => setTick((v) => v + 1);
    window.addEventListener("redline:data", refresh);
    window.addEventListener("redline:account", refresh);
    return () => {
      window.removeEventListener("redline:data", refresh);
      window.removeEventListener("redline:account", refresh);
    };
  }, []);

  const userId = user?.id || "guest";
  const isGuest = !user;

  const attempts = getAttempts();
  const missedIds = Object.keys(attempts).filter((id) => attempts[id]?.status === "incorrect" && questionById[id]);
  ensureMistakeEntries(userId, missedIds);
  const meta = getMistakeMeta(userId);
  void tick;

  const items = missedIds
    .map((id) => {
      const q = questionById[id];
      const m = meta[id] || { note: "", corrected: false };
      return { q, id, meta: m, attempt: attempts[id] };
    })
    .filter((row) => (section === "all" || row.q.section === section))
    .filter((row) => (domain === "all" || row.q.domain === domain))
    .filter((row) => (showCorrected ? true : !row.meta.corrected))
    .filter((row) => (dueOnly ? isMistakeDue(userId, row.id) : true))
    .filter((row) => (tagFilter === "all" ? true : (row.meta.tag || "none") === tagFilter));

  const totalMissed = missedIds.length;
  const correctedCount = missedIds.filter((id) => meta[id]?.corrected).length;
  const activeCount = totalMissed - correctedCount;

  function retryAll() {
    const ids = items.map((r) => r.id).join(",");
    if (ids) navigate(`/practice?mode=retry&ids=${ids}`);
  }

  function retryOne(id) {
    navigate(`/practice?mode=single&ids=${id}`);
  }

  function saveNote(id) {
    const draft = notesDraft[id];
    if (draft === undefined) return;
    setMistakeNote(userId, id, draft);
    setNotesDraft((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }

  return (
    <div className="page mistakes-page">
      {isGuest ? (
        <div className="container" style={{ marginTop: 12 }}>
          <div className="panel" style={{ padding: 12, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <span style={{ fontSize: 13 }}>You are reviewing as a guest. Your notes and corrected status are saved on this device only.</span>
            <Link className="btn btn-outline btn-sm" to="/signup">Create an account to sync <ArrowRight size={13} /></Link>
          </div>
        </div>
      ) : null}
      <section className="page-head">
        <div className="container">
          <p className="eyebrow"><span>MISTAKE REVIEW</span> Learn from the misses</p>
          <h1>Your mistake log.<br /><em>Turn misses into points.</em></h1>
          <p className="page-lede">
            Every question you miss is saved here with its explanation. Add a note about why you missed it, mark it
            corrected after a clean retry, and run the missed set again.
          </p>
        </div>
      </section>

      <div className="container">
        <div className="dash-stats" style={{ marginBottom: 20 }}>
          <div><span>Missed questions</span><strong>{totalMissed}</strong><small>in this browser</small></div>
          <div><span>Still active</span><strong>{activeCount}</strong><small>to retry</small></div>
          <div><span>Corrected</span><strong>{correctedCount}</strong><small>clean retries</small></div>
          <div><span>Accuracy on retry</span><strong>{totalMissed ? Math.round((correctedCount / totalMissed) * 100) : 0}%</strong><small>of logged misses</small></div>
        </div>

        <div className="bank-toolbar" style={{ marginBottom: 16 }}>
          <div className="filter-pills">
            {["all", "rw", "math"].map((s) => (
              <button key={s} type="button" className={`filter-pill${section === s ? " is-active" : ""}`} onClick={() => setSection(s)}>
                {s === "all" ? "All" : s === "rw" ? "R&W" : "Math"}
              </button>
            ))}
          </div>
          <select value={domain} onChange={(e) => setDomain(e.target.value)} style={{ padding: "6px 10px", borderRadius: 8 }}>
            <option value="all">All domains</option>
            {DOMAINS.filter((d) => section === "all" || d.section === section).map((d) => (
              <option key={d.name} value={d.name}>{d.name}</option>
            ))}
          </select>
          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
            <input type="checkbox" checked={showCorrected} onChange={(e) => setShowCorrected(e.target.checked)} />
            Show corrected
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
            <input type="checkbox" checked={dueOnly} onChange={(e) => setDueOnly(e.target.checked)} />
            Due for review only
          </label>
          <select value={tagFilter} onChange={(e) => setTagFilter(e.target.value)} style={{ padding: "6px 10px", borderRadius: 8 }}>
            <option value="all">All tags</option>
            <option value="careless">Careless</option>
            <option value="concept">Concept</option>
            <option value="time">Time pressure</option>
            <option value="vocab">Vocabulary</option>
            <option value="none">Untagged</option>
          </select>
          <button type="button" className="btn btn-primary btn-sm" disabled={!items.length} onClick={retryAll}>
            Retry these ({items.length}) <ArrowRight size={14} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="bank-empty">
            <span className="mono-label">NO MISSES</span>
            <h3>{totalMissed ? "Nothing matches these filters." : "No missed questions yet."}</h3>
            <p>{totalMissed ? "Adjust the filters or show corrected questions." : "Practice some questions. Misses will appear here automatically."}</p>
            <Link className="btn btn-primary" to="/question-bank">Open the question bank <ArrowRight /></Link>
          </div>
        ) : (
          <div className="bank-list">
            {items.map((row) => {
              const q = row.q;
              const noteValue = notesDraft[row.id] !== undefined ? notesDraft[row.id] : row.meta.note || "";
              const isExpanded = expanded[row.id];
              return (
                <article className={`bank-q${row.meta.corrected ? " is-answered is-correct" : " is-answered is-incorrect"}`} key={row.id}>
                  <div className="bank-q-num">{row.meta.corrected ? "✓" : "!"}</div>
                  <div className="bank-q-main">
                    <div className="bank-q-tags">
                      <span className={`psycho-chip ${q.section === "math" ? "chip-math" : "chip-rw"} chip-topic`}>{SECTION_SHORT[q.section]}</span>
                      <span className="psycho-chip chip-neutral chip-topic">{q.domain}</span>
                      <i aria-hidden="true" />
                      <span>{q.skill}</span>
                      <span className={`diff diff-${q.difficulty}`}>{q.difficulty}</span>
                      {row.meta.corrected ? <span className="status-pill status-correct">Corrected</span> : <span className="status-pill status-incorrect">Missed</span>}
                      {row.meta.tag ? <span className="status-pill">{row.meta.tag}</span> : null}
                    </div>
                    <p className="bank-q-prompt">{q.prompt.slice(0, 200)}{q.prompt.length > 200 ? "…" : ""}</p>
                    <div className="bank-q-foot">
                      <span className="status-pill status-incorrect">Your last answer was incorrect</span>
                      {row.meta.note ? <span className="saved-flag"><Pencil size={13} /> Note saved</span> : null}
                    </div>

                    {isExpanded ? (
                      <div style={{ marginTop: 12, padding: 12, background: "var(--paper-2, #f4f1ea)", borderRadius: 10 }}>
                        <QuestionPanel q={q} value={q.answer} disabled revealed result="correct" />
                        <p style={{ marginTop: 10, fontSize: 14, lineHeight: 1.5 }}>{q.explanation}</p>
                        <div style={{ marginTop: 10 }}>
                          <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Your note (why you missed it)</label>
                          <textarea
                            value={noteValue}
                            onChange={(e) => setNotesDraft((prev) => ({ ...prev, [row.id]: e.target.value }))}
                            onBlur={() => saveNote(row.id)}
                            placeholder="e.g. I rushed the algebra; forgot to distribute the negative."
                            rows={3}
                            style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #ccc", fontFamily: "inherit", fontSize: 13 }}
                          />
                        </div>
                        <div style={{ marginTop: 10 }}>
                          <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Tag (why you missed it)</label>
                          <select
                            value={row.meta.tag || ""}
                            onChange={(e) => { setMistakeTag(userId, row.id, e.target.value || null); setTick((v) => v + 1); }}
                            style={{ padding: "6px 10px", borderRadius: 8, border: "1px solid #ccc", fontFamily: "inherit", fontSize: 13 }}
                          >
                            <option value="">No tag</option>
                            <option value="careless">Careless</option>
                            <option value="concept">Concept</option>
                            <option value="time">Time pressure</option>
                            <option value="vocab">Vocabulary</option>
                          </select>
                        </div>
                        <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                          <button type="button" className="btn btn-outline btn-xs" onClick={() => retryOne(row.id)}>
                            Retry this question <ArrowRight size={13} />
                          </button>
                          <button
                            type="button"
                            className={`btn btn-xs ${row.meta.corrected ? "btn-ghost" : "btn-primary"}`}
                            onClick={() => markMistakeCorrected(userId, row.id, !row.meta.corrected)}
                          >
                            <Check size={13} /> {row.meta.corrected ? "Mark as not corrected" : "Mark corrected"}
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                  <div className="bank-q-actions">
                    <button type="button" className="btn btn-outline btn-xs" onClick={() => setExpanded((prev) => ({ ...prev, [row.id]: !prev[row.id] }))}>
                      {isExpanded ? "Hide" : "Review"} <ChevronLeft size={13} style={{ transform: isExpanded ? "rotate(90deg)" : "rotate(-90deg)" }} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
