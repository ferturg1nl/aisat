import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const ACCOUNTS_KEY = "redline.accounts.v1";
const SESSION_KEY = "redline.session.v1";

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
    // Storage can be full or blocked. The account still works for this visit.
  }
}

function publicUser(account) {
  if (!account) return null;
  const { passwordHash, ...safe } = account;
  return safe;
}

async function hashPassword(password) {
  const text = `redline-sat:${password}`;
  try {
    if (globalThis.crypto?.subtle) {
      const bytes = new TextEncoder().encode(text);
      const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
      return Array.from(new Uint8Array(digest))
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("");
    }
  } catch {
    // Fall through to a simple deterministic hash when Web Crypto is blocked.
  }
  let hash = 5381;
  for (let i = 0; i < text.length; i += 1) {
    hash = ((hash << 5) + hash) ^ text.charCodeAt(i);
  }
  return `fallback-${(hash >>> 0).toString(16)}`;
}

function getAccounts() {
  const list = read(ACCOUNTS_KEY, []);
  return Array.isArray(list) ? list : [];
}

function saveAccounts(list) {
  write(ACCOUNTS_KEY, list);
}

function cleanName(value) {
  return String(value || "").replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 40);
}

function cleanEmail(value) {
  return String(value || "").trim().toLowerCase().slice(0, 120);
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function makeUsername(email, name) {
  const base = (email.split("@")[0] || name || "student")
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, "")
    .slice(0, 18) || "student";
  return base;
}

const AuthContext = createContext(null);

function initialUser() {
  const id = read(SESSION_KEY, null);
  if (!id) return null;
  return publicUser(getAccounts().find((item) => item.id === id) || null);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(initialUser);

  // Seed a special dev account on first run so the developer can log in.
  useEffect(() => {
    (async () => {
      const accounts = getAccounts();
      if (accounts.some((a) => a.email === "dev@aisat.app")) return;
      const hash = await hashPassword("devspecial");
      const account = {
        id: "dev_aisat",
        name: "Dev",
        username: "dev",
        email: "dev@aisat.app",
        passwordHash: hash,
        testDate: "2027-06-01",
        targetScore: 1600,
        role: "dev",
        createdAt: new Date().toISOString(),
      };
      saveAccounts([...accounts, account]);
      // Seed XP and a high diagnostic for the dev account.
      try {
        localStorage.setItem("redline.user.dev_aisat.xp.v1", JSON.stringify(12500));
        const result = {
          id: "diag_dev",
          createdAt: new Date().toISOString(),
          score: 1520,
          range: { low: 1480, high: 1560 },
          percentile: 99,
          rwScore: 760,
          mathScore: 760,
          correct: 28,
          total: 30,
          accuracy: 93,
          rw: { correct: 14, total: 15, score: 760 },
          math: { correct: 14, total: 15, score: 760 },
          domains: [],
          weakDomains: [],
          answeredCount: 30,
        };
        localStorage.setItem("redline.user.dev_aisat.diagnostics.v1", JSON.stringify([result]));
      } catch {
        // ignore
      }
      window.dispatchEvent(new Event("redline:account"));
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signUp = useCallback(async ({ name, email, password, testDate, targetScore, currentScore, confidence, challenge, frequency, heard }) => {
    const clean = cleanName(name);
    const safeEmail = cleanEmail(email);
    const pass = String(password || "");
    const date = String(testDate || "").trim();
    const target = targetScore ? Math.round(Number(targetScore)) : null;
    const current = currentScore ? Math.round(Number(currentScore)) : null;
    const conf = confidence ? String(confidence) : null;

    if (clean.length < 2) return { ok: false, error: "Enter your name (at least 2 characters)." };
    if (!isEmail(safeEmail)) return { ok: false, error: "Enter a valid email address." };
    if (pass.length < 6) return { ok: false, error: "Use a password with at least 6 characters." };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(new Date(`${date}T00:00:00`).getTime())) {
      return { ok: false, error: "Choose your SAT test date." };
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (new Date(`${date}T00:00:00`) < today) {
      return { ok: false, error: "Choose a test date that is today or later." };
    }
    if (target !== null && Number.isFinite(target) && (target < 400 || target > 1600)) {
      return { ok: false, error: "Target score must be between 400 and 1600." };
    }

    const accounts = getAccounts();
    if (accounts.some((item) => item.email === safeEmail)) {
      return { ok: false, error: "An account already exists for this email. Log in instead." };
    }

    const account = {
      id: `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
      name: clean,
      username: makeUsername(safeEmail, clean),
      email: safeEmail,
      passwordHash: await hashPassword(pass),
      testDate: date,
      targetScore: target && Number.isFinite(target) ? target : null,
      currentScore: current && Number.isFinite(current) ? current : null,
      confidence: conf,
      challenge: challenge ? String(challenge) : null,
      frequency: frequency ? String(frequency) : null,
      heard: heard ? String(heard).trim().slice(0, 120) : null,
      createdAt: new Date().toISOString(),
    };

    saveAccounts([...accounts, account]);
    write(SESSION_KEY, account.id);
    const safe = publicUser(account);
    setUser(safe);
    if (typeof window !== "undefined") window.dispatchEvent(new Event("redline:account"));
    return { ok: true, user: safe };
  }, []);

  const signIn = useCallback(async ({ email, password }) => {
    const safeEmail = cleanEmail(email);
    const pass = String(password || "");
    if (!isEmail(safeEmail) || !pass) return { ok: false, error: "Enter your email and password." };
    const account = getAccounts().find((item) => item.email === safeEmail);
    if (!account) return { ok: false, error: "No account was found for that email." };
    const hash = await hashPassword(pass);
    if (hash !== account.passwordHash) return { ok: false, error: "That password is not correct." };
    write(SESSION_KEY, account.id);
    const safe = publicUser(account);
    setUser(safe);
    if (typeof window !== "undefined") window.dispatchEvent(new Event("redline:account"));
    return { ok: true, user: safe };
  }, []);

  const signOut = useCallback(() => {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore blocked storage.
    }
    setUser(null);
    if (typeof window !== "undefined") window.dispatchEvent(new Event("redline:account"));
  }, []);

  const updateAccount = useCallback((patch) => {
    if (!user) return { ok: false, error: "Log in first." };
    const accounts = getAccounts();
    const index = accounts.findIndex((item) => item.id === user.id);
    if (index < 0) return { ok: false, error: "Account not found." };
    const current = accounts[index];
    const next = { ...current };
    if (patch.name !== undefined) {
      const clean = cleanName(patch.name);
      if (clean.length < 2) return { ok: false, error: "Enter your name (at least 2 characters)." };
      next.name = clean;
    }
    if (patch.testDate !== undefined) {
      const date = String(patch.testDate || "").trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { ok: false, error: "Choose a valid test date." };
      next.testDate = date;
    }
    if (patch.targetScore !== undefined) {
      const target = patch.targetScore === "" || patch.targetScore === null ? null : Math.round(Number(patch.targetScore));
      if (target !== null && (!Number.isFinite(target) || target < 400 || target > 1600)) {
        return { ok: false, error: "Target score must be between 400 and 1600." };
      }
      next.targetScore = target;
    }
    if (patch.currentScore !== undefined) {
      const cur = patch.currentScore === "" || patch.currentScore === null ? null : Math.round(Number(patch.currentScore));
      next.currentScore = cur && Number.isFinite(cur) ? cur : null;
    }
    if (patch.confidence !== undefined) next.confidence = patch.confidence ? String(patch.confidence) : null;
    if (patch.challenge !== undefined) next.challenge = patch.challenge ? String(patch.challenge) : null;
    if (patch.frequency !== undefined) next.frequency = patch.frequency ? String(patch.frequency) : null;
    if (patch.heard !== undefined) next.heard = patch.heard ? String(patch.heard).trim().slice(0, 120) : null;
    accounts[index] = next;
    saveAccounts(accounts);
    const safe = publicUser(next);
    setUser(safe);
    return { ok: true, user: safe };
  }, [user]);

  const value = useMemo(
    () => ({ user, signUp, signIn, signOut, updateAccount }),
    [user, signUp, signIn, signOut, updateAccount]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
