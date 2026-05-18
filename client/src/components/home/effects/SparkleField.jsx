import { useMemo } from "react";

export default function SparkleField({ count = 28, className = "" }) {
  const sparkles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const sizes = [2, 3, 3, 4, 5, 6];
        const size = sizes[i % sizes.length];
        return {
          id: i,
          top: Math.random() * 100,
          left: Math.random() * 100,
          size,
          delay: Math.random() * 3,
          duration: 2.5 + Math.random() * 3,
        };
      }),
    [count]
  );

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {sparkles.map((s) => (
        <span
          key={s.id}
          className="sparkle-dot"
          style={{
            top: `${s.top}%`,
            left: `${s.left}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
