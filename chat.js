// Room chat for every online mode: waiting room, match and win screen.
// UI and message rules only; net.js hands messages in and carries them out.
const CHAT_LEN = 200, // characters per message
  CHAT_KEEP = 60, // messages the host remembers for people who join or reconnect
  CHAT_BURST = 5, // at most this many messages per sender in CHAT_WINDOW
  CHAT_WINDOW = 5000;
const phone = matchMedia("(max-width: 760px)");
let chatLog = [], // host only: {name, color, text, from}
  chatTimes = {}, // host only: recent send times per player id
  chatUnread = 0,
  // PC remembers minimised; narrower windows start minimised so nothing is covered
  chatPcOpen = !store.get("tfChatMin", !matchMedia("(min-width: 1240px)").matches),
  chatPhoneOpen = false; // phones always start closed
const chatOpen = () => (phone.matches ? chatPhoneOpen : chatPcOpen);
// follow = jump to the newest message; false keeps someone who scrolled up where they are
function chatDraw(follow = true) {
  const open = chatOpen();
  if (open) chatUnread = 0;
  $("chat").classList.toggle("open", open);
  for (const id of ["chatpill", "chattop"]) {
    $(id).setAttribute("aria-expanded", open);
    $(id).querySelector("b").textContent = chatUnread > 9 ? "9+" : chatUnread || "";
  }
  if (open && follow) $("chatlist").scrollTop = $("chatlist").scrollHeight;
}
function chatSet(open) {
  if (phone.matches) chatPhoneOpen = open;
  else {
    chatPcOpen = open;
    store.set("tfChatMin", !open);
  }
  chatDraw();
}
// called when a lobby or an online match is on screen
function chatShow() {
  if (!$("chat").hidden) return;
  $("chat").hidden = $("chattop").hidden = false;
  document.body.classList.add("chatting");
  chatDraw();
}
// leaving the room
function chatReset() {
  chatLog = [];
  chatTimes = {};
  chatUnread = 0;
  chatPhoneOpen = false;
  $("chatlist").textContent = "";
  $("chatinput").value = "";
  $("chat").hidden = $("chattop").hidden = true;
  document.body.classList.remove("chatting");
}
// typed emoticons shown as emoji (display only, the message itself is sent as typed)
const EMOJI = {
  ":)": "🙂", ":-)": "🙂", "=)": "🙂",
  ":D": "😄", ":-D": "😄", "=D": "😄",
  xD: "😆", XD: "😆",
  ";)": "😉", ";-)": "😉",
  ";D": "😜", ";P": "😜", ";p": "😜",
  ":(": "🙁", ":-(": "🙁", "=(": "🙁",
  ";(": "😢", ":'(": "😢",
  ":'D": "😂",
  ":P": "😛", ":p": "😛", ":-P": "😛",
  ":O": "😮", ":o": "😮",
  ":|": "😐",
  ":/": "😕",
  ":*": "😘",
  "<3": "❤️",
  "</3": "💔",
};
// longest first; only whole words (punctuation may follow), so links and "(8)" stay as typed
const EMOJI_RE = new RegExp(
  "(?<!\\S)(" +
    Object.keys(EMOJI)
      .sort((a, b) => b.length - a.length)
      .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join("|") +
    ")(?=$|\\s|[.,!?])",
  "g",
);
const emojify = (text) => text.replace(EMOJI_RE, (k) => EMOJI[k]);
function chatLine(m) {
  const li = document.createElement("li"),
    who = document.createElement("b");
  li.className = m.mine ? "mine" : "";
  li.style.setProperty("--c", m.color);
  who.textContent = m.mine ? "You" : m.name;
  li.append(who, emojify(m.text));
  $("chatlist").append(li);
  while ($("chatlist").children.length > CHAT_KEEP) $("chatlist").firstChild.remove();
}
// one new message arrived
function chatAdd(m) {
  const list = $("chatlist"),
    atEnd = list.scrollHeight - list.scrollTop - list.clientHeight < 40;
  chatLine(m);
  if (!m.mine) {
    sfx("chat");
    if (!chatOpen()) chatUnread++;
  }
  chatDraw(atEnd || m.mine);
}
// the whole history, sent on joining and reconnecting
function chatFill(all) {
  $("chatlist").textContent = "";
  all.forEach(chatLine);
  chatDraw();
}
// ===== Host side =====
const chatFor = (m, id) => ({ name: m.name, color: m.color, text: m.text, mine: m.from === id });
const chatHistory = (id) => chatLog.map((m) => chatFor(m, id));
// returns the stored message, or null if it is empty or sent too fast
function chatTake(text, name, color, from) {
  text = String(text ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, CHAT_LEN);
  const now = Date.now(),
    recent = (chatTimes[from] || []).filter((t) => now - t < CHAT_WINDOW);
  if (!text || recent.length >= CHAT_BURST) return null;
  chatTimes[from] = [...recent, now];
  const m = { name, color, text, from };
  chatLog.push(m);
  if (chatLog.length > CHAT_KEEP) chatLog.shift();
  return m;
}
// ===== Controls =====
$("chatpill").onclick = () => chatSet(true);
$("chattop").onclick = () => chatSet(!chatOpen());
$("chatmin").onclick = () => chatSet(false);
$("chatinput").maxLength = CHAT_LEN;
$("chatform").onsubmit = (e) => {
  e.preventDefault();
  const text = $("chatinput").value.trim();
  if (text && chatSend(text)) $("chatinput").value = ""; // chatSend is in net.js
  $("chatinput").focus();
};
$("chat").onkeydown = (e) => {
  if (e.key === "Escape") chatSet(false);
};
phone.addEventListener("change", () => chatDraw());
