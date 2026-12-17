import { rwQuestions, rwPassages, RW_DOMAINS } from "./rw.js";
import { shuffleOptions } from "./shuffle.js";
import { mathQuestions, MATH_DOMAINS } from "./math.js";
import { extraRwQuestions, extraRwPassages } from "./rw-extra.js";
import { hellRwQuestions, hellRwPassages } from "./rw-hell.js";
import { hellMathQuestions } from "./math-hell.js";
import { extraMathQuestions } from "./math-extra.js";
import { bridgeQuestions, bridgePassages } from "./bridge.js";
import { generatedQuestions } from "./generated.js";
import { officialQuestions, officialPassages, officialPackInfo } from "./official.js";

export { rwQuestions, mathQuestions, officialQuestions, officialPackInfo };
export const questions = [
  ...officialQuestions,
  ...rwQuestions,
  ...extraRwQuestions,
  ...mathQuestions,
  ...extraMathQuestions,
  ...hellMathQuestions,
  ...hellRwQuestions,
  ...bridgeQuestions,
  ...generatedQuestions.map((q) => shuffleOptions(q)),
];
export const rwPool = questions.filter((q) => q.section === "rw");
export const mathPool = questions.filter((q) => q.section === "math");
export const questionById = Object.fromEntries(questions.map((q) => [q.id, q]));
export const rwPassagesById = { ...rwPassages, ...extraRwPassages, ...hellRwPassages, ...bridgePassages, ...officialPassages };

export const SECTION_LABELS = {
  rw: "Reading & Writing",
  math: "Math",
};

export const SECTION_SHORT = {
  rw: "R&W",
  math: "MATH",
};

export const DOMAINS = [
  ...RW_DOMAINS.map((name) => ({
    name,
    section: "rw",
    count: questions.filter((q) => q.section === "rw" && q.domain === name).length,
  })),
  ...MATH_DOMAINS.map((name) => ({
    name,
    section: "math",
    count: questions.filter((q) => q.section === "math" && q.domain === name).length,
  })),
];

export const DIFFICULTY_LABELS = {
  1: "Level 1",
  2: "Level 2",
  3: "Level 3",
  4: "Level 4",
  5: "Level 5",
  6: "Level 6",
  7: "Level 7",
  8: "Level 8",
  9: "Level 9",
  10: "Level 10",
};

export function difficultyLabel(d) {
  const n = Number(d);
  if (!Number.isFinite(n)) return String(d);
  return DIFFICULTY_LABELS[Math.max(1, Math.min(10, Math.round(n)))] || `Level ${n}`;
}

export const EXAM_FORMS = [
  {
    id: "red-01",
    code: "FORM A",
    name: "Redline I",
    seed: 101,
    note: "A balanced opener. Start here if it is your first full run.",
  },
  {
    id: "red-02",
    code: "FORM B",
    name: "Redline II",
    seed: 211,
    note: "A second route through the bank, with a fresh mix of domains.",
  },
  {
    id: "red-03",
    code: "FORM C",
    name: "Redline III",
    seed: 307,
    note: "The final rehearsal. Sit this one in the last week before test day.",
  },
];

export const EXAM_MODULES = [
  { key: "rw1", label: "Reading & Writing — Module 1", short: "R&W 1", section: "rw", count: 27, minutes: 32 },
  { key: "rw2", label: "Reading & Writing — Module 2", short: "R&W 2", section: "rw", count: 27, minutes: 32 },
  { key: "break", label: "Break", short: "BREAK", section: "break", count: 0, minutes: 10 },
  { key: "math1", label: "Math — Module 1", short: "MATH 1", section: "math", count: 22, minutes: 35 },
  { key: "math2", label: "Math — Module 2", short: "MATH 2", section: "math", count: 22, minutes: 35 },
];

export const TOTAL_QUESTIONS = questions.length;
