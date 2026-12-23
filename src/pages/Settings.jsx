import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import AccountGate from "../components/AccountGate.jsx";
import { ArrowRight, Check, Close } from "../components/Icons.jsx";
import { useAuth } from "../lib/auth.jsx";
import { exportAccountData, importAccountData } from "../lib/progress.js";

export default function Settings() {
  const { user } = useAuth();
  const [status, setStatus] = useState("");
  const fileRef = useRef(null);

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
