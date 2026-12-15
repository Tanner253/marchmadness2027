"use client";

import Link from "next/link";
import { TEAMS } from "@/config/candidates";
import { GROUP_COINS } from "@/config/parties";
import { CURRENT_STAGE, stageLabel } from "@/config/race";
import { SITE } from "@/config/site";
import { fmtCompact, fmtNum, fmtUsd } from "@/lib/format";
import { useMarket } from "@/lib/market-context";
import { splitDuration, useNow } from "@/lib/useNow";
import BuyButton from "../BuyButton";
import { Chip, LiveDot, Note, StatBlock, Wrap } from "../ui";
import Scoreboard from "./Scoreboard";

// A basketball drawn in ink outline, used big and faint behind the hero.
function BallOutline({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
      <circle cx="100" cy="100" r="96" />
      <path d="M100 4v192M4 100h192" />
      <path d="M38 26c26 22 38 46 38 74s-12 52-38 74" />
      <path d="M162 26c-26 22-38 46-38 74s12 52 38 74" />
    </svg>
  );
}

export default function Hero() {
  const { markets, stats, mints, loaded, statsFailed, marketsFailed } = useMarket();
  const now = useNow();
  const caps = Object.values(markets).map((m) => m.marketCap);
  const days = now === null ? null : splitDuration(Date.parse(SITE.gameDay) - now).days;

  const burned = !loaded ? null : stats ? (
    <>
      <span className="sm:hidden">{fmtCompact(stats.totalBurned)}</span>
      <span className="hidden sm:inline">{fmtNum(stats.totalBurned)}</span>
    </>
  ) : statsFailed && mints.any ? (
    "—"
  ) : (
    "Starts at launch"
  );
  const ecoCap = !loaded ? null : caps.length ? fmtUsd(caps.reduce((a, b) => a + b, 0)) : marketsFailed ? "—" : "Pre-launch";
  const small = "text-[clamp(24px,2.6vw,32px)]";

  return (
    <section className="relative overflow-hidden border-b-2 border-ink">
      <BallOutline className="pointer-events-none absolute -right-48 -top-24 hidden w-[680px] rotate-12 text-ink/[0.06] lg:block" />
      <Wrap className="relative grid gap-10 pb-8 pt-10 sm:pt-14 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] lg:items-center">
        <div className="min-w-0">
          <div className="flex flex-wrap gap-2">
            <Chip tone="ink">
              <LiveDot color="var(--color-volt)" /> {stageLabel(CURRENT_STAGE)}
            </Chip>
            <Chip>
              {SITE.gameName} · Detroit · Apr 3–5, 2027
            </Chip>
          </div>
          <h1 className="mt-6 font-display text-[clamp(54px,8.2vw,120px)] font-extrabold leading-[0.86] tracking-[-0.055em]">
            The madness,
            <br />
            <span className="hl whitespace-nowrap">on-chain.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-ink/75 sm:text-xl">
            One coin per title contender and one per conference, all feeding ${SITE.ticker} on the road to the {SITE.gameName}.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <BuyButton size="lg" />
            <Link
              href="/teams/"
              className="press rounded-full border-2 border-ink bg-card px-6 py-3.5 font-narrow text-lg font-extrabold uppercase tracking-[0.04em] shadow-hard"
            >
              Browse the field →
            </Link>
          </div>
          <Note className="mt-5 -rotate-2 text-xl">
            {TEAMS.length} teams · {GROUP_COINS.length} conferences · every trade burns ${SITE.ticker}
          </Note>
        </div>
        <div className="min-w-0">
          <Scoreboard />
        </div>
      </Wrap>
      <Wrap className="relative pb-12">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatBlock
            tone="ink"
            label={`$${SITE.ticker} burned`}
            value={burned ?? <span className="skeleton inline-block h-10 w-48 align-middle">loading</span>}
            valueClass={typeof burned === "string" && burned.length > 3 ? small : undefined}
          />
          <StatBlock
            tone="volt"
            label="Total ecosystem marketcap"
            value={ecoCap ?? <span className="skeleton inline-block h-10 w-40 align-middle">loading</span>}
            valueClass={ecoCap === "Pre-launch" ? small : undefined}
          />
          <StatBlock tone="hoop" label="Days to the Final Four" value={days === null ? "—" : days} sub="Sat, Apr 3, 2027 · Ford Field" />
        </div>
      </Wrap>
    </section>
  );
}
