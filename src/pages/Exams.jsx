import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Asterisk, Clock, Flag } from "../components/Icons.jsx";
import { EXAM_FORMS, EXAM_MODULES, questions } from "../data/index.js";

export default function Exams() {
  const rwCount = questions.filter((q) => q.section === "rw").length;
  const mathCount = questions.filter((q) => q.section === "math").length;

  return (
    <div className="page exams-page">
      <section className="page-head exams-head">
        <div className="container exams-head-grid">
          <div>
            <p className="eyebrow"><span>THE EXAM ROOM</span> Full-length · Timed · Adaptive</p>
            <h1>98 questions.<br />134 minutes.<br /><em>No place to hide.</em></h1>
            <p className="exams-lede">
              Sit the digital SAT in order. Two Reading &amp; Writing modules, a ten-minute break, two Math modules. The second
              module in each section changes with your first. When the clock hits zero, the module closes.
            </p>
            <div className="exams-head-actions">
              <a className="btn btn-primary btn-lg" href="#exam-forms">
                Choose a form <ArrowRight />
              </a>
              <Link className="btn btn-outline btn-lg" to="/question-bank">
                Warm up in the bank <ArrowUpRight />
              </Link>
            </div>
          </div>
          <div className="exams-poster" aria-hidden="true">
            <div className="exams-poster-top">
              <span>TOTAL TEST TIME</span>
              <span>SAT FORMAT</span>
            </div>
            <strong>134<span>:</span>00</strong>
            <div className="exams-poster-bottom">
              <div><b>54</b><small>R&amp;W questions</small></div>
              <div><b>44</b><small>Math questions</small></div>
              <div><b>10</b><small>minute break</small></div>
            </div>
            <Asterisk size={96} strokeWidth={2} />
          </div>
        </div>
      </section>

      <section className="exam-forms-section" id="exam-forms">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><span>01</span> Pick a form</p>
              <h2>Three forms. <em>Same rules.</em></h2>
            </div>
            <div className="heading-side">
              <p>
                Each form draws a different mix of questions from the bank. All three follow the same module order, timing, and adaptive
                routing. You can sit them in any order.
              </p>
            </div>
          </div>

          <div className="exam-form-list">
            {EXAM_FORMS.map((form, i) => (
              <article className="exam-form-card" key={form.id}>
                <div className="exam-form-index" aria-hidden="true">0{i + 1}</div>
                <div className="exam-form-main">
                  <div className="exam-form-meta">
                    <span className="mono-label">{form.code}</span>
                    <span className="diff diff-type">ADAPTIVE</span>
                  </div>
                  <h3>{form.name}</h3>
                  <p>{form.note}</p>
                </div>
                <ul className="exam-form-specs">
                  <li><strong>98</strong><span>questions</span></li>
                  <li><strong>134</strong><span>minutes</span></li>
                  <li><strong>400–1600</strong><span>estimated score</span></li>
                </ul>
                <Link className="btn btn-primary exam-form-btn" to={`/exam/${form.id}`}>
                  Begin {form.name} <ArrowRight />
                </Link>
              </article>
            ))}
          </div>

          <p className="exam-forms-note">
            <Asterisk size={16} strokeWidth={2.6} /> Forms are original practice exams written in the digital SAT format. They are not
            released College Board exams.
          </p>
        </div>
      </section>

      <section className="exam-anatomy">
        <div className="container exam-anatomy-grid">
          <div>
            <p className="eyebrow eyebrow-light"><span>02</span> The shape of the exam</p>
            <h2>Know the clock <em>before it starts.</em></h2>
            <p className="exam-anatomy-lede">
              Standard timing is shown below. Every form can also be taken in Sprint mode: eight minutes per module and a one-minute
              break, so you get the full route in about 33 minutes.
            </p>
            <div className="exam-rules-list">
              <div>
                <span className="rule-num">A</span>
                <p><strong>One module at a time.</strong> Once you submit a module, you cannot go back to it. Check flagged questions before the timer ends.</p>
              </div>
              <div>
                <span className="rule-num">B</span>
                <p><strong>Module 2 adapts.</strong> Score at least 60% on Module 1 and you route to the higher Module 2. Below that, you get the foundation route.</p>
              </div>
              <div>
                <span className="rule-num">C</span>
                <p><strong>Your score is an estimate.</strong> Reading &amp; Writing and Math each scale from 200 to 800. Only College Board issues an official SAT score.</p>
              </div>
            </div>
          </div>

          <div className="exam-structure-card">
            <div className="structure-head">
              <span className="mono-label">STANDARD TIMING</span>
              <Clock size={20} />
            </div>
            <div className="structure-table" role="table" aria-label="Exam structure">
              <div className="structure-row structure-row-head" role="row">
                <span role="columnheader">Module</span>
                <span role="columnheader">Questions</span>
                <span role="columnheader">Time</span>
              </div>
              {EXAM_MODULES.map((mod) => (
                <div className={`structure-row${mod.key === "break" ? " is-break" : ""}`} role="row" key={mod.key}>
                  <span role="cell">
                    {mod.key === "break" ? <Flag size={15} /> : null}
                    {mod.label}
                  </span>
                  <span role="cell">{mod.key === "break" ? "—" : mod.count}</span>
                  <span role="cell">{mod.minutes} min</span>
                </div>
              ))}
              <div className="structure-row structure-row-total" role="row">
                <span role="cell">Total</span>
                <span role="cell">98</span>
                <span role="cell">134 min + 10</span>
              </div>
            </div>
            <div className="structure-foot">
              <span><strong>{rwCount}</strong> R&amp;W in the bank</span>
              <span><strong>{mathCount}</strong> Math in the bank</span>
            </div>
          </div>
        </div>
      </section>

      <section className="exam-prep">
        <div className="container exam-prep-grid">
          <div className="exam-prep-copy">
            <p className="eyebrow"><span>03</span> Before you start</p>
            <h2>Set up like it is <em>the real thing.</em></h2>
          </div>
          <div className="exam-prep-steps">
            <div>
              <span className="step-num">01</span>
              <h3>Clear the desk</h3>
              <p>Paper for scratch work, a pen, water. Put your phone in another room.</p>
            </div>
            <div>
              <span className="step-num">02</span>
              <h3>Pick your pace</h3>
              <p>Use Standard for a full sitting, or Sprint when you want the same route in half an hour.</p>
            </div>
            <div>
              <span className="step-num">03</span>
              <h3>Finish the set</h3>
              <p>Results show your estimated score, every domain, and a review of all 98 questions.</p>
            </div>
          </div>
        </div>
        <div className="container exam-official-note">
          <p>
            <strong>Want the official app?</strong> College Board&rsquo;s{" "}
            <a href="https://bluebook.app.collegeboard.org/" target="_blank" rel="noreferrer">Bluebook <ArrowUpRight size={13} /></a>{" "}
            has official full-length practice tests, and the{" "}
            <a href="https://satsuite.collegeboard.org/practice/student-question-bank" target="_blank" rel="noreferrer">Student Question Bank <ArrowUpRight size={13} /></a>{" "}
            has released questions. Use Redline for extra reps and score tracking.
          </p>
        </div>
      </section>
    </div>
  );
}
