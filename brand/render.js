// Renders the $MADNESS brand images (PFP, banners, share card, badge, site icons) from SVG with the
// site's fonts. Run from this folder: npm install && node render.js. Everything is drawn here, by us:
// no NCAA, conference, school or trophy artwork.
const { Resvg } = require("@resvg/resvg-js");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const zlib = require("node:zlib");

const ROOT = path.join(__dirname, "..");
const BRAND = path.join(ROOT, "public", "brand");

// The site's palette (src/app/globals.css).
const C = {
  paper: "#f5f0e6",
  paper2: "#ebe3d2",
  card: "#fffdf8",
  ink: "#14151c",
  ink2: "#22242f",
  hoop: "#ff5b1a",
  hoopDeep: "#c23c05",
  volt: "#d4ff3a",
  cobalt: "#3045ff",
};

// The site's fonts, from @fontsource (SIL Open Font License). resvg reads TrueType/OpenType, so the
// WOFF files are unpacked to plain font files in the temp folder first.
const FONT_SRC = [
  ["bricolage-grotesque", "bricolage-grotesque-latin-800-normal"],
  ["bricolage-grotesque", "bricolage-grotesque-latin-700-normal"],
  ["geist-mono", "geist-mono-latin-700-normal"],
  ["geist-mono", "geist-mono-latin-500-normal"],
  ["permanent-marker", "permanent-marker-latin-400-normal"],
];
const DISPLAY = "Bricolage Grotesque";
const MONO = "Geist Mono";
const HAND = "Permanent Marker";

function woffToSfnt(woff) {
  if (woff.toString("ascii", 0, 4) !== "wOFF") throw new Error("not a WOFF file");
  const flavor = woff.readUInt32BE(4);
  const n = woff.readUInt16BE(12);
  const tables = [];
  for (let i = 0; i < n; i++) {
    const o = 44 + i * 20;
    const [offset, comp, orig] = [woff.readUInt32BE(o + 4), woff.readUInt32BE(o + 8), woff.readUInt32BE(o + 12)];
    const raw = woff.subarray(offset, offset + comp);
    tables.push({ tag: woff.subarray(o, o + 4), checksum: woff.readUInt32BE(o + 16), data: comp < orig ? zlib.inflateSync(raw) : raw });
  }
  const pow = 2 ** Math.floor(Math.log2(n));
  const head = Buffer.alloc(12 + n * 16);
  head.writeUInt32BE(flavor, 0);
  head.writeUInt16BE(n, 4);
  head.writeUInt16BE(pow * 16, 6);
  head.writeUInt16BE(Math.log2(pow), 8);
  head.writeUInt16BE(n * 16 - pow * 16, 10);
  const body = [];
  let at = head.length;
  tables.forEach((t, i) => {
    const o = 12 + i * 16;
    t.tag.copy(head, o);
    head.writeUInt32BE(t.checksum, o + 4);
    head.writeUInt32BE(at, o + 8);
    head.writeUInt32BE(t.data.length, o + 12);
    const pad = (4 - (t.data.length % 4)) % 4;
    body.push(t.data, Buffer.alloc(pad));
    at += t.data.length + pad;
  });
  return Buffer.concat([head, ...body]);
}

let fontFiles;
function fonts() {
  if (fontFiles) return fontFiles;
  const dir = path.join(os.tmpdir(), "madness-brand-fonts");
  fs.mkdirSync(dir, { recursive: true });
  fontFiles = FONT_SRC.map(([pkg, file]) => {
    const out = path.join(dir, `${file}.ttf`);
    const src = require.resolve(`@fontsource/${pkg}/files/${file}.woff`);
    fs.writeFileSync(out, woffToSfnt(fs.readFileSync(src)));
    return out;
  });
  return fontFiles;
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

// The badge, in a 200 box: a bracket feeding a basketball on an ink tile. Same artwork as
// src/components/Badge.tsx.
function badge(id) {
  return `
  <defs><clipPath id="${id}-ball"><circle cx="128" cy="100" r="50"/></clipPath></defs>
  <rect x="4" y="4" width="192" height="192" rx="46" fill="${C.ink}"/>
  <g fill="none" stroke="${C.volt}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round">
    <path d="M28 52H60V148H28"/><path d="M60 100H80"/>
  </g>
  <circle cx="128" cy="100" r="50" fill="${C.hoop}"/>
  <g clip-path="url(#${id}-ball)" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round">
    <path d="M128 46V154"/><path d="M74 100H182"/>
    <path d="M94 58C110 74 115 88 115 100S110 126 94 142"/><path d="M162 58C146 74 141 88 141 100S146 126 162 142"/>
  </g>
  <circle cx="128" cy="100" r="50" fill="none" stroke="${C.ink}" stroke-width="6"/>`;
}

// The badge centred at cx,cy; r is half the tile's width.
const placeBadge = (id, cx, cy, r, rotate = 0) =>
  `<g transform="translate(${cx} ${cy}) rotate(${rotate}) scale(${(r * 2.0833) / 200}) translate(-100 -100)">${badge(id)}</g>`;

// The site's background: graph paper, with optional outlined colour discs ([cx, cy, r, fill]).
function sheet(id, w, h, { grid = 32, fill = C.paper, discs = [] } = {}) {
  return `
  <defs><pattern id="${id}-grid" width="${grid}" height="${grid}" patternUnits="userSpaceOnUse">
    <path d="M${grid} 0V${grid}H0" fill="none" stroke="${C.ink}" stroke-opacity="0.08" stroke-width="1.5"/>
  </pattern></defs>
  <rect width="${w}" height="${h}" fill="${fill}"/>
  <rect width="${w}" height="${h}" fill="url(#${id}-grid)"/>
  ${discs.map(([cx, cy, r, f]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" stroke="${C.ink}" stroke-width="3"/>`).join("")}`;
}

// A faint four-into-one bracket, as drawn behind the site's page headers.
function bracket(x, y, w, h, { stroke = C.ink, opacity = 0.22, width = 3 } = {}) {
  const ys = [0, 1, 2, 3].map((i) => y + (h * (2 * i + 1)) / 8);
  const a = x + w * 0.4;
  const b = x + w * 0.74;
  const m1 = (ys[0] + ys[1]) / 2;
  const m2 = (ys[2] + ys[3]) / 2;
  const d = `M${x} ${ys[0]}H${a}V${ys[1]}H${x}M${x} ${ys[2]}H${a}V${ys[3]}H${x}M${a} ${m1}H${b}V${m2}H${a}M${b} ${(m1 + m2) / 2}H${x + w}`;
  return `<path d="${d}" fill="none" stroke="${stroke}" stroke-opacity="${opacity}" stroke-width="${width}" stroke-linejoin="round"/>`;
}

// Heavy display headline, tight like the site's h1.
const headline = (id, x, y, size, text, fill = C.ink, anchor = "start") =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${DISPLAY}" font-weight="800" font-size="${size}" letter-spacing="${(-size * 0.045).toFixed(1)}" fill="${fill}">${esc(text)}</text>`;

// The volt highlighter stroke the site puts behind key words.
const hl = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h * 0.12}" fill="${C.volt}" transform="rotate(-1.2 ${x} ${y + h})"/>`;

// Small mono label.
const label = (x, y, size, text, fill = C.ink, anchor = "start", opacity = 1) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${MONO}" font-weight="700" font-size="${size}" letter-spacing="${(size * 0.06).toFixed(1)}" fill="${fill}" opacity="${opacity}">${esc(text)}</text>`;

// Marker note.
const note = (x, y, size, text, fill = C.hoopDeep, rotate = -1.5) =>
  `<text x="${x}" y="${y}" font-family="${HAND}" font-size="${size}" fill="${fill}" transform="rotate(${rotate} ${x} ${y})">${esc(text)}</text>`;

// A paper cut-out: ink border and hard ink shadow, like the site's cards and buttons.
const panel = (x, y, w, h, { fill = C.card, r = 18, shadow = 6, stroke = 3 } = {}) => `
  <rect x="${x + shadow}" y="${y + shadow}" width="${w}" height="${h}" rx="${r}" fill="${C.ink}"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${C.ink}" stroke-width="${stroke}"/>`;

// Rounded pill button with a hard shadow.
const pill = (x, y, w, h, size, text, { fill = C.hoop, color = C.ink } = {}) => `
  ${panel(x, y, w, h, { fill, r: h / 2, shadow: Math.round(h / 11) })}
  <text x="${x + w / 2}" y="${y + h / 2 + size * 0.36}" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="${size}" letter-spacing="${(size * 0.04).toFixed(1)}" fill="${color}">${esc(text)}</text>`;

function pfp() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  ${sheet("p", 1024, 1024, { grid: 64, fill: C.volt, discs: [[860, 900, 330, C.hoop]] })}
  ${placeBadge("pb", 512, 512, 310, -6)}
</svg>`;
}

// X banner, designed at 1500x500 and exported at 1500, 1200 and 600 wide. The profile photo sits
// over the bottom-left corner, so the words start a third of the way in.
function banner() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1500 500" width="1500" height="500">
  ${sheet("b", 1500, 500, { discs: [[1450, 300, 250, C.hoop], [1130, -20, 120, C.volt]] })}
  ${label(446, 116, 22, "FINAL FOUR · DETROIT · APR 3–5, 2027", C.hoopDeep)}
  ${headline("bh1", 440, 206, 86, "March Madness")}
  ${hl(436, 230, 236, 84)}
  ${headline("bh2", 440, 296, 86, "2027")}
  ${pill(706, 242, 370, 58, 22, "$MADNESS · ON PUMP.FUN")}
  ${note(446, 384, 27, "16 team coins · 5 conferences · every trade burns")}
  ${placeBadge("bb", 1365, 270, 112, -8)}
</svg>`;
}

// Share card for X / Telegram, 1200x630.
function og() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  ${sheet("o", 1200, 630, { discs: [[1110, 90, 210, C.volt], [1030, 610, 240, C.hoop]] })}
  ${bracket(880, 250, 170, 210, { opacity: 0.25 })}
  ${label(70, 104, 24, "FINAL FOUR · FORD FIELD, DETROIT · APR 3–5, 2027", C.hoopDeep)}
  ${headline("oh1", 62, 236, 116, "March Madness")}
  ${hl(58, 268, 350, 128)}
  ${headline("oh2", 62, 380, 150, "2027")}
  ${pill(450, 300, 410, 70, 27, "$MADNESS · ON PUMP.FUN")}
  ${note(72, 498, 32, "16 teams · 5 conferences · every trade burns")}
  ${label(72, 572, 20, "ONE COIN PER TITLE CONTENDER · ONE PER CONFERENCE", C.ink, "start", 0.6)}
  ${placeBadge("ob", 1040, 420, 112, -8)}
</svg>`;
}

// The badge alone on transparent, for the site and anywhere else.
const badgeOnly = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">${badge("x")}</svg>`;

// Simplified mark for tiny favicons (16-48px), where the ball's seams would be noise.
function mark() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  <rect x="0" y="0" width="200" height="200" rx="44" fill="${C.ink}"/>
  <path d="M22 46H58V154H22M58 100H74" fill="none" stroke="${C.volt}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="132" cy="100" r="54" fill="${C.hoop}"/>
  <path d="M132 50V150M82 100H182" fill="none" stroke="${C.ink}" stroke-width="11"/>
</svg>`;
}

function render(svg, file, width) {
  const r = new Resvg(svg, {
    font: { fontFiles: fonts(), loadSystemFonts: false, defaultFontFamily: MONO },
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

module.exports = { C, DISPLAY, MONO, HAND, esc, badge, placeBadge, sheet, bracket, headline, hl, label, note, panel, pill, render };
