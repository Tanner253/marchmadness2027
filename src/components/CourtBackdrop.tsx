"use client";

import { useEffect, useRef } from "react";

// The home hero's background: a dark arena seen from the shooter's spot, a jump shot arcing down
// the floor and swishing through the net, the backboard square lighting up when it drops. Drawn
// on a canvas at the screen's pixel density (capped at 2x). The arena, floor and basket support
// are painted once per resize; each frame only adds the rim, net, ball and glow. Paused off-screen
// and in hidden tabs; with reduced motion it paints one still frame and never animates.

const LOOP_MS = 6200;
const WIND_MS = 800;
const FLIGHT_MS = 1500;
const DROP_MS = 1900;

// World units are feet. The camera stands behind the shooter, looking down the floor at the hoop.
const CAM_H = 6;
const Z_HOOP = 22;
const RIM_Y = 10;
const RIM_R = 0.75;
const BALL_R = 0.39;
const Z_BOARD = Z_HOOP + RIM_R + 0.5;
const Z_BASE = Z_HOOP + 5.25;
const G = 32;

type View = { w: number; h: number; cx: number; hy: number; f: number; zNear: number };

const project = (v: View, x: number, y: number, z: number) => ({ x: v.cx + (x * v.f) / z, y: v.hy + ((CAM_H - y) * v.f) / z, s: v.f / z });

function line(ctx: CanvasRenderingContext2D, v: View, pts: [number, number, number][]) {
  ctx.beginPath();
  pts.forEach(([x, y, z], i) => {
    const p = project(v, x, y, z);
    if (i) ctx.lineTo(p.x, p.y);
    else ctx.moveTo(p.x, p.y);
  });
}

function paintArena(ctx: CanvasRenderingContext2D, v: View) {
  const { w, h, hy } = v;
  const sky = ctx.createLinearGradient(0, 0, 0, hy);
  sky.addColorStop(0, "#04070e");
  sky.addColorStop(1, "#101a2e");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // The far stands: a bowl rising from the baseline, speckled with the crowd.
  const standFoot = project(v, 0, 0, Z_BASE + 9).y;
  const standTop = standFoot - h * 0.2;
  ctx.fillStyle = "#0a1120";
  ctx.beginPath();
  ctx.moveTo(0, standFoot);
  ctx.lineTo(0, standTop);
  ctx.quadraticCurveTo(w / 2, standTop + h * 0.08, w, standTop);
  ctx.lineTo(w, standFoot);
  ctx.closePath();
  ctx.fill();
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < Math.round(w * 1.4); i++) {
    const x = rnd() * w;
    const top = standTop + Math.sin((x / w) * Math.PI) * h * 0.04;
    const y = top + rnd() * (standFoot - top);
    const warm = rnd() < 0.12;
    ctx.fillStyle = warm ? `rgba(255,166,43,${0.1 + rnd() * 0.2})` : `rgba(${200 + rnd() * 55},${195 + rnd() * 45},${185 + rnd() * 50},${0.05 + rnd() * 0.16})`;
    ctx.fillRect(x, y, 1.3, 1.3);
  }

  // Spotlight beams from the catwalk, crossing over the floor.
  for (const [sx, tx] of [
    [0.12, 0.42],
    [0.5, v.cx / w],
    [0.92, 0.66],
  ]) {
    const beam = ctx.createLinearGradient(sx * w, 0, tx * w, h);
    beam.addColorStop(0, "rgba(255,241,214,0.16)");
    beam.addColorStop(1, "rgba(255,241,214,0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(sx * w - 6, 0);
    ctx.lineTo(sx * w + 6, 0);
    ctx.lineTo(tx * w + w * 0.14, h);
    ctx.lineTo(tx * w - w * 0.14, h);
    ctx.closePath();
    ctx.fill();
  }

  // Out of bounds behind the baseline, then the stained hardwood running toward us.
  const base = project(v, 0, 0, Z_BASE);
  ctx.fillStyle = "#1a1210";
  ctx.fillRect(0, standFoot, w, base.y - standFoot + 1);
  ctx.fillStyle = "#5e3719";
  ctx.fillRect(0, base.y, w, h - base.y);
  const tones = ["#6b3f1e", "#5a3418", "#74461f", "#633a1b"];
  const step = 1.5;
  for (let x = -60; x < 60; x += step) {
    const a = project(v, x, 0, v.zNear);
    const b = project(v, x + step, 0, v.zNear);
    const c = project(v, x + step, 0, Z_BASE);
    const d = project(v, x, 0, Z_BASE);
    ctx.fillStyle = tones[Math.floor(rnd() * tones.length)];
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(c.x, c.y);
    ctx.lineTo(d.x, d.y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.25)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(d.x, d.y);
    ctx.stroke();
  }

  // The painted lane, then the court lines: baseline, lane, free-throw circle, three-point arc.
  const FT = Z_BASE - 19;
  ctx.fillStyle = "rgba(200,50,60,0.42)";
  line(ctx, v, [
    [-6, 0, Z_BASE],
    [6, 0, Z_BASE],
    [6, 0, FT],
    [-6, 0, FT],
  ]);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(246,243,236,0.6)";
  ctx.lineWidth = Math.max(1, 0.16 * project(v, 0, 0, Z_HOOP).s);
  line(ctx, v, [
    [-40, 0, Z_BASE],
    [40, 0, Z_BASE],
  ]);
  ctx.stroke();
  line(ctx, v, [
    [-6, 0, Z_BASE],
    [-6, 0, FT],
    [6, 0, FT],
    [6, 0, Z_BASE],
  ]);
  ctx.stroke();
  const circle: [number, number, number][] = [];
  for (let a = 0; a <= Math.PI * 2 + 0.01; a += Math.PI / 24) circle.push([Math.cos(a) * 6, 0, FT + Math.sin(a) * 6]);
  line(ctx, v, circle);
  ctx.stroke();
  const arc: [number, number, number][] = [[-22, 0, Z_BASE]];
  for (let a = Math.PI - 0.38; a >= 0.38; a -= Math.PI / 48) arc.push([Math.cos(a) * 23.75, 0, Z_HOOP - Math.sin(a) * 23.75]);
  arc.push([22, 0, Z_HOOP - Math.sin(0.38) * 23.75], [22, 0, Z_BASE]);
  line(ctx, v, arc);
  ctx.stroke();

  // Light pooling on the floor under the beams, and a sheen near the hoop.
  const py = base.y + (h - base.y) * 0.35;
  const pool = ctx.createRadialGradient(v.cx, py, 0, v.cx, py, w * 0.6);
  pool.addColorStop(0, "rgba(255,241,214,0.16)");
  pool.addColorStop(1, "rgba(255,241,214,0)");
  ctx.fillStyle = pool;
  ctx.fillRect(0, base.y, w, h - base.y);

  // The basket support: an arm back from the backboard, the post, and its padded base.
  const zs = Z_BOARD + 5;
  ctx.strokeStyle = "#1c2438";
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(2, 0.5 * project(v, 0, 0, zs).s);
  line(ctx, v, [
    [0, 10.2, Z_BOARD + 0.2],
    [0, 12, zs],
    [0, 0.8, zs],
  ]);
  ctx.stroke();
  const pad1 = project(v, -2, 3, zs - 1);
  const pad2 = project(v, 2, 0, zs + 2);
  ctx.fillStyle = "#151c2e";
  ctx.fillRect(pad1.x, pad1.y, pad2.x - pad1.x, project(v, 0, 0, zs - 1).y - pad1.y);
  ctx.fillStyle = "#c8323c";
  ctx.fillRect(pad1.x, pad1.y, pad2.x - pad1.x, Math.max(2, (project(v, 0, 0, zs - 1).y - pad1.y) * 0.18));
}

// The backboard: clear glass with a white border and the shooter's square, lit when a shot drops.
function paintBoard(ctx: CanvasRenderingContext2D, v: View, glow: number) {
  const tl = project(v, -3, 12.5, Z_BOARD);
  const br = project(v, 3, 9, Z_BOARD);
  ctx.fillStyle = "rgba(200,220,255,0.08)";
  ctx.fillRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
  ctx.strokeStyle = "rgba(246,243,236,0.85)";
  ctx.lineWidth = Math.max(1.2, 0.12 * tl.s);
  ctx.strokeRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
  const s1 = project(v, -1, 11.5, Z_BOARD);
  const s2 = project(v, 1, 10, Z_BOARD);
  ctx.save();
  ctx.strokeStyle = glow > 0 ? `rgba(255,166,43,${0.6 + glow * 0.4})` : "rgba(246,243,236,0.85)";
  ctx.shadowColor = `rgba(255,166,43,${glow})`;
  ctx.shadowBlur = glow * 24;
  ctx.strokeRect(s1.x, s1.y, s2.x - s1.x, s2.y - s1.y);
  ctx.restore();
  // The bracket that holds the rim to the board.
  ctx.strokeStyle = "#e86a1a";
  ctx.lineWidth = Math.max(1.4, 0.12 * tl.s);
  line(ctx, v, [
    [0, RIM_Y, Z_HOOP + RIM_R],
    [0, RIM_Y, Z_BOARD],
  ]);
  ctx.stroke();
}

// Half of the rim: the back half (behind the ball) or the front half (in front of it).
function paintRim(ctx: CanvasRenderingContext2D, v: View, front: boolean, glow: number) {
  const pts: [number, number, number][] = [];
  const a0 = front ? 0 : Math.PI;
  for (let i = 0; i <= 24; i++) {
    const a = a0 + (i / 24) * Math.PI;
    pts.push([Math.cos(a) * RIM_R, RIM_Y, Z_HOOP + Math.sin(a) * -RIM_R]);
  }
  ctx.save();
  ctx.strokeStyle = "#ff7a1f";
  ctx.lineWidth = Math.max(1.6, 0.11 * project(v, 0, 0, Z_HOOP).s);
  ctx.shadowColor = `rgba(255,166,43,${0.25 + glow * 0.75})`;
  ctx.shadowBlur = 4 + glow * 20;
  line(ctx, v, pts);
  ctx.stroke();
  ctx.restore();
}

// The net: strands from the rim to a narrower bottom ring, criss-crossed. `sway` pushes the bottom
// sideways and `pop` stretches it down, both from the ball dropping through.
function paintNet(ctx: CanvasRenderingContext2D, v: View, sway: number, pop: number) {
  const N = 12;
  const len = 1.6 + pop * 0.45;
  const top = (i: number): [number, number, number] => {
    const a = (i / N) * Math.PI * 2;
    return [Math.cos(a) * RIM_R, RIM_Y, Z_HOOP - Math.sin(a) * RIM_R];
  };
  const at = (i: number, k: number): [number, number, number] => {
    const a = (i / N) * Math.PI * 2;
    const r = RIM_R * (1 - 0.42 * k);
    return [Math.cos(a) * r + sway * k * k, RIM_Y - len * k, Z_HOOP - Math.sin(a) * r];
  };
  ctx.strokeStyle = "rgba(246,243,236,0.7)";
  ctx.lineWidth = Math.max(0.6, 0.035 * project(v, 0, 0, Z_HOOP).s);
  for (let i = 0; i < N; i++) {
    const strand: [number, number, number][] = [top(i)];
    for (let k = 1; k <= 4; k++) strand.push(at(i + (k % 2 ? 0.5 : 0), k / 4));
    line(ctx, v, strand);
    ctx.stroke();
  }
  for (let k = 1; k <= 4; k++) {
    const ring: [number, number, number][] = [];
    for (let i = 0; i <= N; i++) ring.push(at(i + (k % 2 ? 0.5 : 0), k / 4));
    line(ctx, v, ring);
    ctx.stroke();
  }
}

// Where the ball is: on its arc (p 0 → 1), then dropping through the net and bouncing (d seconds).
function ballAt(p: number, d: number | null) {
  if (d === null) {
    const z = 3.6 + (Z_HOOP - 3.6) * p;
    const y = 5.4 + (RIM_Y + 0.4 - 5.4) * p + 4 * 7.2 * p * (1 - p);
    const x = -1.6 * (1 - p);
    return { x, y, z };
  }
  const fall = Math.sqrt((2 * (RIM_Y + 0.4 - BALL_R)) / G);
  if (d < fall) return { x: 0.15 * d, y: RIM_Y + 0.4 - 0.5 * G * d * d, z: Z_HOOP - 0.8 * d };
  // One bounce, then a smaller one, rolling away toward the baseline.
  const v1 = G * fall * 0.5;
  const t = d - fall;
  const b1 = (2 * v1) / G;
  const y = t < b1 ? BALL_R + v1 * t - 0.5 * G * t * t : Math.max(BALL_R, BALL_R + v1 * 0.45 * (t - b1) - 0.5 * G * (t - b1) * (t - b1));
  return { x: 0.15 * d, y, z: Z_HOOP - 0.8 * d };
}

function paintBall(ctx: CanvasRenderingContext2D, v: View, b: { x: number; y: number; z: number }, spin: number, alpha: number) {
  const s = project(v, b.x, b.y, b.z);
  const r = Math.max(2.2, BALL_R * s.s);
  // Shadow on the floor.
  const g = project(v, b.x, 0, b.z);
  ctx.fillStyle = `rgba(0,0,0,${0.32 * alpha})`;
  ctx.beginPath();
  ctx.ellipse(g.x, g.y, r * 1.1, r * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(s.x, s.y);
  const shade = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
  shade.addColorStop(0, "#ffb25a");
  shade.addColorStop(0.6, "#e2702a");
  shade.addColorStop(1, "#9c3f12");
  ctx.shadowColor = "rgba(255,166,43,0.45)";
  ctx.shadowBlur = 10;
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  // Seams, turning with the backspin.
  ctx.clip();
  ctx.rotate(spin);
  ctx.strokeStyle = "rgba(42,18,6,0.85)";
  ctx.lineWidth = Math.max(0.7, r * 0.09);
  ctx.beginPath();
  ctx.moveTo(-r, 0);
  ctx.lineTo(r, 0);
  ctx.moveTo(0, -r);
  ctx.lineTo(0, r);
  ctx.moveTo(-r * 0.62, -r);
  ctx.quadraticCurveTo(-r * 0.15, 0, -r * 0.62, r);
  ctx.moveTo(r * 0.62, -r);
  ctx.quadraticCurveTo(r * 0.15, 0, r * 0.62, r);
  ctx.stroke();
  ctx.restore();
}

export default function CourtBackdrop({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const bg = document.createElement("canvas");
    const bgx = bg.getContext("2d")!;
    let view: View = { w: 0, h: 0, cx: 0, hy: 0, f: 1, zNear: 1 };
    let dpr = 1;
    let raf = 0;
    let visible = true;
    let t0 = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      for (const c of [canvas, bg]) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
      }
      // Wide screens put the hoop top right, beside the headline; phones put it above the scoreboard.
      const wide = w > 900;
      const hy = h * (wide ? 0.36 : 0.22);
      const f = wide ? ((h - hy) * 4) / CAM_H : Math.min(((h - hy) * 4) / CAM_H, w * 0.95);
      view = { w, h, cx: wide ? w * 0.84 : w * 0.7, hy, f, zNear: Math.max(0.5, (CAM_H * f) / (h - hy)) };
      bgx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintArena(bgx, view);
    };

    const frame = (now: number) => {
      const t = (now - t0) % LOOP_MS;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(bg, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const p = Math.min(1, Math.max(0, (t - WIND_MS) / FLIGHT_MS));
      const dropT = t - WIND_MS - FLIGHT_MS;
      const d = dropT > 0 ? dropT / 1000 : null;
      // The square and rim flare as the ball drops through, the net swings and settles.
      const glow = d !== null ? Math.max(0, 1 - d / 1.3) : 0;
      const sway = d !== null ? Math.sin(d * 14) * 0.22 * Math.exp(-d * 2.4) : 0;
      const pop = d !== null ? Math.max(0, Math.sin(Math.min(1, d / 0.35) * Math.PI)) * Math.exp(-d * 1.5) : 0;
      paintBoard(ctx, view, glow);
      paintRim(ctx, view, false, glow);
      const inFlight = t > WIND_MS && d === null;
      const inDrop = d !== null && dropT < DROP_MS;
      const fadeIn = Math.min(1, (t - WIND_MS) / 180);
      const fadeOut = inDrop ? Math.min(1, (DROP_MS - dropT) / 300) : 1;
      if (inFlight || inDrop) {
        const b = ballAt(p, d);
        // Trail: fading ghosts along the arc just flown.
        if (inFlight)
          for (let i = 8; i >= 1; i--) {
            const q = p - i * 0.014;
            if (q <= 0) continue;
            const g = ballAt(q, null);
            const s = project(view, g.x, g.y, g.z);
            ctx.fillStyle = `rgba(255,241,214,${0.07 * (1 - i / 9)})`;
            ctx.beginPath();
            ctx.arc(s.x, s.y, Math.max(1.4, BALL_R * 0.8 * s.s), 0, Math.PI * 2);
            ctx.fill();
          }
        paintBall(ctx, view, b, -(p * 9 + (d ?? 0) * 6), Math.min(fadeIn, fadeOut));
      }
      paintNet(ctx, view, sway, pop);
      paintRim(ctx, view, true, glow);
      if (glow > 0) {
        const s = project(view, 0, RIM_Y + 1, Z_HOOP);
        const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, view.w * 0.22);
        g.addColorStop(0, `rgba(255,166,43,${0.2 * glow})`);
        g.addColorStop(1, "rgba(255,166,43,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, view.w, view.h);
      }
    };

    const loop = (now: number) => {
      frame(now);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (reduced || raf || !visible || document.hidden) return;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    resize();
    if (reduced) {
      // One still frame: the ball at the top of its arc.
      t0 = performance.now() - (WIND_MS + FLIGHT_MS * 0.5);
      frame(performance.now());
    } else start();

    const ro = new ResizeObserver(() => {
      resize();
      frame(performance.now());
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(canvas);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none block h-full w-full ${className}`} />;
}
