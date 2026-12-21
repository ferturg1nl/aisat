import { useEffect, useRef } from "react";
import { Close } from "./Icons.jsx";

const DESMOS_SRC = "https://www.desmos.com/api/v1.9/calculator.js?apiKey=dcb31709b452b1cf9dc26972add0fda6";

export function DesmosCalculator({ onClose, inline = false }) {
  const containerRef = useRef(null);
  const calcRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    function init() {
      if (cancelled || !containerRef.current || !window.Desmos) return;
      calcRef.current = window.Desmos.GraphingCalculator(containerRef.current, {
        keypad: true,
        expressions: true,
        settingsMenu: true,
        zoomButtons: true,
        lockViewport: false,
      });
    }
    if (window.Desmos) {
      init();
    } else {
      const existing = document.querySelector(`script[src="${DESMOS_SRC}"]`);
      if (existing) {
        existing.addEventListener("load", init);
      } else {
        const script = document.createElement("script");
        script.src = DESMOS_SRC;
        script.async = true;
        script.onload = init;
        document.head.appendChild(script);
      }
    }
    return () => {
      cancelled = true;
      try {
        calcRef.current?.destroy();
      } catch {
        // ignore
      }
      calcRef.current = null;
    };
  }, []);

  const body = (
    <>
      <div className="desmos-head">
        <div>
          <span className="mono-label">GRAPHING TOOL</span>
          <h2 id="desmos-title">Desmos calculator</h2>
        </div>
        <button type="button" className="modal-close modal-close-inline" aria-label="Close Desmos" onClick={onClose}><Close /></button>
      </div>
      <div className="desmos-container" ref={containerRef} />
      <p className="desmos-note">Graph functions, solve equations, and check your work. Runs in your browser.</p>
    </>
  );

  if (inline) {
    return (
      <div className="desmos-panel" role="region" aria-label="Desmos calculator">
        {body}
      </div>
    );
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal desmos-modal" role="dialog" aria-modal="true" aria-labelledby="desmos-title">
        {body}
      </div>
    </div>
  );
}

export default DesmosCalculator;
