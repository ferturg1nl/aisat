const KEY = "redline.a11y.v1";
const DEFAULTS = {
  fontSize: "md",
  dyslexic: false,
  reducedMotion: typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false,
  highContrast: false,
  colorBlind: false,
};

export function getA11yPrefs() {
  try {
    const raw = localStorage.getItem(KEY);
    const v = raw ? JSON.parse(raw) : {};
    return { ...DEFAULTS, ...(v && typeof v === "object" ? v : {}) };
  } catch {
    return { ...DEFAULTS };
  }
}

export function setA11yPref(key, value) {
  const prefs = getA11yPrefs();
  prefs[key] = value;
  try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch {}
  applyA11yPrefs(prefs);
  return prefs;
}

export function applyA11yPrefs(prefs = getA11yPrefs()) {
  const root = document.documentElement;
  root.classList.toggle("a11y-dyslexic", Boolean(prefs.dyslexic));
  root.classList.toggle("a11y-reduced-motion", Boolean(prefs.reducedMotion));
  root.classList.toggle("a11y-high-contrast", Boolean(prefs.highContrast));
  root.classList.toggle("a11y-colorblind", Boolean(prefs.colorBlind));
  root.setAttribute("data-font-size", prefs.fontSize || "md");
}