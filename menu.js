// Menus, starting matches, first screen. Load this last.
// ===== Menus and own questions =====
let cfgMode = "";
let invited = new URLSearchParams(location.search).has("room");
// the Trivial Trivia screen with the game boxes; invite links skip it
let atHub = !invited;
function showTitle() {
  $("hubbtn").hidden = atHub; // already there
  if (atHub) {
    // one span per letter so style.css can animate them
    let i = 0;
    const word = (w, cls) =>
      `<span class="${cls}">` + [...w].map((ch) => `<i style="--i:${i++}">${ch}</i>`).join("") + "</span>";
    $("title").innerHTML = `<span class="logo" role="img" aria-label="Trivial Trivia">${word("TRIVIAL", "hi")} ${word("TRIVIA", "lo")}</span>`;
  }
  else $("title").innerHTML = G().title;
}
function showConfig(m) {
  if (!m && invited) m = "join";
  cfgMode = m;
  $("hub").hidden = !atHub || !!m;
  $("hostbox").hidden = atHub || !!m;
  showTitle();
  $("config").hidden = !m;
  say("");
  if (!m) return;
  $("hostopts").hidden = m === "join";
  $("joinbox").hidden = $("join").hidden = m === "solo";
  $("go").hidden = m === "join";
  $("back").hidden = invited;
  $("cfgtitle").textContent = m === "solo" ? "Solo" : m === "join" ? "Join Garin's room" : "Online";
  $("go").textContent = m === "solo" ? "Start" : "Create room";
  showLens();
}
function openGame(k) {
  atHub = false;
  applyKind(k);
  showConfig("");
}
$("gtf").onclick = () => openGame("tf");
$("ghl").onclick = () => openGame("hl");
$("msolo").onclick = () => showConfig("solo");
$("monline").onclick = () => showConfig("host");
$("back").onclick = () => showConfig("");
$("go").onclick = () => {
  const count = fitLen(rounds, topicFor("topic"));
  if (cfgMode === "solo") solo(count);
  else host(count);
};
fillOpts();
$("topic").onchange = showLens;
$("topic2").onchange = () => fillLen(+$("len2").value);
// two taps, so one stray tap can't wipe a match
function twoTap(id, label, warn, fn) {
  let armed = false,
    t;
  $(id).onclick = () => {
    clearTimeout(t);
    if (!armed) {
      armed = true;
      $(id).textContent = warn;
      t = setTimeout(() => {
        armed = false;
        $(id).textContent = label;
      }, 3000);
      return;
    }
    armed = false;
    $(id).textContent = label;
    fn();
  };
}
twoTap("restart", "Restart", "Tap again to restart", () => restart(total));
(() => {
  let t;
  $("resetTally").onclick = () => {
    const b = $("resetTally"),
      lbl = b.dataset.solo ? "Reset best score" : "Reset match scores";
    clearTimeout(t);
    if (!armedReset) {
      armedReset = true;
      b.textContent = "Tap again to reset";
      t = setTimeout(() => {
        armedReset = false;
        b.textContent = lbl;
      }, 3000);
      return;
    }
    armedReset = false;
    b.textContent = lbl;
    if (mode === "solo") store.set(bestKey(), null);
    else if (names) store.set(tallyKey(), emptyTally());
    sync();
  };
})();
twoTap("menu", "Leave match", "Tap again to leave", toMenu);

// ===== Mode selection: back to the Trivial Trivia screen from anywhere =====
function toHub() {
  // an invite link is used up once you leave it
  if (invited) history.replaceState(null, "", location.pathname);
  invited = false;
  atHub = true;
  toMenu();
}
// two taps only when it would drop a match or a room
(() => {
  const b = $("hubbtn"),
    label = b.textContent;
  let t;
  const reset = () => {
    clearTimeout(t);
    t = null;
    b.textContent = label;
  };
  b.onclick = () => {
    const over = view && view.done && view.n === view.total - 1;
    if (!t && mode && !over) {
      b.textContent = "Tap again to leave";
      t = setTimeout(reset, 3000);
      return;
    }
    reset();
    toHub();
  };
})();
$("winhub").onclick = toHub;

// ===== Starting solo and online matches =====
function toMenu() {
  stopTimers();
  const p = peer,
    c = conn;
  if (c && c.open) c.send({ type: "bye" });
  conns.forEach((x) => {
    if (x && x.open) x.send({ type: "bye" });
  });
  mode = peer = conn = names = view = null;
  started = false;
  conns = [];
  pids = [];
  online = [];
  heard = [];
  seenKey = flashed = wonId = "";
  paused = false;
  setHeat(0);
  hideWin();
  feedClear();
  chatReset();
  $("resetTally").hidden = $("auto").hidden = true;
  document.body.classList.remove("crowd");
  if (p) setTimeout(() => p.destroy(), 200);
  $("game").hidden =
    $("lobby").hidden =
    $("hostctl").hidden =
    $("menu").hidden =
    $("restart").hidden =
    $("retry").hidden =
      true;
  $("setup").hidden = false;
  showConfig("");
}
function solo(count) {
  toMenu();
  mode = "solo";
  total = count;
  timed = $("timed").checked;
  names = [HOST];
  online = [true];
  started = true;
  topic = topicFor("topic");
  copyOpts(topic, total);
  newMatch();
  sync();
}
const inv = new URLSearchParams(location.search).get("room");
if (inv) $("room").value = inv.slice(0, 5).toUpperCase();
applyKind("tf");
showConfig("");
