import { useState } from "react";
import { Close } from "./Icons.jsx";

const RULES = [
  { name: "Subject-verb agreement", text: "Singular subject takes singular verb; plural subject takes plural verb. Watch for intervening phrases." },
  { name: "Pronoun agreement", text: "A pronoun must match its antecedent in number and gender." },
  { name: "Comma + FANBOYS", text: "Use a comma before for/and/nor/but/or/yet/so when joining two independent clauses." },
  { name: "Semicolon", text: "Join two closely related independent clauses; or separate list items that contain commas." },
  { name: "Colon", text: "Introduce a list, explanation, or example after an independent clause." },
  { name: "Dash", text: "Set off an interrupting phrase; use a pair of dashes or commas, not mixed." },
  { name: "Apostrophe", text: "Show possession (student's) or contraction (it's = it is). Its = possessive pronoun." },
  { name: "Modifiers", text: "Place modifiers next to the word they modify; avoid dangling modifiers." },
  { name: "Parallel structure", text: "Items in a list or comparison must share the same grammatical form." },
  { name: "Verb tense", text: "Keep tense consistent; shift only to show a real change in time." },
  { name: "Active vs passive", text: "Prefer active voice unless passive is needed for focus." },
  { name: "Concision", text: "Choose the shortest option that keeps the meaning and grammar correct." },
  { name: "Transitions", text: "Match the transition to the relationship: contrast (however), addition (moreover), cause (therefore)." },
  { name: "Redundancy", text: "Remove words that repeat an idea already stated." },
  { name: "Nonessential clauses", text: "Set off nonessential (extra) information with commas; essential information has no commas." },
  { name: "Dangling modifier", text: "The modified word must appear right after the introductory phrase." },
  { name: "Parallelism", text: "Match forms in lists and comparisons: noun with noun, verb with verb." },
  { name: "Idioms", text: "Use the standard preposition paired with the verb (depend on, responsible for)." },
  { name: "Word choice", text: "Pick the word that fits the exact meaning and tone of the sentence." },
  { name: "Sentence boundaries", text: "Avoid run-ons and fragments; each sentence needs a subject and a predicate." },
];

export default function GrammarReference({ onClose }) {
  const [q, setQ] = useState("");
  const filtered = RULES.filter((r) => r.name.toLowerCase().includes(q.toLowerCase()) || r.text.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="gramref-title" style={{ maxWidth: 560 }}>
        <button type="button" className="modal-close" aria-label="Close" onClick={onClose}><Close /></button>
        <span className="mono-label">ON-DEMAND TOOL</span>
        <h2 id="gramref-title">Grammar reference sheet</h2>
        <input
          type="text"
          placeholder="Search rules…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #ccc", margin: "10px 0", fontFamily: "inherit" }}
        />
        <div style={{ maxHeight: 360, overflow: "auto" }}>
          {filtered.map((r) => (
            <div key={r.name} style={{ padding: "8px 0", borderBottom: "1px solid #eee" }}>
              <strong style={{ fontSize: 13 }}>{r.name}</strong>
              <p style={{ fontSize: 13, margin: "4px 0 0", color: "#555" }}>{r.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
