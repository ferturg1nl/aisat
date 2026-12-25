const PREFIX = "redline.user.";
const SUFFIX = ".vocab.v1";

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

export function vocabKey(userId) {
  return `${PREFIX}${userId}${SUFFIX}`;
}

export function getVocabProgress(userId) {
  if (!userId) return {};
  const value = read(vocabKey(userId), {});
  return value && typeof value === "object" ? value : {};
}

export function saveVocabProgress(userId, progress) {
  if (!userId) return {};
  write(vocabKey(userId), progress);
  emit();
  return progress;
}

export function getWordState(userId, word) {
  const progress = getVocabProgress(userId);
  return progress[word] || { saved: false, lastReviewed: null, nextReview: null, correct: 0, wrong: 0, streak: 0 };
}

export function setWordSaved(userId, word, saved) {
  const progress = getVocabProgress(userId);
  const prev = progress[word] || { saved: false, lastReviewed: null, nextReview: null, correct: 0, wrong: 0, streak: 0 };
  progress[word] = { ...prev, saved: Boolean(saved) };
  saveVocabProgress(userId, progress);
  return progress[word];
}

export function recordVocabAnswer(userId, word, correct) {
  const progress = getVocabProgress(userId);
  const prev = progress[word] || { saved: true, lastReviewed: null, nextReview: null, correct: 0, wrong: 0, streak: 0 };
  const now = Date.now();
  const nextStreak = correct ? (prev.streak || 0) + 1 : 0;
  // Spaced scheduling: correct -> longer interval, wrong -> short.
  const days = correct ? Math.min(30, Math.pow(2, nextStreak)) : 1;
  progress[word] = {
    ...prev,
    saved: true,
    lastReviewed: now,
    nextReview: now + days * 86400000,
    correct: (prev.correct || 0) + (correct ? 1 : 0),
    wrong: (prev.wrong || 0) + (correct ? 0 : 1),
    streak: nextStreak,
  };
  saveVocabProgress(userId, progress);
  return progress[word];
}

export function isDue(userId, word) {
  const state = getWordState(userId, word);
  if (!state.saved) return false;
  if (!state.nextReview) return true;
  return Date.now() >= state.nextReview;
}

