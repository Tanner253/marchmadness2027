// Section heading: a bracket-slot kicker with its connector line, then the title in the display face.
export default function SectionTitle({
  kicker,
  title,
  aside,
  id,
  dark = false,
}: {
  kicker: string;
  title: React.ReactNode;
  aside?: React.ReactNode;
  id?: string;
  dark?: boolean;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <div className="flex items-center">
          <span
            className={`rounded-md border-2 px-2.5 py-0.5 font-narrow text-[13px] font-bold uppercase tracking-[0.08em] ${
              dark ? "border-card bg-ink text-volt" : "border-ink bg-card text-ink"
            }`}
          >
            {kicker}
          </span>
          <svg aria-hidden="true" width="40" height="24" viewBox="0 0 40 24" className={dark ? "text-card" : "text-ink"}>
            <path d="M0 12H16M16 3V21M16 3H30M16 21H30" fill="none" stroke="currentColor" strokeWidth="2" />
            <circle cx="33" cy="3" r="2.5" fill="currentColor" />
            <circle cx="33" cy="21" r="2.5" fill="currentColor" />
          </svg>
        </div>
        <h2 id={id} className="mt-3 font-display text-[clamp(34px,5.4vw,68px)] font-extrabold leading-[0.95] tracking-[-0.035em]">
          {title}
        </h2>
      </div>
      {aside}
    </div>
  );
}
