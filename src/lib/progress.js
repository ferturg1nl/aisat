// Per-account progress helpers: daily streak, question of the day, achievements, backup.

const PREFIX = "redline.user.";
const STREAK_SUFFIX = ".streak.v1";
const QOTD_SUFFIX = ".qotd.v1";
const ACH_SUFFIX = ".achievements.v1";
const NOTES_SUFFIX = ".notes.v1";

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
  } catch {}
}
function emit() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("redline:data"));
}

function key(userId, suffix) {
  return `${PREFIX}${userId}${suffix}`;
}

// ---------- Streaks ----------
export function getStreak(userId) {
  if (!userId) return { current: 0, longest: 0, lastDay: null };
  const v = read(key(userId, STREAK_SUFFIX), { current: 0, longest: 0, lastDay: null });
  return v && typeof v === "object" ? v : { current: 0, longest: 0, lastDay: null };
}

function dayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function bumpStreak(userId) {
  if (!userId) return getStreak(userId);
  const s = getStreak(userId);
  const today = dayKey();
  if (s.lastDay === today) return s;
  const yesterday = dayKey(new Date(Date.now() - 86400000));
  const nextCurrent = s.lastDay === yesterday ? (s.current || 0) + 1 : 1;
  const next = { current: nextCurrent, longest: Math.max(s.longest || 0, nextCurrent), lastDay: today };
  write(key(userId, STREAK_SUFFIX), next);
  emit();
  return next;
}

// ---------- Daily question of the day ----------
export function getQotd(userId) {
  if (!userId) return null;
  return read(key(userId, QOTD_SUFFIX), null);
}

export function setQotd(userId, payload) {
  if (!userId) return null;
  write(key(userId, QOTD_SUFFIX), { ...payload, day: dayKey() });
  emit();
  return payload;
}

export function isQotdFresh(userId) {
  const q = getQotd(userId);
  if (!q) return false;
  return q.day === dayKey();
}

// ---------- Achievements ----------
const ACHIEVEMENTS = [
  { id: "first-diagnostic", name: "Baseline set", desc: "Take your first diagnostic.", test: (ctx) => ctx.diagnostics >= 1 },
  { id: "five-correct", name: "First five", desc: "Answer 5 questions correctly.", test: (ctx) => ctx.correct >= 5 },
  { id: "fifty-correct", name: "Fifty right", desc: "Answer 50 questions correctly.", test: (ctx) => ctx.correct >= 50 },
  { id: "streak-3", name: "3-day streak", desc: "Study 3 days in a row.", test: (ctx) => ctx.streak >= 3 },
  { id: "streak-7", name: "Week warrior", desc: "Study 7 days in a row.", test: (ctx) => ctx.streak >= 7 },
  { id: "exam-complete", name: "Full exam", desc: "Complete a full-length exam.", test: (ctx) => ctx.exams >= 1 },
  { id: "mistake-corrected", name: "Fixed it", desc: "Mark a mistake as corrected.", test: (ctx) => ctx.corrected >= 1 },
  { id: "vocab-10", name: "Word collector", desc: "Save 10 vocabulary words.", test: (ctx) => ctx.vocab >= 10 },
  { id: "score-1400", name: "1400 club", desc: "Reach an estimated 1400.", test: (ctx) => ctx.score >= 1400 },
  { id: "perfect-set", name: "Clean sheet", desc: "Score 100% on a practice set of 5+.", test: (ctx) => ctx.perfectSets >= 1 },
];

export function getAchievements(userId) {
  if (!userId) return [];
  const v = read(key(userId, ACH_SUFFIX), []);
  return Array.isArray(v) ? v : [];
}

export function saveAchievements(userId, list) {
  if (!userId) return [];
  write(key(userId, ACH_SUFFIX), list);
  emit();
  return list;
}

export function evaluateAchievements(userId, ctx) {
  if (!userId) return [];
  const current = getAchievements(userId);
  const unlocked = new Set(current);
  const newly = [];
  for (const a of ACHIEVEMENTS) {
    if (!unlocked.has(a.id) && a.test(ctx)) {
      unlocked.add(a.id);
      newly.push(a);
    }
  }
  saveAchievements(userId, [...unlocked]);
  return newly;
}

export function allAchievements() {
  return ACHIEVEMENTS;
}

// ---------- Notes (reading passage notes) ----------
export function getNotes(userId) {
  if (!userId) return {};
  const v = read(key(userId, NOTES_SUFFIX), {});
  return v && typeof v === "object" ? v : {};
}

export function setNote(userId, passageId, text) {
  if (!userId) return {};
  const n = getNotes(userId);
  if (text && text.trim()) n[passageId] = text.trim().slice(0, 1000);
  else delete n[passageId];
  write(key(userId, NOTES_SUFFIX), n);
  emit();
  return n;
}

// ---------- Backup / restore ----------
export function exportAccountData(userId) {
  if (!userId) return null;
  const data = {};
  for (let i = 0; i < localStorage.length; i += 1) {
    const k = localStorage.key(i);
    if (k && k.includes(userId)) {
      try { data[k] = JSON.parse(localStorage.getItem(k)); } catch { data[k] = localStorage.getItem(k); }
    }
  }
  // Also include global attempts/bookmarks/profile? These are global, not per-user. Include for completeness.
  for (const g of ["redline.attempts.v1", "redline.bookmarks.v1", "redline.profile.v1"]) {
    try { const raw = localStorage.getItem(g); if (raw) data[g] = JSON.parse(raw); } catch {}
  }
  return data;
}

export function importAccountData(payload) {
  if (!payload || typeof payload !== "object") return false;
  for (const [k, v] of Object.entries(payload)) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
  }
  if (typeof window !== "undefined") window.dispatchEvent(new Event("redline:data"));
  if (typeof window !== "undefined") window.dispatchEvent(new Event("redline:account"));
  return true;
}
