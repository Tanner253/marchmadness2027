"use client";

import Link from "next/link";
import { useState } from "react";
import { CONFERENCES, TEAMS, isAlive, seedLine, type Team } from "@/config/candidates";
import { STAGES } from "@/config/race";
import { fmtOdds } from "@/lib/format";
import { useTeamRows, type TeamRow } from "@/lib/market-context";
import { ROAD, currentColumn, finalists, reachedColumn, survival, winner } from "@/lib/race";
import Badge from "../Badge";
import TeamBadge from "../TeamBadge";

const whenOf = (i: number) => STAGES.find((s) => s.id === ROAD[i].stages[0])!.when;

function sortRows(rows: TeamRow[]) {
  return [...rows].sort((a, b) => survival(b) - survival(a) || (b.odds ?? -1) - (a.odds ?? -1));
}

// One team in the bracket, with its conference colour down the left edge. `ended` marks the
// column where an eliminated team's run ended.
function Chip({ r, ended }: { r: TeamRow; ended: boolean }) {
  const out = ended && !isAlive(r);
  const crowned = r.status === "nominee" || r.status === "winner";
  const seed = seedLine(r);
  return (
    <Link
      href={`/teams/#${r.id}`}
      title={`${r.name}${seed ? ` · ${seed}` : ""}${out ? " (eliminated)" : ""}`}
      className={`flex min-w-0 items-center gap-1.5 rounded border border-l-[3px] px-1.5 py-1 transition hover:-translate-y-0.5 hover:border-amber ${
        crowned ? "border-amber bg-amber text-ink" : out ? "border-chalk/10 bg-ink opacity-45" : "border-chalk/15 bg-night-3"
      }`}
      style={{ borderLeftColor: CONFERENCES[r.conference].color }}
    >
      <TeamBadge c={r} size={22} dim={false} />
      <span className={`min-w-0 flex-1 truncate font-narrow text-[12px] font-bold uppercase tracking-[0.04em] ${out ? "line-through" : ""}`}>
        {r.seed ? <span className="mr-1 opacity-60">{r.seed}</span> : null}
        {r.school}
      </span>
      <span className="font-mono text-[11px] tabular-nums opacity-80">{fmtOdds(r.odds)}</span>
    </Link>
  );
}

function Placeholder({ label }: { label: string }) {
  return (
    <div className="rounded border border-dashed border-chalk/20 px-2 py-2 text-center font-narrow text-[11px] font-bold uppercase tracking-[0.14em] text-chalk/40">{label}</div>
  );
}

function Column({ i, rows, className = "flex min-w-0 flex-col gap-1.5" }: { i: number; rows: TeamRow[]; className?: string }) {
  const cur = currentColumn();
  const list = sortRows(rows.filter((r) => reachedColumn(r) >= i));
  return (
    <div className={className}>
      {i > cur && list.length === 0 ? <Placeholder label={i === ROAD.length - 1 ? "Final Four" : "TBD"} /> : list.map((r) => <Chip key={r.id} r={r} ended={reachedColumn(r) === i} />)}
    </div>
  );
}

function FinalSlot({ c, n }: { c?: Team; n: number }) {
  return (
    <div className="rounded-md border border-chalk/15 bg-night-2 p-2 shadow-panel">
      <div className="font-narrow text-[10px] font-bold uppercase tracking-[0.2em] text-amber">Finalist {n}</div>
      {c ? (
        <div className="mt-1 flex items-center gap-2">
          <TeamBadge c={c} size={30} />
          <span className="truncate font-bold">{c.name}</span>
        </div>
      ) : (
        <div className="mt-1 font-display text-lg uppercase tracking-[0.02em] text-chalk/50">To be decided</div>
      )}
    </div>
  );
}

function Final() {
  const w = winner();
  const [f1, f2] = finalists();
  return (
    <div className="flex flex-col gap-2">
      <div className="text-center font-narrow text-[11px] font-bold uppercase tracking-[0.24em] text-amber">Apr 5, 2027 · Ford Field</div>
      <FinalSlot c={f1} n={1} />
      <div className="text-center font-display text-2xl text-amber">VS</div>
      <FinalSlot c={f2} n={2} />
      <div className="mt-2 rounded-lg border border-amber bg-ink p-3 text-center shadow-glow">
        {w ? (
          <Crowned c={w} label="◆ National Champion" />
        ) : (
          <>
            <Badge size={60} className="mx-auto" />
            <div className="mt-2 font-display text-xl uppercase leading-tight tracking-[0.02em]">National Championship</div>
            <div className="font-narrow text-[11px] font-bold uppercase tracking-[0.2em] text-chalk/60">One champion</div>
          </>
        )}
      </div>
    </div>
  );
}

function Crowned({ c, label }: { c: Team; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <TeamBadge c={c} size={56} />
      <div className="font-narrow text-[11px] font-bold uppercase tracking-[0.2em] text-amber">{label}</div>
      <div className="font-display text-xl leading-tight tracking-[0.02em]">{c.name}</div>
    </div>
  );
}

export default function Bracket() {
  const rows = useTeamRows();
  const cur = currentColumn();
  const [tab, setTab] = useState(Math.min(cur, ROAD.length));
  const head = (i: number) => (
    <div className={`mb-2 border-b-2 pb-1.5 ${i === cur ? "border-amber" : "border-chalk/15"}`}>
      <div className={`font-narrow text-xs font-bold uppercase tracking-[0.16em] ${i === cur ? "text-amber" : "text-chalk/80"}`}>
        {ROAD[i].short} {i === cur && "●"}
      </div>
      <div className="font-narrow text-[10px] uppercase tracking-[0.14em] text-chalk/45">{whenOf(i)}</div>
    </div>
  );

  return (
    <>
      {/* Desktop: every round left → right, narrowing to the title game on the right. */}
      <div className="hidden xl:block">
        <div className="grid grid-cols-[repeat(6,minmax(0,1fr))_minmax(210px,1.3fr)] gap-3">
          {ROAD.map((_, i) => (
            <div key={i}>
              {head(i)}
              <Column i={i} rows={rows} />
            </div>
          ))}
          <Final />
        </div>
        <p className="mt-6 text-center font-narrow text-xs font-bold uppercase tracking-[0.16em] text-chalk/50">
          The {TEAMS.length} coin teams only · seeds and regions fill in on Selection Sunday, Mar 14
        </p>
      </div>

      {/* Mobile & tablet: one round at a time. */}
      <div className="xl:hidden">
        <div role="tablist" aria-label="Round" className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {[...ROAD.map((r) => r.short), "Title"].map((label, i) => (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={tab === i}
              onClick={() => setTab(i)}
              className={`shrink-0 rounded-md border px-3 py-2 font-narrow text-sm font-bold uppercase tracking-[0.12em] ${
                tab === i ? "border-amber bg-amber text-ink" : i === cur ? "border-amber text-amber" : "border-chalk/25 text-chalk/75"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="mb-3 font-narrow text-sm font-bold uppercase tracking-[0.16em] text-chalk/70">
          {tab < ROAD.length ? `${ROAD[tab].label} · ${whenOf(tab)}` : "National Championship · Apr 5, 2027"}
          {tab === cur && <span className="ml-2 text-amber">● Now</span>}
          {tab < cur && <span className="ml-2 text-chalk/50">Decided</span>}
        </div>
        {tab < ROAD.length ? (
          <Column i={tab} rows={rows} className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-4" />
        ) : (
          <div className="mx-auto max-w-sm">
            <Final />
          </div>
        )}
      </div>
    </>
  );
}
