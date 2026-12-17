import { Link } from "react-router-dom";
import Logo from "./Logo.jsx";
import { ArrowUpRight } from "./Icons.jsx";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-top">
        <div className="footer-brand">
          <Logo light />
          <p>A focused practice studio for the digital SAT. Exam-format questions, full-length adaptive exams, and a leaderboard that keeps an honest score.</p>
          <p className="footer-stamp">INDEPENDENT · FREE TO USE · NO ACCOUNT</p>
        </div>
        <div className="footer-cols">
          <div>
            <h3>Practice</h3>
            <Link to="/question-bank">Question bank</Link>
            <Link to="/practice?mode=quick&count=10">Quick set</Link>
            <Link to="/exams">Exam room</Link>
            <Link to="/leaderboard">Leaderboard</Link>
          </div>
          <div>
            <h3>Official sources</h3>
            <a href="https://satsuite.collegeboard.org/practice/student-question-bank" target="_blank" rel="noreferrer">
              Student Question Bank <ArrowUpRight size={13} />
            </a>
            <a href="https://bluebook.app.collegeboard.org/" target="_blank" rel="noreferrer">
              Bluebook practice <ArrowUpRight size={13} />
            </a>
            <a href="https://satsuite.collegeboard.org/sat" target="_blank" rel="noreferrer">
              SAT Suite overview <ArrowUpRight size={13} />
            </a>
          </div>
        </div>
      </div>
      <div className="footer-mega" aria-hidden="true">
        Redline
      </div>
      <div className="container footer-bottom">
        <p>© {new Date().getFullYear()} Redline SAT. Independent study tool.</p>
        <p>
          SAT® is a trademark of College Board. Redline SAT is not affiliated with or endorsed by College Board. Original questions follow
          the digital SAT format. Licensed College Board questions appear only when a licensed pack is loaded. Score estimates are for
          practice only.
        </p>
      </div>
    </footer>
  );
}
