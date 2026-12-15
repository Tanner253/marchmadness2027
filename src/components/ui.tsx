// Small shared building blocks for the bracket-sheet look. Use these instead of one-off styles.

// Page-width container used by every section.
export function Wrap({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-7xl px-4 sm:px-6 ${className}`}>{children}</div>;
}

// Corner tab: a small notch in a card's top corner, like a bracket slot's seed tab. Parent must be `relative`.
export function Pylon({ color = "var(--color-hoop)" }: { color?: string }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute right-0 top-0 h-4 w-4 border-b-2 border-l-2 border-ink"
      style={{ background: color }}
    />
  );
}

// Pulsing "live" dot.
export function LiveDot({ color = "var(--color-hoop)" }: { color?: string }) {
  return <span aria-hidden="true" className="inline-block h-2.5 w-2.5 animate-pulse-dot rounded-full" style={{ background: color }} />;
}

// Small uppercase label used above numbers.
export function Label({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`font-narrow text-[12px] font-bold uppercase tracking-[0.08em] ${className}`}>{children}</div>;
}

// Stat card. tone picks the fill: card (white), ink (dark, highlighter numbers), hoop, volt, cobalt.
const TONES = {
  card: { box: "bg-card text-ink", value: "", label: "text-ink/60" },
  ink: { box: "bg-ink text-card", value: "text-volt", label: "text-card/60" },
  hoop: { box: "bg-hoop text-ink", value: "", label: "text-ink/70" },
  volt: { box: "bg-volt text-ink", value: "", label: "text-ink/65" },
  cobalt: { box: "bg-cobalt text-card", value: "", label: "text-card/70" },
} as const;
export type Tone = keyof typeof TONES;

export function StatBlock({
  label,
  value,
  sub,
  tone = "card",
  className = "",
  valueClass = "text-[clamp(28px,4vw,44px)]",
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  sub?: React.ReactNode;
  tone?: Tone;
  className?: string;
  valueClass?: string;
}) {
  const t = TONES[tone];
  return (
    <div className={`relative overflow-hidden rounded-2xl border-2 border-ink p-4 shadow-hard ${t.box} ${className}`}>
      <Label className={t.label}>{label}</Label>
      <div className={`mt-1 font-display font-extrabold leading-tight tracking-[-0.03em] tabular-nums ${t.value} ${valueClass}`}>{value}</div>
      {sub && <div className="mt-1 font-narrow text-sm font-bold uppercase tracking-[0.06em] opacity-80">{sub}</div>}
    </div>
  );
}

// Segmented control (Table | Cards, Past | Upcoming …).
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { v: T; l: React.ReactNode }[];
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-full border-2 border-ink bg-card p-1 shadow-hard-sm">
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          onClick={() => onChange(o.v)}
          aria-pressed={value === o.v}
          className={`rounded-full px-4 py-1.5 font-narrow text-sm font-bold uppercase tracking-[0.06em] transition sm:px-6 ${
            value === o.v ? "bg-ink text-volt" : "text-ink/70 hover:bg-paper-2 hover:text-ink"
          }`}
        >
          {o.l}
        </button>
      ))}
    </div>
  );
}

// A slot chip in the bracket style: a small boxed label, e.g. kickers and info chips.
export function Chip({ children, tone = "card", className = "" }: { children: React.ReactNode; tone?: "card" | "ink" | "volt" | "hoop"; className?: string }) {
  const t = { card: "bg-card text-ink", ink: "bg-ink text-volt", volt: "bg-volt text-ink", hoop: "bg-hoop text-ink" }[tone];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1 font-narrow text-[13px] font-bold uppercase tracking-[0.06em] ${t} ${className}`}>
      {children}
    </span>
  );
}

// A handwritten margin note in marker.
export function Note({ children, className = "", color = "var(--color-hoop-deep)" }: { children: React.ReactNode; className?: string; color?: string }) {
  return (
    <span className={`inline-block font-hand text-lg leading-tight ${className}`} style={{ color }}>
      {children}
    </span>
  );
}
