import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Bookmark, Check, Close, Search } from "../components/Icons.jsx";
import {
  DIFFICULTY_LABELS,
  DOMAINS,
  SECTION_SHORT,
  TOTAL_QUESTIONS,
  officialQuestions,
  questions,
  rwPassagesById,
} from "../data/index.js";
import { getAttempts, getBookmarks, toggleBookmark } from "../lib/store.js";

const STATUS_OPTIONS = [
  { value: "all", label: "All questions" },
  { value: "unanswered", label: "Unanswered" },
  { value: "correct", label: "Correct" },
  { value: "incorrect", label: "Incorrect" },
  { value: "saved", label: "Saved" },
];

const DIFFICULTY_OPTIONS = ["all", 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

function truncate(text, n) {
  const clean = String(text).replace(/\s+/g, " ").trim();
  return clean.length > n ? `${clean.slice(0, n).trim()}…` : clean;
}

function matchesStatus(q, status, attempts, bookmarks) {
  if (status === "all") return true;
  if (status === "saved") return bookmarks.includes(q.id);
  const attempt = attempts[q.id];
  if (status === "unanswered") return !attempt;
  return attempt?.status === status;
}

export default function QuestionBank() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const paramDomain = searchParams.get("domain");
  const paramStatus = searchParams.get("status");
  const initialDomain = DOMAINS.some((d) => d.name === paramDomain) ? paramDomain : "all";
  const initialSection = initialDomain === "all" ? "all" : DOMAINS.find((d) => d.name === initialDomain)?.section || "all";
  const initialStatus = STATUS_OPTIONS.some((opt) => opt.value === paramStatus) ? paramStatus : "all";

  const [section, setSection] = useState(initialSection);
  const [domain, setDomain] = useState(initialDomain);
  const [difficulty, setDifficulty] = useState("all");
  const [status, setStatus] = useState(initialStatus);
  const [search, setSearch] = useState("");
  const [bookmarks, setBookmarks] = useState(() => getBookmarks());
  const [attempts] = useState(() => getAttempts());

  useEffect(() => {
    if (paramDomain && DOMAINS.some((d) => d.name === paramDomain)) {
      setDomain(paramDomain);
      setSection(DOMAINS.find((d) => d.name === paramDomain)?.section || "all");
    }
  }, [paramDomain]);

  useEffect(() => {
    if (paramStatus && STATUS_OPTIONS.some((opt) => opt.value === paramStatus)) {
      setStatus(paramStatus);
    }
  }, [paramStatus]);

  const domainOptions = useMemo(
    () => DOMAINS.filter((d) => section === "all" || d.section === section),
    [section]
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return questions.filter((q) => {
      if (section !== "all" && q.section !== section) return false;
      if (domain !== "all" && q.domain !== domain) return false;
      if (difficulty !== "all" && q.difficulty !== difficulty) return false;
      if (!matchesStatus(q, status, attempts, bookmarks)) return false;
      if (term) {
        const passage = q.passageId ? rwPassagesById[q.passageId]?.text || "" : "";
        const haystack = `${q.prompt} ${q.domain} ${q.skill} ${q.options?.join(" ") || ""} ${passage}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
  }, [section, domain, difficulty, status, search, attempts, bookmarks]);

  const savedQuestions = useMemo(() => questions.filter((q) => bookmarks.includes(q.id)), [bookmarks]);
  const answeredCount = Object.keys(attempts).length;

  function chooseSection(next) {
    setSection(next);
    if (next !== "all" && domain !== "all") {
      const d = DOMAINS.find((item) => item.name === domain);
      if (!d || d.section !== next) setDomain("all");
    }
  }

  function resetFilters() {
    setSection("all");
    setDomain("all");
    setDifficulty("all");
    setStatus("all");
    setSearch("");
  }

  function onBookmark(id) {
    setBookmarks(toggleBookmark(id));
  }

  function startSet(list) {
    if (!list.length) return;
    navigate(`/practice?mode=bank&ids=${list.map((q) => q.id).join(",")}`);
  }

  function startSingle(id) {
    navigate(`/practice?mode=single&ids=${id}`);
  }

  const hasFilters = section !== "all" || domain !== "all" || difficulty !== "all" || status !== "all" || search.trim() !== "";

  return (
    <div className="page bank-page">
      <section className="page-head bank-head">
        <div className="container">
          <p className="eyebrow"><span>The question bank</span> {TOTAL_QUESTIONS} questions</p>
          <div className="bank-head-grid">
            <h1>Find the weak spot.<br /><em>Then close it.</em></h1>
            <div className="bank-head-side">
              <p>
                Every question is written in the digital SAT format and tagged by section, domain, skill, and difficulty. Filter the
                bank, pick your set, and get a reason for every answer.
              </p>
              <div className="bank-head-stats">
                <div><strong>{TOTAL_QUESTIONS}</strong><span>questions</span></div>
                <div><strong>8</strong><span>domains</span></div>
                <div><strong>{answeredCount}</strong><span>tried by you</span></div>
                <div><strong>{bookmarks.length}</strong><span>saved by you</span></div>
              </div>
            </div>
          </div>
          <div className="official-strip">
            <div className="official-strip-mark">i</div>
            {officialQuestions.length > 0 ? (
              <p>
                <strong>{officialQuestions.length} licensed College Board {officialQuestions.length === 1 ? "question is" : "questions are"} loaded.</strong>{" "}
                They are marked <em>Official</em> in the list and follow the same practice, exam, and review flow. For more released practice,
                use the{" "}
                <a href="https://satsuite.collegeboard.org/practice/student-question-bank" target="_blank" rel="noreferrer">
                  Student Question Bank <ArrowUpRight size={13} />
                </a>{" "}
                and{" "}
                <a href="https://bluebook.app.collegeboard.org/" target="_blank" rel="noreferrer">
                  Bluebook <ArrowUpRight size={13} />
                </a>
                .
              </p>
            ) : (
              <p>
                <strong>Official College Board questions appear here when a licensed pack is loaded.</strong> The current bank uses original
                exam-format questions. For released practice, use the official{" "}
                <a href="https://satsuite.collegeboard.org/practice/student-question-bank" target="_blank" rel="noreferrer">
                  Student Question Bank <ArrowUpRight size={13} />
                </a>{" "}
                and{" "}
                <a href="https://bluebook.app.collegeboard.org/" target="_blank" rel="noreferrer">
                  Bluebook <ArrowUpRight size={13} />
                </a>
                .
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="bank-body">
        <div className="container bank-layout">
          <aside className="filters" aria-label="Question filters">
            <div className="filters-head">
              <span className="mono-label">FILTERS</span>
              <button type="button" className="text-btn" onClick={resetFilters} disabled={!hasFilters}>
                Reset
              </button>
            </div>

            <div className="filter-group">
              <h3>Section</h3>
              <div className="filter-stack">
                {[
                  { value: "all", label: "All sections" },
                  { value: "rw", label: "Reading & Writing" },
                  { value: "math", label: "Math" },
                ].map((opt) => (
                  <button
                    type="button"
                    key={opt.value}
                    className={`filter-btn${section === opt.value ? " is-active" : ""}`}
                    aria-pressed={section === opt.value}
                    onClick={() => chooseSection(opt.value)}
                  >
                    <span>{opt.label}</span>
                    <small>{opt.value === "all" ? TOTAL_QUESTIONS : questions.filter((q) => q.section === opt.value).length}</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <h3>Domain</h3>
              <div className="filter-stack">
                <button
                  type="button"
                  className={`filter-btn${domain === "all" ? " is-active" : ""}`}
                  aria-pressed={domain === "all"}
                  onClick={() => setDomain("all")}
                >
                  <span>All domains</span>
                  <small>{domainOptions.reduce((sum, d) => sum + d.count, 0)}</small>
                </button>
                {domainOptions.map((d) => (
                  <button
                    type="button"
                    key={d.name}
                    className={`filter-btn${domain === d.name ? " is-active" : ""}`}
                    aria-pressed={domain === d.name}
                    onClick={() => setDomain(d.name)}
                  >
                    <span>{d.name}</span>
                    <small>{d.count}</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <h3>Difficulty</h3>
              <div className="filter-pills">
                {DIFFICULTY_OPTIONS.map((opt) => (
                  <button
                    type="button"
                    key={opt}
                    className={`filter-pill${difficulty === opt ? " is-active" : ""}`}
                    aria-pressed={difficulty === opt}
                    onClick={() => setDifficulty(opt)}
                  >
                    {opt === "all" ? "All" : opt}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <h3>Your status</h3>
              <div className="filter-stack">
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    type="button"
                    key={opt.value}
                    className={`filter-btn${status === opt.value ? " is-active" : ""}`}
                    aria-pressed={status === opt.value}
                    onClick={() => setStatus(opt.value)}
                  >
                    <span>{opt.label}</span>
                    {opt.value === "saved" ? <small>{bookmarks.length}</small> : null}
                  </button>
                ))}
              </div>
            </div>

            <div className="filters-note">
              <strong>How progress works</strong>
              <p>Answers and bookmarks save in this browser. Create a free account to unlock the diagnostic, score estimate, and study plan.</p>
            </div>
          </aside>

          <div className="bank-results">
            <div className="bank-toolbar">
              <label className="search-box">
                <Search size={18} />
                <span className="sr-only">Search questions</span>
                <input
                  type="search"
                  placeholder="Search prompts, skills, passages…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search ? (
                  <button type="button" aria-label="Clear search" onClick={() => setSearch("")}>
                    <Close size={15} />
                  </button>
                ) : null}
              </label>
              <span className="result-count">
                <strong>{filtered.length}</strong> {filtered.length === 1 ? "question" : "questions"}
              </span>
            </div>

            <div className="bank-start-row">
              <button type="button" className="btn btn-primary" disabled={!filtered.length} onClick={() => startSet(filtered)}>
                Practice these {filtered.length ? filtered.length : ""} <ArrowRight />
              </button>
              {savedQuestions.length > 0 && (
                <button type="button" className="btn btn-outline" onClick={() => startSet(savedQuestions)}>
                  <Bookmark size={16} filled /> Practice saved ({savedQuestions.length})
                </button>
              )}
              <span className="bank-start-hint">Answers are checked one at a time, with a full explanation after each.</span>
            </div>

            {filtered.length === 0 ? (
              <div className="bank-empty">
                <span className="mono-label">ZERO MATCHES</span>
                <h3>No questions fit those filters.</h3>
                <p>Loosen a filter or clear the search. The bank has {TOTAL_QUESTIONS} questions waiting.</p>
                <button type="button" className="btn btn-primary" onClick={resetFilters}>
                  Clear all filters
                </button>
              </div>
            ) : (
              <div className="bank-list">
                {filtered.map((q, i) => {
                  const attempt = attempts[q.id];
                  const saved = bookmarks.includes(q.id);
                  return (
                    <article className={`bank-q${attempt ? ` is-answered is-${attempt.status}` : ""}`} key={q.id}>
                      <div className="bank-q-num">{String(i + 1).padStart(2, "0")}</div>
                      <div className="bank-q-main">
                        <div className="bank-q-tags">
                          {q.source === "official" ? <span className="tag tag-official">Official</span> : null}
                          <span className={`psycho-chip ${q.section === "math" ? "chip-math" : "chip-rw"} chip-topic`}>{SECTION_SHORT[q.section]}</span>
                          <span className="psycho-chip chip-neutral chip-topic">{q.domain}</span>
                          <i aria-hidden="true" />
                          <span>{q.skill}</span>
                          <span className={`diff diff-${q.difficulty}`}>{DIFFICULTY_LABELS[q.difficulty]}</span>
                          {q.type === "spr" ? <span className="diff diff-type">Grid-in</span> : null}
                        </div>
                        <p className="bank-q-prompt">{truncate(q.prompt, 210)}</p>
                        <div className="bank-q-foot">
                          {attempt ? (
                            <span className={`status-pill status-${attempt.status}`}>
                              {attempt.status === "correct" ? <Check size={13} /> : <Close size={13} />}
                              {attempt.status === "correct" ? "Correct" : "Incorrect"} on your last try
                            </span>
                          ) : (
                            <span className="status-pill status-new">Not tried yet</span>
                          )}
                          {saved ? <span className="saved-flag"><Bookmark size={13} filled /> Saved</span> : null}
                        </div>
                      </div>
                      <div className="bank-q-actions">
                        <button
                          type="button"
                          className={`icon-btn${saved ? " is-on" : ""}`}
                          aria-label={saved ? "Remove bookmark" : "Save question"}
                          aria-pressed={saved}
                          onClick={() => onBookmark(q.id)}
                        >
                          <Bookmark size={18} filled={saved} />
                        </button>
                        <button type="button" className="btn btn-outline btn-xs" onClick={() => startSingle(q.id)}>
                          Try <ArrowUpRight size={14} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            <div className="bank-footnote">
              <Link className="text-link" to="/exams">
                Want the full 98-question experience? Enter the exam room <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
