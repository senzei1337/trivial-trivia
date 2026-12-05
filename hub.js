// Animated canvas art: behind the mode logos on the main menu, and full screen inside a mode.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"),
    // same pseudo-random spread on every load
    seed = (i, k) => (Math.sin(i * 91.7 + k * 47.3) * 43758.5453) % 1,
    spread = (i, k) => Math.abs(seed(i + 1, k + 1));
  const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  let boost = 1,
    // streak effect, 0 (calm) to 1 (12 or more in a row); only the full-screen background uses it
    fire = 0,
    power = 0,
    beat = 0, // 0 to 1 pulse, only from 8 in a row
    pulse = 0;
  const grow = () => (1 + 2.4 * power) * (1 + 0.3 * beat),
    bright = (a) => Math.min(Math.max(a, 0.8), a * (1 + 1.6 * power + 0.9 * beat)),
    // only a slight tremble, late in a streak
    shake = () => (calm.matches ? 0 : (Math.random() - 0.5) * 2 * Math.max(0, power - 0.6));

  function glow(c, x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color + (boost > 1 ? Math.round(119 + 80 * power + 50 * beat).toString(16) : "55"));
    g.addColorStop(1, color + "00");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // W x H is the drawing space: 200 x 200 on a menu box, wider on the full-screen background
  const ART = {
    // green corner against red corner, with ticks and crosses drifting up
    tf(c, t, W, H) {
      const good = css("--good"),
        bad = css("--bad");
      const r = Math.max(W, H) * 0.85;
      // full screen in dark theme: sides swapped, so each title word contrasts with its side
      const swap = boost > 1 && document.documentElement.dataset.theme === "dark";
      glow(c, 0, 0, r, swap ? bad : good);
      glow(c, W, H, r, swap ? good : bad);
      c.lineCap = c.lineJoin = "round";
      for (let i = 0; i < Math.min(90, Math.round((W * H) / 2200)); i++) {
        const yes = i % 2 === 0,
          s = (4 + spread(i, 1) * 8) * grow(),
          x = spread(i, 2) * W,
          y = H + 20 - ((spread(i, 3) * (H + 40) + t * (5 + spread(i, 4) * 9)) % (H + 40));
        c.save();
        c.translate(x + shake(), y + shake());
        c.rotate(Math.sin(t / 2 + i) * 0.35);
        c.globalAlpha = bright(0.24 * boost);
        c.strokeStyle = yes ? good : bad;
        c.lineWidth = s / 3;
        c.beginPath();
        if (yes) {
          c.moveTo(-s, 0);
          c.lineTo(-s / 3, s * 0.65);
          c.lineTo(s, -s * 0.7);
        } else {
          c.moveTo(-s * 0.7, -s * 0.7);
          c.lineTo(s * 0.7, s * 0.7);
          c.moveTo(s * 0.7, -s * 0.7);
          c.lineTo(-s * 0.7, s * 0.7);
        }
        c.stroke();
        c.restore();
      }
    },
    // a chart: bars and a trend line above, mirrored below, chevrons streaming up and down
    hl(c, t, W, H) {
      const up = css("--up"),
        down = css("--down");
      const r = Math.max(W, H) * 0.85,
        n = Math.ceil(W / 20),
        v = H / 200; // vertical scale
      glow(c, W, 0, r, up);
      glow(c, 0, H, r, down);
      for (let i = 0; i < n; i++) {
        const wave = Math.sin(t * 1.3 + i * 0.7) * 5 * (1 + 3 * power) + shake();
        c.globalAlpha = bright(0.22 * boost);
        c.fillStyle = up;
        const f = (i / (n - 1)) * 54;
        c.fillRect(i * 20 + 3, 0, 14, (68 - f - wave) * v);
        c.fillStyle = down;
        const b = (68 - f + wave) * v;
        c.fillRect(i * 20 + 3, H - b, 14, b);
      }
      c.lineJoin = c.lineCap = "round";
      c.lineWidth = 3 * (1 + 1.5 * power + 0.5 * beat);
      const line = (color, y0, rise) => {
        c.strokeStyle = c.fillStyle = color;
        c.globalAlpha = bright(0.5 * boost);
        c.beginPath();
        for (let i = 0; i <= n; i++) {
          const y = (y0 + (i / n) * rise) * v + Math.sin(i * 2.3 + t * 1.5) * 6 * (1 + 2.5 * power) + shake();
          i ? c.lineTo(i * 20, y) : c.moveTo(0, y);
        }
        c.stroke();
      };
      line(up, 70, -55);
      line(down, 130, 60);
      for (let i = 0; i < Math.min(60, Math.round((W * H) / 3300)); i++) {
        const rise = i % 2 === 0,
          travel = H * 0.55,
          move = (spread(i, 3) * travel + t * (12 + spread(i, 4) * 14)) % travel,
          x = (rise ? W / 2 : 0) + 5 + spread(i, 2) * (W / 2 - 10) + shake(),
          y = rise ? H / 2 - move : H / 2 + move,
          s = (4 + spread(i, 1) * 5) * grow(),
          d = rise ? 1 : -1;
        c.globalAlpha = bright(0.55 * boost) * Math.sin((move / travel) * Math.PI);
        c.strokeStyle = rise ? up : down;
        c.beginPath();
        c.moveTo(x - s, y + (s / 2) * d);
        c.lineTo(x, y - (s / 2) * d);
        c.lineTo(x + s, y + (s / 2) * d);
        c.stroke();
      }
    },
  };

  // size the canvas to its box, then draw; "units" is the height of the drawing space
  function paint(cv, art, units, t) {
    const w = cv.clientWidth,
      h = cv.clientHeight;
    if (!w || !h) return; // hidden
    const dpr = window.devicePixelRatio || 1;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    }
    const c = cv.getContext("2d"),
      k = cv.height / units;
    c.setTransform(k, 0, 0, k, 0, 0);
    c.clearRect(0, 0, cv.width / k, units);
    c.save();
    boost = cv.id === "modebg" ? 1.6 : 1;
    power = cv.id === "modebg" ? fire : 0;
    beat = cv.id === "modebg" ? pulse : 0;
    ART[art](c, t, cv.width / k, units);
    c.restore();
  }

  const canvases = [...document.querySelectorAll("canvas[data-art]")],
    bg = document.getElementById("modebg");
  let last = 0,
    clock = 0; // animation time: runs faster on a streak, never jumps
  function frame(ms) {
    requestAnimationFrame(frame);
    if (ms - last < 32) return; // about 30 fps is plenty for a background
    const step = Math.min(0.1, (ms - last) / 1000);
    last = ms;
    const target = atHub || !heat ? 0 : Math.pow(Math.min(1, heat / 12), 0.7);
    fire += (target - fire) * Math.min(1, step * 4);
    clock += step * (1 + 9 * fire);
    // from 8 in a row: a smooth pulse, 1.5 per second (kept slow on purpose, fast flashing can harm)
    pulse = !atHub && heat >= 8 && !calm.matches ? 0.5 - 0.5 * Math.cos((ms / 1000) * Math.PI * 3) : 0;
    const t = calm.matches ? 3 : clock;
    for (const cv of canvases) paint(cv, cv.dataset.art, 200, t);
    // atHub comes from menu.js, kind (the game being played) from match.js
    bg.hidden = atHub;
    if (!atHub) paint(bg, kind, 450, t);
  }
  requestAnimationFrame(frame);
})();
