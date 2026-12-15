import { useId } from "react";

// The $MADNESS mark: a bracket feeding into a basketball, on an ink tile. Drawn by us;
// brand/render.js draws the same artwork for the PNG logo, icons and banners.
export default function Badge({ size = 48, className = "" }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} className={className} aria-hidden="true">
      <defs>
        <clipPath id={`${id}-ball`}>
          <circle cx="128" cy="100" r="50" />
        </clipPath>
      </defs>
      <rect x="4" y="4" width="192" height="192" rx="46" fill="#14151c" />
      <g fill="none" stroke="#d4ff3a" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round">
        <path d="M28 52H60V148H28" />
        <path d="M60 100H80" />
      </g>
      <circle cx="128" cy="100" r="50" fill="#ff5b1a" />
      <g clipPath={`url(#${id}-ball)`} fill="none" stroke="#14151c" strokeWidth="7" strokeLinecap="round">
        <path d="M128 46V154" />
        <path d="M74 100H182" />
        <path d="M94 58C110 74 115 88 115 100S110 126 94 142" />
        <path d="M162 58C146 74 141 88 141 100S146 126 162 142" />
      </g>
      <circle cx="128" cy="100" r="50" fill="none" stroke="#14151c" strokeWidth="6" />
    </svg>
  );
}
