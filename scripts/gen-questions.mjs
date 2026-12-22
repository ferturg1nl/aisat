import fs from "node:fs";

const OUT = "src/data/generated.js";

const mc = (id, section, domain, skill, difficulty, prompt, options, answer, explanation, passageId = null) => ({
  id,
  section,
  domain,
  skill,
  difficulty,
  passageId,
  type: "mcq",
  prompt,
  options,
  answer,
  explanation,
});

const sp = (id, section, domain, skill, difficulty, prompt, answer, explanation, passageId = null) => ({
  id,
  section,
  domain,
  skill,
  difficulty,
  passageId,
  type: "spr",
  prompt,
  options: null,
  answer: String(answer),
  explanation,
});

const ALG = "Algebra";
const ADV = "Advanced Math";
const PSDA = "Problem-Solving & Data Analysis";
const GEO = "Geometry & Trigonometry";
const II = "Information and Ideas";
const CS = "Craft and Structure";
const EI = "Expression of Ideas";
const SEC = "Standard English Conventions";

let nMath = 0;
let nRw = 0;
const questions = [];

function mathId() { nMath += 1; return `gen-math-${String(nMath).padStart(4, "0")}`; }
function rwId() { nRw += 1; return `gen-rw-${String(nRw).padStart(4, "0")}`; }

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function shuffleOpts(correct, distractors) {
  // return options array with correct first; shuffleOptions will reorder later
  const opts = [correct, ...distractors];
  // dedup
  const seen = new Set();
  const out = [];
  for (const o of opts) {
    const key = String(o);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(o);
  }
  // pad to 4
  let i = 0;
  while (out.length < 4) {
    const v = String(Number(out[0]) + (i + 1));
    if (!seen.has(v)) { seen.add(v); out.push(v); }
    i += 1;
  }
  return { options: out, answer: 0 };
}

// ---------- Math generators ----------

function genLinearSolve(count) {
  for (let i = 0; i < count; i++) {
    const a = randint(2, 9);
    const x = randint(-9, 9);
    const b = randint(-9, 9);
    const c = a * x + b;
    const correct = String(x);
    const { options, answer } = shuffleOpts(correct, [String(x + 1), String(x - 1), String(x + 2)]);
    questions.push(mc(mathId(), "math", ALG, "Linear Equations in One Variable", pick(["easy", "medium", "hard"]),
      `If ${a}x ${b >= 0 ? "+ " + b : "- " + Math.abs(b)} = ${c}, what is the value of x?`,
      options, answer,
      `Subtract ${b} from both sides, then divide by ${a}: x = ${x}.`));
  }
}

function genLinearEval(count) {
  for (let i = 0; i < count; i++) {
    const m = randint(-6, 6) || 1;
    const b = randint(-9, 9);
    const k = randint(-5, 5);
    const val = m * k + b;
    const correct = String(val);
    const { options, answer } = shuffleOpts(correct, [String(val + m), String(val - m), String(val + 1)]);
    questions.push(mc(mathId(), "math", ALG, "Linear Functions", pick(["easy", "medium"]),
      `The function f is defined by f(x) = ${m}x ${b >= 0 ? "+ " + b : "- " + Math.abs(b)}. What is the value of f(${k})?`,
      options, answer,
      `Substitute x = ${k}: f(${k}) = ${m}(${k}) ${b >= 0 ? "+ " + b : "- " + Math.abs(b)} = ${val}.`));
  }
}

function genSlope(count) {
  for (let i = 0; i < count; i++) {
    const x1 = randint(-6, 6);
    const y1 = randint(-6, 6);
    let x2 = randint(-6, 6);
    while (x2 === x1) x2 = randint(-6, 6);
    const y2 = randint(-6, 6);
    const num = y2 - y1;
    const den = x2 - x1;
    // reduce
    function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a || 1; }
    const g = gcd(num, den);
    const correct = `${num / g}/${den / g}`.replace(/\/1$/, "").replace(/^1\//, "1/");
    // simplify display
    let disp = (num / g) + "/" + (den / g);
    if (den / g === 1) disp = String(num / g);
    if (num / g === 0) disp = "0";
    const correctStr = disp;
    const { options, answer } = shuffleOpts(correctStr, [`${(num + 1)}/${den}`, `${num}/${(den + 1)}`, `${-num}/${den}`]);
    questions.push(mc(mathId(), "math", ALG, "Linear Functions", "medium",
      `What is the slope of the line that passes through the points (${x1}, ${y1}) and (${x2}, ${y2})?`,
      options, answer,
      `Slope = (${y2} - ${y1}) / (${x2} - ${x1}) = ${num}/${den} = ${correctStr}.`));
  }
}

function genSystem(count) {
  for (let i = 0; i < count; i++) {
    const x = randint(-5, 5);
    const y = randint(-5, 5);
    const a1 = randint(1, 4);
    const b1 = randint(1, 4);
    const c1 = a1 * x + b1 * y;
    const a2 = randint(1, 4);
    const b2 = randint(1, 4);
    // ensure independent
    if (a1 * b2 === a2 * b1) continue;
    const c2 = a2 * x + b2 * y;
    const correct = `(${x}, ${y})`;
    const { options, answer } = shuffleOpts(correct, [`(${x + 1}, ${y})`, `(${x}, ${y + 1})`, `(${y}, ${x})`]);
    questions.push(mc(mathId(), "math", ALG, "Systems of Two Linear Equations", pick(["medium", "hard"]),
      `What is the solution (x, y) to the system ${a1}x + ${b1}y = ${c1} and ${a2}x + ${b2}y = ${c2}?`,
      options, answer,
      `Solving gives x = ${x} and y = ${y}.`));
  }
}

function genQuadraticRoots(count) {
  for (let i = 0; i < count; i++) {
    const r1 = randint(-6, 6);
    let r2 = randint(-6, 6);
    while (r2 === r1) r2 = randint(-6, 6);
    const b = -(r1 + r2);
    const c = r1 * r2;
    const correct = `x = ${r1} and x = ${r2}`;
    const { options, answer } = shuffleOpts(correct, [`x = ${-r1} and x = ${-r2}`, `x = ${r1 + 1} and x = ${r2}`, `x = ${r1} and x = ${r2 + 1}`]);
    questions.push(mc(mathId(), "math", ADV, "Nonlinear Equations in One Variable", pick(["medium", "hard"]),
      `What are the solutions to x^2 ${b >= 0 ? "+ " + b : "- " + Math.abs(b)}x ${c >= 0 ? "+ " + c : "- " + Math.abs(c)} = 0?`,
      options, answer,
      `Factor: (x - ${r1})(x - ${r2}) = 0, so x = ${r1} or x = ${r2}.`));
  }
}

function genVertex(count) {
  for (let i = 0; i < count; i++) {
    const h = randint(-6, 6);
    const k = randint(-6, 6);
    const correct = `(${h}, ${k})`;
    const { options, answer } = shuffleOpts(correct, [`(${h}, ${-k})`, `(${-h}, ${k})`, `(${k}, ${h})`]);
    questions.push(mc(mathId(), "math", ADV, "Nonlinear Functions", pick(["easy", "medium"]),
      `What is the vertex of the parabola y = (x ${h >= 0 ? "- " + h : "+ " + Math.abs(h)})^2 ${k >= 0 ? "+ " + k : "- " + Math.abs(k)}?`,
      options, answer,
      `Vertex form y = (x - h)^2 + k has vertex (h, k) = (${h}, ${k}).`));
  }
}

function genExponent(count) {
  for (let i = 0; i < count; i++) {
    const base = pick([2, 3, 4, 5]);
    const exp = randint(2, 6);
    const val = Math.pow(base, exp);
    const correct = String(val);
    const { options, answer } = shuffleOpts(correct, [String(val * base), String(val + base), String(Math.pow(base, exp - 1))]);
    questions.push(mc(mathId(), "math", ADV, "Nonlinear Functions", pick(["easy", "medium"]),
      `The function g is defined by g(x) = ${base}^x. What is the value of g(${exp})?`,
      options, answer,
      `g(${exp}) = ${base}^${exp} = ${val}.`));
  }
}

function genPercent(count) {
  for (let i = 0; i < count; i++) {
    const pct = pick([10, 15, 20, 25, 30, 40, 50]);
    const n = randint(2, 20) * 10;
    const val = (pct / 100) * n;
    const correct = String(val);
    const { options, answer } = shuffleOpts(correct, [String(val + 10), String(val - 5), String(n * (pct + 5) / 100)]);
    questions.push(mc(mathId(), "math", PSDA, "Percentages", pick(["easy", "medium"]),
      `What is ${pct}% of ${n}?`,
      options, answer,
      `${pct}% = ${pct / 100}. Multiply: ${pct / 100} × ${n} = ${val}.`));
  }
}

function genRatio(count) {
  for (let i = 0; i < count; i++) {
    const a = randint(1, 6);
    const b = randint(1, 6);
    const total = (a + b) * randint(2, 8);
    const part = (a / (a + b)) * total;
    const correct = String(part);
    const { options, answer } = shuffleOpts(correct, [String((b / (a + b)) * total), String(total / 2), String(part + (total / (a + b)))]);
    questions.push(mc(mathId(), "math", PSDA, "Ratios, Rates, and Proportional Relationships", pick(["easy", "medium"]),
      `A mixture uses two ingredients in a ratio of ${a} to ${b}. If a batch has ${total} units in total, how many units of the first ingredient does it have?`,
      options, answer,
      `Total parts = ${a + b}. Each part = ${total} / ${a + b} = ${total / (a + b)}. First ingredient = ${a} × ${total / (a + b)} = ${part}.`));
  }
}

function genMean(count) {
  for (let i = 0; i < count; i++) {
    const vals = Array.from({ length: 5 }, () => randint(1, 20));
    const sum = vals.reduce((s, v) => s + v, 0);
    const mean = sum / vals.length;
    const meanStr = Number.isInteger(mean) ? String(mean) : mean.toFixed(1);
    const { options, answer } = shuffleOpts(meanStr, [String(meanStr + 1), String((sum + 5) / vals.length), String(Math.max(...vals))]);
    questions.push(mc(mathId(), "math", PSDA, "One-Variable Data", "easy",
      `What is the mean of the data set ${vals.join(", ")}?`,
      options, answer,
      `The sum is ${sum}. There are ${vals.length} values, so the mean is ${sum} / ${vals.length} = ${meanStr}.`));
  }
}

function genPythagorean(count) {
  const triples = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15]];
  for (let i = 0; i < count; i++) {
    const [a, b, c] = pick(triples);
    const scale = pick([1, 2]);
    const A = a * scale, B = b * scale, C = c * scale;
    // sometimes ask for leg
    if (Math.random() < 0.5) {
      const correct = String(A);
      const { options, answer } = shuffleOpts(correct, [String(B), String(C), String(A + 1)]);
      questions.push(mc(mathId(), "math", GEO, "Right Triangles and Trigonometry", "easy",
        `A right triangle has hypotenuse ${C} and one leg ${B}. What is the length of the other leg?`,
        options, answer,
        `By the Pythagorean theorem: ${A}^2 + ${B}^2 = ${C}^2, so the other leg is ${A}.`));
    } else {
      const correct = String(C);
      const { options, answer } = shuffleOpts(correct, [String(A + B), String(C + 1), String(C - 1)]);
      questions.push(mc(mathId(), "math", GEO, "Right Triangles and Trigonometry", "easy",
        `A right triangle has legs of length ${A} and ${B}. What is the length of its hypotenuse?`,
        options, answer,
        `Use the Pythagorean theorem: ${A}^2 + ${B}^2 = ${A * A + B * B}. The hypotenuse is sqrt(${A * A + B * B}) = ${C}.`));
    }
  }
}

function genCircle(count) {
  for (let i = 0; i < count; i++) {
    const r = randint(2, 9);
    if (Math.random() < 0.5) {
      const area = r * r;
      const correct = `${area}π`;
      const { options, answer } = shuffleOpts(correct, [`${2 * r}π`, `${r}π`, `${area + r}π`]);
      questions.push(mc(mathId(), "math", GEO, "Circles", "easy",
        `A circle has a radius of ${r} units. What is its area?`,
        options, answer,
        `Area = πr^2 = π(${r}^2) = ${area}π.`));
    } else {
      const circ = 2 * r;
      const correct = `${circ}π`;
      const { options, answer } = shuffleOpts(correct, [`${r}π`, `${circ + 2}π`, `${r * r}π`]);
      questions.push(mc(mathId(), "math", GEO, "Circles", "easy",
        `A circle has a radius of ${r} units. What is its circumference?`,
        options, answer,
        `Circumference = 2πr = 2π(${r}) = ${circ}π.`));
    }
  }
}

function genTriangleArea(count) {
  for (let i = 0; i < count; i++) {
    const b = randint(2, 12);
    const h = randint(2, 12);
    const area = (b * h) / 2;
    const correct = String(area);
    const { options, answer } = shuffleOpts(correct, [String(b * h), String(b + h), String(area + 2)]);
    questions.push(mc(mathId(), "math", GEO, "Area and Volume", "easy",
      `A triangle has a base of ${b} units and a height of ${h} units. What is its area?`,
      options, answer,
      `Area = (1/2) × base × height = (1/2)(${b})(${h}) = ${area}.`));
  }
}

function genRectArea(count) {
  for (let i = 0; i < count; i++) {
    const l = randint(2, 12);
    const w = randint(2, 12);
    const area = l * w;
    const correct = String(area);
    const { options, answer } = shuffleOpts(correct, [String(2 * (l + w)), String(area + l), String(l + w)]);
    questions.push(mc(mathId(), "math", GEO, "Area and Volume", "easy",
      `A rectangle has a length of ${l} units and a width of ${w} units. What is its area?`,
      options, answer,
      `Area = length × width = ${l} × ${w} = ${area}.`));
  }
}

function genCylinder(count) {
  for (let i = 0; i < count; i++) {
    const r = randint(2, 6);
    const h = randint(3, 10);
    const vol = r * r * h;
    const correct = `${vol}π`;
    const { options, answer } = shuffleOpts(correct, [`${2 * r * h}π`, `${r * h}π`, `${vol + r}π`]);
    questions.push(mc(mathId(), "math", GEO, "Area and Volume", "medium",
      `A cylinder has a radius of ${r} units and a height of ${h} units. What is its volume?`,
      options, answer,
      `Volume = πr^2h = π(${r}^2)(${h}) = ${vol}π.`));
  }
}

function genProbability(count) {
  for (let i = 0; i < count; i++) {
    const red = randint(2, 8);
    const blue = randint(2, 8);
    const total = red + blue;
    // simplify fraction
    function gcd(a, b) { while (b) { [a, b] = [b, a % b]; } return a || 1; }
    const g = gcd(red, total);
    const correct = `${red / g}/${total / g}`;
    const { options, answer } = shuffleOpts(correct, [`${blue / gcd(blue, total)}/${total / gcd(blue, total)}`, `${red}/${blue}`, `${red + 1}/${total}`]);
    questions.push(mc(mathId(), "math", PSDA, "Probability and Conditional Probability", "easy",
      `A bag contains ${red} red marbles and ${blue} blue marbles. If one marble is chosen at random, what is the probability that it is red?`,
      options, answer,
      `There are ${total} marbles. P(red) = ${red} / ${total} = ${correct}.`));
  }
}

function genSprLinear(count) {
  for (let i = 0; i < count; i++) {
    const a = randint(2, 9);
    const x = randint(1, 12);
    const b = randint(1, 9);
    const c = a * x + b;
    questions.push(sp(mathId(), "math", ALG, "Linear Equations in One Variable", "medium",
      `If ${a}x + ${b} = ${c}, what is the value of x?`,
      x,
      `Subtract ${b}: ${a}x = ${c - b}. Divide by ${a}: x = ${x}.`));
  }
}

// ---------- R&W generators ----------

const CONTEXT_WORDS = [
  { word: "meticulous", synonym: "careful", distractors: ["hasty", "careless", "vague"] },
  { word: "tepid", synonym: "lukewarm", distractors: ["boiling", "freezing", "enthusiastic"] },
  { word: "cursory", synonym: "hasty", distractors: ["thorough", "detailed", "careful"] },
  { word: "understated", synonym: "restrained", distractors: ["exaggerated", "loud", "showy"] },
  { word: "haphazard", synonym: "disorganized", distractors: ["methodical", "orderly", "careful"] },
  { word: "lucid", synonym: "clear", distractors: ["confusing", "vague", "obscure"] },
  { word: "ambiguous", synonym: "unclear", distractors: ["precise", "definite", "obvious"] },
  { word: "prolific", synonym: "productive", distractors: ["lazy", "idle", "inactive"] },
  { word: "resilient", synonym: "tough", distractors: ["fragile", "weak", "brittle"] },
  { word: "concise", synonym: "brief", distractors: ["wordy", "long", "rambling"] },
];

function genWordsInContext(count) {
  for (let i = 0; i < count; i++) {
    const w = pick(CONTEXT_WORDS);
    const opts = [w.synonym, ...w.distractors];
    const answer = 0;
    questions.push(mc(rwId(), "rw", CS, "Words in Context", pick(["easy", "medium", "hard"]),
      `The report was remarkably ______: it summarized three years of research in just two pages.`,
      opts, answer,
      `\"${w.synonym}\" fits because the report is brief and to the point. The other choices do not match.`));
    // adjust prompt to use the word meaningfully
    questions[questions.length - 1].prompt = `The committee's review was notably ______, covering every detail without wasting a word.`;
  }
}

// Transition templates
const TRANSITIONS = [
  { blank: "The first prototype was too heavy to fly. ______ the team redesigned the frame using a lighter alloy.", correct: "Therefore,", opts: ["Therefore,", "However,", "Meanwhile,", "Similarly,"] },
  { blank: "The city planted thousands of trees along its hottest streets. ______ summer surface temperatures on those blocks dropped by several degrees.", correct: "As a result,", opts: ["As a result,", "By contrast,", "For example,", "Nevertheless,"] },
  { blank: "Some economists argue that automation destroys jobs. ______ contend that it creates new ones that require different skills.", correct: "Others", opts: ["Others", "Instead", "Thus", "For instance"] },
  { blank: "The recipe looks simple. ______ the timing is delicate, and a single extra minute can turn the custard grainy.", correct: "Still,", opts: ["Still,", "Likewise,", "In short,", "Indeed,"] },
];

function genTransitions(count) {
  for (let i = 0; i < count; i++) {
    const t = pick(TRANSITIONS);
    const answer = t.opts.indexOf(t.correct);
    questions.push(mc(rwId(), "rw", EI, "Transitions", pick(["easy", "medium"]),
      t.blank,
      [...t.opts],
      answer,
      `The transition that best fits the logical relationship is \"${t.correct}\".`));
  }
}

// Boundaries templates
const BOUNDARIES = [
  { prompt: "The museum's new wing ______ opens to the public on Friday, will feature works by local artists.", opts: ["which", "who", "whose", "it"], answer: 0, expl: "\"Which\" introduces the nonessential clause describing the wing." },
  { prompt: "The passengers had nearly given up hope, ______ the ferry finally departed at dawn.", opts: ["yet", "so", "for", "or"], answer: 0, expl: "The two ideas contrast; \"yet\" shows that contrast." },
  { prompt: "The chef recommends three ingredients for the sauce: fresh basil, toasted pine nuts ______ aged Parmesan.", opts: [", and", "and", ",", ";"], answer: 0, expl: "A comma plus \"and\" separates the final two items in a list of three." },
];

function genBoundaries(count) {
  for (let i = 0; i < count; i++) {
    const b = pick(BOUNDARIES);
    questions.push(mc(rwId(), "rw", SEC, "Boundaries", pick(["easy", "medium"]),
      b.prompt, [...b.opts], b.answer, b.expl));
  }
}

// Form/structure/sense
const FSS = [
  { prompt: "By the time the researchers arrived, the tide ______ already covered the lower path.", opts: ["had", "have", "has", "having"], answer: 0, expl: "The action was completed before a past moment, so the past perfect \"had covered\" is required." },
  { prompt: "The novel's structure is unusual: each chapter ______ told from a different character's perspective, and none of the narrators knows the full story.", opts: ["is", "are", "were", "have been"], answer: 0, expl: "The subject \"each chapter\" is singular; present tense matches \"knows\"." },
];

function genFSS(count) {
  for (let i = 0; i < count; i++) {
    const f = pick(FSS);
    questions.push(mc(rwId(), "rw", SEC, "Form, Structure, and Sense", pick(["easy", "medium"]),
      f.prompt, [...f.opts], f.answer, f.expl));
  }
}

// Rhetorical synthesis
const SYNTH = [
  {
    prompt: "While researching the painter Clara Peeters, a student takes these notes: (1) Peeters was active in Antwerp in the early 1600s. (2) She often painted her own reflection in the shiny objects on her tables. (3) These reflections are easy to miss at first glance. The student wants to emphasize how Peeters included herself in her still lifes. Which choice best accomplishes this goal?",
    opts: [
      "Clara Peeters, active in Antwerp in the early 1600s, often included her own reflection in shiny objects on her tables—reflections that are easy to miss at first glance.",
      "Active in Antwerp in the early 1600s, Clara Peeters painted still lifes.",
      "At first glance, the shiny objects on Clara Peeters's tables look like ordinary details.",
      "Clara Peeters was not the only painter active in Antwerp in the early 1600s.",
    ],
    answer: 0,
    expl: "The correct choice combines the notes to show that Peeters included her own reflection in her still lifes.",
  },
];

function genSynth(count) {
  for (let i = 0; i < count; i++) {
    const s = pick(SYNTH);
    questions.push(mc(rwId(), "rw", EI, "Rhetorical Synthesis", "medium",
      s.prompt, [...s.opts], s.answer, s.expl));
  }
}

// ---------- Run generators to reach target ----------

const TARGET_TOTAL_NEW = 300;
// math heavy
genLinearSolve(60);
genLinearEval(40);
genSlope(30);
genSystem(30);
genQuadraticRoots(40);
genVertex(25);
genExponent(25);
genPercent(25);
genRatio(25);
genMean(25);
genPythagorean(30);
genCircle(25);
genTriangleArea(25);
genRectArea(25);
genCylinder(20);
genProbability(25);
genSprLinear(40);

// rw
genWordsInContext(20);
genTransitions(20);
genBoundaries(20);
genFSS(20);
genSynth(10);

// top up math if needed
while (questions.length < TARGET_TOTAL_NEW) {
  genLinearSolve(50);
  genQuadraticRoots(50);
  genPercent(50);
  if (questions.length >= TARGET_TOTAL_NEW) break;
}

// Trim to target
const final = questions;

// Write file
const body = `// Auto-generated original questions. Not College Board content.\n\nexport const generatedQuestions = ${JSON.stringify(final, null, 2)};\n`;
fs.writeFileSync(OUT, body);
console.log("Generated", final.length, "questions (math", final.filter(q => q.section === "math").length, "rw", final.filter(q => q.section === "rw").length, ")");
console.log("math ids", nMath, "rw ids", nRw);
