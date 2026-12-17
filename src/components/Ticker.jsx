export default function Ticker({ items, tone = "red" }) {
  const row = [...items, ...items, ...items, ...items];
  return (
    <div className={`ticker ticker-${tone}`} aria-hidden="true">
      <div className="ticker-track">
        {row.map((item, i) => (
          <span className="ticker-item" key={`${item}-${i}`}>
            {item}
            <i className="ticker-sep" />
          </span>
        ))}
      </div>
    </div>
  );
}
