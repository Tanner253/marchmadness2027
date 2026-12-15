"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CONFERENCES, CONFERENCE_ORDER, OTHER_TEAMS, TEAMS, type Conference } from "@/config/candidates";
import { SITE } from "@/config/site";
import { fmtOdds, fmtUsdShort } from "@/lib/format";
import { useConferenceOdds, useTeamRows, type TeamRow } from "@/lib/market-context";
import SectionTitle from "../SectionTitle";
import TeamBadge from "../TeamBadge";
import { Wrap } from "../ui";

// One decimal so the shares never visibly add up to 101%.
const pct1 = (p: number) => `${(p * 100).toFixed(1)}%`;

type Segment = { key: string; share: number; color: string };

// The conference race: which league the champion comes from, five ways plus the rest of the field.
export default function ConferenceBar() {
  const conf = useConferenceOdds();
  const rows = useTeamRows();
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setDrawn(true), 80);
    return () => clearTimeout(t);
  }, []);

  const caps = Object.fromEntries(
    CONFERENCE_ORDER.map((c) => [c, rows.filter((r) => r.conference === c && r.market).reduce((a, r) => a + r.market!.marketCap, 0)]),
  ) as Record<Conference, number>;
  const capTotal = CONFERENCE_ORDER.reduce((a, c) => a + caps[c], 0);
  const front = (c: Conference) => [...rows].filter((r) => r.conference === c).sort((a, b) => (b.odds ?? -1) - (a.odds ?? -1))[0];
  const lead = conf ? CONFERENCE_ORDER.reduce((a, b) => (conf[b] > conf[a] ? b : a)) : null;
  const capLead = capTotal ? CONFERENCE_ORDER.reduce((a, b) => (caps[b] > caps[a] ? b : a)) : null;

  const oddsBar: Segment[] = conf
    ? [...CONFERENCE_ORDER.map((c) => ({ key: c, share: conf[c], color: CONFERENCES[c].color })), { key: "OTHER", share: conf.OTHER, color: "var(--color-night-3)" }]
    : [];
  const capBar: Segment[] = capTotal ? CONFERENCE_ORDER.map((c) => ({ key: c, share: caps[c] / capTotal, color: CONFERENCES[c].color })) : [];

  return (
    <section className="py-14 sm:py-20">
      <Wrap>
        <SectionTitle
          kicker="Where the title is headed"
          title="The conference race"
          aside={
            <a href={SITE.polymarketEvent} target="_blank" rel="noopener noreferrer" className="font-narrow font-bold uppercase tracking-[0.16em] text-amber hover:text-chalk">
              Title odds on Polymarket ↗
            </a>
          }
        />

        <div className="panel rounded-xl p-4 sm:p-6">
          <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">
            {CONFERENCE_ORDER.map((c) => (
              <div key={c} className="min-w-0">
                <div className="flex items-center gap-2 font-narrow text-sm font-bold uppercase tracking-[0.18em]" style={{ color: CONFERENCES[c].text }}>
                  <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm" style={{ background: CONFERENCES[c].color }} />
                  {CONFERENCES[c].short}
                  {lead === c && <span className="rounded-sm bg-amber px-1.5 py-0.5 text-[11px] tracking-[0.14em] text-ink">Leads</span>}
                </div>
                <div className="font-display text-[clamp(36px,5vw,60px)] leading-none tabular-nums" style={{ color: CONFERENCES[c].text }}>
                  {conf ? pct1(conf[c]) : "—"}
                </div>
              </div>
            ))}
          </div>

          <StackBar label="Polymarket · chance the champion comes from each conference" segments={drawn ? oddsBar : []} rightNote={conf ? `Rest of the field ${pct1(conf.OTHER)}` : undefined} />

          <StackBar
            label="The coin vote · team market cap by conference"
            segments={drawn ? capBar : []}
            empty={capTotal ? undefined : "Tip-off when the team coins launch"}
            rightNote={capLead ? `${CONFERENCES[capLead].short} leads · ${fmtUsdShort(caps[capLead])}` : undefined}
          />

          <p className="mt-4 font-narrow text-xs font-bold uppercase tracking-[0.16em] text-chalk/50">
            Summed title odds of all {TEAMS.length + OTHER_TEAMS.length} teams on Polymarket&apos;s title market · grey is the rest of the field
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {CONFERENCE_ORDER.map((c) => (
              <Favorite key={c} r={front(c)} conf={c} />
            ))}
          </div>
        </div>
      </Wrap>
    </section>
  );
}

function StackBar({ label, segments, empty, rightNote }: { label: string; segments: Segment[]; empty?: string; rightNote?: string }) {
  let left = 0;
  return (
    <div className="mt-6">
      <div className="mb-1.5 flex flex-wrap justify-between gap-x-3 gap-y-1 font-narrow text-[11px] font-bold uppercase tracking-[0.2em] text-chalk/60">
        <span>{label}</span>
        {rightNote && <span className="tabular-nums">{rightNote}</span>}
      </div>
      <div className="court relative h-10 overflow-hidden rounded-md border border-chalk/20">
        <div aria-hidden="true" className="courtlines absolute inset-0 opacity-70" />
        {empty ? (
          <div className="relative flex h-full items-center justify-center font-narrow text-xs font-bold uppercase tracking-[0.18em] text-chalk/70">{empty}</div>
        ) : (
          segments.map((s) => {
            const style = { left: `${left * 100}%`, width: `${s.share * 100}%`, background: s.color };
            left += s.share;
            return (
              <div
                key={s.key}
                className="absolute inset-y-0 border-r border-ink/60 transition-[left,width] duration-1000 ease-out"
                style={style}
                title={s.key === "OTHER" ? "Rest of the field" : CONFERENCES[s.key as Conference].short}
              />
            );
          })
        )}
      </div>
    </div>
  );
}

function Favorite({ r, conf }: { r?: TeamRow; conf: Conference }) {
  if (!r) return null;
  return (
    <Link
      href={`/teams/#${r.id}`}
      className="flex items-center gap-3 rounded-md border border-chalk/10 bg-ink px-3 py-2 transition hover:-translate-y-0.5 hover:border-amber/50"
    >
      <TeamBadge c={r} size={40} />
      <span className="min-w-0 flex-1">
        <span className="block font-narrow text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: CONFERENCES[conf].text }}>
          {CONFERENCES[conf].short} favorite
        </span>
        <span className="block truncate font-bold uppercase">{r.school}</span>
      </span>
      <span className="led-text font-display text-xl tabular-nums">{fmtOdds(r.odds)}</span>
    </Link>
  );
}
