import { useState, useRef } from "react";

function offsetInContainer(container, node, offset) {
  const range = document.createRange();
  range.selectNodeContents(container);
  range.setEnd(node, offset);
  return range.toString().length;
}

export default function HighlightableText({ text, className = "" }) {
  const [ranges, setRanges] = useState([]);
  const ref = useRef(null);

  function addRange(start, end) {
    if (start === end) return;
    const s = Math.min(start, end);
    const e = Math.max(start, end);
    setRanges((prev) => {
      const filtered = prev.filter((r) => !(r.end > s && r.start < e));
      return [...filtered, { start: s, end: e }].sort((a, b) => a.start - b.start);
    });
  }

  function removeRange(range) {
    setRanges((prev) => prev.filter((r) => !(r.start === range.start && r.end === range.end)));
  }

  function handleMouseUp() {
    const sel = window.getSelection();
    const container = ref.current;
    if (!sel || sel.isCollapsed || !container) return;
    if (!container.contains(sel.anchorNode) || !container.contains(sel.focusNode)) return;
    const start = offsetInContainer(container, sel.anchorNode, sel.anchorOffset);
    const end = offsetInContainer(container, sel.focusNode, sel.focusOffset);
    addRange(start, end);
    sel.removeAllRanges();
  }

  function handleContextMenu(e) {
    const sel = window.getSelection();
    const container = ref.current;
    if (sel && !sel.isCollapsed && container && container.contains(sel.anchorNode) && container.contains(sel.focusNode)) {
      e.preventDefault();
      const start = offsetInContainer(container, sel.anchorNode, sel.anchorOffset);
      const end = offsetInContainer(container, sel.focusNode, sel.focusOffset);
      addRange(start, end);
      sel.removeAllRanges();
    }
  }

  const parts = [];
  let cursor = 0;
  const sorted = [...ranges].sort((a, b) => a.start - b.start);
  for (const r of sorted) {
    if (r.start > cursor) parts.push(text.slice(cursor, r.start));
    parts.push(
      <mark
        key={`${r.start}-${r.end}`}
        className="hl-text"
        onContextMenu={(e) => {
          e.preventDefault();
          e.stopPropagation();
          removeRange(r);
        }}
      >
        {text.slice(r.start, r.end)}
      </mark>
    );
    cursor = r.end;
  }
  if (cursor < text.length) parts.push(text.slice(cursor));

  return (
    <span
      ref={ref}
      className={`hl-wrap ${className}`}
      onMouseUp={handleMouseUp}
      onContextMenu={handleContextMenu}
    >
      {parts}
    </span>
  );
}
