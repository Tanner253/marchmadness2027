"use client";

import Link from "next/link";
import { SITE } from "@/config/site";
import { usePlayerRows } from "@/lib/market-context";
import PlayerCard from "../PlayerCard";
import SectionTitle from "../SectionTitle";
import { Wrap } from "../ui";

// The top player coins by market cap. Hidden until the first one is live.
export default function Players() {
  const rows = usePlayerRows();
  if (!rows.length) return null;
  return (
    <section className="border-t border-chalk/10 py-14 sm:py-20">
      <Wrap>
        <SectionTitle
          kicker={`Paired to their teams · feeding $${SITE.ticker}`}
          title="The Players"
          aside={
            <Link href="/players/" className="font-narrow font-bold uppercase tracking-[0.16em] text-amber hover:text-chalk">
              All {rows.length} players →
            </Link>
          }
        />
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {rows.slice(0, 4).map((p) => (
            <PlayerCard key={p.mint} p={p} />
          ))}
        </div>
      </Wrap>
    </section>
  );
}
