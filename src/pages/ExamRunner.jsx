import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import Logo from "../components/Logo.jsx";
import QuestionPanel from "../components/QuestionPanel.jsx";
import DesmosCalculator from "../components/DesmosCalculator.jsx";
import MathReference from "../components/MathReference.jsx";
import {
  ArrowRight,
  ArrowUpRight,
  Asterisk,
  Calculator as CalculatorIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Close,
  Flag,
} from "../components/Icons.jsx";
import { DOMAINS, EXAM_FORMS, EXAM_MODULES, SECTION_SHORT, rwPassagesById } from "../data/index.js";
import { buildExam, moduleQuestions, routeFor } from "../lib/exam.js";
import {
  answerText,
  clearExamState,
  estimateSectionScore,
  formatClock,
  getName,
  getPostState,
  isAnswered,
  isCorrect,
  loadExamState,
  recordAttempts,
  saveExamState,
  setPostState as savePostState,
  setName as saveProfileName,
} from "../lib/store.js";

const MODULE_ORDER = ["rw1", "rw2", "math1", "math2"];

const MODULE_INFO = {
  rw1: { label: "Reading & Writing — Module 1", short: "R&W · MODULE 1", section: "rw" },
  rw2: { label: "Reading & Writing — Module 2", short: "R&W · MODULE 2", section: "rw" },
  math1: { label: "Math — Module 1", short: "MATH · MODULE 1", section: "math" },
  math2: { label: "Math — Module 2", short: "MATH · MODULE 2", section: "math" },
};

function timingFor(mode) {
  if (mode === "sprint") return { rw: 8 * 60, math: 8 * 60, break: 60 };
  return { rw: 32 * 60, math: 35 * 60, break: 10 * 60 };
}

function secondsFor(key, mode) {
  const t = timingFor(mode);
  if (key === "rw1" || key === "rw2") return t.rw;
  if (key === "math1" || key === "math2") return t.math;
  return t.break;
}

function displayMinutes(key, mode) {
  const t = timingFor(mode);
  const secs = key === "rw1" || key === "rw2" ? t.rw : key === "break" ? t.break : t.math;
  return Math.round(secs / 60);
}

function useCountdownBar({ form, exam, phase, mode, route, answers, moduleEndAt, submittingRef, breakGuardRef, submitModule, startModule, setRemaining }) {
  useEffect(() => {
    if (!exam || phase !== "break" || !moduleEndAt) return undefined;
    const tick = () => {
      const left = Math.max(0, Math.ceil((moduleEndAt - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0 && !breakGuardRef.current) {
        breakGuardRef.current = true;
        startModule("math1");
      }
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, moduleEndAt, exam]);

  useEffect(() => {
    if (!exam || !MODULE_ORDER.includes(phase) || !moduleEndAt) return undefined;
    const tick = () => {
      const left = Math.max(0, Math.ceil((moduleEndAt - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0 && !submittingRef.current) {
        submitModule();
      }
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, moduleEndAt, exam, answers, route, mode, form.id]);
}

export default function ExamRunnerPage() {
  const { examId } = useParams();
  const form = EXAM_FORMS.find((f) => f.id === examId);
  if (!form) return <Navigate to="/exams" replace />;
  return <ExamRunner key={form.id} form={form} />;
}

function ExamRunner({ form }) {
  const initialSaved = useMemo(() => loadExamState(form.id), [form.id]);
  const validSaved = initialSaved && initialSaved.exam && initialSaved.phase ? initialSaved : null;
  const persisted = validSaved && !(validSaved.phase === "results" && !validSaved.result) ? validSaved : null;

  const [phase, setPhase] = useState(persisted?.phase || "intro");
  const [mode, setMode] = useState(persisted?.mode || "standard");
  const [exam, setExam] = useState(persisted?.exam || null);
  const [route, setRoute] = useState(persisted?.route || { rw: null, math: null });
  const [answers, setAnswers] = useState(persisted?.answers || {});
  const [flags, setFlags] = useState(persisted?.flags || {});
  const [index, setIndex] = useState(persisted?.index || 0);
  const [moduleEndAt, setModuleEndAt] = useState(persisted?.moduleEndAt || 0);
  const [remaining, setRemaining] = useState(() =>
    persisted?.moduleEndAt ? Math.max(0, Math.ceil((persisted.moduleEndAt - Date.now()) / 1000)) : 0
  );
  const [startedAt, setStartedAt] = useState(persisted?.startedAt || null);
  const [result, setResult] = useState(persisted?.result || null);
  const [name, setNameState] = useState(() => getName());
  const [postState, setPostState] = useState(() => getPostState(form.id) || "idle");
  const [postError, setPostError] = useState("");
  const [calcOpen, setCalcOpen] = useState(false);
  const [desmosOpen, setDesmosOpen] = useState(false);
  const [referenceOpen, setReferenceOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [showReview, setShowReview] = useState(false);

  const submittingRef = useRef(false);
  const breakGuardRef = useRef(false);

  useEffect(() => {
    if (!exam || phase === "intro") return;
    saveExamState(form.id, {
      phase,
      mode,
      exam,
      route,
      answers,
      flags,
      index,
      moduleEndAt,
      startedAt,
      result,
    });
  }, [form.id, phase, mode, exam, route, answers, flags, index, moduleEndAt, startedAt, result]);

  useEffect(() => {
    if (!confirmOpen && !calcOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setConfirmOpen(false);
        setCalcOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmOpen, calcOpen]);

  // Keyboard shortcuts during a module.
  useEffect(() => {
    if (!exam || !MODULE_ORDER.includes(phase)) return undefined;
    const onKey = (e) => {
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
      if (e.key === "ArrowRight") { goTo(Math.min(qs.length - 1, safeIndex + 1)); }
      else if (e.key === "ArrowLeft") { goTo(Math.max(0, safeIndex - 1)); }
      else if (e.key === "f" || e.key === "F") { toggleFlag(); }
      else if (e.key === "Enter" && safeIndex === qs.length - 1) { setConfirmOpen(true); }
      else if (["1", "2", "3", "4"].includes(e.key) && q && q.type !== "spr") {
        const idx = Number(e.key) - 1;
        if (idx < (q.options?.length || 0)) setValue(idx);
      }
    };
    // qs/safeIndex/q available via closure over latest render; attach fresh each render by re-running effect.
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, exam, safeIndex, qs, q]);

  function startModule(key, examOverride = exam, modeOverride = mode) {
    const secs = secondsFor(key, modeOverride);
    submittingRef.current = false;
    setPhase(key);
    setIndex(0);
    setModuleEndAt(Date.now() + secs * 1000);
    setRemaining(secs);
    setCalcOpen(false);
    setConfirmOpen(false);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function startExam() {
    const cleanName = name.trim().slice(0, 20);
    setNameState(cleanName);
    let ex = null;
    if (persisted) {
      clearExamState(form.id);
    }
    ex = buildExam(form);
    setExam(ex);
    setAnswers({});
    setFlags({});
    setRoute({ rw: null, math: null });
    setResult(null);
    setStartedAt(Date.now());
    setPostState("idle");
    setPostError("");
    setShowReview(false);
    try {
      savePostState(form.id, null);
    } catch {
      // Ignore storage errors.
    }
    const secs = secondsFor("rw1", mode);
    submittingRef.current = false;
    setPhase("rw1");
    setIndex(0);
    setModuleEndAt(Date.now() + secs * 1000);
    setRemaining(secs);
    setCalcOpen(false);
    setConfirmOpen(false);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function finalizeExam(currentAnswers = answers, currentExam = exam, currentRoute = route) {
    const rwQs = [...currentExam.rwM1, ...moduleQuestions(currentExam, "rw2", currentRoute)];
    const mathQs = [...currentExam.mathM1, ...moduleQuestions(currentExam, "math2", currentRoute)];
    const allQs = [...rwQs, ...mathQs];
    const items = allQs.map((q, i) => {
      const value = currentAnswers[q.id];
      const status = isAnswered(q, value) ? (isCorrect(q, value) ? "correct" : "incorrect") : "skipped";
      return { q, number: i + 1, status, value };
    });
    const rwItems = items.slice(0, 54);
    const mathItems = items.slice(54);
    const rwCorrect = rwItems.filter((item) => item.status === "correct").length;
    const mathCorrect = mathItems.filter((item) => item.status === "correct").length;
    const correct = rwCorrect + mathCorrect;
    const incorrect = items.filter((item) => item.status === "incorrect").length;
    const skipped = items.filter((item) => item.status === "skipped").length;
    const rwScore = estimateSectionScore(rwCorrect, 54);
    const mathScore = estimateSectionScore(mathCorrect, 44);
    const total = rwScore + mathScore;
    const accuracy = Math.round((correct / items.length) * 100);
    const domainRows = DOMAINS.map((d) => {
      const rows = items.filter((item) => item.q.domain === d.name);
      return { name: d.name, section: d.section, correct: rows.filter((r) => r.status === "correct").length, total: rows.length };
    }).filter((row) => row.total > 0);
    const elapsedSeconds = startedAt ? Math.max(1, Math.round((Date.now() - startedAt) / 1000)) : 0;

    recordAttempts(
      items.map((item) => ({
        id: item.q.id,
        status: item.status,
        chosen: isAnswered(item.q, item.value) ? item.value : null,
      }))
    );

    const nextResult = {
      items,
      rwCorrect,
      mathCorrect,
      correct,
      incorrect,
      skipped,
      rwScore,
      mathScore,
      total,
      accuracy,
      domains: domainRows,
      elapsedSeconds,
      finishedAt: new Date().toISOString(),
    };

    setResult(nextResult);
    setPhase("results");
    setModuleEndAt(0);
    setRemaining(0);
    setCalcOpen(false);
    setConfirmOpen(false);
    setShowReview(false);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function submitModule() {
    if (!exam || !MODULE_ORDER.includes(phase) || submittingRef.current) return;
    submittingRef.current = true;
    setConfirmOpen(false);

    if (phase === "rw1") {
      const correct = exam.rwM1.filter((q) => isCorrect(q, answers[q.id])).length;
      const r = routeFor(correct, exam.rwM1.length);
      setRoute((prev) => ({ ...prev, rw: r }));
      setModuleEndAt(0);
      setRemaining(0);
      setPhase("route-rw");
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    if (phase === "rw2") {
      const secs = secondsFor("break", mode);
      breakGuardRef.current = false;
      setModuleEndAt(Date.now() + secs * 1000);
      setRemaining(secs);
      setIndex(0);
      setPhase("break");
      submittingRef.current = false;
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    if (phase === "math1") {
      const correct = exam.mathM1.filter((q) => isCorrect(q, answers[q.id])).length;
      const r = routeFor(correct, exam.mathM1.length);
      setRoute((prev) => ({ ...prev, math: r }));
      setModuleEndAt(0);
      setRemaining(0);
      setPhase("route-math");
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    if (phase === "math2") {
      finalizeExam(answers, exam, route);
    }
  }

  useCountdownBar({
    form,
    exam,
    phase,
    mode,
    route,
    answers,
    moduleEndAt,
    submittingRef,
    breakGuardRef,
    submitModule,
    startModule,
    setRemaining,
  });

  function startBreakFromRoute() {
    startModule("math1");
  }

  function retake() {
    clearExamState(form.id);
    try {
      savePostState(form.id, null);
    } catch {
      // Ignore storage errors.
    }
    submittingRef.current = false;
    breakGuardRef.current = false;
    setExam(null);
    setPhase("intro");
    setResult(null);
    setAnswers({});
    setFlags({});
    setRoute({ rw: null, math: null });
    setIndex(0);
    setModuleEndAt(0);
    setRemaining(0);
    setStartedAt(null);
    setPostState("idle");
    setPostError("");
    setMode("standard");
    setShowReview(false);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  async function postExam() {
    if (!result) return;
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
          mode: "exam",
          score: result.total,
          rwScore: result.rwScore,
          mathScore: result.mathScore,
          accuracy: result.accuracy,
          correct: result.correct,
          questions: 98,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not post your score. Try again.");
      saveProfileName(clean);
      savePostState(form.id, { posted: true, name: clean });
      setPostState("posted");
    } catch (err) {
      setPostError(err.message || "Could not post your score. Try again.");
      setPostState("error");
    }
  }

  function onNameChange(value) {
    setNameState(value);
    if (postState === "error") setPostState("idle");
  }

  // ----- INTRO -----
  if (!exam || phase === "intro") {
    return (
      <IntroScreen
        form={form}
        mode={mode}
        setMode={setMode}
        name={name}
        onNameChange={setNameState}
        onStart={startExam}
      />
    );
  }

  // ----- RESULTS -----
  if (phase === "results" && result) {
    return (
      <ResultsScreen
        form={form}
        result={result}
        name={name}
        onNameChange={onNameChange}
        postState={postState}
        postError={postError}
        onPost={postExam}
        onRetake={retake}
        showReview={showReview}
        setShowReview={setShowReview}
        startedAt={startedAt}
      />
    );
  }

  // ----- INTERLUDES -----
  if (phase === "route-rw" || phase === "route-math") {
    const isRw = phase === "route-rw";
    const r = isRw ? route.rw : route.math;
    const m1 = isRw ? exam.rwM1 : exam.mathM1;
    const correct = m1.filter((q) => isCorrect(q, answers[q.id])).length;
    return (
      <RouteScreen
        form={form}
        sectionName={isRw ? "Reading & Writing" : "Math"}
        correct={correct}
        total={m1.length}
        route={r || "easy"}
        onContinue={() => startModule(isRw ? "rw2" : "math2")}
      />
    );
  }

  if (phase === "break") {
    return (
      <BreakScreen
        form={form}
        mode={mode}
        remaining={remaining}
        onSkip={() => {
          breakGuardRef.current = true;
          startModule("math1");
        }}
      />
    );
  }

  // ----- RUNNER -----
  const moduleInfo = MODULE_INFO[phase];
  if (!moduleInfo) return <Navigate to="/exams" replace />;

  const qs = moduleQuestions(exam, phase, route);
  if (!qs.length) return <Navigate to="/exams" replace />;
  const safeIndex = Math.min(index, qs.length - 1);
  const q = qs[safeIndex];
  const value = answers[q.id] ?? (q.type === "mcq" ? null : "");
  const answeredCount = qs.filter((item) => isAnswered(item, answers[item.id])).length;
  const flaggedCount = qs.filter((item) => flags[item.id]).length;
  const unansweredCount = qs.length - answeredCount;
  const isLast = safeIndex === qs.length - 1;
  const isMath = moduleInfo.section === "math";
  const routeBadge =
    phase === "rw2" || phase === "math2"
      ? (phase === "rw2" ? route.rw : route.math) === "hard"
        ? "HIGHER MODULE"
        : "FOUNDATION MODULE"
      : null;

  function setValue(next) {
    setAnswers((prev) => ({ ...prev, [q.id]: next }));
  }

  function goTo(nextIndex) {
    setIndex(Math.max(0, Math.min(qs.length - 1, nextIndex)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toggleFlag() {
    setFlags((prev) => ({ ...prev, [q.id]: !prev[q.id] }));
  }

  return (
    <div className="exam-runner">
      <header className="runner-bar">
        <div className="runner-bar-inner">
          <div className="runner-bar-left">
            <Logo compact />
            <span className="runner-bar-divider" aria-hidden="true" />
            <span className="runner-form-name">{form.name} · {form.code}</span>
          </div>
          <div className="runner-bar-center">
            <span className="runner-module-name">{moduleInfo.short}</span>
            <span className="runner-qcount">{String(safeIndex + 1).padStart(2, "0")} / {qs.length}</span>
          </div>
          <div className="runner-bar-right">
            <span className={`runner-timer${remaining <= 60 ? " is-urgent" : ""}`}>
              <Clock size={16} /> {formatClock(remaining)}
            </span>
            {isMath ? (
              <>
                <button type="button" className="runner-tool" onClick={() => setCalcOpen(true)}>
                  <CalculatorIcon size={16} /> <span>Calculator</span>
                </button>
                <button type="button" className="runner-tool" onClick={() => setDesmosOpen(true)}>
                  <CalculatorIcon size={16} /> <span>Desmos</span>
                </button>
                <button type="button" className="runner-tool" onClick={() => setReferenceOpen(true)}>
                  <CalculatorIcon size={16} /> <span>Reference</span>
                </button>
              </>
            ) : null}
          </div>
        </div>
        <div className="runner-progress" aria-hidden="true">
          <i style={{ width: `${((safeIndex + 1) / qs.length) * 100}%` }} />
        </div>
      </header>

      <main className="runner-main">
        <div className="container runner-grid">
          <div className="runner-question-col">
            <div className="runner-qhead">
              <div className="runner-qhead-left">
                <div className="runner-qbig">
                  <span className="mono-label">QUESTION</span>
                  <strong>{String(safeIndex + 1).padStart(2, "0")}</strong>
                </div>
                <div className="runner-qtags">
                  <span className={`psycho-chip ${q.section === "math" ? "chip-math" : "chip-rw"} chip-topic`}>{SECTION_SHORT[q.section]}</span>
                  <span className="psycho-chip chip-neutral chip-topic">{q.domain}</span>
                  <i aria-hidden="true" />
                  <span>{q.skill}</span>
                </div>
              </div>
              <div className="runner-qhead-right">
                {routeBadge ? <span className="route-badge">{routeBadge}</span> : null}
                <button type="button" className={`flag-btn${flags[q.id] ? " is-on" : ""}`} onClick={toggleFlag} aria-pressed={Boolean(flags[q.id])}>
                  <Flag size={16} /> {flags[q.id] ? "Flagged" : "Mark for review"}
                </button>
              </div>
            </div>

            {remaining > 0 && qs.length - safeIndex > 1 && remaining / (qs.length - safeIndex) < 45 ? (
              <div className="runner-pacing-alert" role="status">
                Pacing alert: about {Math.round(remaining / (qs.length - safeIndex))}s per remaining question. Speed up or skip and return.
              </div>
            ) : null}

            <QuestionPanel q={q} value={value} onChange={setValue} showTools={false} />

            <div className="runner-nav">
              <button type="button" className="btn btn-ghost" disabled={safeIndex === 0} onClick={() => goTo(safeIndex - 1)}>
                <ChevronLeft /> Previous
              </button>
              <div className="runner-nav-right">
                {isLast ? (
                  <button type="button" className="btn btn-primary" onClick={() => setConfirmOpen(true)}>
                    Submit module <Check />
                  </button>
                ) : (
                  <button type="button" className="btn btn-primary" onClick={() => goTo(safeIndex + 1)}>
                    Next <ChevronRight />
                  </button>
                )}
              </div>
            </div>
          </div>

          <aside className="runner-side" aria-label="Question map">
            {desmosOpen ? <DesmosCalculator inline onClose={() => setDesmosOpen(false)} /> : null}
            <div className="palette-card">
              <div className="palette-head">
                <div>
                  <span className="mono-label">QUESTION MAP</span>
                  <h3>{moduleInfo.short}</h3>
                </div>
                <span className="palette-count"><strong>{answeredCount}</strong> / {qs.length}</span>
              </div>
              <div className="palette-legend">
                <span><i className="palette-dot current" /> Current</span>
                <span><i className="palette-dot answered" /> Answered</span>
                <span><i className="palette-dot flagged" /> Flagged</span>
                <span><i className="palette-dot empty" /> Empty</span>
              </div>
              <div className="palette-grid">
                {qs.map((item, i) => {
                  const done = isAnswered(item, answers[item.id]);
                  const flagged = Boolean(flags[item.id]);
                  const current = i === safeIndex;
                  const cls = ["palette-btn", current ? "is-current" : "", done ? "is-answered" : "", flagged ? "is-flagged" : ""]
                    .filter(Boolean)
                    .join(" ");
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={cls}
                      aria-label={`Question ${i + 1}${done ? ", answered" : ""}${flagged ? ", flagged" : ""}`}
                      aria-current={current ? "true" : undefined}
                      onClick={() => goTo(i)}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
              <button type="button" className="btn btn-outline btn-block palette-submit" onClick={() => setConfirmOpen(true)}>
                Submit {moduleInfo.short}
              </button>
            </div>
            <div className="runner-side-note">
              <strong>One-way door.</strong> Once you submit this module, you cannot return to it. The timer keeps running until you do.
            </div>
          </aside>
        </div>
      </main>

      {confirmOpen ? (
        <ConfirmModal
          moduleShort={moduleInfo.short}
          unanswered={unansweredCount}
          flagged={flaggedCount}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={submitModule}
        />
      ) : null}

      {calcOpen ? <CalculatorModal onClose={() => setCalcOpen(false)} /> : null}
      {referenceOpen ? <MathReference onClose={() => setReferenceOpen(false)} /> : null}
    </div>
  );
}

function ExamTopBar({ form, label = "Exam room" }) {
  return (
    <div className="exam-topbar">
      <div className="container exam-topbar-inner">
        <Link className="back-link" to="/exams"><ChevronLeft size={16} /> {label}</Link>
        <Logo compact />
        <span className="mono-label">{form ? `${form.name} · ${form.code}` : ""}</span>
      </div>
    </div>
  );
}

function IntroScreen({ form, mode, setMode, name, onNameChange, onStart }) {
  const isSprint = mode === "sprint";
  return (
    <div className="exam-intro">
      <ExamTopBar form={form} />
      <div className="container exam-intro-grid">
        <div className="exam-intro-main">
          <p className="eyebrow"><span>{form.code}</span> Full-length practice exam</p>
          <h1>{form.name}.<br /><em>Let&rsquo;s find out.</em></h1>
          <p className="exam-intro-lede">
            98 questions. Five modules and a break. The second module in each section changes based on how you do in the first. The
            timer does not pause, and you cannot go back once a module is closed.
          </p>

          <div className="intro-structure">
            <div className="intro-structure-head">
              <span className="mono-label">EXAM STRUCTURE</span>
              <span className="mono-label">{isSprint ? "SPRINT TIMING" : "STANDARD TIMING"}</span>
            </div>
            {EXAM_MODULES.map((mod) => (
              <div className={`intro-structure-row${mod.key === "break" ? " is-break" : ""}`} key={mod.key}>
                <span className="intro-structure-name">{mod.label}</span>
                <span>{mod.key === "break" ? "—" : `${mod.count} Qs`}</span>
                <span>{displayMinutes(mod.key, mode)} min</span>
              </div>
            ))}
            <div className="intro-structure-total">
              <span>Total</span>
              <span>98 Qs</span>
              <span>{isSprint ? "33 min" : "144 min"}</span>
            </div>
          </div>

          <div className="intro-rules">
            <div>
              <span className="rule-num">A</span>
              <p><strong>One module at a time.</strong> Flag what you want to revisit inside the module, then submit before the clock ends.</p>
            </div>
            <div>
              <span className="rule-num">B</span>
              <p><strong>Module 2 adapts.</strong> 60% or better on Module 1 routes you to the higher second module. Below that, the foundation route.</p>
            </div>
            <div>
              <span className="rule-num">C</span>
              <p><strong>Scores are estimates.</strong> Each section scales from 200 to 800. Only College Board can issue an official SAT score.</p>
            </div>
          </div>
        </div>

        <aside className="intro-card">
          <span className="mono-label">BEFORE YOU BEGIN</span>
          <h2>Pick your pace.</h2>
          <div className="pace-picker" role="radiogroup" aria-label="Exam pace">
            <button
              type="button"
              role="radio"
              aria-checked={mode === "standard"}
              className={`pace-option${mode === "standard" ? " is-active" : ""}`}
              onClick={() => setMode("standard")}
            >
              <span className="pace-radio" aria-hidden="true" />
              <span>
                <strong>Standard</strong>
                <small>134 min + 10 min break</small>
              </span>
              <em>Real timing</em>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={mode === "sprint"}
              className={`pace-option${mode === "sprint" ? " is-active" : ""}`}
              onClick={() => setMode("sprint")}
            >
              <span className="pace-radio" aria-hidden="true" />
              <span>
                <strong>Sprint</strong>
                <small>32 min + 1 min break</small>
              </span>
              <em>Same route, faster</em>
            </button>
          </div>

          <div className="intro-name-field">
            <label htmlFor="exam-name">Leaderboard name <small>optional</small></label>
            <input
              id="exam-name"
              type="text"
              maxLength={20}
              autoComplete="off"
              placeholder="e.g. Jordan K."
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
            />
            <p>Used only if you post your score at the end. Nothing goes public until you press post.</p>
          </div>

          <button type="button" className="btn btn-primary btn-lg btn-block" onClick={onStart}>
            Start {form.name} <ArrowRight />
          </button>
          <Link className="btn btn-ghost btn-block" to="/exams">Pick another form</Link>
          <div className="intro-card-note">
            <Asterisk size={18} strokeWidth={2.6} />
            <span>Your progress saves in this browser during the exam. If you refresh by accident, you can continue where you left off.</span>
          </div>
        </aside>
      </div>
    </div>
  );
}

function RouteScreen({ form, sectionName, correct, total, route, onContinue }) {
  const higher = route === "hard";
  return (
    <div className="exam-interlude">
      <ExamTopBar form={form} label="Exam room" />
      <div className="container interlude-inner">
        <div className="route-ticket">
          <span className="mono-label">ROUTING DECISION · {form.name.toUpperCase()}</span>
          <h1>Module 1 is locked.<br /><em>Here is your route.</em></h1>
          <p className="route-lede">
            You answered <strong>{correct} of {total}</strong> correctly in {sectionName} Module 1.
          </p>
          <div className={`route-stamp${higher ? " is-higher" : " is-foundation"}`}>
            <span>{higher ? "HIGHER" : "FOUNDATION"}</span>
            <small>MODULE 2</small>
          </div>
          <p className="route-explain">
            {higher
              ? "You cleared 60%. Module 2 will lean harder: more questions at the top of the difficulty range. Keep the same pace."
              : "You are under 60%. Module 2 will start with more accessible questions and build back up. Slow down on the ones you know."}
          </p>
          <button type="button" className="btn btn-primary btn-lg" onClick={onContinue}>
            Continue to {sectionName} Module 2 <ArrowRight />
          </button>
        </div>
      </div>
    </div>
  );
}

function BreakScreen({ form, mode, remaining, onSkip }) {
  const isSprint = mode === "sprint";
  return (
    <div className="break-screen">
      <div className="container break-inner">
        <div className="break-top">
          <Logo light />
          <span className="mono-label">{form.name} · {form.code}</span>
        </div>
        <p className="eyebrow eyebrow-light"><span>SCHEDULED BREAK</span> Reading &amp; Writing complete</p>
        <div className="break-clock" aria-live="off">{formatClock(remaining)}</div>
        <h1>{isSprint ? "One minute. Breathe." : "Ten minutes. Stand up."}</h1>
        <p className="break-copy">
          {isSprint
            ? "Shake out your hands. Math Module 1 starts when the clock runs out."
            : "Walk to the window. Drink some water. Do not review the last section in your head. Math Module 1 starts when the clock runs out."}
        </p>
        <button type="button" className="btn btn-paper btn-lg" onClick={onSkip}>
          Skip break · Start Math Module 1 <ArrowRight />
        </button>
        <Asterisk size={120} strokeWidth={1.8} />
      </div>
    </div>
  );
}

function ConfirmModal({ moduleShort, unanswered, flagged, onCancel, onConfirm }) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
        <button type="button" className="modal-close" aria-label="Close" onClick={onCancel}><Close /></button>
        <span className="mono-label">SUBMIT MODULE</span>
        <h2 id="confirm-title">Close {moduleShort}?</h2>
        <p>
          {unanswered > 0
            ? `You still have ${unanswered} unanswered ${unanswered === 1 ? "question" : "questions"}.`
            : "Every question has an answer."}{" "}
          {flagged > 0 ? `${flagged} ${flagged === 1 ? "question is" : "questions are"} flagged.` : "Nothing is flagged."}
        </p>
        <p className="modal-warning">Once you submit, you cannot return to this module. The timer keeps running.</p>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onCancel}>Keep working</button>
          <button type="button" className="btn btn-primary" onClick={onConfirm}>Submit module <ArrowRight /></button>
        </div>
      </div>
    </div>
  );
}

function calcEval(expression) {
  const clean = expression.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/%/g, "/100");
  if (!clean.trim() || !/^[0-9+\-*/().\s]+$/.test(clean)) return "Error";
  try {
    // Only digits and arithmetic operators reach this point.
    const value = Function(`"use strict"; return (${clean});`)();
    if (!Number.isFinite(value)) return "Error";
    const rounded = Math.round(value * 1e10) / 1e10;
    return String(rounded);
  } catch {
    return "Error";
  }
}

const CALC_KEYS = ["AC", "(", ")", "÷", "7", "8", "9", "×", "4", "5", "6", "−", "1", "2", "3", "+", "0", ".", "⌫", "="];

function CalculatorModal({ onClose }) {
  const [expr, setExpr] = useState("");
  const [justEval, setJustEval] = useState(false);

  function press(key) {
    if (key === "AC") {
      setExpr("");
      setJustEval(false);
      return;
    }
    if (key === "⌫") {
      setExpr((prev) => prev.slice(0, -1));
      setJustEval(false);
      return;
    }
    if (key === "=") {
      setExpr((prev) => (prev.trim() ? calcEval(prev) : ""));
      setJustEval(true);
      return;
    }
    setExpr((prev) => {
      if (justEval) {
        if (/[+\-×÷%]/.test(key)) return prev + key;
        return key;
      }
      if (prev.length > 36) return prev;
      return prev + key;
    });
    setJustEval(false);
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal calc-modal" role="dialog" aria-modal="true" aria-labelledby="calc-title">
        <div className="calc-head">
          <div>
            <span className="mono-label">ON-SCREEN TOOL</span>
            <h2 id="calc-title">Calculator</h2>
          </div>
          <button type="button" className="modal-close modal-close-inline" aria-label="Close calculator" onClick={onClose}><Close /></button>
        </div>
        <div className="calc-display" aria-live="polite">{expr || "0"}</div>
        <div className="calc-grid">
          {CALC_KEYS.map((key) => (
            <button
              type="button"
              key={key}
              className={`calc-key${["÷", "×", "−", "+", "="].includes(key) ? " is-op" : ""}${key === "=" ? " is-equals" : ""}${["AC", "⌫", "(", ")"].includes(key) ? " is-fn" : ""}`}
              onClick={() => press(key)}
            >
              {key}
            </button>
          ))}
        </div>
        <p className="calc-note">A basic four-function calculator. It runs in your browser and does not use the network.</p>
      </div>
    </div>
  );
}

function ResultsScreen({ form, result, name, onNameChange, postState, postError, onPost, onRetake, showReview, setShowReview }) {
  const posted = postState === "posted";
  const [openReviewId, setOpenReviewId] = useState(null);
  const sortedItems = useMemo(
    () => [...result.items].sort((a, b) => Number(a.status === "correct") - Number(b.status === "correct")),
    [result.items]
  );

  return (
    <div className="exam-results">
      <ExamTopBar form={form} label="Exit to exam room" />
      <section className="results-hero">
        <div className="container">
          <p className="eyebrow eyebrow-light"><span>SCORE REPORT</span> {form.name} · {form.code}</p>
          <div className="score-hero-grid">
            <div className="score-total-wrap">
              <span className="mono-label">ESTIMATED TOTAL</span>
              <div className="score-total">{result.total}<i>/1600</i></div>
              <p>Practice estimate only. Not an official SAT score.</p>
            </div>
            <div className="score-split">
              <div>
                <span className="mono-label">READING &amp; WRITING</span>
                <strong>{result.rwScore}<i>/800</i></strong>
                <small>{result.rwCorrect} of 54 correct</small>
              </div>
              <div>
                <span className="mono-label">MATH</span>
                <strong>{result.mathScore}<i>/800</i></strong>
                <small>{result.mathCorrect} of 44 correct</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container results-body">
        <div className="results-stat-strip">
          <div><span>Correct</span><strong>{result.correct}<i>/98</i></strong></div>
          <div><span>Missed</span><strong>{result.incorrect}</strong></div>
          <div><span>Skipped</span><strong>{result.skipped}</strong></div>
          <div><span>Accuracy</span><strong>{result.accuracy}<i>%</i></strong></div>
          <div><span>Time used</span><strong>{formatClock(result.elapsedSeconds)}</strong></div>
        </div>

        <div className="results-two-col">
          <div className="exam-breakdown">
            <div className="result-block-head">
              <span className="mono-label">DOMAIN BREAKDOWN</span>
              <h2>Where the points went</h2>
            </div>
            {result.domains.map((row) => (
              <div className="breakdown-row" key={row.name}>
                <div className="breakdown-label">
                  <span><i className={`section-mark section-mark-${row.section}`} />{row.name}</span>
                  <strong>{row.correct}/{row.total}</strong>
                </div>
                <div className="breakdown-track"><i style={{ width: `${row.total ? (row.correct / row.total) * 100 : 0}%` }} /></div>
              </div>
            ))}
          </div>

          <div className="exam-post-card">
            <div className="result-block-head">
              <span className="mono-label">LEADERBOARD</span>
              <h2>Post your score</h2>
            </div>
            {posted ? (
              <div className="post-success">
                <span className="post-success-icon"><Check size={20} /></span>
                <div>
                  <strong>Posted as {name.trim() || "you"}.</strong>
                  <p>{result.total} on the full exam board. Go and see where you landed.</p>
                  <Link className="text-link" to="/leaderboard">View the leaderboard <ArrowUpRight size={14} /></Link>
                </div>
              </div>
            ) : (
              <form className="post-form" onSubmit={(e) => { e.preventDefault(); onPost(); }}>
                <p>
                  Put your estimated score on the public board. A display name is the only thing we ask for. This sitting can be posted
                  once.
                </p>
                <label htmlFor="exam-post-name">Display name</label>
                <input
                  id="exam-post-name"
                  type="text"
                  maxLength={20}
                  autoComplete="off"
                  placeholder="e.g. Jordan K."
                  value={name}
                  onChange={(e) => onNameChange(e.target.value)}
                />
                {postError ? <p className="form-error" role="alert">{postError}</p> : null}
                <button type="submit" className="btn btn-primary" disabled={postState === "loading"}>
                  {postState === "loading" ? "Posting…" : `Post ${result.total} to the board`} <ArrowRight size={16} />
                </button>
                <small>No account. Your name stays saved on this device for next time.</small>
              </form>
            )}
          </div>
        </div>

        <div className="results-actions-row">
          <button type="button" className="btn btn-primary" onClick={() => setShowReview((v) => !v)}>
            {showReview ? "Hide answer review" : `Review all 98 answers`} <ChevronRight size={16} />
          </button>
          <button type="button" className="btn btn-outline" onClick={onRetake}>Start a fresh attempt</button>
          <Link className="btn btn-ghost" to="/exams">Back to exam room</Link>
        </div>

        {showReview ? (
          <div className="exam-review">
            <div className="exam-review-head">
              <div>
                <span className="mono-label">ANSWER REVIEW · MISSED FIRST</span>
                <h2>Every question, every answer</h2>
              </div>
              <p>Tap a row to open the full question and explanation.</p>
            </div>
            <div className="exam-review-list">
              {sortedItems.map((item) => {
                const open = openReviewId === item.q.id;
                return (
                  <div className={`exam-review-item${open ? " is-open" : ""}`} key={item.q.id}>
                    <button
                      type="button"
                      className="exam-review-row"
                      aria-expanded={open}
                      onClick={() => setOpenReviewId(open ? null : item.q.id)}
                    >
                      <span className="exam-review-num">{String(item.number).padStart(2, "0")}</span>
                      <span className="exam-review-row-main">
                        <strong>{item.q.skill}</strong>
                        <span className="psycho-chip chip-neutral chip-topic">{item.q.domain}</span>
                      </span>
                      <span className={`psycho-chip ${item.q.section === "math" ? "chip-math" : "chip-rw"} chip-topic`}>{SECTION_SHORT[item.q.section]}</span>
                      <span className={`status-pill status-${item.status}`}>
                        {item.status === "correct" ? <Check size={13} /> : item.status === "incorrect" ? <Close size={13} /> : null}
                        {item.status === "correct" ? "Correct" : item.status === "incorrect" ? "Incorrect" : "Skipped"}
                      </span>
                      <ChevronRight size={18} />
                    </button>
                    {open ? (
                      <div className="exam-review-detail">
                        <QuestionPanel
                          q={item.q}
                          value={item.value}
                          onChange={() => {}}
                          disabled
                          revealed
                          result={item.status === "correct" ? "correct" : "incorrect"}
                        />
                        <div className="exam-review-explain">
                          <span className="mono-label">WHY</span>
                          <p>{item.q.explanation}</p>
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
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
