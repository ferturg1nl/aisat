import express from "express";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "data");
const DB_FILE = path.join(DATA_DIR, "leaderboard.json");
const PORT = Number(process.env.PORT || 3000);
const isDev = process.env.NODE_ENV === "development";

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "32kb" }));

function isoDaysAgo(days) {
  const d = new Date();
  d.setUTCHours(12, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString();
}

function seedEntries() {
  return [
    { id: "s-01", name: "Maya R.", mode: "exam", score: 1560, rwScore: 770, mathScore: 790, accuracy: 94, correct: 92, questions: 98, createdAt: isoDaysAgo(1), sample: true },
    { id: "s-02", name: "Dev P.", mode: "exam", score: 1510, rwScore: 740, mathScore: 770, accuracy: 91, correct: 89, questions: 98, createdAt: isoDaysAgo(2), sample: true },
    { id: "s-03", name: "Lena K.", mode: "exam", score: 1470, rwScore: 720, mathScore: 750, accuracy: 89, correct: 87, questions: 98, createdAt: isoDaysAgo(3), sample: true },
    { id: "s-04", name: "Omar S.", mode: "exam", score: 1420, rwScore: 700, mathScore: 720, accuracy: 86, correct: 84, questions: 98, createdAt: isoDaysAgo(4), sample: true },
    { id: "s-05", name: "Priya N.", mode: "exam", score: 1380, rwScore: 680, mathScore: 700, accuracy: 83, correct: 81, questions: 98, createdAt: isoDaysAgo(5), sample: true },
    { id: "s-06", name: "Jonah T.", mode: "exam", score: 1310, rwScore: 650, mathScore: 660, accuracy: 80, correct: 78, questions: 98, createdAt: isoDaysAgo(6), sample: true },
    { id: "s-07", name: "Ava M.", mode: "exam", score: 1270, rwScore: 630, mathScore: 640, accuracy: 77, correct: 75, questions: 98, createdAt: isoDaysAgo(8), sample: true },
    { id: "s-08", name: "Noah B.", mode: "exam", score: 1210, rwScore: 610, mathScore: 600, accuracy: 73, correct: 72, questions: 98, createdAt: isoDaysAgo(10), sample: true },
    { id: "s-09", name: "Zoe C.", mode: "exam", score: 1160, rwScore: 590, mathScore: 570, accuracy: 70, correct: 69, questions: 98, createdAt: isoDaysAgo(13), sample: true },
    { id: "s-10", name: "Eli W.", mode: "exam", score: 1090, rwScore: 560, mathScore: 530, accuracy: 67, correct: 66, questions: 98, createdAt: isoDaysAgo(16), sample: true },
    { id: "s-11", name: "Maya R.", mode: "practice", score: 96, accuracy: 96, correct: 48, questions: 50, createdAt: isoDaysAgo(1), sample: true },
    { id: "s-12", name: "Dev P.", mode: "practice", score: 92, accuracy: 92, correct: 37, questions: 40, createdAt: isoDaysAgo(2), sample: true },
    { id: "s-13", name: "Sofia L.", mode: "practice", score: 88, accuracy: 88, correct: 22, questions: 25, createdAt: isoDaysAgo(3), sample: true },
    { id: "s-14", name: "Omar S.", mode: "practice", score: 85, accuracy: 85, correct: 34, questions: 40, createdAt: isoDaysAgo(4), sample: true },
    { id: "s-15", name: "Lena K.", mode: "practice", score: 82, accuracy: 82, correct: 41, questions: 50, createdAt: isoDaysAgo(5), sample: true },
    { id: "s-16", name: "Theo G.", mode: "practice", score: 74, accuracy: 74, correct: 20, questions: 27, createdAt: isoDaysAgo(7), sample: true },
  ];
}

function readDb() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
      if (Array.isArray(parsed.entries)) return parsed;
    }
  } catch {
    // A broken file falls back to fresh sample entries.
  }
  const fresh = { entries: seedEntries(), updatedAt: new Date().toISOString() };
  writeDb(fresh);
  return fresh;
}

function writeDb(db) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const temp = `${DB_FILE}.tmp`;
  fs.writeFileSync(temp, JSON.stringify(db, null, 2));
  fs.renameSync(temp, DB_FILE);
}

app.get("/api/leaderboard", (req, res) => {
  const db = readDb();
  const group = req.query.group ? String(req.query.group) : null;
  const entries = group ? db.entries.filter((e) => e.group === group) : db.entries;
  res.json({ entries, updatedAt: db.updatedAt });
});

app.post("/api/leaderboard", (req, res) => {
  const body = req.body || {};
  const name = String(body.name || "")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 20);

  if (name.length < 2) {
    return res.status(400).json({ error: "Use a name with at least 2 characters." });
  }

  const mode = body.mode === "practice" ? "practice" : body.mode === "exam" ? "exam" : null;
  if (!mode) return res.status(400).json({ error: "Unknown score type." });

  const score = Math.round(Number(body.score));
  const accuracy = Math.round(Number(body.accuracy));
  const correct = Math.max(0, Math.round(Number(body.correct)));
  const questions = Math.max(0, Math.round(Number(body.questions)));

  if (!Number.isFinite(score) || !Number.isFinite(accuracy) || !Number.isFinite(correct) || !Number.isFinite(questions)) {
    return res.status(400).json({ error: "Score values must be numbers." });
  }
  if (accuracy < 0 || accuracy > 100 || questions < 1 || questions > 500 || correct > questions) {
    return res.status(400).json({ error: "Score values are out of range." });
  }

  const entry = {
    id: randomUUID(),
    name,
    group: body.group ? String(body.group).slice(0, 64) : null,
    mode,
    accuracy,
    correct,
    questions,
    createdAt: new Date().toISOString(),
    sample: false,
  };

  if (mode === "exam") {
    if (score < 400 || score > 1600 || accuracy < 0) {
      return res.status(400).json({ error: "Exam score is out of range." });
    }
    entry.score = score;
    entry.rwScore = Math.max(200, Math.min(800, Math.round(Number(body.rwScore) || 0)));
    entry.mathScore = Math.max(200, Math.min(800, Math.round(Number(body.mathScore) || 0)));
    if (entry.rwScore + entry.mathScore !== score) {
      entry.score = entry.rwScore + entry.mathScore;
    }
  } else {
    if (score < 0 || score > 100) return res.status(400).json({ error: "Practice score is out of range." });
    entry.score = score;
  }

  const db = readDb();
  db.entries.push(entry);
  // Keep the file small. Sample rows are never removed.
  const samples = db.entries.filter((e) => e.sample);
  const live = db.entries.filter((e) => !e.sample).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  db.entries = [...samples, ...live.slice(0, 500)];
  db.updatedAt = new Date().toISOString();
  writeDb(db);
  res.status(201).json({ entry });
});

if (isDev) {
  const { createServer: createViteServer } = await import("vite");
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);
} else {
  const dist = path.join(__dirname, "dist");
  app.use(express.static(dist));
  app.use((req, res, next) => {
    if (req.method === "GET" && !req.path.startsWith("/api")) {
      return res.sendFile(path.join(dist, "index.html"));
    }
    return next();
  });
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Redline SAT is running on http://localhost:${PORT}`);
});
