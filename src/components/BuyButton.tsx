"use client";

import { SITE, pumpUrl } from "@/config/site";
import { useMarket } from "@/lib/market-context";

const SIZES = {
  sm: "rounded-full px-3.5 py-1.5 text-[15px] shadow-hard-sm",
  lg: "rounded-full px-6 py-3.5 text-lg sm:text-xl shadow-hard",
  hero: "rounded-full px-7 py-4 text-[clamp(20px,2.6vw,28px)] sm:px-10 sm:py-5 shadow-hard-lg",
};

export default function BuyButton({
  mint: mintProp,
  ticker = SITE.ticker,
  size = "lg",
  className = "",
}: {
  mint?: string;
  ticker?: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const { mints } = useMarket();
  const mint = mintProp ?? mints.main;
  const base = `inline-flex items-center justify-center gap-2 text-center font-narrow font-extrabold uppercase tracking-[0.04em] border-2 border-ink ${SIZES[size]} ${className}`;
  if (!mint) {
    if (size === "sm")
      return <span className={`${base} cursor-default whitespace-nowrap bg-paper-2 text-ink/70 !shadow-none`}>${ticker} · Soon</span>;
    return (
      <span className="inline-flex flex-col items-start rounded-2xl border-2 border-dashed border-ink bg-card px-5 py-3 text-left">
        <span className="flex items-center gap-2 font-narrow text-xs font-bold uppercase tracking-[0.1em] text-hoop-deep">
          <span aria-hidden="true" className="h-2 w-2 animate-pulse-dot rounded-full bg-hoop" />
          Launching soon
        </span>
        <span className="font-display text-xl font-extrabold tracking-[-0.02em] sm:text-2xl">${ticker} on pump.fun</span>
      </span>
    );
  }
  return (
    <a href={pumpUrl(mint)} target="_blank" rel="noopener noreferrer" className={`press ${base} ${/\bbg-/.test(className) ? "" : "bg-hoop"} text-ink`}>
      Buy ${ticker} on pump.fun <span aria-hidden="true">↗</span>
    </a>
  );
}
