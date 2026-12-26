import { ConvexHttpClient } from "convex/browser";
import { api } from "../../convex/_generated/api.js";

export function isConvexEnabled() {
  return Boolean(import.meta.env.VITE_CONVEX_URL) && Boolean(api?.leaderboard?.get);
}

function client() {
  return new ConvexHttpClient(import.meta.env.VITE_CONVEX_URL);
}

export async function fetchLeaderboard(group) {
  if (isConvexEnabled()) {
    const res = await client().query(api.leaderboard.get, group ? { group } : {});
    return { entries: Array.isArray(res?.entries) ? res.entries : [], updatedAt: res?.updatedAt };
  }
  const res = await fetch(group ? `/api/leaderboard?group=${encodeURIComponent(group)}` : "/api/leaderboard");
  if (!res.ok) throw new Error("The leaderboard service did not answer.");
  return res.json();
}

export async function postLeaderboard(payload) {
  if (isConvexEnabled()) {
    const res = await client().mutation(api.leaderboard.post, {
      name: payload.name,
      mode: payload.mode,
      score: payload.score,
      accuracy: payload.accuracy,
      correct: payload.correct,
      questions: payload.questions,
      group: payload.group,
      rwScore: payload.rwScore,
      mathScore: payload.mathScore,
    });
    return res;
  }
  const res = await fetch("/api/leaderboard", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Could not post your score. Try again.");
  return data;
}
