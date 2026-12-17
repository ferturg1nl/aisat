import { Link } from "react-router-dom";
import { ArrowRight, Lock, Sparkle } from "./Icons.jsx";

export default function AccountGate({ title, text, next = "diagnostic" }) {
  return (
    <div className="page gate-page">
      <div className="container gate-wrap">
        <div className="panel gate-card">
          <span className="gate-icon"><Lock size={24} /></span>
          <span className="mono-label">Account required</span>
          <h1>{title}</h1>
          <p>{text}</p>
          <ul className="gate-list">
            <li><Sparkle size={16} /> 35-minute diagnostic with an estimated SAT score</li>
            <li><Sparkle size={16} /> A study plan built from your weakest domains</li>
            <li><Sparkle size={16} /> Score history and progress saved to your account</li>
          </ul>
          <div className="gate-actions">
            <Link className="btn btn-primary btn-lg" to="/signup">
              Create free account <ArrowRight />
            </Link>
            <Link className="btn btn-outline btn-lg" to="/login" state={{ next }}>
              Log in
            </Link>
          </div>
          <p className="gate-fine">No card. No ads. Your account is stored in this browser for this version of the site.</p>
        </div>
      </div>
    </div>
  );
}
