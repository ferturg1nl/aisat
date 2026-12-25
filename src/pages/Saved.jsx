import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AccountGate from "../components/AccountGate.jsx";
import QuestionPanel from "../components/QuestionPanel.jsx";
import { ArrowRight, Bookmark, Check, ChevronLeft, Close } from "../components/Icons.jsx";
import { useAuth } from "../lib/auth.jsx";
import { questionById } from "../data/index.js";
import { DOMAINS, SECTION_LABELS, SECTION_SHORT } from "../data/index.js";
import { getBookmarks, toggleBookmark } from "../lib/store.js";

export default function Saved() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tick, setTick] = useState(0);
  const [section, setSection] = useState("all");
  const [domain, setDomain] = useState("all");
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

  if (!user) {
    return (
      <AccountGate
        title="Saved questions need an account."
        text="Create a free account so saved questions follow you across sessions."
      />
    );
  }

  const bookmarks = getBookmarks();
  const rows = bookmarks
    .map((id) => questionById[id])
    .filter(Boolean)
    .filter((q) => (section === "all" || q.section === section))
    .filter((q) => (domain === "all" || q.domain === domain));

  function retryAll() {
    const ids = rows.map((q) => q.id).join(",");
    if (ids) navigate(`/practice?mode=retry&ids=${ids}`);
  }

  function unsave(id) {
    toggleBookmark(id);
    setTick((v) => v + 1);
  }

  return (
    <div className="page saved-page">
      <section className="page-head">
        <div className="container">
          <p className="eyebrow"><span>SAVED QUESTIONS</span> Your bookmarked set</p>
          <h1>Saved questions.<br /><em>Review on demand.</em></h1>
          <p className="page-lede">
            Questions you bookmarked while practicing live here. Filter, expand to see the answer, and retry the set.
          </p>
        </div>
      </section>
      <div className="container">
        <div className="dash-stats" style={{ marginBottom: 20 }}>
          <div><span>Saved</span><strong>{bookmarks.length}</strong><small>in this browser</small></div>
          <div><span>Shown</span><strong>{rows.length}</strong><small>after filters</small></div>
          <div><span>R&W</span><strong>{bookmarks.map((id) => questionById[id]).filter((q) => q && q.section === "rw").length}</strong><small>saved</small></div>
          <div><span>Math</span><strong>{bookmarks.map((id) => questionById[id]).filter((q) => q && q.section === "math").length}</strong><small>saved</small></div>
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
          <button type="button" className="btn btn-primary btn-sm" disabled={!rows.length} onClick={retryAll}>
            Retry these ({rows.length}) <ArrowRight size={14} />
          </button>
        </div>

        {rows.length === 0 ? (
          <div className="bank-empty">
            <span className="mono-label">NO SAVED QUESTIONS</span>
            <h3>{bookmarks.length ? "Nothing matches these filters." : "You have not saved any questions yet."}</h3>
            <p>{bookmarks.length ? "Adjust the filters." : "Use the bookmark icon while practicing to save questions here."}</p>
            <Link className="btn btn-primary" to="/question-bank">Open the question bank <ArrowRight /></Link>
          </div>
        ) : (
          <div className="bank-list">
            {rows.map((q) => {
              const isExpanded = expanded[q.id];
              return (
                <article className="bank-q" key={q.id}>
                  <div className="bank-q-num"><Bookmark size={16} filled /></div>
                  <div className="bank-q-main">
                    <div className="bank-q-tags">
                      <span className={`psycho-chip ${q.section === "math" ? "chip-math" : "chip-rw"} chip-topic`}>{SECTION_SHORT[q.section]}</span>
                      <span className="psycho-chip chip-neutral chip-topic">{q.domain}</span>
                      <i aria-hidden="true" />
                      <span>{q.skill}</span>
                      <span className={`diff diff-${q.difficulty}`}>{q.difficulty}</span>
                    </div>
                    <p className="bank-q-prompt">{q.prompt.slice(0, 220)}{q.prompt.length > 220 ? "…" : ""}</p>
                    {isExpanded ? (
                      <div style={{ marginTop: 12, padding: 12, background: "var(--paper-2, #f4f1ea)", borderRadius: 10 }}>
                        <QuestionPanel q={q} value={q.answer} disabled revealed result="correct" />
                        <p style={{ marginTop: 10, fontSize: 14, lineHeight: 1.5 }}>{q.explanation}</p>
                      </div>
                    ) : null}
                  </div>
                  <div className="bank-q-actions">
                    <button type="button" className="btn btn-outline btn-xs" onClick={() => setExpanded((p) => ({ ...p, [q.id]: !p[q.id] }))}>
                      {isExpanded ? "Hide" : "Review"} <ChevronLeft size={13} style={{ transform: isExpanded ? "rotate(90deg)" : "rotate(-90deg)" }} />
                    </button>
                    <button type="button" className="btn btn-ghost btn-xs" onClick={() => unsave(q.id)}>
                      <Close size={13} /> Unsave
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
