#!/usr/bin/env node
// Load a licensed College Board question export into the Redline bank.
// Usage:
//   node scripts/import-official.mjs path/to/export.json --license "Licence reference"
//   node scripts/import-official.mjs path/to/export.csv  --license "Licence reference"

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_FILE = path.join(__dirname, "..", "src", "data", "official-pack.js");

const args = process.argv.slice(2);
const inputPath = args.find((arg) => !arg.startsWith("--"));
const licenseIndex = args.indexOf("--license");
const license = licenseIndex >= 0 ? args[licenseIndex + 1] || "" : "";

if (!inputPath) {
  console.error('Usage: node scripts/import-official.mjs path/to/export.json --license "Licence reference"');
  process.exit(1);
}

function normalizeKey(key) {
  return String(key).trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}

function normalizeRow(row) {
  return Object.fromEntries(Object.entries(row || {}).map(([key, value]) => [normalizeKey(key), value]));
}

function pick(row, keys) {
  for (const key of keys) {
    const value = row[key];
    if (value !== undefined && value !== null && String(value).trim() !== "") return value;
  }
  return "";
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch !== "\r") {
      field += ch;
    }
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  const nonEmpty = rows.filter((r) => r.some((cell) => cell.trim() !== ""));
  if (nonEmpty.length < 2) return [];
  const headers = nonEmpty[0].map(normalizeKey);
  return nonEmpty.slice(1).map((r) => Object.fromEntries(headers.map((h, i) => [h, (r[i] ?? "").trim()])));
}

const DOMAIN_RULES = [
  [/information.*ideas|central ideas|command of evidence|inferences/i, "Information and Ideas"],
  [/craft.*structure|words in context|text structure|cross-text/i, "Craft and Structure"],
  [/expression.*ideas|rhetorical synthesis|transitions/i, "Expression of Ideas"],
  [/standard english|conventions|boundaries|form,? structure/i, "Standard English Conventions"],
  [/advanced math|nonlinear|equivalent expressions/i, "Advanced Math"],
  [/problem.?solving|data analysis|statistics|probability|quantitative/i, "Problem-Solving & Data Analysis"],
  [/geometry|trigonometry/i, "Geometry & Trigonometry"],
  [/algebra|linear/i, "Algebra"],
];

const MATH_DOMAINS = new Set(["Algebra", "Advanced Math", "Problem-Solving & Data Analysis", "Geometry & Trigonometry"]);

function mapDomain(value, sectionHint) {
  const text = String(value || "");
  for (const [pattern, name] of DOMAIN_RULES) {
    if (pattern.test(text)) return name;
  }
  return String(sectionHint).toLowerCase().includes("math") ? "Algebra" : "Information and Ideas";
}

function mapSection(value, domain) {
  const text = String(value || "").toLowerCase();
  if (text.includes("math")) return "math";
  if (text.includes("read") || text.includes("verbal") || text === "rw") return "rw";
  return MATH_DOMAINS.has(domain) ? "math" : "rw";
}

function mapDifficulty(value) {
  const text = String(value || "").toLowerCase();
  if (text.startsWith("e")) return "easy";
  if (text.startsWith("h")) return "hard";
  return "medium";
}

function parseOptions(row) {
  const raw = pick(row, ["options", "choices", "answer_choices", "options_json"]);
  if (Array.isArray(raw)) return raw.map((o) => String(o).trim());
  if (raw && typeof raw === "object") return Object.values(raw).map((o) => String(o).trim());
  if (typeof raw === "string" && raw.trim().startsWith("[")) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map((o) => String(o).trim());
    } catch {
      // Fall through to the separate option columns.
    }
  }
  const separate = ["a", "b", "c", "d", "e"].map((letter) =>
    pick(row, [`option_${letter}`, `choice_${letter}`, letter])
  );
  return separate.filter((value) => String(value).trim() !== "").map((value) => String(value).trim());
}

function normalizePassages(rawPassages) {
  const out = {};
  if (Array.isArray(rawPassages)) {
    rawPassages.forEach((passage, index) => {
      const id = String(passage.id || `p-${String(index + 1).padStart(3, "0")}`);
      out[id] = { label: passage.label || `Passage ${index + 1}`, text: String(passage.text || passage.passage || "") };
    });
  } else if (rawPassages && typeof rawPassages === "object") {
    Object.entries(rawPassages).forEach(([id, passage]) => {
      out[id] = typeof passage === "string" ? { label: "Passage", text: passage } : { label: passage.label || "Passage", text: String(passage.text || "") };
    });
  }
  return out;
}

const rawText = fs.readFileSync(inputPath, "utf8");
let data;
if (inputPath.toLowerCase().endsWith(".csv")) {
  data = { questions: parseCsv(rawText) };
} else {
  const parsed = JSON.parse(rawText);
  data = Array.isArray(parsed) ? { questions: parsed } : parsed;
}

const rawQuestions = Array.isArray(data.questions) ? data.questions : Array.isArray(data.items) ? data.items : [];
if (!rawQuestions.length) {
  console.error("No questions found. Expected a JSON array, { questions: [...] }, or a CSV with a header row.");
  process.exit(1);
}

const passages = normalizePassages(data.passages);
const passageByText = new Map(Object.entries(passages).map(([id, p]) => [p.text.trim(), id]));
const questions = [];
let skipped = 0;

rawQuestions.forEach((rawRow, index) => {
  const row = normalizeRow(rawRow);
  const prompt = String(pick(row, ["prompt", "question", "question_text", "stem", "text"])).trim();
  const explanation = String(pick(row, ["explanation", "rationale", "answer_explanation", "reasoning", "solution"])).trim();
  const options = parseOptions(row);
  const type = options.length >= 2 ? "mcq" : "spr";
  const domain = mapDomain(pick(row, ["domain", "content_domain", "subject", "category"]), pick(row, ["section", "test", "subject"]));
  const section = mapSection(pick(row, ["section", "test", "subject"]), domain);
  const rawAnswer = pick(row, ["answer", "correct_answer", "correct", "answer_key", "key"]);
  let answer = rawAnswer;

  if (type === "mcq") {
    if (typeof answer === "string") {
      const trimmed = answer.trim();
      if (/^[A-Ea-e]$/.test(trimmed)) answer = trimmed.toUpperCase().charCodeAt(0) - 65;
      else if (/^[A-Ea-e][.)\s]/.test(trimmed)) answer = trimmed[0].toUpperCase().charCodeAt(0) - 65;
      else if (options.includes(trimmed)) answer = options.indexOf(trimmed);
    }
    answer = Number(answer);
    if (!Number.isInteger(answer) || answer < 0 || answer >= options.length) {
      skipped += 1;
      return;
    }
  } else {
    answer = String(answer).trim();
    if (!answer) {
      skipped += 1;
      return;
    }
  }

  if (!prompt) {
    skipped += 1;
    return;
  }

  let passageId = String(pick(row, ["passage_id", "passageid", "passage_ref"])).trim();
  const passageText = String(pick(row, ["passage", "passage_text", "reading_text"])).trim();
  if (!passageId && passageText) {
    if (!passageByText.has(passageText)) {
      const id = `p-${String(passages ? Object.keys(passages).length + 1 : 1).padStart(3, "0")}`;
      passages[id] = { label: "Passage", text: passageText };
      passageByText.set(passageText, id);
    }
    passageId = passageByText.get(passageText);
  }

  questions.push({
    id: String(pick(row, ["id", "question_id", "qid"]) || `cb-${String(index + 1).padStart(4, "0")}`),
    section,
    domain,
    skill: String(pick(row, ["skill", "skill_name", "content_skill"]) || "Official practice").trim(),
    difficulty: mapDifficulty(pick(row, ["difficulty", "level"])),
    passageId: passageId || null,
    type,
    prompt,
    options: type === "mcq" ? options : null,
    answer,
    explanation,
    source: "official",
  });
});

const pack = {
  source: data.source || "College Board Student Question Bank",
  license,
  passages,
  questions,
};

const output = `// Licensed College Board question pack.\n// Generated by scripts/import-official.mjs on ${new Date().toISOString()}.\n// Source: ${pack.source}\n// Licence reference: ${license || "not recorded"}\n\nconst officialPack = ${JSON.stringify(pack, null, 2)};\n\nexport default officialPack;\n`;
fs.writeFileSync(OUT_FILE, output);

const rw = questions.filter((q) => q.section === "rw").length;
const math = questions.filter((q) => q.section === "math").length;
console.log(`Loaded ${questions.length} official questions (${rw} R&W, ${math} Math).`);
console.log(`Passages: ${Object.keys(passages).length}. Skipped rows: ${skipped}.`);
console.log(`Wrote ${OUT_FILE}`);
console.log("Next: run `npm run build` and restart the server.");
