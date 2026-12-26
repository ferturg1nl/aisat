// Per-account mistake log: notes and "corrected" status for missed questions.
// Supports a stable "guest" id so logged-out visitors can use the log too.

const PREFIX = "redline.user.";
const SUFFIX = ".mistakeMeta.v1";
const GUEST_ID = "guest";

function normalize(userId) {
  return userId ? String(userId) : GUEST_ID;
}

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
    // Ignore blocked storage.
  }
}

function emit() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("redline:data"));
}

export function mistakeMetaKey(userId) {
  return `${PREFIX}${normalize(userId)}${SUFFIX}`;
}

export function getMistakeMeta(userId) {
  const value = read(mistakeMetaKey(userId), {});
  return value && typeof value === "object" ? value : {};
}

function saveMistakeMeta(userId, meta) {
  write(mistakeMetaKey(userId), meta);
  emit();
  return meta;
}

export function getMistakeEntry(userId, questionId) {
  const meta = getMistakeMeta(userId);
  return meta[questionId] || { note: "", corrected: false, correctedAt: null, addedAt: null };
}

export function setMistakeTag(userId, questionId, tag) {
  const meta = getMistakeMeta(userId);
  const prev = meta[questionId] || { note: "", corrected: false, correctedAt: null, addedAt: new Date().toISOString() };
  meta[questionId] = { ...prev, tag: tag || null, addedAt: prev.addedAt || new Date().toISOString() };
  return saveMistakeMeta(userId, meta);
}

export function setMistakeNote(userId, questionId, note) {
  const meta = getMistakeMeta(userId);
  const prev = meta[questionId] || { corrected: false, correctedAt: null, addedAt: new Date().toISOString() };
  meta[questionId] = { ...prev, note: String(note || "").slice(0, 500), addedAt: prev.addedAt || new Date().toISOString() };
  return saveMistakeMeta(userId, meta);
}

export function markMistakeCorrected(userId, questionId, corrected = true) {
  const meta = getMistakeMeta(userId);
  const prev = meta[questionId] || { note: "", addedAt: new Date().toISOString() };
  meta[questionId] = {
    ...prev,
    corrected: Boolean(corrected),
    correctedAt: corrected ? new Date().toISOString() : null,
    addedAt: prev.addedAt || new Date().toISOString(),
    nextReview: corrected ? Date.now() + 7 * 86400000 : (prev.nextReview || Date.now()),
    streak: corrected ? (prev.streak || 0) + 1 : 0,
  };
  return saveMistakeMeta(userId, meta);
}

export function recordMistakeReview(userId, questionId, correct) {
  const meta = getMistakeMeta(userId);
  const prev = meta[questionId] || { note: "", addedAt: new Date().toISOString(), streak: 0 };
  const now = Date.now();
  const nextStreak = correct ? (prev.streak || 0) + 1 : 0;
  const days = correct ? Math.min(30, Math.pow(2, nextStreak)) : 1;
  meta[questionId] = {
    ...prev,
    corrected: correct ? true : (prev.corrected || false),
    correctedAt: correct ? new Date().toISOString() : prev.correctedAt,
    addedAt: prev.addedAt || new Date().toISOString(),
    lastReviewed: now,
    nextReview: now + days * 86400000,
    streak: nextStreak,
    reviews: (prev.reviews || 0) + 1,
  };
  saveMistakeMeta(userId, meta);
  return meta[questionId];
}

export function isMistakeDue(userId, questionId) {
  const m = getMistakeEntry(userId, questionId);
  if (!m || !m.addedAt) return true;
  if (!m.nextReview) return true;
  return Date.now() >= m.nextReview;
}

export function ensureMistakeEntries(userId, questionIds) {
  if (!Array.isArray(questionIds)) return getMistakeMeta(userId);
  const meta = getMistakeMeta(userId);
  let changed = false;
  for (const id of questionIds) {
    if (!meta[id]) {
      meta[id] = { note: "", corrected: false, correctedAt: null, addedAt: new Date().toISOString() };
      changed = true;
    }
  }
  if (changed) saveMistakeMeta(userId, meta);
  return meta;
}

export function removeMistakeEntry(userId, questionId) {
  const meta = getMistakeMeta(userId);
  if (meta[questionId]) {
    delete meta[questionId];
    saveMistakeMeta(userId, meta);
  }
  return meta;
}

// Move any guest mistake data into a real account when it has none of its own.
export function migrateGuestMistakes(userId) {
  if (!userId || userId === GUEST_ID) return false;
  const guestMeta = getMistakeMeta(GUEST_ID);
  if (!guestMeta || !Object.keys(guestMeta).length) return false;
  const userMeta = getMistakeMeta(userId);
  if (userMeta && Object.keys(userMeta).length) return false;
  saveMistakeMeta(userId, { ...guestMeta });
  try { localStorage.removeItem(mistakeMetaKey(GUEST_ID)); } catch {}
  emit();
  return true;
}
