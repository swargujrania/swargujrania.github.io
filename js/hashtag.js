/* The figures of the Hashtag Guru page; the ground is y = 105. */
(function () {
  'use strict';
  const { CREAM, GOLD, RED, TAN, mix, ease } = window.Figures;
  const { PANEL, BROWN, INK, who, move, spin, size, line, curve, shape, box, arc, oval, disc, dash, tick, cross, hash, heart, star, phone, page, waves, bubble, fade, play } = window.Sketchbook;
  const { sin, cos, PI, min, max, abs, floor } = Math;
  const RUST = '#43231a';
  const vase = (c, x, y, k = 1, fill = BROWN) => Object.assign(curve(c, 3 * min(1, k + 0.15), [x - 7 * k, y - 40 * k], [x - 4 * k, y - 33 * k], [x - 15 * k, y - 22 * k], [x - 14 * k, y - 10 * k], [x - 7 * k, y], [x + 7 * k, y], [x + 14 * k, y - 10 * k], [x + 15 * k, y - 22 * k], [x + 4 * k, y - 33 * k], [x + 7 * k, y - 40 * k], [x - 7 * k, y - 40 * k]), { fill });
  const cube = (c, w, x, y, s, fill = PANEL) => [shape(c, w, fill, [x, y - s], [x + s * 0.87, y - s * 0.5], [x + s * 0.87, y + s * 0.5], [x, y + s], [x - s * 0.87, y + s * 0.5], [x - s * 0.87, y - s * 0.5]), line(c, w, [x - s * 0.87, y - s * 0.5], [x, y], [x + s * 0.87, y - s * 0.5]), line(c, w, [x, y], [x, y + s])];
  const camera = (x, y, c = GOLD) => [box(c, 3, x - 15, y - 9, 30, 20, BROWN), shape(c, 2.6, BROWN, [x - 8, y - 9], [x - 5, y - 14], [x + 5, y - 14], [x + 8, y - 9]), disc(CREAM, 2.6, x, y + 1, 6, PANEL)];
  const tripod = (x, y) => [line(TAN, 3, [x, y], [x, y + 20]), line(TAN, 3, [x, y + 14], [x - 14, 105]), line(TAN, 3, [x, y + 14], [x + 14, 105]), line(TAN, 3, [x, y + 14], [x + 2, 105])];
  const desk = (a, b, y = 78) => [line(TAN, 3.2, [a, y], [b, y]), line(TAN, 3, [a + 8, y], [a + 6, 105]), line(TAN, 3, [b - 8, y], [b - 6, 105])];
  const flash = (x, y, k) => k > 0 ? [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * PI / 4; return line(CREAM, 2.6 * k, [x + cos(a) * 9, y + sin(a) * 9], [x + cos(a) * (12 + 8 * k), y + sin(a) * (12 + 8 * k)]); }) : [];
  const picture = (c, x, y, a, b, t = 0) => [box(c, 3, x, y, a, b), line(TAN, 2.4, [x + a * 0.1, y + b * 0.85], [x + a * 0.38, y + b * 0.42], [x + a * 0.56, y + b * 0.66], [x + a * 0.68, y + b * 0.52], [x + a * 0.9, y + b * 0.85]), disc(GOLD, 2.4, x + a * 0.74, y + b * 0.27, min(a, b) * 0.09, BROWN)];
  const beret = (x, y) => [Object.assign(curve(RED, 3, [x - 13, y - 5], [x - 17, y - 14], [x - 2, y - 20], [x + 14, y - 14], [x + 12, y - 5], [x - 13, y - 5]), { fill: RUST }), line(RED, 3, [x - 1, y - 18], [x + 1, y - 23])];

  /* ---------- the steps of the process: circles drawn by hand, and someone who sits on the open one ---------- */
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const row = $('.stages'), chair = $('[data-fig=sitting]'), rounds = $$('b', row), seat = { at: [[0, 0]], from: 0, to: 0, u: 1, was: 0 };
  const off = (i, k) => k * sin(i * 12.9898 + 4.1);                 // the same small slips each time
  const ink = (el, name, w, h, d, wash = '') => el.insertAdjacentHTML('afterbegin', `<svg class="drawn ${name}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${wash && `<path class="wash" d="${wash}"/>`}<path class="ink" d="${d}"/></svg>`);
  const loop = (n, r) => Array.from({ length: 21 }, (_, i) => { const a = off(n, 3) + i * 0.33, k = r + off(n * 7 + i, 1.5) + (i > 18 ? 2 : 0); return `${i ? 'L' : 'M'}${(50 + cos(a) * k).toFixed(1)} ${(50 + sin(a) * k).toFixed(1)}`; }).join('');
  rounds.forEach((b, i) => ink(b, 'o', 100, 100, loop(i + 1, 46), loop(i + 9, 44)));
  $$('button+button', row).forEach((b, i) => ink(b, 'joint', 100, 10, `M0 ${5 + off(i, 2)}Q25 ${5 + off(i + 3, 5)} 50 5T100 ${5 + off(i + 5, 2)}`));
  function measure() {
    const o = chair.getBoundingClientRect(), k = parseFloat(getComputedStyle(document.documentElement).fontSize) * (innerWidth < 700 ? 4.4 : 5) / 105;
    if (!o.width) return;
    seat.at = rounds.map(b => { const r = b.getBoundingClientRect(); return [(r.left + r.width / 2 - o.left) / k, (r.top - o.top) / k - 105]; });
    chair.setAttribute('viewBox', `0 0 ${(o.width / k).toFixed(1)} ${(o.height / k).toFixed(1)}`);
  }
  function sitting(t) {
    seat.u = min(1, seat.u + min(0.2, max(0, t - seat.was)) / 0.7);
    seat.was = t;
    const u = seat.u, v = ease(u), A = seat.at[seat.from], B = seat.at[seat.to], a = 3 * sin(t * 2.4), b = 3 * sin(t * 2.4 + 2);
    const man = u < 1 ? who(0, 0, B[0] < A[0] ? -5 : 5, [[-15, 30], [-27, 18]], [[23, 30], [33, 16]], [[-13, 90], [11, 86]]) : who(0, -33, -3 + 1.5 * sin(t * 1.3), [[-13, 84], [-17, 101]], [[12, 86], [21, 97]], [[31 + a, 125], [39 + b, 119]]);
    return move(man, mix(A[0], B[0], v), mix(A[1], B[1], v) - 130 * v * (1 - v));
  }
  measure();
  new ResizeObserver(measure).observe(row);
  document.fonts.ready.then(measure);

  const tabs = $$('[role=tab]', row), panels = tabs.map(b => document.getElementById(b.getAttribute('aria-controls')));
  const open = (i, focus) => tabs.forEach((b, j) => {
    b.setAttribute('aria-selected', i === j);
    b.tabIndex = i === j ? 0 : -1;
    panels[j].hidden = i !== j;
    if (i !== j) return;
    if (focus) b.focus({ preventScroll: true });
    if (i !== seat.to) { seat.from = seat.to; seat.to = i; seat.u = still.matches ? 1 : 0; }
  });
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => open(i));
    b.addEventListener('keydown', e => {
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to !== undefined) { e.preventDefault(); open((to + tabs.length) % tabs.length, true); }
    });
    // a step can be long, so its end leads back to the one before and on to the next
    const ways = document.createElement('nav');
    ways.className = 'ways';
    ways.setAttribute('aria-label', 'Previous and next step');
    [[i - 1, 'prev', s => `<i>←</i> Previous: ${s}`], [i + 1, 'onward', s => `Next: ${s} <i>→</i>`]].forEach(([to, name, words]) => {
      if (!tabs[to]) return;
      const a = document.createElement('a');
      a.href = '#' + panels[to].id;
      a.className = name;
      a.innerHTML = words($('span', tabs[to]).textContent);
      a.addEventListener('click', e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault(); open(to, true); row.scrollIntoView({ block: 'start' });
      });
      ways.append(a);
    });
    panels[i].append(ways);
  });
  open(max(0, panels.findIndex(p => '#' + p.id === location.hash)));

  /* ---------- the film of the prototype: plays by itself while it is in sight, until someone pauses it ---------- */
  const film = $('.walk video'), hold = $('.hold'), scenes = $$('.scenes button');
  let held = still.matches, seen = false, loading;
  // fetched whole as it comes near, since a simple server can't send the part of a film that someone jumps to
  const load = () => loading ??= fetch(film.dataset.src).then(r => r.ok ? r.blob() : Promise.reject(r.status)).then(URL.createObjectURL).catch(() => film.dataset.src)
    .then(src => new Promise(done => { film.addEventListener('loadedmetadata', done, { once: true }); film.src = src; film.load(); }));
  const starts = scenes.map(b => +b.dataset.at);
  const mark = () => { const n = starts.filter(s => film.currentTime >= s - 0.05).length - 1; scenes.forEach((b, i) => i === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); };
  const roll = () => load().then(() => { if (!held && seen) film.play().catch(() => {}); });
  const say = () => { hold.textContent = held ? 'Play' : 'Pause'; };
  const flick = () => { held = !held; say(); if (held) film.pause(); else roll(); };
  film.addEventListener('timeupdate', mark);
  film.addEventListener('seeking', mark);
  [film, hold].forEach(el => el.addEventListener('click', flick));
  scenes.forEach((b, i) => b.addEventListener('click', () => {
    held = false; say();
    load().then(() => { film.currentTime = starts[i]; roll(); });
  }));
  new IntersectionObserver(([e], self) => { if (e.isIntersecting) { load(); self.disconnect(); } }, { rootMargin: '100%' }).observe(film);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (held) return; if (seen) roll(); else film.pause(); }, { threshold: 0.35 }).observe(film);
  mark(); say();

  play({
    // a photo of the vase
    snap(t) {
      const k = max(0, 1 - (t * 0.6 % 1) * 5);
      return [...who(30, 0, 3, [[42, 48], [54, 38]], [[46, 52], [56, 46]], [21, 40]), ...phone(GOLD, 3.2, 54, 24, 18, 30, BROWN), ...flash(74, 32, k), vase(RED, 118, 78, 0.95, RUST), ...desk(94, 142, 80)];
    },
    // the phone finds the vase, the tags come out
    spot(t) {
      const y = mix(4, 62, 0.5 + 0.5 * sin(t * 1.8)), a = 0.5 + 0.5 * sin(t * 1.8);
      return [...phone(GOLD, 3.6, 28, -22, 62, 112, BROWN), vase(RED, 59, 64, 1.25, RUST), line(CREAM, 3, [38, 8], [38, -2], [48, -2]), line(CREAM, 3, [70, -2], [80, -2], [80, 8]), line(CREAM, 3, [38, 62], [38, 72], [48, 72]), line(CREAM, 3, [70, 72], [80, 72], [80, 62]), line(GOLD, 2.6, [36, y], [82, y]), ...[0, 1, 2].flatMap(i => { const x = 112 + 5 * sin(t * 1.6 + i), q = 4 + 30 * i; return [line(TAN, 2.2, [94, 34], [x - 10, q]), ...hash([CREAM, GOLD, RED][i], 3, x, q, 8)]; })];
    },
    // ticks the tags that fit
    choose(t) {
      const n = floor(t * 0.9) % 3, Y = [-16, 18, 52], u = ease(min(1, (t * 0.9 % 1) * 2.5)), y = mix(Y[(n + 2) % 3], Y[n], u) + 12;
      const tag = (x, y, on) => [shape(on ? GOLD : TAN, 3, on ? BROWN : PANEL, [x, y + 12], [x + 11, y], [x + 62, y], [x + 62, y + 24], [x + 11, y + 24]), ...hash(on ? CREAM : TAN, 2.6, x + 26, y + 12, 6)];
      return [...Y.flatMap((q, i) => [...tag(76, q, i !== 1 || n === 1), ...(i !== 1 || n === 1 ? [tick(RED, 3.6, 122, q + 12, 7)] : [])]), ...who(34, 0, 4, [[24, 52], [30, 66]], [[52, 46], [70, y]], [25, 43])];
    },
    // one post to three places
    post(t) {
      const q = (t * 0.7) % 1, X = [22, 75, 128];
      return [...phone(GOLD, 3.4, 60, -28, 30, 46, BROWN), ...hash(CREAM, 3, 75, -7, 8), ...X.flatMap((x, i) => [curve(TAN, 2.4, [75, 21], [75, 32], [mix(75, x, 0.3), 36], [mix(75, x, 0.75), 36], [x, 40], [x, 52]), ...phone(CREAM, 3, x - 14, 57, 28, 44)]), line(RED, 3.6, [25, 70], [22, 70], [20.5, 73], [20.5, 88]), line(RED, 3, [16, 78], [25, 78]), box(GOLD, 2.6, 67, 71, 16, 15, BROWN), disc(GOLD, 2.4, 75, 78.5, 3.8, PANEL), line(RED, 3.2, [134, 70], [123, 70], [123, 87], [134, 87]), line(RED, 3, [123, 78], [131, 78]), ...X.map(x => { const p = q < 0.4 ? [mix(75, x, q / 0.4), 35] : [x, mix(35, 54, (q - 0.4) / 0.6)]; return disc(GOLD, 2.4, ...p, 3.6, BROWN); })];
    },
    // which one of all these?
    puzzled(t) {
      const w = 3 * sin(t * 7);
      return [...who(66, 0, 0, [[50, 50], [56, 66]], [[86, 34], [77 + w, 12]], [57, 76]), ...[[22, 14, 9, GOLD], [118, -6, 10, RED], [34, 62, 7, TAN], [120, 44, 8, CREAM], [32, -14, 6, RED]].flatMap(([x, y, s, c], i) => spin(hash(c, 3, x, y + 3 * sin(t * 2 + i), s), 0.25 * sin(t * 1.4 + i * 2), x, y)), curve(GOLD, 3, [86, -12], [88, -20], [97, -19], [96, -11], [91, -7], [91, -3]), disc(GOLD, 1.8, 91, 2, 1.4)];
    },
    sitting,
    seek(t) {
      const x = 7 * sin(t * 1.5), y = 3 * sin(t * 2.3);
      return [...who(34, 0, 5, [[28, 52], [38, 66]], [[56, 50], [72 + x, 54 + y]], [24, 44]), line(GOLD, 4.4, [72 + x, 54 + y], [84 + x, 44 + y]), disc(GOLD, 3.6, 99 + x, 30 + y, 20, '#ecb87318'), ...page(CREAM, 90 + x * 0.6, 19 + y, 17, 22, 3, 2.2)];
    },
    bulb(t) {
      const g = 0.5 + 0.5 * sin(t * 4), y = 2 * sin(t * 2);
      return [...who(54, max(0, 5 * sin(t * 4)), 0, [[38, 44], [30, 26]], [[70, 44], [80, 26]], [45, 63]), Object.assign(curve(GOLD, 3.2, [96, 26 + y], [95, 18 + y], [86, 8 + y], [90, -8 + y], [102, -12 + y], [114, -8 + y], [118, 8 + y], [109, 18 + y], [108, 26 + y]), { fill: BROWN }), line(GOLD, 3, [97, 31 + y], [107, 31 + y]), ...[-1.2, -0.6, 0, 0.6, 1.2].map(a => line(GOLD, 2.6, [102 + sin(a) * 23, 5 + y - cos(a) * 23], [102 + sin(a) * (26 + 7 * g), 5 + y - cos(a) * (26 + 7 * g)]))];
    },
    // draws with a pencil taller than the head
    pen(t) {
      const x = 5 * sin(t * 4);
      return [...who(40, 0, 5, [[54, 48], [74 + x, 42]], [[56, 56], [78 + x, 54]], [30, 50]), shape(GOLD, 3, BROWN, [66 + x, 2], [75 + x, -2], [92 + x, 74], [90 + x, 86], [82 + x, 77]), line(GOLD, 2.6, [82 + x, 77], [92 + x, 74]), box(CREAM, 2.8, 98, 56, 42, 34), line(TAN, 2.4, [98, 66], [140, 66]), curve(RED, 3, [66, 100], [74, 94], [80, 104], [86 + x, 92])];
    },
    judge(t) {
      const k = floor(t * 0.8) % 2;
      return [...phone(CREAM, 3.2, 14, 6, 40, 66), ...phone(k ? GOLD : CREAM, 3.2, 66, 6, 40, 66, k ? BROWN : PANEL), ...cross(RED, 3.6, 34, 36, 8), tick(GOLD, 3.8, 86, 36, 10), ...size(who(0, 0, 0, [[-14, 48], [-8, 64]], [[14, 44], [-10 - 4 * k, 26]], [-9, 9]), 0.66, 128, 36)];
    },
    thought(t) {
      const r = [0, 1, 2].map(i => 5 + 7 * i + ((t * 5) % 7));
      return [...who(54, 0, 0, [[40, 52], [48, 66]], [[72, 48], [62, 32]], [45, 63]), ...r.map((q, i) => oval(i % 2 ? RED : GOLD, 2.8 * min(1, (26 - q) / 6), 104, 6, q, q)), ...[0, 1].map(i => disc(TAN, 2.2, 74 + 7 * i, 6 - 2 * i, 2 + i, PANEL))];
    },
    quality(t) {
      const k = 1 + 0.06 * sin(t * 3);
      return [vase(GOLD, 56, 92, 1.6), oval(CREAM, 3, 102, 30, 24 * k, 24 * k, PANEL), tick(RED, 4.6, 102, 30, 11), ...[0, 1, 2].map(i => star(GOLD, 2.2 * max(0, sin(t * 3 + i * 2)), 22 + 12 * i, 10 - 9 * i % 14, 5, t))];
    },
    // throws clay on the wheel
    effort(t) {
      const w = 2.5 * sin(t * 6);
      return [...who(38, -8, 9, [[52, 60], [82 + w, 58]], [[56, 66], [84 - w, 70]], [28, 46]), vase(RED, 98, 78, 0.95 + 0.05 * sin(t * 3), RUST), oval(TAN, 3, 98, 80, 24, 4, PANEL), line(TAN, 3.4, [98, 84], [98, 105]), line(TAN, 3, [84, 105], [112, 105]), ...[0, 1].map(i => { const q = (t * 0.9 + i / 2) % 1; return line(CREAM, 2.2 * (1 - q), [28 - 8 * q, 14 + 10 * i], [23 - 8 * q, 16 + 10 * i]); })];
    },
    sand(t) {
      const u = (t * 0.14) % 1, turn = u > 0.92 ? ease((u - 0.92) / 0.08) * PI : 0, q = min(1, u / 0.92), h = 26 * (1 - q), l = 26 * q;
      return spin([line(GOLD, 3.8, [46, -10], [104, -10]), line(GOLD, 3.8, [46, 90], [104, 90]), Object.assign(line(CREAM, 3, [52, -8], [52, 14], [72, 40], [52, 66], [52, 88]), {}), line(CREAM, 3, [98, -8], [98, 14], [78, 40], [98, 66], [98, 88]), shape(RED, 1.6, RED, [75 - h * 0.8, 36 - h], [75 + h * 0.8, 36 - h], [75, 38]), shape(RED, 1.6, RED, [75 - 20 * min(1, l / 14), 86], [75 + 20 * min(1, l / 14), 86], [75, 86 - l]), line(RED, turn ? 0 : 2.4, [75, 38], [75, 86 - l])], turn, 75, 40);
    },
    // sets up the lights
    lights(t) {
      const b = sin(t * 2.4) > -0.4;
      return [line(TAN, 3, [22, 6], [22, 105]), line(TAN, 3, [10, 105], [34, 105]), shape(GOLD, 3, BROWN, [14, -8], [36, -2], [32, 18], [14, 14]), line(TAN, 3, [130, 6], [130, 105]), line(TAN, 3, [118, 105], [142, 105]), shape(GOLD, 3, BROWN, [138, -8], [116, -2], [120, 18], [138, 14]), ...(b ? [shape(GOLD, 0.4, '#ecb87330', [36, 0], [90, 60], [60, 84], [32, 16]), shape(GOLD, 0.4, '#ecb87330', [116, 0], [62, 60], [92, 84], [120, 16])] : []), box(CREAM, 3, 62, 76, 28, 29), vase(RED, 76, 76, 0.8, RUST)];
    },
    shoot(t) {
      const k = max(0, 1 - (t * 0.8 % 1) * 4);
      return [...camera(62, 38), ...tripod(62, 49), ...who(26, 0, 5, [[36, 50], [48, 44]], [[40, 54], [50, 48]], [17, 36]), ...flash(62, 18, k), box(CREAM, 3, 112, 78, 30, 27), vase(RED, 127, 78, 0.85, RUST)];
    },
    retouch(t) {
      const a = t * 0.9, x = 7 * sin(t * 2);
      const g = Object.assign([RED, 2.8, Array.from({ length: 33 }, (_, i) => { const q = a + i / 32 * 2 * PI, k = i % 4 < 2 ? 15 : 11; return [116 + cos(q) * k, 70 + sin(q) * k]; })], { fill: RUST });
      return [...picture(CREAM, 40, -10, 78, 66), ...size(who(0, 0, 5, [[12, 50], [26, 34]], [[16, 56], [34 + x * 0.6, 40]], [-9, 9]), 0.72, 22, 30), line(GOLD, 3, [46 + x * 0.4, 58], [56 + x * 0.4, 48]), g, disc(CREAM, 2.4, 116, 70, 4, PANEL)];
    },
    upload(t) {
      const u = (t * 0.5) % 1;
      return [Object.assign(curve(GOLD, 3.2, [60, 28], [46, 25], [46, 6], [62, 4], [66, -16], [92, -20], [102, -6], [122, -10], [130, 8], [128, 28], [112, 30], [60, 28]), { fill: BROWN }), ...fade(picture(CREAM, 80, 74 - 48 * u, 22, 17), min(1, 6 * (1 - u))), ...who(34, 0, 3, [[24, 52], [34, 66]], [[54, 48], [70, 60]], [25, 43]), ...[0, 1].map(i => line(RED, 3, [87 - 4, 60 - 48 * u * 0 + 12 * i - 8], [91, 52 + 12 * i - 8 - 4], [99, 60 + 12 * i - 8]).slice()).map(s => fade([s], max(0, sin(t * 5)))[0])];
    },
    // the pile only grows
    pile(t) {
      const n = 5 + floor(t * 1.2) % 4, w = 2 * sin(t * 9);
      return [...Array.from({ length: n }, (_, i) => box(i % 2 ? TAN : GOLD, 2.8, 14 + 3 * sin(i * 2.3), 92 - 14 * i, 34, 13, i % 2 ? PANEL : BROWN)), ...who(96, -22, 4, [[108, 74], [124 + w, 74]], [[112, 68], [128 - w, 74]], [[108, 105], [114, 105]], undefined), line(TAN, 3, [84, 92], [104, 92]), line(TAN, 3, [86, 92], [85, 105]), ...desk(114, 180), box(CREAM, 3, 136, 46, 34, 24), line(CREAM, 3, [153, 70], [153, 77]), ...[0, 1].map(i => { const q = (t * 0.8 + i / 2) % 1; return line(CREAM, 2.4 * (1 - q), [84 - 9 * q, 26 + 14 * q + 6 * i], [80 - 9 * q, 32 + 14 * q + 6 * i]); })];
    },
    // on cream paper
    yay(t) {
      const y = 12 * abs(sin(t * 4)), c = '#cf5f41', d = '#26221d';
      return [...who(52, y, 0, [[34, 28 - y], [26, 6 - y]], [[70, 28 - y], [78, 6 - y]], [[42, 105 - y], [62, 105 - y]], undefined, c, d), ...hash('#b34526', 3.4, 112, 58 - y * 0.4, 14), bubble(d, 2.8, 112, -8, 27, 15, -1, '#0000')];
    },
    // paints, in a beret
    artisan(t) {
      const w = 6 * sin(t * 3);
      return [...who(42, 0, 2, [[28, 52], [34, 66]], [[62, 50], [78, 36 + w]], [33, 53]), ...beret(45, 18), line(GOLD, 3, [78, 36 + w], [88, 30 + w]), box(CREAM, 3, 92, 4, 46, 56), line(TAN, 3, [98, 60], [90, 105]), line(TAN, 3, [132, 60], [140, 105]), vase(RED, 115, 50, 0.85, RUST)];
    },
    shop(t) {
      const w = 5 * sin(t * 4);
      return [box(CREAM, 3.2, 22, 34, 106, 71), ...[0, 1, 2, 3, 4].map(i => shape(i % 2 ? CREAM : RED, 2.8, i % 2 ? PANEL : RUST, [18 + i * 23, 12], [40 + i * 23, 12], [40 + i * 23, 34], [29 + i * 23, 40], [18 + i * 23, 34])), vase(GOLD, 46, 88, 0.7), vase(TAN, 68, 88, 0.55), line(TAN, 2.8, [32, 89], [80, 89]), box(GOLD, 3, 92, 52, 28, 53, INK), ...size(who(0, 0, 0, [[-14, 48], [-10, 66]], [[15, 46], [20 + w, 28]], [-8, 9]), 0.44, 106, 58)];
    },
    library: t => [...page(CREAM, 26, -8, 62, 84, 5, 3.2), disc(GOLD, 3.6, 92 + 6 * sin(t * 1.5), 56 + 9 * sin(t * 2.1), 19, '#ecb87322'), line(GOLD, 4.6, [106 + 6 * sin(t * 1.5), 70 + 9 * sin(t * 2.1)], [122 + 6 * sin(t * 1.5), 88 + 9 * sin(t * 2.1)])],
    // looks through binoculars
    lookout(t) {
      const a = 0.12 * sin(t * 1.3);
      return [...who(48, 0, 2, [[60, 46], [72, 24]], [[66, 42], [74, 20]], [39, 57]), ...spin([box(GOLD, 3, 62, 10, 22, 12, BROWN), box(GOLD, 3, 84, 7, 9, 18, BROWN)], a, 51, 16), ...dash(TAN, 2, [98, 16 + a * 90], [136, 10 + a * 190], 5, t), shape(TAN, 2.6, PANEL, [112, 105], [116, 84], [106, 88], [122, 66], [138, 88], [128, 84], [132, 105])];
    },
    chat(t) {
      const k = floor(t * 0.7) % 2, w = 3 * sin(t * 4);
      return [...who(34, 0, 3, [[48, 50], [58, 40 + (k ? 0 : w)]], [[24, 52], [32, 66]], [25, 43]), ...who(116, 0, -3, [[102, 50], [92, 40 + (k ? w : 0)]], [[126, 52], [118, 66]], [107, 125], undefined, CREAM), bubble(k ? CREAM : RED, 3, k ? 96 : 54, -10, 24, 12, k ? 1 : -1, k ? PANEL : RUST), ...[-9, 0, 9].map((a, i) => disc(CREAM, 2, (k ? 96 : 54) + a, -10 + 2 * sin(t * 6 + i), 1.6))];
    },
    // watches someone at work
    bench(t) {
      const w = 3 * sin(t * 6);
      return [...who(94, 0, -8, [[78, 52], [62 + w, 58]], [[76, 60], [64 - w, 66]], [86, 105]), ...desk(26, 78), vase(RED, 52, 78, 0.7, RUST), ...who(134, 0, -3, [[120, 52], [114, 60]], [[124, 58], [116, 68]], [126, 142], undefined, CREAM), ...page(GOLD, 104, 58, 13, 17, 2, 2.2)];
    },
    asking(t) {
      const w = 4 * sin(t * 6);
      return [...who(36, -20, 2, [[24, 72], [38, 82]], [[50, 72], [56, 80]], [[52, 105], [58, 105]], undefined), ...who(114, -20, -4, [[100, 72], [88 + w * 0.4, 72]], [[104, 78], [92, 82]], [[98, 105], [104, 105]], undefined, CREAM), ...page(GOLD, 74, 62, 17, 22, 3, 2.2), line(TAN, 3, [26, 90], [46, 90]), line(TAN, 3, [104, 90], [124, 90]), line(TAN, 3, [28, 90], [27, 105]), line(TAN, 3, [122, 90], [123, 105]), bubble(CREAM, 2.8, 98, 6, 22, 12, 1), curve(RED, 3, [93, 3], [95, -2], [101, -1], [100, 4], [97, 7]), disc(RED, 1.6, 97, 12, 1)];
    },
    // moves the notes until they belong together
    sorter(t) {
      const u = ease(0.5 + 0.5 * sin(t * 1.4)), x = mix(82, 112, u), y = mix(44, 28, u);
      return [...[0, 1, 2].map(i => box(GOLD, 2.6, 80, -12 + 19 * i, 15, 14, BROWN)), ...[0, 1].map(i => box(RED, 2.6, 104, -12 + 19 * i, 15, 14, RUST)), ...[0, 1, 2].map(i => box(CREAM, 2.6, 128, -12 + 19 * i, 15, 14)), box(RED, 2.8, x - 6, y - 6, 15, 14, RUST), ...who(44, 0, 6, [[36, 52], [44, 66]], [[66, 46], [x - 6, y + 4]], [35, 53])];
    },
    empath(t) {
      const n = floor(t * 1.1) % 4, C = [GOLD, CREAM, TAN, RED], P = [[8, -16], [80, -16], [8, 46], [80, 46]];
      return [...P.flatMap(([x, y], i) => [box(C[i], n === i ? 3.6 : 2.6, x, y, 62, 52, n === i ? BROWN : PANEL)]), line(CREAM, 2.6, [18, -2], [44, -2]), line(CREAM, 2.6, [18, 6], [36, 6]), tick(CREAM, 2.8, 124, 2, 7), heart(RED, 2.8, 26, 78, 7, RUST), ...[0, 1, 2].map(i => disc(CREAM, 2, 118 + 8 * i, 80, 1.8)), disc(CREAM, 3.6, 75, 41, 17, INK), line(CREAM, 2.8, [69, 37], [69, 40]), line(CREAM, 2.8, [81, 37], [81, 40]), curve(CREAM, 2.8, [67, 46], [72, 50], [78, 50], [83, 46])];
    },
    // the full-timer, the part-timer and the new one
    three(t) {
      const h = i => 4 * max(0, sin(t * 3 - i * 1.6));
      return [...who(34, h(0), 0, [[18, 52 - h(0)], [22, 68 - h(0)]], [[48, 50 - h(0)], [56, 38 - h(0)]], [[25, 105 - h(0)], [43, 105 - h(0)]], undefined), vase(GOLD, 62, 40 - h(0), 0.5), ...who(96, h(1), 0, [[80, 46 - h(1)], [74, 28 - h(1)]], [[112, 46 - h(1)], [118, 28 - h(1)]], [[87, 105 - h(1)], [105, 105 - h(1)]], undefined, GOLD), disc(CREAM, 2.6, 73, 18 - h(1), 6, PANEL), box(CREAM, 2.6, 113, 11 - h(1), 13, 11), ...who(158, h(2), -2, [[144, 52 - h(2)], [152, 62 - h(2)]], [[172, 52 - h(2)], [164, 62 - h(2)]], [[149, 105 - h(2)], [167, 105 - h(2)]], undefined, CREAM), ...beret(37, 18 - h(0))];
    },
    // step by step
    climb(t) {
      const n = floor(t * 1.1) % 4, u = min(1, (t * 1.1 % 1) * 2), S = [[20, 90], [54, 68], [88, 46], [122, 24]], a = S[n], b = S[(n + 1) % 4], back = n === 3, x = mix(a[0], b[0], ease(u)), y = mix(a[1], b[1], ease(u)) - (back ? 46 : 14) * 4 * u * (1 - u) * 0.8;
      return [...S.flatMap(([p, q], i) => [box(i === (n + 1) % 4 ? GOLD : TAN, 3, p - 14, q, 28, 15, i === (n + 1) % 4 ? BROWN : PANEL)]), ...S.slice(1).map(([p, q], i) => line(TAN, 2.4, [S[i][0] + 15, S[i][1] + 7], [p, S[i][1] + 7], [p, q + 17])), ...size(who(0, 0, 0, [[-15, 46], [-20, 30]], [[15, 46], [20, 30]], [-9, 9]), 0.42, x, y - 46)];
    },
    // up and down along the way
    trek(t) {
      const f = x => 66 + 22 * sin(x / 21), u = 0.5 - 0.5 * cos(t * 0.5), x = mix(22, 168, u), way = sin(t * 0.5) > 0 ? 1 : -1, up = -cos(x / 21) * way, y = f(x), p = t * 8, a = 8 * up;
      return [curve(GOLD, 3, ...Array.from({ length: 23 }, (_, i) => [8 + i * 8, f(8 + i * 8)])), ...[22, 95, 168].map(q => disc(CREAM, 2.8, q, f(q), 5, PANEL)), ...cross(RED, 3.6, 178, 30, 6), ...size(who(0, 0, 5 * way, [[-14, 48 - a], [-20, 58 - 3 * a]], [[16, 48 - a], [22, 58 - 3 * a]], [-9 * sin(p), 104], [9 * sin(p), 104]), 0.55, x, y - 60)];
    },
    // finds the one question; on cream paper
    found(t) {
      const y = 2 * sin(t * 3), c = '#cf5f41', d = '#26221d';
      return [...who(42, 0, 2, [[28, 52], [34, 66]], [[60, 46], [76, 30 + y]], [33, 52], undefined, c, d), line(d, 4, [76, 30 + y], [86, 22 + y]), disc(d, 3.6, 102, 8 + y, 20, '#f2dcae'), ...hash('#b34526', 3.4, 102, 8 + y, 10), ...[-0.6, 0, 0.6].map(a => line('#b34526', 2.6, [102 + sin(a) * 26, 8 + y - cos(a) * 26], [102 + sin(a) * 32, 8 + y - cos(a) * 32]))];
    },
    // the vase becomes a model of itself
    scanning(t) {
      const u = 0.5 + 0.5 * sin(t * 1.5), y = mix(24, 88, u);
      return [vase(RED, 46, 90, 1.5, RUST), line(GOLD, 3, [16, y], [76, y]), ...cube(TAN, 2.4, 112, 58, 30), vase(GOLD, 112, 80, 0.95, '#0000'), ...dash(TAN, 2, [78, 58], [88, 58], 1)];
    },
    studio(t) {
      const a = t * 1.6, k = max(0, 1 - (t * 0.9 % 1) * 4);
      return [...cube(CREAM, 3, 62, 42, 54), oval(GOLD, 3, 62, 74, 24, 7, BROWN), vase(RED, 62, 74, 0.95 - 0.04 * cos(a), RUST), disc(GOLD, 2, 62 + cos(a) * 22, 74 + sin(a) * 6, 2), ...phone(GOLD, 3, 118, 26, 16, 28, BROWN), line(TAN, 3, [126, 54], [126, 96], [104, 96]), ...flash(118, 40, k)];
    },
    guru(t) {
      const y = 3 * sin(t * 2);
      return [...cube(RED, 3, 44, 58, 32, RUST), ...dash(TAN, 2.2, [80, 50], [96, 40], 2, t * 2), Object.assign(shape(GOLD, 3, BROWN, [94, 26 + y], [102, 10 + y], [144, 10 + y], [144, 42 + y], [102, 42 + y]), {}), disc(CREAM, 2.2, 103, 26 + y, 2), ...hash(CREAM, 3, 124, 26 + y, 9), heart(RED, 2.6 * max(0, sin(t * 2.4)), 128, -8, 7, RUST)];
    },
  });
})();
