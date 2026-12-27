/* The project pages: the figures between the text, and the contents that light up as the page is read.
   A figure is an <svg class="fig" data-fig="name">. It moves while the .live around it is pointed at (on a touch screen: while it is
   near the middle), or always when there is no .live around it. */
(function () {
  'use strict';
  const { WHITE, CREAM, GOLD, RED, TAN, mix, ease, add, shift, run, person, closed, knee, draw, tremble } = window.Figures;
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

  /* ---------- the figures; the ground is y = 105 ---------- */
  const FIGS = {
    // sits on the lit tab
    sitter(t) {
      const n = 5 * sin(t * 0.9), a = 7 * sin(t * 2.6), b = 7 * sin(t * 2.6 + 2), W = 13;
      return [[WHITE, W, [[-6, -88], [-42, -50], [-46, -6]]], [WHITE, W, [[0, -8], [26, 3], [18 + a, 50], [36 + a, 54]]], [WHITE, W, [[-4, -94], [0, -8]]],
        [WHITE, W, [[4, -8], [52, 1], [48 + b, 46], [66 + b, 49]]], [WHITE, W, [[-6, -88], [34, -52], [42, -12]]], [WHITE, 10.4, 4 + n, -140, 28]];
    },
    // looks into the circles through a magnifying glass
    looker(t) {
      const x = 5 * sin(t * 1.6), y = 4 * sin(t * 2.3);
      return mirror([...who(RED, 46, 0, 7, [[36, 54], [46, 66]], [[70, 56], [86 + x, 50 + y]], [36, 58]),
        [GOLD, 4.6, [[86 + x, 50 + y], [96 + x, 39 + y]]], closed([GOLD, 4, ...[106 + x, 28 + y], 14], '#ecb87322')], 130);
    },
    // makes things: a pencil as tall as they are
    maker(t) {
      const p = 4 * sin(t * 2.4), at = (u, v) => [22 + p + u * 0.62 + v * 0.78, 104 - u * 0.78 + v * 0.62];
      return [...who(RED, 44, 0, 2, [[28, 54], at(44, -2)], [[66, 50], at(66, 2)], [34, 54]),
        closed([GOLD, 3.4, [at(0, 0), at(15, 7), at(104, 7), at(104, -7), at(15, -7), at(0, 0)]], '#4a3820'), [GOLD, 3, [at(15, 7), at(15, -7)]], [GOLD, 3, [at(92, 7), at(92, -7)]]];
    },
    // helps others along: takes notes on a clipboard
    coach(t) {
      const w = 5 * sin(t * 7), k = (t * 0.35) % 1, y = 48 + 4 * Math.floor(k * 3);
      return [...who(CREAM, 40, 0, 2, [[30, 54], [58, 70]], [[60, 48], [72 + w * 0.6, y]], [31, 50]),
        closed([GOLD, 3.4, [[60, 40], [88, 34], [94, 70], [66, 76], [60, 40]]], '#3a3029'), [GOLD, 3.4, [[70, 39], [79, 37]]],
        [CREAM, 2.4, [[67, 51], [82, 48]]], [CREAM, 2.4, [[69, 58], [84, 55]]], [CREAM, 2.4, [[70, 65], [80, 63]]], [RED, 3.4, [[72 + w * 0.6, y], [79 + w * 0.6, y - 10]]]];
    },
    // keeps the databases coming
    pusher(t) {
      const c = t * 4, s = sin(c), j = 1.2 * sin(c * 2);
      return [...who(CREAM, 36, 0, 14, [[62, 52], [83, 56]], [[60, 58], [83, 70]], [[30 - 11 * s, 105 - 5 * max(0, cos(c))], [30 + 11 * s, 105 - 5 * max(0, -cos(c))]]),
        ...store(GOLD, 106, 98 + j * 0.4, 42, 62), oval(TAN, 3.4, 94, 101, 4, 4), oval(TAN, 3.4, 118, 101, 4, 4)];
    },
    // the clock in one hand, a bright idea in the other
    keeper(t) {
      const a = t * 1.6, y = 2.5 * sin(t * 2), g = 1 + 0.25 * sin(t * 6), rays = [-1.1, -0.4, 0.4, 1.1].map(q => [GOLD, 3, [[118 + sin(q) * 17, -2 - y - cos(q) * 17], [118 + sin(q) * (19 + 6 * g), -2 - y - cos(q) * (19 + 6 * g)]]]);
      return [...who(CREAM, 70, 0, 0, [[52, 44], [40, 24 + y]], [[90, 44], [116, 20 - y]], [60, 80]), oval(GOLD, 3.6, 24, 8 + y, 19, 19),
        [GOLD, 3.4, [[24, 8 + y], [24 + sin(a) * 12, 8 + y - cos(a) * 12]]], [GOLD, 3.4, [[24, 8 + y], [24 + sin(a / 12) * 8, 8 + y - cos(a / 12) * 8]]],
        [GOLD, 3.6, [[113, 12 - y], [112, 7 - y], [107, 0 - y], [109, -9 - y], [118, -13 - y], [127, -9 - y], [129, 0 - y], [124, 7 - y], [123, 12 - y]], true], [GOLD, 3.4, [[113, 14 - y], [123, 14 - y]]], ...rays];
    },
    // off and running
    dasher: t => run(t, RED, CREAM, 13),
    // it pays off
    cheerer(t) {
      const h = 9 * max(0, sin(t * 5)), w = 5 * sin(t * 10);
      return [...who(CREAM, 60, h, 0, [[42, 30 - h], [34 + w, 6 - h]], [[78, 30 - h], [86 + w, 6 - h]], [[50 - h * 0.4, 105 - h], [68 + h * 0.4, 105 - h]]),
        ...[[18, 0], [60, 0.33], [102, 0.66]].flatMap(([x, o]) => { const q = (t * 0.45 + o) % 1; return dollar(GOLD, 3.2 * sin(PI * q), x, 2 - 26 * q + (x === 60 ? -14 : 0), 9); })];
    },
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
  const cast = $$('[data-fig]').filter(el => FIGS[el.dataset.fig]).map((el, i) => ({ el, fig: FIGS[el.dataset.fig], nodes: [], seen: false, live: el.closest('.live'), time: 1.3 + i * 0.37 }));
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

  /* ---------- contents ---------- */
  const links = $$('.toc a'), parts = links.map(a => $(a.hash)), list = $('.toc ol');
  let current = null, sliding = 0;
  // the row of contents on a small screen; after the page has come to rest, since a second scroll would stop the first
  function slide(x) {
    clearTimeout(sliding);
    let y = scrollY;
    sliding = setTimeout(function settle() {
      if (y !== scrollY) { y = scrollY; sliding = setTimeout(settle, 120); } else list.scrollTo({ left: x, behavior: still.matches ? 'auto' : 'smooth' });
    }, 120);
  }
  function look() {
    const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    let i = end ? parts.length - 1 : max(0, parts.filter(p => p.getBoundingClientRect().top <= innerHeight * 0.4).length - 1);
    document.body.classList.toggle('ended', end || $('.outro').getBoundingClientRect().top < innerHeight);
    if (i === current) return;
    current = i;
    links.forEach((a, j) => { if (j === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    if (list.scrollWidth > list.clientWidth) slide(links[i].offsetLeft - list.clientWidth / 2 + links[i].offsetWidth / 2);
  }
  addEventListener('scroll', look, { passive: true });
  addEventListener('resize', look);
  look();
})();
