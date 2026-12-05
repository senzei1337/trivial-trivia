// Only True or False: question parsing, deck picking, answer box, own questions.
// ===== Questions, constants, saved data =====
// QUESTIONS (questions.js): "answer|category letter|statement|correction (false statements only)"
const QS = QUESTIONS.split("\n").map((l) => {
  const [a, k, t, f] = l.split("|");
  return { a: a === "T", c: k[0], x: [], t, f };
});
// B was "Human body", now part of A. parseQ maps it so older saved own questions still load.
const TOPICS = {
  A: "Biology",
  S: "Science",
  P: "Space",
  G: "Geography",
  F: "Food & drink",
  T: "Tech & gaming",
  O: "Sports & games",
  H: "History",
  C: "Everyday & modern life",
};
const inTopic = (q, t) => t === "all" || q.c === t || q.x.includes(t);
function parseQ(l) {
  const [a, k, ...r] = l.split("|"),
    m = /^([A-Z]+)[123]?$/.exec((k || "").replace(/B/g, "A"));
  if (!m || !TOPICS[m[1][0]]) return null;
  return {
    a: a === "T",
    c: m[1][0],
    x: [...m[1]].slice(1).filter((c) => c !== m[1][0] && TOPICS[c]),
    t: r.join("|"),
    u: 1,
  };
}
let custom = store.get("tfCustom", []);
custom.forEach((l) => {
  const q = parseQ(l);
  if (q) QS.push(q);
});
// "seen" remembers when each question was last shown. Order: never-seen ones first (random),
// then the older half of seen ones (random), and the most recently shown half last (oldest first).
// So a question can't come back until at least half of its category pool has been played.
function leastSeen(list) {
  const seen = store.get("tfSeen", {}),
    at = (i) => seen[QS[i].t] || 0;
  const fresh = shuffle(list.filter((i) => !at(i))),
    old = shuffle(list.filter((i) => at(i))).sort((a, b) => at(a) - at(b)),
    cut = Math.ceil(old.length / 2);
  return fresh.concat(shuffle(old.slice(0, cut)), old.slice(cut));
}
function markSeen(q) {
  const seen = store.get("tfSeen", {}),
    c = store.get("tfSeenN", 0) + 1;
  seen[q.t] = c;
  store.set("tfSeen", seen);
  store.set("tfSeenN", c);
}
function balance(list, count) {
  const t = list.filter((i) => QS[i].a),
    f = list.filter((i) => !QS[i].a),
    hi = Math.ceil(count / 2),
    wt = rnd() < 0.5 ? hi : count - hi,
    out = t.slice(0, wt).concat(f.slice(0, count - wt));
  if (out.length < count) {
    const left = t.slice(wt).concat(f.slice(count - wt));
    out.push(...left.slice(0, count - out.length));
  }
  return out;
}
function pickDeck(count) {
  const all = [...QS.keys()],
    want = count * 2;
  let out;
  if (topic === "all") {
    // take turns between categories so the mix stays even
    const piles = shuffle(Object.keys(TOPICS)).map((c) => leastSeen(all.filter((i) => QS[i].c === c)));
    out = [];
    while (out.length < want && piles.some((p) => p.length))
      for (const p of piles) if (p.length && out.length < want) out.push(p.shift());
  } else out = leastSeen(all.filter((i) => inTopic(QS[i], topic))).slice(0, want);
  return shuffle(balance(out, count));
} // about half true, half false
const poolSize = (t) => QS.filter((q) => inTopic(q, t)).length;
// the longest allowed match that is not above the one asked for
const fitLen = (want, t) => LENGTHS.filter((l) => l <= want && l <= G().size(t)).pop() || LENGTHS[0];

// ===== True or False answer box =====
// after a wrong answer the question box shows the correct answer to everyone
function showFix(s) {
  const box = $("q"),
    add = (cls, ...c) => {
      const d = document.createElement("div");
      d.className = cls;
      d.append(...c);
      box.append(d);
    };
  box.textContent = "";
  add("was", s.text);
  add("verdict", "This is ", word(s.truth), ".");
  if (!s.truth) add("why", s.fix || "The statement above is not correct.");
}
// everything the shared match code needs to know about this mode (see GAMES.hl for the other one)
const GAMES = {
  tf: {
    pre: "tf", // start of this mode's saved data keys
    title: '<span class="T">TRUE</span> OR <span class="F">FALSE</span>',
    words: ["TRUE", "FALSE"],
    cls: ["T", "F"],
    prompt: "True or false?",
    cats: true,
    explains: true, // has text to read after a round
    pickWhat: "category and length",
    size: (t) => poolSize(t),
    deck: (count) => pickDeck(count).map((i) => QS[i]),
    seen: markSeen,
    category: (q) => [q.c, ...q.x].map((c) => TOPICS[c]).join(" / "),
    // what is sent to players; the correction only once the round is over
    card: (q, done) => ({ text: q.t, fix: done ? q.f || null : null }),
    draw(s, wrong) {
      $("q").textContent = s.text;
      if (s.done && (!s.truth || wrong || !s.auto)) showFix(s); // false statements always get their correction
    },
  },
};
// add your own questions (desktop only: the form is hidden on touch screens)
Object.entries(TOPICS).forEach(([c, name]) => $("cqc").add(new Option(name, c)));
$("cqadd").onclick = () => {
  const t = $("cq").value.trim().replace(/\s+/g, " ").replace(/\|/g, "/"),
    c = $("cqc").value,
    m = $("cqmsg");
  if (t.length < 8) {
    m.textContent = "Write the statement first.";
    return;
  }
  if (!c) {
    m.textContent = "Choose a category.";
    return;
  }
  if (QS.some((q) => q.t.toLowerCase() === t.toLowerCase())) {
    m.textContent = "That question already exists.";
    return;
  }
  const line = $("cqa").value + "|" + c + "|" + t;
  custom.push(line);
  store.set("tfCustom", custom);
  QS.push(parseQ(line));
  $("cq").value = "";
  m.textContent = `Added. You have ${custom.length} of your own question${custom.length > 1 ? "s" : ""}.`;
  fillOpts();
};
$("cqclear").onclick = () => {
  if (!custom.length) {
    $("cqmsg").textContent = "Nothing to remove.";
    return;
  }
  if (!confirm("Remove all " + custom.length + " of your own questions?")) return;
  custom = [];
  store.set("tfCustom", custom);
  for (let i = QS.length - 1; i >= 0; i--) if (QS[i].u) QS.splice(i, 1);
  $("cqmsg").textContent = "Removed.";
  fillOpts();
};
