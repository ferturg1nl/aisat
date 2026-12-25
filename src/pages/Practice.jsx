import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import QuestionPanel from "../components/QuestionPanel.jsx";
import DesmosCalculator from "../components/DesmosCalculator.jsx";
import MathReference from "../components/MathReference.jsx";
import GrammarReference from "../components/GrammarReference.jsx";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronLeft,
  Clock,
  Close,
} from "../components/Icons.jsx";
import {
  DIFFICULTY_LABELS,
  DOMAINS,
  SECTION_LABELS,
  SECTION_SHORT,
  questionById,
  rwPool,
  mathPool,
} from "../data/index.js";
import {
  answerText,
  formatClock,
  getBookmarks,
  getName,
  isAnswered,
  isCorrect,
  recordAttempts,
  setName,
  toggleBookmark,
  getAttempts,
} from "../lib/store.js";

function spreadPick(pool, count) {
  if (!pool.length || count <= 0) return [];
  const n = Math.min(count, pool.length);
  const picks = [];
  for (let i = 0; i < n; i += 1) {
    picks.push(pool[Math.floor((i * pool.length) / n)]);
  }
  return picks;
}

function getWeakDomains() {
  const out = new Set();
  try {
    const attempts = getAttempts();
    const byDomain = {};
    for (const [id, a] of Object.entries(attempts)) {
      const q = questionById[id];
      if (!q) continue;
      const d = q.domain;
      if (!byDomain[d]) byDomain[d] = { correct: 0, total: 0 };
      byDomain[d].total += 1;
      if (a.status === "correct") byDomain[d].correct += 1;
    }
    Object.entries(byDomain)
      .filter(([, v]) => v.total >= 3)
      .sort((a, b) => a[1].correct / a[1].total - b[1].correct / b[1].total)
      .slice(0, 3)
      .map(([d]) => d)
      .forEach((d) => out.add(d));
  } catch {}
  try {
    const sid = JSON.parse(localStorage.getItem("redline.session.v1") || "null");
    const diagRaw = sid ? localStorage.getItem(`redline.user.${sid}.diagnostics.v1`) : null;
    if (diagRaw) {
      const list = JSON.parse(diagRaw);
      if (Array.isArray(list) && list[0]?.weakDomains) {
        list[0].weakDomains.map((d) => d.name).forEach((d) => out.add(d));
      }
    }
  } catch {}
  return Array.from(out);
}

function adaptiveDifficulty() {
  try {
    const attempts = JSON.parse(localStorage.getItem("redline.attempts.v1") || "{}");
    const vals = Object.values(attempts);
    if (vals.length < 5) return null;
    const correct = vals.filter((a) => a.status === "correct").length;
    const acc = correct / vals.length;
    if (acc >= 0.8) return "high";
    if (acc <= 0.5) return "low";
  } catch {}
  return null;
}

function buildSession(params) {
  const mode = params.get("mode") || "quick";
  const idsParam = params.get("ids");

  if (idsParam) {
    const seen = new Set();
    const list = [];
    for (const raw of idsParam.split(",")) {
      const id = raw.trim();
      if (questionById[id] && !seen.has(id)) {
        seen.add(id);
        list.push(questionById[id]);
      }
    }
    if (list.length) {
      return {
        mode,
        title: mode === "single" ? "Single question" : mode === "retry" ? "Retry missed" : "Focused set",
        questions: list,
      };
    }
  }

  const rawCount = Number(params.get("count"));
  const count = Math.min(30, Math.max(1, Number.isFinite(rawCount) && rawCount > 0 ? Math.floor(rawCount) : 10));
  const section = params.get("section");
  const domain = params.get("domain");
  const difficulty = params.get("difficulty");
  const weak = mode === "weak";
  const weakDomains = weak ? getWeakDomains() : [];
  const adapt = params.get("adaptive") === "1" ? adaptiveDifficulty() : null;

  const keep = (q) =>
    (!section || q.section === section) &&
    (!domain || q.domain === domain) &&
    (!difficulty || Number(q.difficulty) === Number(difficulty)) &&
    (!weak || weakDomains.length === 0 || weakDomains.includes(q.domain)) &&
    (!adapt || (adapt === "high" ? Number(q.difficulty) >= 6 : adapt === "low" ? Number(q.difficulty) <= 4 : true));
  const rwCandidates = rwPool.filter(keep);
  const mathCandidates = mathPool.filter(keep);

  if (!rwCandidates.length && !mathCandidates.length) {
    return { mode: "quick", title: "Empty set", questions: [] };
  }

  const picked = new Set();
  const rwPicks = spreadPick(rwCandidates, Math.ceil(count / 2));
  rwPicks.forEach((q) => picked.add(q.id));
  const mathPicks = spreadPick(mathCandidates, count - rwPicks.length);
  mathPicks.forEach((q) => picked.add(q.id));

  // If one section runs short, fill the gap from the other section.
  let missing = count - rwPicks.length - mathPicks.length;
  if (missing > 0) {
    const extra = spreadPick(rwCandidates.filter((q) => !picked.has(q.id)), missing);
    extra.forEach((q) => { rwPicks.push(q); picked.add(q.id); });
    missing = count - rwPicks.length - mathPicks.length;
  }
  if (missing > 0) {
    const extra = spreadPick(mathCandidates.filter((q) => !picked.has(q.id)), missing);
    extra.forEach((q) => { mathPicks.push(q); picked.add(q.id); });
  }

  const list = [];
  if (rwPicks.length && mathPicks.length) {
    const max = Math.max(rwPicks.length, mathPicks.length);
    for (let i = 0; i < max; i += 1) {
      if (rwPicks[i]) list.push(rwPicks[i]);
      if (mathPicks[i]) list.push(mathPicks[i]);
    }
  } else {
    list.push(...rwPicks, ...mathPicks);
  }

  const scope = domain || (section === "rw" ? "Reading & Writing" : section === "math" ? "Math" : "Quick set");
  const title = mode === "weak"
    ? `Weak-skill drill · ${list.length} questions`
    : mode === "plan"
      ? `Study plan · ${scope}`
      : `Quick set · ${list.length} questions`;
  return { mode: "quick", title, questions: list.slice(0, count) };
}

export default function PracticePage() {
  const [params] = useSearchParams();
  const key = params.toString();
  return <PracticeSession key={key} sessionKey={key} />;
}

function PracticeSession({ sessionKey }) {
  const navigate = useNavigate();
  const session = useMemo(() => buildSession(new URLSearchParams(sessionKey)), [sessionKey]);

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState({});
  const [skipped, setSkipped] = useState({});
  const [bookmarks, setBookmarks] = useState(() => getBookmarks());
  const [finished, setFinished] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [finalElapsed, setFinalElapsed] = useState(0);
  const timedMinutes = Number(new URLSearchParams(sessionKey).get("time"));
  const isTimed = Number.isFinite(timedMinutes) && timedMinutes > 0;
  const [timeLeft, setTimeLeft] = useState(isTimed ? Math.floor(timedMinutes * 60) : 0);
  const [name, setNameInput] = useState(() => getName());
  const [postState, setPostState] = useState("idle");
  const [postError, setPostError] = useState("");
  const [reviewOpen, setReviewOpen] = useState(false);
  const [desmosOpen, setDesmosOpen] = useState(false);
  const [referenceOpen, setReferenceOpen] = useState(false);
  const [grammarOpen, setGrammarOpen] = useState(false);
  const startRef = useRef(Date.now());

  const total = session.questions.length;
  const q = session.questions[Math.min(index, Math.max(0, total - 1))];

  useEffect(() => {
    if (finished) return undefined;
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - startRef.current) / 1000)), 1000);
    return () => clearInterval(id);
  }, [finished]);

  useEffect(() => {
    if (!isTimed || finished) return undefined;
    if (timeLeft <= 0) {
      finishSession();
      return undefined;
    }
    const id = setInterval(() => {
      setTimeLeft((v) => {
        if (v <= 1) {
          finishSession();
          return 0;
        }
        return v - 1;
      });
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTimed, finished]);

  const result = useMemo(() => {
    const items = session.questions.map((item, i) => {
      const value = answers[item.id];
      const wasChecked = Boolean(checked[item.id]);
      const status = wasChecked && isAnswered(item, value) ? (isCorrect(item, value) ? "correct" : "incorrect") : "skipped";
      return { q: item, number: i + 1, status, value, correct: isCorrect(item, value) };
    });
    const correct = items.filter((item) => item.status === "correct").length;
    const incorrect = items.filter((item) => item.status === "incorrect").length;
    const skippedCount = items.filter((item) => item.status === "skipped").length;
    const answered = correct + incorrect;
    const accuracy = total ? Math.round((correct / total) * 100) : 0;
    const missed = items.filter((item) => item.status !== "correct");
    const domainRows = DOMAINS.map((d) => {
      const rows = items.filter((item) => item.q.domain === d.name);
      return { name: d.name, section: d.section, correct: rows.filter((r) => r.status === "correct").length, total: rows.length };
    }).filter((row) => row.total > 0);
    return { items, correct, incorrect, skippedCount, answered, accuracy, missed, domainRows };
  }, [session.questions, answers, checked, total]);

  if (!q) {
    return (
      <div className="practice-page">
        <div className="container practice-empty">
          <span className="mono-label">EMPTY SET</span>
          <h1>No questions in this set.</h1>
          <p>Go back to the bank and pick a few questions to practice.</p>
          <Link className="btn btn-primary" to="/question-bank">Open the question bank <ArrowRight /></Link>
        </div>
      </div>
    );
  }

  const value = answers[q.id] ?? (q.type === "mcq" ? null : "");
  const isChecked = Boolean(checked[q.id]);
  const hasValue = isAnswered(q, value);
  const correctNow = isChecked && isCorrect(q, value);
  const saved = bookmarks.includes(q.id);

  function setValue(next) {
    if (isChecked) return;
    setAnswers((prev) => ({ ...prev, [q.id]: next }));
  }

  function handleCheck() {
    if (!hasValue || isChecked) return;
    setChecked((prev) => ({ ...prev, [q.id]: true }));
    if (skipped[q.id]) {
      setSkipped((prev) => {
        const next = { ...prev };
        delete next[q.id];
        return next;
      });
    }
    recordAttempts([{ id: q.id, status: isCorrect(q, value) ? "correct" : "incorrect", chosen: value }]);
  }

  function finishSession() {
    const seconds = Math.floor((Date.now() - startRef.current) / 1000);
    setElapsed(seconds);
    setFinalElapsed(seconds);
    setFinished(true);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function handleNext() {
    if (index >= total - 1) finishSession();
    else {
      setIndex((i) => Math.min(total - 1, i + 1));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handlePrev() {
    if (index > 0) {
      setIndex((i) => Math.max(0, i - 1));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleSkip() {
    setSkipped((prev) => ({ ...prev, [q.id]: true }));
    if (index >= total - 1) finishSession();
    else handleNext();
  }

  function onBookmark() {
    setBookmarks(toggleBookmark(q.id));
  }

  async function postToBoard() {
    const clean = name.trim();
    if (clean.length < 2) {
      setPostError("Use a name with at least 2 characters.");
      setPostState("error");
      return;
    }
    setPostState("loading");
    setPostError("");
    try {
      const res = await fetch("/api/leaderboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: clean,
          mode: "practice",
          score: result.accuracy,
          accuracy: result.accuracy,
          correct: result.correct,
          questions: total,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not post your score. Try again.");
      setName(clean);
      setPostState("posted");
    } catch (err) {
      setPostError(err.message || "Could not post your score. Try again.");
      setPostState("error");
    }
  }

  function retryMissed() {
    const ids = result.missed.map((item) => item.q.id).join(",");
    if (ids) navigate(`/practice?mode=retry&ids=${ids}&t=${Date.now()}`);
  }

  if (finished) {
    const headline =
      result.accuracy >= 90
        ? "Sharp work."
        : result.accuracy >= 75
          ? "Solid set. A few leaks."
          : result.accuracy >= 50
            ? "Halfway is not the finish line."
            : "Good. Now you know where to start.";
    const canPost = total >= 5;

    return (
      <div className="practice-page practice-results-page">
        <div className="practice-bar">
          <div className="container practice-bar-inner">
            <Link className="back-link" to="/question-bank"><ChevronLeft size={16} /> Question bank</Link>
            <span className="practice-bar-title">Set complete</span>
            <span className="timer-pill"><Clock size={15} /> {formatClock(finalElapsed)}</span>
          </div>
        </div>

        <div className="container results-wrap">
          <div className="results-head">
            <p className="eyebrow"><span>SET COMPLETE</span> {total} questions · {formatClock(finalElapsed)}</p>
            <h1>{headline}</h1>
            <p className="results-lede">
              {result.missed.length
                ? "The misses are the useful part. Read the reason, then run the missed set again."
                : "Clean sheet. Raise the difficulty, or take a full exam and put a real score on the board."}
            </p>
          </div>

          <div className="results-grid">
            <div className="result-score">
              <span className="mono-label">ACCURACY</span>
              <strong>{result.accuracy}<i>%</i></strong>
              <p>{result.correct} correct out of {total}</p>
            </div>
            <div className="result-stats">
              <div><span>Correct</span><strong>{result.correct}</strong></div>
              <div><span>Missed</span><strong>{result.incorrect}</strong></div>
              <div><span>Skipped</span><strong>{result.skippedCount}</strong></div>
              <div><span>Time</span><strong>{formatClock(finalElapsed)}</strong></div>
            </div>
          </div>

          <div className="result-columns">
            <div className="result-breakdown">
              <div className="result-block-head">
                <span className="mono-label">BY DOMAIN</span>
                <h2>Where the points went</h2>
              </div>
              {result.domainRows.map((row) => (
                <div className="breakdown-row" key={row.name}>
                  <div className="breakdown-label">
                    <span>{row.name}</span>
                    <strong>{row.correct}/{row.total}</strong>
                  </div>
                  <div className="breakdown-track"><i style={{ width: `${row.total ? (row.correct / row.total) * 100 : 0}%` }} /></div>
                </div>
              ))}
            </div>

            <div className="result-board">
              <div className="result-block-head">
                <span className="mono-label">PRACTICE BOARD</span>
                <h2>Put a number on it</h2>
              </div>
              {postState === "posted" ? (
                <div className="post-success">
                  <span className="post-success-icon"><Check size={20} /></span>
                  <div>
                    <strong>Posted as {name.trim() || "you"}.</strong>
                    <p>Your accuracy is on the practice board.</p>
                    <Link className="text-link" to="/leaderboard">View the leaderboard <ArrowUpRight size={14} /></Link>
                  </div>
                </div>
              ) : (
                <form className="post-form" onSubmit={(e) => { e.preventDefault(); postToBoard(); }}>
                  <p>
                    {canPost
                      ? "Your accuracy goes on the public practice board. A name is the only thing we ask for."
                      : "Posting opens on sets of 5 questions or more. Finish this set to see your review."}
                  </p>
                  <label htmlFor="post-name">Display name</label>
                  <input
                    id="post-name"
                    type="text"
                    maxLength={20}
                    placeholder="e.g. Jordan K."
                    value={name}
                    disabled={!canPost}
                    onChange={(e) => {
                      setNameInput(e.target.value);
                      if (postState === "error") setPostState("idle");
                    }}
                  />
                  {postError ? <p className="form-error" role="alert">{postError}</p> : null}
                  <button type="submit" className="btn btn-primary" disabled={!canPost || postState === "loading"}>
                    {postState === "loading" ? "Posting…" : `Post ${result.accuracy}% to the board`} <ArrowRight size={16} />
                  </button>
                  <small>No account. The name is saved on this device for next time.</small>
                </form>
              )}
            </div>
          </div>

          <div className="result-actions">
            <button type="button" className="btn btn-primary" disabled={!result.missed.length} onClick={retryMissed}>
              Retry missed ({result.missed.length}) <ArrowRight />
            </button>
            <button type="button" className="btn btn-outline" onClick={() => navigate(`/practice?mode=quick&count=${Math.max(10, Math.min(30, total))}&t=${Date.now()}`)}>
              New quick set
            </button>
            <Link className="btn btn-ghost" to="/question-bank">Back to the bank</Link>
          </div>

          <div className="result-review">
            <div className="result-review-head">
              <div>
                <span className="mono-label">REVIEW</span>
                <h2>{result.missed.length ? "What to review" : "Every question"}</h2>
              </div>
              <button type="button" className="text-btn" onClick={() => setReviewOpen((v) => !v)}>
                {reviewOpen ? "Hide answers" : "Show all answers"}
              </button>
            </div>
            <p className="result-review-lede">
              {result.missed.length
                ? "Missed questions are listed first. Read the explanation before you retry."
                : "Nothing missed. Open the review if you want to check the reasoning again."}
            </p>

            {reviewOpen ? (
              <div className="review-list">
                {[...result.items]
                  .sort((a, b) => Number(a.status === "correct") - Number(b.status === "correct"))
                  .map((item) => (
                    <article className={`review-card review-${item.status}`} key={item.q.id}>
                      <div className="review-card-head">
                        <span className="review-num">Q{String(item.number).padStart(2, "0")}</span>
                        <div className="review-tags">
                          <span className={`psycho-chip ${item.q.section === "math" ? "chip-math" : "chip-rw"} chip-topic`}>{SECTION_SHORT[item.q.section]}</span>
                          <span className="psycho-chip chip-neutral chip-topic">{item.q.domain}</span>
                          <span className={`status-pill status-${item.status}`}>
                            {item.status === "correct" ? <Check size={13} /> : item.status === "incorrect" ? <Close size={13} /> : null}
                            {item.status === "correct" ? "Correct" : item.status === "incorrect" ? "Incorrect" : "Skipped"}
                          </span>
                        </div>
                      </div>
                      <p className="review-prompt">{item.q.prompt}</p>
                      <div className="review-answers">
                        <div>
                          <span>Your answer</span>
                          <strong>{item.status === "skipped" ? "No answer" : answerText(item.q, item.value)}</strong>
                        </div>
                        <div>
                          <span>Correct answer</span>
                          <strong>{answerText(item.q, item.q.answer)}</strong>
                        </div>
                      </div>
                      <p className="review-explanation">{item.q.explanation}</p>
                    </article>
                  ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="practice-page">
      <div className="practice-bar">
        <div className="container practice-bar-inner">
          <Link className="back-link" to="/question-bank"><ChevronLeft size={16} /> Question bank</Link>
          <span className="practice-bar-title">{session.title}</span>
          <span className={`timer-pill${isTimed && timeLeft < 300 ? " is-low" : ""}`}><Clock size={15} /> {formatClock(isTimed ? timeLeft : elapsed)}</span>
        </div>
      </div>

      <div className="container practice-wrap">
        <div className="practice-meta">
          <div className="practice-count">
            <span className="mono-label">QUESTION</span>
            <strong>{String(index + 1).padStart(2, "0")}<i> / {String(total).padStart(2, "0")}</i></strong>
          </div>
          <div className="practice-tags">
            <span className={`psycho-chip ${q.section === "math" ? "chip-math" : "chip-rw"} chip-topic`}>{SECTION_SHORT[q.section]}</span>
            <span className="psycho-chip chip-neutral chip-topic">{q.domain}</span>
            <i aria-hidden="true" />
            <span>{q.skill}</span>
            <span className={`diff diff-${q.difficulty}`}>{DIFFICULTY_LABELS[q.difficulty]}</span>
          </div>
          <div className="practice-tools">
            <button
              type="button"
              className={`icon-btn${saved ? " is-on" : ""}`}
              aria-label={saved ? "Remove bookmark" : "Save question"}
              aria-pressed={saved}
              onClick={onBookmark}
            >
              <Bookmark size={18} filled={saved} />
            </button>
            {!isChecked ? (
              <button type="button" className="text-btn" onClick={handleSkip}>Skip question</button>
            ) : null}
            {q.section === "math" ? (
              <>
                <button type="button" className="text-btn" onClick={() => setDesmosOpen(true)}>Desmos</button>
                <button type="button" className="text-btn" onClick={() => setReferenceOpen(true)}>Reference</button>
              </>
            ) : (
              <button type="button" className="text-btn" onClick={() => setGrammarOpen(true)}>Grammar</button>
            )}
          </div>
        </div>
        <div className="progress-rail" aria-hidden="true">
          <i style={{ width: `${((index + (isChecked ? 1 : 0)) / total) * 100}%` }} />
        </div>

        <div className={`practice-question-row${desmosOpen ? " has-desmos" : ""}`}>
          <QuestionPanel
            q={q}
            value={value}
            onChange={setValue}
            disabled={isChecked}
            revealed={isChecked}
            result={isChecked ? (correctNow ? "correct" : "incorrect") : null}
            showTools={false}
          />
          {desmosOpen ? <DesmosCalculator inline onClose={() => setDesmosOpen(false)} /> : null}
          {referenceOpen ? <MathReference onClose={() => setReferenceOpen(false)} /> : null}
          {grammarOpen ? <GrammarReference onClose={() => setGrammarOpen(false)} /> : null}
        </div>

        {isChecked ? (
          <div className={`feedback${correctNow ? " is-correct" : " is-incorrect"}`}>
            <div className="feedback-head">
              <span className="feedback-icon">{correctNow ? <Check size={22} /> : <Close size={22} />}</span>
              <div>
                <span className="mono-label">{correctNow ? "CORRECT" : "NOT QUITE"}</span>
                <h3>{correctNow ? "That is the one." : "Here is the move."}</h3>
              </div>
              <span className="feedback-answer">Answer: {answerText(q, q.answer)}</span>
            </div>
            <p>{q.explanation}</p>
          </div>
        ) : null}

        <div className="practice-actions">
          <button type="button" className="btn btn-ghost" onClick={handlePrev} disabled={index === 0}>
            <ChevronLeft /> Previous
          </button>
          <div className="practice-actions-right">
            {!isChecked ? (
              <>
                <span className="practice-note">{hasValue ? "Locked in?" : "Pick an answer to continue."}</span>
                <button type="button" className="btn btn-primary" disabled={!hasValue} onClick={handleCheck}>
                  Check answer <Check />
                </button>
              </>
            ) : (
              <button type="button" className="btn btn-primary" onClick={handleNext}>
                {index === total - 1 ? "Finish & see results" : "Next question"} <ArrowRight />
              </button>
            )}
          </div>
        </div>

        <div className="practice-legend">
          <span><Bookmark size={14} /> Saved questions come back in the bank under &ldquo;Saved&rdquo;.</span>
          <span>{SECTION_LABELS[q.section]} · {q.type === "spr" ? "Grid-in" : "Multiple choice"}</span>
        </div>
      </div>
    </div>
  );
}
