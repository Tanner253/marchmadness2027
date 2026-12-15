import Link from "next/link";
import { ANNOUNCEMENT, SITE } from "@/config/site";
import BuyButton from "../BuyButton";
import { Note, Wrap } from "../ui";

// Full-width "Buy $MADNESS on pump.fun" band: the last word on the home page.
export function BuyBand() {
  return (
    <section className="relative -mb-16 overflow-hidden border-t-2 border-ink bg-hoop py-14">
      <div aria-hidden="true" className="hatch absolute inset-0 opacity-30" />
      <Wrap className="relative flex flex-col items-center gap-4 text-center">
        <h2 className="font-display text-[clamp(40px,7vw,88px)] font-extrabold leading-[0.9] tracking-[-0.05em]">
          Fill out your bracket.
          <br />
          Hold ${SITE.ticker}.
        </h2>
        <BuyButton size="hero" className="bg-card" />
        <Note className="rotate-[-2deg] text-xl" color="var(--color-ink)">
          one champion · every trade burns
        </Note>
      </Wrap>
    </section>
  );
}

// Optional promo band (giveaways, the Pick'em game). Configured in config/site.ts.
export function Announcement() {
  if (!ANNOUNCEMENT) return null;
  const { tag, title, text, ctas = [] } = ANNOUNCEMENT;
  return (
    <section className="relative overflow-hidden border-b-2 border-ink bg-cobalt py-12 text-card">
      <Wrap className="relative flex flex-col items-start gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-3xl">
          <span className="inline-block rounded-full border-2 border-ink bg-volt px-3 py-0.5 font-narrow text-sm font-bold uppercase tracking-[0.06em] text-ink">{tag}</span>
          <h2 className="mt-3 font-display text-[clamp(30px,4.4vw,54px)] font-extrabold leading-[0.95] tracking-[-0.04em]">{title}</h2>
          {text && <p className="mt-2 text-lg text-card/85">{text}</p>}
        </div>
        <div className="flex flex-wrap gap-3">
          {ctas.map((c) => {
            const cls =
              "press whitespace-nowrap rounded-full border-2 border-ink bg-card px-6 py-3 font-narrow text-lg font-extrabold uppercase tracking-[0.04em] text-ink shadow-hard";
            return c.href.startsWith("/") ? (
              <Link key={c.href} href={c.href} className={cls}>
                {c.label}
              </Link>
            ) : (
              <a key={c.href} href={c.href} target="_blank" rel="noopener noreferrer" className={cls}>
                {c.label} ↗
              </a>
            );
          })}
        </div>
      </Wrap>
    </section>
  );
}
