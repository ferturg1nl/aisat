import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import AccountGate from "../components/AccountGate.jsx";
import { ArrowRight, Check, Close } from "../components/Icons.jsx";
import { useAuth } from "../lib/auth.jsx";
import { exportAccountData, importAccountData } from "../lib/progress.js";
import { getA11yPrefs, setA11yPref } from "../lib/a11y.js";

export default function Settings() {
  const { user } = useAuth();
  const [status, setStatus] = useState("");
  const fileRef = useRef(null);
  const [prefs, setPrefs] = useState(getA11yPrefs());
  const [syncCode, setSyncCode] = useState("");
  const [restoreCode, setRestoreCode] = useState("");
  function updatePref(key, value) {
    setA11yPref(key, value);
    setPrefs(getA11yPrefs());
  }

  if (!user) {
    return (
      <AccountGate
        title="Settings need an account."
        text="Create a free account to back up your progress."
      />
    );
  }

  function handleExport() {
    const data = exportAccountData(user.id);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aisat-backup-${user.username}-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatus("Backup downloaded.");
  }

  function handleImport(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const payload = JSON.parse(String(reader.result || "{}"));
        importAccountData(payload);
        setStatus("Progress restored. Refreshing…");
        setTimeout(() => window.location.reload(), 600);
      } catch {
        setStatus("Could not read that file.");
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  }

  function handlePrint() {
    window.print();
  }

  function handleCopySyncCode() {
    try {
      const data = exportAccountData(user.id);
      const code = btoa(unescape(encodeURIComponent(JSON.stringify(data))));
      setSyncCode(code);
      navigator.clipboard?.writeText(code).catch(() => {});
      setStatus("Sync code copied. Paste it on your other device.");
    } catch {
      setStatus("Could not create a sync code.");
    }
  }

  function handleRestoreCode() {
    try {
      const text = restoreCode.trim();
      if (!text) return;
      const json = decodeURIComponent(escape(atob(text)));
      const payload = JSON.parse(json);
      importAccountData(payload);
      setStatus("Progress restored. Refreshing…");
      setTimeout(() => window.location.reload(), 600);
    } catch {
      setStatus("That sync code is not valid.");
    }
  }

  return (
    <div className="page settings-page">
      <section className="page-head">
        <div className="container">
          <p className="eyebrow"><span>SETTINGS</span> Backup and restore</p>
          <h1>Your data.<br /><em>Under your control.</em></h1>
          <p className="page-lede">
            Export your progress to a file, restore it later, or print any page to PDF.
          </p>
        </div>
      </section>
      <div className="container" style={{ maxWidth: 640 }}>
        <div className="panel" style={{ padding: 20, marginBottom: 16 }}>
          <h2 style={{ marginTop: 0 }}>Backup progress</h2>
          <p style={{ fontSize: 14 }}>Download all your saved progress (diagnostics, attempts, mistakes, vocab, settings) as a JSON file.</p>
          <button type="button" className="btn btn-primary" onClick={handleExport}>Download backup <ArrowRight size={14} /></button>
        </div>
        <div className="panel" style={{ padding: 20, marginBottom: 16 }}>
          <h2 style={{ marginTop: 0 }}>Restore progress</h2>
          <p style={{ fontSize: 14 }}>Upload a backup file to restore your progress on this device.</p>
          <input ref={fileRef} type="file" accept="application/json" onChange={handleImport} style={{ display: "none" }} />
          <button type="button" className="btn btn-outline" onClick={() => fileRef.current?.click()}>Choose backup file <ArrowRight size={14} /></button>
        </div>
        <div className="panel" style={{ padding: 20, marginBottom: 16 }}>
          <h2 style={{ marginTop: 0 }}>Sync across devices</h2>
          <p style={{ fontSize: 14 }}>Create a code on this device, then paste it on another device to restore your progress.</p>
          <button type="button" className="btn btn-primary" onClick={handleCopySyncCode}>Copy sync code</button>
          {syncCode ? <textarea readOnly value={syncCode} style={{ width: "100%", marginTop: 10, minHeight: 80, fontFamily: "monospace", fontSize: 12 }} /> : null}
          <textarea value={restoreCode} onChange={(e) => setRestoreCode(e.target.value)} placeholder="Paste sync code here" style={{ width: "100%", marginTop: 10, minHeight: 80, fontFamily: "monospace", fontSize: 12 }} />
          <button type="button" className="btn btn-outline" onClick={handleRestoreCode} style={{ marginTop: 8 }}>Restore from code</button>
        </div>
        <div className="panel" style={{ padding: 20, marginBottom: 16 }}>
          <h2 style={{ marginTop: 0 }}>Accessibility</h2>
          <p style={{ fontSize: 14 }}>Adjust how the site looks and moves. Saved on this device.</p>
          <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
            <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <span>Font size</span>
              <select value={prefs.fontSize} onChange={(e) => updatePref("fontSize", e.target.value)} style={{ padding: "6px 10px", borderRadius: 8 }}>
                <option value="sm">Small</option>
                <option value="md">Medium</option>
                <option value="lg">Large</option>
                <option value="xl">Extra large</option>
              </select>
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input type="checkbox" checked={prefs.dyslexic} onChange={(e) => updatePref("dyslexic", e.target.checked)} />
              Dyslexia-friendly font
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input type="checkbox" checked={prefs.reducedMotion} onChange={(e) => updatePref("reducedMotion", e.target.checked)} />
              Reduce motion
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input type="checkbox" checked={prefs.highContrast} onChange={(e) => updatePref("highContrast", e.target.checked)} />
              High contrast
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input type="checkbox" checked={prefs.colorBlind} onChange={(e) => updatePref("colorBlind", e.target.checked)} />
              Color-blind friendly labels
            </label>
          </div>
        </div>
        <div className="panel" style={{ padding: 20, marginBottom: 16 }}>
          <h2 style={{ marginTop: 0 }}>Print to PDF</h2>
          <p style={{ fontSize: 14 }}>Use your browser's print dialog to save any page as a PDF.</p>
          <button type="button" className="btn btn-outline" onClick={handlePrint}>Print this page <ArrowRight size={14} /></button>
        </div>
        {status ? <p style={{ fontSize: 13, color: "var(--ink-soft, #555)" }}>{status}</p> : null}
        <div style={{ marginTop: 20 }}>
          <Link className="btn btn-ghost" to="/">Back to dashboard <ArrowRight size={14} /></Link>
        </div>
      </div>
    </div>
  );
}
