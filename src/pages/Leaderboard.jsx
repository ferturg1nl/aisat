import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import LeaderboardRows, { isThisWeek, sortExamEntries, sortPracticeEntries } from "../components/LeaderboardRows.jsx";
import { ArrowRight, ArrowUpRight, Asterisk, TrendUp } from "../components/Icons.jsx";

export default function Leaderboard() {
  const [searchParams] = useSearchParams();
  const group = searchParams.get("group");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mode, setMode] = useState("exam");
  const [period, setPeriod] = useState("week");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");
    fetch(group ? `/api/leaderboard?group=${encodeURIComponent(group)}` : "/api/leaderboard")
      .then((r) => {
        if (!r.ok) throw new Error("The leaderboard service did not answer.");
        return r.json();
      })
      .then((payload) => {
        if (!alive) return;
        setData(payload);
        setLoading(false);
      })
      .catch(() => {
        if (!alive) return;
        setError("The leaderboard could not load. Check that the server is running, then try again.");
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [reloadKey, group]);

  const entries = useMemo(() => (Array.isArray(data?.entries) ? data.entries : []), [data]);

  const visible = useMemo(() => {
    const byMode = entries.filter((e) => e.mode === mode);
    const byPeriod = period === "week" ? byMode.filter((e) => isThisWeek(e.createdAt)) : byMode;
    return mode === "exam" ? sortExamEntries(byPeriod) : sortPracticeEntries(byPeriod);
  }, [entries, mode, period]);

  const weekEntries = useMemo(
    () => entries.filter((e) => e.mode === mode && isThisWeek(e.createdAt)),
    [entries, mode]
  );

  const top = visible[0];
  const liveCount = weekEntries.filter((e) => !e.sample).length;
  const avgAccuracy = weekEntries.length
    ? Math.round(weekEntries.reduce((sum, e) => sum + Number(e.accuracy || 0), 0) / weekEntries.length)
    : 0;

  return (
    <div className="page board-page">
      <section className="page-head board-head">
        <div className="container">
          <p className="eyebrow"><span>THE LEADERBOARD</span> Updated live from this site</p>
          <div className="board-head-grid">
            <h1>The board doesn&rsquo;t care<br /><em>how you feel.</em></h1>
            <div className="board-head-side">
              <p>
                Sit a full exam, post your score, and take your place. Full exams rank by total score. Practice sets rank by accuracy.
                Sample rows show how the board works; live rows are real posts from students.
              </p>
              <div className="board-head-actions">
                <Link className="btn btn-primary" to="/exams">Sit a full exam <ArrowRight /></Link>
                <Link className="btn btn-outline" to="/question-bank">Practice first <ArrowUpRight /></Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="board-body">
        <div className="container">
          <div className="board-controls">
            <div className="board-tabs" role="tablist" aria-label="Score type">
              <button
                type="button"
                role="tab"
                aria-selected={mode === "exam"}
                className={`board-tab${mode === "exam" ? " is-active" : ""}`}
                onClick={() => setMode("exam")}
              >
                Full exam
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "practice"}
                className={`board-tab${mode === "practice" ? " is-active" : ""}`}
                onClick={() => setMode("practice")}
              >
                Practice accuracy
              </button>
            </div>
            <div className="board-tabs board-tabs-small" role="tablist" aria-label="Time window">
              <button
                type="button"
                role="tab"
                aria-selected={period === "week"}
                className={`board-tab${period === "week" ? " is-active" : ""}`}
                onClick={() => setPeriod("week")}
              >
                This week
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={period === "all"}
                className={`board-tab${period === "all" ? " is-active" : ""}`}
                onClick={() => setPeriod("all")}
              >
                All time
              </button>
            </div>
          </div>

          <div className="board-summary">
            <div className="summary-cell summary-main">
              <span className="mono-label">TOP SCORE · {period === "week" ? "THIS WEEK" : "ALL TIME"}</span>
              <strong>{top ? (mode === "exam" ? top.score : `${top.score}%`) : "—"}</strong>
              <p>{top ? top.name : "No scores yet"}</p>
            </div>
            <div className="summary-cell">
              <span className="mono-label">SCORES POSTED</span>
              <strong>{weekEntries.length}</strong>
              <p>this week · {liveCount} live</p>
            </div>
            <div className="summary-cell">
              <span className="mono-label">AVERAGE ACCURACY</span>
              <strong>{avgAccuracy}%</strong>
              <p>across this week&rsquo;s scores</p>
            </div>
            <div className="summary-cell summary-mark" aria-hidden="true">
              <Asterisk size={74} strokeWidth={1.8} />
            </div>
          </div>

          <div className="board-table-wrap">
            <div className="board-table-head">
              <div>
                <span className="mono-label">{mode === "exam" ? "FULL EXAM RANKINGS" : "PRACTICE SET RANKINGS"}</span>
                <h2>{period === "week" ? "This week" : "All time"}</h2>
              </div>
              <div className="board-legend">
                <span><i className="legend-dot legend-live" /> Live post</span>
                <span><i className="legend-dot legend-sample" /> Sample row</span>
                <span><TrendUp size={16} /> Top 25 shown</span>
              </div>
            </div>

            {loading ? (
              <div className="board-state">
                <span className="mono-label">LOADING</span>
                <p>Reading the board…</p>
              </div>
            ) : error ? (
              <div className="board-state board-state-error">
                <span className="mono-label">CONNECTION PROBLEM</span>
                <p>{error}</p>
                <button type="button" className="btn btn-primary" onClick={() => setReloadKey((k) => k + 1)}>Try again</button>
              </div>
            ) : (
              <LeaderboardRows entries={visible} mode={mode} limit={25} />
            )}
          </div>

          <div className="board-callout">
            <div>
              <span className="mono-label">YOUR NAME HERE</span>
              <h2>Post a score. <em>Earn the row.</em></h2>
              <p>
                Full exam posts go on the board automatically from your score report. Practice sets of 5 questions or more can be posted
                from the results page. No account, no email, no leaderboard politics.
              </p>
            </div>
            <Link className="btn btn-paper btn-lg" to="/exams">Enter the exam room <ArrowRight /></Link>
            <Asterisk size={130} strokeWidth={1.7} />
          </div>
        </div>
      </section>
    </div>
  );
}
