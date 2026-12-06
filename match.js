// Match state, rules, match screen, win screen, clock and match controls.
// ===== Game mode =====
// which game is being played: "tf" or "hl" (not the same as "mode" below: solo, host or guest)
let kind = "tf";
const G = () => GAMES[kind];
function applyKind(k) {
  kind = GAMES[k] ? k : "tf";
  document.body.dataset.kind = kind;
  $("yes").textContent = G().words[0] + (kind === "hl" ? " ▲" : "");
  $("no").textContent = G().words[1] + (kind === "hl" ? " ▼" : "");
  $("topicp").hidden = $("topic").hidden = $("topic2label").hidden = !G().cats;
  $("addq").hidden = !G().cats;
  showTitle();
}
// the chosen category, or "all" for modes without categories
const topicFor = (id) => (G().cats && $(id).value) || "all";
// an answer as a coloured word, e.g. TRUE or HIGHER
function word(v) {
  const s = document.createElement("span");
  s.className = G().cls[v ? 0 : 1];
  s.textContent = G().words[v ? 0 : 1];
  return s;
}
// ===== Game state =====
// mode is "solo", "host" or "guest"
let mode = null,
  peer = null,
  conn = null,
  code = "",
  me = "",
  view = null,
  seenKey = "",
  flashed = "",
  lastTick = 0,
  endsAt = 0;
// state owned by the solo player or the host
// one entry per seat, seat 0 is the host: name, connection, player id, online flag, last message time
let conns = [],
  pids = [],
  online = [],
  heard = [],
  started = false;
let myId = "";
try {
  myId = sessionStorage.getItem("tfPid") || "";
} catch (e) {}
if (!myId) {
  myId = Math.random().toString(36).slice(2, 10);
  try {
    sessionStorage.setItem("tfPid", myId);
  } catch (e) {}
}
let names = null,
  score,
  total,
  n,
  deck = [],
  picks,
  done,
  lastGain,
  matches = 0,
  deadline = 0,
  qTimer = null,
  nextTimer = null,
  paused = false;

// timed: set from the menu checkbox when a match or room is created. Without it, auto next is locked off.
let timed = true,
  topic = "all",
  rounds = 10,
  auto = store.get("tfAuto", true),
  streak = [0],
  pickMs = [0],
  info = [];
// ===== Match rules (solo player or host) =====
function stopTimers() {
  clearTimeout(qTimer);
  clearTimeout(nextTimer);
}
const autoOn = () => auto && timed;
function arm() {
  stopTimers();
  if (!timed) {
    deadline = 0;
    return;
  }
  deadline = Date.now() + LIMIT;
  qTimer = setTimeout(reveal, LIMIT + GRACE);
}
const missed = (picks, a) => picks.some((p) => p !== null && p !== a);
// long pause only when there is an explanation to read (True or False: false statement, or someone wrong)
const needsRead = (truth, wrong) => !!G().explains && (!truth || wrong);
const pauseMs = () => (needsRead(deck[n].a, missed(picks, deck[n].a)) ? SHOWFIX : SHOW);
function schedule() {
  clearTimeout(nextTimer);
  if (autoOn() && done && !paused && n < total - 1) nextTimer = setTimeout(advance, pauseMs());
}
function resetQ() {
  picks = names.map(() => null);
  pickMs = names.map(() => 0);
  info = names.map(() => ({ base: 0, bonus: 0 }));
  done = false;
  lastGain = names.map(() => 0);
  paused = false;
  G().seen(deck[n]);
  arm();
}
function newMatch() {
  deck = G().deck(total);
  n = 0;
  score = names.map(() => 0);
  streak = names.map(() => 0);
  matches++;
  resetQ();
}
const tallyOrder = () => [
  0,
  ...names
    .map((x, k) => k)
    .slice(1)
    .sort((a, b) => names[a].toLowerCase().localeCompare(names[b].toLowerCase())),
];
const tallyKey = () =>
  G().pre +
  "Tally:" +
  tallyOrder()
    .map((k) => names[k].toLowerCase())
    .join("|");
const emptyTally = () => ({ w: names.map(() => 0), d: 0 });
// wins listed in seat order
function seatTally() {
  const t = store.get(tallyKey(), emptyTally()),
    w = [];
  tallyOrder().forEach((k, i) => (w[k] = t.w[i] || 0));
  return { w, d: t.d };
}
const leaders = (sc) => {
  const top = Math.max(...sc);
  return sc.map((v, k) => k).filter((k) => sc[k] === top);
};
const bestKey = () => G().pre + "Best2:" + total + (timed ? "" : ":notimer");
const basePts = (ms) => (ms <= FAST ? 100 : Math.max(0, 100 - Math.floor((ms - FAST) / 100)));
// right = up to 100 by speed + 10 per extra answer in a row, wrong or too slow = 0
function reveal() {
  if (done || paused) return;
  done = true;
  stopTimers();
  const a = deck[n].a;
  lastGain = picks.map((p, k) => {
    if (p === null || p !== a) {
      streak[k] = 0;
      info[k] = { base: 0, bonus: 0 };
      return 0;
    }
    streak[k]++;
    const base = basePts(pickMs[k]),
      bonus = 10 * (streak[k] - 1);
    info[k] = { base, bonus };
    return base + bonus;
  });
  lastGain.forEach((g, k) => (score[k] += g));
  if (n < total - 1) schedule();
  else if (mode === "solo") {
    const b = store.get(bestKey(), null);
    if (b === null || score[0] > b) store.set(bestKey(), score[0]);
  } else {
    const t = store.get(tallyKey(), emptyTally()),
      best = leaders(score);
    if (best.length > 1) t.d++;
    else t.w[tallyOrder().indexOf(best[0])]++;
    store.set(tallyKey(), t);
  }
  sync();
}
function advance() {
  if (!done || paused || n >= total - 1) return;
  n++;
  resetQ();
  sync();
}
// who picks category and length for the next match: the sole winner (host on a tie, or if the winner has left)
function chooser() {
  const best = leaders(score);
  return best.length === 1 && online[best[0]] && !paused ? best[0] : 0;
}
// the answer is only included once the round is over
function state(i) {
  const q = deck[n];
  return {
    type: "state",
    v: VER,
    kind,
    streak: [...streak],
    info: done ? info : null,
    pickMs: done ? [...pickMs] : null,
    auto: autoOn(),
    timed,
    topic,
    picker: done && n === total - 1 ? chooser() : null,
    label: topic === "all" ? "Random" : TOPICS[topic],
    topicName: G().category(q),
    names,
    score,
    total,
    n,
    id: matches + "." + n,
    ...G().card(q, done),
    done,
    paused,
    left: timed ? Math.max(0, deadline - Date.now()) : 0,
    truth: done ? q.a : null,
    mine: picks[i],
    answered: picks.map((p) => p !== null),
    online: [...online],
    picks: done ? [...picks] : null,
    gain: done ? lastGain : null,
    tally: mode === "solo" ? null : seatTally(),
    best: mode === "solo" ? store.get(bestKey(), null) : null,
    you: i,
  };
}
function sync() {
  if (!started) return;
  if (mode === "host")
    conns.forEach((c, k) => {
      if (k && online[k] && c && c.open) c.send(state(k));
    });
  render(state(0));
}
// the round ends once everyone still connected has answered
const allIn = () => picks.every((p, k) => p !== null || !online[k]);
function choose(i, v, id, ms) {
  if (done || paused || id !== state(i).id || picks[i] !== null) return;
  if (timed && Date.now() > deadline + GRACE) {
    reveal();
    return;
  }
  if (!timed) {
    pickMs[i] = 0;
    picks[i] = !!v;
    if (allIn()) reveal();
    else sync();
    return;
  } // no timer: a correct answer is the full 100
  let el = Math.max(0, Math.min(LIMIT, Date.now() - (deadline - LIMIT)));
  if (typeof ms === "number" && isFinite(ms)) el = Math.min(el, Math.max(ms, el - 1500));
  pickMs[i] = el;
  picks[i] = !!v;
  if (allIn()) reveal();
  else sync();
}
// every friend gone: freeze the match so nobody loses points while away
function pause() {
  if (paused || !started) return;
  paused = true;
  stopTimers();
  render(state(0));
}
function resume() {
  paused = false;
  if (!done) arm();
  else schedule();
  sync();
}

// ===== Drawing the match screen =====
function render(s) {
  const prev = view;
  view = s;
  if (s.kind !== kind) applyKind(s.kind);
  $("setup").hidden = $("lobby").hidden = true;
  $("game").hidden = false;
  $("retry").hidden = true;
  $("menu").hidden = false;
  if (s.id !== seenKey) {
    seenKey = s.id;
    lastTick = 0;
  }
  // small network delay differences must not make a running clock jump
  const end = Date.now() + s.left,
    running = prev && prev.id === s.id && !prev.done && !prev.paused && !s.done && !s.paused;
  if (!running || Math.abs(end - endsAt) > 250) endsAt = end;
  const solo = s.names.length === 1;
  if (!solo) chatShow();
  const many = s.names.length > 2,
    box = $("scores");
  box.textContent = "";
  box.className = many ? "scores many" : "scores";
  s.names.forEach((name, i) => {
    const e = document.createElement("div"),
      add = (tag, t) => {
        const x = document.createElement(tag);
        x.textContent = t;
        e.append(x);
      };
    e.className = s.online[i] ? "p" : "p away";
    e.style.setProperty("--c", COLORS[i]);
    e.append(name + (i === s.you && !solo ? " (you)" : ""));
    add("b", s.score[i]);
    if (many) {
      const p = s.done ? s.picks[i] : null;
      add(
        "em",
        !s.online[i]
          ? "away"
          : s.done
            ? p === null
              ? s.timed
                ? "⏰ 0"
                : "– 0"
              : G().words[p ? 0 : 1] + (s.gain[i] > 0 ? " +" + s.gain[i] : " ✗")
            : s.answered[i]
              ? "✔ answered"
              : "…",
      );
    }
    const rec = (cls, text, hint) => {
      const x = document.createElement("i");
      x.className = cls;
      x.textContent = text;
      x.title = hint;
      e.append(x);
    };
    if (solo) rec("rec", s.best === null ? "No best score" : "Best score " + s.best, `Best score, ${s.total} questions`);
    // big rooms show the match record only at the end
    else if (!many || (s.done && s.n === s.total - 1)) {
      rec("rec won", "", "Matches won");
      e.lastChild.innerHTML = `<span>${+s.tally.w[i] || 0}</span> <span>🏆</span>`;
    }
    if (s.streak[i] >= 2) add("small", "🔥 " + s.streak[i] + (many ? "" : " in a row"));
    box.append(e);
  });
  setHeat(s.streak[s.you]);
  // big rooms: tighter layout so the answer buttons stay on screen
  document.body.classList.toggle("crowd", many);
  $("info").textContent = `Question ${s.n + 1} of ${s.total} · ${s.topicName}` + (!solo && s.tally.d ? ` · Draws ${s.tally.d}` : "");
  $("clock").hidden = $("bar").hidden = $("pot").hidden = !s.timed;
  const wrong = s.done && missed(s.picks, s.truth);
  G().draw(s, wrong);
  const picked = s.mine !== null,
    last = s.n === s.total - 1,
    two = s.names.length === 2,
    other = two ? s.names[1 - s.you] : "",
    m = $("msg");
  $("yes").disabled = $("no").disabled = picked || s.done || s.paused;
  [
    ["yes", true],
    ["no", false],
  ].forEach(
    ([id, v]) =>
      ($(id).className = [s.mine === v ? "mine" : "", s.done && s.truth === v ? "right" : ""].join(" ").trim()),
  );
  // wide screens: match messages scroll down the left side; narrow: they stay under the answers
  const side = wideScreen.matches;
  if (s.done) {
    const lines = s.names.map((name, i) => resultLine(name, s.picks[i], s.truth, s.gain[i], s.timed));
    if (last) {
      lines.push([
        solo
          ? `Finished! Score: ${s.score[0]}`
          : leaders(s.score).length > 1
            ? "Match drawn!"
            : `🏆 ${s.names[leaders(s.score)[0]]} wins!`,
      ]);
      if (!solo)
        lines.push([
          s.picker === s.you
            ? `🎯 You pick the ${G().pickWhat} for the next match.`
            : `⏳ ${s.names[s.picker]} is picking the ${G().pickWhat} for the next match…`,
        ]);
    }
    m.textContent = "";
    if (!side)
      lines.forEach((parts, i) => {
        if (i) m.append("\n");
        m.append(...parts.map((x) => (x.cloneNode ? x.cloneNode(true) : x)));
      });
    else if (shownResult !== s.id) lines.forEach(feedAdd);
    shownResult = s.id;
    if (flashed !== s.id) {
      flashed = s.id;
      sfx(s.mine === s.truth ? "right" : "wrong");
    }
  } else {
    shownResult = "";
    const k = s.answered.filter((a, i) => a && i !== s.you).length,
      tot = s.online.filter(Boolean).length - 1;
    const status = solo
      ? picked
        ? "Locked in."
        : ""
      : two
        ? picked
          ? `Locked in. Waiting for ${other}…`
          : k
            ? `${other} has answered. Your move!`
            : ""
        : picked
          ? `Locked in. Waiting for the others (${k}/${tot} answered)…`
          : k
            ? `${k} of ${tot} others answered. Your move!`
            : "";
    say(side ? "" : status);
    if (side && status && shownStatus !== s.id + status) feedAdd([status]);
    shownStatus = s.id + status;
  }
  if (s.paused) say("⏸ Everyone else disconnected. Match paused until someone rejoins.");
  const boss = mode !== "guest",
    canPick = s.done && last && s.picker === s.you;
  $("hostctl").hidden = !(boss || canPick);
  $("re").hidden = $("again").hidden = !canPick;
  $("restart").hidden = !boss || (s.done && last);
  $("auto").hidden = !boss;
  $("resetTally").hidden = !boss;
  $("resetTally").dataset.solo = solo ? "1" : "";
  if (!armedReset) $("resetTally").textContent = solo ? "Reset best score" : "Reset match scores";
  $("auto").textContent = "Autoplay";
  $("auto").classList.toggle("off", !s.auto);
  $("auto").setAttribute("aria-pressed", s.auto);
  $("auto").title = s.timed ? "Go to the next question automatically" : "Needs the timer";
  $("auto").disabled = !s.timed;
  // no timer, online: once the host has answered they can stop waiting for a slow friend
  const skip = !s.timed && !s.done && !solo && picked;
  $("next").textContent = skip ? "Reveal answer now" : "Next question ▶";
  $("next").hidden = !boss || s.paused || !(skip || (s.done && !last && !s.auto));
  if (s.done && last) {
    if (wonId !== s.id) {
      wonId = s.id;
      if (mode === "guest") copyOpts(s.topic, s.total);
      winTimer = setTimeout(() => showWin(view)); // right away, after this screen is drawn
    }
  } else {
    wonId = "";
    hideWin();
  }
  tickClock();
}
// ===== Match messages =====
let shownResult = "",
  shownStatus = "",
  feedFree = 0; // when the top of the feed is clear for the next line
function resultLine(name, pick, truth, gain, timed) {
  if (pick === null) return [name + (timed ? " ran out of time" : " didn't answer")];
  const w = document.createElement("span");
  w.className = pick === truth ? "T" : "F";
  w.textContent = pick === truth ? "correctly" : "incorrectly";
  return [name + " answered ", w, gain > 0 ? " +" + gain : ""];
}
// one line: starts level with the name boxes, drifts down, fades after 3 s, gone at the bottom of the question box
const FEEDTIME = 5000;
function feedAdd(parts) {
  const top = $("scores").getBoundingClientRect().top,
    bottom = $("q").getBoundingClientRect().bottom,
    space = $("scores").getBoundingClientRect().left,
    line = document.createElement("div");
  line.append(...parts);
  line.style.width = Math.max(150, space - 24) + "px";
  line.style.left = space / 2 + "px";
  line.style.top = top + "px";
  line.style.opacity = 0; // stays unseen while waiting its turn
  $("feed").append(line);
  const travel = Math.max(0, bottom - top - line.offsetHeight),
    delay = Math.max(0, feedFree - Date.now()),
    still = matchMedia("(prefers-reduced-motion: reduce)").matches,
    at = (y) => `translate(-50%, ${still ? 0 : y}px)`;
  // the next line waits until this one has moved out of its way
  feedFree = Date.now() + delay + (travel ? ((line.offsetHeight + 6) / travel) * FEEDTIME : 0);
  line.animate(
    [
      { transform: at(0), opacity: 1 },
      { transform: at(travel * 0.6), opacity: 1, offset: 0.6 },
      { transform: at(travel), opacity: 0 },
    ],
    { duration: FEEDTIME, delay, fill: "forwards" },
  ).onfinish = () => line.remove();
}
function feedClear() {
  $("feed").textContent = "";
  shownResult = shownStatus = "";
  feedFree = 0;
}
let wonId = "",
  winTimer = null,
  armedReset = false;
// ===== Win screen =====
function hideWin() {
  clearTimeout(winTimer);
  $("win").hidden = true;
  $("confetti").textContent = "";
}
function showWin(s) {
  const solo = s.names.length === 1,
    best = leaders(s.score),
    draw = !solo && best.length > 1,
    w = best[0],
    lost = !solo && !best.includes(s.you);
  $("trophy").textContent = draw ? "🤝" : solo ? "🎯" : "🏆";
  $("wintitle").textContent = solo ? "FINISHED!" : draw ? "IT'S A DRAW!" : `${s.names[w].toUpperCase()} WINS!`;
  $("winsub").textContent = solo
    ? `${s.score[0]} points`
    : draw
      ? best.length === s.names.length
        ? "Nobody gets bragging rights."
        : "Tied at the top: " + best.map((i) => s.names[i]).join(", ")
      : lost
        ? "Better luck next round."
        : "That's you! Victory!";
  const sc = $("winscore");
  sc.textContent = "";
  if (s.names.length === 2) sc.textContent = `${s.names[0]} ${s.score[0]} – ${s.score[1]} ${s.names[1]}`;
  else if (!solo)
    s.names
      .map((x, i) => i)
      .sort((a, b) => s.score[b] - s.score[a])
      .forEach((i) => {
        const d = document.createElement("div");
        d.style.cssText = "font-size:1.1rem;color:" + COLORS[i];
        d.textContent = `${1 + s.score.filter((v) => v > s.score[i]).length}. ${s.names[i]}${i === s.you ? " (you)" : ""}: ${s.score[i]}`;
        sc.append(d);
      });
  $("win").style.setProperty("--win", draw || solo ? "#ffcf40" : COLORS[w]);
  const box = $("confetti");
  box.textContent = "";
  if (!draw)
    for (let i = 0; i < 90; i++) {
      const c = document.createElement("i");
      c.style.cssText = `left:${Math.random() * 100}%;background:hsl(${Math.random() * 360} 90% 60%);animation-duration:${2 + Math.random() * 3}s;animation-delay:${-Math.random() * 4}s`;
      box.append(c);
    }
  const pickMe = s.picker === s.you;
  $("winrematch").hidden = !pickMe;
  $("winpick").textContent = solo
    ? `Tap Close to change the ${G().cats ? "category or length" : "length"} first.`
    : pickMe
      ? draw
        ? `It's a tie, so you pick the next ${G().pickWhat}. Tap Close to change first.`
        : `Winner's choice: you pick the next ${G().pickWhat}. Tap Close to change first.`
      : `${s.names[s.picker]} picks the next ${G().pickWhat}.`;
  $("win").hidden = false;
  if (draw) sfx("draw");
  else if (lost) sfx("sad");
  else victory();
}
$("winclose").onclick = hideWin;
$("winmenu").onclick = () => {
  hideWin();
  toMenu();
};
$("winrematch").onclick = () => askRematch();

// ===== Match clock and answering =====
// Match countdown for every mode (solo, host, guest). Anything that moves with the clock belongs here:
// it is redrawn on every screen frame, so keep new timer visuals in this function and animate with transform.
const put = (el, t) => {
  if (el.textContent !== t) el.textContent = t;
};
function tickClock() {
  if (!view || !view.timed || $("game").hidden) return;
  const ms = Math.max(0, endsAt - Date.now()),
    sec = Math.ceil(ms / 1000),
    live = !view.done && !view.paused,
    low = live && sec <= 3;
  put(
    $("pot"),
    live && view.mine === null ? "Worth now: " + (basePts(LIMIT - ms) + 10 * view.streak[view.you]) + " pts" : "",
  );
  put($("clock"), live ? "⏱ " + (Math.ceil(ms / 100) / 10).toFixed(1) : view.paused ? "⏸" : "⏱ —");
  $("clock").className = $("fill").className = low ? "low" : "";
  $("fill").style.transform = `scaleX(${live ? Math.min(1, ms / LIMIT) : 0})`;
  if (!live) return;
  if (sec === 0) {
    $("yes").disabled = $("no").disabled = true;
    return;
  }
  if (sec !== lastTick) {
    lastTick = sec;
    if (view.mine === null) sfx(low ? "urgent" : "tick");
  }
}
(function frame() {
  tickClock();
  requestAnimationFrame(frame);
})();
setInterval(tickClock, 250); // background tabs get no frames, this keeps the tick sounds going
function pick(v) {
  if (!view || view.done || view.paused || view.mine !== null) return;
  sfx("tap");
  if (mode !== "guest") choose(0, v, view.id);
  else if (conn && conn.open) {
    conn.send({ type: "pick", v, id: view.id, ms: LIMIT - Math.max(0, endsAt - Date.now()) });
    $("yes").disabled = $("no").disabled = true;
  } else lost();
}
$("yes").onclick = () => pick(true);
$("no").onclick = () => pick(false);

// ===== Match controls =====
// a new match drops players who have left, as long as at least one friend is still here
function dropAway() {
  if (!online.slice(1).some(Boolean)) return;
  for (let k = names.length - 1; k > 0; k--)
    if (!online[k]) [names, conns, pids, online, heard].forEach((a) => a.splice(k, 1));
}
function restart(count) {
  const wasPaused = paused;
  if (mode === "host") dropAway();
  total = fitLen(count, topic);
  newMatch();
  if (wasPaused && !online.slice(1).some(Boolean)) pause();
  sync();
}
function copyOpts(t, count) {
  $("topic2").value = t;
  fillLen(count);
}
function rematch() {
  topic = topicFor("topic2");
  restart(+$("len2").value);
}
// only the picker (match winner) can start the rematch; a guest winner sends their choice to the host
function askRematch() {
  const s = view;
  if (!s || !s.done || s.n !== s.total - 1 || s.picker !== s.you) return;
  if (mode !== "guest") {
    if (done) rematch();
    return;
  }
  if (conn && conn.open) {
    conn.send({ type: "rematch", rounds: +$("len2").value, topic: $("topic2").value });
    say("Starting a new match…");
  } else lost();
}
$("re").onclick = askRematch;
$("next").onclick = () => {
  if (mode === "guest") return;
  if (done) advance();
  else if (!timed && picks[0] !== null) reveal();
};
$("auto").onclick = () => {
  auto = !auto;
  store.set("tfAuto", auto);
  if (auto) schedule();
  else clearTimeout(nextTimer);
  sync();
};
function fillOpts() {
  for (const id of ["topic", "topic2"]) {
    const ts = $(id),
      tv = ts.value || "all";
    ts.textContent = "";
    const add = (v, t) => {
      const o = document.createElement("option");
      o.value = v;
      o.textContent = t;
      ts.append(o);
    };
    add("all", `Random (${QS.length})`);
    for (const [c, name] of Object.entries(TOPICS)) add(c, `${name} (${poolSize(c)})`);
    ts.value = tv;
  }
  showLens();
  fillLen(+$("len2").value || rounds);
}
// match length buttons in the Solo / Online menu; lengths the category can't fill are greyed out
function showLens() {
  const t = $("topic").value,
    use = fitLen(rounds, t),
    box = $("lens");
  box.textContent = "";
  LENGTHS.forEach((l) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = l;
    b.disabled = l > G().size(t);
    b.className = l === use ? "on" : "";
    b.setAttribute("aria-pressed", l === use);
    b.onclick = () => {
      rounds = l;
      showLens();
    };
    box.append(b);
  });
}
// same for the rematch dropdown
function fillLen(want) {
  const t = $("topic2").value || "all",
    sel = $("len2");
  sel.textContent = "";
  LENGTHS.forEach((l) => {
    const o = document.createElement("option");
    o.value = l;
    o.textContent = l;
    o.disabled = l > G().size(t);
    sel.append(o);
  });
  sel.value = fitLen(want, t);
}
