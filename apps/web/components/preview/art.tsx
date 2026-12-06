// Hand-built inline SVG art for the Living Stage preview. No hooks: safe in server and client components.

const WOOD = "#5A3A22";
const WOOD_DK = "#3B2414";
const GOLD = "#C9A227";

/** Newari "aankhi jhyal" (carved lattice window) framing an image. */
export function AankhiJhyal({ src, alt, uid, fallback }: { src?: string | null; alt: string; uid: string; fallback?: string }) {
  const id = (s: string) => `${uid}-${s}`;
  // torana petals around the arch
  const petals = Array.from({ length: 11 }, (_, i) => {
    const a = (-170 + (i * 160) / 10) * (Math.PI / 180);
    return { x: 160 + Math.cos(a) * 74, y: 158 + Math.sin(a) * 74, r: (a * 180) / Math.PI + 90 };
  });
  return (
    <svg viewBox="0 0 320 440" role="img" aria-label={alt} className="ls-jhyal">
      <defs>
        <linearGradient id={id("wood")} x1="0" x2="1">
          <stop offset="0" stopColor="#4A2E1A" />
          <stop offset=".35" stopColor="#6B4529" />
          <stop offset=".7" stopColor={WOOD} />
          <stop offset="1" stopColor="#432817" />
        </linearGradient>
        <pattern id={id("lat")} width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill={WOOD} />
          <path d="M6 1.2 10.8 6 6 10.8 1.2 6Z" fill="#170d06" />
          <circle cx="6" cy="6" r="1.1" fill={GOLD} opacity=".55" />
          <circle cx="0" cy="0" r="1.3" fill={GOLD} opacity=".8" />
          <circle cx="12" cy="0" r="1.3" fill={GOLD} opacity=".8" />
          <circle cx="0" cy="12" r="1.3" fill={GOLD} opacity=".8" />
          <circle cx="12" cy="12" r="1.3" fill={GOLD} opacity=".8" />
        </pattern>
        <pattern id={id("bead")} width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r="2.2" fill={GOLD} />
        </pattern>
        <clipPath id={id("open")}>
          <path d="M72 368V160Q72 106 160 102Q248 106 248 160V368Z" />
        </clipPath>
        <radialGradient id={id("vig")} cx=".5" cy=".42" r=".7">
          <stop offset=".55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".55" />
        </radialGradient>
        <radialGradient id={id("stage")} cx=".5" cy=".2" r=".9">
          <stop offset="0" stopColor="#F2A900" stopOpacity=".55" />
          <stop offset=".45" stopColor="#C8102E" stopOpacity=".55" />
          <stop offset="1" stopColor="#0B0A0D" />
        </radialGradient>
      </defs>

      {/* cornice + lintel with extended "horns" */}
      <rect x="14" y="4" width="292" height="12" rx="2" fill={WOOD_DK} />
      <rect x="20" y="9" width="280" height="3" fill={`url(#${id("bead")})`} opacity=".9" />
      <path d="M0 18h320v28H0z" fill={`url(#${id("wood")})`} />
      <path d="M0 18q-6 14 6 28M320 18q6 14-6 28" stroke={GOLD} strokeWidth="2" fill="none" />
      <path d="M4 21h312M4 43h312" stroke={GOLD} strokeWidth="1.4" />
      {Array.from({ length: 13 }, (_, i) => (
        <g key={i} transform={`translate(${28 + i * 22} 32)`}>
          <ellipse rx="7" ry="4.2" fill={WOOD_DK} stroke={GOLD} strokeWidth="1" />
          <circle r="1.8" fill={GOLD} />
        </g>
      ))}

      {/* body */}
      <rect x="24" y="46" width="272" height="350" fill={`url(#${id("wood")})`} />
      <rect x="33" y="55" width="254" height="332" fill="none" stroke={GOLD} strokeWidth="1.6" />
      <rect x="39" y="61" width="242" height="320" fill="none" stroke={WOOD_DK} strokeWidth="2" />

      {/* side lattices (the "eyes") */}
      {[44, 256].map((x) => (
        <g key={x}>
          <rect x={x} y="104" width="20" height="264" fill={`url(#${id("lat")})`} />
          <rect x={x - 2} y="102" width="24" height="268" fill="none" stroke={GOLD} strokeWidth="1.4" />
        </g>
      ))}

      {/* the picture inside the window */}
      <g clipPath={`url(#${id("open")})`}>
        <rect x="72" y="100" width="176" height="270" fill={`url(#${id("stage")})`} />
        {src ? (
          <image href={src} x="72" y="100" width="176" height="270" preserveAspectRatio="xMidYMid slice" />
        ) : (
          <text x="160" y="262" textAnchor="middle" fontSize="88" fill="#F4ECDD" className="ls-dev" opacity=".9">
            {fallback ?? "मञ्च"}
          </text>
        )}
        <rect x="72" y="100" width="176" height="270" fill={`url(#${id("vig")})`} />
      </g>
      <path d="M72 368V160Q72 106 160 102Q248 106 248 160V368Z" fill="none" stroke={WOOD_DK} strokeWidth="7" />
      <path d="M72 368V160Q72 106 160 102Q248 106 248 160V368Z" fill="none" stroke={GOLD} strokeWidth="2.2" />

      {/* torana: petals + kirtimukha medallion */}
      {petals.map((p, i) => (
        <ellipse key={i} cx={p.x} cy={p.y} rx="4" ry="9" transform={`rotate(${p.r} ${p.x} ${p.y})`} fill={WOOD_DK} stroke={GOLD} strokeWidth="1" />
      ))}
      <circle cx="160" cy="76" r="11" fill={WOOD_DK} stroke={GOLD} strokeWidth="1.8" />
      <circle cx="160" cy="76" r="4" fill={GOLD} />
      {[54, 266].map((x) => (
        <g key={x}>
          <circle cx={x} cy="80" r="7" fill={WOOD_DK} stroke={GOLD} strokeWidth="1.2" />
          <circle cx={x} cy="80" r="2.4" fill={GOLD} />
        </g>
      ))}

      {/* sill */}
      <path d="M0 396h320v26H0z" fill={`url(#${id("wood")})`} />
      <path d="M4 399h312M4 419h312" stroke={GOLD} strokeWidth="1.4" />
      <path d="M0 396q-6 14 6 26M320 396q6 14-6 26" stroke={GOLD} strokeWidth="2" fill="none" />
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i} transform={`translate(${32 + i * 32} 409)`}>
          <circle r="5.5" fill={WOOD_DK} stroke={GOLD} strokeWidth="1" />
          <path d="M0-5.5V5.5M-5.5 0H5.5" stroke={GOLD} strokeWidth=".8" />
        </g>
      ))}
      <rect x="14" y="424" width="292" height="12" rx="2" fill={WOOD_DK} />
      <rect x="20" y="428.5" width="280" height="3" fill={`url(#${id("bead")})`} opacity=".9" />
    </svg>
  );
}

/** Lakhey mask whose golden eyes blink (lids animate via .ls-lid). */
export function LakheyMask({ size = 96 }: { size?: number }) {
  const mane = Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2;
    const r = i % 2 ? 46 : 58;
    return `${(60 + Math.cos(a) * r).toFixed(1)},${(62 + Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 120 124" width={size} height={size} aria-hidden className="ls-lakhey">
      <polygon points={mane} fill="#7A0A12" />
      <polygon points={mane} fill="none" stroke={GOLD} strokeWidth="1" opacity=".6" />
      <ellipse cx="60" cy="66" rx="37" ry="39" fill="#C8102E" />
      {/* crown */}
      <path d="M33 34q27-18 54 0l-4 7q-23-12-46 0z" fill={GOLD} />
      {[42, 51, 60, 69, 78].map((x) => <circle key={x} cx={x} cy={x === 60 ? 26 : 30} r="3" fill={GOLD} />)}
      {/* brows */}
      <path d="M32 50q12-12 24-2M64 48q12-10 24 2" stroke="#160606" strokeWidth="5" strokeLinecap="round" fill="none" />
      {/* eyes + lids */}
      {[45, 75].map((x) => (
        <g key={x}>
          <circle cx={x} cy="60" r="10.5" fill={GOLD} stroke="#3a0a0a" strokeWidth="2" />
          <circle cx={x} cy="60" r="4.3" fill="#160606" />
          <circle cx={x + 1.5} cy="58.5" r="1.3" fill="#fff" />
          <ellipse className="ls-lid" cx={x} cy="60" rx="11.5" ry="11.5" fill="#A50D25" />
        </g>
      ))}
      {/* nose */}
      <path d="M52 76q8-8 16 0q-8 6-16 0z" fill="#8E0B1F" />
      {/* mouth + fangs */}
      <path d="M38 88q22 20 44 0q-22 6-44 0z" fill="#3a0606" />
      <path d="M42 89l4 10 3-9zM78 89l-4 10-3-9z" fill="#FBF6EC" />
      <path d="M52 92h16" stroke="#FBF6EC" strokeWidth="3" strokeDasharray="3 1.5" />
      <circle cx="32" cy="80" r="4" fill="#F2A900" opacity=".8" />
      <circle cx="88" cy="80" r="4" fill="#F2A900" opacity=".8" />
    </svg>
  );
}

/** Sayapatri (marigold) flower. */
export function Marigold({ on, size = 40 }: { on: boolean; size?: number }) {
  const ring = (n: number, r: number, rx: number, ry: number, color: string, off = 0) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i * 360) / n + off;
      return <ellipse key={`${r}-${i}`} cx="20" cy={20 - r} rx={rx} ry={ry} fill={on ? color : "none"} stroke={on ? "#9A4A00" : "currentColor"} strokeWidth={on ? 0.4 : 0.9} transform={`rotate(${a} 20 20)`} />;
    });
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden className="ls-marigold">
      {ring(14, 11, 4.2, 7, "#E8590C")}
      {ring(12, 7.5, 3.6, 5.6, "#F2A900", 15)}
      {ring(10, 4.2, 2.8, 4, "#FFC93C", 8)}
      <circle cx="20" cy="20" r="3" fill={on ? "#B35C00" : "none"} stroke="currentColor" strokeWidth={on ? 0 : 0.9} />
    </svg>
  );
}

/** Mithila-style line border, used only on section dividers. */
export function MithilaDivider({ color = "currentColor", uid }: { color?: string; uid: string }) {
  return (
    <svg className="ls-mithila" width="100%" height="26" aria-hidden style={{ color }}>
      <defs>
        <pattern id={`${uid}-m`} width="32" height="26" patternUnits="userSpaceOnUse">
          <path d="M0 3h32M0 23h32" stroke="currentColor" strokeWidth="1.3" />
          <path d="M0 6h32M0 20h32" stroke="currentColor" strokeWidth=".6" />
          <path d="M2 20 9 9l7 11M18 6l7 11 7-11" fill="none" stroke="currentColor" strokeWidth="1.1" />
          <path d="M5 20 9 13l4 7M21 6l4 7 4-7" fill="none" stroke="currentColor" strokeWidth=".7" />
          <circle cx="16" cy="13" r="1.6" fill="currentColor" />
          <circle cx="0" cy="13" r="1.6" fill="currentColor" />
          <circle cx="32" cy="13" r="1.6" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="26" fill={`url(#${uid}-m)`} />
    </svg>
  );
}

/** Small nav icons drawn for the theme. */
const NAV_PATHS: Record<string, string> = {
  // three-tier pagoda
  home: "M12 2.5 6 6.5h12zM7.5 6.5 4 10.5h16l-3.5-4M6 10.5 3 14.5h18l-3-4M6.5 14.5V21h11v-6.5M10.5 21v-4h3v4",
  // curtained stage arch
  stage: "M3 4h18M4 4v16M20 4v16M4 4c1 6 3 9 5 10M20 4c-1 6-3 9-5 10M2.5 20h19M9 14h6",
  // prayer flags on a string
  events: "M2 5c6 3 14 3 20 0M5 6.3v6l3 -1.5 3 1.5V7.2M13 7.2v5l3-1.5 3 1.5V6.3M4 21l3-8M20 21l-3-8",
  // marigold
  rate: "M12 12m-2.4 0a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0M12 4.5c1.6 1.4 1.6 3.2 0 5c-1.6-1.8-1.6-3.6 0-5M12 19.5c1.6-1.4 1.6-3.2 0-5c-1.6 1.8-1.6 3.6 0 5M4.5 12c1.4-1.6 3.2-1.6 5 0c-1.8 1.6-3.6 1.6-5 0M19.5 12c-1.4-1.6-3.2-1.6-5 0c1.8 1.6 3.6 1.6 5 0M6.7 6.7c2.1-.1 3.4 1.2 3.4 3.4c-2.2 0-3.5-1.3-3.4-3.4M17.3 17.3c-2.1.1-3.4-1.2-3.4-3.4c2.2 0 3.5 1.3 3.4 3.4M17.3 6.7c.1 2.1-1.2 3.4-3.4 3.4c0-2.2 1.3-3.5 3.4-3.4M6.7 17.3c-.1-2.1 1.2-3.4 3.4-3.4c0 2.2-1.3 3.5-3.4 3.4",
  // theatre mask
  me: "M5 4h14v7a7 7 0 0 1-14 0zM8.5 9.5h2M13.5 9.5h2M9 14c1.8 1.6 4.2 1.6 6 0",
  more: "M4 7h16M4 12h16M4 17h10",
  sun: "M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8",
  moon: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5",
  auto: "M12 3a9 9 0 1 0 0 18zM12 3a9 9 0 0 1 0 18",
  close: "M6 6l12 12M18 6 6 18",
  heart: "M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10",
  arrow: "M5 12h14M13 6l6 6-6 6",
};

export function Icon({ name, className = "" }: { name: keyof typeof NAV_PATHS | string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className={`ls-icon ${className}`} aria-hidden>
      <path d={NAV_PATHS[name]} />
    </svg>
  );
}
