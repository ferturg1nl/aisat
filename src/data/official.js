import pack from "./official-pack.js";
import { shuffleOptions } from "./shuffle.js";

const DIFFICULTIES = [3, 5, 8];

function prefixId(id) {
  const clean = String(id || "").trim();
  if (!clean) return "";
  return clean.startsWith("cb-") ? clean : `cb-${clean}`;
}

function normalizeSection(value) {
  const text = String(value || "").toLowerCase();
  if (text.includes("math")) return "math";
  return "rw";
}

function normalizeDifficulty(value) {
  const text = String(value || "").toLowerCase();
  if (text.startsWith("e")) return 3;
  if (text.startsWith("h")) return 8;
  const map = { easy: 3, medium: 5, hard: 8 };
  if (map[text]) return map[text];
  const n = Number(text);
  if (Number.isFinite(n) && n >= 1 && n <= 10) return Math.round(n);
  return 5;
}

function normalizeAnswer(raw, type) {
  if (type === "spr") return String(raw ?? "").trim();
  let answer = raw;
  if (typeof answer === "string") {
    const trimmed = answer.trim();
    if (/^[A-Da-d]$/.test(trimmed)) answer = trimmed.toUpperCase().charCodeAt(0) - 65;
    else if (/^[A-Da-d][.)\s]/.test(trimmed)) answer = trimmed[0].toUpperCase().charCodeAt(0) - 65;
  }
  return Number(answer);
}

function normalizeQuestion(raw, index) {
  const section = normalizeSection(raw.section);
  const hasOptions = Array.isArray(raw.options) && raw.options.filter((o) => String(o ?? "").trim() !== "").length >= 2;
  const type = raw.type === "spr" || raw.type === "grid-in" || !hasOptions ? "spr" : "mcq";
  const options = type === "mcq" ? raw.options.map((o) => String(o ?? "").trim()) : null;
  const answer = normalizeAnswer(raw.answer, type);
  const passageId = raw.passageId ? prefixId(raw.passageId) : null;

  const base = {
    id: prefixId(raw.id || `cb-${String(index + 1).padStart(4, "0")}`),
    section,
    domain: raw.domain || (section === "rw" ? "Information and Ideas" : "Algebra"),
    skill: raw.skill || "Official practice",
    difficulty: normalizeDifficulty(raw.difficulty),
    passageId,
    type,
    prompt: String(raw.prompt || "").trim(),
    options,
    answer,
    explanation: String(raw.explanation || "").trim(),
    source: "official",
  };

  if (type === "mcq") {
    if (!Number.isInteger(answer) || answer < 0 || answer >= options.length) return null;
    return shuffleOptions(base);
  }
  if (!base.answer) return null;
  return base;
}

const rawPassages = pack.passages && typeof pack.passages === "object" ? pack.passages : {};

export const officialPassages = Object.fromEntries(
  Object.entries(rawPassages).map(([id, passage]) => [
    prefixId(id),
    typeof passage === "string"
      ? { label: "Passage", text: passage }
      : { label: passage.label || "Passage", text: String(passage.text || "") },
  ])
);

export const officialQuestions = (Array.isArray(pack.questions) ? pack.questions : [])
  .map((raw, index) => normalizeQuestion(raw, index))
  .filter((q) => q && q.prompt && q.explanation !== undefined);

export const officialPackInfo = {
  source: pack.source || "College Board Student Question Bank",
  license: pack.license || "",
  count: officialQuestions.length,
};
