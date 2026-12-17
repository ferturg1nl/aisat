import { questionById } from "../data/index.js";

const KEYS = {
  attempts: "redline.attempts.v1",
  bookmarks: "redline.bookmarks.v1",
  profile: "redline.profile.v1",
  exam: (id) => `redline.exam.${id}.v2`,
  posted: (id) => `redline.posted.${id}.v1`,
};

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be full or blocked. The app still works for the current visit.
  }
}

export function getAttempts() {
  return read(KEYS.attempts, {});
}

export function recordAttempts(list) {
  const current = getAttempts();
  const now = Date.now();
  for (const item of list) {
    if (!item || !item.id) continue;
    current[item.id] = {
      status: item.status,
      chosen: item.chosen ?? null,
      at: now,
    };
  }
  write(KEYS.attempts, current);
  return current;
}

export function getBookmarks() {
  return read(KEYS.bookmarks, []);
}

export function toggleBookmark(id) {
  const current = getBookmarks();
  const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
  write(KEYS.bookmarks, next);
  return next;
}

export function getProfile() {
  return read(KEYS.profile, { name: "" });
}

export function saveProfile(profile) {
  const clean = { ...getProfile(), ...profile };
  write(KEYS.profile, clean);
  return clean;
}

export function getName() {
  return getProfile().name || "";
}

export function setName(name) {
  return saveProfile({ name }).name;
}

export function loadExamState(id) {
  return read(KEYS.exam(id), null);
}

export function saveExamState(id, state) {
  write(KEYS.exam(id), state);
}

export function clearExamState(id) {
  try {
    localStorage.removeItem(KEYS.exam(id));
  } catch {
    // Ignore blocked storage.
  }
}

export function getPostState(id) {
  return read(KEYS.posted(id), null);
}

export function setPostState(id, value) {
  write(KEYS.posted(id), value);
}

export function toNumber(value) {
  if (typeof value === "number") return Number.isFinite(value) ? value : NaN;
  if (value === null || value === undefined) return NaN;
  const text = String(value).trim().replace(/,/g, "");
  if (!text) return NaN;
  const fraction = text.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)$/);
  if (fraction) {
    const a = Number(fraction[1]);
    const b = Number(fraction[2]);
    if (!Number.isFinite(a) || !Number.isFinite(b) || b === 0) return NaN;
    return a / b;
  }
  if (!/^-?(?:\d+\.?\d*|\.\d+)$/.test(text)) return NaN;
  const n = Number(text);
  return Number.isFinite(n) ? n : NaN;
}

export function isAnswered(q, given) {
  if (given === null || given === undefined || given === "") return false;
  if (q.type === "spr") return toNumber(given) === toNumber(given) && String(given).trim() !== "";
  const index = Number(given);
  return Number.isInteger(index) && index >= 0 && index < (q.options?.length || 0);
}

export function isCorrect(q, given) {
  if (!isAnswered(q, given)) return false;
  if (q.type === "spr") {
    const target = toNumber(q.answer);
    const value = toNumber(given);
    return Number.isFinite(value) && Math.abs(value - target) <= 0.001;
  }
  return Number(given) === Number(q.answer);
}

export function answerText(q, given) {
  if (!isAnswered(q, given)) return "No answer";
  if (q.type === "spr") return String(given);
  return `${String.fromCharCode(65 + Number(given))}. ${q.options[Number(given)]}`;
}

export function letterFor(index) {
  return String.fromCharCode(65 + index);
}

export function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function estimateSectionScore(correct, total) {
  if (!total) return 200;
  const raw = 200 + (Math.max(0, Math.min(correct, total)) / total) * 600;
  return Math.min(800, Math.max(200, Math.round(raw / 10) * 10));
}

export function sectionFor(q) {
  return q.section === "rw" ? "Reading & Writing" : "Math";
}

export function difficultyRank(d) {
  const n = Number(d);
  if (Number.isFinite(n)) return Math.max(1, Math.min(10, Math.round(n)));
  return d === "hard" ? 8 : d === "medium" ? 5 : 3;
}

export function isQuestionId(id) {
  return Boolean(questionById[id]);
}
