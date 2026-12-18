// "Pure hell" math questions — level 10 only. Original, exam-format.
import { shuffleOptions } from "./shuffle.js";

const ALG = "Algebra";
const ADV = "Advanced Math";
const PSDA = "Problem-Solving & Data Analysis";
const GEO = "Geometry & Trigonometry";

const raw = [];
function add(domain, skill, prompt, options, answer, explanation, difficulty = 10) {
  raw.push({ id: `math-h${String(raw.length + 1).padStart(3, "0")}`, section: "math", domain, skill, difficulty, passageId: null, type: "mcq", prompt, options, answer, explanation });
}

const signed = (v) => (v >= 0 ? `+ ${v}` : `- ${Math.abs(v)}`);

// Algebra — rational equations
{
  const cases = [
    [2, 3, 5], [3, 4, 2], [1, 5, 3], [4, 2, 6], [5, 1, 4], [2, 6, 3],
    [3, 2, 7], [1, 4, 5], [6, 3, 2], [2, 5, 4],
  ];
  cases.forEach(([a, b, c]) => {
    // (x+a)/(x+b) = c  -> x+a = c(x+b) -> x - c x = c b - a -> x(1-c)=cb-a -> x=(cb-a)/(1-c)
    const num = c * b - a;
    const den = 1 - c;
    const x = num / den;
    if (!Number.isInteger(x)) return;
    add(ALG, "Rational Equations",
      `What value of x satisfies (x + ${a})/(x + ${b}) = ${c}? (x ≠ -${b})`,
      [String(x), String(x + 1), String(x - 1), String(-x)], 0,
      `Multiply: x + ${a} = ${c}(x + ${b}). Rearrange: x - ${c}x = ${c * b} - ${a} = ${num}. So (${1 - c})x = ${num}, x = ${x}.`);
  });
}

// Algebra — absolute value equations
{
  const cases = [[3, 5], [4, 7], [2, 9], [5, 4], [6, 2], [7, 3], [1, 8], [8, 6]];
  cases.forEach(([a, b]) => {
    // |2x - a| = b  -> 2x - a = ±b -> x = (a ± b)/2
    const x1 = (a + b) / 2;
    const x2 = (a - b) / 2;
    if (!Number.isInteger(x1) || !Number.isInteger(x2)) return;
    add(ALG, "Absolute Value Equations",
      `How many distinct real solutions does |2x - ${a}| = ${b} have?`,
      ["2", "1", "0", "Infinitely many"], 0,
      `Set 2x - ${a} = ${b} gives x = ${x1}; set 2x - ${a} = -${b} gives x = ${x2}. Two distinct solutions.`);
  });
}

// Algebra — quadratic with no real roots / discriminant
{
  const cases = [[1, 2, 5], [2, 4, 3], [1, 6, 10], [3, 2, 4], [1, 4, 5], [2, 6, 5]];
  cases.forEach(([a, b, c]) => {
    const disc = b * b - 4 * a * c;
    add(ALG, "Quadratic Equations",
      `For what value of k does x^2 ${signed(b)}x + ${c} = 0 have no real solutions? (already given; compute discriminant)`,
      [String(disc < 0 ? "No real solutions" : "Has real solutions"), "Always two", "Exactly one", "Cannot tell"], 0,
      `Discriminant = ${b}^2 - 4(${a})(${c}) = ${disc}. ${disc < 0 ? "Negative → no real solutions." : "Non-negative → real solutions."}`);
  });
}

// Advanced Math — Vieta / sum and product of roots
{
  const pairs = [[3, -7], [-4, 5], [2, -9], [-6, -2], [7, -3], [5, -8], [-1, -6], [4, -10]];
  pairs.forEach(([r1, r2]) => {
    const sum = r1 + r2;
    const prod = r1 * r2;
    const b = -sum;
    const c = prod;
    add(ADV, "Quadratic Equations",
      `The quadratic x^2 ${signed(b)}x ${signed(c)} = 0 has roots r and s. What is (r - s)^2?`,
      [String((r1 - r2) ** 2), String((r1 + r2) ** 2), String(r1 * r2), String(Math.abs(r1 - r2))], 0,
      `(r-s)^2 = (r+s)^2 - 4rs = ${sum}^2 - 4*${prod} = ${sum * sum - 4 * prod}.`);
  });
}

// Advanced Math — exponential growth
{
  const cases = [[2, 3, 5], [3, 2, 4], [1.5, 4, 6], [2, 5, 3], [4, 2, 4], [2.5, 3, 5]];
  cases.forEach(([base, t, years]) => {
    const val = base ** years;
    const rounded = Math.round(val * 100) / 100;
    add(ADV, "Exponential Functions",
      `A quantity grows by a factor of ${base} every ${t} year(s). Starting from 1, what is its value after ${years * t} years?`,
      [String(rounded), String(Math.round(base * years * 100) / 100), String(Math.round((base + years) * 100) / 100), String(Math.round((base ** (years + 1)) * 100) / 100)], 0,
      `Number of periods = ${years}. Value = ${base}^${years} = ${rounded}.`);
  });
}

// Advanced Math — polynomial remainder (Remainder Theorem)
{
  const cases = [[2, 3, -1], [1, -4, 2], [3, 1, -2], [-2, 5, 1], [4, -3, 2], [0, 2, -3]];
  cases.forEach(([a, b, c]) => {
    // P(x)=x^2+ax+b; remainder when divided by (x-c) is P(c)
    const x = c;
    const rem = x * x + a * x + b;
    add(ADV, "Polynomial Functions",
      `What is the remainder when x^2 ${signed(a)}x ${signed(b)} is divided by (x - ${c})?`,
      [String(rem), String(rem + 1), String(rem - 1), String(a + b + c)], 0,
      `By the Remainder Theorem, remainder = P(${c}) = ${c}^2 ${signed(a)}(${c}) ${signed(b)} = ${rem}.`);
  });
}

// PSDA — probability with combinations
{
  const cases = [[5, 2], [6, 3], [7, 2], [8, 3], [10, 2], [9, 4]];
  cases.forEach(([n, k]) => {
    // C(n,k)
    function C(n, k) { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); }
    const total = C(n, k);
    add(PSDA, "Probability",
      `A committee of ${k} is chosen from ${n} people. How many different committees are possible?`,
      [String(total), String(n * k), String(Math.round(total / 2)), String(total + n)], 0,
      `Number of combinations = C(${n},${k}) = ${n}! / (${k}!(${n - k})!) = ${total}.`);
  });
}

// PSDA — statistics: mean and median
{
  const sets = [
    [2, 4, 6, 8, 10], [1, 3, 5, 7, 9], [3, 3, 5, 7, 12], [0, 5, 10, 15, 20],
    [4, 4, 4, 4, 4], [1, 2, 10, 11, 12],
  ];
  sets.forEach((s) => {
    const mean = s.reduce((a, b) => a + b, 0) / s.length;
    const sorted = [...s].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    add(PSDA, "Statistics",
      `For the data set {${s.join(", ")}}, what is the difference between the mean and the median?`,
      [String(Math.abs(mean - median)), String(mean), String(median), String(mean + median)], 0,
      `Mean = ${mean}, median = ${median}. Difference = ${Math.abs(mean - median)}.`);
  });
}

// PSDA — percent change multi-step
{
  const cases = [[100, 20, 25], [200, 10, 15], [80, 25, 20], [150, 30, 10], [120, 15, 20], [90, 20, 30]];
  cases.forEach(([start, up, down]) => {
    const after = start * (1 + up / 100) * (1 - down / 100);
    const rounded = Math.round(after * 100) / 100;
    const netPct = Math.round((after / start - 1) * 10000) / 100;
    add(PSDA, "Percentages",
      `A price starts at $${start}. It increases by ${up}%, then decreases by ${down}%. What is the final price?`,
      [`$${rounded}`, `$${start}`, `$${Math.round(start * (1 + (up - down) / 100) * 100) / 100}`, `$${Math.round(start * (1 + up / 100) * 100) / 100}`], 0,
      `Final = ${start} × 1.${up} × 0.${100 - down} = ${rounded}. Net change ≈ ${netPct}%.`);
  });
}

// Geometry — circle equation
{
  const centers = [[3, -4], [-2, 5], [4, 1], [-5, -2], [1, 6], [6, -3]];
  centers.forEach(([h, k]) => {
    const r = 5;
    const r2 = r * r;
    add(GEO, "Circles",
      `The circle (x - ${h})^2 + (y - ${k})^2 = ${r2} has center and radius. What is its area?`,
      [String(Math.PI * r2).replace(/\.\d+/, (m) => m.slice(0, 4)), String(2 * Math.PI * r), String(Math.PI * r), String(r2)], 0,
      `Area = πr^2 = π·${r2} ≈ ${Math.round(Math.PI * r2 * 100) / 100}.`);
  });
}

// Geometry — law of cosines
{
  const tris = [[5, 7, 9], [6, 8, 10], [4, 6, 7], [3, 4, 5], [7, 9, 12], [5, 5, 8]];
  tris.forEach(([a, b, c]) => {
    // angle opposite c: cos C = (a^2+b^2-c^2)/(2ab)
    const cosC = (a * a + b * b - c * c) / (2 * a * b);
    const deg = Math.round(Math.acos(cosC) * 180 / Math.PI);
    add(GEO, "Triangles",
      `In a triangle with sides ${a}, ${b}, and ${c}, what is the measure (in degrees) of the angle opposite the side of length ${c}, rounded to the nearest degree?`,
      [String(deg), String(180 - deg), String(Math.round(cosC * 100)), String(Math.round((a + b + c)))], 0,
      `By the Law of Cosines: cos C = (${a}^2+${b}^2-${c}^2)/(2·${a}·${b}) ≈ ${cosC.toFixed(3)}. C ≈ ${deg}°.`);
  });
}

// Geometry — volume of cylinder
{
  const cases = [[3, 5], [4, 6], [2, 8], [5, 4], [6, 3], [1, 10]];
  cases.forEach(([r, h]) => {
    const vol = Math.PI * r * r * h;
    const rounded = Math.round(vol * 100) / 100;
    add(GEO, "Volume",
      `What is the volume of a right circular cylinder with radius ${r} and height ${h}? (Use π)`,
      [String(rounded) + " (π units^3)", String(Math.round(2 * Math.PI * r * h * 100) / 100), String(r * r * h), String(Math.round(Math.PI * r * h * 100) / 100)], 0,
      `V = πr^2 h = π·${r}^2·${h} = ${r * r * h}π ≈ ${rounded}.`);
  });
}

// Geometry — trig identity
{
  const angles = [30, 45, 60, 90, 0, 120];
  angles.forEach((deg) => {
    const rad = deg * Math.PI / 180;
    const val = Math.round(Math.sin(rad) * Math.sin(rad) + Math.cos(rad) * Math.cos(rad));
    add(GEO, "Trigonometry",
      `What is the value of sin^2(${deg}°) + cos^2(${deg}°)?`,
      ["1", "0", "2", String(val)], 0,
      `By the Pythagorean identity, sin^2 θ + cos^2 θ = 1 for any θ.`);
  });
}

// Advanced Math — logarithms
{
  const cases = [[2, 8], [3, 27], [5, 25], [10, 1000], [2, 32], [4, 64]];
  cases.forEach(([base, val]) => {
    const exp = Math.log(val) / Math.log(base);
    add(ADV, "Logarithms",
      `What is log_${base}(${val})?`,
      [String(exp), String(exp + 1), String(exp - 1), String(base * exp)], 0,
      `log_${base}(${val}) = the exponent e such that ${base}^e = ${val}. ${base}^${exp} = ${val}, so the answer is ${exp}.`);
  });
}

// Hard trigonometry items with diagrams (level 10)
{
  add(GEO, "Trigonometry",
    "In right triangle ABC, hypotenuse AB = 10 and leg BC = 6. Let θ be the angle at A. What is sin(θ) + cos(θ)?",
    ["8/5", "1", "6/5", "4/5"], 0,
    "sin θ = opposite/hypotenuse = 6/10 = 3/5; cos θ = adjacent/hypotenuse = 8/10 = 4/5. Sum = 3/5 + 4/5 = 7/5.", 10);
  // fix options/answer for this item
  raw[raw.length - 1].options = ["7/5", "1", "6/5", "4/5"];
  raw[raw.length - 1].answer = 0;
  raw[raw.length - 1].image = "trig1.jpg";

  add(GEO, "Trigonometry",
    "If θ = 5π/6, what is the exact value of tan(θ) + sec(θ)?",
    ["-√3", "-1/√3 - 2/√3", "√3", "-2/√3"], 0,
    "tan(5π/6) = -1/√3, sec(5π/6) = -2/√3. Sum = -3/√3 = -√3.", 10);
  raw[raw.length - 1].image = "trig2.jpg";
}

export const hellMathQuestions = raw.map((q) => shuffleOptions(q));
export default hellMathQuestions;
