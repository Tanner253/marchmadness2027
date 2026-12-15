import { useId } from "react";

// The $MADNESS badge: a round seal with a basketball over a spotlit hardwood court, the ticker and
// 2027. Drawn by us; brand/render.js draws the same artwork for the PNG logo, icons and banners.
export default function Badge({ size = 48, className = "" }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} className={className} aria-hidden="true">
      <defs>
        <path id={`${id}-top`} d="M 38 100 A 62 62 0 0 1 162 100" />
        <path id={`${id}-bot`} d="M 30 100 A 70 70 0 0 0 170 100" />
        <clipPath id={`${id}-disc`}>
          <circle cx="100" cy="100" r="52" />
        </clipPath>
        <clipPath id={`${id}-ball`}>
          <circle cx="100" cy="98" r="29" />
        </clipPath>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.1" r="0.8">
          <stop offset="0" stopColor="#fff1d6" stopOpacity="0.5" />
          <stop offset="1" stopColor="#fff1d6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-shade`} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffb25a" />
          <stop offset="0.55" stopColor="#e2702a" />
          <stop offset="1" stopColor="#9c3f12" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="96" fill="#ffa62b" stroke="#070b14" strokeWidth="4" />
      <circle cx="100" cy="100" r="86" fill="#111a2e" stroke="#070b14" strokeWidth="3" />
      <text fontFamily="var(--ff-display), Impact, sans-serif" fontSize="20" letterSpacing="2.6" fill="#ffa62b">
        <textPath href={`#${id}-top`} startOffset="50%" textAnchor="middle">
          $MADNESS
        </textPath>
      </text>
      <text fontFamily="var(--ff-display), Impact, sans-serif" fontSize="17" letterSpacing="5" fill="#f6f3ec">
        <textPath href={`#${id}-bot`} startOffset="50%" textAnchor="middle" dominantBaseline="hanging">
          2027
        </textPath>
      </text>
      <circle cx="30" cy="100" r="3.2" fill="#ffa62b" />
      <circle cx="170" cy="100" r="3.2" fill="#ffa62b" />
      <circle cx="100" cy="100" r="55" fill="#f6f3ec" stroke="#070b14" strokeWidth="3" />
      <g clipPath={`url(#${id}-disc)`}>
        <rect x="40" y="40" width="120" height="120" fill="#8f5a2c" />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
          <rect key={i} x="40" y={40 + i * 10} width="120" height="10" fill={i % 2 ? "#7a4a22" : "#9c6534"} />
        ))}
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
          <rect key={`s${i}`} x={46 + ((i * 37) % 100)} y={40 + i * 10} width="1.2" height="10" fill="#4a2c16" opacity="0.6" />
        ))}
        {/* The free-throw lane and circle along the bottom. */}
        <path d="M72 160V136h56v24" fill="#c8323c" opacity="0.55" />
        <path d="M72 160V136h56v24" fill="none" stroke="#f6f3ec" strokeWidth="2" opacity="0.8" />
        <circle cx="100" cy="136" r="16" fill="none" stroke="#f6f3ec" strokeWidth="2" opacity="0.8" />
        <circle cx="100" cy="100" r="52" fill={`url(#${id}-glow)`} />
      </g>
      <ellipse cx="102" cy="131" rx="22" ry="4.5" fill="#070b14" opacity="0.4" />
      <circle cx="100" cy="98" r="29" fill={`url(#${id}-shade)`} stroke="#070b14" strokeWidth="3" />
      <g clipPath={`url(#${id}-ball)`} fill="none" stroke="#2a1206" strokeWidth="2.6" strokeLinecap="round">
        <path d="M100 66v64" />
        <path d="M68 98h64" />
        <path d="M78 72c10 8 14 17 14 26s-4 18-14 26" />
        <path d="M122 72c-10 8-14 17-14 26s4 18 14 26" />
      </g>
      <path d="M84 80a20 20 0 0 1 14-7" fill="none" stroke="#fff1d6" strokeWidth="3" strokeLinecap="round" opacity="0.45" />
    </svg>
  );
}
