import { useMemo } from "react";

const SHADES = ["#f7a1bb", "#f48aa9", "#fbc2d2", "#ee6f95"];

export function Heart({ size = 24, className = "" }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 21s-7.5-4.6-9.6-9.2C.9 8.5 2.9 4.5 6.6 4.5c2.1 0 3.7 1.2 5.4 3.1 1.7-1.9 3.3-3.1 5.4-3.1 3.7 0 5.7 4 4.2 7.3C19.5 16.4 12 21 12 21z"
      />
    </svg>
  );
}

/** Slow floating hearts behind everything. Decorative only. */
export function Hearts() {
  const hearts = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        color: SHADES[i % SHADES.length],
        left: Math.random() * 100,
        size: 10 + Math.random() * 18,
        duration: 16 + Math.random() * 16,
        delay: -Math.random() * 30,
      })),
    [],
  );
  return (
    <div className="hearts" aria-hidden="true">
      {hearts.map((h, i) => (
        <span
          key={i}
          style={{
            left: `${h.left}%`,
            color: h.color,
            animationDuration: `${h.duration}s`,
            animationDelay: `${h.delay}s`,
          }}
        >
          <Heart size={h.size} />
        </span>
      ))}
    </div>
  );
}
