// Renders the $MADNESS brand images (PFP, banners, share card, badge, site icons) from SVG with the
// site's fonts. Run from this folder: npm install && node render.js. Everything is drawn here, by us:
// no NCAA, conference, school or trophy artwork.
const { Resvg } = require("@resvg/resvg-js");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const BRAND = path.join(ROOT, "public", "brand");
const FONTS = ["Anton-Regular.ttf", "BarlowCondensed-Bold.ttf", "BarlowCondensed-SemiBold.ttf"].map((f) => path.join(__dirname, "fonts", f));

const C = {
  ink: "#070b14",
  night: "#0b1222",
  night2: "#111a2e",
  night3: "#1a2540",
  court: "#4a2c16",
  court2: "#6b3f1e",
  court3: "#8f5a2c",
  chalk: "#f6f3ec",
  amber: "#ffa62b",
  flood: "#fff1d6",
  rim: "#ff7a1f",
  lane: "#c8323c",
};

// The badge, in a 200 box centred at 100,100: a basketball over a spotlit hardwood court, ticker
// and year. Same artwork as src/components/Badge.tsx.
function badge(id) {
  const boards = Array.from({ length: 12 }, (_, i) => `<rect x="40" y="${40 + i * 10}" width="120" height="10" fill="${i % 2 ? "#7a4a22" : "#9c6534"}"/>`).join("");
  const seams = Array.from({ length: 12 }, (_, i) => `<rect x="${46 + ((i * 37) % 100)}" y="${40 + i * 10}" width="1.2" height="10" fill="${C.court}" opacity="0.6"/>`).join("");
  return `
  <defs>
    <path id="${id}-top" d="M 38 100 A 62 62 0 0 1 162 100"/>
    <path id="${id}-bot" d="M 21 100 A 79 79 0 0 0 179 100"/>
    <clipPath id="${id}-disc"><circle cx="100" cy="100" r="52"/></clipPath>
    <clipPath id="${id}-ball"><circle cx="100" cy="98" r="29"/></clipPath>
    <radialGradient id="${id}-glow" cx="0.5" cy="0.1" r="0.8">
      <stop offset="0" stop-color="${C.flood}" stop-opacity="0.5"/><stop offset="1" stop-color="${C.flood}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${id}-shade" cx="0.36" cy="0.3" r="0.8">
      <stop offset="0" stop-color="#ffb25a"/><stop offset="0.55" stop-color="#e2702a"/><stop offset="1" stop-color="#9c3f12"/>
    </radialGradient>
  </defs>
  <circle cx="100" cy="100" r="96" fill="${C.amber}" stroke="${C.ink}" stroke-width="4"/>
  <circle cx="100" cy="100" r="86" fill="${C.night2}" stroke="${C.ink}" stroke-width="3"/>
  <text font-family="Anton" font-size="20" letter-spacing="2.6" fill="${C.amber}"><textPath href="#${id}-top" startOffset="50%" text-anchor="middle">$MADNESS</textPath></text>
  <text font-family="Anton" font-size="17" letter-spacing="5" fill="${C.chalk}"><textPath href="#${id}-bot" startOffset="50%" text-anchor="middle">2027</textPath></text>
  <circle cx="30" cy="100" r="3.2" fill="${C.amber}"/>
  <circle cx="170" cy="100" r="3.2" fill="${C.amber}"/>
  <circle cx="100" cy="100" r="55" fill="${C.chalk}" stroke="${C.ink}" stroke-width="3"/>
  <g clip-path="url(#${id}-disc)">
    <rect x="40" y="40" width="120" height="120" fill="${C.court3}"/>
    ${boards}${seams}
    <path d="M72 160V136h56v24" fill="${C.lane}" opacity="0.55"/>
    <path d="M72 160V136h56v24" fill="none" stroke="${C.chalk}" stroke-width="2" opacity="0.8"/>
    <circle cx="100" cy="136" r="16" fill="none" stroke="${C.chalk}" stroke-width="2" opacity="0.8"/>
    <circle cx="100" cy="100" r="52" fill="url(#${id}-glow)"/>
  </g>
  <ellipse cx="102" cy="131" rx="22" ry="4.5" fill="${C.ink}" opacity="0.4"/>
  <circle cx="100" cy="98" r="29" fill="url(#${id}-shade)" stroke="${C.ink}" stroke-width="3"/>
  <g clip-path="url(#${id}-ball)" fill="none" stroke="#2a1206" stroke-width="2.6" stroke-linecap="round">
    <path d="M100 66v64"/><path d="M68 98h64"/>
    <path d="M78 72c10 8 14 17 14 26s-4 18-14 26"/><path d="M122 72c-10 8-14 17-14 26s4 18 14 26"/>
  </g>
  <path d="M84 80a20 20 0 0 1 14-7" fill="none" stroke="${C.flood}" stroke-width="3" stroke-linecap="round" opacity="0.45"/>`;
}

// The badge placed with its centre at (cx, cy) and outer radius r.
const placeBadge = (id, cx, cy, r) => `<g transform="translate(${cx - r * 1.0417} ${cy - r * 1.0417}) scale(${(r * 2.0833) / 200})">${badge(id)}</g>`;

// A dark arena: stands, spotlight beams, and the hardwood running away from the camera to the
// baseline under the basket at (vx, horizon). World units are feet; the camera stands 8 ft up.
function arena(id, w, h, { horizon = h * 0.5, vx = w / 2, hoop = false, lights = [0.1, 0.45, 0.85] } = {}) {
  const CAM = 8;
  const zNear = 10;
  const F = ((h - horizon) * zNear) / CAM;
  const P = (X, Y, z) => [vx + (X * F) / z, horizon + ((CAM - Y) * F) / z];
  const pts = (list) => list.map(([X, Y, z]) => P(X, Y, z).map((n) => n.toFixed(1)).join(",")).join(" ");
  const BASE = 60;
  const HOOP = BASE - 5.25;
  let s = `
  <defs>
    <linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#03060c"/><stop offset="1" stop-color="#141e34"/>
    </linearGradient>
    <linearGradient id="${id}-beam" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${C.flood}" stop-opacity="0.22"/><stop offset="1" stop-color="${C.flood}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${id}-fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${C.night}" stop-opacity="0.9"/><stop offset="0.3" stop-color="${C.night}" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="${id}-pool" cx="0.5" cy="0.6" r="0.7">
      <stop offset="0" stop-color="${C.flood}" stop-opacity="0.2"/><stop offset="1" stop-color="${C.flood}" stop-opacity="0"/>
    </radialGradient>
    <filter id="${id}-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${w / 300}"/></filter>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#${id}-sky)"/>`;
  // Stands: two tiers with a speckled crowd, a few in orange.
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const foot = P(0, 0, BASE + 10)[1];
  for (const [top, color] of [
    [foot - h * 0.26, "#0a1120"],
    [foot - h * 0.13, "#0d1627"],
  ])
    s += `<path d="M0 ${foot} L0 ${top + h * 0.03} Q${w / 2} ${top - h * 0.04} ${w} ${top + h * 0.03} L${w} ${foot} Z" fill="${color}"/>`;
  for (let i = 0; i < w * 1.1; i++) {
    const x = rnd() * w;
    const y = foot - h * 0.25 + rnd() * h * 0.25;
    const warm = rnd() < 0.12;
    s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(w / 800).toFixed(2)}" height="${(w / 800).toFixed(2)}" fill="${warm ? C.amber : C.flood}" opacity="${(0.06 + rnd() * 0.2).toFixed(2)}"/>`;
  }
  // Spotlight beams from the catwalk.
  for (const f of lights) {
    const x0 = w * f;
    const tx = vx + (x0 - vx) * 0.35;
    s += `<polygon points="${x0 - w * 0.005},0 ${x0 + w * 0.005},0 ${tx + w * 0.12},${h} ${tx - w * 0.12},${h}" fill="url(#${id}-beam)"/>`;
  }
  // Out of bounds behind the baseline, then the hardwood: plank wedges converging on the basket.
  const [, baseY] = P(0, 0, BASE);
  s += `<rect x="0" y="${foot}" width="${w}" height="${baseY - foot}" fill="#1a1210"/>`;
  s += `<rect x="0" y="${baseY}" width="${w}" height="${h - baseY}" fill="${C.court2}"/>`;
  const tones = ["#6b3f1e", "#643a1c", "#714320", "#683d1d"];
  const zMin = (CAM * F) / (h - horizon) * 0.98;
  for (let X = -120; X < 120; X += 2) {
    s += `<polygon points="${pts([
      [X, 0, zMin],
      [X + 2, 0, zMin],
      [X + 2, 0, BASE],
      [X, 0, BASE],
    ])}" fill="${tones[Math.floor(rnd() * tones.length)]}"/>`;
  }
  // The lane, the free-throw circle and the three-point arc.
  const FT = BASE - 19;
  s += `<polygon points="${pts([
    [-6, 0, BASE],
    [6, 0, BASE],
    [6, 0, FT],
    [-6, 0, FT],
  ])}" fill="${C.lane}" opacity="0.5"/>`;
  const line = (list) => `<polyline points="${pts(list)}" fill="none" stroke="${C.chalk}" stroke-width="${(w / 520).toFixed(2)}" opacity="0.65"/>`;
  s += line([
    [-60, 0, BASE],
    [60, 0, BASE],
  ]);
  s += line([
    [-6, 0, BASE],
    [-6, 0, FT],
    [6, 0, FT],
    [6, 0, BASE],
  ]);
  const circle = [];
  for (let a = 0; a <= Math.PI * 2 + 0.01; a += Math.PI / 24) circle.push([Math.cos(a) * 6, 0, FT + Math.sin(a) * 6]);
  s += line(circle);
  const arc = [[-22, 0, BASE]];
  for (let a = Math.PI - 0.38; a >= 0.38; a -= Math.PI / 48) arc.push([Math.cos(a) * 23.75, 0, HOOP - Math.sin(a) * 23.75]);
  arc.push([22, 0, HOOP - Math.sin(0.38) * 23.75], [22, 0, BASE]);
  s += line(arc);
  s += `<rect x="0" y="${baseY}" width="${w}" height="${h - baseY}" fill="url(#${id}-pool)"/>`;
  s += `<rect x="0" y="${foot}" width="${w}" height="${h - foot}" fill="url(#${id}-fade)"/>`;
  if (hoop) {
    const BOARD = HOOP + 1.25;
    const sw = (z) => ((0.12 * F) / z).toFixed(2);
    // Support, backboard, rim and net.
    s += `<polyline points="${pts([
      [0, 10.2, BOARD + 0.2],
      [0, 12, BOARD + 5],
      [0, 0, BOARD + 5],
    ])}" fill="none" stroke="#1c2438" stroke-width="${((0.5 * F) / (BOARD + 5)).toFixed(1)}" stroke-linecap="round"/>`;
    const [bx0, by0] = P(-3, 12.5, BOARD);
    const [bx1, by1] = P(3, 9, BOARD);
    s += `<rect x="${bx0}" y="${by0}" width="${bx1 - bx0}" height="${by1 - by0}" fill="#c8dcff" fill-opacity="0.1" stroke="${C.chalk}" stroke-width="${sw(BOARD)}"/>`;
    const [sx0, sy0] = P(-1, 11.5, BOARD);
    const [sx1, sy1] = P(1, 10, BOARD);
    s += `<rect x="${sx0}" y="${sy0}" width="${sx1 - sx0}" height="${sy1 - sy0}" fill="none" stroke="${C.amber}" stroke-width="${sw(BOARD)}"/>`;
    const [rx, ry] = P(0, 10, HOOP);
    const rr = (0.75 * F) / HOOP;
    const net = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const top = [rx + Math.cos(a) * rr, ry + Math.sin(a) * rr * 0.3];
      const bot = [rx + Math.cos(a + 0.3) * rr * 0.58, ry + rr * 1.9 + Math.sin(a + 0.3) * rr * 0.16];
      net.push(`M${top[0].toFixed(1)} ${top[1].toFixed(1)} L${bot[0].toFixed(1)} ${bot[1].toFixed(1)}`);
    }
    s += `<path d="${net.join(" ")}" stroke="${C.chalk}" stroke-width="${(rr / 14).toFixed(2)}" opacity="0.8" fill="none"/>`;
    s += `<ellipse cx="${rx}" cy="${ry + rr * 1.9}" rx="${rr * 0.58}" ry="${rr * 0.16}" stroke="${C.chalk}" stroke-width="${(rr / 14).toFixed(2)}" opacity="0.8" fill="none"/>`;
    s += `<ellipse cx="${rx}" cy="${ry}" rx="${rr}" ry="${rr * 0.3}" fill="none" stroke="${C.rim}" stroke-width="${(rr / 5).toFixed(2)}" filter="url(#${id}-glow)" opacity="0.9"/>`;
    s += `<ellipse cx="${rx}" cy="${ry}" rx="${rr}" ry="${rr * 0.3}" fill="none" stroke="${C.rim}" stroke-width="${(rr / 7).toFixed(2)}"/>`;
  }
  return s;
}

// A heavy condensed headline with a soft spotlight halo.
const headline = (id, x, y, size, text, fill, anchor = "start") => `
  <defs><filter id="${id}" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="${size / 14}"/></filter></defs>
  <text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Anton" font-size="${size}" fill="${fill}" opacity="0.45" filter="url(#${id})">${text}</text>
  <text x="${x}" y="${y + size * 0.05}" text-anchor="${anchor}" font-family="Anton" font-size="${size}" fill="#000" opacity="0.5">${text}</text>
  <text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Anton" font-size="${size}" fill="${fill}">${text}</text>`;

const pill = (x, y, w, h, size, text) => `
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h * 0.18}" fill="${C.amber}"/>
  <text x="${x + w / 2}" y="${y + h / 2 + size * 0.36}" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="${size}" letter-spacing="${size * 0.12}" fill="${C.ink}">${text}</text>`;

const label = (x, y, size, text, fill = C.chalk, anchor = "start", opacity = 1) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Barlow Condensed" font-weight="700" font-size="${size}" letter-spacing="${size * 0.22}" fill="${fill}" opacity="${opacity}">${text}</text>`;

function pfp() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  ${arena("p", 1024, 1024, { horizon: 520 })}
  <circle cx="512" cy="512" r="430" fill="${C.ink}" opacity="0.35"/>
  ${placeBadge("pb", 512, 512, 400)}
</svg>`;
}

// X banner, designed at 1500x500 and exported at 1500, 1200 and 600 wide. The profile photo sits
// over the bottom-left corner, so the words start a third of the way in.
function banner() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1500 500" width="1500" height="500">
  ${arena("b", 1500, 500, { horizon: 250, vx: 1330, lights: [0.3, 0.62, 0.95] })}
  <rect width="1500" height="500" fill="${C.ink}" opacity="0.2"/>
  ${label(444, 128, 25, "FINAL FOUR · DETROIT · APR 3–5, 2027 · ON-CHAIN", C.amber)}
  ${headline("bh1", 440, 240, 86, "MARCH MADNESS", C.chalk)}
  ${headline("bh2", 1010, 240, 86, "2027", C.amber)}
  ${pill(444, 288, 400, 58, 28, "$MADNESS · ON PUMP.FUN")}
  ${label(446, 398, 24, "16 TEAM COINS · 5 CONFERENCES · EVERY TRADE BURNS $MADNESS", C.chalk, "start", 0.85)}
  ${placeBadge("bb", 1330, 240, 124)}
</svg>`;
}

// Share card for X / Telegram, 1200x630.
function og() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  ${arena("o", 1200, 630, { horizon: 330, vx: 960, hoop: true, lights: [0.4, 0.7, 0.97] })}
  <rect width="1200" height="630" fill="${C.ink}" opacity="0.22"/>
  ${label(70, 118, 26, "FINAL FOUR · FORD FIELD, DETROIT · APR 3–5, 2027", C.amber)}
  ${headline("oh1", 64, 250, 120, "MARCH MADNESS", C.chalk)}
  ${headline("oh2", 64, 398, 150, "2027", C.amber)}
  ${pill(70, 450, 420, 64, 31, "$MADNESS · ON PUMP.FUN")}
  ${label(72, 566, 25, "16 TEAMS · 5 CONFERENCES · EVERY TRADE BURNS", C.chalk, "start", 0.85)}
  ${placeBadge("ob", 1010, 470, 120)}
</svg>`;
}

// The badge alone on transparent, for the site and anywhere else.
const badgeOnly = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">${badge("x")}</svg>`;

// Simplified mark for tiny favicons (16-48px), where the ring lettering would be noise.
function mark() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  <circle cx="100" cy="100" r="96" fill="${C.amber}" stroke="${C.ink}" stroke-width="8"/>
  <circle cx="100" cy="100" r="76" fill="#e2702a" stroke="${C.ink}" stroke-width="8"/>
  <g fill="none" stroke="${C.ink}" stroke-width="9" stroke-linecap="round">
    <path d="M100 28v144"/><path d="M28 100h144"/>
    <path d="M52 46c22 16 30 34 30 54s-8 38-30 54"/><path d="M148 46c-22 16-30 34-30 54s8 38 30 54"/>
  </g>
</svg>`;
}

function render(svg, file, width) {
  const r = new Resvg(svg, {
    font: { fontFiles: FONTS, loadSystemFonts: false, defaultFontFamily: "Barlow Condensed" },
    fitTo: { mode: "width", value: width },
  });
  const png = r.render().asPng();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, png);
  return png;
}

async function main() {
  const out = [];
  const put = (svg, file, width) => {
    render(svg, file, width);
    out.push(path.relative(ROOT, file));
  };
  for (const w of [1024, 400]) put(pfp(), path.join(BRAND, `madness-pfp-${w}.png`), w);
  for (const [w, h] of [
    [1500, 500],
    [1200, 400],
    [600, 200],
  ])
    put(banner(), path.join(BRAND, `madness-banner-${w}x${h}.png`), w);
  put(badgeOnly(), path.join(BRAND, "badge.png"), 512);
  put(og(), path.join(ROOT, "public", "og.png"), 1200);
  // Site icons: browser tab, phone home screen, and a multi-size favicon.ico.
  put(pfp(), path.join(ROOT, "src", "app", "icon.png"), 512);
  put(pfp(), path.join(ROOT, "src", "app", "apple-icon.png"), 180);
  const small = [16, 32, 48].map((w) => new Resvg(mark(), { fitTo: { mode: "width", value: w } }).render().asPng());
  const toIco = require("png-to-ico");
  fs.writeFileSync(path.join(ROOT, "src", "app", "favicon.ico"), await toIco(small));
  out.push("src/app/favicon.ico");
  console.log(out.join("\n"));
}

if (require.main === module)
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });

module.exports = { C, badge, placeBadge, arena, headline, pill, label, render };
