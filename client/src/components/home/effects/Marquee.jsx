export default function Marquee({ items, renderItem, className = "" }) {
  const doubled = [...items, ...items];
  return (
    <div className={`marquee-pause overflow-hidden ${className}`}>
      <div className="marquee-track">
        {doubled.map((item, i) => (
          <div key={i} className="shrink-0">
            {renderItem(item, i)}
          </div>
        ))}
      </div>
    </div>
  );
}
