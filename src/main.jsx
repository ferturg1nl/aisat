import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./styles.css";
import App from "./App.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import { AuthProvider } from "./lib/auth.jsx";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { ThemeProvider } from "./lib/theme.jsx";
import { applyA11yPrefs } from "./lib/a11y.js";

const BASENAME = import.meta.env.BASE_URL.replace(/\/$/, "") || "/";
const CONVEX_URL = import.meta.env.VITE_CONVEX_URL;
const convexClient = CONVEX_URL ? new ConvexReactClient(CONVEX_URL) : null;

applyA11yPrefs();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {});
  });
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter basename={BASENAME}>
        <ThemeProvider>
          <AuthProvider>
            {convexClient ? (
              <ConvexProvider client={convexClient}>
                <App />
              </ConvexProvider>
            ) : (
              <App />
            )}
          </AuthProvider>
        </ThemeProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>
);

// Global error capture for unhandled errors/rejections.
if (typeof window !== "undefined") {
  const record = (err) => {
    try {
      const list = JSON.parse(localStorage.getItem("redline.errors.v1") || "[]");
      list.unshift({ message: String(err?.message || err), stack: err?.stack, at: new Date().toISOString(), kind: "global" });
      localStorage.setItem("redline.errors.v1", JSON.stringify(list.slice(0, 20)));
    } catch {}
  };
  window.addEventListener("error", (e) => record(e.error || e.message));
  window.addEventListener("unhandledrejection", (e) => record(e.reason));
}
