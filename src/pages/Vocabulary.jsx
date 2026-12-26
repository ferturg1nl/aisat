import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Bookmark, Check, Close, Sparkle } from "../components/Icons.jsx";
import { useAuth } from "../lib/auth.jsx";
import { VOCAB_WORDS } from "../data/vocab.js";
import {
  getVocabProgress,
  getWordState,
  isDue,
  recordVocabAnswer,
  setWordSaved,
} from "../lib/vocab.js";

function shuffle(arr) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export default function Vocabulary() {
  const { user } = useAuth();
  const [tick, setTick] = useState(0);
  const [mode, setMode] = useState("flashcards"); // flashcards | quiz | library
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [search, setSearch] = useState("");
  const [quizState, setQuizState] = useState(null); // { word, options, chosen, correct }
  const [contextState, setContextState] = useState(null);

  useEffect(() => {
    const refresh = () => setTick((v) => v + 1);
    window.addEventListener("redline:data", refresh);
    window.addEventListener("redline:account", refresh);
    return () => {
      window.removeEventListener("redline:data", refresh);
      window.removeEventListener("redline:account", refresh);
    };
  }, []);

  const userId = user?.id || "guest";
  const isGuest = !user;

  const progress = getVocabProgress(userId);
  void tick;

  const savedWords = VOCAB_WORDS.filter((w) => progress[w.word]?.saved);
  const dueWords = savedWords.filter((w) => isDue(userId, w.word));
  const libraryWords = savedWords.length ? savedWords : VOCAB_WORDS.slice(0, 20);

  const filteredList = VOCAB_WORDS.filter((w) =>
    !search.trim() ||
    w.word.includes(search.toLowerCase()) ||
    w.def.toLowerCase().includes(search.toLowerCase())
  );

  function toggleSave(word) {
    const state = getWordState(userId, word);
    setWordSaved(userId, word, !state.saved);
    setTick((v) => v + 1);
  }

  // Flashcard mode
  const cardWord = (dueWords.length ? dueWords : libraryWords)[index % Math.max(1, (dueWords.length ? dueWords : libraryWords).length)] || VOCAB_WORDS[0];

  function nextCard() {
    setFlipped(false);
    setIndex((i) => i + 1);
  }

  function markCard(correct) {
    recordVocabAnswer(userId, cardWord.word, correct);
    setFlipped(false);
    setIndex((i) => i + 1);
    setTick((v) => v + 1);
  }

  // Quiz mode
  function startQuiz() {
    const pool = savedWords.length >= 4 ? savedWords : VOCAB_WORDS.slice(0, 12);
    const word = pool[Math.floor(Math.random() * pool.length)];
    const distractors = shuffle(VOCAB_WORDS.filter((w) => w.word !== word.word)).slice(0, 3);
    const options = shuffle([word, ...distractors]);
    setQuizState({ word, options, chosen: null, correct: null });
  }

  function answerQuiz(opt) {
    if (!quizState || quizState.chosen) return;
    const correct = opt.word === quizState.word.word;
    recordVocabAnswer(userId, quizState.word.word, correct);
    setQuizState((s) => ({ ...s, chosen: opt.word, correct }));
    setTick((v) => v + 1);
  }

  function startContext() {
    const pool = savedWords.length >= 4 ? savedWords : VOCAB_WORDS.slice(0, 12);
    const word = pool[Math.floor(Math.random() * pool.length)];
    const example = word.example || "";
    const blanked = example.replace(new RegExp(word.word, "i"), "______");
    const distractors = shuffle(VOCAB_WORDS.filter((w) => w.word !== word.word)).slice(0, 3);
    const options = shuffle([word, ...distractors]);
    setContextState({ word, blanked, example, options, chosen: null, correct: null });
  }

  function answerContext(opt) {
    if (!contextState || contextState.chosen) return;
    const correct = opt.word === contextState.word.word;
    recordVocabAnswer(userId, contextState.word.word, correct);
    setContextState((s) => ({ ...s, chosen: opt.word, correct }));
    setTick((v) => v + 1);
  }

  return (
    <div className="page vocab-page">
      <section className="page-head">
        <div className="container">
          <p className="eyebrow"><span>VOCABULARY</span> Words that show up on the SAT</p>
          <h1>Build your word bank.<br /><em>Recall it on test day.</em></h1>
          <p className="page-lede">
            Save words to your personal library, review them with spaced scheduling, and quiz yourself. Words you
            miss come back sooner.
          </p>
        </div>
      </section>

      {isGuest ? (
        <div className="container" style={{ marginTop: 12 }}>
          <div className="panel" style={{ padding: 12, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <span style={{ fontSize: 13 }}>You are practicing as a guest. Saved words stay on this device.</span>
            <Link className="btn btn-outline btn-sm" to="/signup">Create an account to sync <ArrowRight size={13} /></Link>
          </div>
        </div>
      ) : null}

      <div className="container">
        <div className="dash-stats" style={{ marginBottom: 20 }}>
          <div><span>Saved words</span><strong>{savedWords.length}</strong><small>in your library</small></div>
          <div><span>Due for review</span><strong>{dueWords.length}</strong><small>spaced schedule</small></div>
          <div><span>Total words</span><strong>{VOCAB_WORDS.length}</strong><small>in the list</small></div>
          <div><span>Mastered</span><strong>{savedWords.filter((w) => (progress[w.word]?.streak || 0) >= 4).length}</strong><small>4+ correct in a row</small></div>
        </div>

        <div className="bank-toolbar" style={{ marginBottom: 16, flexWrap: "wrap" }}>
          {[
            { key: "flashcards", label: "Flashcards" },
            { key: "quiz", label: "Quiz" },
            { key: "context", label: "In context" },
            { key: "library", label: "Word list" },
          ].map((m) => (
            <button key={m.key} type="button" className={`filter-pill${mode === m.key ? " is-active" : ""}`} onClick={() => setMode(m.key)}>
              {m.label}
            </button>
          ))}
        </div>

        {mode === "flashcards" ? (
          <div className="panel" style={{ maxWidth: 560, margin: "0 auto", padding: 24, textAlign: "center" }}>
            <span className="mono-label">FLASHCARD</span>
            <div
              onClick={() => setFlipped((f) => !f)}
              style={{
                minHeight: 180, display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: flipped ? 16 : 28, fontWeight: 700, cursor: "pointer", margin: "16px 0",
                padding: 16, borderRadius: 12, background: "var(--paper-2, #f4f1ea)",
              }}
            >
              {flipped ? cardWord.def : cardWord.word}
            </div>
            <p style={{ fontSize: 13, color: "#6b6560", marginBottom: 12 }}>
              {flipped ? `"${cardWord.example}"` : "Tap the card to reveal the definition."}
            </p>
            <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => toggleSave(cardWord.word)}>
                <Bookmark size={14} /> {getWordState(userId, cardWord.word).saved ? "Saved" : "Save word"}
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={nextCard}>Skip</button>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => markCard(true)}><Check size={14} /> Got it</button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => markCard(false)}><Close size={14} /> Missed</button>
            </div>
            <p style={{ fontSize: 12, color: "#999", marginTop: 12 }}>
              Card {(index % Math.max(1, (dueWords.length ? dueWords : libraryWords).length)) + 1} of {(dueWords.length ? dueWords : libraryWords).length}
            </p>
          </div>
        ) : null}

        {mode === "quiz" ? (
          <div className="panel" style={{ maxWidth: 560, margin: "0 auto", padding: 24 }}>
            {!quizState ? (
              <div style={{ textAlign: "center" }}>
                <Sparkle size={28} />
                <h3 style={{ margin: "12px 0" }}>Vocabulary quiz</h3>
                <p style={{ fontSize: 14, color: "#6b6560", marginBottom: 16 }}>Pick the definition that matches the word.</p>
                <button type="button" className="btn btn-primary" onClick={startQuiz}>Start quiz <ArrowRight /></button>
              </div>
            ) : (
              <>
                <span className="mono-label">DEFINE</span>
                <h2 style={{ margin: "8px 0 16px" }}>{quizState.word.word}</h2>
                <div style={{ display: "grid", gap: 8 }}>
                  {quizState.options.map((opt) => {
                    const chosen = quizState.chosen === opt.word;
                    const isCorrect = opt.word === quizState.word.word;
                    let bg = "transparent";
                    if (quizState.chosen) {
                      if (isCorrect) bg = "rgba(34,139,34,0.12)";
                      else if (chosen) bg = "rgba(220,20,60,0.12)";
                    }
                    return (
                      <button
                        key={opt.word}
                        type="button"
                        disabled={!!quizState.chosen}
                        onClick={() => answerQuiz(opt)}
                        style={{
                          textAlign: "left", padding: 12, borderRadius: 10, border: "1px solid #ddd",
                          background: bg, cursor: quizState.chosen ? "default" : "pointer", fontSize: 14,
                        }}
                      >
                        {opt.def}
                      </button>
                    );
                  })}
                </div>
                {quizState.chosen ? (
                  <div style={{ marginTop: 16, display: "flex", gap: 8, justifyContent: "center" }}>
                    <button type="button" className="btn btn-primary btn-sm" onClick={startQuiz}>Next question <ArrowRight size={14} /></button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setQuizState(null)}>End quiz</button>
                  </div>
                ) : null}
              </>
            )}
          </div>
        ) : null}

        {mode === "context" ? (
          <div className="panel" style={{ maxWidth: 560, margin: "0 auto", padding: 24 }}>
            {!contextState ? (
              <div style={{ textAlign: "center" }}>
                <Sparkle size={28} />
                <h3 style={{ margin: "12px 0" }}>Vocabulary in context</h3>
                <p style={{ fontSize: 14, color: "#6b6560", marginBottom: 16 }}>Choose the word that best completes the sentence.</p>
                <button type="button" className="btn btn-primary" onClick={startContext}>Start <ArrowRight /></button>
              </div>
            ) : (
              <>
                <span className="mono-label">FILL IN THE BLANK</span>
                <p style={{ fontSize: 16, margin: "12px 0 16px", lineHeight: 1.5 }}>{contextState.blanked}</p>
                <div style={{ display: "grid", gap: 8 }}>
                  {contextState.options.map((opt) => {
                    const chosen = contextState.chosen === opt.word;
                    const isCorrect = opt.word === contextState.word.word;
                    let bg = "transparent";
                    if (contextState.chosen) {
                      if (isCorrect) bg = "rgba(34,139,34,0.12)";
                      else if (chosen) bg = "rgba(220,20,60,0.12)";
                    }
                    return (
                      <button
                        key={opt.word}
                        type="button"
                        disabled={!!contextState.chosen}
                        onClick={() => answerContext(opt)}
                        style={{ textAlign: "left", padding: 12, borderRadius: 10, border: "1px solid #ddd", background: bg, cursor: contextState.chosen ? "default" : "pointer", fontSize: 14 }}
                      >
                        {opt.word}
                      </button>
                    );
                  })}
                </div>
                {contextState.chosen ? (
                  <div style={{ marginTop: 16, display: "flex", gap: 8, justifyContent: "center" }}>
                    <button type="button" className="btn btn-primary btn-sm" onClick={startContext}>Next <ArrowRight size={14} /></button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setContextState(null)}>End</button>
                  </div>
                ) : null}
              </>
            )}
          </div>
        ) : null}

        {mode === "library" ? (
          <>
            <div className="bank-toolbar" style={{ marginBottom: 16 }}>
              <label className="search-box">
                <span style={{ fontSize: 14 }}>🔍</span>
                <input type="search" placeholder="Search words or definitions…" value={search} onChange={(e) => setSearch(e.target.value)} />
              </label>
              <span className="result-count"><strong>{filteredList.length}</strong> words</span>
            </div>
            <div className="bank-list">
              {filteredList.map((w) => {
                const state = getWordState(userId, w.word);
                return (
                  <article className="bank-q" key={w.word}>
                    <div className="bank-q-num" style={{ fontSize: 12 }}>{state.saved ? "★" : ""}</div>
                    <div className="bank-q-main">
                      <div className="bank-q-tags">
                        <strong style={{ fontSize: 16 }}>{w.word}</strong>
                        {state.saved ? <span className="status-pill status-correct">Saved</span> : null}
                        {state.streak >= 4 ? <span className="status-pill status-correct">Mastered</span> : null}
                      </div>
                      <p style={{ fontSize: 14, margin: "6px 0" }}>{w.def}</p>
                      <small style={{ color: "#6b6560" }}>{w.example}</small>
                    </div>
                    <div className="bank-q-actions">
                      <button type="button" className={`icon-btn${state.saved ? " is-on" : ""}`} onClick={() => toggleSave(w.word)} aria-label="Save word">
                        <Bookmark size={18} filled={state.saved} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
