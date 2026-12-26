import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const get = query({
  args: { group: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const rows = await ctx.db.query("leaderboard").collect();
    const entries = args.group ? rows.filter((e) => e.group === args.group) : rows;
    return { entries, updatedAt: new Date().toISOString() };
  },
});

export const post = mutation({
  args: {
    name: v.string(),
    mode: v.string(),
    score: v.number(),
    accuracy: v.number(),
    correct: v.number(),
    questions: v.number(),
    group: v.optional(v.string()),
    rwScore: v.optional(v.number()),
    mathScore: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const name = String(args.name || "")
      .replace(/[<>]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 20);

    if (name.length < 2) throw new Error("Use a name with at least 2 characters.");

    const mode = args.mode === "practice" ? "practice" : args.mode === "exam" ? "exam" : null;
    if (!mode) throw new Error("Unknown score type.");

    const score = Math.round(Number(args.score));
    const accuracy = Math.round(Number(args.accuracy));
    const correct = Math.max(0, Math.round(Number(args.correct)));
    const questions = Math.max(0, Math.round(Number(args.questions)));

    if (!Number.isFinite(score) || !Number.isFinite(accuracy) || !Number.isFinite(correct) || !Number.isFinite(questions)) {
      throw new Error("Score values must be numbers.");
    }
    if (accuracy < 0 || accuracy > 100 || questions < 1 || questions > 500 || correct > questions) {
      throw new Error("Score values are out of range.");
    }

    const entry: {
      name: string;
      group?: string;
      mode: string;
      score: number;
      rwScore?: number;
      mathScore?: number;
      accuracy: number;
      correct: number;
      questions: number;
      createdAt: string;
      sample: boolean;
    } = {
      name,
      mode,
      accuracy,
      correct,
      questions,
      createdAt: new Date().toISOString(),
      sample: false,
    };

    if (args.group) entry.group = String(args.group).slice(0, 64);

    if (mode === "exam") {
      if (score < 400 || score > 1600) throw new Error("Exam score is out of range.");
      const rwScore = Math.max(200, Math.min(800, Math.round(Number(args.rwScore) || 0)));
      const mathScore = Math.max(200, Math.min(800, Math.round(Number(args.mathScore) || 0)));
      entry.score = rwScore + mathScore;
      entry.rwScore = rwScore;
      entry.mathScore = mathScore;
    } else {
      if (score < 0 || score > 100) throw new Error("Practice score is out of range.");
      entry.score = score;
    }

    const id = await ctx.db.insert("leaderboard", entry);
    return { entry: { ...entry, id } };
  },
});
