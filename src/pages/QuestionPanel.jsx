import { useState } from "react";
import HighlightableText from "./HighlightableText.jsx";
import { rwPassagesById } from "../data/index.js";
import { letterFor } from "../lib/store.js";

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

export default function QuestionPanel({ q, value, onChange, disabled = false, result = null, revealed = false, hideHint = false }) {
  const passage = q.passageId ? rwPassagesById[q.passageId] : null;
  const hasValue = value !== null && value !== undefined && value !== "";
  const [eliminated, setEliminated] = useState(new Set());

  const qid = q?.id;
  const [lastId, setLastId] = useState(qid);
  if (qid !== lastId) {
    setEliminated(new Set());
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

        {q.type === "mcq" && !revealed && !disabled ? (
          <div style={{ marginTop: 8 }}>
            <button type="button" className="text-btn" onClick={useFiftyFifty} aria-label="50 50 hint">50/50 hint</button>
          </div>
        ) : null}
        {!hasValue && q.type === "mcq" && !revealed && !hideHint ? <p className="select-hint">Choose one answer, then check it. Right-click a choice to cross it out.</p> : null}
      </div>
    </div>
  );
}