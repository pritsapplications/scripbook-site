import fs from "node:fs";

// The ScripBook page repaints through eight palettes as you scroll, because
// ScripBook's feature is that you choose its color. Chronax's rule is the
// opposite and stricter: color is reserved for signal, and the only
// saturated thing in the whole app is the stimulus. So this is the one page
// on the site that refuses to repaint. Graphite throughout, one lime, and the
// lime only ever appears on something you are meant to react to.
//
// The hero is not a description of a reaction test. It is one, measured the
// same way the app measures: timing stamped on the frame the fill is painted,
// scored on pointer-down rather than release, anything under 120ms thrown out
// as a guess, and the device offset shown rather than quietly folded in.
const SITE = "https://pritsapps.com/";

const C = {
  void: "#07080A",
  bg: "#0D0F12",
  surf: "#13161A",
  line: "#23282E",
  line2: "#2F353D",
  ink: "#EAECEF",
  dim: "#939BA4",
  faint: "#5A626B",
  ghost: "#3A4149",
  signal: "#CDFF4A",
  on: "#0A0D04",
  warn: "#FF5C47",
};

// The app's own mark: a solid C with the stimulus square in its mouth.
const mark = (px, sq = C.signal) =>
  `<svg viewBox="0 0 100 100" width="${px}" height="${px}" class="mark" aria-hidden="true">
     <path d="M12 10 H88 V32 H34 V68 H88 V90 H12 Z" fill="currentColor"/>
     <rect x="52" y="41" width="18" height="18" fill="${sq}"/>
   </svg>`;

// Drill marks, same squares-and-lines vocabulary as the app.
const G = (body) =>
  `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">${body}</svg>`;
const P2 = `fill="none" stroke="currentColor" stroke-width="2.2"`;
const DRILLS = [
  ["Simple", "One target, one tap. The benchmark.", G(`<rect x="5" y="5" width="14" height="14" fill="${C.signal}"/>`)],
  ["Go / No-Go", "Hold still when it is the wrong color.", G(`<rect x="3" y="5" width="8" height="14" fill="${C.signal}"/><rect x="13" y="5" width="8" height="14" ${P2}/>`)],
  ["Choice", "Four quadrants. Tap the one that lit.", G(`<rect x="3" y="3" width="8" height="8" fill="${C.signal}"/><rect x="13" y="3" width="8" height="8" ${P2}/><rect x="3" y="13" width="8" height="8" ${P2}/><rect x="13" y="13" width="8" height="8" ${P2}/>`)],
  ["Color search", "Four tiles sit there. One flashes.", G(`<rect x="3" y="4" width="18" height="4" fill="${C.signal}"/><rect x="3" y="10" width="18" height="4" ${P2}/><rect x="3" y="16" width="18" height="4" ${P2}/>`)],
  ["Shape search", "Find the square among the rest.", G(`<circle cx="7" cy="8" r="4" ${P2}/><path d="M17 4 L21 12 L13 12 Z" ${P2}/><rect x="8" y="15" width="8" height="7" fill="${C.signal}"/>`)],
  ["Flanker", "Obey the middle arrow, ignore its neighbours.", G(`<path d="M4 7 L8 12 L4 17" ${P2}/><path d="M11 7 L15 12 L11 17" ${P2}/><path d="M20 7 L16 12 L20 17" fill="none" stroke="${C.signal}" stroke-width="2.2"/>`)],
  ["Audio", "React to a tone. The screen stays dark.", G(`<rect x="3" y="9" width="5" height="6" fill="${C.signal}"/><path d="M12 6 A7 7 0 0 1 12 18" ${P2}/><path d="M16 3 A11 11 0 0 1 16 21" ${P2}/>`)],
  ["Haptic", "React to the buzz. Nothing to see at all.", G(`<rect x="9" y="4" width="6" height="16" fill="${C.signal}"/><path d="M4 8 V16 M20 8 V16" ${P2}/>`)],
  ["Peripheral", "Eyes center. Catch the edges, faster and faster.", G(`<circle cx="12" cy="12" r="2.2" fill="currentColor"/><rect x="1" y="9" width="5" height="6" fill="${C.signal}"/><rect x="18" y="9" width="5" height="6" ${P2}/>`)],
  ["Sweep", "Clear every lit cell. Then one more.", G(`<circle cx="4" cy="4" r="2.4" fill="${C.signal}"/><circle cx="12" cy="12" r="2.4" fill="${C.signal}"/><circle cx="20" cy="4" r="2.4" ${P2}/><circle cx="4" cy="20" r="2.4" ${P2}/><circle cx="20" cy="20" r="2.4" ${P2}/>`)],
  ["Sweep: Steady", "Same grid, same size. More of them.", G(`<rect x="2" y="4" width="5" height="5" fill="${C.signal}"/><rect x="10" y="4" width="5" height="5" ${P2}/><rect x="18" y="4" width="4" height="5" ${P2}/><rect x="2" y="15" width="5" height="5" ${P2}/><rect x="10" y="15" width="5" height="5" fill="${C.signal}"/><rect x="18" y="15" width="4" height="5" ${P2}/>`)],
  ["Sweep: Shapes", "Clear the squares, leave the rest.", G(`<rect x="3" y="3" width="7" height="7" fill="${C.signal}"/><circle cx="17.5" cy="6.5" r="3.5" ${P2}/><path d="M6.5 13 L10 16.5 L6.5 20 L3 16.5 Z" ${P2}/><rect x="14" y="13" width="7" height="7" fill="${C.signal}"/>`)],
  ["Sweep: Shades", "Clear the bright ones, leave the dim.", G(`<rect x="3" y="3" width="7" height="7" fill="${C.signal}"/><rect x="14" y="3" width="7" height="7" fill="${C.signal}" opacity="0.35"/><rect x="3" y="14" width="7" height="7" fill="${C.signal}" opacity="0.35"/><rect x="14" y="14" width="7" height="7" fill="${C.signal}"/>`)],
  ["Sequence", "Repeat the pattern, in order.", G(`<rect x="3" y="15" width="6" height="6" fill="${C.signal}"/><rect x="9" y="9" width="6" height="6" ${P2}/><rect x="15" y="3" width="6" height="6" ${P2}/>`)],
  ["Track", "Keep your finger on it. Once per hand.", G(`<path d="M3 16 C 8 4, 16 20, 21 8" ${P2}/><circle cx="15" cy="12" r="4.5" fill="none" stroke="${C.signal}" stroke-width="2.2"/>`)],
  ["Predict", "Tap exactly as it crosses the line.", G(`<rect x="3" y="7" width="6" height="10" fill="${C.signal}"/><path d="M19 3 V21" ${P2}/><path d="M11 12 H16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2 2"/>`)],
];

const drillRows = DRILLS.map(
  ([n, b, g]) =>
    `<li><i>${g}</i><span><b>${n}</b>${b}</span></li>`,
).join("");

// A distribution that tightens. Two passes of the same twenty sessions: the
// spread narrows while the mean barely moves, which is the thing the app is
// actually trying to teach and the thing a single number hides.
const WIDE = [62, 38, 74, 45, 88, 31, 69, 52, 80, 36, 71, 44, 85, 40, 66, 55, 78, 33, 72, 48];
const TIGHT = [54, 49, 58, 52, 61, 47, 56, 51, 59, 48, 57, 50, 60, 49, 55, 53, 58, 47, 56, 52];
const bars = WIDE.map(
  (w, i) => `<b style="--w:${w}%;--t:${TIGHT[i]}%;--i:${i}"></b>`,
).join("");

const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Chronax</title>
<meta name="description" content="A reaction time trainer that shows its working. Attention is measurable and trainable. Sixteen drills, honest measurement, and your own numbers over months rather than a single score.">
<meta name="theme-color" content="${C.bg}">
<link rel="canonical" href="${SITE}chronax/">

<meta property="og:type" content="website">
<meta property="og:site_name" content="Prits Apps">
<meta property="og:url" content="${SITE}chronax/">
<meta property="og:title" content="Chronax">
<meta property="og:description" content="Attention is trainable, and it is measurable. A reaction trainer that shows its working instead of handing you a number to trust.">
<meta property="og:image" content="${SITE}chronax/og.png">
<meta property="og:image:width" content="2400">
<meta property="og:image:height" content="1260">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Chronax">
<meta name="twitter:description" content="Attention is trainable, and it is measurable. A reaction trainer that shows its working instead of handing you a number to trust.">
<meta name="twitter:image" content="${SITE}chronax/og.png">

<link rel="icon" href="/chronax/icon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<style>
:root{
  --void:${C.void};--bg:${C.bg};--surf:${C.surf};--line:${C.line};--line2:${C.line2};
  --ink:${C.ink};--dim:${C.dim};--faint:${C.faint};--ghost:${C.ghost};
  --signal:${C.signal};--on:${C.on};--warn:${C.warn};
}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{background:var(--bg);color:var(--ink);overflow-x:hidden;
font:17px/1.62 "Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif;
-webkit-font-smoothing:antialiased}
a{color:inherit}
.mono{font-family:"IBM Plex Mono",monospace;font-variant-numeric:tabular-nums}

.prog{position:fixed;top:0;left:0;height:2px;width:0;background:var(--signal);z-index:60;transition:width .12s linear}
nav{position:fixed;top:0;left:0;right:0;z-index:50;display:flex;align-items:center;gap:12px;
padding:15px 30px;backdrop-filter:blur(14px);background:color-mix(in srgb,var(--bg) 72%,transparent);
border-bottom:1px solid var(--line)}
nav .mark{color:var(--ink);display:block}
nav .wm{font-family:"IBM Plex Mono",monospace;font-weight:500;font-size:13px;letter-spacing:.2em;text-transform:uppercase}
nav .sp{flex:1}
nav a{text-decoration:none;font:500 12px "IBM Plex Mono",monospace;letter-spacing:.08em;text-transform:uppercase;color:var(--faint)}
nav a:hover{color:var(--ink)}
nav a.get{color:var(--signal)}
@media (max-width:620px){nav .wm{display:none}}

.sec{min-height:100vh;display:flex;align-items:center;padding:120px 30px 90px;border-bottom:1px solid var(--line)}
.sec:last-of-type{border-bottom:0}
.inner{width:100%;max-width:1040px;margin:0 auto}
.kicker{font:500 11.5px "IBM Plex Mono",monospace;letter-spacing:.18em;text-transform:uppercase;color:var(--signal);margin-bottom:18px}
.kicker.q{color:var(--faint)}
h1{font-family:"Space Grotesk",sans-serif;font-size:clamp(40px,7.4vw,86px);line-height:1;letter-spacing:-.05em;font-weight:700}
h2{font-family:"Space Grotesk",sans-serif;font-size:clamp(28px,5vw,52px);line-height:1.04;letter-spacing:-.038em;font-weight:700;max-width:19ch}
.lede{font-size:clamp(17px,2vw,20px);color:var(--dim);max-width:62ch;margin-top:20px}
.lede b{color:var(--ink);font-weight:500}
p+p{margin-top:14px}
.small{font-size:14.5px;color:var(--faint);max-width:58ch}

.reveal{opacity:0;transform:translateY(16px);transition:opacity .7s cubic-bezier(.4,0,.2,1),transform .7s cubic-bezier(.4,0,.2,1)}
.on .reveal{opacity:1;transform:none}
.on .d1{transition-delay:.08s}.on .d2{transition-delay:.16s}.on .d3{transition-delay:.24s}

/* ---------- the live test ---------- */
.rig{margin-top:36px;border:1px solid var(--line);background:var(--surf);border-radius:3px;overflow:hidden}
.pad{height:clamp(200px,34vh,300px);display:flex;align-items:center;justify-content:center;
flex-direction:column;gap:10px;cursor:pointer;user-select:none;background:var(--void);
transition:background .05s linear;text-align:center;padding:20px}
.pad.go{background:var(--signal)}
.pad .cue{font:600 13px "IBM Plex Mono",monospace;letter-spacing:.34em;text-transform:uppercase;color:var(--faint)}
.pad.go .cue{color:var(--on)}
.pad .sub{font:400 13px "Inter",sans-serif;color:var(--ghost);max-width:34ch}
.pad.go .sub{color:rgba(10,13,4,.62)}
.pad .big{font-family:"IBM Plex Mono",monospace;font-size:clamp(44px,9vw,76px);letter-spacing:-.04em;line-height:1;color:var(--signal)}
.pad .big.bad{color:var(--warn);font-size:clamp(22px,4vw,34px);letter-spacing:-.01em}

.readout{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));border-top:1px solid var(--line)}
.readout div{padding:15px 18px;border-right:1px solid var(--line)}
.readout div:last-child{border-right:0}
.readout dt{font:500 10px "IBM Plex Mono",monospace;letter-spacing:.16em;text-transform:uppercase;color:var(--faint)}
.readout dd{font-family:"IBM Plex Mono",monospace;font-size:19px;margin-top:7px;color:var(--ink)}
.readout dd.acc{color:var(--signal)}

/* ---------- spread ---------- */
.dist{margin-top:34px;height:190px;display:flex;align-items:flex-end;gap:5px;
border-bottom:1px solid var(--line);padding-bottom:1px}
.dist b{flex:1;height:var(--w);background:var(--line2);border-radius:1px;
transition:height .9s cubic-bezier(.4,0,.2,1),background .9s;transition-delay:calc(var(--i)*26ms)}
.on .dist.tight b{height:var(--t);background:var(--signal)}
.axis{display:flex;justify-content:space-between;margin-top:10px}
.axis span{font:500 10px "IBM Plex Mono",monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--ghost)}

/* ---------- drills ---------- */
.drills{list-style:none;margin-top:34px;display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));
border-top:1px solid var(--line);border-left:1px solid var(--line)}
.drills li{display:flex;gap:13px;align-items:flex-start;padding:17px 18px;
border-bottom:1px solid var(--line);border-right:1px solid var(--line)}
.drills i{color:var(--ink);flex:none;width:34px;height:34px;border:1px solid var(--line2);border-radius:2px;
display:flex;align-items:center;justify-content:center}
.drills b{display:block;font-size:14px;font-weight:600;letter-spacing:-.01em}
.drills span{font-size:12.5px;color:var(--faint);line-height:1.5}

/* ---------- duel ---------- */
.duel{margin-top:34px;border:1px solid var(--line);border-radius:3px;overflow:hidden;
display:grid;grid-template-rows:1fr 1px 1fr;height:230px;background:var(--surf)}
.duel .h{display:flex;align-items:center;justify-content:center;gap:9px;flex-direction:column}
.duel .h:first-child{transform:rotate(180deg)}
.duel .rule{background:var(--line)}
.duel .nm{font:500 10px "IBM Plex Mono",monospace;letter-spacing:.2em;text-transform:uppercase;color:var(--faint)}
.duel .sc{font-family:"IBM Plex Mono",monospace;font-size:34px;letter-spacing:-.03em}
.duel .w{color:var(--signal)}

.facts{list-style:none;margin-top:30px}
.facts li{display:flex;gap:14px;padding:13px 0;border-bottom:1px solid var(--line);font-size:15px;color:var(--dim)}
.facts li:last-child{border-bottom:0}
.facts .n{font:500 11px "IBM Plex Mono",monospace;color:var(--signal);padding-top:4px;flex:none}
.facts b{color:var(--ink);font-weight:500}

.cta{display:flex;gap:12px;flex-wrap:wrap;margin-top:34px}
.btn{display:inline-block;text-decoration:none;border-radius:3px;padding:14px 22px;
font:600 14px "Inter",sans-serif;background:var(--signal);color:var(--on);border:1px solid transparent}
.btn.ghost{background:transparent;color:var(--ink);border-color:var(--line2)}

footer{padding:48px 30px 60px;border-top:1px solid var(--line);
font:500 12px "IBM Plex Mono",monospace;letter-spacing:.08em;text-transform:uppercase;color:var(--faint);
display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center}
footer a{text-decoration:none}
footer a:hover{color:var(--ink)}
footer .sp{color:var(--ghost)}
@media (prefers-reduced-motion:reduce){.reveal{opacity:1;transform:none}.dist b{transition:none}}
</style>
</head><body>

<div class="prog" id="prog"></div>

<nav>
  <span style="color:var(--ink)">${mark(20)}</span>
  <span class="wm">Chronax</span>
  <span class="sp"></span>
  <a href="/">Prits Apps</a>
  <a class="get" href="https://apps.apple.com/us/app/chronax/id6841658102">App Store</a>
</nav>

<!-- 1. the test -->
<section class="sec" id="s1"><div class="inner">
  <div class="kicker reveal">A reaction trainer, not a party trick</div>
  <h1 class="reveal d1">Attention is trainable.<br>It is also measurable.</h1>
  <p class="lede reveal d2">We have spent fifteen years teaching ourselves to skim, swipe and move
  on. Whatever that has done to anyone's focus, <b>the components of it can be measured</b>: how
  fast you respond, how well you hold still when you should, how much a distraction costs you. Not
  once, for a screenshot. Repeatedly, over months, until the trend means something.</p>
  <p class="lede reveal d2" style="margin-top:16px">Start with the measuring, because almost every
  app in this category gets it wrong. This is a real test, running right here.</p>

  <div class="rig reveal d3">
    <div class="pad" id="pad" role="button" tabindex="0" aria-label="Reaction test">
      <span class="cue" id="cue">Click to arm</span>
      <span class="sub" id="sub">Then click the instant it fills. The wait is randomized, so counting will not help.</span>
    </div>
    <dl class="readout">
      <div><dt>Raw</dt><dd class="mono" id="r-raw">--</dd></div>
      <div><dt>Device offset</dt><dd class="mono" id="r-off">--</dd></div>
      <div><dt>Calibrated</dt><dd class="mono acc" id="r-cal">--</dd></div>
      <div><dt>Your display</dt><dd class="mono" id="r-hz">measuring</dd></div>
    </dl>
  </div>
  <p class="small reveal d3" style="margin-top:16px">The offset above is modeled from your measured
  frame interval, not observed. No app can see when a digitizer noticed your finger. Chronax says so
  instead of folding it quietly into your score.</p>
</div></section>

<!-- 2. spread -->
<section class="sec" id="s2"><div class="inner">
  <div class="kicker reveal">The number that actually moves</div>
  <h2 class="reveal d1">Your average stops improving. Your consistency does not.</h2>
  <p class="lede reveal d2">Raw speed plateaus within a fortnight and then sits there, which is why
  most reaction apps get boring. <b>Spread keeps improving for months.</b> Twenty sessions, same
  person, same average. The difference is everything.</p>
  <div class="dist tight reveal d2">${bars}</div>
  <div class="axis reveal d3"><span>First twenty sessions</span><span>Mean barely moved</span></div>
</div></section>

<!-- 3. honesty -->
<section class="sec" id="s3"><div class="inner">
  <div class="kicker reveal">What it refuses to do</div>
  <h2 class="reveal d1">A training number is worthless if the measurement drifts.</h2>
  <p class="lede reveal d1" style="margin-bottom:6px">You cannot train against a figure that moves
  for reasons that are not you. Most of these rules exist to keep a month of progress from being
  swallowed by measurement noise.</p>
  <ul class="facts reveal d2">
    <li><span class="n">01</span><span><b>Scored on touch down, never on release.</b> Timing the
      finger coming back up adds 40 to 80 ms and flatters everyone equally.</span></li>
    <li><span class="n">02</span><span><b>Anything under 120 ms is thrown out, loudly.</b> Nobody
      reacts that fast. It was a tap already moving, and silently keeping those is how other apps
      end up reporting 89 ms records.</span></li>
    <li><span class="n">03</span><span><b>Raw, offset and calibrated are always shown together.</b>
      Never collapsed into one figure you have to trust.</span></li>
    <li><span class="n">04</span><span><b>No ads, ever.</b> Not a positioning statement. A banner
      that reflows the page mid-stimulus corrupts the measurement.</span></li>
    <li><span class="n">05</span><span><b>Everything stays on your phone.</b> No account, no
      servers, no analytics. Nothing to leak because nothing leaves.</span></li>
  </ul>
</div></section>

<!-- 4. drills -->
<section class="sec" id="s4"><div class="inner">
  <div class="kicker reveal">Sixteen solo drills</div>
  <h2 class="reveal d1">Reaction is not one thing.</h2>
  <p class="lede reveal d2">Speed, inhibition, choice, search, interference, sound, touch, the edge
  of your vision, tracking, prediction. Left to pick, everyone runs the drill they are already best
  at, which is the one with the least left to teach them. <b>A rotation assigns you a pair each
  day</b>, so a week covers all of it instead of the same two.</p>
  <ul class="drills reveal d2">${drillRows}</ul>
</div></section>

<!-- 5. duel -->
<section class="sec" id="s5"><div class="inner">
  <div class="kicker reveal">Two players, one phone</div>
  <h2 class="reveal d1">The only score here with nothing subtracted.</h2>
  <p class="lede reveal d2">Lay the phone flat, take a half each. You are both reacting to the same
  frame on the same panel, so whatever the hardware costs, <b>it costs you both exactly the same and
  cancels out.</b> Every other number in the app carries an estimate. This one does not.</p>
  <div class="duel reveal d2">
    <div class="h"><span class="nm">Player 2</span><span class="sc">0.241</span></div>
    <div class="rule"></div>
    <div class="h"><span class="nm">Player 1</span><span class="sc w">0.203</span></div>
  </div>
  <p class="small reveal d3" style="margin-top:16px">Six duels, including one you lose by twitching.</p>
</div></section>

<!-- 6. close -->
<section class="sec" id="s6"><div class="inner">
  <div class="kicker reveal q">What this is, and is not</div>
  <h2 class="reveal d1">It will not fix your brain. It will show you your own numbers.</h2>
  <p class="lede reveal d2">Chronax makes no medical claim and none is intended. It does not treat
  anything, diagnose anything, or promise that a drill transfers to the rest of your life.
  <b>What it does is measure carefully and keep the record</b>, so that if something is changing
  you will see it in your own figures rather than be told it happened.</p>
  <p class="lede reveal d2" style="margin-top:16px">Everything here is graphite and hairlines, and
  the single bright thing on screen is the one you were meant to react to. That is the whole design
  rule, and it is a measurement decision as much as a visual one: nothing competes with the stimulus
  for your attention.</p>
  <div class="cta reveal d3">
    <a class="btn" href="https://apps.apple.com/us/app/chronax/id6841658102">Get it on the App Store</a>
    <a class="btn ghost" href="/">The rest of Prits Apps</a>
    <a class="btn ghost" href="/chronax/privacy/">Privacy policy</a>
  </div>
  <p class="small reveal d3" style="margin-top:18px">Free on iPhone, iOS 16.4 and later.
  Android coming later.</p>
</div></section>

<footer>
  <a href="/">Prits Apps</a><span class="sp">&middot;</span>
  <a href="/scripbook/">ScripBook</a><span class="sp">&middot;</span>
  <a href="/decide-already/">Decide Already</a><span class="sp">&middot;</span>
  <span>Chronax</span>
</footer>

<script>
(function(){
  var secs=[].slice.call(document.querySelectorAll('.sec'));
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting) e.target.classList.add('on'); });
  },{threshold:.18});
  secs.forEach(function(s){ io.observe(s); });

  var prog=document.getElementById('prog');
  addEventListener('scroll',function(){
    var h=document.body.scrollHeight-innerHeight;
    prog.style.width=(h>0?(scrollY/h)*100:0)+'%';
  },{passive:true});

  // ---- the live test, measured the way the app measures ----
  var pad=document.getElementById('pad'),cue=document.getElementById('cue'),sub=document.getElementById('sub');
  var rRaw=document.getElementById('r-raw'),rOff=document.getElementById('r-off'),
      rCal=document.getElementById('r-cal'),rHz=document.getElementById('r-hz');
  var frameMs=16.67,state='idle',onset=null,timer=null;

  // Median of sampled frame intervals; a mean would be wrecked by one stall.
  (function(){
    var d=[],last=performance.now(),n=0;
    function tick(){
      var t=performance.now(),dt=t-last;last=t;
      if(n>2&&dt>2&&dt<120)d.push(dt);
      if(++n<90)requestAnimationFrame(tick);
      else if(d.length){
        d.sort(function(a,b){return a-b;});
        frameMs=d[d.length>>1];
        rHz.textContent=Math.round(1000/frameMs)+' Hz';
      }
    }
    requestAnimationFrame(tick);
  })();

  // One frame to present, half a frame of average touch wait, 6ms dispatch.
  function offset(){ return Math.round(Math.max(10,Math.min(45,frameMs*1.5+6))); }
  function show(ms,label,bad){
    pad.classList.remove('go');
    pad.innerHTML='<span class="big'+(bad?' bad':'')+'">'+label+'</span>'+
      '<span class="sub">'+(bad?'Click to try again':'Click to go again')+'</span>';
    state='idle';
  }
  function arm(){
    pad.classList.remove('go');
    pad.innerHTML='<span class="cue">Wait</span><span class="sub">Click the instant it fills.</span>';
    state='wait';onset=null;
    rRaw.textContent=rOff.textContent=rCal.textContent='--';
    // Non-uniform, so the interval cannot be learned as a rhythm.
    var u=Math.random(),wait=1200+3600*(1-Math.sqrt(1-u));
    timer=setTimeout(function(){
      if(state!=='wait')return;
      state='go';
      pad.classList.add('go');
      pad.innerHTML='<span class="cue">Click</span>';
      requestAnimationFrame(function(){ if(onset===null) onset=performance.now(); });
    },wait);
  }
  function hit(){
    if(state==='idle'){arm();return;}
    if(state==='wait'){clearTimeout(timer);show(null,'Too early',true);
      rRaw.textContent='--';rOff.textContent='--';rCal.textContent='--';return;}
    if(state!=='go')return;
    var raw=onset===null?0:performance.now()-onset,off=offset();
    if(raw<120){show(null,'You guessed',true);
      rRaw.textContent=Math.round(raw)+' ms';rOff.textContent='--';rCal.textContent='discarded';return;}
    var cal=Math.max(1,Math.round(raw-off));
    rRaw.textContent=Math.round(raw)+' ms';
    rOff.textContent='\\u2212 '+off+' ms';
    rCal.textContent=cal+' ms';
    show(cal,(cal/1000).toFixed(3),false);
  }
  pad.addEventListener('pointerdown',function(e){e.preventDefault();hit();});
  pad.addEventListener('keydown',function(e){if(e.key===' '||e.key==='Enter'){e.preventDefault();hit();}});
})();
</script>
</body></html>
`;

fs.mkdirSync("chronax", { recursive: true });
fs.writeFileSync("chronax/index.html", html);

// The app's mark as a standalone icon, graphite ground and all.
fs.writeFileSync(
  "chronax/icon.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect width="100" height="100" fill="${C.void}"/>
  <path d="M16.6 14.4 H83.4 V33.8 H35.8 V66.2 H83.4 V85.6 H16.6 Z" fill="${C.ink}"/>
  <rect x="51.8" y="42.9" width="16.2" height="16.2" fill="${C.signal}"/>
</svg>
`,
);

console.log("built chronax/index.html and chronax/icon.svg");
