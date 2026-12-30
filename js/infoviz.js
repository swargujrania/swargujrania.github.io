/* The figures of Abled_D. Goes after figures.js and project.js.
   They move while the .live around them is pointed at, or always when there is none. */
(function () {
  'use strict';
  const { CREAM, GOLD, RED, TAN, DARK, mix, ease, span, add, shift, turn, run, person, closed, blend, draw } = window.Figures;
  const { sin, cos, PI, max, abs, min, floor } = Math;
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const PANEL = '#2b2521', BROWN = '#4a3820', BRICK = '#5a2c1f', BLUE = '#8cc4de', SATIN = '#f2505d', PALE = '#fbd9b0', AMBER = '#f0a03c';

  /* ---------- parts; the ground is y = 105 ---------- */
  const filled = s => typeof s.fill === 'string';            // every array has a fill of its own, the function
  const keep = (list, f) => list.map(s => filled(s) ? closed(f(s), s.fill) : f(s));
  const who = (c, x, h, lean, left, right, f, g, head = CREAM) => person(c, x, h, lean, left, right, f, g).map((s, i) => i === 5 ? [head, ...s.slice(1)] : s);
  const move = (list, x, y) => keep(list, s => shift([s], x, y)[0]);
  const spin = (list, a, x, y) => keep(list, s => turn([s], a, x, y)[0]);
  const line = (c, w, ...p) => [c, w, p];
  const curve = (c, w, ...p) => [c, w, p, true];
  const box = (c, w, x, y, a, b, fill = PANEL) => closed([c, w, [[x, y], [x + a, y], [x + a, y + b], [x, y + b], [x, y]]], fill);
  const ball = (c, w, x, y, r, fill) => closed([c, w, x, y, r], fill || 'none');
  const ground = (a, b) => [TAN, 2.6, [[a, 106], [mix(a, b, 0.5), 105], [b, 106]]];
  const tick = (c, w, x, y, s) => line(c, w, [x - s, y], [x - s * 0.3, y + s * 0.7], [x + s, y - s * 0.8]);
  const chair = (c, x, a, p = 0) => {
    const hand = [x + 7 * sin(p) + 3, 70 + 4 * cos(p)];
    return [line(TAN, 3.4, [x - 13, 74], [x - 16, 46], [x - 22, 45]), line(TAN, 3.4, [x - 13, 74], [x + 15, 74], [x + 24, 98]), line(c, 4.6, [x - 4, 70], [x + 18, 70], [x + 22, 94], [x + 30, 94]), line(c, 4.6, [x - 2, 33], [x - 4, 70]), [CREAM, 4, x, 19, 11],
      ball(GOLD, 3.8, x - 3, 86, 19), ...[0, 1, 2].map(i => line(GOLD, 2, [x - 3 + cos(a + i * PI / 3) * 17, 86 + sin(a + i * PI / 3) * 17], [x - 3 - cos(a + i * PI / 3) * 17, 86 - sin(a + i * PI / 3) * 17])), ball(GOLD, 3.2, x + 24, 99, 6), line(c, 4.6, [x - 2, 39], [x - 11 + 3 * sin(p), 55], hand)];
  };
  const hex = (x, y, r, c, fill) => closed([c, 2.4, Array.from({ length: 7 }, (_, i) => [x + sin(i * PI / 3) * r, y - cos(i * PI / 3) * r])], fill);

  const FIGS = {
    pourer(t) { const a = 0.1 * sin(t * 2.5); return [...who(RED, 38, 0, 2, [[56, 40], [74, 30]], [[58, 36], [76, 22]], [28, 48]), ...spin([closed([GOLD, 3.2, [[72, 6], [98, 14], [90, 38], [68, 30], [72, 6]]], BROWN)], a, 82, 22), ...[0, 1, 2, 3].map(i => { const q = (t * 0.9 + i / 4) % 1; return hex(100 + 22 * q, 22 + 50 * q * q + 8 * q, 5 * min(1, 6 * (1 - q)), i % 4 ? PALE : AMBER, i % 4 ? PALE : AMBER); }), ...[[112, 88], [122, 96], [132, 88], [118, 80], [128, 80]].map(([x, y], i) => hex(x, y, 6, i === 1 ? AMBER : PALE, i === 1 ? AMBER : PALE)), line(CREAM, 3.6, [102, 66], [106, 105], [140, 105], [144, 66])]; },
    spinner(t) { const a = t * 0.5; return [...Array.from({ length: 9 }, (_, i) => { const q = a + i * PI * 2 / 9, r = [44, 28, 36, 50, 30, 40, 26, 46, 34][i], d = 0.27, X = 122, Y = 48, P = (z, s) => [X + cos(z) * s, Y + sin(z) * s]; return closed([PALE, 2.4, [P(q - d, 14), P(q - d, r), P(q, r + 1.5), P(q + d, r), P(q + d, 14), P(q - d, 14)]], i % 3 ? '#8a6330' : '#b8792c'); }), ...who(RED, 38, 0, 4, [[52, 54], [66, 46 + 7 * sin(t * 4)]], [[56, 48], [70, 38 + 7 * sin(t * 4)]], [28, 48])]; },
    // everyone, and all of them different
    everyone(t) {
      const w = i => 5 * sin(t * 5 + i), h = 7 * max(0, sin(t * 5));
      return [...who(CREAM, 40, 0, 0, [[24, 50], [30, 66]], [[56, 34], [62 + w(0), 12]], [31, 49]), line(GOLD, 3.4, [30, 66], [14 + w(1), 104]),
        ...chair(RED, 100, t, 1), line(RED, 4.6, [98, 39], [112, 26], [118 + w(2), 6]),
        ...who(GOLD, 166, h, 0, [[150, 32 - h], [144, 10 - h]], [[182, 32 - h], [188, 10 - h]], [[156, 105 - h], [175, 105 - h]]),
        line(TAN, 3.6, [204, 50], [198, 105]), line(TAN, 3.6, [198, 52], [210, 50]), ...who(RED, 218, 0, 0, [[206, 44], [203, 62]], [[234, 34], [240 + w(3), 12]], [[214, 105], [222, 90]]),
        line(CREAM, 4.6, [276, 78], [269, 105], [275, 105]), line(CREAM, 4.6, [276, 78], [285, 105], [291, 105]), line(CREAM, 4.6, [276, 54], [276, 78]), line(CREAM, 4.6, [276, 59], [264, 46], [260 - w(4), 32]), line(CREAM, 4.6, [276, 59], [290, 68], [296, 76]), ball(CREAM, 4, 276, 42, 10),
        ...who(CREAM, 326, 0, 0, [[312, 50], [308, 66]], [[340, 50], [348, 62]], [317, 335]), line(RED, 5, [319, 14], [336, 14]), line(TAN, 3.4, [348, 62], [362, 86]), ...(p => [line(GOLD, 4.4, [366 + p, 86], [396 + p, 84]), line(GOLD, 4, [370 + p, 87], [369, 105]), line(GOLD, 4, [392 + p, 86], [393, 105]), line(GOLD, 4.4, [396 + p, 84], [402 + p, 74]), ball(GOLD, 3.8, 406 + p, 70, 6), curve(GOLD, 3.6, [366 + p, 86], [359 + p, 76], [355 + p + w(5) * 0.6, 68])])(0), ground(6, 420)];
    },
  };

  /* ---------- drawing them ---------- */
  const cast = $$('[data-fig]').filter(el => FIGS[el.dataset.fig]).map((el, i) => ({ el, fig: FIGS[el.dataset.fig], nodes: [], seen: false, live: el.closest('.live'), time: 1.3 + i * 0.37 }));
  // a stroke of no width would still be filled, and a fill stays until another comes
  const show = c => draw(c.el, c.nodes, c.fig(c.time).map(s => filled(s) ? s : closed(s, 'none')));
  cast.forEach(show);
  const eye = new IntersectionObserver(es => { for (const e of es) cast.find(c => c.el === e.target).seen = e.isIntersecting; }, { rootMargin: '60px' });
  cast.forEach(c => eye.observe(c.el));
  let last = 0;
  requestAnimationFrame(function tick(ms) {
    requestAnimationFrame(tick);
    if (still.matches || ms - last < 80) return;
    const dt = min(200, ms - last) / 1000;
    last = ms;
    for (const c of cast) if (c.seen && (!c.live || c.live.matches(':hover,:focus-within,.open'))) { c.time += dt; show(c); }
  });

  /* ---------- boxes for the tabs, as if drawn by hand: gone over twice, and never quite the same ---------- */
  let seed = 7;
  const off = k => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647 - 0.5) * 2 * k; };
  const pen = p => p.map(v => v.toFixed(1)).join(' ');
  // one side, a little bowed and a little too long
  const side = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l, p = 1.5 + off(1.5), q = 1.5 + off(1.5), m = off(1.6); return `M${pen([a[0] - x * p + off(0.8), a[1] - y * p + off(0.8)])}Q${pen([(a[0] + b[0]) / 2 - y * m, (a[1] + b[1]) / 2 + x * m, b[0] + x * q + off(0.8), b[1] + y * q + off(0.8)])}`; };
  const outline = b => {
    const w = b.offsetWidth || 160, h = b.offsetHeight || 40, c = [[2, 2], [w - 2, 2], [w - 2, h - 2], [2, h - 2]];
    const frame = () => c.map((p, i) => side(p, c[(i + 1) % 4])).join('');
    b.insertAdjacentHTML('afterbegin', `<svg class="drawn o" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path class="wash" d="M${c.map(p => pen(p.map(v => v + off(1)))).join('L')}Z"/><path class="ink" d="${frame()}"/><path class="ink thin" d="${frame()}"/></svg>`);
  };
  $$('.picks:not(.sub) [role=tab]').forEach(outline);           // while they can still be measured

  /* ---------- one of several boards at a time ---------- */
  $$('.picks').forEach(row => {
    const tabs = $$('[role=tab]', row);
    const open = (i, focus) => tabs.forEach((b, j) => {
      b.setAttribute('aria-selected', i === j);
      b.tabIndex = i === j ? 0 : -1;
      document.getElementById(b.getAttribute('aria-controls')).hidden = i !== j;
      if (focus && i === j) b.focus();
    });
    tabs.forEach((b, i) => {
      b.addEventListener('click', () => open(i));
      b.addEventListener('keydown', e => {
        const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (to !== undefined) { e.preventDefault(); open((to + tabs.length) % tabs.length, true); }
      });
    });
    open(0);
  });

  /* ---------- the films play while they are on screen ---------- */
  $$('.viz-film:has(video)').forEach(el => {
    const film = el.querySelector('video'), hold = el.querySelector('.hold');
    let held = still.matches, seen = false;
    const roll = () => {
      if (!film.src) film.src = film.dataset.src;
      hold.textContent = held ? 'Play' : 'Pause';
      if (seen && !held) film.play().catch(() => {}); else film.pause();
    };
    const flick = () => { held = !held; seen = true; roll(); };
    hold.textContent = held ? 'Play' : 'Pause';
    [film, hold].forEach(x => x.addEventListener('click', flick));
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !held || film.src) roll(); }, { threshold: 0.35 }).observe(film);
  });

  // how old the data is, whenever the page is read
  $$('[data-since]').forEach(el => { el.textContent = new Date().getFullYear() - el.dataset.since; });
})();
