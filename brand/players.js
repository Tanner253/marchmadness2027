// X post graphic: the player coins are live. 1200x675 design, exported at 1600x900 to
// brand/out/x-post-players.png, plus the caption to post with it.
//
//   node players.js        every player coin the creator wallet launched, paired to its team
//
// Players are read live: the site's /api/stats/ lists the wallet's coins, DexScreener says which
// team coin each one trades against, and the team colours come from src/config/candidates.ts.
// Drawn by us: team colours and names only, no photos, no logos. Brand fonts have no emoji or
// arrows, so emoji only go in the caption and arrows are drawn.
const fs = require("node:fs");
const path = require("node:path");
const { C, placeBadge, stadium, headline, label, render } = require("./render.js");

const SITE = "https://www.marchmadness2027.fun";
const OUT = path.join(__dirname, "out");
const CONSTS = { CHALK: "#f4f7f2", INK: "#050b14" };

// Teams from the site config: name, ticker and colours.
function teams() {
  const src = fs.readFileSync(path.join(__dirname, "..", "src", "config", "candidates.ts"), "utf8");
  const out = [];
  for (const m of src.matchAll(/\{ id: "([^"]+)", name: "([^"]+)".*?abbr: "([^"]+)", ticker: "([^"]+)".*?color: "([^"]+)", stripe: "([^"]+)", on: (\w+|"[^"]+")/g)) {
    const on = m[7].startsWith('"') ? m[7].slice(1, -1) : CONSTS[m[7]];
    out.push({ id: m[1], name: m[2], abbr: m[3], ticker: m[4], color: m[5], stripe: m[6], on });
  }
  return out;
}

async function players() {
  const norm = (s) => s.replace(/[^a-z0-9]/gi, "").toUpperCase();
  const stats = await fetch(`${SITE}/api/stats/`).then((r) => r.json());
  const coins = (stats.coins ?? []).filter((c) => !c.main);
  const config = teams();
  const pairs = await fetch(`https://api.dexscreener.com/tokens/v1/solana/${coins.map((c) => c.mint).join(",")}`).then((r) => r.json());
  const quoteOf = new Map(pairs.map((p) => [p.baseToken.address, p.quoteToken.address]));
  // The team coins: the wallet's coins named after a team.
  const teamOfMint = new Map(coins.flatMap((c) => config.filter((t) => norm(c.name) === norm(t.name)).map((t) => [c.mint, t])));
  const list = [];
  for (const c of coins) {
    const team = teamOfMint.get(quoteOf.get(c.mint));
    if (!team || teamOfMint.has(c.mint)) continue;
    const [first, ...rest] = c.name.trim().split(/\s+/);
    list.push({ first: rest.length ? first : "", last: rest.length ? rest.join(" ") : first, ticker: c.symbol.replace(/^\$/, "").toUpperCase(), team });
  }
  return list;
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

// One player card in team colours: shoulder stripes, first name, last name, ticker, initials
// watermark, and the team coin it trades against along the bottom.
function card(i, p, x, y, w, h) {
  const t = p.team;
  const id = `c${i}`;
  const last = p.last.toUpperCase();
  const size = Math.min(40, (w - 28) / (last.length * 0.54));
  const initials = `${p.first.slice(0, 1)}${p.last.slice(0, 1)}`.toUpperCase();
  const tick = `$${p.ticker}`;
  const barH = 50;
  return `
  <defs>
    <clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/></clipPath>
    <linearGradient id="${id}-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0.45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.45"/></linearGradient>
  </defs>
  <rect x="${x + 4}" y="${y + 8}" width="${w}" height="${h}" rx="12" fill="#000" opacity="0.45"/>
  <g clip-path="url(#${id})">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${t.color}"/>
    <rect x="${x}" y="${y}" width="${w}" height="9" fill="${t.stripe}"/>
    <rect x="${x}" y="${y + 13}" width="${w}" height="4" fill="${t.stripe}" opacity="0.7"/>
    <text x="${x + w + 4}" y="${y + h - barH + 14}" text-anchor="end" font-family="Anton" font-size="118" fill="${t.on}" opacity="0.15">${initials}</text>
    <rect x="${x}" y="${y}" width="${w}" height="${h - barH}" fill="url(#${id}-g)"/>
    <text x="${x + 14}" y="${y + 44}" font-family="Barlow Condensed" font-weight="700" font-size="15" letter-spacing="3.5" fill="${t.on}" opacity="0.85">${esc(p.first.toUpperCase())}</text>
    <text x="${x + 14}" y="${y + 44 + size * 1.02}" font-family="Anton" font-size="${size.toFixed(1)}" fill="${t.on}">${esc(last)}</text>
    <rect x="${x + 14}" y="${y + 96}" width="${tick.length * 8.6 + 14}" height="22" rx="3" fill="${C.ink}"/>
    <text x="${x + 21}" y="${y + 112}" font-family="Barlow Condensed" font-weight="700" font-size="14" letter-spacing="1.5" fill="${C.amber}">${esc(tick)}</text>
    <rect x="${x}" y="${y + h - barH}" width="${w}" height="${barH}" fill="${C.ink}"/>
    <rect x="${x}" y="${y + h - barH}" width="${w}" height="1.5" fill="${C.chalk}" opacity="0.18"/>
    <text x="${x + w / 2}" y="${y + h - barH + 19}" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="12" letter-spacing="2.6" fill="${C.chalk}" opacity="0.6">PAIRED TO</text>
    <text x="${x + w / 2}" y="${y + h - 10}" text-anchor="middle" font-family="Anton" font-size="21" letter-spacing="0.5" fill="${C.amber}">$${esc(t.ticker)}</text>
  </g>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="none" stroke="${C.chalk}" stroke-opacity="0.2" stroke-width="1.5"/>`;
}

// PLAYER > TEAM > $SUPERBOWL, with drawn arrows.
function chain(x, y) {
  const parts = [
    ["PLAYER COIN", C.chalk],
    ["TEAM COIN", C.chalk],
    ["$SUPERBOWL", C.amber],
  ];
  let s = "";
  let cx = x;
  parts.forEach(([t, fill], i) => {
    const w = t.length * 13.2 + 30;
    const main = i === 2;
    s += `<rect x="${cx}" y="${y}" width="${w}" height="40" rx="6" fill="${main ? C.amber : C.ink}" fill-opacity="${main ? 1 : 0.85}" stroke="${main ? C.amber : C.chalk}" stroke-opacity="${main ? 1 : 0.3}" stroke-width="1.5"/>`;
    s += `<text x="${cx + w / 2}" y="${y + 28}" text-anchor="middle" font-family="${main ? "Anton" : "Barlow Condensed"}" font-weight="700" font-size="${main ? 24 : 20}" letter-spacing="${main ? 1 : 3}" fill="${main ? C.ink : fill}">${t}</text>`;
    cx += w;
    if (i < 2) {
      s += `<path d="M${cx + 12} ${y + 20} H${cx + 34} M${cx + 26} ${y + 12} L${cx + 35} ${y + 20} L${cx + 26} ${y + 28}" fill="none" stroke="${C.amber}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
      cx += 47;
    }
  });
  return s;
}

function post(list) {
  // Up to six across; more than six shows the first six (oldest first) and a count.
  const shown = list.slice(0, 6);
  const n = shown.length;
  const gap = 14;
  const w = Math.min(176, (1096 - gap * (n - 1)) / n);
  const x0 = (1200 - (w * n + gap * (n - 1))) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675">
  ${stadium("p", 1200, 675, { horizon: 330, vx: 600, lights: [0.62, 0.985] })}
  <rect width="1200" height="675" fill="${C.ink}" opacity="0.3"/>
  ${label(58, 70, 22, "SUPER BOWL 2027 · NEW ON THE FIELD", C.amber)}
  ${headline("ph", 54, 190, 112, "PLAYER COINS", C.chalk)}
  ${headline("ph2", 58, 262, 64, "ARE LIVE", C.amber)}
  ${chain(334, 222)}
  ${placeBadge("pb", 1072, 128, 82)}
  ${shown.map((p, i) => card(i, p, x0 + i * (w + gap), 300, w, 214)).join("")}
  ${label(58, 572, 22, `${list.length} PLAYERS · EVERY PLAYER BUY FEEDS THE TEAM AND $SUPERBOWL`, C.chalk, "start", 0.9)}
  <text x="58" y="624" font-family="Anton" font-size="38" letter-spacing="3" fill="${C.amber}">SUPERBOWL2027.FUN/PLAYERS</text>
</svg>`;
}

function caption(list) {
  return [
    "🏈 Player coins are live on Super Bowl 2027.",
    "",
    "Every player coin trades against its team's coin, and every team coin trades against $SUPERBOWL. Every player buy is buy volume for the team and for $SUPERBOWL.",
    "",
    ...list.map((p) => `$${p.ticker} → $${p.team.ticker}`),
    "",
    "🔥 Fees from every coin are claimed every 5 minutes and burned.",
    "",
    "marchmadness2027.fun/players",
  ].join("\n");
}

async function main() {
  const list = await players();
  if (!list.length) throw new Error("No player coins found");
  fs.mkdirSync(OUT, { recursive: true });
  render(post(list), path.join(OUT, "x-post-players.png"), 1600);
  fs.writeFileSync(path.join(OUT, "x-post-players-caption.txt"), caption(list));
  console.log(`rendered out/x-post-players.png (${list.length} players)\n\n${caption(list)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
