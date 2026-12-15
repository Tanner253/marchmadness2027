"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SITE } from "@/config/site";
import Badge from "./Badge";
import BuyButton from "./BuyButton";
import { useGame } from "./game/GameProvider";
import { IconBallot, IconBasketball, IconCoin, IconFlag, IconHome, IconJersey, IconUsers, SOCIAL_ICONS } from "./icons";

export const LINKS = [
  { href: "/", label: "Home", short: "Home", Icon: IconHome },
  { href: "/madness/", label: `$${SITE.ticker}`, short: `$${SITE.ticker}`, Icon: IconCoin },
  { href: "/teams/", label: "Teams", short: "Teams", Icon: IconUsers },
  { href: "/players/", label: "Players", short: "Players", Icon: IconJersey },
  { href: "/road/", label: "The Road", short: "Road", Icon: IconFlag },
  { href: "/fans/", label: "Fan Card", short: "Fans", Icon: IconBallot },
];

const norm = (p: string) => p.replace(/\/+$/, "") || "/";

// Opens the Buzzer Beater game. It floats over the page and stays open across navigation.
function PlayButton({ compact = false }: { compact?: boolean }) {
  const { view, toggle } = useGame();
  const open = view === "open";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={open}
      aria-label={compact ? "Play Buzzer Beater" : undefined}
      className={`press flex items-center gap-2 rounded-full border-2 border-ink px-3 py-1.5 font-narrow text-[15px] font-bold uppercase tracking-[0.04em] shadow-hard-sm ${
        open ? "bg-hoop text-ink" : "bg-card text-ink"
      }`}
    >
      <IconBasketball className="text-[18px]" />
      {!compact && <span>Buzzer Beater</span>}
    </button>
  );
}

export default function Nav() {
  const path = norm(usePathname() ?? "/");
  const socials = SITE.socials.filter((s) => s.href);
  return (
    <>
      <header className="sticky top-0 z-40 h-[68px] border-b-2 border-ink bg-paper/92 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-7xl items-center gap-4 px-4 sm:px-6">
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <Badge size={42} className="-rotate-6 transition-transform hover:rotate-0" />
            <span className="flex flex-col leading-none">
              <span className="font-display text-[20px] font-extrabold tracking-[-0.04em] sm:text-[22px]">March Madness</span>
              <span className="mt-1 w-fit rounded-sm bg-volt px-1 font-mono text-[11px] font-semibold tracking-[0.18em] ring-1 ring-ink">2027</span>
            </span>
          </Link>
          <nav aria-label="Main" className="ml-auto hidden items-center gap-1 rounded-full border-2 border-ink bg-card p-1 lg:flex">
            {LINKS.map((l) => {
              const active = path === norm(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-[14px] font-semibold transition ${
                    active ? "bg-ink text-volt" : "text-ink/75 hover:bg-paper-2 hover:text-ink"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-2.5 lg:ml-2">
            {socials.map((s) => {
              const Icon = SOCIAL_ICONS[s.label];
              return (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink bg-card text-lg hover:bg-volt"
                >
                  {Icon ? <Icon /> : s.label}
                </a>
              );
            })}
            <div className="hidden sm:block">
              <PlayButton />
            </div>
            <div className="sm:hidden">
              <PlayButton compact />
            </div>
            <div className="hidden xl:block">
              <BuyButton size="sm" />
            </div>
          </div>
        </div>
      </header>

      <nav aria-label="Sections" className="sticky top-[68px] z-30 grid grid-cols-6 border-b-2 border-ink bg-paper/95 backdrop-blur-md lg:hidden">
        {LINKS.map((l) => {
          const active = path === norm(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active ? "page" : undefined}
              className={`relative flex min-h-[52px] flex-col items-center justify-center gap-1 px-px text-[11px] font-semibold ${
                active ? "bg-ink text-volt" : "text-ink/70"
              }`}
            >
              <l.Icon className="text-[19px]" />
              <span className="max-w-full truncate">{l.short}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
