// X post graphic: the burn so far, with live numbers. 1200x675 design, exported at 1600x900 to
// brand/out/x-post-burn.png, plus the caption to post with it.
//
//   node xpost.js                       live numbers from the site's /api/stats/ and DexScreener
//   node xpost.js '{"burned":"48.2M"}'  override any field (burned, pct, mcap, vol, holders, coins, lead, kicker)
//
// Brand fonts have no emoji, so emoji only ever go in the caption.
const fs = require("node:fs");
const path = require("node:path");
const { C, DISPLAY, MONO, esc, placeBadge, sheet, headline, hl, label, note, panel, render } = require("./render.js");

const SITE = "https://www.marchmadness2027.fun";
const OUT = path.join(__dirname, "out");

const compact = (n) => Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }).format(n).toUpperCase();
const usd = (n) => `$${compact(n)}`;

async function live() {
  const stats = await fetch(`${SITE}/api/stats/`).then((r) => (r.ok ? r.json() : {}), () => ({}));
  const coins = Array.isArray(stats.coins) ? stats.coins : [];
  const main = coins.find((c) => c.main)?.mint;
  let mcap = null;
  let vol = null;
  if (main) {
    const pairs = await fetch(`https://api.dexscreener.com/tokens/v1/solana/${main}`).then((r) => (r.ok ? r.json() : []), () => []);
    const best = [...pairs].sort((a, b) => (b.liquidity?.usd ?? 0) - (a.liquidity?.usd ?? 0))[0];
    if (best) {
      mcap = best.marketCap ?? best.fdv ?? null;
      vol = pairs.reduce((a, p) => a + (p.volume?.h24 ?? 0), 0);
    }
  }
  const burned = Number(stats.totalBurned) || 0;
  const holders = main && stats.holders?.[main]?.count;
  return {
    burned: compact(burned),
    pct: `${((burned / 1e9) * 100).toFixed(2)}%`,
    mcap: mcap ? usd(mcap) : "SOON",
    vol: vol ? usd(vol) : "SOON",
    holders: holders ? compact(holders) : "—",
    coins: String(coins.length || 0),
    cycles: Number(stats.cycles) || 0,
  };
}

const tile = (x, y, w, h, value, name, fill = C.card) => `
  ${panel(x, y, w, h, { fill })}
  <text x="${x + w / 2}" y="${y + 64}" text-anchor="middle" font-family="${DISPLAY}" font-weight="800" font-size="${value.length > 6 ? 34 : 42}" letter-spacing="-1.5" fill="${C.ink}">${esc(value)}</text>
  <text x="${x + w / 2}" y="${y + 96}" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="15" letter-spacing="1" fill="${C.ink}" opacity="0.65">${name}</text>`;

function xpost(d) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675">
  ${sheet("x", 1200, 675, { discs: [[1010, 200, 230, C.hoop], [1160, 640, 170, C.volt]] })}
  ${label(62, 76, 22, d.kicker || "MARCH MADNESS 2027 · THE FEE ENGINE IS LIVE", C.hoopDeep)}
  ${hl(54, 118, Math.max(220, d.burned.length * 92), 140)}
  ${headline("xh", 62, 234, 150, d.burned)}
  ${headline("xs", 62, 306, 56, "$MADNESS burned")}
  ${label(64, 352, 22, `${d.pct} OF THE SUPPLY · GONE FOR GOOD`, C.ink, "start", 0.7)}
  ${tile(62, 392, 160, 112, d.mcap, "MARKET CAP")}
  ${tile(240, 392, 160, 112, d.vol, "24H VOLUME")}
  ${tile(418, 392, 160, 112, d.holders, "HOLDERS")}
  ${tile(596, 392, 160, 112, d.coins, "COINS LIVE", C.volt)}
  ${placeBadge("xb", 1010, 190, 104, -8)}
  ${panel(870, 352, 290, 120, { fill: C.ink })}
  <g font-family="${MONO}" font-weight="700" font-size="18" letter-spacing="1" fill="${C.card}" text-anchor="middle">
    <text x="1015" y="390">EVERY TEAM COIN</text>
    <text x="1015" y="414">FEEDS THE BURN</text>
  </g>
  <text x="1015" y="452" text-anchor="middle" font-family="${DISPLAY}" font-weight="800" font-size="30" letter-spacing="-1" fill="${C.volt}">every 5 minutes</text>
  ${note(64, 574, 28, d.lead || "16 teams · 5 conferences · one champion · Apr 5, 2027")}
  ${label(64, 626, 30, "MARCHMADNESS2027.FUN", C.ink)}
</svg>`;
}

function caption(d) {
  return [
    `🔥 ${d.burned} $MADNESS burned so far (${d.pct} of the supply).`,
    "",
    "Every trade on every team coin pays a fee. Every 5 minutes the crank claims it and buys and burns $MADNESS.",
    "",
    `🏀 ${d.coins} coins live · market cap ${d.mcap}`,
    "marchmadness2027.fun",
  ].join("\n");
}

async function main() {
  const override = process.argv[2] ? JSON.parse(process.argv[2]) : {};
  const d = { ...(await live()), ...override };
  fs.mkdirSync(OUT, { recursive: true });
  render(xpost(d), path.join(OUT, "x-post-burn.png"), 1600);
  fs.writeFileSync(path.join(OUT, "x-post-caption.txt"), caption(d));
  console.log(`rendered out/x-post-burn.png\n\n${caption(d)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
