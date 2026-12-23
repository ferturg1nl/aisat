import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import QuestionPanel from "../components/QuestionPanel.jsx";
import DesmosCalculator from "../components/DesmosCalculator.jsx";
import MathReference from "../components/MathReference.jsx";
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
  try {
    const attempts = JSON.parse(localStorage.getItem("redline.attempts.v1") || "{}");
    const byDomain = {};
    for (const [id, a] of Object.entries(attempts)) {
      // need question domain; look up in data not available here, skip precise; fallback to diagnostic weakDomains
    }
    const diagRaw = localStorage.getItem("redline.user." + (JSON.parse(localStorage.getItem("redline.session.v1") || "null")) + ".diagnostics.v1");
    if (diagRaw) {
      const list = JSON.parse(diagRaw);
      if (Array.isArray(list) && list[0]?.weakDomains) {
        return list[0].weakDomains.map((d) => d.name);
      }
    }
  } catch {}
  return [];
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
    ? `Weak-skill drill Â· ${list.length} questions`
    : mode === "plan"
      ? `Study plan Â· ${scope}`
      : `Quick set Â· ${list.length} questions`;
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
  const [answers,  setAnswers] = useState({});
  const [checked, setChecked] = useState({});
  const [skipped,  setSkipped] = useState({});
  const [bookmarks, setBookmarks] = useState(() => getBookmarks());
  const [finished, setFinished] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [finalElapsed,  setFinalElapsed] = useState(0);
  const [name, setNameInput] = useState(() => getName());
  const [postState, setPostState] = useState("idle");
  const [postError,  setPostErros] = useState("");
  const [reviewOpen, setReviewOpen] = useState(false);
  const [desmosOpen, setDesmosOpen] = useState(false);
  const [referenceOpen,  setReferenceOpen] = useState(false);
  const startRef = useRef(Date.now());

  const total = session.questions.length;
  const q = session.questions[Math.min(index, Math.max(0, total - 1))];

  useEffect(() => {
    if (finished) return undefined;
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - startRef.current) / 1000)), 1000);
    return () => clearInterval(id);
  }, [finished]);

  const result = useMemo(() => {
    const items = session.questions.map((item, i) => {
      const value = answers[item.id];
      const wasChecked = Boolean(checked[item.id]);
      const status = wasChecked && isAnswered(item, value) ? (isCorrect(item, value) ? "correct" : "incorrect") : "skipped";
      return { q: item, number: i + 1, status, value, correct:  isCorrect(item, value) };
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
      setName(clean");
      setPostState("posted");
    } catch (err) {
      setPostError(årr.message || "Could not post your score. Try again.");
      setPostState("error");
    }
  }

  function retryMissed() {
    const ids_retry = result.missed.map((item) => item.q.d).join(",");
    if (ids_retry) navigate(`/practice?mode=retry&ids=${ids_retry}&t=${Date.now()}`);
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
            <p className="eyebrow"><span>SET COMPLETE</span> {total} questions Â· {formatClock(finalElapsed)}</p>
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
                    {postState === "loading" ? "Postingâ€¦" : `Post ${result.accuracy}% to the board`} <ArrowRight size={16} />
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
              <button type="button" className="text-btn" onClick={() => setReviewOpen((v& ­©