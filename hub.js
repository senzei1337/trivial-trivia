// Animated canvas art: behind the mode logos, the main menu scene, and full screen inside a mode.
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
  const grow = () => (1 + 2.4 * power) * (1 + 0.15 * beat),
    bright = (a) => Math.min(Math.max(a, 0.8), a * (1 + 1.6 * power + 0.9 * beat)),
    // only a slight tremble, late in a streak
    shake = () => (calm.matches ? 0 : (Math.random() - 0.5) * 2 * Math.max(0, power - 0.6)),
    // outline around the shapes: builds up from 3 in a row, flashes from 8
    halo = () => Math.min(1, Math.max(0, power - 0.3) * 0.5 + 0.85 * beat);

  function glow(c, x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color + (boost > 1 ? Math.round(119 + 80 * power).toString(16) : "55"));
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
        if (halo() > 0) {
          const alpha = c.globalAlpha;
          c.globalAlpha = halo();
          c.strokeStyle = document.documentElement.dataset.theme === "dark" ? "#fff" : "#ffb300";
          c.lineWidth = s / 3 + 2 + 3 * beat;
          c.stroke();
          c.globalAlpha = Math.min(1, alpha + 0.3 * beat);
          c.strokeStyle = yes ? good : bad;
          c.lineWidth = s / 3;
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

  // ===== Main menu scene: night sky, moon, hills, house, trees, cats, and a witch =====
  const HOUSE_X = 0.53, // share of the screen width
    isDark = () => document.documentElement.dataset.theme === "dark",
    // ground height of a hill at x
    ground = (x, W, base, amp, phase) => base + Math.sin((x / W) * 7 + phase) * amp,
    smooth = (p) => p * p * (3 - 2 * p),
    mix = (a, b, p) => a + (b - a) * p;
  function dot(c, x, y, rx, ry = rx, a = 0) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, a, 0, Math.PI * 2);
    c.fill();
  }
  function shape(c, points) {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.fill();
  }
  function line(c, ...points) {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
  }

  function sky(c, t, W, H, col) {
    const g = c.createLinearGradient(0, H * 0.35, 0, H);
    g.addColorStop(0, col.sky + "00");
    g.addColorStop(1, col.sky);
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    // stars: many small twinkling ones, a few with a cross-shaped sparkle
    c.fillStyle = c.strokeStyle = col.star;
    c.lineWidth = 0.6;
    for (let i = 0; i < Math.round(W / 3.5); i++) {
      const x = spread(i, 9) * W,
        y = spread(i, 10) * 330,
        a = 0.2 + 0.55 * Math.max(0, Math.sin(t * (0.5 + spread(i, 11) * 1.5) + i * 5));
      c.globalAlpha = a;
      dot(c, x, y, 0.4 + spread(i, 12) * 0.9);
      if (i % 23 === 0) {
        const s = 2 + a * 4;
        line(c, [x - s, y], [x + s, y]);
        line(c, [x, y - s], [x, y + s]);
      }
    }
    // meteors: three streams with different timing
    [3.1, 4.7, 7.3].forEach((every, k) => {
      const n = Math.floor((t + k * 1.9) / every),
        p = (((t + k * 1.9) % every) / 0.9) * 1;
      if (p >= 1) return;
      const x = (0.05 + spread(n, 13 + k) * 0.8) * W + p * 170,
        y = 8 + spread(n, 17 + k) * 150 + p * 75,
        tail = c.createLinearGradient(x - 70, y - 31, x, y);
      tail.addColorStop(0, col.star + "00");
      tail.addColorStop(1, col.star);
      c.globalAlpha = Math.sin(p * Math.PI);
      c.strokeStyle = tail;
      c.lineWidth = 1.8;
      line(c, [x - 70, y - 31], [x, y]);
      dot(c, x, y, 1.6);
    });
    c.globalAlpha = 1;
  }

  function moon(c, W, col) {
    const r = Math.min(62, W * 0.15),
      x = W - r * 1.55,
      y = 132;
    const halo = c.createRadialGradient(x, y, r, x, y, r * 2.1);
    halo.addColorStop(0, col.moon + "44");
    halo.addColorStop(1, col.moon + "00");
    c.fillStyle = halo;
    dot(c, x, y, r * 2.1);
    c.save();
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.clip();
    c.fillStyle = col.moon;
    c.fillRect(x - r, y - r, r * 2, r * 2);
    // dark "seas"
    c.fillStyle = col.crater;
    c.globalAlpha = 0.45;
    [
      [-0.3, -0.28, 0.36, 0.28],
      [0.12, -0.45, 0.24, 0.18],
      [-0.42, 0.22, 0.22, 0.3],
      [0.18, 0.12, 0.3, 0.22],
    ].forEach(([dx, dy, rx, ry]) => dot(c, x + dx * r, y + dy * r, rx * r, ry * r, 0.5));
    // craters: shadowed bowl with a lit rim
    [
      [0.42, -0.2, 0.16],
      [-0.05, 0.55, 0.2],
      [0.55, 0.35, 0.1],
      [-0.55, -0.45, 0.09],
      [-0.15, -0.05, 0.07],
      [0.3, 0.68, 0.07],
      [-0.65, 0.05, 0.06],
      [0.05, -0.72, 0.08],
      [0.7, -0.05, 0.05],
      [-0.3, 0.7, 0.05],
      [0.2, 0.38, 0.04],
    ].forEach(([dx, dy, s]) => {
      const cx = x + dx * r,
        cy = y + dy * r,
        cr = s * r;
      c.globalAlpha = 0.75;
      c.fillStyle = col.crater;
      dot(c, cx, cy, cr);
      c.globalAlpha = 0.8;
      c.strokeStyle = col.rim;
      c.lineWidth = Math.max(0.7, cr * 0.18);
      c.beginPath();
      c.arc(cx, cy, cr, -0.2, Math.PI * 0.85);
      c.stroke();
    });
    // night side shading
    c.globalAlpha = 1;
    const shade = c.createRadialGradient(x - r * 0.45, y - r * 0.45, r * 0.3, x, y, r * 1.25);
    shade.addColorStop(0, "#00000000");
    shade.addColorStop(1, "#1a143055");
    c.fillStyle = shade;
    c.fillRect(x - r, y - r, r * 2, r * 2);
    c.restore();
  }

  // a branching tree; branches sway more the further out they are
  function branch(c, len, width, depth, id, t, col) {
    c.lineWidth = width;
    line(c, [0, 0], [0, -len]);
    c.save();
    c.translate(0, -len);
    if (depth === 0) {
      c.fillStyle = col.leaf;
      for (let k = 0; k < 4; k++)
        dot(c, (spread(id, k + 20) - 0.5) * len * 1.8, (spread(id, k + 30) - 0.7) * len * 1.4, len * 0.34, len * 0.24, spread(id, k) * 3);
    } else
      [-1, 1].forEach((side, k) => {
        c.save();
        c.rotate(side * (0.28 + spread(id * 2 + k, depth) * 0.32) + Math.sin(t * 0.9 + id + depth) * 0.018);
        branch(c, len * (0.7 + spread(id + k, depth + 3) * 0.12), width * 0.68, depth - 1, id * 2 + k + 1, t, col);
        c.restore();
      });
    c.restore();
  }
  function leafTree(c, x, y, size, id, t, col) {
    c.save();
    c.translate(x, y);
    c.strokeStyle = col.trunk;
    c.lineCap = "round";
    shape(c, [[-size * 0.09, 4], [-size * 0.03, -size * 0.1], [size * 0.03, -size * 0.1], [size * 0.09, 4]]);
    branch(c, size * 0.3, size * 0.085, 5, id, t, col);
    c.restore();
  }
  // a pine with ragged, drooping tiers
  function pineTree(c, x, y, size, id, t, col) {
    c.save();
    c.translate(x, y);
    c.fillStyle = col.trunk;
    c.fillRect(-size * 0.035, -size * 0.2, size * 0.07, size * 0.22);
    for (let k = 0; k < 7; k++) {
      const base = -size * (0.14 + k * 0.115),
        w = size * (0.3 - k * 0.035),
        top = base - size * 0.19,
        lean = Math.sin(t * 0.8 + id + k * 0.3) * k * 0.35;
      c.fillStyle = k % 2 ? col.leaf : col.pine;
      c.beginPath();
      c.moveTo(lean, top);
      for (let j = 0; j <= 8; j++) {
        const f = j / 4 - 1; // -1 to 1 across the tier
        c.lineTo(f * w + lean * 0.5, base + Math.abs(f) * size * 0.035 + (j % 2 ? -size * 0.04 : 0));
      }
      c.fill();
    }
    c.restore();
  }

  const HOUSE_SIZE = 1.9;
  function house(c, t, x, y, col) {
    c.save();
    c.translate(x, y);
    c.scale(HOUSE_SIZE, HOUSE_SIZE);
    c.fillStyle = col.house;
    c.fillRect(-18, -22, 36, 24);
    c.fillRect(8, -42, 6, 14); // chimney
    shape(c, [[-23, -21], [-2, -42], [23, -21]]);
    c.fillStyle = col.door;
    c.fillRect(5, -12, 8, 13);
    // window light: goes out at irregular moments
    const slot = Math.floor(t / 0.37),
      lit = spread(slot, 41) > 0.2 && spread(Math.floor(t / 2.9), 43) > 0.18;
    if (lit) {
      const g = c.createRadialGradient(-7, -11, 2, -7, -11, 22);
      g.addColorStop(0, "#ffd36688");
      g.addColorStop(1, "#ffd36600");
      c.fillStyle = g;
      dot(c, -7, -11, 22);
    }
    c.fillStyle = lit ? "#ffd366" : col.door;
    c.fillRect(-12, -16, 10, 10);
    c.strokeStyle = col.house;
    c.lineWidth = 1.2;
    line(c, [-7, -16], [-7, -6]);
    line(c, [-12, -11], [-2, -11]);
    // chimney smoke
    c.fillStyle = col.smoke;
    for (let k = 0; k < 4; k++) {
      const p = (t * 0.18 + k / 4) % 1;
      c.globalAlpha = 0.35 * (1 - p);
      dot(c, 11 + Math.sin(p * 5 + k) * 4 + p * 8, -44 - p * 30, 2 + p * 4);
    }
    c.restore();
  }

  // ----- cats -----
  // each cat repeats this day: [pose, seconds, from, to] (from/to = place along its patch, 0 to 1)
  const ROUTINE = [
    ["walk", 7, 0, 0.6],
    ["sit", 3, 0.6],
    ["groom", 5, 0.6],
    ["walk", 5, 0.6, 1],
    ["lie", 8, 1],
    ["sit", 2, 1],
    ["walk", 9, 1, 0.25],
    ["groom", 4, 0.25],
    ["walk", 3, 0.25, 0],
    ["sit", 3, 0],
  ];
  const DAY = ROUTINE.reduce((s, r) => s + r[1], 0);
  function cat(c, t, W, x0, x1, size, offset, col) {
    let left = (t + offset) % DAY,
      step = ROUTINE[0];
    for (step of ROUTINE) {
      if (left < step[1]) break;
      left -= step[1];
    }
    const [pose, time, from, to = from] = step,
      at = mix(from, to, left / time),
      x = mix(x0, x1, at) * W;
    // facing: the way it walks, or the way it last walked
    let face = 1;
    for (let i = ROUTINE.indexOf(step), k = 0; k < ROUTINE.length; k++, i = (i + ROUTINE.length - 1) % ROUTINE.length)
      if (ROUTINE[i][0] === "walk") {
        face = ROUTINE[i][3] > ROUTINE[i][2] ? 1 : -1;
        break;
      }
    c.save();
    c.translate(x, ground(x, W, 425, 7, 5.2) + 5);
    c.scale(size * face, size);
    c.fillStyle = c.strokeStyle = col.cat;
    c.lineCap = "round";
    const blink = (t + offset) % 4.3 < 0.15;
    const head = (hx, hy, tilt = 0, closed = false) => {
      c.save();
      c.translate(hx, hy);
      c.rotate(tilt);
      c.fillStyle = col.cat;
      dot(c, 0, 0, 9.5, 8.8);
      shape(c, [[-8.5, -3], [-8, -15], [-1.5, -8]]);
      shape(c, [[1.5, -8], [8, -15], [8.5, -3]]);
      c.fillStyle = c.strokeStyle = col.eye;
      if (closed || blink) {
        c.lineWidth = 0.9;
        line(c, [0, -1], [3, -1]);
        line(c, [5, -1], [7.5, -1]);
      } else {
        dot(c, 1.6, -1, 1.5, 2);
        dot(c, 6.2, -1, 1.4, 1.9);
      }
      c.strokeStyle = col.cat;
      c.lineWidth = 0.6;
      line(c, [7, 2], [15, 0.5]);
      line(c, [7, 3.5], [14, 5]);
      c.restore();
    };
    const tail = (a, b, d, e, f, g) => {
      c.strokeStyle = col.cat;
      c.lineWidth = 4.6;
      c.beginPath();
      c.moveTo(a, b);
      c.bezierCurveTo(d, e, f, g, f + Math.sin(t * 2 + offset) * 5, g - 8);
      c.stroke();
    };
    if (pose === "walk") {
      const s = (t + offset) * 7,
        bob = Math.abs(Math.sin(s)) * 1.2;
      c.lineWidth = 4.2;
      [
        [-11, 0],
        [-7, Math.PI],
        [9, Math.PI],
        [13, 0],
      ].forEach(([lx, ph]) => line(c, [lx, -12 - bob], [lx + Math.sin(s + ph) * 5, -Math.max(0, Math.cos(s + ph)) * 3]));
      tail(-15, -17 - bob, -26, -18, -24, -30);
      dot(c, 0, -16 - bob, 18, 9);
      head(18, -24 - bob);
    } else if (pose === "lie") {
      const breathe = Math.sin(t * 1.7) * 0.6;
      c.lineWidth = 4.6;
      c.beginPath();
      c.moveTo(-17, -5);
      c.quadraticCurveTo(-25, 2, -4, 0);
      c.stroke();
      dot(c, -2, -8, 19, 9 + breathe);
      line(c, [10, -2], [22, -1.5]);
      head(16, -12 + breathe * 0.5, 0.12, true);
      c.scale(face, 1); // keep the letters readable
      c.fillStyle = col.eye;
      c.font = "bold 7px system-ui";
      for (let k = 0; k < 3; k++) {
        const p = (t * 0.35 + k / 3) % 1;
        c.globalAlpha = Math.sin(p * Math.PI) * 0.7;
        c.fillText("z", face * (18 + p * 10), -22 - p * 18);
      }
    } else {
      const lick = pose === "groom" ? Math.sin(t * 6) : 0;
      tail(-9, -4, -24, -1, -26, -16);
      dot(c, -1, -13, 11, 14.5);
      c.lineWidth = 4.2;
      line(c, [3, -13], [5, -1]);
      if (pose === "groom") {
        line(c, [5, -17], [13 + lick, -26 - lick * 2]); // paw up to the face
        head(5, -29 + lick * 1.5, 0.38 + lick * 0.1, true);
      } else {
        line(c, [8, -12], [10, -1]);
        head(4, -32);
      }
    }
    c.restore();
  }

  ART.hub = (c, t, W, H) => {
    const col = isDark()
      ? { sky: "#2a2342", star: "#e8e4ff", moon: "#c9c3e4", crater: "#8e87b4", rim: "#eeeaff", far: "#221e35", mid: "#29243f", near: "#322b4b", tree: "#383157", trunk: "#17131f", leaf: "#231d36", pine: "#1d182d", house: "#120f1c", door: "#2b2440", smoke: "#a9a2c8", cat: "#0b0910", eye: "#ffe9a8", fly: "#ffe9a8" }
      : { sky: "#e4def0", star: "#8d7fb8", moon: "#d6d0ea", crater: "#a89fca", rim: "#ffffff", far: "#ded8ea", mid: "#cfc7e0", near: "#bcb2d3", tree: "#b3a9cc", trunk: "#6f648f", leaf: "#897da9", pine: "#7a6e9c", house: "#625782", door: "#463d63", smoke: "#8d84ab", cat: "#2f2846", eye: "#fff3c4", fly: "#8d7fb8" };
    sky(c, t, W, H, col);
    moon(c, W, col);
    const hill = (color, base, amp, phase) => {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(0, H);
      for (let x = 0; x <= W + 10; x += 10) c.lineTo(x, ground(x, W, base, amp, phase));
      c.lineTo(W + 10, H);
      c.fill();
    };
    hill(col.far, 372, 12, 1);
    // small distant pines
    c.fillStyle = col.tree;
    for (let i = 0; i < Math.round(W / 32); i++) {
      const x = spread(i, 5) * W,
        y = ground(x, W, 372, 12, 1) + 4,
        s = 24 + spread(i, 6) * 30;
      shape(c, [[x - s * 0.32, y], [x, y - s], [x + s * 0.32, y]]);
    }
    hill(col.mid, 398, 11, 3.4);
    house(c, t, W * HOUSE_X, ground(W * HOUSE_X, W, 398, 11, 3.4), col);
    hill(col.near, 425, 7, 5.2);
    // detailed trees up front; the middle stays open around the house
    const narrow = W < 500 ? 0.6 : 1;
    [
      [0.035, 270, false],
      [0.115, 210, true],
      [0.31, 140, false],
      [0.39, 115, true],
      [0.68, 130, true],
      [0.75, 160, false],
      [0.89, 220, true],
      [0.975, 255, false],
    ].forEach(([f, s, pine], i) =>
      // phones: only the outer trees, so the house stays in view
      (W >= 500 || f < 0.2 || f > 0.8) &&
      (pine ? pineTree : leafTree)(c, W * f, ground(W * f, W, 425, 7, 5.2) + 6, s * narrow, i + 3, t, col),
    );
    cat(c, t, W, 0.16, 0.45, 0.62, 0, col);
    cat(c, t, W, 0.6, 0.85, 0.54, 23, col);
    // fireflies
    c.fillStyle = col.fly;
    for (let i = 0; i < Math.round(W / 28); i++) {
      const x = spread(i, 7) * W + Math.sin(t * 0.4 + i) * 16,
        y = 340 + spread(i, 8) * 100 + Math.cos(t * 0.6 + i * 2) * 9,
        a = 0.35 + 0.35 * Math.sin(t * 2 + i * 3);
      c.globalAlpha = a * 0.3;
      dot(c, x, y, 4);
      c.globalAlpha = a;
      dot(c, x, y, 1.3);
    }
  };

  // ----- the witch -----
  // Drawn on her own layer above the page so she can sit on a title letter. Clicks pass through.
  const air = document.createElement("canvas");
  air.id = "witch";
  air.setAttribute("aria-hidden", "true");
  document.body.append(air);
  const TRIP = { home: 3, out: 6.5, sit: 9, back: 5.5, rest: 1.5 }; // seconds

  // ----- the witch: a dark, moonlit figure with joints, posed like the cats -----
  // Drawn facing right; (0, 0) is where she sits. Each pose is a set of joint positions.
  const POSE = {
    // leaning low over the broom, feet tucked back
    fly: { hip: [0, -4], chest: [7, -17], head: [13, -27], near: [21, -3], far: [17, -4], kneeN: [11, 0], footN: [0, 7], kneeF: [8, -2], footF: [-5, 4], broom: [0, 0, 0] },
    // coiled, about to push off
    crouch: { hip: [-1, -3], chest: [8, -12], head: [16, -19], near: [20, -3], far: [16, -4], kneeN: [11, -7], footN: [7, 10], kneeF: [7, -6], footF: [0, 11], broom: [0, 0, 0.12] },
    // leaning back, boots forward, broom nose up
    brake: { hip: [0, -4], chest: [-5, -19], head: [-4, -31], near: [14, -10], far: [10, -9], kneeN: [12, -7], footN: [23, -2], kneeF: [9, -3], footF: [19, 5], broom: [0, 0, -0.32] },
    // perched, broom leaning beside her
    sit: { hip: [0, -4], chest: [0, -19], head: [2, -31], near: [15, -11], far: [-10, -2], kneeN: [11, -2], footN: [11, 13], kneeF: [7, 0], footF: [4, 14], broom: [22, -6, -1.28] },
  };
  function blend(a, b, p) {
    const out = {};
    for (const key in a) out[key] = a[key].map((v, i) => mix(v, b[key][i], p));
    return out;
  }

  // speed: 0 to 1, how far hair, cape, hat and lantern stream back
  function drawWitch(c, t, P, speed) {
    const dark = isDark(),
      ink = dark ? "#0b0910" : "#2a2142",
      deep = dark ? "#171226" : "#3a2f58",
      rim = dark ? "#9d86e0" : "#8b74cc",
      gold = "#ffc94a",
      glowEye = "#ffe9a8",
      v = (still, fast) => still + (fast - still) * speed,
      flap = (rate, phase) => Math.sin(t * v(rate * 0.3, rate) + phase);
    c.lineCap = c.lineJoin = "round";
    const path = (draw) => {
      c.beginPath();
      draw();
    };
    // filled shape with a thin moonlit edge
    const body = (color, draw, edge = 0.55) => {
      c.fillStyle = color;
      path(draw);
      c.closePath();
      c.fill();
      if (edge) {
        c.strokeStyle = rim;
        c.lineWidth = edge;
        c.stroke();
      }
    };
    const stroke = (color, width, draw) => {
      c.strokeStyle = color;
      c.lineWidth = width;
      path(draw);
      c.stroke();
    };
    const disc = (color, x, y, rx, ry = rx, a = 0) => {
      c.fillStyle = color;
      path(() => c.ellipse(x, y, rx, ry, a, 0, Math.PI * 2));
      c.fill();
    };
    const [hx, hy] = P.hip,
      [cx, cy] = P.chest,
      [x, y] = P.head,
      neck = [mix(cx, x, 0.35), mix(cy, y, 0.35)];

    const broom = () => {
      const [bx, by, angle] = P.broom;
      c.save();
      c.translate(bx, by);
      c.rotate(angle);
      stroke("#6e4a2c", 2.8, () => {
        c.moveTo(-26, 0.5);
        c.bezierCurveTo(-8, -2, 12, 1.8, 33, -1.5);
      });
      stroke("#c4955c", 0.7, () => {
        c.moveTo(-24, -0.6);
        c.bezierCurveTo(-8, -3, 12, 0.7, 31, -2.5);
      });
      stroke("#6e4a2c", 1.2, () => {
        c.moveTo(21, -0.4);
        c.lineTo(24, -4.5); // a twig stub
      });
      for (let k = -9; k <= 9; k++) {
        const flick = Math.sin(t * 17 + k * 1.9) * 1.8 * speed,
          len = 47 + ((k * 7) % 5);
        stroke(["#e8bd5e", "#c9942f", "#a8741f"][Math.abs(k) % 3], 0.85, () => {
          c.moveTo(-27, k * 0.18);
          c.quadraticCurveTo(-36, k * 1.05, -len, k * 1.4 + flick);
        });
      }
      [-28.5, -31.5].forEach((u) =>
        stroke("#8d3f63", 1.7, () => {
          c.moveTo(u, -3.4);
          c.lineTo(u - 0.8, 3.4);
        }),
      );
      c.restore();
    };

    // cape: three ragged tails that ripple one after another
    for (let k = 2; k >= 0; k--) {
      const tx = v(-14 - k * 3, -34 - k * 5),
        ty = v(2 - k * 3, -19 + k * 8) + flap(9, k * 1.7) * v(1, 4.5),
        mx = (cx + tx) / 2,
        my = (cy + ty) / 2 + flap(9, k * 1.7 + 1.5) * v(0.8, 4);
      body(k === 0 ? ink : deep, () => {
        c.moveTo(neck[0], neck[1] + 2);
        c.quadraticCurveTo(mx, my - 9, tx, ty - 4);
        c.lineTo(tx + 6, ty - 1);
        c.lineTo(tx + 1, ty + 2);
        c.lineTo(tx + 9, ty + 3);
        c.quadraticCurveTo(mx + 3, my + 5, hx - 1, hy);
      });
    }
    if (P.broom[2] < -0.7) broom(); // seated: it stands behind her

    // legs: stocking with faint stripes, pointed boot with laces
    const leg = (knee, foot, front) => {
      const line2 = () => {
        c.moveTo(hx + (front ? 2 : -1), hy);
        c.lineTo(...knee);
        c.lineTo(...foot);
      };
      stroke(rim, 4.4, line2);
      stroke(front ? ink : deep, 3.5, line2);
      c.setLineDash([1.2, 3]);
      stroke("#8d3f63", 3.5, line2);
      c.setLineDash([]);
      const a = Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - Math.PI / 2;
      c.save();
      c.translate(...foot);
      c.rotate(Math.max(-0.9, Math.min(0.9, a)));
      body(ink, () => {
        c.moveTo(-3, -4);
        c.lineTo(2.5, -3.5);
        c.quadraticCurveTo(4, 0, 9, 0);
        c.quadraticCurveTo(13, -0.5, 12.5, -4.5);
        c.quadraticCurveTo(15.5, 2.5, 7, 3.5);
        c.lineTo(-1, 3);
        c.lineTo(-1.5, 5);
        c.lineTo(-3.5, 4.5);
      });
      for (let k = 0; k < 3; k++)
        stroke(rim, 0.45, () => {
          c.moveTo(-0.5, -3 + k * 1.8);
          c.lineTo(2.8, -2 + k * 1.8);
        });
      c.fillStyle = gold;
      c.fillRect(2.4, 0.2, 2.2, 2);
      c.restore();
    };
    const arm = (hand, front) => {
      const sx = cx + (front ? 1 : -2),
        sy = cy - 1,
        ex = (sx + hand[0]) / 2 - 2,
        ey = (sy + hand[1]) / 2 + 4,
        a = Math.atan2(hand[1] - ey, hand[0] - ex);
      stroke(rim, 4.2, () => {
        c.moveTo(sx, sy);
        c.lineTo(ex, ey);
      });
      stroke(front ? ink : deep, 3.3, () => {
        c.moveTo(sx, sy);
        c.lineTo(ex, ey);
      });
      c.save();
      c.translate(ex, ey);
      c.rotate(a);
      const len = Math.hypot(hand[0] - ex, hand[1] - ey);
      body(front ? ink : deep, () => {
        c.moveTo(-1, -2);
        c.lineTo(len - 2, -2.6);
        c.lineTo(len - 3.5, 1);
        c.lineTo(len - 4, 6 + flap(8, front ? 0 : 2) * speed); // hanging sleeve
        c.quadraticCurveTo(len * 0.4, 3, -1, 2);
      });
      c.translate(len - 1, 0);
      disc("#7fae73", 0, 0, 1.8);
      for (let k = -1; k <= 1; k++)
        stroke("#7fae73", 0.8, () => {
          c.moveTo(0.5, k * 0.9);
          c.quadraticCurveTo(3.5, k * 1.6, 3.8, k * 1.6 + 1.8);
        });
      c.restore();
    };

    arm(P.far, false);
    leg(P.kneeF, P.footF, false);

    // hair behind the head: long separate locks
    for (let k = 0; k < 9; k++) {
      const endX = x + v(-9 - (k % 3) * 2.5, -27 - (k % 4) * 4),
        endY = y + v(10 + k * 1.3, -7 + k * 2) + flap(11, k * 0.9) * v(0.8, 3);
      stroke(k % 3 === 0 ? rim : k % 2 ? deep : ink, k % 3 === 0 ? 0.7 : 2.1, () => {
        c.moveTo(x - 1, y - 3 + k * 0.7);
        c.bezierCurveTo(x - 9, y - 6 + k * 1.8, mix(x, endX, 0.6), endY - 6 - flap(11, k) * 2 * speed, endX, endY);
      });
    }

    // dress: fitted bodice, ragged skirt
    const sway = flap(7, 0.5) * v(0.6, 1.8);
    body(ink, () => {
      c.moveTo(cx - 5, cy - 3);
      c.quadraticCurveTo(cx - 6, (cy + hy) / 2, hx - 10 - speed * 3, hy + 3 + sway);
      c.lineTo(hx - 6, hy + 1);
      c.lineTo(hx - 4, hy + 6 - sway);
      c.lineTo(hx, hy + 2);
      c.lineTo(hx + 4, hy + 5 + sway);
      c.lineTo(hx + 7, hy + 1);
      c.lineTo(hx + 11, hy + 3);
      c.quadraticCurveTo(cx + 5, (cy + hy) / 2 + 1, cx + 4, cy - 2);
    });
    const waist = [mix(cx, hx, 0.55), mix(cy, hy, 0.55)];
    stroke("#8d3f63", 2, () => {
      c.moveTo(waist[0] - 5, waist[1] + 0.5);
      c.quadraticCurveTo(waist[0], waist[1] + 2.5, waist[0] + 5, waist[1]);
    });
    stroke(gold, 0.8, () => c.rect(waist[0] - 0.5, waist[1] - 0.2, 3, 3));
    stroke(rim, 0.5, () => {
      c.moveTo(cx + 1, cy);
      c.quadraticCurveTo(waist[0] + 1, waist[1] - 3, waist[0] + 1, waist[1]);
      c.moveTo(waist[0] - 2, waist[1] + 3);
      c.lineTo(hx - 4, hy + 2);
      c.moveTo(waist[0] + 2, waist[1] + 3);
      c.lineTo(hx + 4, hy + 2);
    });
    // high pointed collar
    body(deep, () => {
      c.moveTo(neck[0] - 7, neck[1] - 3);
      c.lineTo(neck[0] - 1, neck[1] + 4);
      c.lineTo(neck[0] + 4, neck[1] + 1);
      c.lineTo(neck[0] + 1, neck[1] + 6);
      c.lineTo(neck[0] - 5, neck[1] + 4);
    });
    disc(gold, neck[0] + 0.5, neck[1] + 4, 1.3);

    leg(P.kneeN, P.footN, true);
    if (P.broom[2] >= -0.7) broom(); // riding: it passes in front of the far side

    // head in profile: hooked nose, wart, pointed chin
    body(
      ink,
      () => {
        c.moveTo(x - 5, y);
        c.quadraticCurveTo(x - 4, y + 7, x + 2, y + 6);
        c.quadraticCurveTo(x + 5, y + 7, x + 8.5, y + 8.5); // chin
        c.quadraticCurveTo(x + 6.5, y + 5.5, x + 6, y + 4);
        c.lineTo(x + 7, y + 3);
        c.lineTo(x + 5.5, y + 2);
        c.quadraticCurveTo(x + 8, y + 1, x + 13.5, y + 3.5); // nose
        c.quadraticCurveTo(x + 11, y - 2, x + 6, y - 3);
        c.quadraticCurveTo(x + 5, y - 7, x - 2, y - 5);
      },
      0.8,
    );
    disc(rim, x + 10, y - 0.6, 0.65);
    // glowing eye
    if (t % 3.9 > 0.13) {
      const halo = c.createRadialGradient(x + 3.6, y - 0.5, 0.5, x + 3.6, y - 0.5, 5);
      halo.addColorStop(0, "#ffe9a899");
      halo.addColorStop(1, "#ffe9a800");
      disc(halo, x + 3.6, y - 0.5, 5);
      disc(glowEye, x + 3.6, y - 0.5, 1.9, 1.2, -0.2);
      disc(ink, x + 4.3, y - 0.5, 0.5, 0.9);
    } else
      stroke(glowEye, 0.6, () => {
        c.moveTo(x + 2, y - 0.5);
        c.lineTo(x + 5.5, y - 0.8);
      });
    stroke(rim, 0.6, () => {
      c.moveTo(x + 3, y + 4.4);
      c.quadraticCurveTo(x + 4.5, y + 5, x + 6, y + 3.9); // grin
    });
    stroke(ink, 1.8, () => {
      c.moveTo(x, y - 4);
      c.quadraticCurveTo(x - 4, y + 2, x - 2 + v(0, -5), y + 10 - speed * 5); // front lock
    });
    stroke(gold, 0.7, () => c.arc(x - 1.5, y + 5, 1.5, 0, Math.PI * 2));

    // hat: wide wavy brim, crooked tip that bounces
    c.save();
    c.translate(x, y - 4.5);
    c.rotate(v(-0.08, -0.3) + flap(11, 2) * 0.025);
    body(ink, () => {
      c.moveTo(-16, 1);
      c.quadraticCurveTo(-6, -3.5, 4, -2.5);
      c.quadraticCurveTo(13, -1.5, 17, 1.5);
      c.quadraticCurveTo(6, 4.5, -3, 3);
      c.quadraticCurveTo(-11, 4.5, -16, 1);
    });
    const droop = flap(6, 0) * v(0.5, 2);
    body(ink, () => {
      c.moveTo(-8.5, -1.5);
      c.quadraticCurveTo(-6, -11, -3.5, -19);
      c.quadraticCurveTo(-7, -25 + droop, -17, -20 + droop * 1.8);
      c.quadraticCurveTo(-7, -31 + droop, 2, -21);
      c.quadraticCurveTo(4, -17, 3, -14);
      c.quadraticCurveTo(6, -9, 8.5, -1.5);
    });
    body(
      "#8d3f63",
      () => {
        c.moveTo(-8.2, -2.5);
        c.lineTo(-7.1, -6.5);
        c.quadraticCurveTo(0, -5, 7, -6.5);
        c.lineTo(8.2, -2.5);
        c.quadraticCurveTo(0, -0.8, -8.2, -2.5);
      },
      0,
    );
    stroke(gold, 1, () => c.rect(0.5, -6.6, 4, 4.4));
    stroke(rim, 0.5, () => {
      c.moveTo(-3.5, -18);
      c.quadraticCurveTo(-1, -16.5, 2, -18);
      c.moveTo(-5, -12);
      c.lineTo(-2, -13.5);
    });
    c.fillStyle = gold;
    path(() => {
      for (let k = 0; k < 10; k++) {
        const a = (k * Math.PI) / 5,
          r = k % 2 ? 0.8 : 2;
        c.lineTo(-1.5 + Math.sin(a) * r, -11 - Math.cos(a) * r);
      }
    });
    c.fill();
    c.restore();

    arm(P.near, true);

    // a little lantern swinging from her belt
    c.save();
    c.translate(waist[0] - 4, waist[1] + 2);
    c.rotate(v(0, 0.9) + Math.sin(t * 3.3) * v(0.15, 0.3));
    stroke(rim, 0.5, () => {
      c.moveTo(0, 0);
      c.lineTo(0, 7);
    });
    const lamp = c.createRadialGradient(0, 10, 1, 0, 10, 9);
    lamp.addColorStop(0, "#ffd366aa");
    lamp.addColorStop(1, "#ffd36600");
    disc(lamp, 0, 10, 9);
    body(gold, () => c.rect(-2, 7.5, 4, 5), 0);
    stroke(ink, 0.8, () => {
      c.moveTo(-2.6, 7.5);
      c.lineTo(2.6, 7.5);
      c.moveTo(0, 7.5);
      c.lineTo(0, 12.5);
      c.moveTo(-2.4, 12.8);
      c.lineTo(2.4, 12.8);
    });
    c.restore();
  }

  // Mid-turn she swings round to face us. q: 1 heading right, 0 straight at us, -1 heading left.
  function drawWitchFront(c, t, q) {
    const dark = isDark(),
      ink = dark ? "#0b0910" : "#2a2142",
      deep = dark ? "#171226" : "#3a2f58",
      rim = dark ? "#9d86e0" : "#8b74cc",
      gold = "#ffc94a",
      band = "#8d3f63",
      wave = Math.sin(t * 9) * 1.5,
      n = q * 5, // how far her face is still turned
      k3 = Math.abs(q), // 0 head on, 1 nearly side on
      trail = ([px, py]) => [px * (1 - 0.45 * k3) - q * 17 * Math.max(0, (py + 21) / 23), py - k3 * 4 * Math.max(0, (py + 15) / 17)];
    c.lineCap = c.lineJoin = "round";
    const shape = (color, pts, edge = 0.55) => {
      c.beginPath();
      c.moveTo(...pts[0]);
      for (let i = 1; i < pts.length; i++) c.lineTo(...pts[i]);
      c.closePath();
      c.fillStyle = color;
      c.fill();
      if (edge) {
        c.strokeStyle = rim;
        c.lineWidth = edge;
        c.stroke();
      }
    };
    const stroke = (color, width, pts) => {
      c.beginPath();
      c.moveTo(...pts[0]);
      if (pts.length === 3) c.quadraticCurveTo(...pts[1], ...pts[2]);
      else for (let i = 1; i < pts.length; i++) c.lineTo(...pts[i]);
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke();
    };
    const disc = (color, x, y, rx, ry = rx) => {
      c.beginPath();
      c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      c.fillStyle = color;
      c.fill();
    };
    // the broom, seen almost end on: the bristles trail behind her, the handle points ahead
    const bristles = () => {
      for (let k = -9; k <= 9; k++)
        stroke(["#e8bd5e", "#c9942f", "#a8741f"][Math.abs(k) % 3], 0.85, [
          [-q * 22, 0],
          [-q * 33 + k * 0.9, k * 0.7],
          [-q * 42 + k * 1.5, 5 + (Math.abs(k) % 3) * 2],
        ]);
      stroke(band, 2.4, [[-q * 24, -3], [-q * 24, 3]]);
    };
    bristles();
    stroke("#6e4a2c", 2.8, [[-q * 24, 0], [q * 30, 1]]);
    // cape and hair, swung out to the trailing side
    shape(deep, [[-4, -19], [-14, -3 + wave], [-9, -5], [-7, 2 - wave], [0, -3], [7, 2 + wave], [9, -5], [14, -3 - wave], [4, -19]].map(trail));
    for (let k = -4; k <= 4; k++)
      if (k) stroke(k % 2 ? deep : ink, 2, [[k, -29], [k * 3.2 - n * 1.8, -26], [k * 2.8 * (1 - 0.4 * k3) - q * 17, -14 - k3 * 9 + wave * (k % 2)]]);
    // legs either side of the handle
    for (const d of [-1, 1]) {
      const leg = [[d * 3, -4], [d * 8 + q * 4, 1], [d * 7 + q, 9]];
      stroke(rim, 4.4, [leg[0], leg[1]]);
      stroke(rim, 4.4, [leg[1], leg[2]]);
      stroke(ink, 3.5, leg);
      c.setLineDash([1.2, 3]);
      stroke(band, 3.5, leg);
      c.setLineDash([]);
      const bx = d * 7 + q;
      shape(ink, [[bx - 2.5, 7], [bx + 2.5, 7], [bx + 3 + q * 6, 12], [bx + q * 8, 14], [bx - 3 + q * 2, 12]]);
      c.fillStyle = gold;
      c.fillRect(bx - 1 + q * 2, 9, 2.2, 2);
    }
    // dress, belt and collar
    shape(ink, [[-5, -19], [5, -19], [4, -10], [10, 0], [6, -1], [3, 3], [0, -1], [-3, 3], [-6, -1], [-10, 0], [-4, -10]]);
    stroke(band, 2, [[-4, -10], [q, -8.5], [4, -10]]);
    c.strokeStyle = gold;
    c.lineWidth = 0.8;
    c.strokeRect(q * 2 - 1.5, -10.5, 3, 3);
    shape(deep, [[-8, -23], [-1 + q, -17], [0, -16], [1 + q, -17], [8, -23], [4, -15], [-4, -15]]);
    disc(gold, q, -16, 1.3);
    // arms down to the handle
    for (const d of [-1, 1]) {
      const arm = [[d * 4, -18], [d * 10, -10], [d * 2.5 + q * 10, -1]];
      stroke(rim, 4.2, [arm[0], arm[1], arm[2]]);
      stroke(ink, 3.3, [arm[0], arm[1], arm[2]]);
      disc("#7fae73", d * 2.5 + q * 10, -0.5, 1.9);
    }
    disc("#6e4a2c", q * 30, 1, 2.2); // tip of the handle, nearest to us
    disc("#c4955c", q * 30, 1, 0.9);
    // head: two glowing eyes, long nose still pointing the way she is going
    const x = q * 3,
      y = -27;
    shape(ink, [[x - 5.5, y - 4], [x - 5, y + 3], [x + n * 0.4, y + 9], [x + 5, y + 3], [x + 5.5, y - 4]], 0.8);
    for (const d of [-1, 1]) {
      const ex = x + n * 0.6 + d * 2.7 * (1 - 0.25 * k3),
        open = d * q > 0 ? 1 - 0.7 * k3 : 1; // the far eye narrows as she turns
      c.save();
      c.translate(ex, 0);
      c.scale(open, 1);
      c.translate(-ex, 0);
      if (t % 3.9 > 0.13) {
        disc("#ffe9a844", ex, y - 0.5, 3);
        disc("#ffe9a8", ex, y - 0.5, 1.6, 1.1);
        disc(ink, ex + q * 0.6, y - 0.5, 0.5, 0.9);
      } else stroke("#ffe9a8", 0.6, [[ex - 1.5, y - 0.5], [ex + 1.5, y - 0.5]]);
      c.restore();
    }
    shape(ink, [[x + n * 0.4 - 1.2, y], [x + n * (1.5 + k3), y + 4], [x + n * 0.4 + 1.2, y + 1.5]], 0.7);
    stroke(rim, 0.6, [[x + n * 0.4 - 2.5, y + 4.5], [x + n * 0.4, y + 6.5], [x + n * 0.4 + 2.5, y + 4.5]]);
    // hat
    const h = y - 4.5;
    disc(rim, x, h, 16.8, 3.8);
    disc(ink, x, h, 16.2, 3.2);
    shape(ink, [[x - 8, h - 1], [x - 4, h - 18], [x - q * 7, h - 24], [x - q * 17, h - 19], [x - q * 6, h - 29], [x + 3, h - 20], [x + 8, h - 1]]);
    shape(band, [[x - 8, h - 2], [x - 7, h - 6], [x + 7, h - 6], [x + 8, h - 2]], 0);
    c.strokeStyle = gold;
    c.lineWidth = 1;
    c.strokeRect(x + n * 0.5 - 2, h - 6.4, 4, 4.4);
    // lantern
    disc("#ffd36655", -9 - q * 2, 1, 7);
    c.fillStyle = gold;
    c.fillRect(-11 - q * 2, -1.5, 4, 5);
  }

  // smooth curve through a list of points (Catmull-Rom), u from 0 to 1
  function spline(pts, u) {
    const n = pts.length - 1,
      i = Math.min(n - 1, Math.floor(u * n)),
      f = u * n - i,
      p = (k) => pts[Math.max(0, Math.min(n, k))],
      axis = (key) => {
        const a = p(i - 1)[key],
          b = p(i)[key],
          d = p(i + 1)[key],
          e = p(i + 2)[key];
        return 0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f * f * f);
      };
    return { x: axis("x"), y: axis("y") };
  }
  const LOOP = [0.18, 0.32], // part of the way where she does a loop-the-loop
    clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  // The loop gets the same time on every flight, however fast she is going around it.
  const LOOP_TIME = 1.6, // seconds
    OUT = (q) => 0.35 * q + 0.65 * smooth(q), // quick take-off, gentle arrival
    BACK = (q) => 1 - smooth(q);
  // a flight of "plain" seconds along "way", with the loop slowed or stretched to LOOP_TIME
  function flight(way, plain) {
    const when = (u) => {
        let lo = 0,
          hi = 1;
        for (let i = 0; i < 30; i++) {
          const mid = (lo + hi) / 2;
          if (way(mid) < u === way(1) > way(0)) lo = mid;
          else hi = mid;
        }
        return lo;
      },
      [a, b] = [when(LOOP[0]), when(LOOP[1])].sort((x, y) => x - y),
      start = a * plain;
    return {
      time: plain * (1 - (b - a)) + LOOP_TIME,
      // seconds into the flight -> how far through it, 0 to 1
      at: (p) => (p < start ? p / plain : p < start + LOOP_TIME ? a + ((b - a) * (p - start)) / LOOP_TIME : b + (p - start - LOOP_TIME) / plain),
    };
  }
  const outward = flight(OUT, TRIP.out),
    homeward = flight(BACK, TRIP.back);
  TRIP.out = outward.time;
  TRIP.back = homeward.time;
  const TRIP_ALL = Object.values(TRIP).reduce((a, b) => a + b, 0);
  let seat = null, // the letter she is sitting on
    dust = [], // sparkles left behind in the air
    turn = 0, // 0 faces right, 1 faces left, in between while swinging round
    facing = 1, // the way she is heading: 1 right, -1 left
    tilt = 0,
    prevTime = 0;

  function witch(ms) {
    requestAnimationFrame(witch); // every screen frame, not the background's 30 per second
    const t = ms / 1000,
      dt = Math.min(0.05, t - prevTime);
    prevTime = t;
    const show = atHub && !calm.matches;
    air.hidden = !show;
    const letters = show ? document.querySelectorAll("#title .logo i") : [];
    let perch = null;
    if (letters.length) {
      const w = innerWidth,
        h = innerHeight,
        dpr = window.devicePixelRatio || 1;
      if (air.width !== Math.round(w * dpr) || air.height !== Math.round(h * dpr)) {
        air.width = Math.round(w * dpr);
        air.height = Math.round(h * dpr);
      }
      const trip = Math.floor((t + 1) / TRIP_ALL),
        letter = letters[Math.floor(spread(trip, 51) * letters.length)],
        r = letter.getBoundingClientRect(),
        k = h / 450, // scene units to screen pixels
        W = w / k,
        door = { x: w * HOUSE_X + 9 * HOUSE_SIZE * k, y: (ground(W * HOUSE_X, W, 398, 11, 3.4) - 8 * HOUSE_SIZE) * k },
        sitAt = { x: r.left + r.width / 2, y: r.top + r.height * 0.2 },
        // as large as the screen allows, without her hat leaving the top when seated
        big = Math.max(0.8, Math.min(3.6, Math.min(w / 900, h / 620) * 2.5, (sitAt.y - 4) / 62)),
        side = trip % 2 ? 1 : -1,
        radius = Math.min(w, h) * 0.1;

      // where she is on the way from the door (u = 0) to the letter (u = 1); s picks the side she swings out to
      const route = (u, s) => {
        const base = (v) => spline(
          [
            door,
            { x: door.x + s * w * 0.07, y: door.y - h * 0.13 },
            { x: door.x + s * w * 0.3, y: door.y - h * 0.13 },
            { x: door.x + s * w * 0.4, y: h * 0.46 },
            { x: sitAt.x + s * w * 0.22, y: sitAt.y + h * 0.17 },
            { x: sitAt.x + s * w * 0.07, y: sitAt.y - 14 * big },
            sitAt,
          ],
          v,
        );
        // she barely drifts on while looping, so the loop comes out round
        const span = LOOP[1] - LOOP[0],
          drift = 0.2,
          fast = (1 - span * drift) / (1 - span),
          inside = clamp(u - LOOP[0], 0, span),
          at = base((u - inside) * fast + inside * drift),
          from = LOOP[0] * fast,
          p0 = base(from - 0.01),
          p1 = base(from + 0.01),
          dx = p1.x < p0.x ? -1 : 1, // an upright loop, towards the side she is already heading
          a = (inside / span) * Math.PI * 2,
          along = Math.sin(a) * radius,
          side = (1 - Math.cos(a)) * radius;
        return { x: at.x + dx * along, y: at.y - side, dx };
      };

      let p = (t + 1) % TRIP_ALL,
        u = null, // place on the route
        going = 1,
        s = side,
        pose = POSE.fly,
        landed = 0;
      if ((p -= TRIP.home) >= 0) {
        if (p < TRIP.out) {
          const q = outward.at(p);
          u = OUT(q);
          // push off, ride, then lean back to brake
          pose = q < 0.2 ? blend(POSE.crouch, POSE.fly, smooth(q / 0.2)) : blend(POSE.fly, POSE.brake, smooth(clamp((q - 0.72) / 0.2, 0, 1)));
        } else if ((p -= TRIP.out) < TRIP.sit) {
          u = 1;
          landed = p;
          const leave = TRIP.sit - p; // seconds until she goes
          if (p < 0.8) pose = blend(POSE.brake, POSE.sit, smooth(p / 0.8));
          else if (leave < 0.9) pose = blend(POSE.crouch, POSE.sit, smooth(clamp((leave - 0.3) / 0.6, 0, 1)));
          else {
            // swinging her legs, and a wave half way through
            const kick = Math.sin(t * 3) * 4 * clamp(p - 0.8, 0, 1),
              wave = smooth(clamp(Math.min(p - 3.5, 6 - p) / 0.4, 0, 1));
            pose = blend(POSE.sit, POSE.sit, 0);
            pose.footN[0] += kick;
            pose.footF[0] -= kick;
            pose.head[1] += Math.sin(t * 1.5) * 0.6;
            pose.near[0] = mix(pose.near[0], 17 + Math.sin(t * 9) * 4, wave);
            pose.near[1] = mix(pose.near[1], -30, wave);
          }
          perch = letter;
        } else if ((p -= TRIP.sit) < TRIP.back) {
          going = -1;
          const q = homeward.at(p);
          u = BACK(q);
          pose = q < 0.2 ? blend(POSE.crouch, POSE.fly, smooth(q / 0.2)) : blend(POSE.fly, POSE.brake, smooth(clamp((q - 0.8) / 0.15, 0, 1)));
          s = -side; // home by the other side
        }
      }

      const c = air.getContext("2d");
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);
      if (u !== null) {
        const flying = u > 0 && u < 1,
          now = u === 1 ? sitAt : route(u, s),
          before = route(clamp(u - 0.006 * going, 0, 1), s),
          after = route(clamp(u + 0.006 * going, 0, 1), s),
          vx = after.x - before.x,
          vy = after.y - before.y,
          looping = u > LOOP[0] && u < LOOP[1],
          speed = flying ? clamp(Math.hypot(vx, vy) / (w * 0.012), 0.25, 1) : 0;
        // swings round through facing us; small sideways wobbles do not turn her back and forth
        if (u === 1) facing = -side; // she sits as she flew in, and leaves the same way
        else if (looping) facing = (now.dx < 0 ? -1 : 1) * going;
        else if (Math.abs(vx) > w * 0.0015) facing = Math.sign(vx);
        const goal = facing < 0 ? 1 : 0;
        turn += clamp(goal - turn, -dt / 0.7, dt / 0.7); // always a swing, never a snap
        const across = Math.cos(smooth(turn) * Math.PI), // 1 side on facing right, 0 facing us, -1 left
          SWING = 0.82; // closer to head on than this, she is drawn from the front
        // nose follows the flight, and lifts to brake before landing; through the loop it follows
        // the path all the way round, easing in and out of it
        const flare = clamp((u - 0.88) / 0.12, 0, 1),
          wrap = (v) => Math.atan2(Math.sin(v), Math.cos(v)),
          level = flying ? clamp(Math.atan2(vy, Math.abs(vx)), -0.75, 0.75) * (1 - flare) - 0.4 * Math.sin(flare * Math.PI) : 0,
          round = (u - LOOP[0]) / (LOOP[1] - LOOP[0]),
          follow = looping ? smooth(clamp(Math.min(round, 1 - round) / 0.2, 0, 1)) : 0,
          want = level + wrap(Math.atan2(vy, vx * facing) - level) * follow;
        // kept within half a turn: a leftover full turn from the loop would spin her during the next swing round
        tilt = wrap(tilt + wrap(want - tilt) * Math.min(1, dt * (looping ? 20 : 9)));
        const size = mix(big * 0.3, big, smooth(u)), // small near the house: she is far away there
          bob = flying ? Math.sin(t * 6) * 2.2 * size : 0,
          // a little squash as she touches down
          squash = u === 1 ? Math.exp(-landed * 6) * Math.sin(landed * 17) * 0.14 : 0,
          fade = clamp(u / 0.05, 0, 1);

        if (flying && Math.random() < dt * 45)
          dust.push({
            x: now.x - (vx >= 0 ? 1 : -1) * 38 * size,
            y: now.y + bob + (Math.random() - 0.5) * 8 * size,
            vx: (Math.random() - 0.5) * 20,
            vy: 10 + Math.random() * 25,
            s: (2 + Math.random() * 2.5) * size,
            life: 1,
          });
        c.save();
        c.globalAlpha = fade;
        c.translate(now.x, Math.max(52 * size, now.y + bob)); // never off the top
        const front = Math.abs(across) < SWING;
        c.scale(front ? size : across * size, size);
        // spin and tilt around her middle
        c.translate(0, -16);
        c.rotate(front ? (tilt * across) / SWING : tilt);
        c.translate(0, 16);
        c.scale(1 + squash, 1 - squash);
        if (front) drawWitchFront(c, t, across / SWING);
        else drawWitch(c, t, pose, speed);
        c.restore();
      }
      // sparkles drift down and fade where she has been
      dust = dust.filter((d) => (d.life -= dt * 1.1) > 0);
      c.strokeStyle = "#ffc94a";
      c.lineWidth = 1.3;
      for (const d of dust) {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        const z = d.s * d.life;
        c.globalAlpha = d.life;
        line(c, [d.x - z, d.y], [d.x + z, d.y]);
        line(c, [d.x, d.y - z], [d.x, d.y + z]);
      }
      c.globalAlpha = 1;
      // she and her sparkles pass behind the mode boxes: cut those shapes out of her layer
      c.globalCompositeOperation = "destination-out";
      c.fillStyle = "#000";
      for (const box of document.querySelectorAll(".boxes > *")) {
        const b = box.getBoundingClientRect();
        c.beginPath();
        c.roundRect(b.left, b.top, b.width, b.height, parseFloat(getComputedStyle(box).borderTopLeftRadius) || 0);
        c.fill();
      }
      c.globalCompositeOperation = "source-over";
    } else dust = [];
    // the letter dips while she sits on it
    if (seat !== perch) {
      if (seat) seat.classList.remove("sat");
      if (perch) perch.classList.add("sat");
      seat = perch;
    }
  }
  requestAnimationFrame(witch);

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
    // an even step per answer in a row, full strength at 9
    const target = atHub || !heat ? 0 : Math.min(1, 0.1 + 0.1 * heat);
    fire += (target - fire) * Math.min(1, step * 4);
    clock += step * (1 + 9 * fire);
    // from 8 in a row: a smooth pulse, 1.5 per second (kept slow on purpose, fast flashing can harm)
    pulse = !atHub && heat >= 8 && !calm.matches ? 0.5 - 0.5 * Math.cos((ms / 1000) * Math.PI * 3) : 0;
    const t = calm.matches ? 3 : clock;
    for (const cv of canvases) paint(cv, cv.dataset.art, 200, t);
    // atHub comes from menu.js, kind (the game being played) from match.js
    paint(bg, atHub ? "hub" : kind, 450, t);
  }
  requestAnimationFrame(frame);
})();
