/* The project pages: the figures between the text, and the contents that light up as the page is read.
   A figure is an <svg class="fig" data-fig="name">. It moves while the .live around it is pointed at (on a touch screen: while it is
   near the middle), or always when there is no .live around it. */
(function () {
  'use strict';
  const { WHITE, CREAM, GOLD, RED, TAN, mix, ease, add, shift, turn, run, person, closed, blend, draw, tremble } = window.Figures;
  const { sin, cos, PI, max, abs, min, hypot } = Math;
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const $ = (s, el = document) => el.querySelector(s);
  const still = matchMedia('(prefers-reduced-motion: reduce)'), touch = matchMedia('(hover: none)');

  /* ---------- parts ---------- */
  // see person() in figures.js; the head is always cream. `thin` makes the lines lighter, for the ones shown large
  const who = (colour, x, h, lean, left, right, f, g, thin = 1) => person(colour, x, h, lean, left, right, f, g).map((s, i) => i === 5 ? [CREAM, s[1] * thin, ...s.slice(2)] : [s[0], s[1] * thin, ...s.slice(2)]);
  const mirror = (list, w) => list.map(s => Object.assign(s.length === 5 ? [s[0], s[1], w - s[2], s[3], s[4]] : [s[0], s[1], s[2].map(p => [w - p[0], p[1]]), s[3]], s.fill ? { fill: s.fill } : {}));
  const oval = (c, w, x, y, rx, ry, from = 0, to = 2 * PI) => [c, w, Array.from({ length: 13 }, (_, i) => { const a = from + (to - from) * i / 12; return [x + cos(a) * rx, y + sin(a) * ry]; }), true];
  // a database: x is its middle, y its foot
  const store = (c, x, y, w, h, s = 3.2) => {
    const r = w / 2, e = w * 0.17, top = y - h + e, low = y - e, band = k => oval(c, s, x, mix(top, low, k), r, e, PI, 0);
    return [closed([c, s, [[x - r, top], ...band(1)[2], [x + r, top]]], '#2b2521'), band(0.33), band(0.67), closed(oval(c, s, x, top, r, e), '#2b2521')];
  };
  const dollar = (c, w, x, y, s) => [[c, w, [[x + s * 0.5, y - s * 0.62], [x, y - s * 0.95], [x - s * 0.55, y - s * 0.6], [x - s * 0.3, y - s * 0.12], [x + s * 0.35, y + s * 0.12], [x + s * 0.55, y + s * 0.6], [x, y + s * 0.95], [x - s * 0.55, y + s * 0.6]], true], [c, w, [[x, y - s * 1.3], [x, y + s * 1.3]]]];
  const star = (c, w, x, y, r, a) => [c, w, Array.from({ length: 11 }, (_, i) => { const q = a + i * PI / 5, k = i % 2 ? r * 0.42 : r; return [x + sin(q) * k, y - cos(q) * k]; })];
  const watch = (c, w, x, y, r, a) => [oval(c, w, x, y, r, r), [c, w, [[x, y - r], [x, y - r * 1.3]]], [c, w, [[x - r * 0.3, y - r * 1.36], [x + r * 0.3, y - r * 1.36]]], [c, w, [[x + r * 0.75, y - r * 0.85], [x + r * 0.95, y - r * 1.02]]],
    [RED, w, [[x, y], [x + sin(a) * r * 0.68, y - cos(a) * r * 0.68]]], [c, w, [[x, y], [x + sin(a / 12) * r * 0.42, y - cos(a / 12) * r * 0.42]]]];

  /* ---------- the one who hops over the circles ----------
     Does what each circle says, hops on to the next, and at the end hops back to the first. What is needed there waits, faintly, on every
     circle. In a scene, x = 0 is the top of the circle and y = 105 the ground; `stage` says where the circles are on the page. */
  const YELLOW = '#eeb064', DIM = 0.3, STAY = 3.4, HOP = 1.05, BACK = 0.62;
  const stage = { el: $('.hopper'), at: [], r: 80, down: false };
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const faint = (c, k) => { const a = hex('#1b1a17'), b = hex(c); return '#' + a.map((v, i) => Math.round(mix(v, b[i], k)).toString(16).padStart(2, '0')).join(''); };
  // turned round the middle of the circle, so that it stands on the edge
  const lean = (list, a) => list.map(s => { const t = turn([s], a, 0, 105 + stage.r)[0]; return s.fill ? closed(t, s.fill) : t; });
  const body = (h, l, left, right, a, b) => [...person(RED, 0, h, l, left, right, [a, b]).slice(0, 5), [YELLOW, 4.4, l * 1.5, 18 - h, 11]];
  const ACTS = [
    // pushes a database along
    t => { const s = sin(t * 5), a = 0.05 * sin(t * 2.5); return [lean(body(0, 13, [[20, 54], [36, 60]], [[18, 60], [36, 72]], [-13 - 7 * s, 105 - 4 * max(0, cos(t * 5))], [8 + 7 * s, 105 - 4 * max(0, -cos(t * 5))]), -0.33 + a), lean(store(GOLD, 0, 104, 38, 50), 0.2 + a)]; },
    // the clock in one hand, a bright idea in the other
    t => {
      const a = t * 2.4, y = 2.5 * sin(t * 2.6), g = 0.25 * sin(t * 6), X = 48, Y = -4 - y;
      return [body(0, 0, [[-18, 44], [-32, 26 + y]], [[20, 44], [45, 20 - y]], [-9, 105.5], [9, 105.5]),
        [oval(GOLD, 3.6, -47, 10 + y, 18, 18), [GOLD, 3.2, [[-47, 10 + y], [-47 + sin(a) * 12, 10 + y - cos(a) * 12]]], [GOLD, 3.2, [[-47, 10 + y], [-47 + sin(a / 12) * 8, 10 + y - cos(a / 12) * 8]]],
          [GOLD, 3.6, [[X - 5, Y + 14], [X - 6, Y + 9], [X - 11, Y + 2], [X - 9, Y - 7], [X, Y - 11], [X + 9, Y - 7], [X + 11, Y + 2], [X + 6, Y + 9], [X + 5, Y + 14]], true], [GOLD, 3.2, [[X - 5, Y + 17], [X + 5, Y + 17]]],
          ...[-1.1, -0.4, 0.4, 1.1].map(q => [GOLD, 3, [[X + sin(q) * 17, Y - cos(q) * 17], [X + sin(q) * (25 + 8 * g), Y - cos(q) * (25 + 8 * g)]]])]];
    },
    // runs, and stays on top
    t => {
      const f = t * 11, foot = p => [2 + 21 * sin(p), 103 - 17 * max(0, cos(p))], arm = p => [[10 - 13 * sin(p), 56], [20 - 24 * sin(p), 50 - 8 * abs(sin(p))]], b = (t * 5) % 1 * 8;
      return [body(3 * abs(cos(f)), 10, arm(f), arm(f + PI), foot(f), foot(f + PI)), [[CREAM, 3, [[-58 - b, 48], [-34 - b, 48]]], [CREAM, 2.6, [[-50 - b, 60], [-32 - b, 60]]], [CREAM, 2.6, [[-54 - b, 72], [-36 - b, 72]]]]];
    },
    // it pays off
    t => {
      const h = 11 * max(0, sin(t * 6)), w = 5 * sin(t * 12);
      return [body(h, 0, [[-18, 28 - h], [-25 + w, 4 - h]], [[18, 28 - h], [25 + w, 4 - h]], [-10 - h * 0.4, 105.5 - h], [9 + h * 0.4, 105.5 - h]),
        [[-46, 0], [2, 0.33], [46, 0.66]].flatMap(([x, o]) => { const q = (t * 0.45 + o) % 1; return dollar(GOLD, 3.4 * min(1, 5 * q, 5 * (1 - q)), x, (x === 2 ? -14 : 22) - 26 * q, 9); })];
    },
  ];
  const CROUCH = body(-13, 13, [[-6, 66], [-22, 74]], [[2, 68], [-12, 82]], [-9, 105], [8, 105]), SPRING = body(2, 5, [[14, 26], [24, 8]], [[20, 32], [32, 14]], [-15, 108], [-6, 109]), TUCK = body(4, 6, [[-16, 30], [-28, 18]], [[24, 32], [34, 18]], [-14, 88], [12, 84]);
  const step = [0, 1, 2, 3, 2, 1], CYCLE = 4 * STAY + 3 * HOP + 3 * BACK;
  function hopper(t) {
    if (!stage.at.length) return [];
    // which circle, and how far along the hop to the next one
    let q = t % CYCLE, i = 0, u = 0, stay = 0;
    for (; ; i = (i + 1) % 6) {
      stay = i < 4 ? STAY : 0;
      const hop = i < 3 ? HOP : BACK;
      if (q < stay) { stay = q; break; }
      q -= stay;
      if (q < hop) { u = q / hop; break; }
      q -= hop;
    }
    const a = step[i], b = step[(i + 1) % 6], A = stage.at[a], B = stage.at[b], acts = ACTS.map(f => f(t)), here = u ? -1 : a;
    let man, x = A[0], y = A[1];
    if (!u) man = acts[a][0];
    else {
      const from = i > 3 ? CROUCH : acts[a][0], to = i > 2 && b ? CROUCH : acts[b][0], keys = [[0, from], [0.17, CROUCH], [0.27, SPRING], [0.5, TUCK], [0.76, SPRING], [0.86, CROUCH], [1, to]];
      const n = keys.findIndex(k => u <= k[0]), [s, P] = keys[n - 1], [e, Q] = keys[n], v = min(1, max(0, (u - 0.2) / 0.6)), far = stage.down ? 0 : 58;
      man = blend(P, Q, ease((u - s) / (e - s)));
      x = mix(A[0], B[0], v), y = mix(A[1], B[1], v) - far * 4 * v * (1 - v);
      if (stage.down) {                                        // round the side of the circle, up or down
        const d = B[1] > A[1] ? v : 1 - v, top = min(A[1], B[1]);
        x += (stage.r + 42) * sin(PI * d), y = top + abs(B[1] - A[1]) * d * d - 50 * 4 * d * (1 - d) * (1 - d);
      }
    }
    if (stage.on !== here) { stage.on = here; stage.items.forEach((el, k) => el.classList.toggle('on', k === here)); }
    // brightens as they land, fades as they leave
    const lit = k => k === here ? min(1, stay * 4) : k === a && u && i < 4 ? max(0, 1 - u * 5) : 0;
    return [...acts.flatMap((f, k) => shift(f[1], ...stage.at[k]).map((s, m) => {
      const l = mix(DIM, 1, lit(k)), out = [faint(s[0], l), ...s.slice(1)];
      return f[1][m].fill ? closed(out, f[1][m].fill) : out;
    })), ...shift(man, x, y)];
  }
  // the size of a figure's units and where the circles are; again whenever the page changes width
  function setStage() {
    const box = stage.el.getBoundingClientRect(), rem = parseFloat(getComputedStyle(document.documentElement).fontSize), k = rem * (innerWidth < 700 ? 4.9 : 6) / 105;
    stage.items = $$('.chain li');
    const at = stage.items.map(el => el.getBoundingClientRect());
    stage.r = at[0].width / 2 / k;
    stage.at = at.map(r => [(r.left + r.width / 2 - box.left) / k, (r.top - box.top) / k - 105]);
    stage.down = at[1].top > at[0].bottom;
    stage.el.setAttribute('viewBox', `0 0 ${(box.width / k).toFixed(1)} ${(box.height / k).toFixed(1)}`);
  }
  if (stage.el) { setStage(); new ResizeObserver(() => { setStage(); cast.filter(c => c.el === stage.el).forEach(show); }).observe(stage.el); }

  /* ---------- the figures; the ground is y = 105 ---------- */
  const FIGS = {
    // sits on the lit tab
    sitter(t) {
      const n = 5 * sin(t * 0.9), a = 7 * sin(t * 2.6), b = 7 * sin(t * 2.6 + 2), W = 13;
      return [[WHITE, W, [[-6, -88], [-42, -50], [-46, -6]]], [WHITE, W, [[0, -8], [26, 3], [18 + a, 50], [36 + a, 54]]], [WHITE, W, [[-4, -94], [0, -8]]],
        [WHITE, W, [[4, -8], [52, 1], [48 + b, 46], [66 + b, 49]]], [WHITE, W, [[-6, -88], [34, -52], [42, -12]]], [WHITE, 10.4, 4 + n, -140, 28]];
    },
    // on the slabs: one goes over a database with a magnifying glass, one turns its gear with a wrench, the robot lifts a layer off and puts it back
    crew(t) {
      const small = (list, k, x, y) => list.map(s => { const w = s[1] * Math.sqrt(k), n = s.length === 5 ? [s[0], w, x + s[2] * k, y + s[3] * k, s[4] * k] : [s[0], w, s[2].map(p => [x + p[0] * k, y + p[1] * k]), s[3]]; return s.fill ? closed(n, s.fill) : n; });
      const y = 66 + 22 * sin(t * 1.5), x = 14 + 5 * cos(t * 1.5), glow = d => oval(GOLD, 4.6, 0, y + d - 6, 33, 11, PI, 0);
      const look = [...store(CREAM, 0, 105, 66, 86, 3.6), glow(-5), glow(5), ...who(RED, 94, 0, -7, [[66, 40 + (y - 40) * 0.6], [x + 26, y + 14]], [[108, 54], [98, 68]], [84, 106]), [GOLD, 5, [[x + 28, y + 15], [x + 13, y + 9]]], closed([GOLD, 4.4, x, y, 17], '#ecb87333')];
      const n = Math.floor(t * 0.6), q = t * 0.6 - n, step = PI / 4, k = ease(min(1, q / 0.6)), a = -0.5 + step * (q < 0.6 ? k : 1 - ease((q - 0.6) / 0.4)), g = (n + k) * step, G = [52, 62], at = (r, b, o = 0) => [G[0] + cos(b) * r + sin(b) * o, G[1] + sin(b) * r - cos(b) * o];
      const teeth = Array.from({ length: 8 }, (_, i) => [[18, -0.24], [26, -0.17], [26, 0.17], [18, 0.24]].map(([r, d]) => at(r, g + i * step + d))).flat(), hand = at(44, a);
      const fix = [...store(CREAM, 0, 105, 54, 78, 3.6), oval(GOLD, 4.2, 0, 105 - 9 - [0, 20, 40][n % 3], 27, 9, PI, 0), closed([GOLD, 4, [...teeth, teeth[0]]], '#4a3820'), [GOLD, 3.4, ...G, 6],
        [WHITE, 5.4, [at(15, a), hand]], [WHITE, 4.4, [at(-5, a, 10), at(6, a, 11), at(14, a, 5), at(14, a, -5), at(6, a, -11), at(-5, a, -10)], true], ...who(RED, 128, 0, -8, [[112, 60], hand], [[106, 66], at(37, a)], [118, 142])];
      const VIOLET = '#b49be6', DEEP = '#3d3158', b = 1.5 * sin(t * 4), lift = ease(0.5 + 0.5 * max(-1, min(1, 1.5 * sin(t * 1.6)))), d = 58 - 26 * lift, X = -86, p = (...l) => [VIOLET, 4, l.map(o => add(o, 0, b))], blink = t % 2.8 > 2.65 ? 0.6 : 3.4;
      const bot = [...store(CREAM, X, 105, 56, 44, 3.6), closed([GOLD, 3.8, [[X - 28, d], ...oval(GOLD, 3, X, d + 12, 28, 9.5, PI, 0)[2], [X + 28, d]]], '#4a3820'), closed(oval(GOLD, 3.8, X, d, 28, 9.5), '#4a3820'),
        closed(p([-24, 10], [24, 10], [25, 42], [-25, 42], [-24, 10]), DEEP), p([0, 10], [0, -1]), [VIOLET, 3.6, 0, -6 + b, 4], [CREAM, blink, -10, 25 + b, 2.6], [CREAM, blink, 10, 25 + b, 2.6], p([-7, 34], [7, 34]),
        closed(p([-20, 48], [20, 48], [16, 82], [-16, 82], [-20, 48]), DEEP), p([-20, 54], [-40, 62 - 8 * lift], [X + 29, d + 6 - b]), p([20, 54], [34, 66], [30, 78 + b]), [VIOLET, 4, [[-9, 82 + b], [-10, 104], [-17, 104]]], [VIOLET, 4, [[9, 82 + b], [10, 104], [17, 104]]]];
      return [...small(look, 0.7, 236, 40), ...small(mirror(fix, 156), 0.46, 106, 146), ...small(bot, 0.5, 416, 234)];
    },
    // plays: keeps kicking the ball
    player(t) {
      const q = (t * 0.9) % 1, k = sin(PI * min(1, q / 0.35)) * (q < 0.35 ? 1 : 0), b = q < 0.18 ? 0 : (q - 0.18) / 0.82, x = 92 + 22 * sin(PI * b), y = 95 - 46 * sin(PI * b), a = 9 * b;
      return [...who(RED, 46, 0, -4 - 3 * k, [[26, 50], [14, 42 - 6 * k]], [[62, 54], [74, 46 + 8 * k]], [[38, 105], [66 + 16 * k, 103 - 14 * k]]),
        closed([GOLD, 3.6, x, y, 10], '#4a3820'), [GOLD, 2.4, [[x + cos(a) * 9, y + sin(a) * 9], [x, y], [x + cos(a + 2.1) * 9, y + sin(a + 2.1) * 9]]], [GOLD, 2.4, [[x, y], [x + cos(a + 4.2) * 9, y + sin(a + 4.2) * 9]]]];
    },
    // helps others along: takes notes on a clipboard
    coach(t) {
      const w = 5 * sin(t * 7), k = (t * 0.35) % 1, y = 48 + 4 * Math.floor(k * 3);
      return [...who(CREAM, 40, 0, 2, [[20, 34], [15 + 5 * sin(t * 5), 12]], [[60, 48], [72 + w * 0.6, y]], [31, 50]),
        closed([GOLD, 3.4, [[60, 40], [88, 34], [94, 70], [66, 76], [60, 40]]], '#3a3029'), [GOLD, 3.4, [[70, 39], [79, 37]]],
        [CREAM, 2.4, [[67, 51], [82, 48]]], [CREAM, 2.4, [[69, 58], [84, 55]]], [CREAM, 2.4, [[70, 65], [80, 63]]], [RED, 3.4, [[72 + w * 0.6, y], [79 + w * 0.6, y - 10]]]];
    },
    // has news to tell
    herald(t) {
      const y = 3 * sin(t * 5), g = (t * 1.4) % 1, at = (u, v) => [70 + u, 26 + v + y * 0.5 - u * 0.16];
      return [...who(RED, 40, 0, 2, [[24, 52], [34, 66]], [[58, 50], [76, 36 + y * 0.5]], [30, 52]),
        closed([GOLD, 3.6, [at(-8, -5), at(6, -7), at(36, -22), at(36, 22), at(6, 7), at(-8, 5), at(-8, -5)]], '#4a3820'), [GOLD, 3, [at(6, -7), at(6, 7)]],
        ...[-0.5, 0, 0.5].map(a => [CREAM, 3.2 * (1 - g * 0.6), [[116 + cos(a) * 8 * (1 + g), 18 + y * 0.5 + sin(a) * 34], [128 + cos(a) * 8 * (1 + g), 16 + y * 0.5 + sin(a) * 46]]])];
    },
    hopper: t => hopper(t),
    // two teams, two databases, one language between them
    sharers(t) {
      const T = 0.72, q = (t * 0.4) % 2, k = ease(q < 1 ? q : 2 - q), arc = u => [mix(82, 178, u), 4 - 34 * sin(PI * u)], b = arc(k), n = 3 * sin(t * 2);
      const one = c => [...store(GOLD, 26, 105, 42, 56, 3), ...who(c, 80, 0, 0, [[64, 52], [50, 66]], [[94, 50], [84, 66]], [70, 86], undefined, T)];
      return [...one(RED).map((s, i) => i === 9 ? [s[0], s[1], s[2] + n * 0.4, s[3], s[4]] : s), ...mirror(one(CREAM), 260),
        ...Array.from({ length: 9 }, (_, i) => [TAN, 2.6, [arc((i + 0.2) / 9), arc((i + 0.75) / 9)]]), closed([GOLD, 2.8, [add(b, -7, -5), add(b, 7, -5), add(b, 7, 5), add(b, -7, 5), add(b, -7, -5)]], '#4a3820')];
    },
    // the person says where to go, the machine listens
    guide(t) {
      const T = 0.72, p = 3 * sin(t * 3), b = 3 * sin(t * 2.2), g = (...l) => [GOLD, 3, l.map(q => add(q, 0, b))], blink = t % 2.8 > 2.65 ? 0.4 : 1.8, z = 7 * sin(t * 4);
      return [...who(RED, 40, 0, 1, [[24, 52], [36, 66]], [[62, 44], [86, 40 + p]], [30, 50], undefined, T), [RED, 3.3, [[86, 40 + p], [94, 39 + p]]],
        closed(g([128, 8], [164, 8], [166, 34], [126, 34], [128, 8]), '#3a3029'), g([146, 8], [146, -3]), [GOLD, 2.8, 146, -7 + b, 3.4], [CREAM, blink * 1.4, 138, 20 + b, 2.4], [CREAM, blink * 1.4, 154, 20 + b, 2.4], g([140, 28], [152, 28]),
        closed(g([130, 40], [162, 40], [157, 76], [135, 76], [130, 40]), '#3a3029'), g([138, 50], [154, 50], [153, 62], [139, 62], [138, 50]), g([129, 46], [114, 56], [106, 44 + z * 0.4]), g([163, 46], [174, 60], [170, 74]),
        g([139, 80], [153, 80]), g([142, 86], [150, 86]), [TAN, 2.4, [[132 + b, 105], [160 - b, 105]]]];
    },
    // a lot goes in, what matters comes out
    sieve(t) {
      const T = 0.72, w = 7 * sin(t * 3.4), fall = [0, 0.25, 0.5, 0.75].map((o, i) => { const q = (t * 0.32 + o) % 1; return star(i % 2 ? CREAM : GOLD, 2.6 * min(1, 6 * (1 - q), 6 * q), mix(72, 95 + 10 * i, q), 24 + 10 * q - (30 + 9 * i) * sin(PI * q), 6.5, t + i); });
      const drops = [0, 0.5].map(o => { const q = (t * 0.6 + o) % 1; return [RED, 3 * min(1, 5 * (1 - q)), 110, 84 + 18 * q, 2.2]; });
      return [...who(RED, 34, 0, 2, [[22, 52], [32, 66]], [[54, 44], [68, 30 - w]], [25, 44], undefined, T), ...fall,
        closed([GOLD, 3, [[78, 36], [103, 66], [103, 82], [117, 76], [117, 66], [142, 36]]], '#3a3029'), closed(oval(GOLD, 3, 110, 36, 32, 7), '#2b2521'), [GOLD, 2.2, [[90, 48], [98, 57]]], ...drops];
    },
    // catches the urgent thing now
    chaser: t => [...run(t, RED, CREAM, 9.5), ...watch(GOLD, 8, 210 + 8 * sin(t * 3), -212 + 10 * abs(sin(t * 5)), 52, t * 3), [TAN, 6.5, [[-80, 6], [60, 6]]]],
    // climbs up and down the rope beside the tabs
    climber(t) {
      const c = 0.5 - 0.5 * cos(t * 0.8), up = -14 * c, q = 4 * sin(t * 5) * abs(sin(t * 0.8));
      return [['#a08c74', 3, [[1177, 88], [1178, 160], [1181, 220], [1184, 284 + 6 * c]], true],
        ...shift([[RED, 3.6, [[1159, 172], [1171, 158], [1177, 140 + q]]], [RED, 3.6, [[1158, 178], [1174, 180], [1181, 161 - q]]], [RED, 3.8, [[1156, 176], [1155, 192], [1161, 208]]],
          [RED, 3.6, [[1162, 207], [1184, 191 - q], [1186, 219 - q], [1195, 215 - q]]], [RED, 3.6, [[1162, 210], [1174, 228 + q], [1177, 253 + q], [1186, 255 + q]]], [CREAM, 2.8, 1151, 163, 7.6]], 0, up)];
    },
  };

  /* ---------- drawing them ---------- */
  const cast = $$('[data-fig]').filter(el => FIGS[el.dataset.fig]).map((el, i) => ({ el, fig: FIGS[el.dataset.fig], nodes: [], seen: false, live: el.closest('.live'), time: el === stage.el ? 1 : 1.3 + i * 0.37 }));
  const show = c => draw(c.el, c.nodes, c.fig(c.time));
  cast.forEach(show);
  const eye = new IntersectionObserver(es => { for (const e of es) cast.find(c => c.el === e.target).seen = e.isIntersecting; }, { rootMargin: '60px' });
  cast.forEach(c => eye.observe(c.el));
  const near = new IntersectionObserver(es => { for (const e of es) e.target.classList.toggle('open', touch.matches && e.isIntersecting); }, { rootMargin: '-30% 0px -30% 0px' });
  $$('.live').forEach(el => near.observe(el));
  let last = 0;
  requestAnimationFrame(function tick(ms) {
    requestAnimationFrame(tick);
    if (still.matches || ms - last < 80) return;
    const dt = min(200, ms - last) / 1000;
    last = ms;
    tremble();
    for (const c of cast) if (c.seen && (!c.live || c.live.matches(':hover,:focus-within,.open'))) { c.time += dt; show(c); }
  });

  /* ---------- the sliding row of cards ---------- */
  $$('.reel').forEach(reel => {
    const cards = $$('.tile', reel), [back, on] = $$('button', reel.parentNode), dots = $('.dots', reel.parentNode);
    if (!cards.length) return;
    cards.forEach(() => dots.append(document.createElement('i')));
    const wide = () => cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : reel.clientWidth;
    const check = () => {
      const end = reel.scrollLeft + reel.clientWidth > reel.scrollWidth - 4, first = Math.round(reel.scrollLeft / wide()), n = max(1, Math.floor((reel.clientWidth + 8) / wide()));
      back.disabled = reel.scrollLeft < 4;
      on.disabled = end;
      reel.classList.toggle('goes', !end);
      // on a touch screen the front card is the lit one
      cards.forEach((card, i) => card.classList.toggle('open', touch.matches && i === (end ? cards.length - 1 : first)));
      // the dots of the cards that are wholly in view
      [...dots.children].forEach((d, i) => d.classList.toggle('on', end ? i >= cards.length - n : i >= first && i < first + n));
    };
    const go = way => reel.scrollBy({ left: way * wide(), behavior: still.matches ? 'auto' : 'smooth' });
    back.addEventListener('click', () => go(-1));
    on.addEventListener('click', () => go(1));
    reel.addEventListener('scroll', check, { passive: true });
    new ResizeObserver(check).observe(reel);
  });

  // a video comes only when it is asked for
  let playing;
  addEventListener('click', e => {
    const a = e.target.closest('[data-play]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const box = document.createElement('div'), film = document.createElement('iframe');
    box.className = 'pic';
    Object.assign(film, { src: a.dataset.play + '?autoplay=1', title: a.getAttribute('aria-label').replace(/^Play /, ''), allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', referrerPolicy: 'strict-origin-when-cross-origin' });
    box.append(film);
    // one at a time: the one before goes back to its picture
    if (playing) playing.box.replaceWith(playing.a);
    playing = { a, box };
    a.replaceWith(box);
    film.focus();
  });

  /* ---------- contents ---------- */
  const links = $$('.toc a'), parts = links.map(a => $(a.hash)), list = $('.toc ol');
  let current = null, sliding = 0;
  // The row of contents on a small screen. The browser drops a smooth scroll of the page when another one starts, so the row waits until
  // the page has been still for a while, and then moves in steps of its own.
  let goal = null;
  function slide() {
    clearTimeout(sliding);
    if (goal !== null) sliding = setTimeout(function move() {
      const d = min(max(0, goal), list.scrollWidth - list.clientWidth) - list.scrollLeft;
      if (abs(d) < 2 || still.matches) { list.scrollLeft += d; goal = null; return; }
      list.scrollLeft += d > 0 ? Math.ceil(d * 0.25) : Math.floor(d * 0.25);
      sliding = setTimeout(move, 16);
    }, 220);
  }
  function look() {
    const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    let i = end ? parts.length - 1 : max(0, parts.filter(p => p.getBoundingClientRect().top <= innerHeight * 0.4).length - 1);
    document.body.classList.toggle('ended', end || $('.outro').getBoundingClientRect().top < innerHeight);
    if (i === current) return;
    current = i;
    links.forEach((a, j) => { if (j === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    if (list.scrollWidth > list.clientWidth) { goal = links[i].offsetLeft - list.clientWidth / 2 + links[i].offsetWidth / 2; slide(); }
  }
  addEventListener('scroll', () => { look(); slide(); }, { passive: true });
  document.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) { clearTimeout(sliding); goal = null; } });
  addEventListener('resize', look);
  look();
})();
