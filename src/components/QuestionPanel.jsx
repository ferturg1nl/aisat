import { useState } from "react";
import HighlightableText from "./HighlightableText.jsx";
import { rwPassagesById } from "../data/index.js";
import { letterFor } from "../lib/store.js";
import { hintFor, workedSteps } from "../lib/hints.js";
import DesmosCalculator from "./DesmosCalculator.jsx";

function Passage({ passage, questionId }) {
  const blocks = passage.text.split(/\n\n/);
  return (
    <div className="passage-pane">
      <div className="pane-label">{passage.label}</div>
      <div className="passage-text">
        {blocks.map((block, i) => {
          const isLabeled = /^Text [AB]\n/.test(block);
          if (isLabeled) {
            const [label, ...rest] = block.split("\n");
            return (
              <div className="passage-block" key={i}>
                <strong>{label}</strong>
                <p><HighlightableText key={`${questionId}-p-${i}`} text={rest.join(" ")} /></p>
              </div>
            );
          }
          return (
            <p className="passage-block" key={i}>
              <HighlightableText key={`${questionId}-p-${i}`} text={block} />
            </p>
          );
        })}
      </div>
    </div>
  );
}

export default function QuestionPanel({ q, value, onChange, disabled = false, result = null, revealed = false, hideHint = false, showTools = true }) {
  const passage = q.passageId ? rwPassagesById[q.passageId] : null;
  const hasValue = value !== null && value !== undefined && value !== "";
  const [eliminated, setEliminated] = useState(new Set());
  const [hintLevel, setHintLevel] = useState(0);
  const [desmosOpen, setDesmosOpen] = useState(false);
  const [showSteps, setShowSteps] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  // reset eliminated when question changes
  const qid = q?.id;
  // use a ref-less approach: reset on id change via effect
  // (simple: clear when q changes by keying component in parent; here we reset inline)
  // We'll reset eliminated if the question id differs from last rendered.
  // Use state tracked by id:
  const [lastId, setLastId] = useState(qid);
  if (qid !== lastId) {
    setEliminated(new Set());
    setHintLevel(0);
    setDesmosOpen(false);
    setShowSteps(false);
    setStepIndex(0);
    setLastId(qid);
  }

  function toggleEliminate(i, e) {
    e.preventDefault();
    if (revealed || disabled) return;
    setEliminated((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }

  function useFiftyFifty() {
    if (revealed || disabled || q.type !== "mcq") return;
    const wrong = q.options.map((_, i) => i).filter((i) => i !== q.answer && !eliminated.has(i));
    // keep at least one wrong + answer; eliminate two
    const toEliminate = [];
    const shuffled = wrong.sort(() => Math.random() - 0.5);
    for (let i = 0; i < Math.min(2, shuffled.length - 1); i += 1) toEliminate.push(shuffled[i]);
    if (!toEliminate.length) return;
    setEliminated((prev) => {
      const next = new Set(prev);
      toEliminate.forEach((i) => next.add(i));
      return next;
    });
  }

  return (
    <div className={`question-panel${passage ? " with-passage" : ""}`}>
      {passage && <Passage passage={passage} questionId={q.id} />}
      <div className="prompt-pane">
        <div className="pane-label">Question</div>
        {q.image ? (
          <div className="prompt-image-wrap">
            <img className="prompt-image" src={`${import.meta.env.BASE_URL}${q.image}`} alt="Question diagram" />
          </div>
        ) : null}
        <p className="prompt-text"><HighlightableText key={q.id} text={q.prompt} /></p>

        {q.type === "spr" ? (
          <div className="spr-wrap">
            <label htmlFor={`spr-${q.id}`}>Your answer</label>
            <div className={`spr-field${revealed && result === "incorrect" ? " is-wrong" : ""}${revealed && result === "correct" ? " is-right" : ""}`}>
              <input
                id={`spr-${q.id}`}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="Type a number"
                value={value ?? ""}
                disabled={disabled}
                onChange={(e) => onChange(e.target.value)}
              />
            </div>
            <p className="spr-hint">Enter a number. Fractions and decimals are accepted. Do not include units.</p>
          </div>
        ) : (
          <div className="options" role="radiogroup" aria-label="Answer choices">
            {q.options.map((opt, i) => {
              const selected = value !== null && value !== undefined && value !== "" && Number(value) === i;
              const isAnswer = revealed && i === q.answer;
              const isWrongPick = revealed && selected && i !== q.answer;
              const dimmed = revealed && !isAnswer && !isWrongPick;
              const isEliminated = eliminated.has(i) && !revealed;
              const cls = [
                "option",
                selected ? "is-selected" : "",
                isAnswer ? "is-correct" : "",
                isWrongPick ? "is-wrong" : "",
                dimmed ? "is-dimmed" : "",
                isEliminated ? "is-eliminated" : "",
              ]
                .filter(Boolean)
                .join(" ");
              return (
                <button
                  key={i}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={cls}
                  disabled={disabled}
                  onClick={() => {
                    if (isEliminated) return;
                    onChange(i);
                  }}
                  onContextMenu={(e) => toggleEliminate(i, e)}
                  title="Right-click to eliminate"
                >
                  <span className="option-letter">{letterFor(i)}</span>
                  <span className="option-text">{opt}</span>
                  {isAnswer && <span className="option-mark">✓</span>}
                  {isWrongPick && <span className="option-mark">×</span>}
                  {isEliminated && <span className="option-mark option-eliminate-mark">/</span>}
                </button>
              );
            })}
          </div>
        )}

        {!revealed && !disabled ? (
          <div style={{ marginTop: 8, display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            {q.type === "mcq" ? (
              <button type="button" className="text-btn" onClick={useFiftyFifty} aria-label="50 50 hint">50/50 hint</button>
            ) : null}
            {hintLevel < 2 ? (
              <button
                type="button"
                className="text-btn"
                onClick={() => setHintLevel((v) => Math.min(2, v + 1))}
                aria-label="Show hint"
              >
                {hintLevel === 0 ? "Hint" : "More hint"}
              </button>
            ) : null}
          </div>
        ) : null}
        {hintLevel > 0 && !revealed ? (
          <p className="select-hint" style={{ marginTop: 6 }}>
            {hintFor(q, hintLevel)}
          </p>
        ) : null}
        {showTools && q.section === "math" ? (
          <div style={{ marginTop: 8, display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <button type="button" className="text-btn" onClick={() => setDesmosOpen((v) => !v)} aria-label="Toggle Desmos calculator">
              {desmosOpen ? "Hide Desmos" : "Desmos"}
            </button>
            {desmosOpen ? <span className="select-hint">Graph functions, solve equations, check your work.</span> : null}
          </div>
        ) : null}
        {showTools && q.section === "math" && desmosOpen ? (
          <div style={{ marginTop: 10 }}>
            <DesmosCalculator inline onClose={() => setDesmosOpen(false)} />
          </div>
        ) : null}
        {revealed ? (
          <div style={{ marginTop: 10 }}>
            <button type="button" className="text-btn" onClick={() => setShowSteps((v) => !v)} aria-expanded={showSteps}>
              {showSteps ? "Hide worked solution" : "Show worked solution"}
            </button>
            {showSteps ? (
              <div style={{ marginTop: 8 }}>
                <ol style={{ margin: 0, paddingLeft: 18 }} aria-live="polite">
                  {workedSteps(q).slice(0, Math.max(1, stepIndex + 1)).map((step, i) => (
                    <li key={i} style={{ marginBottom: 6 }}>{step.replace(/^Step \d+:\s*/, "")}</li>
                  ))}
                </ol>
                {stepIndex < workedSteps(q).length - 1 ? (
                  <button type="button" className="text-btn" style={{ marginTop: 6 }} onClick={() => setStepIndex((v) => v + 1)}>
                    Next step
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}
        {!hasValue && q.type === "mcq" && !revealed && !hideHint ? <p className="select-hint">Choose one answer, then check it. Right-click a choice to cross it out.</p> : null}
      </div>
    </div>
  );
}
