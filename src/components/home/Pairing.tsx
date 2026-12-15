import { PAIRING } from "@/config/site";
import SectionTitle from "../SectionTitle";
import { Wrap } from "../ui";

const FILLS = ["bg-hoop", "bg-card", "bg-volt", "bg-card", "bg-cobalt text-card", "bg-card"];

export default function Pairing() {
  return (
    <section className="border-b-2 border-ink py-14 sm:py-20">
      <Wrap>
        <SectionTitle kicker="Why it works" title={PAIRING.title} />
        <p className="-mt-3 mb-9 max-w-2xl text-lg text-ink/75">{PAIRING.intro}</p>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PAIRING.points.map((p, i) => (
            <div
              key={p.title}
              className={`relative overflow-hidden rounded-3xl border-2 border-ink p-5 shadow-hard ${FILLS[i % FILLS.length]} ${i === 0 ? "sm:col-span-2" : ""} ${
                i % 2 ? "lg:rotate-[0.6deg]" : "lg:-rotate-[0.6deg]"
              }`}
            >
              <div className="font-mono text-sm font-bold opacity-70">{String(i + 1).padStart(2, "0")}</div>
              <h3 className="mt-1 font-display text-[26px] font-extrabold leading-tight tracking-[-0.03em]">{p.title}</h3>
              <p className="mt-2 opacity-85">{p.body}</p>
            </div>
          ))}
        </div>
      </Wrap>
    </section>
  );
}
