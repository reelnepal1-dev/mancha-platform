"use client";

import { useState } from "react";

/** Five tappable stars. `value` is this phone's rating; `onRate` saves a new one. */
export function Stars({ value, onRate, size = 28, label }: { value?: number; onRate?: (n: number) => void; size?: number; label: string }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value || 0;
  return (
    <div className="flex items-center gap-0.5" role="radiogroup" aria-label={label} onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} / 5`}
          disabled={!onRate}
          onMouseEnter={() => onRate && setHover(n)}
          onClick={() => onRate?.(n)}
          className="p-0.5 transition active:scale-90 disabled:cursor-default"
        >
          <svg viewBox="0 0 24 24" width={size} height={size} className={n <= shown ? "text-primary" : "text-white/15"} fill="currentColor">
            <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" />
          </svg>
        </button>
      ))}
    </div>
  );
}

/** Small read-only average, e.g. "★ 4.3 (12)". */
export function AvgBadge({ avg, count, tone = "primary" }: { avg: number | null; count: number; tone?: "primary" | "violet" }) {
  if (!count || avg === null) return null;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${tone === "primary" ? "bg-primary/15 text-primary" : "bg-violet/20 text-violet"}`}>
      ★ {avg.toFixed(1)} <span className="font-normal opacity-70">({count})</span>
    </span>
  );
}
