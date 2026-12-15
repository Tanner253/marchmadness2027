"use client";

import { pumpUrl } from "@/config/site";
import { changeColor, fmtCompact, fmtDir, fmtUsd, fmtUsdShort } from "@/lib/format";
import type { PlayerRow } from "@/lib/market-context";

// A player coin's card, in its team's colours: first name small, last name set big, the player's
// initials as a watermark and the team coin it trades against. No photos, no logos.
export default function PlayerCard({ p }: { p: PlayerRow }) {
  const t = p.team;
  const m = p.market;
  const initials = `${p.first.slice(0, 1)}${p.last.slice(0, 1)}`.toUpperCase();
  return (
    <a
      href={pumpUrl(p.mint)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${p.name}: buy $${p.ticker} on pump.fun`}
      className="group relative flex aspect-[4/3] flex-col overflow-hidden rounded-xl border border-chalk/15 bg-ink shadow-panel transition-[transform,box-shadow] duration-150 hover:-translate-y-1 hover:shadow-glow"
    >
      <span className="pointer-events-none absolute right-2 top-2 z-10 rounded-sm bg-amber px-1.5 py-0.5 font-narrow text-[11px] font-bold uppercase tracking-[0.14em] text-ink opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
        Buy on pump.fun ↗
      </span>
      <div className="relative min-h-0 flex-1 overflow-hidden" style={{ background: t.color, color: t.on }}>
        {/* Jersey shoulder stripes across the top. */}
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-2" style={{ background: t.stripe }} />
        <div aria-hidden="true" className="absolute inset-x-0 top-3 h-1 opacity-70" style={{ background: t.stripe }} />
        <div
          aria-hidden="true"
          className="absolute -right-1 bottom-[-0.14em] font-display text-[clamp(96px,14vw,150px)] leading-none opacity-[0.16]"
          style={{ color: t.on }}
        >
          {initials}
        </div>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/45 to-transparent" />
        <div className="relative flex h-full flex-col justify-between p-4 pt-6">
          <div className="max-w-[82%]">
            {p.first && <div className="font-narrow text-sm font-bold uppercase tracking-[0.22em] opacity-85">{p.first}</div>}
            <div className="truncate font-display text-[clamp(30px,3.4vw,40px)] uppercase leading-[0.9] [text-shadow:0_2px_0_rgba(0,0,0,0.35)]" title={p.name}>
              {p.last}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5 font-narrow text-[11px] font-bold uppercase tracking-[0.14em]">
              <span className="rounded-sm bg-ink px-1.5 py-0.5 text-amber">${p.ticker}</span>
              <span className="rounded-sm bg-ink/70 px-1.5 py-0.5 text-chalk">Paired to ${t.ticker}</span>
            </div>
          </div>
          <div className="text-chalk">
            {m ? (
              <div className="flex items-baseline gap-2">
                <span className="font-display text-[30px] leading-none tabular-nums [text-shadow:0_2px_0_rgba(0,0,0,0.6)]">{fmtUsd(m.priceUsd)}</span>
                {p.fullMarket && <span className={`font-narrow text-lg font-bold tabular-nums ${changeColor(m.change24h)}`}>{fmtDir(m.change24h)}</span>}
              </div>
            ) : (
              <div className="font-narrow text-sm font-bold uppercase tracking-[0.2em] [text-shadow:0_1px_0_rgba(0,0,0,0.6)]">Price loading</div>
            )}
          </div>
        </div>
      </div>
      <dl className="grid grid-cols-3 border-t border-chalk/15 bg-ink text-center">
        {[
          ["Mkt cap", m ? fmtUsdShort(m.marketCap) : "—"],
          ["Vol 24h", m && p.fullMarket ? fmtUsdShort(m.volume24h) : "—"],
          p.holders ? ["Holders", fmtCompact(p.holders.count)] : ["Team", t.abbr],
        ].map(([k, v]) => (
          <div key={k} className="px-1 py-2">
            <dt className="font-narrow text-[10px] font-bold uppercase tracking-[0.22em] text-chalk/55">{k}</dt>
            <dd className="font-mono text-[13px] font-bold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
    </a>
  );
}
