// Online rooms: lobby, host and guest networking (PeerJS).
function ready() {
  if (typeof Peer === "undefined") {
    say("Couldn't load the connection library. Check your internet and refresh.");
    return false;
  }
  return true;
}
function host(count) {
  if (!ready()) return;
  const t = topicFor("topic");
  toMenu();
  mode = "host";
  total = count;
  timed = $("timed").checked;
  topic = t;
  copyOpts(t, count);
  names = [HOST];
  conns = [null];
  pids = [""];
  online = [true];
  heard = [0];
  code = Array.from({ length: 5 }, () => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[(Math.random() * 31) | 0]).join("");
  $("setup").hidden = true;
  $("menu").hidden = false;
  say("Creating room…");
  const p = (peer = new Peer(PRE + code));
  p.on("open", () => {
    if (p !== peer || started) return;
    $("code").textContent = code;
    $("link").textContent = location.href.split(/[?#]/)[0] + "?room=" + code;
    $("link").hidden = true;
    $("copy").classList.remove("copied");
    $("copypw").classList.remove("copied");
    lobbyChanged();
  });
  p.on("connection", (c) => {
    c.on("data", (d) => {
      if (d && p === peer) hostData(c, d);
    });
    c.on("close", () => {
      if (p === peer) gone(conns.indexOf(c));
    });
  });
  p.on("disconnected", () => {
    if (p === peer && !p.destroyed) p.reconnect();
  });
  p.on("error", (e) => {
    if (p === peer)
      say("Connection problem (" + e.type + "). If the room won't open, go to the main menu and try again.");
  });
}

// ===== Lobby and host networking =====
function showLobby(list, rounds, you, clock) {
  $("setup").hidden = $("game").hidden = true;
  $("lobby").hidden = false;
  chatShow();
  const boss = mode === "host",
    ul = $("roster");
  ul.textContent = "";
  list.forEach((x, i) => {
    const li = document.createElement("li");
    li.style.setProperty("--c", COLORS[i]);
    li.textContent = x + (i === you ? " (you)" : "");
    ul.append(li);
  });
  $("count").textContent = `Players ${list.length}/${MAX} · ${rounds} questions` + (clock ? "" : " · no timer");
  $("invite").hidden = !boss;
  $("start").hidden = !boss;
  $("start").disabled = list.length < 2;
}
// host: redraw the waiting room and tell everyone in it
function lobbyChanged() {
  showLobby(names, total, 0, timed);
  say(names.length === MAX ? "Room is full. Press Start match when ready." : "");
  conns.forEach((c, k) => {
    if (k && c && c.open) c.send({ type: "lobby", v: VER, kind, names, total, timed, code, you: k });
  });
}
$("start").onclick = () => {
  if (mode !== "host" || started || names.length < 2) return;
  for (let k = names.length - 1; k > 0; k--)
    if (Date.now() - heard[k] > 10000 || !conns[k].open)
      [names, conns, pids, online, heard].forEach((a) => a.splice(k, 1));
  if (names.length < 2) {
    lobbyChanged();
    return;
  }
  started = true;
  say("");
  newMatch();
  sync();
};
function hostData(c, d) {
  if (d.type === "hello") {
    hello(c, d);
    return;
  }
  const k = conns.indexOf(c);
  if (k < 1) {
    if (d.type === "ping" && c.open) c.send({ type: "rejoin" });
    return;
  }
  heard[k] = Date.now();
  if (d.type === "bye") {
    if (started) {
      conns[k] = null;
      gone(k);
    } else gone(k);
    return;
  }
  if (!online[k]) back(k);
  if (d.type === "chat") hostChat(k, d.text);
  if (!started) return;
  if (d.type === "pick") choose(k, d.v, d.id, d.ms);
  if (d.type === "rematch" && done && n === total - 1 && chooser() === k) {
    topic = TOPICS[d.topic] ? d.topic : "all";
    const count = LENGTHS.includes(d.rounds) ? d.rounds : 10;
    copyOpts(topic, count);
    restart(count);
  }
}
function hello(c, d) {
  if (d.v !== VER) {
    c.send({ type: "old" });
    return;
  }
  let g =
    String(d.name || "Friend")
      .trim()
      .slice(0, 14) || "Friend";
  const id = String(d.id || "");
  // returning player: same browser tab, or the same name as a seat that has gone quiet
  let k = conns.indexOf(c);
  if (k < 1) k = pids.findIndex((x, i) => i && x === id);
  if (k < 1)
    k = names.findIndex(
      (x, i) => i && x.toLowerCase() === g.toLowerCase() && (!online[i] || Date.now() - heard[i] > 6000),
    );
  if (k > 0) {
    conns[k] = c;
    pids[k] = id;
    heard[k] = Date.now();
    if (started) back(k);
    else {
      online[k] = true;
      lobbyChanged();
    }
    sendHistory(c, id);
    return;
  }
  if (started) {
    c.send({ type: "busy" });
    return;
  }
  if (names.length >= MAX) {
    c.send({ type: "full" });
    return;
  }
  const taken = (x) => names.some((y) => y.toLowerCase() === x.toLowerCase());
  for (let i = 2, base = g.slice(0, 12); taken(g); i++) g = base + " " + i;
  names.push(g);
  conns.push(c);
  pids.push(id);
  online.push(true);
  heard.push(Date.now());
  lobbyChanged();
  sendHistory(c, id);
}
// ===== Chat transport (rules and drawing are in chat.js) =====
function sendHistory(c, id) {
  if (c.open) c.send({ type: "chatlog", all: chatHistory(id) });
}
// host: accept a message from seat k and pass it to everyone, the host included
function hostChat(k, text) {
  const m = chatTake(text, names[k], COLORS[k], k ? pids[k] : myId);
  if (!m) return false;
  conns.forEach((c, i) => {
    if (i && c && c.open) c.send({ type: "chat", m: chatFor(m, pids[i]) });
  });
  chatAdd(chatFor(m, myId));
  return true;
}
// true when the message was taken, so the input can be cleared
function chatSend(text) {
  if (mode === "host") return hostChat(0, text);
  if (!conn || !conn.open) {
    say("Not connected, message not sent.");
    return false;
  }
  conn.send({ type: "chat", text });
  return true;
}
function back(k) {
  online[k] = true;
  if (!started) return;
  if (paused) resume();
  else sync();
}
// a friend left: free the seat in the waiting room, or mark them away during a match
function gone(k) {
  if (k < 1) return;
  if (!started) {
    [names, conns, pids, online, heard].forEach((a) => a.splice(k, 1));
    lobbyChanged();
    return;
  }
  if (!online[k]) return;
  online[k] = false;
  if (!online.slice(1).some(Boolean)) pause();
  else if (!done && !paused && allIn()) reveal();
  else sync();
}

// ===== Guest networking =====
function lost() {
  say("Connection lost.");
  $("retry").hidden = false;
  if (view) {
    view.paused = true;
    $("yes").disabled = $("no").disabled = true;
  }
}
function join() {
  if (!ready()) return;
  const r = $("room").value.trim().toUpperCase();
  if (r.length !== 5) {
    say("Enter the 5-character room password.");
    return;
  }
  const typed = $("name").value.trim();
  if (!typed) {
    say("Enter your name to join.");
    $("name").focus();
    return;
  }
  saved = [typed, ...saved.filter((x) => x !== typed)].slice(0, 6);
  store.set("tfNames", saved);
  toMenu();
  showConfig("host");
  code = r;
  mode = "guest";
  me = typed;
  connect();
}
function connect() {
  if (peer) peer.destroy();
  conn = null;
  say("Connecting…");
  $("retry").hidden = true;
  $("menu").hidden = false;
  const p = (peer = new Peer());
  const timer = setTimeout(() => {
    if (p === peer && !(conn && conn.open)) {
      say("Couldn't connect. Check the password, or try Wi-Fi / mobile data.");
      $("retry").hidden = false;
    }
  }, 15000);
  p.on("open", () => {
    if (p !== peer) return;
    const c = (conn = p.connect(PRE + code, { reliable: true }));
    const hi = () => c.send({ type: "hello", name: me, id: myId, v: VER });
    c.on("open", () => {
      clearTimeout(timer);
      hi();
    });
    const old = () => say("Game versions don't match. Refresh both pages, then join again.");
    c.on("data", (d) => {
      if (c !== conn || !d) return;
      if (d.type === "state") {
        if (d.v !== VER) old();
        else render(d);
      } else if (d.type === "lobby") {
        if (d.v !== VER) {
          old();
          return;
        }
        view = null;
        applyKind(d.kind);
        $("retry").hidden = true;
        showLobby(d.names, d.total, d.you, d.timed);
        say("Waiting for Garin to start the match…");
      } else if (d.type === "chat") chatAdd(d.m);
      else if (d.type === "chatlog") chatFill(d.all);
      else if (d.type === "rejoin") hi();
      else if (d.type === "old") old();
      else if (d.type === "full") say(`That room is full (${MAX} players).`);
      else if (d.type === "busy") {
        say("A match is already running. Wait for Garin to open a new room.");
        $("retry").hidden = false;
      } else if (d.type === "bye") {
        toMenu();
        say("Garin closed the room.");
      }
    });
    c.on("close", () => {
      if (c === conn) lost();
    });
  });
  p.on("error", (e) => {
    if (p !== peer) return;
    clearTimeout(timer);
    say(
      e.type === "peer-unavailable"
        ? "No room with that password. Is Garin's page still open?"
        : "Connection problem (" + e.type + ").",
    );
    $("retry").hidden = false;
  });
}
setInterval(() => {
  if (mode === "guest" && conn && conn.open) conn.send({ type: "ping" });
  if (mode === "host" && started)
    for (let k = 1; k < names.length; k++) if (online[k] && Date.now() - heard[k] > 10000) gone(k);
}, 3000);
$("join").onclick = join;
$("retry").onclick = connect;
// lobby: the two copy buttons; a button turns grey once its text is on the clipboard
function copyFrom(btn, text, done, failed) {
  const fail = () => failed();
  if (!navigator.clipboard) return fail();
  navigator.clipboard.writeText(text).then(() => {
    $(btn).classList.add("copied");
    say(done);
  }, fail);
}
$("copy").onclick = () =>
  copyFrom("copy", $("link").textContent, "Link copied!", () => {
    $("link").hidden = false;
    say("Couldn't copy. Select the link above instead.");
  });
$("copypw").onclick = () =>
  copyFrom("copypw", code, "Password copied!", () => say("Couldn't copy. The password is " + code + "."));
