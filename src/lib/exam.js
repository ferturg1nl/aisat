import { rwPool, mathPool } from "../data/index.js";
import { difficultyRank } from "./store.js";

// Small deterministic PRNG so every exam form is identical on every device.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle(list, seed) {
  const rng = mulberry32(seed);
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function byBankOrder(list) {
  return [...list].sort((a, b) => a.id.localeCompare(b.id));
}

function splitModule(pool, firstCount, seed) {
  const shuffled = seededShuffle(pool, seed);
  const first = byBankOrder(shuffled.slice(0, firstCount));
  const remaining = byBankOrder(shuffled.slice(firstCount));

  const hardOrder = seededShuffle(remaining, seed + 17).sort(
    (a, b) => difficultyRank(b.difficulty) - difficultyRank(a.difficulty)
  );
  const easyOrder = seededShuffle(remaining, seed + 29).sort(
    (a, b) => difficultyRank(a.difficulty) - difficultyRank(b.difficulty)
  );
  const secondCount = firstCount;

  return {
    first,
    secondHard: byBankOrder(hardOrder.slice(0, secondCount)),
    secondEasy: byBankOrder(easyOrder.slice(0, secondCount)),
  };
}

// Builds one full 98-question form. Module 2 has a higher and a foundation route.
export function buildExam(form) {
  const s = Number(form?.seed || 101);
  const rw = splitModule(rwPool, 27, s);
  const math = splitModule(mathPool, 22, s * 3 + 5);
  return {
    rwM1: rw.first,
    rwM2Hard: rw.secondHard,
    rwM2Easy: rw.secondEasy,
    mathM1: math.first,
    mathM2Hard: math.secondHard,
    mathM2Easy: math.secondEasy,
  };
}

export function routeFor(correct, total) {
  return total > 0 && correct / total >= 0.6 ? "hard" : "easy";
}

export function moduleQuestions(exam, moduleKey, route) {
  if (moduleKey === "rw1") return exam.rwM1;
  if (moduleKey === "rw2") return route.rw === "hard" ? exam.rwM2Hard : exam.rwM2Easy;
  if (moduleKey === "math1") return exam.mathM1;
  if (moduleKey === "math2") return route.math === "hard" ? exam.mathM2Hard : exam.mathM2Easy;
  return [];
}
