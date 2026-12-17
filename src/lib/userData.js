// Per-account study data, saved on this device.

const DIAGNOSTIC_PREFIX = "redline.user.";
const DIAGNOSTIC_SUFFIX = ".diagnostics.v1";
const PLAN_SUFFIX = ".plan.v1";
const XP_SUFFIX = ".xp.v1";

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
    // Storage can be full or blocked. The current visit still works.
  }
}

function emit() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("redline:data"));
}

export function diagnosticKey(userId) {
  return `${DIAGNOSTIC_PREFIX}${userId}${DIAGNOSTIC_SUFFIX}`;
}

export function planKey(userId) {
  return `${DIAGNOSTIC_PREFIX}${userId}${PLAN_SUFFIX}`;
}

export function xpKey(userId) {
  return `${DIAGNOSTIC_PREFIX}${userId}${XP_SUFFIX}`;
}

export function getXP(userId) {
  if (!userId) return 0;
  const value = read(xpKey(userId), 0);
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

export function addXP(userId, amount) {
  if (!userId) return 0;
  const next = Math.max(0, getXP(userId) + Math.round(Number(amount) || 0));
  write(xpKey(userId), next);
  emit();
  return next;
}

export function levelFor(xp) {
  const value = Math.max(0, Number(xp) || 0);
  const level = Math.floor(value / 250) + 1;
  const into = value % 250;
  return { level, into, need: 250, percent: Math.round((into / 250) * 100) };
}

export function getDiagnosticHistory(userId) {
  if (!userId) return [];
  const list = read(diagnosticKey(userId), []);
  return Array.isArray(list) ? list : [];
}

export function getLatestDiagnostic(userId) {
  return getDiagnosticHistory(userId)[0] || null;
}

export function saveDiagnostic(userId, result) {
  if (!userId || !result) return [];
  const next = [result, ...getDiagnosticHistory(userId)].slice(0, 20);
  write(diagnosticKey(userId), next);
  emit();
  return next;
}

export function getPlanProgress(userId) {
  if (!userId) return {};
  const value = read(planKey(userId), {});
  return value && typeof value === "object" ? value : {};
}

export function setPlanTask(userId, taskId, done) {
  if (!userId || !taskId) return {};
  const current = getPlanProgress(userId);
  const next = { ...current };
  if (done) next[taskId] = new Date().toISOString();
  else delete next[taskId];
  write(planKey(userId), next);
  emit();
  return next;
}

export function daysUntil(dateStr) {
  if (!dateStr) return null;
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / 86400000);
}

export function countdownParts(dateStr) {
  if (!dateStr) return { days: 0, hours: 0, minutes: 0, passed: true };
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return { days: 0, hours: 0, minutes: 0, passed: true };
  const diff = target.getTime() - Date.now();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, passed: true };
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  return { days, hours, minutes, passed: false };
}

export function formatTestDate(dateStr) {
  if (!dateStr) return "No test date";
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "No test date";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function todayLabel() {
  return new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
