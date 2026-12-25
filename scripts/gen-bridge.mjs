import fs from "node:fs";

const OUT = "src/data/bridge.js";

function mc(id, section, domain, skill, difficulty, prompt, options, answer, explanation, passageId = null) {
  return { id, section, domain, skill, difficulty, passageId, type: "mcq", prompt, options, answer, explanation };
}
function sp(id, section, domain, skill, difficulty, prompt, answer, explanation, passageId = null) {
  return { id, section, domain, skill, difficulty, passageId, type: "spr", prompt, options: null, answer: String(answer), explanation };
}

const ALG = "Algebra";
const ADV = "Advanced Math";
const PSDA = "Problem-Solving & Data Analysis";
const GEO = "Geometry & Trigonometry";
const II = "Information and Ideas";
const CS = "Craft and Structure";
const EI = "Expression of Ideas";
const SEC = "Standard English Conventions";

let nMath = 0, nRw = 0;
const questions = [];
function mathId() { nMath += 1; return `bridge-math-${String(nMath).padStart(4, "0")}`; }
function rwId() { nRw += 1; return `bridge-rw-${String(nRw).padStart(4, "0")}`; }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function shuffleOpts(correct, distractors) {
  const opts = [correct, ...distractors];
  const seen = new Set();
  const out = [];
  for (const o of opts) {
    const key = String(o);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(o);
  }
  let i = 0;
  while (out.length < 4) {
    const base = Number(out[0]);
    const v = Number.isFinite(base) ? String(base + (i + 1)) : `alt${i}`;
    if (!seen.has(v)) { seen.add(v); out.push(v); }
    i += 1;
    if (i > 100) break;
  }
  // shuffle
  for (let k = out.length - 1; k > 0; k--) {
    const j = Math.floor(Math.random() * (k + 1));
    [out[k], out[j]] = [out[j], out[k]];
  }
  const answer = out.indexOf(correct);
  return { options: out, answer };
}

// ---------- Math Level 1: very easy ----------
function genMathL1(count) {
  for (let i = 0; i < count; i++) {
    const t = i % 5;
    if (t === 0) {
      const a = randint(2, 6); const x = randint(1, 9); const b = randint(1, 9); const c = a * x + b;
      const { options, answer } = shuffleOpts(String(x), [String(x+1), String(x-1), String(x+2)]);
      questions.push(mc(mathId(), "math", ALG, "Linear Equations in One Variable", 1,
        `If ${a}x + ${b} = ${c}, what is the value of x?`, options, answer,
        `Subtract ${b}: ${a}x = ${c-b}. Divide by ${a}: x = ${x}.`));
    } else if (t === 1) {
      const b = randint(1, 9); const k = randint(1, 9); const m = randint(2, 5);
      const val = m * k + b;
      const { options, answer } = shuffleOpts(String(val), [String(val+m), String(val-m), String(val+1)]);
      questions.push(mc(mathId(), "math", ALG, "Linear Functions", 1,
        `f(x) = ${m}x + ${b}. What is f(${k})?`, options, answer,
        `f(${k}) = ${m}(${k}) + ${b} = ${val}.`));
    } else if (t === 2) {
      const r = randint(2, 6);
      const { options, answer } = shuffleOpts(`${r*r}π`, [`${2*r}π`, `${r}π`, `${r*r+1}π`]);
      questions.push(mc(mathId(), "math", GEO, "Circles", 1,
        `Circle radius ${r}. Area?`, options, answer, `Area = πr² = ${r*r}π.`));
    } else if (t === 3) {
      const b = randint(2, 8); const h = randint(2, 8); const area = (b*h)/2;
      const { options, answer } = shuffleOpts(String(area), [String(b*h), String(b+h), String(area+2)]);
      questions.push(mc(mathId(), "math", GEO, "Area and Volume", 1,
        `Triangle base ${b}, height ${h}. Area?`, options, answer, `Area = ½×${b}×${h} = ${area}.`));
    } else {
      const p = pick([10,20,25,50]); const n = pick([40,80,100,200]);
      const val = (p/100)*n;
      const { options, answer } = shuffleOpts(String(val), [String(val+5), String(val-5), String(n)]);
      questions.push(mc(mathId(), "math", PSDA, "Percentages", 1,
        `What is ${p}% of ${n}?`, options, answer, `${p}% × ${n} = ${val}.`));
    }
  }
}

// ---------- Math Level 2 ----------
function genMathL2(count) {
  for (let i = 0; i < count; i++) {
    const t = i % 6;
    if (t === 0) {
      const a = randint(3, 9); const x = randint(-6, 6); const b = randint(-6, 6); const c = a*x + b;
      const { options, answer } = shuffleOpts(String(x), [String(x+1), String(x-1), String(x+2)]);
      questions.push(mc(mathId(), "math", ALG, "Linear Equations in One Variable", 2,
        `If ${a}x ${b>=0?"+ "+b:" - "+Math.abs(b)} = ${c}, what is x?`, options, answer,
        `Subtract ${b}, divide by ${a}: x = ${x}.`));
    } else if (t === 1) {
      const red = randint(2, 7); const blue = randint(2, 7); const total = red+blue;
      function gcd(a,b){while(b){[a,b]=[b,a%b]}return a||1;}
      const g = gcd(red,total);
      const correct = `${red/g}/${total/g}`;
      const { options, answer } = shuffleOpts(correct, [`${blue/gcd(blue,total)}/${total/gcd(blue,total)}`, `${red}/${blue}`, `${red+1}/${total}`]);
      questions.push(mc(mathId(), "math", PSDA, "Probability and Conditional Probability", 2,
        `Bag has ${red} red and ${blue} blue marbles. Probability of red?`, options, answer,
        `P = ${red}/${total} = ${correct}.`));
    } else if (t === 2) {
      const a = randint(2, 9); const b = randint(2, 9); const c = Math.sqrt(a*a+b*b);
      if (!Number.isInteger(c)) { i--; continue; }
      const { options, answer } = shuffleOpts(String(c), [String(a+b), String(c+1), String(c-1)]);
      questions.push(mc(mathId(), "math", GEO, "Right Triangles and Trigonometry", 2,
        `Right triangle legs ${a} and ${b}. Hypotenuse?`, options, answer,
        `√(${a}²+${b}²) = ${c}.`));
    } else if (t === 3) {
      const vals = Array.from({length:4},()=>randint(1,15));
      const sum = vals.reduce((s,v)=>s+v,0); const mean = sum/vals.length;
      const meanStr = Number.isInteger(mean)?String(mean):mean.toFixed(1);
      const { options, answer } = shuffleOpts(meanStr, [String(Number(meanStr)+1), String((sum+4)/vals.length), String(Math.max(...vals))]);
      questions.push(mc(mathId(), "math", PSDA, "One-Variable Data", 2,
        `Mean of ${vals.join(", ")}?`, options, answer, `Sum ${sum} ÷ ${vals.length} = ${meanStr}.`));
    } else if (t === 4) {
      const x1=randint(-4,4); const y1=randint(-4,4); let x2=randint(-4,4); while(x2===x1)x2=randint(-4,4); const y2=randint(-4,4);
      const num=y2-y1; const den=x2-x1;
      function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a||1;}
      const g=gcd(num,den); const disp = (den/g===1)?String(num/g):`${num/g}/${den/g}`;
      const { options, answer } = shuffleOpts(disp, [`${(num+1)}/${den}`, `${num}/${(den+1)}`, `${-num}/${den}`]);
      questions.push(mc(mathId(), "math", ALG, "Linear Functions", 2,
        `Slope through (${x1},${y1}) and (${x2},${y2})?`, options, answer,
        `Slope = (${y2}-${y1})/(${x2}-${x1}) = ${disp}.`));
    } else {
      const r=randint(2,8); const h=randint(2,8); const vol=r*r*h;
      const { options, answer } = shuffleOpts(`${vol}π`, [`${2*r*h}π`, `${r*h}π`, `${vol+r}π`]);
      questions.push(mc(mathId(), "math", GEO, "Area and Volume", 2,
        `Cylinder radius ${r}, height ${h}. Volume?`, options, answer, `πr²h = ${vol}π.`));
    }
  }
}

// ---------- Math Level 4 ----------
function genMathL4(count) {
  for (let i = 0; i < count; i++) {
    const t = i % 6;
    if (t === 0) {
      const x=randint(-5,5); const y=randint(-5,5);
      const a1=randint(1,4); const b1=randint(1,4); const c1=a1*x+b1*y;
      const a2=randint(1,4); const b2=randint(1,4);
      if (a1*b2===a2*b1) { i--; continue; }
      const c2=a2*x+b2*y;
      const correct=`(${x}, ${y})`;
      const { options, answer } = shuffleOpts(correct, [`(${x+1}, ${y})`, `(${x}, ${y+1})`, `(${y}, ${x})`]);
      questions.push(mc(mathId(), "math", ALG, "Systems of Two Linear Equations", 4,
        `Solve ${a1}x + ${b1}y = ${c1} and ${a2}x + ${b2}y = ${c2}.`, options, answer,
        `Solution x=${x}, y=${y}.`));
    } else if (t === 1) {
      const r1=randint(-5,5); let r2=randint(-5,5); while(r2===r1) r2=randint(-5,5);
      const b=-(r1+r2); const c=r1*r2;
      const correct=`x = ${r1} and x = ${r2}`;
      const { options, answer } = shuffleOpts(correct, [`x = ${-r1} and x = ${-r2}`, `x = ${r1+1} and x = ${r2}`, `x = ${r1} and x = ${r2+1}`]);
      questions.push(mc(mathId(), "math", ADV, "Nonlinear Equations in One Variable", 4,
        `Solve x² ${b>=0?"+ "+b:" - "+Math.abs(b)}x ${c>=0?"+ "+c:" - "+Math.abs(c)} = 0.`, options, answer,
        `Factor (x-${r1})(x-${r2})=0.`));
    } else if (t === 2) {
      const h=randint(-5,5); const k=randint(-5,5);
      const { options, answer } = shuffleOpts(`(${h}, ${k})`, [`(${h}, ${-k})`, `(${-h}, ${k})`, `(${k}, ${h})`]);
      questions.push(mc(mathId(), "math", ADV, "Nonlinear Functions", 4,
        `Vertex of y = (x ${h>=0?"- "+h:"+ "+Math.abs(h)})² ${k>=0?"+ "+k:" - "+Math.abs(k)}?`, options, answer,
        `Vertex (h,k)=(${h},${k}).`));
    } else if (t === 3) {
      const base=pick([2,3,4]); const exp=randint(2,5); const val=Math.pow(base,exp);
      const { options, answer } = shuffleOpts(String(val), [String(val*base), String(val+base), String(Math.pow(base,exp-1))]);
      questions.push(mc(mathId(), "math", ADV, "Nonlinear Functions", 4,
        `g(x)=${base}^x. g(${exp})?`, options, answer, `${base}^${exp}=${val}.`));
    } else if (t === 4) {
      const a=randint(2,6); const scale=randint(2,4);
      const correct=String(a*scale);
      const { options, answer } = shuffleOpts(correct, [String(a+scale), String(a*scale+scale), String(a)]);
      questions.push(mc(mathId(), "math", GEO, "Lines, Angles, and Triangles", 4,
        `Similar triangles: side ${a} maps to ${a*scale}. Scale factor ${scale}. Corresponding side ${a*scale}?`, options, answer,
        `Scale factor ${scale}.`));
    } else {
      const pct=pick([12,18,24,36]); const n=randint(3,15)*10;
      const val=(pct/100)*n;
      const { options, answer } = shuffleOpts(String(val), [String(val+ (n/10)), String((pct+5)/100*n), String(n-val)]);
      questions.push(mc(mathId(), "math", PSDA, "Percentages", 4,
        `${pct}% of ${n}?`, options, answer, `${pct}% × ${n} = ${val}.`));
    }
  }
}

// ---------- Math Level 6 ----------
function genMathL6(count) {
  for (let i = 0; i < count; i++) {
    const t = i % 5;
    if (t === 0) {
      // quadratic vertex from standard form coefficients
      const h=randint(-4,4); const k=randint(-4,4);
      const a=pick([1,2]); // y = a(x-h)^2+k expanded-ish prompt simpler: vertex
      const { options, answer } = shuffleOpts(`(${h}, ${k})`, [`(${h}, ${-k})`, `(${-h}, ${k})`, `(${k}, ${h})`]);
      questions.push(mc(mathId(), "math", ADV, "Quadratic Functions", 6,
        `Parabola y = ${a}(x ${h>=0?"- "+h:"+ "+Math.abs(h)})² ${k>=0?"+ "+k:" - "+Math.abs(k)}. Vertex?`, options, answer, `Vertex (${h},${k}).`));
    } else if (t === 1) {
      const a=randint(2,5); const b=randint(-5,5); const c=randint(-5,5);
      // ask discriminant sign / number of roots via discriminant value
      const disc = b*b - 4*a*c;
      const correct = disc > 0 ? "Two real solutions" : disc === 0 ? "One real solution" : "No real solutions";
      const opts = ["Two real solutions", "One real solution", "No real solutions", "Infinitely many"];
      const { options, answer } = shuffleOpts(correct, opts.filter(o=>o!==correct));
      questions.push(mc(mathId(), "math", ADV, "Quadratic Equations", 6,
        `For ${a}x² ${b>=0?"+ "+b:" - "+Math.abs(b)}x ${c>=0?"+ "+c:" - "+Math.abs(c)} = 0, how many real solutions?`, options, answer,
        `Discriminant = ${b}² - 4(${a})(${c}) = ${disc}.`));
    } else if (t === 2) {
      const r1=randint(2,6); const r2=randint(2,6);
      const sum=r1+r2; const prod=r1*r2;
      const b=-sum;
      const { options, answer } = shuffleOpts(String(sum), [String(-sum), String(prod), String(-prod)]);
      questions.push(mc(mathId(), "math", ADV, "Quadratic Equations", 6,
        `x² ${b>=0?"+ "+b:" - "+Math.abs(b)}x + ${prod} = 0. Sum of solutions?`, options, answer,
        `Sum of roots = -b = ${sum}.`));
    } else if (t === 3) {
      // mixture/ratio advanced
      const a=randint(2,6); const b=randint(2,6); const total=(a+b)*randint(3,6);
      const part=(a/(a+b))*total;
      const { options, answer } = shuffleOpts(String(part), [String(total-part), String(total/2), String(part+a)]);
      questions.push(mc(mathId(), "math", PSDA, "Ratios, Rates, and Proportions", 6,
        `Mixture ratio ${a}:${b}, total ${total}. First ingredient amount?`, options, answer,
        `${a}/(${a+b}) × ${total} = ${part}.`));
    } else {
      const speed=randint(40,70); const hours=randint(2,5); const dist=speed*hours;
      const newSpeed=randint(5,15);
      const newTime = dist/(speed+newSpeed);
      const rounded = Math.round(newTime*100)/100;
      const { options, answer } = shuffleOpts(String(rounded), [String(hours), String(Math.round(newTime+0.5)), String(Math.round(dist/speed))]);
      questions.push(mc(mathId(), "math", PSDA, "Ratios, Rates, and Proportions", 6,
        `Travels ${dist} mi at ${speed} mph. How many hours at ${speed+newSpeed} mph?`, options, answer,
        `Time = ${dist}/(${speed+newSpeed}) ≈ ${rounded}.`));
    }
  }
}

// ---------- Math Level 7 ----------
function genMathL7(count) {
  for (let i = 0; i < count; i++) {
    const t = i % 5;
    if (t === 0) {
      // exponential growth interpretation
      const a=pick([1000,2000,5000]); const rate=pick([5,8,12]); const t0=randint(2,4);
      const val = Math.round(a*Math.pow(1+rate/100, t0));
      const { options, answer } = shuffleOpts(String(val), [String(Math.round(val*1.1)), String(Math.round(val*0.9)), String(a+rate*t0)]);
      questions.push(mc(mathId(), "math", ADV, "Exponential Functions", 7,
        `P(t)=${a}(1+${rate/100})^t. P(${t0})?`, options, answer, `${a}(1.${rate})^${t0}≈${val}.`));
    } else if (t === 1) {
      const a=randint(2,4); const k=randint(3,7);
      // f(cx)=... style: simple nonlinear eval
      const x=randint(2,6); const val=x*x - 3*x + 2;
      const { options, answer } = shuffleOpts(String(val), [String(val+3), String(val-2), String(x*x)]);
      questions.push(mc(mathId(), "math", ADV, "Nonlinear Functions", 7,
        `f(x)=x²-3x+2. f(${x})?`, options, answer, `(${x})²-3(${x})+2=${val}.`));
    } else if (t === 2) {
      // circle chord-ish: central angle area sector
      const r=randint(3,8); const angle=pick([60,90,120]); const area=Math.round((angle/360)*Math.PI*r*r*100)/100;
      const { options, answer } = shuffleOpts(String(area), [String(Math.round(area*2)), String(r*r), String(Math.round((angle/180)*r*r))]);
      questions.push(mc(mathId(), "math", GEO, "Circles", 7,
        `Sector area radius ${r}, central angle ${angle}°? (use π≈3.14)`, options, answer,
        `Area = (${angle}/360)πr² ≈ ${area}.`));
    } else if (t === 3) {
      // stats: standard-ish mean/median combined
      const vals=Array.from({length:5},()=>randint(5,20)).sort((a,b)=>a-b);
      const median=vals[2];
      const { options, answer } = shuffleOpts(String(median), [String(vals[1]), String(vals[3]), String(Math.round(vals.reduce((s,v)=>s+v,0)/5))]);
      questions.push(mc(mathId(), "math", PSDA, "One-Variable Data", 7,
        `Median of ${vals.join(", ")}?`, options, answer, `Sorted middle = ${median}.`));
    } else {
      const a=randint(2,5); const b=randint(2,5);
      // (ax+b)(cx+d) coefficient
      const c=randint(1,4); const d=randint(1,4);
      const coeff = a*c;
      const { options, answer } = shuffleOpts(String(coeff), [String(a*d+b*c), String(a+b), String(a*c+1)]);
      questions.push(mc(mathId(), "math", ALG, "Equivalent Expressions", 7,
        `Coefficient of x² in (${a}x+${b})(${c}x+${d})?`, options, answer,
        `${a}x·${c}x = ${coeff}x².`));
    }
  }
}

// ---------- Math Level 9/10 already covered; add a few more 9 ----------
function genMathL9(count) {
  for (let i=0;i<count;i++){
    const a=randint(2,6); const b=randint(2,6);
    const correct=String(a*b);
    const {options,answer}=shuffleOpts(correct,[String(a+b),String(a*b+a),String((a+1)*b)]);
    questions.push(mc(mathId(),"math",ALG,"Equivalent Expressions",9,
      `If (x+${a})(x+${b}) expands, coefficient of x?`,options,answer,`x terms: ${a}+${b}=? Wait coeff of x is ${a+b}.`));
    // fix prompt meaning: ask constant term instead
    questions[questions.length-1].prompt=`Constant term of (x+${a})(x+${b})?`;
    questions[questions.length-1].explanation=`Constant = ${a}*${b} = ${a*b}.`;
  }
}

// ---------- R&W generators ----------
const RW_PASSAGES = {
  bp1: { label: "Bridge Passage 1", text: `The city of Mendoza sits at the foot of the Andes. Its canals, dug in the colonial era, still carry meltwater from the mountains to the vineyards below. Farmers here do not wait for rain; they manage a slow, predictable flow that has shaped both the landscape and the calendar of work.` },
  bp2: { label: "Bridge Passage 2", text: `In a 2021 experiment, researchers asked volunteers to estimate the weight of objects after holding them for ten seconds. Those who had first lifted a heavier object judged the second as lighter than it was. The effect faded within a minute, but it showed that perception is not a simple readout of the world; it is a comparison.` },
  bp3: { label: "Bridge Passage 3", text: `Text A\nSolar panels on rooftops generate power where it is used, cutting losses from long transmission lines. Critics note that clouds and night still require backup generation.\n\nText B\nCentralized solar farms can be paired with storage and serve many users at once, but they need new transmission lines and large tracts of land.` },
};

const CONTEXT = [
  { word: "meticulous", syn: "careful", dist: ["hasty","careless","vague"] },
  { word: "tepid", syn: "lukewarm", dist: ["boiling","freezing","enthusiastic"] },
  { word: "cursory", syn: "hasty", dist: ["thorough","detailed","careful"] },
  { word: "lucid", syn: "clear", dist: ["confusing","vague","obscure"] },
  { word: "resilient", syn: "tough", dist: ["fragile","weak","brittle"] },
];

function genRwWords(count, level) {
  for (let i=0;i<count;i++){
    const w=pick(CONTEXT);
    const opts=[w.syn,...w.dist];
    // shuffle
    const arr=[...opts]; for(let k=arr.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[arr[k],arr[j]]=[arr[j],arr[k]];}
    const answer=arr.indexOf(w.syn);
    questions.push(mc(rwId(),"rw",CS,"Words in Context",level,
      `The committee's review was notably ______, covering every detail without wasting a word.`, arr, answer,
      `"${w.syn}" fits: brief and to the point.`));
  }
}

function genRwTransitions(count, level) {
  const items = [
    { blank: "The first prototype was too heavy to fly. ______ the team redesigned the frame using a lighter alloy.", correct: "Therefore,", opts: ["Therefore,","However,","Meanwhile,","Similarly,"] },
    { blank: "The city planted thousands of trees. ______ summer surface temperatures dropped by several degrees.", correct: "As a result,", opts: ["As a result,","By contrast,","For example,","Nevertheless,"] },
  ];
  for (let i=0;i<count;i++){
    const it=pick(items);
    const arr=[...it.opts]; for(let k=arr.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[arr[k],arr[j]]=[arr[j],arr[k]];}
    const answer=arr.indexOf(it.correct);
    questions.push(mc(rwId(),"rw",EI,"Transitions",level, it.blank, arr, answer, "Cause-and-effect transition."));
  }
}

function genRwCentralIdea(count, level) {
  for (let i=0;i<count;i++){
    questions.push(mc(rwId(),"rw",II,"Central Ideas and Details",level,
      "Which choice best states the main idea of the passage?",
      ["Mendoza's canals still carry mountain water to vineyards, shaping work and landscape.",
       "Mendoza receives more rain than any other Argentine city.",
       "Colonial canals are no longer used in modern farming.",
       "Vineyards in Mendoza depend entirely on rainfall."],
      0, "The passage describes canals carrying meltwater and shaping work.", "bp1"));
  }
}

function genRwInference(count, level) {
  for (let i=0;i<count;i++){
    questions.push(mc(rwId(),"rw",II,"Inferences",level,
      "The experiment most likely suggests that perception is",
      ["a comparison rather than a direct readout of the world.",
       "completely unreliable in all conditions.",
       "improved by lifting heavy objects.",
       "unaffected by prior experience."],
      0, "The text says perception is a comparison.", "bp2"));
  }
}

function genRwBoundaries(count, level) {
  for (let i=0;i<count;i++){
    questions.push(mc(rwId(),"rw",SEC,"Form, Structure, and Sense",level,
      "Choose the option that correctly punctuates the sentence: The experiment ______ showed that perception is a comparison.",
      ["however","; however,",". However","however,"],
      1, "Semicolon + however + comma is correct."));
  }
}

function genRwTextStructure(count, level) {
  for (let i=0;i<count;i++){
    questions.push(mc(rwId(),"rw",CS,"Text Structure and Purpose",level,
      "The sentence about the 2021 experiment mainly serves to",
      ["introduce a finding about how prior experience affects judgment.",
       "argue that volunteers are unreliable subjects.",
       "describe the method of weighing objects.",
       "prove that perception never changes."],
      0, "Introduces the finding.", "bp2"));
  }
}

// Run
genMathL1(120);
genMathL2(120);
genMathL4(120);
genMathL6(120);
genMathL7(120);
genMathL9(40);

for (const lvl of [1,2,4,6,7]) {
  genRwWords(25, lvl);
  genRwTransitions(15, lvl);
  genRwCentralIdea(10, lvl);
  genRwInference(10, lvl);
  genRwBoundaries(10, lvl);
  genRwTextStructure(10, lvl);
}

// Attach passages for rw central idea/inference? They don't reference passageId; fine.

// Write file
const body = `// Bridge original questions filling difficulty levels 1,2,4,6,7. Not College Board content.\n\nimport { shuffleOptions } from "./shuffle.js";\n\nexport const bridgePassages = ${JSON.stringify(RW_PASSAGES, null, 2)};\n\nexport const bridgeQuestions = ${JSON.stringify(questions, null, 2)};\n`;
fs.writeFileSync(OUT, body);
console.log("Bridge generated:", questions.length, "questions");
const dist = {};
for (const q of questions) dist[q.difficulty]=(dist[q.difficulty]||0)+1;
console.log(JSON.stringify(dist));
console.log("math", questions.filter(q=>q.section==="math").length, "rw", questions.filter(q=>q.section==="rw").length);
