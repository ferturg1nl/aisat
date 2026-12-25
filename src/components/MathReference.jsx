import { useState } from "react";
import { Close } from "./Icons.jsx";

const FORMULAS = [
  { name: "Slope", text: "m = (y2 - y1)/(x2 - x1)" },
  { name: "Slope-intercept", text: "y = mx + b" },
  { name: "Quadratic formula", text: "x = (-b ± sqrt(b^2 - 4ac))/(2a)" },
  { name: "Discriminant", text: "D = b^2 - 4ac" },
  { name: "Distance", text: "d = sqrt((x2-x1)^2 + (y2-y1)^2)" },
  { name: "Midpoint", text: "M = ((x1+x2)/2, (y1+y2)/2)" },
  { name: "Circle", text: "(x-h)^2 + (y-k)^2 = r^2" },
  { name: "Area circle", text: "A = πr^2" },
  { name: "Circumference", text: "C = 2πr" },
  { name: "Triangle area", text: "A = 1/2 bh" },
  { name: "Pythagorean", text: "a^2 + b^2 = c^2" },
  { name: "30-60-90", text: "sides x, x√3, 2x" },
  { name: "45-45-90", text: "sides x, x, x√2" },
  { name: "Percent change", text: "(new-old)/old * 100" },
  { name: "Average", text: "sum/count" },
  { name: "Compound interest", text: "A = P(1+r/n)^(nt)" },
  { name: "Exponential growth", text: "y = a(1+r)^t" },
  { name: "Volume cylinder", text: "V = πr^2 h" },
  { name: "Volume sphere", text: "V = (4/3)πr^3" },
  { name: "Volume cone", text: "V = (1/3)πr^2 h" },
  { name: "Sector area", text: "A = (θ/360)πr^2" },
  { name: "Arc length", text: "L = (θ/360)2πr" },
  { name: "Area trapezoid", text: "A = (b1 + b2)h/2" },
  { name: "Volume prism", text: "V = Bh" },
  { name: "Slope point-slope", text: "y - y1 = m(x - x1)" },
  { name: "Vertex quadratic", text: "x = -b/(2a)" },
  { name: "Sum of roots", text: "r1 + r2 = -b/a" },
  { name: "Product of roots", text: "r1 * r2 = c/a" },
  { name: "LCM/GCD", text: "lcm(a,b) * gcd(a,b) = a*b" },
];

export default function MathReference({ onClose }) {
  const [q, setQ] = useState("");
  const filtered = FORMULAS.filter((f) => f.name.toLowerCase().includes(q.toLowerCase()) || f.text.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="mathref-title" style={{ maxWidth: 560 }}>
        <button type="button" className="modal-close" aria-label="Close" onClick={onClose}><Close /></button>
        <span className="mono-label">ON-DEMAND TOOL</span>
        <h2 id="mathref-title">Math reference sheet</h2>
        <input
          type="text"
          placeholder="Search formulas…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #ccc", margin: "10px 0", fontFamily: "inherit" }}
        />
        <div style={{ maxHeight: 360, overflow: "auto" }}>
          {filtered.map((f) => (
            <div key={f.name} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #eee", gap: 12 }}>
              <strong style={{ fontSize: 13 }}>{f.name}</strong>
              <span style={{ fontSize: 13, fontFamily: "monospace" }}>{f.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
