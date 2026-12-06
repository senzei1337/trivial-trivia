// Rubber stamps over the True or False title, and the themed art on the win screen.
// Loaded after menu.js. Uses $, kind, atHub.
const stillMotion = matchMedia("(prefers-reduced-motion: reduce)");
const INK = { tf: ["#3ddc84", "#ff5d73"], hl: ["#ffe433", "#4d7dff"] };

// an inked rubber-stamp print: rounded frame and word in the title's own font, with worn patches
function stampPrint(text, color, size, family, width) {
  const dpr = window.devicePixelRatio || 1,
    cv = document.createElement("canvas"),
    c = cv.getContext("2d"),
    font = `800 ${size}px ${family}`;
  c.font = font;
  c.letterSpacing = size * 0.04 + "px";
  const tw = width || c.measureText(text).width,
    w = tw + size * 0.62,
    h = size * 1.3;
  cv.width = Math.ceil(w * dpr);
  cv.height = Math.ceil(h * dpr);
  cv.style.width = w + "px";
  cv.style.height = h + "px";
  c.scale(dpr, dpr);
  c.strokeStyle = c.fillStyle = color;
  c.lineWidth = size * 0.1;
  c.beginPath();
  c.roundRect(c.lineWidth / 2, c.lineWidth / 2, w - c.lineWidth, h - c.lineWidth, size * 0.18);
  c.stroke();
  c.lineWidth = size * 0.025;
  c.beginPath();
  c.roundRect(size * 0.15, size * 0.15, w - size * 0.3, h - size * 0.3, size * 0.09);
  c.stroke();
  c.font = font;
  c.letterSpacing = size * 0.04 + "px";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(text, w / 2 + size * 0.02, h / 2 + size * 0.04, tw);
  // wear: specks and a few scratches cut out of the ink
  c.globalCompositeOperation = "destination-out";
  c.fillStyle = c.strokeStyle = "#000";
  const specks = Math.round((w * h) / (size > 60 ? 80 : 32));
  for (let i = 0; i < specks; i++) {
    c.globalAlpha = 0.4 + Math.random() * 0.6;
    c.beginPath();
    c.arc(Math.random() * w, Math.random() * h, Math.random() ** 3 * size * 0.045 + 0.35, 0, 7);
    c.fill();
  }
  c.lineWidth = 1;
  for (let i = 0; i < 14; i++) {
    const x = Math.random() * w,
      y = Math.random() * h;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + (Math.random() - 0.5) * size, y + (Math.random() - 0.5) * size * 0.3);
    c.stroke();
  }
  return cv;
}

// the wooden stamp itself: knob, neck, block and inked rubber, as wide as its print
function stampTool(w, color) {
  const d = document.createElement("div");
  d.className = "stamptool";
  d.style.width = w + "px";
  d.style.height = w * 0.55 + "px";
  d.innerHTML = `<svg viewBox="0 0 200 110" width="100%" height="100%" aria-hidden="true">
<ellipse cx="100" cy="20" rx="34" ry="19" fill="#a8662f" stroke="#3b210f" stroke-width="3"/>
<ellipse cx="90" cy="13" rx="12" ry="5" fill="#fff5"/>
<path d="M86 36h28l8 30H78z" fill="#8a5025" stroke="#3b210f" stroke-width="3"/>
<rect x="6" y="63" width="188" height="31" rx="8" fill="#b9763a" stroke="#3b210f" stroke-width="3"/>
<path d="M16 72h168" stroke="#fff4" stroke-width="4" stroke-linecap="round"/>
<rect x="12" y="94" width="176" height="12" rx="3" fill="${color}" stroke="#3b210f" stroke-width="3"/></svg>`;
  return d;
}

// Drop a stamp at (x, y) inside layer: in from nowhere, slam, lift away. The print stays.
// o: tilt (degrees), from [x, y] start offset, fade (ms, 0 = stays)
// returns the stamp's element
function slam(layer, print, color, x, y, o) {
  const w = parseFloat(print.style.width),
    h = parseFloat(print.style.height),
    toolH = w * 0.55,
    tilt = o.tilt || 0,
    [fx, fy] = o.from || [0, -1],
    IN = 420;
  const box = document.createElement("div");
  box.className = "stamp";
  box.style.left = x + "px";
  box.style.top = y + "px";
  const tool = stampTool(w, color);
  tool.style.left = -w / 2 + "px";
  tool.style.top = -toolH * 0.92 + "px";
  print.style.left = -w / 2 + "px";
  print.style.top = -h / 2 + "px";
  print.style.opacity = 0;
  box.append(print, tool);
  layer.append(box);
  const at = (dx, dy, r, s) => `translate(${dx}px, ${dy}px) rotate(${r}deg) scale(${s})`;
  tool.animate(
    [
      { transform: at(fx * w, fy * w, tilt - 35, 1.7), opacity: 0, easing: "ease-out" },
      { transform: at(fx * w * 0.35, fy * w * 0.45 - h, tilt - 12, 1.35), opacity: 1, offset: 0.28, easing: "ease-in" },
      { transform: at(0, 0, tilt, 1), opacity: 1, offset: 0.4 },
      { transform: at(0, 0, tilt, 0.97), opacity: 1, offset: 0.62, easing: "ease-in" },
      { transform: at(0, -w * 0.5, tilt + 14, 1.3), opacity: 0 },
    ],
    { duration: IN / 0.4, fill: "forwards" },
  ).onfinish = () => tool.remove();
  print.animate(
    [
      { opacity: 1, transform: at(0, 0, tilt, 1.08) },
      { opacity: 1, transform: at(0, 0, tilt, 1) },
    ],
    { duration: 120, delay: IN, fill: "forwards" },
  );
  if (o.fade) box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: o.fade, delay: IN + 250, fill: "forwards" }).onfinish = () => box.remove();
  return box;
}

// ===== Stamps on the True or False title =====
// x, y: miss distance, in word widths / title sizes. The first one is the clean hit.
const MISSES = [
  { name: "hit", x: 0, y: 0, tilt: 0, from: [0, -1] },
  { name: "wide", x: 0.62, y: -0.15, tilt: 17, from: [1.2, -0.6] },
  { name: "low", x: -0.2, y: 0.85, tilt: -24, from: [-1, -0.5] },
];
const stampLayer = document.createElement("div");
stampLayer.id = "stamps";
stampLayer.setAttribute("aria-hidden", "true");
document.body.append(stampLayer);

const titleWord = (cls) => (kind === "tf" && !atHub ? document.querySelector("#title ." + cls) : null);
// word: "T" or "F", miss: one of MISSES
function titleStamp(cls, miss) {
  const el = titleWord(cls);
  if (!el) return;
  const r = el.getBoundingClientRect();
  if (!r.width || !$("win").hidden) return; // title hidden (small phones) or covered
  const css = getComputedStyle(el),
    size = parseFloat(css.fontSize),
    color = INK.tf[cls === "T" ? 0 : 1],
    print = stampPrint(el.textContent, color, size, css.fontFamily, r.width);
  const box = slam(stampLayer, print, color, r.left + r.width / 2 + miss.x * r.width, r.top + r.height / 2 + miss.y * size, {
    tilt: miss.tilt,
    from: miss.from,
    fade: 3000,
  });
  // remember where its word was
  box.dataset.at = r.left + "," + r.top;
  box.dataset.match = inMatch();
  box.dataset.word = cls;
}
const inMatch = () => !$("game").hidden;
// the title moves a little when a match screen changes height: prints move with their word,
// and are cleared when it goes away or we switch between menus and a match
setInterval(() => {
  for (const box of [...stampLayer.children]) {
    const el = titleWord(box.dataset.word),
      r = el && el.getBoundingClientRect();
    if (!r || !r.width || box.dataset.match !== String(inMatch()) || !$("win").hidden) {
      box.remove();
      continue;
    }
    const [x, y] = box.dataset.at.split(",").map(Number);
    if (Math.abs(r.left - x) < 1 && Math.abs(r.top - y) < 1) continue;
    box.style.left = parseFloat(box.style.left) + r.left - x + "px";
    box.style.top = parseFloat(box.style.top) + r.top - y + "px";
    box.dataset.at = r.left + "," + r.top;
  }
}, 50);
// In a match: called by match.js when the answer is revealed, a clean hit on the right word.
function stampAnswer(truth) {
  if (stillMotion.matches) return;
  // next frame, so the title has settled where this screen puts it
  requestAnimationFrame(() => titleStamp(truth ? "T" : "F", MISSES[0]));
}
const clearStamps = () => (stampLayer.textContent = "");
// In menus and the lobby: every 3 to 6 seconds, a random word and a random variation
const anyOf = (list) => list[(Math.random() * list.length) | 0];
(function nextStamp() {
  setTimeout(
    () => {
      if (!document.hidden && !stillMotion.matches && !inMatch() && titleWord("T")) titleStamp(anyOf(["T", "F"]), anyOf(MISSES));
      nextStamp();
    },
    3000 + Math.random() * 3000,
  );
})();

// ===== Win screen art =====
const arrow = (d, color, extra = "") => `<path class="${extra}" d="${d}" fill="${color}" stroke="#100e18" stroke-width="5" stroke-linejoin="round"/>`;
const UP = "M32 8 58 44H44v48H20V44H6Z",
  DOWN = "M88 92 62 56h14V8h24v48h14Z";
// Higher or Lower symbols: arrows (solo), cup with arrows (winner), arrows around "=" (draw)
function hlSymbol(type) {
  const [up, down] = INK.hl;
  const art =
    type === "win"
      ? `<path d="M34 12h52v26c0 18-11 30-26 30S34 56 34 38Z M52 66h16v16h14v12H38V82h14Z" fill="${up}" stroke="#100e18" stroke-width="5" stroke-linejoin="round"/>
<path d="M34 20H20c0 18 7 25 18 27M86 20h14c0 18-7 25-18 27" fill="none" stroke="${up}" stroke-width="7"/>
${arrow("M60 20 73 38h-7v18H54V38h-7Z", down, "bobu")}`
      : type === "draw"
        ? `<g transform="translate(-14 14) scale(.72)">${arrow(UP, up, "bobu")}</g><path d="M48 42h26v9H48zm0 18h26v9H48z" fill="#fff"/>
<g transform="translate(55 14) scale(.72)">${arrow(DOWN, down, "bobd")}</g>`
        : arrow(UP, up, "bobu") + arrow(DOWN, down, "bobd");
  return `<svg class="hlsym" viewBox="-4 0 128 100" aria-hidden="true">${art}</svg>`;
}
let winRun = 0;
// called by showWin (match.js) once the screen is visible
function winArt(type) {
  const box = $("trophy"),
    run = ++winRun;
  $("win").dataset.theme = kind;
  box.textContent = "";
  stampLayer.textContent = "";
  box.className = kind === "tf" ? "gg" : "";
  if (kind !== "tf") {
    box.innerHTML = hlSymbol(type);
    return;
  }
  // after the card has popped in, so the stamp lands on a still target
  setTimeout(() => {
    if (run !== winRun || $("win").hidden) return;
    const size = Math.min(box.clientHeight * 0.74, 120),
      color = INK.tf[0],
      family = getComputedStyle($("title")).fontFamily,
      print = stampPrint("GG", color, size, family);
    slam(box, print, color, box.clientWidth / 2, box.clientHeight / 2, { tilt: -9, from: [0.5, -1.2] });
    if (stillMotion.matches) box.querySelectorAll("*").forEach((e) => e.getAnimations().forEach((a) => a.finish()));
  }, stillMotion.matches ? 0 : 450);
}
