/* What the pages of four projects (aso, hyperloop, wheelchair, luminai) share: the parts their figures are made of, how the figures are
   set moving, and someone who hops along a row of stops. Goes after figures.js and project.js, before the page's own script.
   Figures work as in project.js: they move while the .live around them is pointed at, or always when there is none. */
window.Stories = (function () {
  'use strict';
  const { CREAM, GOLD, RED, mix, ease, shift, turn, person, closed, blend, draw } = window.Figures;
  const { sin, cos, PI, max, abs, min, floor } = Math;
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const PANEL = '#2b2521', BROWN = '#4a3820', ALERT = '#e0523a', RUST = '#5a2c1f', LILAC = '#a78bd6';

  /* ---------- parts ---------- */
  // see person() in figures.js; the head has a colour of its own
  const who = (colour, x, h, lean, left, right, f, g, head = CREAM) => person(colour, x, h, lean, left, right, f, g).map((s, i) => i === 5 ? [head, ...s.slice(1)] : s);
  const keep = (list, f) => list.map(s => s.fill ? closed(f(s), s.fill) : f(s));
  const move = (list, x, y) => keep(list, s => shift([s], x, y)[0]);
  const spin = (list, a, x, y) => keep(list, s => turn([s], a, x, y)[0]);
  const flip = (list, w) => keep(list, s => s.length === 5 ? [s[0], s[1], w - s[2], s[3], s[4]] : [s[0], s[1], s[2].map(p => [w - p[0], p[1]]), s[3]]);
  const size = (list, k, w = k) => keep(list, s => s.length === 5 ? [s[0], s[1] * w, s[2] * k, s[3] * k, s[4] * k] : [s[0], s[1] * w, s[2].map(p => [p[0] * k, p[1] * k]), s[3]]);
  const paint = (list, c) => keep(list, s => [c, ...s.slice(1)]);
  const gone = list => list.map(s => { const o = [s[0], 0, ...s.slice(2)]; return s.fill ? closed(o, 'none') : o; });
  const when = (on, list) => on ? list : gone(list);
  const line = (c, w, ...p) => [c, w, p];
  const curve = (c, w, ...p) => [c, w, p, true];
  const shape = (c, w, fill, ...p) => closed([c, w, [...p, p[0]]], fill);
  const box = (c, w, x, y, a, b, fill = PANEL) => shape(c, w, fill, [x, y], [x + a, y], [x + a, y + b], [x, y + b]);
  const arc = (c, w, x, y, r, from, to, ry = r) => [c, w, Array.from({ length: 9 }, (_, i) => { const a = mix(from, to, i / 8); return [x + cos(a) * r, y + sin(a) * ry]; }), true];
  const oval = (c, w, x, y, rx, ry = rx, fill) => { const o = [c, w, Array.from({ length: 17 }, (_, i) => { const a = i * PI / 8; return [x + cos(a) * rx, y + sin(a) * ry]; }), true]; return fill ? closed(o, fill) : o; };
  const tick = (c, w, x, y, s) => line(c, w, [x - s, y], [x - s * 0.3, y + s * 0.7], [x + s, y - s * 0.8]);
  const cross = (c, w, x, y, s) => [line(c, w, [x - s, y - s], [x + s, y + s]), line(c, w, [x + s, y - s], [x - s, y + s])];
  // the feet of someone who walks; p says how far
  const stride = (x, p, l = 9) => [[x - l * sin(p), 105 - 5 * max(0, cos(p))], [x + l * sin(p), 105 - 5 * max(0, -cos(p))]];
  const walker = (c, x, p, head) => who(c, x, 1.5 * abs(cos(p)), 2, [[x - 7 - 4 * sin(p), 52], [x - 2 - 9 * sin(p), 66]], [[x + 9 + 4 * sin(p), 52], [x + 6 + 9 * sin(p), 65]], ...stride(x, p), head);
  // a phone, its middle at (x, y)
  const phone = (c, x, y, w = 26, h = 46, fill = PANEL) => [box(c, 3, x - w / 2, y - h / 2, w, h, fill), line(c, 2.4, [x - 3, y + h / 2 - 4], [x + 3, y + h / 2 - 4])];
  // a balloon with a few words, its point at (x, y)
  const says = (c, x, y, w = 40, h = 24, words = 2, fill = BROWN) => [shape(c, 3, fill, [x - w / 2, y - h - 8], [x + w / 2, y - h - 8], [x + w / 2, y - 8], [x + 5, y - 8], [x, y], [x - 3, y - 8], [x - w / 2, y - 8]),
    ...Array.from({ length: words }, (_, i) => line(c, 2.4, [x - w / 2 + 7, y - h + i * 8], [x + w / 2 - (i === words - 1 ? 15 : 7), y - h + i * 8]))];
  const note = (c, x, y, k = 1, a = 0) => spin([closed([c, 2.6 * k, x, y, 4 * k], c), line(c, 2.6 * k, [x + 4 * k, y], [x + 4 * k, y - 17 * k], [x + 12 * k, y - 13 * k])], a, x, y);
  const coin = (c, x, y, r) => [oval(c, 2.8, x, y, r, r, BROWN), curve(c, 2.2, [x + r * 0.35, y - r * 0.4], [x, y - r * 0.6], [x - r * 0.4, y - r * 0.3], [x + r * 0.35, y + r * 0.25], [x, y + r * 0.6], [x - r * 0.4, y + r * 0.4]), line(c, 2, [x, y - r * 0.75], [x, y + r * 0.75])];
  // goes round a list of poses, resting a little in each
  const poses = (list, t, rest = 0.35) => { const q = t % list.length, i = floor(q), u = max(0, (q - i - rest) / (1 - rest)); return blend(list[i], list[(i + 1) % list.length], ease(u)); };

  /* ---------- solids that turn ---------- */
  const G = (1 + Math.sqrt(5)) / 2;
  const near = (pts, d) => pts.flatMap((p, i) => pts.slice(i + 1).map((q, j) => [i, i + 1 + j, Math.hypot(...p.map((v, k) => v - q[k]))])).filter(e => abs(e[2] - d) < 0.01).map(e => e.slice(0, 2));
  const cube = [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => [x, y, z])));
  const ico = [-1, 1].flatMap(a => [-G, G].flatMap(b => [[0, a, b], [a, b, 0], [b, 0, a]]));
  const SOLID = { cube: [cube, near(cube, 2), Math.sqrt(3)], ico: [ico, near(ico, 2), Math.hypot(1, G)] };
  // the edges at the back are thinner
  const solid = (kind, c, w, x, y, r, a, b = 0.4, back = 0.45) => {
    const [pts, edges, d] = SOLID[kind], P = pts.map(([X, Y, Z]) => { const u = X * cos(a) + Z * sin(a), v = Z * cos(a) - X * sin(a); return [x + u * r / d, y + (Y * cos(b) - v * sin(b)) * r / d, v * cos(b) + Y * sin(b)]; });
    return edges.map(([i, j]) => [c, P[i][2] + P[j][2] < 0 ? w * back : w, [P[i].slice(0, 2), P[j].slice(0, 2)]]);
  };

  /* ---------- along the stops ----------
     An <svg data-fig="stops"> beside .halt dots: someone hops from each to the next, and then goes back to the first. */
  function stops(el, k = 4.2) {
    const dots = $$('.halt', el.parentNode);
    let at = [];
    const set = () => {
      const o = el.getBoundingClientRect(), unit = parseFloat(getComputedStyle(document.documentElement).fontSize) * k / 105;
      at = dots.map(d => { const r = d.getBoundingClientRect(); return [(r.left + r.width / 2 - o.left) / unit, (r.top - o.top) / unit - 106]; });
      el.setAttribute('viewBox', `0 0 ${(o.width / unit).toFixed(1)} ${(o.height / unit).toFixed(1)}`);
    };
    set();
    const STAY = 0.95, HOP = 0.75;
    const fig = t => {
      const n = at.length, all = n * STAY + (n - 1) * HOP, back = min(3.2, 0.5 * n), q = t % (all + back), w = 5 * sin(t * 6), down = abs(at[1][0] - at[0][0]) < 20;
      const stand = who(RED, 0, 0, 0, [[-15, 50], [-9, 66]], [[17, 42], [24 + w, 24]], [-8, 9]), low = who(RED, 0, -13, 10, [[-8, 64], [-20, 74]], [[4, 66], [-8, 80]], [-9, 9]), air = who(RED, 0, 4, 5, [[-15, 30], [-27, 18]], [[23, 30], [33, 16]], [[-13, 90], [11, 86]]);
      if (q >= all) {
        const u = ease((q - all) / back), A = at[n - 1], B = at[0], x = mix(A[0], B[0], u), y = mix(A[1], B[1], u);
        return move(down ? air : flip(walker(RED, 0, t * 9), 0), x, y);
      }
      const i = min(n - 1, floor(q / (STAY + HOP))), u = max(0, (q - i * (STAY + HOP) - STAY) / HOP), A = at[i], B = at[min(n - 1, i + 1)], v = min(1, max(0, (u - 0.2) / 0.6));
      const man = !u ? stand : u < 0.2 ? blend(stand, low, u / 0.2) : u < 0.5 ? blend(low, air, (u - 0.2) / 0.3) : u < 0.8 ? blend(air, low, (u - 0.5) / 0.3) : blend(low, stand, (u - 0.8) / 0.2);
      return move(man, mix(A[0], B[0], v), mix(A[1], B[1], v) - 4 * v * (1 - v) * (down ? 10 : 34));
    };
    return { fig, set };
  }

  /* ---------- setting them going ---------- */
  // FIGS: for each data-fig a function of the time and of the element's data-*
  function play(FIGS) {
    const cast = $$('[data-fig]').filter(el => FIGS[el.dataset.fig] || el.dataset.fig === 'stops').map((el, i) => {
      const row = el.dataset.fig === 'stops' && stops(el, +el.dataset.size || undefined);
      return { el, row, fig: row ? row.fig : FIGS[el.dataset.fig], nodes: [], seen: false, live: el.closest('.live'), time: row ? 0 : 1.3 + i * 0.37 };
    });
    const show = c => draw(c.el, c.nodes, c.fig(c.time, c.el.dataset));
    cast.forEach(show);
    const eye = new IntersectionObserver(es => { for (const e of es) cast.find(c => c.el === e.target).seen = e.isIntersecting; });
    const fit = new ResizeObserver(es => { for (const e of es) { const c = cast.find(c => c.el === e.target); c.row.set(); show(c); } });
    cast.forEach(c => { eye.observe(c.el); if (c.row) fit.observe(c.el); });
    let last = 0;
    requestAnimationFrame(function step(ms) {
      requestAnimationFrame(step);
      if (still.matches || ms - last < 80) return;
      const dt = min(200, ms - last) / 1000;
      last = ms;
      for (const c of cast) if (c.seen && (!c.live || c.live.matches(':hover,:focus-within,.open'))) { c.time += dt; show(c); }
    });
  }

  /* ---------- tabs, in boxes as if drawn by hand: gone over twice, and never quite the same ---------- */
  let n = 7;
  const off = k => { n = (n * 16807) % 2147483647; return (n / 2147483647 - 0.5) * 2 * k; };
  const side = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l, p = 1.5 + off(1.5), q = 1.5 + off(1.5), m = off(1.6); return `M${a[0] - x * p + off(0.8)} ${a[1] - y * p + off(0.8)}Q${(a[0] + b[0]) / 2 - y * m} ${(a[1] + b[1]) / 2 + x * m} ${b[0] + x * q + off(0.8)} ${b[1] + y * q + off(0.8)}`; };
  const sketch = el => {
    const h = 40, w = max(60, h * el.offsetWidth / max(1, el.offsetHeight)), c = [[2, 2], [w - 2, 2], [w - 2, h - 2], [2, h - 2]], frame = () => c.map((p, i) => side(p, c[(i + 1) % 4])).join('');
    const svg = (name, inside) => `<svg class="sketch ${name}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${inside}</svg>`;
    el.insertAdjacentHTML('afterbegin', svg('', `<path class="wash" d="M${c.map(p => p.join(' ')).join('L')}Z"/>`) + svg('chalky', `<path class="ink" d="${frame()}"/><path class="ink thin" d="${frame()}"/>`));
  };
  // call it after play(), since a figure behind a closed tab has no size
  const tabs = () => document.querySelectorAll('[role=tablist]').forEach(row => {
    const buttons = [...row.querySelectorAll('[role=tab]')], panels = buttons.map(b => document.getElementById(b.getAttribute('aria-controls')));
    const open = (i, focus) => buttons.forEach((b, j) => {
      b.setAttribute('aria-selected', i === j);
      b.tabIndex = i === j ? 0 : -1;
      panels[j].hidden = i !== j;
      // a prototype loads when its tab is first opened, so that it knows its size
      panels[j].querySelectorAll('iframe').forEach(f => {
        if (i === j && f.dataset.src) { f.src = f.dataset.src; delete f.dataset.src; f.dataset.seen = ''; }
        else if (i === j) f.dataset.seen = '';
        else if (!('seen' in f.dataset) && !f.dataset.src) { f.dataset.src = f.src; f.removeAttribute('src'); }
      });
      if (focus && i === j) b.focus();
    });
    buttons.forEach((b, i) => {
      sketch(b);
      b.addEventListener('click', () => open(i));
      b.addEventListener('keydown', e => {
        const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: buttons.length - 1 }[e.key];
        if (to !== undefined) { e.preventDefault(); open((to + buttons.length) % buttons.length, true); }
      });
    });
    open(max(0, panels.findIndex(p => '#' + p.id === location.hash)));
    // a line where the tabbed part ends
    panels[panels.length - 1].insertAdjacentHTML('afterend', '<div class="fin"></div>');
  });

  return { PANEL, BROWN, ALERT, RUST, LILAC, who, keep, move, spin, flip, size, paint, gone, when, line, curve, shape, box, arc, oval, tick, cross, stride, walker, phone, says, note, coin, poses, solid, play, sketch, tabs };
})();
