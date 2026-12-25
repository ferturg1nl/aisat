import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, BookOpen, ChevronLeft, Target } from "../components/Icons.jsx";
import { PATTERNS } from "../data/patterns.js";
import { DOMAINS, SECTION_LABELS, SECTION_SHORT } from "../data/index.js";
import { questions } from "../data/index.js";

export default function Patterns() {
  const navigate = useNavigate();
  const [section, setSection] = useState("all");
  const [domain, setDomain] = useState("all");
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return PATTERNS.filter((p) => {
      if (section !== "all" && p.section !== section) return false;
      if (domain !== "all" && p.domain !== domain) return false;
      if (search.trim()) {
        const t = search.toLowerCase();
        if (!p.name.toLowerCase().includes(t) && !p.summary.toLowerCase().includes(t) && !p.skill.toLowerCase().includes(t)) return false;
      }
      return true;
    });
  }, [section, domain, search]);

  const grouped = useMemo(() => {
    const map = {};
    for (const p of filtered) {
      if (!map[p.domain]) map[p.domain] = [];
      map[p.domain].push(p);
    }
    return map;
  }, [filtered]);

  const practiceCountFor = (pattern) => questions.filter((q) => q.section === pattern.section && q.skill === pattern.skill).length;

  function startPractice(pattern) {
    const ids = questions
      .filter((q) => q.section === pattern.section && q.skill === pattern.skill)
      .slice(0, 12)
      .map((q) => q.id)
      .join(",");
    if (ids) navigate(`/practice?mode=pattern&ids=${ids}`);
  }

  if (selected) {
    const p = selected;
    const count = practiceCountFor(p);
    return (
      <div className="page patterns-page">
        <div className="container">
          <button type="button" className="back-link" onClick={() => setSelected(null)} style={{ marginBottom: 16 }}>
            <ChevronLeft size={16} /> All patterns
          </button>
          <section className="panel" style={{ padding: 24 }}>
            <span className="mono-label">{SECTION_SHORT[p.section]} · {p.domain}</span>
            <h1 style={{ margin: "8px 0 4px" }}>{p.name}</h1>
            <p style={{ color: "#6b6560", marginBottom: 16 }}>{p.summary}</p>

            <div className="diag-how-grid" style={{ marginTop: 8 }}>
              <article className="panel" style={{ padding: 16 }}>
                <span className="mono-label">STRATEGY</span>
                <p style={{ marginTop: 8, lineHeight: 1.6 }}>{p.strategy}</p>
              </article>
              <article className="panel" style={{ padding: 16 }}>
                <span className="mono-label">TIP</span>
                <p style={{ marginTop: 8, lineHeight: 1.6 }}>{p.tip}</p>
              </article>
              <article className="panel" style={{ padding: 16 }}>
                <span className="mono-label">PRACTICE</span>
                <p style={{ marginTop: 8 }}>There are {count} questions in the bank for this skill.</p>
                <button type="button" className="btn btn-primary btn-sm" disabled={!count} onClick={() => startPractice(p)} style={{ marginTop: 8 }}>
                  Practice this pattern <ArrowRight size={14} />
                </button>
              </article>
            </div>

            <div style={{ marginTop: 20 }}>
              <span className="mono-label">SKILL TAG</span>
              <p style={{ marginTop: 4 }}><strong>{p.skill}</strong> — filter the question bank by this skill to find more practice.</p>
              <Link className="text-link" to={`/question-bank?domain=${encodeURIComponent(p.domain)}`}>
                Open question bank <ArrowRight size={14} />
              </Link>
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="page patterns-page">
      <section className="page-head">
        <div className="container">
          <p className="eyebrow"><span>PATTERN MASTER</span> {PATTERNS.length} recurring SAT patterns</p>
          <h1>Learn the patterns.<br /><em>Beat the test.</em></h1>
          <p className="page-lede">
            The SAT repeats a small set of question types. Each pattern here has a strategy, a tip, and a link to
            practice questions that test exactly that skill.
          </p>
        </div>
      </section>

      <div className="container">
        <div className="dash-stats" style={{ marginBottom: 20 }}>
          <div><span>Patterns</span><strong>{PATTERNS.length}</strong><small>across both sections</small></div>
          <div><span>Reading & Writing</span><strong>{PATTERNS.filter((p) => p.section === "rw").length}</strong><small>patterns</small></div>
          <div><span>Math</span><strong>{PATTERNS.filter((p) => p.section === "math").length}</strong><small>patterns</small></div>
          <div><span>Practice questions</span><strong>{questions.length}</strong><small>in the bank</small></div>
        </div>

        <div className="bank-toolbar" style={{ marginBottom: 16, flexWrap: "wrap" }}>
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
          <label className="search-box">
            <Target size={16} />
            <input type="search" placeholder="Search patterns…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
        </div>

        {Object.keys(grouped).map((dom) => (
          <section key={dom} style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: 18, margin: "12px 0 8px" }}>{dom}</h2>
            <div className="bank-list">
              {grouped[dom].map((p) => (
                <article className="bank-q" key={p.id}>
                  <div className="bank-q-num">{p.id.split("-").pop().toUpperCase()}</div>
                  <div className="bank-q-main">
                    <div className="bank-q-tags">
                      <span className={`psycho-chip ${p.section === "math" ? "chip-math" : "chip-rw"} chip-topic`}>{SECTION_SHORT[p.section]}</span>
                      <span>{p.skill}</span>
                    </div>
                    <p className="bank-q-prompt" style={{ fontWeight: 600 }}>{p.name}</p>
                    <p style={{ fontSize: 13, color: "#6b6560", margin: "4px 0 0" }}>{p.summary}</p>
                  </div>
                  <div className="bank-q-actions">
                    <button type="button" className="btn btn-outline btn-xs" onClick={() => setSelected(p)}>
                      Learn <ArrowRight size={13} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}

        {filtered.length === 0 ? (
          <div className="bank-empty">
            <span className="mono-label">NO MATCHES</span>
            <h3>No patterns fit those filters.</h3>
          </div>
        ) : null}
      </div>
    </div>
  );
}

