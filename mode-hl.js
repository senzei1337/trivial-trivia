// Only Higher or Lower: reading the data, deck picking, the A and B cards.
const HL_SETS = HL_DATA.map(([label, unit, list]) => ({
  label,
  unit,
  // sorted by value, so "close" pairs are neighbours in this list
  items: list
    .split("|")
    .map((x) => {
      const i = x.lastIndexOf(":");
      return { name: x.slice(0, i), value: +x.slice(i + 1) };
    })
    .sort((a, b) => a.value - b.value),
}));
const HL_CLOSE = 3, // "close" = at most this many places apart in the sorted set
  HL_EASY = 0.2; // share of rounds that use a far apart (easier) pair

// Sets take turns. Within a set: items least used in this match first, then ones not shown lately.
function hlDeck(count) {
  const seen = store.get("hlSeen", {}),
    now = store.get("hlSeenN", 0),
    uses = {},
    done = new Set(),
    answers = shuffle(Array.from({ length: count }, (_, i) => i % 2 === 0)), // half higher, half lower
    order = shuffle([...HL_SETS.keys()]),
    key = (s, i) => s + ":" + HL_SETS[s].items[i].name;
  return answers.map((higher, round) => {
    const s = order[round % order.length],
      { label, unit, items } = HL_SETS[s],
      easy = rnd() < HL_EASY,
      all = [];
    for (let i = 0; i < items.length; i++)
      for (let j = i + 1; j < items.length; j++)
        if (items[i].value !== items[j].value && !done.has(s + ":" + i + ":" + j)) all.push([i, j]);
    const wanted = all.filter(([i, j]) => j - i > HL_CLOSE === easy);
    const score = ([i, j]) =>
      [i, j].reduce((sum, k) => {
        const id = key(s, k);
        return sum + 10 * (uses[id] || 0) + (seen[id] && now - seen[id] < 40 ? 1 : 0);
      }, 0);
    const [i, j] = shuffle(wanted.length ? wanted : all).sort((a, b) => score(a) - score(b))[0];
    done.add(s + ":" + i + ":" + j);
    const ids = [key(s, i), key(s, j)];
    ids.forEach((id) => (uses[id] = (uses[id] || 0) + 1));
    // items[i] is the smaller one
    const A = items[higher ? i : j],
      B = items[higher ? j : i],
      fmt = (v) => (unit === "year" ? String(v) : v.toLocaleString("en-GB")),
      u = unit === "year" ? "" : unit;
    return {
      a: higher,
      label,
      ids,
      pair: { an: A.name, av: fmt(A.value), bn: B.name, bv: fmt(B.value), u },
    };
  });
}

// the two cards; B's number stays hidden until the round is over
function hlDraw(s) {
  const box = $("q"),
    p = s.pair;
  box.textContent = "";
  const card = (name, value, cls) => {
    const c = document.createElement("div"),
      add = (tag, text) => {
        const x = document.createElement(tag);
        x.textContent = text;
        c.append(x);
      };
    c.className = "hlc " + cls;
    add("strong", name);
    add("b", value === null ? "?" : value);
    add("small", p.u || " ");
    return c;
  };
  const arrow = document.createElement("span");
  arrow.className = "hlarrow";
  arrow.textContent = "▶";
  box.append(card(p.an, p.av, ""), arrow, card(p.bn, p.bv, s.done ? (s.truth ? "isU" : "isD") : "hidden"));
}

GAMES.hl = {
  pre: "hl", // start of this mode's saved data keys
  title: '<span class="U">HIGHER</span> <span class="or">OR</span> <span class="D">LOWER</span>',
  words: ["HIGHER", "LOWER"],
  cls: ["U", "D"],
  prompt: "Higher or lower?",
  cats: false, // random only
  pickWhat: "length",
  size: () => Infinity, // every match length can be filled
  deck: hlDeck,
  seen(q) {
    const seen = store.get("hlSeen", {}),
      c = store.get("hlSeenN", 0) + 1;
    q.ids.forEach((id) => (seen[id] = c));
    store.set("hlSeen", seen);
    store.set("hlSeenN", c);
  },
  category: (q) => q.label,
  // what is sent to players; B's number only once the round is over
  card: (q, done) => ({ pair: { ...q.pair, bv: done ? q.pair.bv : null } }),
  draw: hlDraw,
};
