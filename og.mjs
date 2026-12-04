// Generates the Open Graph cards, the images that appear when a page is pasted
// into a message or a post. Rendered by headless Chrome via og.sh, same
// approach as the rest of the artwork: HTML in, PNG out, no dependency.
//
// Two cards, and deliberately two different designs. Each one reuses its own
// page's palette and motif so the preview looks like the page it links to.
// They used to share ScripBook's espresso-and-gold and ScripBook's calendar,
// which made a link to the studio look like a link to the app.
//
// Set in a system grotesk rather than the site's web fonts. Headless Chrome
// would have to fetch those over the network mid-render, and a card that
// depends on the network is a card that silently comes out in Times.
import fs from "fs";
import { markSvg } from "./mark-studio.mjs";
import { HEAT, CAT, MIX, ramp } from "./month.mjs";

const STUDIO = process.argv.includes("--studio");
const CHRONAX = process.argv.includes("--chronax");

// --- Chronax: graphite, one lime, the roster -----------------------------
// Unlike the other two cards this one does not lean on a single hero image,
// because the app's point is breadth: a reaction test is not one thing. The
// thirteen marks say that faster than a sentence can. Only the marks that are
// targets carry the signal color, same rule as the app and the page.
if (CHRONAX) {
  const CB = "#07080A", CL = "#23282E", CL2 = "#2F353D", CI = "#EAECEF",
        CF = "#5A626B", SIG = "#CDFF4A";
  const P = 'fill="none" stroke="#EAECEF" stroke-width="2.2"';
  const M = [
    `<rect x="5" y="5" width="14" height="14" fill="${SIG}"/>`,
    `<rect x="3" y="5" width="8" height="14" fill="${SIG}"/><rect x="13" y="5" width="8" height="14" ${P}/>`,
    `<rect x="3" y="3" width="8" height="8" fill="${SIG}"/><rect x="13" y="3" width="8" height="8" ${P}/><rect x="3" y="13" width="8" height="8" ${P}/><rect x="13" y="13" width="8" height="8" ${P}/>`,
    `<rect x="3" y="4" width="18" height="4" fill="${SIG}"/><rect x="3" y="10" width="18" height="4" ${P}/><rect x="3" y="16" width="18" height="4" ${P}/>`,
    `<circle cx="7" cy="8" r="4" ${P}/><path d="M17 4 L21 12 L13 12 Z" ${P}/><rect x="8" y="15" width="8" height="7" fill="${SIG}"/>`,
    `<path d="M4 7 L8 12 L4 17" ${P}/><path d="M11 7 L15 12 L11 17" ${P}/><path d="M20 7 L16 12 L20 17" fill="none" stroke="${SIG}" stroke-width="2.2"/>`,
    `<rect x="3" y="9" width="5" height="6" fill="${SIG}"/><path d="M12 6 A7 7 0 0 1 12 18" ${P}/><path d="M16 3 A11 11 0 0 1 16 21" ${P}/>`,
    `<rect x="9" y="4" width="6" height="16" fill="${SIG}"/><path d="M4 8 V16 M20 8 V16" ${P}/>`,
    `<circle cx="12" cy="12" r="2.2" fill="${CI}"/><rect x="1" y="9" width="5" height="6" fill="${SIG}"/><rect x="18" y="9" width="5" height="6" ${P}/>`,
    `<circle cx="4" cy="4" r="2.4" fill="${SIG}"/><circle cx="12" cy="12" r="2.4" fill="${SIG}"/><circle cx="20" cy="4" r="2.4" ${P}/><circle cx="4" cy="20" r="2.4" ${P}/><circle cx="20" cy="20" r="2.4" ${P}/>`,
    `<rect x="2" y="4" width="5" height="5" fill="${SIG}"/><rect x="10" y="4" width="5" height="5" ${P}/><rect x="18" y="4" width="4" height="5" ${P}/><rect x="2" y="15" width="5" height="5" ${P}/><rect x="10" y="15" width="5" height="5" fill="${SIG}"/><rect x="18" y="15" width="4" height="5" ${P}/>`,
    `<rect x="3" y="3" width="7" height="7" fill="${SIG}"/><circle cx="17.5" cy="6.5" r="3.5" ${P}/><path d="M6.5 13 L10 16.5 L6.5 20 L3 16.5 Z" ${P}/><rect x="14" y="13" width="7" height="7" fill="${SIG}"/>`,
    `<rect x="3" y="3" width="7" height="7" fill="${SIG}"/><rect x="14" y="3" width="7" height="7" fill="${SIG}" opacity="0.35"/><rect x="3" y="14" width="7" height="7" fill="${SIG}" opacity="0.35"/><rect x="14" y="14" width="7" height="7" fill="${SIG}"/>`,
    `<rect x="3" y="15" width="6" height="6" fill="${SIG}"/><rect x="9" y="9" width="6" height="6" ${P}/><rect x="15" y="3" width="6" height="6" ${P}/>`,
    `<path d="M3 16 C 8 4, 16 20, 21 8" ${P}/><circle cx="15" cy="12" r="4.5" fill="none" stroke="${SIG}" stroke-width="2.2"/>`,
    `<rect x="3" y="7" width="6" height="10" fill="${SIG}"/><path d="M19 3 V21" ${P}/><path d="M11 12 H16" fill="none" stroke="#EAECEF" stroke-width="1.4" stroke-dasharray="2 2"/>`,
  ];
  const cells = M.map(
    (m) =>
      `<i><svg viewBox="0 0 24 24" width="40" height="40">${m}</svg></i>`,
  ).join("");

  fs.writeFileSync(
    "src/og-chronax.html",
    `<!doctype html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1200px;height:630px;overflow:hidden}
body{background:${CB};color:${CI};display:flex;flex-direction:column;justify-content:center;
padding:0 76px;position:relative;
font:400 17px/1.5 -apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif;
-webkit-font-smoothing:antialiased}
h1{font-size:54px;line-height:1.08;letter-spacing:-.035em;font-weight:700;max-width:19ch}
p{color:${CF};font-size:21px;margin-top:18px;max-width:46ch;line-height:1.45}
.grid{display:grid;grid-template-columns:repeat(8,1fr);gap:15px;margin-top:40px;max-width:760px}
.grid i{aspect-ratio:1;border:1px solid ${CL2};border-radius:3px;
display:flex;align-items:center;justify-content:center}
.wm{position:absolute;right:76px;bottom:58px;display:flex;align-items:center;gap:14px}
.wm span{font:500 19px ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.22em;
text-transform:uppercase;color:${CI}}
.rule{position:absolute;left:0;right:0;top:0;height:5px;background:${SIG}}
</style></head><body>
<div class="rule"></div>
<h1>Sixteen drills.<br>One honest number.</h1>
<p>Reaction training that shows its working, and keeps the record on your phone.</p>
<div class="grid">${cells}</div>
<div class="wm">
  <svg viewBox="0 0 100 100" width="40" height="40"><path d="M12 10 H88 V32 H34 V68 H88 V90 H12 Z" fill="${CI}"/><rect x="52" y="41" width="18" height="18" fill="${SIG}"/></svg>
  <span>Chronax</span>
</div>
</body></html>`,
  );
  console.log("wrote src/og-chronax.html");
  process.exit(0);
}


// --- ScripBook: warm, gold, the calendar ---------------------------------
const BG = "#241F14", SURF = "#332C1E", GOLD = "#E8C547", INK = "#F6F3EC";
const S_CELLS = [[0,0],[0,1],[0,2],[1,0],[2,0],[2,1],[2,2],[3,2],[4,0],[4,1],[4,2]];

// The app icon's S, so the card carries the same mark as the app itself.
const mark = (cell, gap, radius) => {
  let out = "";
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
    const lit = S_CELLS.some(([a, b]) => a === r && b === c - 1);
    const accent = r === 2 && c === 2;
    out += `<i style="background:${lit ? (accent ? "#FF7A45" : GOLD) : "rgba(232,197,71,.14)"};border-radius:${radius}px"></i>`;
  }
  return `<div class="mk" style="grid-template-columns:repeat(5,${cell}px);gap:${gap}px">${out}</div>`;
};

// The same month as the ScripBook section on the studio home, at card scale.
// It used to draw category bars alone, so a link shared in a message showed an
// app without the feature that makes it worth having.
let days = "";
for (let d = 1; d <= 28; d++) {
  const p = HEAT[d];
  const mix = MIX[d] || [];
  const bar = mix.length
    ? `<u>${mix.map(([id, w]) =>
        `<b style="flex:${w};background:${CAT[id]}"></b>`).join("")}</u>`
    : "";
  days += p > 0
    ? `<div class="d hot" style="background:${ramp(p)}"><s>${d}</s>${bar}</div>`
    : `<div class="d"><s>${d}</s></div>`;
}

const scripbook = `<meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1200px;height:630px;overflow:hidden}
body{background:${BG};color:${INK};display:flex;align-items:center;gap:56px;padding:0 66px;
font-family:"Helvetica Neue",Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased}
.mk{display:grid}
.mk i{display:block;width:100%;aspect-ratio:1}
.left{flex:1}
.brand{display:flex;align-items:center;gap:15px;margin-bottom:30px}
.brand span{font-size:29px;font-weight:800;letter-spacing:-.02em}
h1{font-size:66px;font-weight:800;letter-spacing:-.045em;line-height:.99}
h1 em{font-style:normal;color:${GOLD}}
p{margin-top:24px;font-size:25px;color:rgba(246,243,236,.62);letter-spacing:-.01em}
.cal{width:392px;flex:none;background:${SURF};border-radius:24px;padding:19px;
display:grid;grid-template-columns:repeat(7,1fr);gap:7px}
.d{background:rgba(246,243,236,.07);border-radius:8px;aspect-ratio:.86;padding:5px;
display:flex;flex-direction:column}
.d s{text-decoration:none;font-size:11px;opacity:.7}
/* Every step of the classic ramp is light enough that the app picks its dark
   ink for the number, so there is no per-day contrast decision here. */
.d.hot s{color:#16150F;opacity:1;font-weight:600}
.d u{margin-top:auto;display:flex;height:5px;border-radius:2px;overflow:hidden}
.d u b{display:block}
</style>
<div class="left">
  <div class="brand">${mark(17, 5, 4)}<span>ScripBook</span></div>
  <h1>Your money,<br>on a <em>calendar</em>.</h1>
  <p>Nothing leaves your phone. Free, no catch.</p>
</div>
<div class="cal">${days}</div>`;

// --- Studio: cool graphite, typographic, no cells -------------------------
// The card is the wordmark, which is the whole identity. The p.a tile on the
// right is the same drawing as the favicon, enlarged, so a link preview and a
// browser tab show the same thing.
const S_BG = "#0E1014", S_SURF = "#181B21", S_ACCENT = "#C2D6DE", S_INK = "#E9EBF0";

const studio = `<meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1200px;height:630px;overflow:hidden}
body{background:${S_BG};color:${S_INK};display:flex;align-items:center;gap:72px;padding:0 74px;
font-family:"Helvetica Neue",Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased}
.left{flex:1}
.word{font-size:27px;font-weight:700;letter-spacing:-.035em;opacity:.8;margin-bottom:34px}
.word i{font-style:normal;color:${S_ACCENT};opacity:1}
h1{font-size:68px;font-weight:700;letter-spacing:-.05em;line-height:1}
h1 em{font-style:normal;color:${S_ACCENT}}
p{margin-top:26px;font-size:24px;color:rgba(233,235,240,.58);letter-spacing:-.012em}
/* A single hairline rule instead of a second motif. The card needs one quiet
   mark of structure, and a grid of anything would read as ScripBook's cells. */
.rule{margin-top:34px;display:flex;gap:10px;align-items:center;
font-size:15px;letter-spacing:.14em;text-transform:uppercase;color:rgba(233,235,240,.38)}
.rule b{flex:none;width:28px;height:1px;background:${S_ACCENT};opacity:.8}
.tile{width:300px;height:300px;flex:none;border-radius:44px;background:${S_SURF};
display:flex;align-items:center;justify-content:center}
.tile svg{width:300px;height:300px;display:block}
</style>
<div class="left">
  <div class="word">prits<i>.</i>apps</div>
  <h1>I build the apps<br>I <em>wish I had</em>.</h1>
  <p>Small apps, made by one person.</p>
  <div class="rule"><b></b>pritsapps.com</div>
</div>
<div class="tile">${markSvg(300, { bg: null, span: 0.62 })}</div>`;

fs.mkdirSync("src", { recursive: true });
fs.writeFileSync(STUDIO ? "src/og-studio.html" : "src/og.html", STUDIO ? studio : scripbook);
console.log("wrote", STUDIO ? "src/og-studio.html" : "src/og.html");
