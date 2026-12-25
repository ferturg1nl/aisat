import { DOMAINS, mathPool, rwPool } from "../data/index.js";
import { estimateSectionScore, isAnswered, isCorrect } from "./store.js";

export const DIAGNOSTIC_RW_COUNT = 15;
export const DIAGNOSTIC_MATH_COUNT = 15;
export const DIAGNOSTIC_TOTAL = DIAGNOSTIC_RW_COUNT + DIAGNOSTIC_MATH_COUNT;
export const DIAGNOSTIC_MINUTES = 35;

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle(list, seed) {
  const rng = mulberry32(seed);
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Pick a balanced set across all domains in the section.
function pickBalanced(pool, total, seed) {
  const groups = [];
  const seen = new Set();
  for (const q of pool) {
    if (seen.has(q.domain)) continue;
    seen.add(q.domain);
    groups.push(seededShuffle(pool.filter((item) => item.domain === q.domain), seed + groups.length * 97));
  }
  const out = [];
  let round = 0;
  while (out.length < total) {
    let added = false;
    for (const group of groups) {
      if (group[round] && out.length < total) {
        out.push(group[round]);
        added = true;
      }
    }
    if (!added) break;
    round += 1;
  }
  return out;
}

export function buildDiagnosticQuestions(seed = 1) {
  const s = Number(seed) || 1;
  const rw = pickBalanced(rwPool, DIAGNOSTIC_RW_COUNT, s * 131 + 7);
  const math = pickBalanced(mathPool, DIAGNOSTIC_MATH_COUNT, s * 197 + 23);
  return [...rw, ...math];
}

// Approximate percentile for an estimated SAT total. Only a rough comparison.
export function percentileFor(score) {
  const points = [
    [400, 1], [500, 5], [600, 12], [700, 21], [800, 32], [900, 44],
    [1000, 56], [1100, 68], [1200, 78], [1300, 86], [1400, 93],
    [1500, 97], [1600, 99],
  ];
  if (score <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i += 1) {
    const [s1, p1] = points[i];
    const [s0, p0] = points[i - 1];
    if (score <= s1) {
      return Math.round(p0 + ((score - s0) / (s1 - s0)) * (p1 - p0));
    }
  }
  return 99;
}

export function scoreDiagnostic(questions, answers) {
  const items = questions.map((q) => {
    const given = answers[q.id];
    const answered = isAnswered(q, given);
    const correct = answered && isCorrect(q, given);
    return { q, answered, correct, given: answered ? given : null };
  });

  const rwItems = items.filter((item) => item.q.section === "rw");
  const mathItems = items.filter((item) => item.q.section === "math");
  const rwCorrect = rwItems.filter((item) => item.correct).length;
  const mathCorrect = mathItems.filter((item) => item.correct).length;
  const correct = rwCorrect + mathCorrect;
  const rwScore = estimateSectionScore(rwCorrect, rwItems.length);
  const mathScore = estimateSectionScore(mathCorrect, mathItems.length);
  const score = rwScore + mathScore;

  const domains = DOMAINS.map((domain) => {
    const rows = items.filter((item) => item.q.section === domain.section && item.q.domain === domain.name);
    const right = rows.filter((item) => item.correct).length;
    return {
      name: domain.name,
      section: domain.section,
      correct: right,
      total: rows.length,
      accuracy: rows.length ? Math.round((right / rows.length) * 100) : 0,
    };
  }).filter((row) => row.total > 0);

  const weakDomains = [...domains]
    .sort((a, b) => a.accuracy - b.accuracy || a.name.localeCompare(b.name))
    .slice(0, 3)
    .map((row) => ({ name: row.name, section: row.section, accuracy: row.accuracy }));

  return {
    id: `diag_${Date.now().toString(36)}`,
    createdAt: new Date().toISOString(),
    score,
    range: { low: Math.max(400, score - 40), high: Math.min(1600, score + 40) },
    percentile: percentileFor(score),
    rwScore,
    mathScore,
    correct,
    total: questions.length,
    accuracy: questions.length ? Math.round((correct / questions.length) * 100) : 0,
    rw: { correct: rwCorrect, total: rwItems.length, score: rwScore },
    math: { correct: mathCorrect, total: mathItems.length, score: mathScore },
    domains,
    weakDomains,
    answeredCount: items.filter((item) => item.answered).length,
  };
}

function practiceHref({ section, domain, count }) {
  const params = new URLSearchParams({ mode: "plan", count: String(count) });
  if (section) params.set("section", section);
  if (domain) params.set("domain", domain);
  return `/practice?${params.toString()}`;
}

// Build a week-by-week plan from the diagnostic's weakest domains.
export function buildStudyPlan(latest, user) {
  if (!latest) return { weeks: [], tasks: [] };

  const days = user?.testDate ? Math.max(0, Math.ceil((new Date(`${user.testDate}T00:00:00`) - new Date()) / 86400000)) : 28;
  const freq = user?.pace || user?.frequency || "";
  const freqWeeks = /daily/i.test(freq) ? 6 : /5/i.test(freq) ? 6 : /2-3|3-4|3/i.test(freq) ? 4 : /1-2/i.test(freq) ? 3 : null;
  const aimGap = (user?.targetScore && user?.currentScore) ? Math.max(0, user.targetScore - user.currentScore) : 0;
  const baseWeeks = freqWeeks || Math.ceil(Math.max(days, 7) / 7);
  const weeksCount = Math.min(6, Math.max(2, baseWeeks + (aimGap >= 200 ? 1 : 0)));

  const CHALLENGE_DOMAIN = {
    "Algebra": "Algebra",
    "Advanced Math": "Advanced Math",
    "Problem-Solving & Data Analysis": "Problem-Solving & Data Analysis",
    "Geometry & Trigonometry": "Geometry & Trigonometry",
    "Reading & Writing": null,
    "Timing / pacing": null,
    "Test anxiety": null,
  };
  const ranked = [...latest.domains].sort((a, b) => a.accuracy - b.accuracy || a.name.localeCompare(b.name));
  const weak = latest.weakDomains?.length
    ? latest.weakDomains.map((item) => ({
        name: item.name,
        section: item.section,
        accuracy: item.accuracy,
      }))
    : ranked.slice(0, 3);
  const challenge = user?.challenge || (Array.isArray(user?.problemAreas) ? user.problemAreas[0] : null);
  const challengeDomain = CHALLENGE_DOMAIN[challenge];
  if (challengeDomain) {
    const dom = DOMAINS.find((d) => d.name === challengeDomain);
    if (dom && !weak.some((w) => w.name === challengeDomain)) {
      weak.unshift({ name: challengeDomain, section: dom.section, accuracy: 0 });
    }
  }
  const pool = weak.length ? weak : [{ name: DOMAINS[0].name, section: DOMAINS[0].section, accuracy: 0 }];

  const weeks = [];
  for (let w = 1; w <= weeksCount; w += 1) {
    const focusA = pool[(w - 1) % pool.length];
    const focusB = pool[w % pool.length] || pool[0];
    const isLast = w === weeksCount;
    const title = w === 1
      ? "Build the base"
      : isLast
        ? "Taper and rehearse"
        : w % 2 === 0
          ? "Reinforce weak domains"
          : "Raise the ceiling";

    const tasks = [
      {
        id: `w${w}-t1`,
        day: "Session 1",
        kind: "drill",
        title: `${focusA.name}: 10-question drill`,
        detail: "Start with your lowest-scoring domain from the diagnostic.",
        minutes: 15,
        section: focusA.section,
        domain: focusA.name,
        href: practiceHref({ section: focusA.section, domain: focusA.name, count: 10 }),
      },
      {
        id: `w${w}-t2`,
        day: "Session 2",
        kind: "drill",
        title: `${focusB.name}: 10-question drill`,
        detail: "Hit a second weak domain while the first one settles.",
        minutes: 15,
        section: focusB.section,
        domain: focusB.name,
        href: practiceHref({ section: focusB.section, domain: focusB.name, count: 10 }),
      },
      {
        id: `w${w}-t3`,
        day: "Session 3",
        kind: "review",
        title: "Clear missed questions",
        detail: "Open the ones you got wrong and read every explanation. Retry them.",
        minutes: 15,
        section: null,
        domain: null,
        href: "/question-bank?status=incorrect",
      },
      {
        id: `w${w}-t4`,
        day: "Session 4",
        kind: "checkpoint",
        title: "20-question mixed checkpoint",
        detail: "A balanced set across both sections. Check that the fixes are holding.",
        minutes: 28,
        section: null,
        domain: null,
        href: practiceHref({ count: 20 }),
      },
    ];

    if (isLast) {
      tasks.push({
        id: `w${w}-t5`,
        day: "Test day rehearsal",
        kind: "exam",
        title: "Full-length practice exam",
        detail: "Sit one complete adaptive form before test day. Review the score report.",
        minutes: 144,
        section: null,
        domain: null,
        href: "/exams",
      });
    }

    weeks.push({
      week: w,
      title,
      focus: [focusA.name, focusB.name].filter((name, index, list) => list.indexOf(name) === index),
      isLast,
      tasks,
    });
  }

  return { weeks, tasks: weeks.flatMap((week) => week.tasks) };
}

export function planStats(plan, progress) {
  const tasks = plan?.tasks || [];
  const done = tasks.filter((task) => progress[task.id]).length;
  return {
    total: tasks.length,
    done,
    percent: tasks.length ? Math.round((done / tasks.length) * 100) : 0,
    next: tasks.filter((task) => !progress[task.id]).slice(0, 3),
  };
}
