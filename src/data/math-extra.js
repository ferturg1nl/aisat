// Extra original Math questions. Generated in families so every answer is
// computed, then shuffled with the same deterministic helper as the core bank.
import { shuffleOptions } from "./shuffle.js";

const ALG = "Algebra";
const ADV = "Advanced Math";
const PSDA = "Problem-Solving & Data Analysis";
const GEO = "Geometry & Trigonometry";

const raw = [];

function add(domain, skill, difficulty, prompt, options, answer, explanation) {
  raw.push({
    id: `math-x${String(raw.length + 1).padStart(3, "0")}`,
    section: "math",
    domain,
    skill,
    difficulty,
    passageId: null,
    type: "mcq",
    prompt,
    options,
    answer,
    explanation,
  });
}

const signed = (value) => (value >= 0 ? `+ ${value}` : `- ${Math.abs(value)}`);

// Algebra — one-variable linear equations (12)
{
  const aList = [2, 3, 4, 5, 6, 7, 8, 9, 2, 5, 3, 4];
  const xList = [-6, -4, -3, -2, -1, 2, 3, 4, 5, 6, 7, 8];
  const bList = [-9, -6, -4, -2, 3, 5, 7, 9, 4, -7, 6, -5];
  aList.forEach((a, i) => {
    const x = xList[i];
    const b = bList[i];
    const c = a * x + b;
    add(ALG, "Linear Equations in One Variable", i % 3 === 0 ? 3 : 5,
      `If ${a}x ${signed(b)} = ${c}, what is the value of x?`,
      [String(x), String(x + 1), String(x - 1), String(x + 2)], 0,
      `Subtract ${b} from both sides to get ${a}x = ${c - b}. Divide by ${a}: x = ${x}.`);
  });
}

// Algebra — evaluating linear functions (10)
{
  const mList = [2, 3, 4, 5, -2, -3, 6, 7, -4, 5];
  const bList = [-7, -5, 3, -8, 9, 4, -2, 1, 6, -9];
  const kList = [3, 4, -2, 5, -3, 6, 2, -4, 7, -1];
  mList.forEach((m, i) => {
    const b = bList[i];
    const k = kList[i];
    const value = m * k + b;
    add(ALG, "Linear Functions", 3,
      `The function f is defined by f(x) = ${m}x ${signed(b)}. What is the value of f(${k})?`,
      [String(value), String(value + m), String(value - m), String(value + 2 * m)], 0,
      `Substitute x = ${k}: f(${k}) = ${m}(${k}) ${signed(b)} = ${value}.`);
  });
}

// Algebra — systems of two linear equations (8)
{
  const solutions = [[2, 3], [1, 4], [3, 2], [-1, 5], [4, -1], [2, 5], [-2, 3], [5, 1]];
  solutions.forEach(([x, y], i) => {
    const e = 2 * x + y;
    const f = x - y;
    add(ALG, "Systems of Two Linear Equations", i % 2 === 0 ? 5 : 8,
      `What is the solution (x, y) to the system of equations 2x + y = ${e} and x - y = ${f}?`,
      [`(${x}, ${y})`, `(${y}, ${x})`, `(${x + 1}, ${y + 1})`, `(${x - 1}, ${y - 1})`], 0,
      `Add the two equations: 3x = ${e + f}, so x = ${x}. Then y = x - (${f}) = ${y}.`);
  });
}

// Algebra — linear inequalities (6)
{
  const aList = [2, 3, 4, 5, 6, 2];
  const kList = [-2, 1, 3, 0, -4, 2];
  const bList = [3, -5, 2, 7, -4, 9];
  aList.forEach((a, i) => {
    const k = kList[i];
    const c = a * k + bList[i];
    add(ALG, "Linear Inequalities in One Variable", 5,
      `Which inequality is equivalent to ${a}x ${signed(bList[i])} > ${c}?`,
      [`x > ${k}`, `x < ${k}`, `x ≥ ${k}`, `x ≤ ${k}`], 0,
      `Subtract ${bList[i]}: ${a}x > ${c - bList[i]}. Divide by ${a} (positive, so the sign stays): x > ${k}.`);
  });
}

// Advanced Math — sum of quadratic solutions (10)
{
  const pairs = [[2, 5], [-3, 4], [1, -6], [-2, -5], [3, 7], [1, 4], [-1, 8], [5, -3], [2, -9], [6, 1]];
  pairs.forEach(([r1, r2], i) => {
    const sum = r1 + r2;
    const product = r1 * r2;
    const b = -sum;
    add(ADV, "Quadratic Equations", i % 2 === 0 ? 5 : 8,
      `The equation x^2 ${signed(b)}x ${signed(product)} = 0 has two solutions. What is the sum of the solutions?`,
      [String(sum), String(-sum), String(product), String(-product)], 0,
      `Factor or use the sum-of-roots rule. The solutions are ${r1} and ${r2}, and their sum is ${sum}. For x^2 + bx + c = 0, the sum is -b.`);
  });
}

// Advanced Math — vertex of a parabola (6)
{
  const vertices = [[3, -4], [-2, 5], [4, 1], [-5, -6], [2, 7], [6, -3]];
  vertices.forEach(([h, k], i) => {
    add(ADV, "Quadratic Functions", i < 3 ? 5 : 8,
      `The function f is defined by f(x) = (x - ${h})^2 ${signed(k)}. What are the coordinates of the vertex of the graph of y = f(x) in the xy-plane?`,
      [`(${h}, ${k})`, `(${h}, ${-k})`, `(${-h}, ${k})`, `(${k}, ${h})`], 0,
      `A parabola in vertex form y = (x - h)^2 + k has vertex (h, k). Here h = ${h} and k = ${k}, so the vertex is (${h}, ${k}).`);
  });
}

// Advanced Math — evaluating a quadratic function (6)
{
  const mList = [-3, 2, -5, 4, 1, -2];
  const cList = [4, -6, 1, -3, 8, 5];
  const kList = [2, -1, 3, -2, 4, 5];
  mList.forEach((m, i) => {
    const c = cList[i];
    const k = kList[i];
    const value = k * k + m * k + c;
    add(ADV, "Quadratic Functions", 5,
      `The function f is defined by f(x) = x^2 ${signed(m)}x ${signed(c)}. What is the value of f(${k})?`,
      [String(value), String(value + 1), String(value - 1), String(value + 2)], 0,
      `Substitute x = ${k}: f(${k}) = (${k})^2 ${signed(m)}(${k}) ${signed(c)} = ${value}.`);
  });
}

// Advanced Math — exponential functions (6)
{
  const data = [[3, 2, 3, 24], [5, 3, 2, 45], [2, 5, 2, 50], [4, 2, 4, 64], [6, 3, 3, 162], [7, 2, 3, 56]];
  data.forEach(([a, b, t, value]) => {
    add(ADV, "Exponential Functions", 5,
      `The function f is defined by f(t) = ${a}(${b})^t. What is the value of f(${t})?`,
      [String(value), String(a * value), String(value + b), String(value - b)], 0,
      `Substitute t = ${t}: f(${t}) = ${a}(${b})^${t} = ${value}.`);
  });
}

// Problem-Solving & Data Analysis — percent of a number (10)
{
  const data = [[15, 80], [20, 150], [25, 64], [12, 250], [35, 40], [8, 75], [45, 60], [30, 90], [18, 50], [65, 20]];
  data.forEach(([p, n], i) => {
    const value = (p / 100) * n;
    const distractors = [n - value, (p / 100) * n * 2, n / p].map((v) => Number(v.toFixed(1)));
    const options = [String(value)];
    for (const d of [...distractors, value + 5, value - 5, value + 10]) {
      const text = String(d);
      if (options.length < 4 && !options.includes(text)) options.push(text);
    }
    add(PSDA, "Percentages", i % 2 === 0 ? 3 : 5,
      `What is ${p}% of ${n}?`,
      options, 0,
      `${p}% = ${p / 100}. Multiply by ${n}: ${p / 100} × ${n} = ${value}.`);
  });
}

// Problem-Solving & Data Analysis — equivalent ratios (6)
{
  const data = [[2, 3, 4, 8, 12], [3, 5, 3, 9, 15], [4, 7, 2, 8, 14], [5, 3, 4, 20, 12], [2, 9, 5, 10, 45], [3, 4, 6, 18, 24]];
  data.forEach(([a, b, k, x, y], i) => {
    add(PSDA, "Ratios, Rates, and Proportions", i % 2 === 0 ? 3 : 5,
      `In a paint mixture, the ratio of red paint to white paint is ${a} to ${b}. If the mixture uses ${x} liters of red paint, how many liters of white paint does it use?`,
      [String(y), String(y + a), String(y - a), String(x + b)], 0,
      `Set up the proportion ${a}/${b} = ${x}/w. Since ${x} = ${k} × ${a}, the white amount is ${k} × ${b} = ${y} liters.`);
  });
}

// Problem-Solving & Data Analysis — mean and median (8)
{
  const sets = [
    { data: [4, 7, 9, 10, 15], ask: "mean", answer: 9 },
    { data: [3, 6, 8, 11, 12], ask: "mean", answer: 8 },
    { data: [5, 5, 8, 12, 20], ask: "mean", answer: 10 },
    { data: [2, 9, 10, 17, 22], ask: "mean", answer: 12 },
    { data: [12, 5, 9, 14, 7], ask: "median", answer: 9 },
    { data: [4, 11, 6, 8, 15, 10], ask: "median", answer: 9 },
    { data: [3, 3, 8, 11, 14, 19], ask: "median", answer: 9.5 },
    { data: [1, 4, 7, 7, 12, 20], ask: "median", answer: 7 },
  ];
  sets.forEach(({ data, ask, answer }, i) => {
    const sorted = [...data].sort((x, y) => x - y);
    const options = [String(answer), String(answer + 1), String(answer - 1), String(answer + 2)];
    add(PSDA, "Statistics", i < 4 ? 3 : 5,
      `What is the ${ask} of the data set ${data.join(", ")}?`,
      options, 0,
      ask === "mean"
        ? `Add the values: ${data.join(" + ")} = ${data.reduce((s, v) => s + v, 0)}. Divide by ${data.length}: the mean is ${answer}.`
        : `Order the values: ${sorted.join(", ")}. ${data.length % 2 === 0 ? `The median is the average of the two middle values: ${answer}.` : `The middle value is the median: ${answer}.`}`);
  });
}

// Problem-Solving & Data Analysis — probability (6)
{
  const data = [[3, 5], [4, 6], [2, 7], [5, 6], [6, 4], [3, 9]];
  data.forEach(([r, b], i) => {
    add(PSDA, "Probability", 5,
      `A bag contains ${r} red marbles and ${b} blue marbles, and no other marbles. If one marble is selected at random, what is the probability that it is red?`,
      [`${r}/${r + b}`, `${b}/${r + b}`, `${r}/${b}`, `${b}/${r}`], 0,
      `There are ${r} red marbles out of ${r + b} total marbles, so the probability is ${r}/${r + b}.`);
  });
}

// Problem-Solving & Data Analysis — unit rates (6)
{
  const data = [[45, 3], [55, 4], [60, 5], [65, 2], [72, 3], [80, 4]];
  data.forEach(([speed, hours], i) => {
    const d = speed * hours;
    add(PSDA, "Ratios, Rates, and Proportions", 3,
      `A bus travels ${d} miles in ${hours} hours at a constant speed. What is the speed of the bus, in miles per hour?`,
      [String(speed), String(speed + 5), String(speed - 5), String(speed * 2)], 0,
      `Speed = distance ÷ time = ${d} ÷ ${hours} = ${speed} miles per hour.`);
  });
}

// Geometry — third angle of a triangle (6)
{
  const data = [[50, 60, 70], [35, 65, 80], [72, 48, 60], [90, 37, 53], [105, 40, 35], [58, 64, 58]];
  data.forEach(([a, b, c], i) => {
    add(GEO, "Lines, Angles, and Triangles", 3,
      `In triangle ABC, angle A measures ${a}° and angle B measures ${b}°. What is the measure, in degrees, of angle C?`,
      [`${c}°`, `${c + 10}°`, `${180 - c}°`, `${c - 10}°`], 0,
      `The angles of a triangle sum to 180°. 180° - ${a}° - ${b}° = ${c}°.`);
  });
}

// Geometry — circle area and circumference (6)
{
  const radii = [3, 4, 5, 6, 7, 8];
  radii.forEach((r, i) => {
    if (i % 2 === 0) {
      add(GEO, "Circles", 3,
        `A circle has a radius of ${r} units. What is its area?`,
        [`${r * r}π square units`, `${2 * r}π square units`, `${r * r * 2}π square units`, `${r}π square units`], 0,
        `Area = πr^2 = π(${r})^2 = ${r * r}π square units.`);
    } else {
      add(GEO, "Circles", 3,
        `A circle has a radius of ${r} units. What is its circumference?`,
        [`${2 * r}π units`, `${r}π units`, `${3 * r}π units`, `${4 * r}π units`], 0,
        `Circumference = 2πr = 2π(${r}) = ${2 * r}π units.`);
    }
  });
}

// Geometry — rectangle area and perimeter (6)
{
  const data = [[6, 4, "area", 24], [9, 5, "perimeter", 28], [12, 3, "area", 36], [8, 7, "perimeter", 30], [10, 6, "area", 60], [11, 4, "perimeter", 30]];
  data.forEach(([l, w, ask, answer]) => {
    add(GEO, "Area and Volume", 3,
      `A rectangle has a length of ${l} centimeters and a width of ${w} centimeters. What is its ${ask}, in centimeters${ask === "area" ? " squared" : ""}?`,
      [String(answer), String(answer + 4), String(answer * 2), String(answer - 4)], 0,
      ask === "area"
        ? `Area = length × width = ${l} × ${w} = ${answer} square centimeters.`
        : `Perimeter = 2(length + width) = 2(${l} + ${w}) = ${answer} centimeters.`);
  });
}

// Geometry — volume (6)
{
  const boxes = [[3, 4, 5, 60], [2, 6, 7, 84]];
  boxes.forEach(([l, w, h, v], i) => {
    add(GEO, "Area and Volume", i === 0 ? 3 : 5,
      `A rectangular box has dimensions ${l}, ${w}, and ${h} units. What is its volume?`,
      [`${v} cubic units`, `${v + 12} cubic units`, `${l + w + h} cubic units`, `${v * 2} cubic units`], 0,
      `Volume = length × width × height = ${l} × ${w} × ${h} = ${v} cubic units.`);
  });
  const cylinders = [[2, 9, 36], [3, 7, 63], [5, 2, 50], [4, 6, 96]];
  cylinders.forEach(([r, h, v], i) => {
    add(GEO, "Area and Volume", i < 2 ? 5 : 8,
      `A cylinder has a radius of ${r} units and a height of ${h} units. What is its volume?`,
      [`${v}π cubic units`, `${v * 2}π cubic units`, `${r * h}π cubic units`, `${v + 6}π cubic units`], 0,
      `Volume = πr^2h = π(${r})^2(${h}) = ${v}π cubic units.`);
  });
}

// Geometry — Pythagorean theorem (6)
{
  const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15]];
  triples.forEach(([a, b, c], i) => {
    add(GEO, "Right Triangles and Trigonometry", i < 3 ? 3 : 5,
      `A right triangle has legs of length ${a} and ${b}. What is the length of its hypotenuse?`,
      [String(c), String(c + 1), String(c - 1), String(a + b)], 0,
      `Use the Pythagorean theorem: ${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c * c}. The hypotenuse is √${c * c} = ${c}.`);
  });
}

// Geometry — similar triangles (4)
{
  const data = [[3, 4, 2, 8], [3, 5, 3, 15], [3, 6, 4, 24], [3, 8, 5, 40]];
  data.forEach(([a, b, scale, ef], i) => {
    add(GEO, "Lines, Angles, and Triangles", 5,
      `Triangles ABC and DEF are similar, with angle A corresponding to angle D and angle B corresponding to angle E. If AB = ${a}, DE = ${a * scale}, and BC = ${b}, what is the length of EF?`,
      [String(ef), String(ef + a), String(ef - a), String(ef / scale)], 0,
      `The scale factor from ABC to DEF is DE ÷ AB = ${a * scale} ÷ ${a} = ${scale}. So EF = ${scale} × BC = ${scale} × ${b} = ${ef}.`);
  });
}


add(ALG, "Linear Equations in One Variable", 9,
  "Which equation has no solution?",
  ["3x + 5 = 3x + 5", "2x - 4 = 2(x - 2)", "4x + 7 = 4x + 9", "5x - 1 = 5x - 1"], 2,
  "An equation has no solution when the variable cancels but constants differ: 4x + 7 = 4x + 9 gives 7 = 9.");

add(ALG, "Systems of Two Linear Equations", 9,
  "In 3x + ky = 12 and kx + 12y = 24, for which k is there no solution?",
  ["-6", "0", "4", "6"], 0,
  "Parallel when 3/k = k/12, so k = +/-6. k = 6 makes same line; k = -6 distinct parallel lines.");

add(ALG, "Systems of Two Linear Equations", 9,
  "In ax + 6y = 15 and 4x + by = 10, infinitely many solutions. What is a + b?",
  ["6", "8", "10", "14"], 2,
  "Constants ratio 15/10 = 3/2. a/4 = 3/2 gives a = 6; 6/b = 3/2 gives b = 4. Sum = 10.");

add(ALG, "Linear Functions", 9,
  "Rental: 180 first day, 90 each extra day. Total cost c for d days?",
  ["c = 90d + 180", "c = 90d + 90", "c = 180d + 90", "c = 90(d + 1)"], 1,
  "180 covers day one; 90 applies to d-1 extra days: c = 180 + 90(d-1) = 90d + 90.");

add(ADV, "Nonlinear Equations in One Variable", 9,
  "Line y = 2x + k meets parabola y = x^2 - 4x + 7 at one point. k?",
  ["-2", "2", "3", "7"], 0,
  "x^2 - 6x + (7-k) = 0. Discriminant zero: 36 - 4(7-k)=0, k = -2.");

add(ADV, "Equivalent Expressions", 9,
  "(ax+3)(2x-b) = 8x^2 -14x -15 for all x. a+b?",
  ["1", "7", "9", "13"], 2,
  "2a=8 gives a=4; -3b=-15 gives b=5; check 6-4*5=-14. Sum=9.");

add(ADV, "Nonlinear Functions", 9,
  "P = 12000(1.21)^(t/2). Which is true?",
  ["21% each year", "10% each year", "21% every two years", "Doubles each year"], 1,
  "1.21 = 1.1^2, so 21% over two years means about 10% per year.");

add(ADV, "Nonlinear Equations in One Variable", 9,
  "Sum of all solutions to 3/(x-2) + x/(x+1) = 9/((x-2)(x+1))?",
  ["-3", "-1", "1", "2"], 0,
  "Multiply: 3(x+1)+x(x-2)=9 -> x^2+x-6=0, roots 2,-3. x=2 extraneous. Sum=-3.");

add(ADV, "Nonlinear Functions", 10,
  "f(cx)=x-10 (c>0). f(3)=36. Find c.",
  ["3/46", "46/3", "1/3", "3"], 0,
  "Need cx=3 so x=3/c. f(3)=3/c-10=36 -> 3/c=46 -> c=3/46.");

add(ADV, "Nonlinear Functions", 10,
  "f(x)=7x and f(x)=3g(x-2)+4x. g(6)?",
  ["8", "10", "12", "14"], 0,
  "f(8)=56 = 3g(6)+32, so g(6)=8.");

add(PSDA, "Percentages", 9,
  "a is 110% greater than b; b is 90% less than 47. a?",
  ["4.7", "9.87", "10.47", "42.3"], 1,
  "b = 47*0.10 = 4.7. a = 4.7*2.1 = 9.87.");

add(PSDA, "Percentages", 9,
  "40% students seniors. Trip: 30% seniors, 15% others went. Percent of goers who are seniors?",
  ["12%", "21%", "40%", "57%"], 3,
  "100 students: 40 seniors, 60 others. Went 12+9=21. Seniors 12/21=57%.");

add(GEO, "Circles", 9,
  "Circle radius 10, chord with central angle 120 deg. Square of chord length?",
  ["100", "200", "300", "400"], 2,
  "chord^2 = 2*100*(1-cos120)=200*1.5=300.");

add(GEO, "Lines, Angles, and Triangles", 9,
  "Similar triangles area ratio 49:25. Smaller perimeter 30. Larger perimeter?",
  ["42", "49", "50", "70"], 0,
  "Side ratio sqrt(49/25)=7/5. Larger perimeter = 30*7/5 = 42.");

add(PSDA, "Inference from Sample Statistics", 8,
  "Sample 400 voters, 52% support, MOE 5 pts. Best supported?",
  ["Support between 47% and 57%", "Exactly 52%", "Majority certain", "No population info"], 0,
  "95% CI 47%-57%. Includes below 50%, so majority not proven.");

add(ALG, "Systems of Two Linear Equations", 9,
  "For which k do (k-1)x+4y=8 and 3x+(k+3)y=-4 have no solution?",
  ["-5", "-3", "3", "5"], 2,
  "(k-1)(k+3)-12=0 -> k=3 or -5. k=3 gives parallel distinct lines -> no solution.");

export const extraMathQuestions = raw.map((question) => shuffleOptions(question));
