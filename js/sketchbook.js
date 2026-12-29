/* What the Hashtag Guru, Are you in Flow?, Emoi and DIY drone kit pages share: parts to draw figures from, the clock that moves them,
   and boards that show one at a time. Goes after figures.js and project.js; each page then calls Sketchbook.play with its own figures.
   A figure moves while the .live around it is pointed at (on a touch screen: near the middle), or always when there is none. */
window.Sketchbook = (function () {
  'use strict';
  const { CREAM, GOLD, RED, TAN, mix, ease, shift, turn, person, closed, draw } = window.Figures;
  const { sin, cos, PI, min, max, abs } = Math;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const PANEL = '#2b2521', BROWN = '#4a3820', INK = '#26221d';

  /* ---------- parts ---------- */
  // see person() in figures.js; the head has a colour of its own
  const who = (x, h, lean, left, right, f, g, colour = RED, head = CREAM) => person(colour, x, h, lean, left, right, f, g).map((s, i) => i === 5 ? [head, ...s.slice(1)] : s);
  const keep = (list, f) => list.map(s => s.fill ? closed(f(s), s.fill) : f(s));
  const move = (list, x, y) => keep(list, s => shift([s], x, y)[0]);
  const spin = (list, a, x, y) => keep(list, s => turn([s], a, x, y)[0]);
  const flip = (list, w) => keep(list, s => s.length === 5 ? [s[0], s[1], w - s[2], s[3], s[4]] : [s[0], s[1], s[2].map(p => [w - p[0], p[1]]), s[3]]);
  const size = (list, k, x = 0, y = 0) => keep(list, s => s.length === 5 ? [s[0], s[1] * k, x + s[2] * k, y + s[3] * k, s[4] * k] : [s[0], s[1] * k, s[2].map(p => [x + p[0] * k, y + p[1] * k]), s[3]]);
  const line = (c, w, ...p) => [c, w, p];
  const curve = (c, w, ...p) => [c, w, p, true];
  const shape = (c, w, fill, ...p) => closed([c, w, [...p, p[0]]], fill);
  const box = (c, w, x, y, a, b, fill = PANEL) => shape(c, w, fill, [x, y], [x + a, y], [x + a, y + b], [x, y + b]);
  const arc = (c, w, x, y, r, from, to, ry = r) => [c, w, Array.from({ length: 9 }, (_, i) => { const a = mix(from, to, i / 8); return [x + cos(a) * r, y + sin(a) * ry]; }), true];
  const oval = (c, w, x, y, rx, ry, fill) => { const s = [c, w, Array.from({ length: 14 }, (_, i) => { const a = i / 13 * 2 * PI; return [x + cos(a) * rx, y + sin(a) * ry]; }), true]; return fill ? closed(s, fill) : s; };
  const disc = (c, w, x, y, r, fill = c) => closed([c, w, x, y, r], fill);
  const fade = (list, k) => keep(list, s => [s[0], s[1] * min(1, max(0, k)), ...s.slice(2)]);      // a thinner line, down to none
  const dash = (c, w, a, b, n, go = 0) => Array.from({ length: n }, (_, i) => { const u = (i + go % 1) / n, v = min(1, u + 0.5 / n); return line(c, w, [mix(a[0], b[0], u), mix(a[1], b[1], u)], [mix(a[0], b[0], v), mix(a[1], b[1], v)]); });
  const tick = (c, w, x, y, s) => line(c, w, [x - s, y], [x - s * 0.3, y + s * 0.7], [x + s, y - s * 0.8]);
  const cross = (c, w, x, y, s) => [line(c, w, [x - s, y - s], [x + s, y + s]), line(c, w, [x + s, y - s], [x - s, y + s])];
  const hash = (c, w, x, y, s) => [line(c, w, [x - s * 0.15, y - s], [x - s * 0.6, y + s]), line(c, w, [x + s * 0.6, y - s], [x + s * 0.15, y + s]), line(c, w, [x - s * 0.8, y - s * 0.38], [x + s * 0.95, y - s * 0.38]), line(c, w, [x - s * 0.95, y + s * 0.38], [x + s * 0.8, y + s * 0.38])];
  const heart = (c, w, x, y, s, fill = BROWN) => closed([c, w, [[x, y + s], [x - s, y], [x - s * 0.95, y - s * 0.7], [x - s * 0.35, y - s * 0.85], [x, y - s * 0.3], [x + s * 0.35, y - s * 0.85], [x + s * 0.95, y - s * 0.7], [x + s, y], [x, y + s]]], fill);
  const star = (c, w, x, y, r, a = 0) => [c, w, Array.from({ length: 11 }, (_, i) => { const q = a + i * PI / 5, k = i % 2 ? r * 0.42 : r; return [x + sin(q) * k, y - cos(q) * k]; })];
  const phone = (c, w, x, y, a, b, fill = PANEL) => [box(c, w, x, y, a, b, fill), line(c, w * 0.8, [x + a * 0.4, y + b * 0.9], [x + a * 0.6, y + b * 0.9])];
  const page = (c, x, y, a, b, n = 4, w = 2.8) => [shape(c, w, PANEL, [x, y], [x + a * 0.68, y], [x + a, y + b * 0.22], [x + a, y + b], [x, y + b]), line(c, w * 0.8, [x + a * 0.68, y], [x + a * 0.68, y + b * 0.22], [x + a, y + b * 0.22]), ...Array.from({ length: n }, (_, i) => line(CREAM, w * 0.75, [x + a * 0.18, y + b * (0.34 + i * 0.54 / n)], [x + a * (i % 2 ? 0.66 : 0.82), y + b * (0.34 + i * 0.54 / n)]))];
  const waves = (c, w, x, y, a, t, n = 3, r = 9, wide = 0.6) => Array.from({ length: n }, (_, i) => arc(c, w * (((t * 1.6) % (n + 1)) > i ? 1 : 0.35), x, y, r * (i + 1), a - wide, a + wide));
  const bubble = (c, w, x, y, a, b, tail = -1, fill = PANEL) => shape(c, w, fill, [x - a, y - b], [x + a, y - b], [x + a, y + b], [x + tail * a * 0.3 + 5, y + b], [x + tail * a * 0.75, y + b + 9], [x + tail * a * 0.3 - 5, y + b], [x - a, y + b]);
  const stride = (x, p, l = 9) => [[x - l * sin(p), 105 - 5 * max(0, cos(p))], [x + l * sin(p), 105 - 5 * max(0, -cos(p))]];
  // a face at (x, y): happy 1 … sad -1
  const face = (c, w, x, y, r, mood = 1, eyes = 1) => [[c, w, x, y, r], line(c, w, [x - r * 0.38, y - r * 0.25], [x - r * 0.38, y - r * 0.25 + r * 0.2 * eyes]), line(c, w, [x + r * 0.38, y - r * 0.25], [x + r * 0.38, y - r * 0.25 + r * 0.2 * eyes]), curve(c, w, [x - r * 0.45, y + r * 0.35 - r * 0.12 * mood], [x - r * 0.2, y + r * 0.35 + r * 0.18 * mood], [x + r * 0.2, y + r * 0.35 + r * 0.18 * mood], [x + r * 0.45, y + r * 0.35 - r * 0.12 * mood])];
  // a head seen from the front, with the points a camera follows
  const mesh = (x, y, k, t, mood = 0.5, lines = GOLD) => {
    const p = (a, b) => [x + a * k, y + b * k], m = mood * 4, e = t % 3.4 > 3.2 ? 1 : 4, out = [];
    out.push(closed(curve(CREAM, 3.2, p(0, -50), p(28, -46), p(38, -20), p(36, 8), p(26, 34), p(10, 49), p(-10, 49), p(-26, 34), p(-36, 8), p(-38, -20), p(-28, -46), p(0, -50)), PANEL));
    const P = [[0, -38], [22, -34], [31, -12], [18, -22], [0, -20], [16, 6], [28, 14], [0, 14], [13, 29 - m], [0, 40]], L = [[0, 1], [1, 2], [1, 3], [3, 2], [0, 4], [4, 3], [3, 5], [2, 5], [2, 6], [5, 6], [4, 7], [7, 5], [5, 8], [6, 8], [7, 8], [8, 9], [6, 9]];
    for (const s of [1, -1]) {
      for (const [a, b] of L) if (s > 0 || P[a][0] || P[b][0]) out.push(line(lines, 1.5, p(P[a][0] * s, P[a][1]), p(P[b][0] * s, P[b][1])));
      out.push(oval(CREAM, 2.6, ...p(s * 15, -10), 8 * k, e * k), curve(CREAM, 2.6, p(s * 7, -20), p(s * 16, -23 - m * 0.4), p(s * 25, -18)));
    }
    P.forEach((q, i) => { if ((t * 5 | 0) % 10 !== i) out.push(disc(lines, 1, ...p(...q), 1.5)); if (q[0]) out.push(disc(lines, 1, ...p(-q[0], q[1]), 1.5)); });
    out.push(curve(CREAM, 2.8, p(-13, 28 - m), p(-6, 29 + m), p(6, 29 + m), p(13, 28 - m)));
    return out;
  };
  // a quadcopter; (x, y) is the middle of its body
  const drone = (x, y, k, t, tilt = 0, c = GOLD) => {
    const r = 6 + 13 * abs(cos(t * 21)), q = 6 + 13 * abs(sin(t * 21)), L = (w, ...p) => line(c, w, ...p.map(([a, b]) => [x + a * k, y + b * k]));
    return spin([L(3.4, [-12, -1], [-36, -9]), L(3.4, [12, -1], [36, -9]), L(3, [-36, -5], [-36, -16]), L(3, [36, -5], [36, -16]),
      oval(CREAM, 2.4, x - 36 * k, y - 17 * k, r * k, 3 * k), oval(CREAM, 2.4, x + 36 * k, y - 17 * k, q * k, 3 * k),
      shape(c, 3.2, BROWN, ...[[-15, -6], [-8, -11], [8, -11], [15, -6], [13, 5], [-13, 5]].map(([a, b]) => [x + a * k, y + b * k])),
      L(2.8, [-9, 5], [-14, 16], [-18, 16]), L(2.8, [9, 5], [14, 16], [18, 16]), disc(RED, 2, x, y + 8 * k, 3 * k, '#5a2c1f')], tilt, x, y);
  };
  // a WiFi beacon standing at (x, y)
  const beacon = (x, y, k = 1, c = TAN) => closed([c, 3 * min(1, k + 0.2), [[x - 8 * k, y], [x - 8 * k, y - 13 * k], [x - 5 * k, y - 20 * k], [x, y - 22 * k], [x + 5 * k, y - 20 * k], [x + 8 * k, y - 13 * k], [x + 8 * k, y], [x - 8 * k, y]]], '#3a3029');
  const pad = (c, x, y, k = 1, a = 0) => spin([closed(curve(c, 3 * k, [x - 14 * k, y - 7 * k], [x + 14 * k, y - 7 * k], [x + 20 * k, y + 2 * k], [x + 19 * k, y + 10 * k], [x + 13 * k, y + 9 * k], [x + 8 * k, y + 3 * k], [x - 8 * k, y + 3 * k], [x - 13 * k, y + 9 * k], [x - 19 * k, y + 10 * k], [x - 20 * k, y + 2 * k], [x - 14 * k, y - 7 * k]), BROWN), line(CREAM, 2.2 * k, [x - 14 * k, y - 1 * k], [x - 7 * k, y - 1 * k]), line(CREAM, 2.2 * k, [x - 10.5 * k, y - 4.5 * k], [x - 10.5 * k, y + 2.5 * k]), disc(RED, 1.6 * k, x + 8 * k, y - 2 * k, 1.6 * k), disc(RED, 1.6 * k, x + 13 * k, y + 0.5 * k, 1.6 * k)], a, x, y);

  /* ---------- moving them ---------- */
  function play(figures) {
    const cast = $$('[data-fig]').filter(el => figures[el.dataset.fig]).map((el, i) => ({ el, fig: figures[el.dataset.fig], nodes: [], seen: false, live: el.closest('.live'), time: 1.3 + i * 0.37 }));
    // a figure may have more or fewer strokes from one moment to the next
    const show = c => { const s = c.fig(c.time); draw(c.el, c.nodes, s); c.nodes.forEach((n, i) => { n.style.display = i < s.length && s[i][1] > 0.05 ? '' : 'none'; if (s[i] && !s[i].fill) n.style.fill = ''; }); };
    cast.forEach(show);
    const eye = new IntersectionObserver(es => { for (const e of es) cast.find(c => c.el === e.target).seen = e.isIntersecting; });
    cast.forEach(c => eye.observe(c.el));
    let last = 0;
    requestAnimationFrame(function step(ms) {
      requestAnimationFrame(step);
      if (still.matches || ms - last < 80) return;
      const dt = min(200, ms - last) / 1000;
      last = ms;
      for (const c of cast) if (c.seen && (!c.live || c.live.matches(':hover,:focus-within,.open'))) { c.time += dt; show(c); }
    });
  }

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

  /* ---------- the steps of the process: circles drawn by hand, and someone who sits on the open one ---------- */
  function stages(row) {
    const chair = $('[data-fig=sitting]', row), rounds = $$('b', row), seat = { at: [[0, 0]], from: 0, to: 0, u: 1, was: 0 };
    const slip = (i, k) => k * sin(i * 12.9898 + 4.1);                 // the same small slips each time
    const ink = (el, name, w, h, d, wash = '') => el.insertAdjacentHTML('afterbegin', `<svg class="drawn ${name}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${wash && `<path class="wash" d="${wash}"/>`}<path class="ink" d="${d}"/></svg>`);
    const loop = (n, r) => Array.from({ length: 21 }, (_, i) => { const a = slip(n, 3) + i * 0.33, k = r + slip(n * 7 + i, 1.5) + (i > 18 ? 2 : 0); return `${i ? 'L' : 'M'}${(50 + cos(a) * k).toFixed(1)} ${(50 + sin(a) * k).toFixed(1)}`; }).join('');
    rounds.forEach((b, i) => ink(b, 'o', 100, 100, loop(i + 1, 46), loop(i + 9, 44)));
    $$('button+button', row).forEach((b, i) => ink(b, 'joint', 100, 10, `M0 ${5 + slip(i, 2)}Q25 ${5 + slip(i + 3, 5)} 50 5T100 ${5 + slip(i + 5, 2)}`));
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
    return sitting;
  }

  return { PANEL, BROWN, INK, who, keep, move, spin, flip, size, line, curve, shape, box, arc, oval, disc, fade, dash, tick, cross, hash, heart, star, phone, page, waves, bubble, stride, face, mesh, drone, beacon, pad, play, stages };
})();
