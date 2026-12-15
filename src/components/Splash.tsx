"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SITE } from "@/config/site";
import { ENTERED_KEY } from "@/lib/splash";
import Badge from "./Badge";

const GATED = new Set(["/", "/madness", "/teams", "/road", "/fans"]);

export default function Splash() {
  const path = (usePathname() ?? "/").replace(/\/+$/, "") || "/";
  const [open, setOpen] = useState(true);
  const [leaving, setLeaving] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const show = open && GATED.has(path);

  useEffect(() => {
    if (document.documentElement.dataset.entered) setOpen(false);
  }, []);

  useEffect(() => {
    if (!show) return;
    const html = document.documentElement;
    html.style.overflow = "hidden";
    button.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && enter();
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [show]);

  function enter() {
    try {
      localStorage.setItem(ENTERED_KEY, "1");
    } catch {}
    document.documentElement.dataset.entered = "1";
    setLeaving(true);
    setTimeout(() => setOpen(false), 220);
  }

  if (!show) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Welcome to ${SITE.name}`}
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-clip bg-paper bg-[linear-gradient(rgb(20_21_28/0.05)_1px,transparent_1px),linear-gradient(90deg,rgb(20_21_28/0.05)_1px,transparent_1px)] bg-[size:32px_32px] transition-opacity duration-200 [html[data-entered]_&]:hidden ${
        leaving ? "opacity-0" : "opacity-100"
      }`}
    >
      <div aria-hidden="true" className="absolute inset-0">
        <div className="absolute -left-28 -top-28 h-[420px] w-[420px] rounded-full border-2 border-ink bg-volt" />
        <div className="absolute -bottom-32 -right-24 h-[460px] w-[460px] rounded-full border-2 border-ink bg-hoop" />
        <svg viewBox="0 0 400 300" className="absolute bottom-10 left-6 hidden w-[340px] text-ink/30 md:block" fill="none" stroke="currentColor" strokeWidth="3">
          <path d="M0 30h80v60H0M80 60h70M0 150h80v60H0M80 180h70M150 60v120M150 120h90M0 270h80" />
        </svg>
      </div>

      <div className="relative flex animate-rise flex-col items-center px-4 text-center">
        <Badge size={128} className="-rotate-6 drop-shadow-[6px_6px_0_var(--color-ink)]" />
        <div className="mt-7 font-display text-[clamp(56px,12vw,128px)] font-extrabold leading-[0.84] tracking-[-0.055em]">
          March Madness
          <br />
          <span className="hl">2027</span>
        </div>
        <p className="mt-5 font-hand text-2xl text-hoop-deep">exclusively on pump.fun</p>
        <button
          ref={button}
          type="button"
          onClick={enter}
          className="press mt-9 rounded-full border-2 border-ink bg-ink px-9 py-4 font-narrow text-2xl font-extrabold uppercase tracking-[0.04em] text-volt shadow-hard-lg"
        >
          Enter the bracket →
        </button>
      </div>
    </div>
  );
}
