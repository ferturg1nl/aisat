import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  leaderboard: defineTable({
    name: v.string(),
    group: v.optional(v.string()),
    mode: v.string(),
    score: v.number(),
    rwScore: v.optional(v.number()),
    mathScore: v.optional(v.number()),
    accuracy: v.number(),
    correct: v.number(),
    questions: v.number(),
    createdAt: v.string(),
    sample: v.boolean(),
  }),
});
