import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Check } from "../components/Icons.jsx";
import { useAuth } from "../lib/auth.jsx";

const KEY = "aisat.onboarding.v1";

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(value) {
  try {
    localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    // ignore
  }
}

const CHALLENGES = [
  "Reading & Writing",
  "Algebra",
  "Advanced Math",
  "Problem-Solving & Data Analysis",
  "Geometry & Trigonometry",
  "Timing / pacing",
  "Test anxiety",
];

const FREQUENCIES = ["1-2 days/week", "3-4 days/week", "5+ days/week", "Daily"];

export function getOnboarding() {
  return read();
}

export default function Onboarding() {
  const { user, updateAccount } = useAuth();
  const navigate = useNavigate();
  const existing = read();
  const [step, setStep] = useState(0);
  const [data, setData] = useState(existing || {
    testDate: "",
    currentScore: "",
    targetScore: "",
    confidence: "3",
    challenge: CHALLENGES[0],
    frequency: FREQUENCIES[1],
    heard: "",
  });
  const [done, setDone] = useState(Boolean(existing));

  useEffect(() => {
    if (existing) setDone(true);
  }, []);

  function update(field, value) {
    setData((d) => ({ ...d, [field]: value }));
  }

  function syncToAccount(values) {
    if (!user || !updateAccount) return;
    updateAccount({
      testDate: values.testDate || undefined,
      targetScore: values.targetScore || undefined,
      currentScore: values.currentScore || undefined,
      confidence: values.confidence || undefined,
      challenge: values.challenge || undefined,
      frequency: values.frequency || undefined,
      heard: values.heard || undefined,
    });
  }

  function next() {
    if (step < 6) setStep((s) => s + 1);
    else {
      write(data);
      syncToAccount(data);
      setDone(true);
    }
  }

  function finish() {
    write(data);
    syncToAccount(data);
    navigate(user ? "/plan" : "/signup");
  }

  const steps = [
    {
      title: "When will you take the SAT?",
      field: "testDate",
      render: () => (
        <input type="date" value={data.testDate} onChange={(e) => update("testDate", e.target.value)} />
      ),
    },
    {
      title: "What is your current (or estimated) SAT score?",
      field: "currentScore",
      render: () => (
        <input type="number" min="400" max="1600" placeholder="e.g. 1150" value={data.currentScore} onChange={(e) => update("currentScore", e.target.value)} />
      ),
    },
    {
      title: "What score are you aiming for?",
      field: "targetScore",
      render: () => (
        <input type="number" min="400" max="1600" placeholder="e.g. 1400" value={data.targetScore} onChange={(e) => update("targetScore", e.target.value)} />
      ),
    },
    {
      title: "How confident do you feel right now?",
      field: "confidence",
      render: () => (
        <div className="onb-scale">
          {[1, 2, 3, 4, 5].map((n) => (
            <button type="button" key={n} className={data.confidence === String(n) ? "is-on" : ""} onClick={() => update("confidence", String(n))}>{n}</button>
          ))}
        </div>
      ),
    },
    {
      title: "What is your biggest challenge?",
      field: "challenge",
      render: () => (
        <select value={data.challenge} onChange={(e) => update("challenge", e.target.value)}>
          {CHALLENGES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      ),
    },
    {
      title: "How often can you study?",
      field: "frequency",
      render: () => (
        <div className="onb-chips">
          {FREQUENCIES.map((f) => (
            <button type="button" key={f} className={data.frequency === f ? "is-on" : ""} onClick={() => update("frequency", f)}>{f}</button>
          ))}
        </div>
      ),
    },
    {
      title: "How did you hear about AISAT?",
      field: "heard",
      render: () => (
        <input type="text" placeholder="Optional" value={data.heard} onChange={(e) => update("heard", e.target.value)} />
      ),
    },
  ];

  if (done) {
    return (
      <div className="page onboarding-page">
        <div className="container onb-done">
          <span className="mono-label">ALL SET</span>
          <h1>Your plan starts here.</h1>
          <p>We saved your answers. Create a free account to get your diagnostic and study plan.</p>
          <div className="onb-summary">
            <div><span>Test date</span><strong>{data.testDate || "—"}</strong></div>
            <div><span>Current score</span><strong>{data.currentScore || "—"}</strong></div>
            <div><span>Target score</span><strong>{data.targetScore || "—"}</strong></div>
            <div><span>Biggest challenge</span><strong>{data.challenge}</strong></div>
          </div>
          <div className="onb-actions">
            <button type="button" className="btn btn-primary" onClick={finish}>Continue <ArrowRight /></button>
            <button type="button" className="btn btn-outline" onClick={() => { setDone(false); setStep(0); }}>Edit answers</button>
          </div>
        </div>
      </div>
    );
  }

  const current = steps[step];
  return (
    <div className="page onboarding-page">
      <div className="container onb-wrap">
        <p className="eyebrow"><span>ONBOARDING</span> Step {step + 1} of {steps.length}</p>
        <div className="onb-progress"><i style={{ width: `${((step + 1) / steps.length) * 100}%` }} /></div>
        <h1>{current.title}</h1>
        <div className="onb-field">{current.render()}</div>
        <div className="onb-actions">
          {step > 0 ? (
            <button type="button" className="btn btn-ghost" onClick={() => setStep((s) => s - 1)}>Back</button>
          ) : null}
          <button type="button" className="btn btn-primary" onClick={next}>
            {step === steps.length - 1 ? "Finish" : "Next"} <ArrowRight />
          </button>
        </div>
        <p className="onb-skip"><Link to="/">Skip for now</Link></p>
      </div>
    </div>
  );
}
