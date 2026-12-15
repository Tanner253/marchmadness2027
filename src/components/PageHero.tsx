import { Wrap } from "./ui";

// Top of every inner page: a big title on graph paper, an accent blob and a bracket drawn in the corner.
const ACCENTS = {
  hoop: "var(--color-hoop)",
  volt: "var(--color-volt)",
  cobalt: "var(--color-cobalt)",
} as const;

export default function PageHero({
  variant = "volt",
  kicker,
  title,
  subtitle,
  children,
  aside,
  titleClass = "text-[clamp(48px,9vw,124px)]",
}: {
  variant?: keyof typeof ACCENTS;
  kicker?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
  aside?: React.ReactNode;
  titleClass?: string;
}) {
  const accent = ACCENTS[variant];
  return (
    <section className="relative overflow-hidden border-b-2 border-ink">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -right-24 -top-28 h-[380px] w-[380px] rounded-full border-2 border-ink opacity-90" style={{ background: accent }} />
        <svg viewBox="0 0 240 200" className={`absolute -right-6 bottom-4 w-[300px] text-ink/25 ${aside ? "hidden" : "hidden md:block"}`} fill="none" stroke="currentColor" strokeWidth="3">
          <path d="M0 20h60v40H0M60 40h50M0 100h60v40H0M60 120h50M110 40v80M110 80h60M170 80v-0M0 170h60" />
          <path d="M170 60h70v40h-70z" strokeDasharray="6 6" />
        </svg>
      </div>
      <Wrap className="relative grid gap-8 py-12 sm:py-16 lg:grid-cols-[1fr_auto] lg:items-end">
        <div className="min-w-0">
          {kicker && (
            <div className="inline-flex rounded-full border-2 border-ink bg-card px-3 py-1 font-narrow text-sm font-bold uppercase tracking-[0.06em]">
              {kicker}
            </div>
          )}
          <h1 className={`mt-4 break-words font-display font-extrabold leading-[0.88] tracking-[-0.045em] ${titleClass}`}>{title}</h1>
          {subtitle && <p className="mt-5 max-w-xl text-lg text-ink/75">{subtitle}</p>}
          {children}
        </div>
        {aside && <div className="relative min-w-0">{aside}</div>}
      </Wrap>
    </section>
  );
}
