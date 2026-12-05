// Shared by every mode: saved data, sound, music, theme, full screen, random, streak heat.
const $ = (id) => document.getElementById(id),
  PRE = "edv-tfduel-",
  HOST = "Garin",
  LIMIT = 12000,
  FAST = 2000,
  GRACE = 600,
  SHOW = 3000,
  SHOWFIX = 7000,
  VER = 8,
  MAX = 8,
  LENGTHS = [10, 20, 30, 40, 50],
  COLORS = ["#ff7385", "#52b8d8", "#7ddb6a", "#ffcf40", "#b78cff", "#ff9f43", "#ff7ad9", "#4fe0c0"],
  MUSIC = "https://commons.wikimedia.org/wiki/Special:FilePath/Happy_Happy_HardPopCoreTastic.ogg";
const store = {
  get(k, d) {
    try {
      return JSON.parse(localStorage.getItem(k)) ?? d;
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  },
};

// ===== Sound, theme, music, full screen =====
// sound: browsers only allow audio after a tap, so unlock it on the first one
let ac,
  muted = store.get("tfMute", false);
// sliders are 0-100; 50 (default) is the old loudness, the curve makes steps sound even
const vol = (k) => {
    const v = Number(store.get(k, 50));
    return v >= 0 && v <= 100 ? v : 50;
  },
  gainOf = (v) => (v / 50) ** 2;
let sfxVol = vol("tfSfxVol"),
  musicVol = vol("tfMusicVol");
function unlock() {
  try {
    ac = ac || new AudioContext();
    ac.resume();
  } catch (e) {}
}
addEventListener("pointerdown", unlock);
const SFX = {
  tap: [520],
  tick: [880],
  urgent: [1320],
  win: [523, 659, 784],
  lose: [330, 220],
  fanfare: [523, 523, 523, 659, 784, 659, 784, 1047, 1047],
  sad: [392, 370, 349, 262],
  draw: [440, 554, 440, 554, 659],
};
function sfx(n) {
  if (muted || !sfxVol || !ac) return;
  try {
    SFX[n].forEach((f, i) => {
      const o = ac.createOscillator(),
        g = ac.createGain(),
        t = ac.currentTime + i * 0.11,
        len = n === "tick" || n === "urgent" ? 0.07 : 0.16;
      o.type = n === "tick" || n === "urgent" ? "square" : "triangle";
      o.frequency.value = f;
      g.gain.setValueAtTime((n === "tick" ? 0.05 : 0.12) * gainOf(sfxVol), t);
      g.gain.exponentialRampToValueAtTime(0.001, t + len);
      o.connect(g);
      g.connect(ac.destination);
      o.start(t);
      o.stop(t + len);
    });
  } catch (e) {}
}
function showMute() {
  $("mute").textContent = muted ? "🔇 Sound off" : "🔊 Sound on";
}
showMute();
$("mute").onclick = () => {
  muted = !muted;
  store.set("tfMute", muted);
  showMute();
  unlock();
  sfx("tap");
};
$("sfxvol").value = sfxVol;
$("sfxvol").oninput = () => {
  sfxVol = +$("sfxvol").value;
  store.set("tfSfxVol", sfxVol);
  if (muted && sfxVol) {
    muted = false;
    store.set("tfMute", muted);
    showMute();
  }
};
$("sfxvol").onchange = () => {
  unlock();
  sfx("tap");
};
let theme = store.get("tfTheme", "dark");
function showTheme() {
  document.documentElement.dataset.theme = theme;
  $("theme").textContent = theme === "dark" ? "☀️ Light" : "🌙 Dark";
}
showTheme();
$("theme").onclick = () => {
  theme = theme === "dark" ? "light" : "dark";
  store.set("tfTheme", theme);
  showTheme();
};
// music: public-domain (CC0) track from Wikimedia Commons, streamed from there
let musicOn = store.get("tfMusic", true),
  bgm = null,
  musicBad = false;
function showMusic() {
  $("music").textContent = musicOn ? "🎵 Music on" : "🎵 Music off";
}
showMusic();
function playMusic() {
  if (!musicOn || musicBad) return;
  try {
    if (!bgm) {
      bgm = new Audio(MUSIC);
      bgm.loop = true;
      bgm.volume = 0.18 * gainOf(musicVol);
      bgm.onerror = () => {
        musicBad = true;
        $("musicbox").hidden = true;
        bgm = null;
      };
    }
    const p = bgm.play();
    p && p.catch(() => {});
  } catch (e) {}
}
$("music").onclick = () => {
  musicOn = !musicOn;
  store.set("tfMusic", musicOn);
  showMusic();
  if (musicOn) playMusic();
  else if (bgm) bgm.pause();
};
addEventListener("pointerdown", playMusic);
$("musicvol").value = musicVol;
$("musicvol").oninput = () => {
  musicVol = +$("musicvol").value;
  store.set("tfMusicVol", musicVol);
  if (bgm) bgm.volume = 0.18 * gainOf(musicVol);
  if (!musicOn && musicVol) {
    musicOn = true;
    store.set("tfMusic", musicOn);
    showMusic();
    playMusic();
  }
};
$("full").hidden = !document.fullscreenEnabled;
$("full").onclick = () => {
  const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  p && p.catch(() => {});
};
document.onfullscreenchange = () =>
  ($("full").textContent = document.fullscreenElement ? "⛶ Exit full screen" : "⛶ Full screen");
let saved = store.get("tfNames", []);
saved.forEach((n) => {
  const b = document.createElement("button");
  b.textContent = n;
  b.onclick = () => ($("name").value = n);
  $("picks").append(b);
});
const say = (t) => ($("msg").textContent = t);

// ===== Streak heat =====
// answers in a row; hub.js makes the mode background faster, bigger and shakier the higher it is
let heat = 0;
function setHeat(streak) {
  heat = streak;
}

function rnd() {
  try {
    const a = new Uint32Array(1);
    crypto.getRandomValues(a);
    return a[0] / 4294967296;
  } catch (e) {
    return Math.random();
  }
}
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = (rnd() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
