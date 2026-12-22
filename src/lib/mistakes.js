// Per-account mistake log: notes and "corrected" status for missed questions.

const PREFIX = "redline.user.";
const SUFFIX = ".mistakeMeta.v1";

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
  return `${PREFIX}${userId}${SUFFIX}`;
}

export function getMistakeMeta(userId) {
  if (!userId) return {};
  const value = read(mistakeMetaKey(userId), {});
  return value && typeof value === "object" ? value : {};
}

function saveMistakeMeta(userId, meta) {
  if (!userId) return {};
  write(mistakeMetaKey(userId), meta);
  emit();
  return meta;
}

export function getMistakeEntry(userId, questionId) {
  const meta = getMistakeMeta(userId);
  return meta[questionId] || { note: "", corrected: false, correctedAt: null, addedAt: null };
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
  };
  return saveMistakeMeta(userId, meta);
}

export function ensureMistakeEntries(userId, questionIds) {
  if (!userId || !Array.isArray(questionIds)) return getMistakeMeta(userId);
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
