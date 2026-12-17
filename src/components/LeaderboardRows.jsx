import { Link } from "react-router-dom";
import { ArrowUpRight } from "./Icons.jsx";

export function sortExamEntries(entries) {
  return [...entries].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
    return new Date(a.createdAt) - new Date(b.createdAt);
  });
}

export function sortPracticeEntries(entries) {
  return [...entries].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.questions !== a.questions) return b.questions - a.questions;
    return new Date(a.createdAt) - new Date(b.createdAt);
  });
}

export function isThisWeek(dateString) {
  const t = new Date(dateString).getTime();
  return Number.isFinite(t) && t >= Date.now() - 7 * 24 * 60 * 60 * 1000;
}

export function timeAgo(dateString) {
  const then = new Date(dateString).getTime();
  if (!Number.isFinite(then)) return "—";
  const days = Math.floor((Date.now() - then) / (24 * 60 * 60 * 1000));
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return `${Math.floor(days / 7)} wk ago`;
}

export default function LeaderboardRows({ entries, mode = "exam", limit = 8, compact = false }) {
  const rows = (mode === "exam" ? sortExamEntries(entries) : sortPracticeEntries(entries)).slice(0, limit);

  if (!rows.length) {
    return <p className="board-empty">No scores in this window yet. Be the first name on the board.</p>;
  }

  return (
    <div className={`board-rows${compact ? " is-compact" : ""}`} role="table" aria-label={mode === "exam" ? "Exam leaderboard" : "Practice leaderboard"}>
      <div className="board-row board-row-head" role="row">
        <span role="columnheader">Rank</span>
        <span role="columnheader">Student</span>
        <span role="columnheader">{mode === "exam" ? "R&W / MATH" : "SET"}</span>
        <span role="columnheader">{mode === "exam" ? "Score" : "Accuracy"}</span>
        <span role="columnheader">When</span>
      </div>
      {rows.map((entry, i) => (
        <div className={`board-row${!entry.sample ? " is-live" : ""}${i < 3 ? " is-podium" : ""}`} role="row" key={entry.id || `${entry.name}-${i}`}>
          <span className="board-rank" role="cell">{String(i + 1).padStart(2, "0")}</span>
          <span className="board-name" role="cell">
            <strong>{entry.name}</strong>
            <em className={entry.sample ? "tag tag-sample" : "tag tag-live"}>{entry.sample ? "Sample" : "Live"}</em>
          </span>
          <span className="board-detail" role="cell">
            {mode === "exam" ? `${entry.rwScore} / ${entry.mathScore}` : `${entry.correct} of ${entry.questions}`}
          </span>
          <span className="board-score" role="cell">
            {mode === "exam" ? entry.score : `${entry.score}%`}
          </span>
          <span className="board-when" role="cell">{timeAgo(entry.createdAt)}</span>
        </div>
      ))}
    </div>
  );
}

export function OfficialLink({ to, children }) {
  return (
    <Link className="text-link" to={to}>
      {children} <ArrowUpRight size={15} />
    </Link>
  );
}
