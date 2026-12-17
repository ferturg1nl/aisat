import { createContext, useCallback, useContext, useEffect, useState } from "react";

const KEY = "aisat.theme.v1";
export const THEMES = [
  { id: "wine", name: "Wine & Ivory", note: "The original editorial look." },
  { id: "midnight", name: "Midnight", note: "Dark sidebar, dark page." },
  { id: "paper", name: "Paper", note: "Clean, minimal, high contrast." },
  { id: "forest", name: "Forest", note: "Deep green on soft sage." },
  { id: "ocean", name: "Ocean", note: "Blue on pale sky." },
  { id: "slate", name: "Slate", note: "Neutral gray, cool and calm." },
  { id: "amber", name: "Amber", note: "Warm gold on cream." },
  { id: "rose", name: "Rose", note: "Pink on blush." },
  { id: "emerald", name: "Emerald", note: "Bright green on mint." },
  { id: "indigo", name: "Indigo", note: "PsychSAT-style: deep blue on lavender." },
  { id: "teal", name: "Teal", note: "Teal on aqua." },
  { id: "charcoal", name: "Charcoal", note: "Dark neutral, minimal." },
  { id: "sand", name: "Sand", note: "Earthy brown on sand." },
  { id: "plum", name: "Plum", note: "Purple on lilac." },
  { id: "coral", name: "Coral", note: "Bright red on blush." },
];

function readTheme() {
  try {
    const value = localStorage.getItem(KEY);
    if (THEMES.some((t) => t.id === value)) return value;
  } catch {
    // ignore
  }
  return "indigo";
}

function applyTheme(id) {
  if (typeof document !== "undefined") {
    document.documentElement.setAttribute("data-theme", id);
  }
}

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(readTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const setTheme = useCallback((id) => {
    if (!THEMES.some((t) => t.id === id)) return;
    try {
      localStorage.setItem(KEY, id);
    } catch {
      // ignore
    }
    setThemeState(id);
    applyTheme(id);
  }, []);

  const value = { theme, setTheme, themes: THEMES };
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme must be used inside ThemeProvider");
  return value;
}
