/* The figures of Research Repository, PARQR, Poison and Abled_D. Goes after figures.js and project.js.
   Figures work as in project.js: they move while the .live around them is pointed at, or always when there is none. */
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
  const flip = (list, w) => keep(list, s => s.length === 5 ? [s[0], s[1], w - s[2], s[3], s[4]] : [s[0], s[1], s[2].map(p => [w - p[0], p[1]]), s[3]]);
  const size = (list, k, x = 0, y = 0) => keep(list, s => s.length === 5 ? [s[0], s[1] * k, x + s[2] * k, y + s[3] * k, s[4] * k] : [s[0], s[1] * k, s[2].map(p => [x + p[0] * k, y + p[1] * k]), s[3]]);
  const fade = (list, k) => keep(list, s => [s[0], s[1] * max(0, k), ...s.slice(2)]).map(s => k < 0.05 && filled(s) ? closed(s, 'none') : s);
  const line = (c, w, ...p) => [c, w, p];
  const curve = (c, w, ...p) => [c, w, p, true];
  const box = (c, w, x, y, a, b, fill = PANEL) => closed([c, w, [[x, y], [x + a, y], [x + a, y + b], [x, y + b], [x, y]]], fill);
  const ball = (c, w, x, y, r, fill) => closed([c, w, x, y, r], fill || 'none');
  const arc = (c, w, x, y, r, from, to) => [c, w, Array.from({ length: 9 }, (_, i) => { const a = mix(from, to, i / 8); return [x + cos(a) * r, y + sin(a) * r]; }), true];
  const ground = (a, b) => [TAN, 2.6, [[a, 106], [mix(a, b, 0.5), 105], [b, 106]]];
  const doc = (x, y, k = 1, c = CREAM, fill = PANEL) => [closed([c, 2.8, [[x - 8 * k, y - 11 * k], [x + 4 * k, y - 11 * k], [x + 8 * k, y - 6 * k], [x + 8 * k, y + 11 * k], [x - 8 * k, y + 11 * k], [x - 8 * k, y - 11 * k]]], fill), line(c, 2, [x - 4 * k, y - 2 * k], [x + 4 * k, y - 2 * k]), line(c, 2, [x - 4 * k, y + 4 * k], [x + 3 * k, y + 4 * k])];
  const folder = (x, y, k = 1, c = GOLD, fill = BROWN) => [closed([c, 3, [[x - 15 * k, y - 9 * k], [x - 5 * k, y - 9 * k], [x - 2 * k, y - 5 * k], [x + 15 * k, y - 5 * k], [x + 15 * k, y + 11 * k], [x - 15 * k, y + 11 * k], [x - 15 * k, y - 9 * k]]], fill)];
  const lens = (x, y, r = 12, a = 0.8) => [line(GOLD, 4.4, [x + cos(a) * r, y + sin(a) * r], [x + cos(a) * (r + 13), y + sin(a) * (r + 13)]), ball(GOLD, 3.6, x, y, r, '#ecb87322')];
  const tick = (c, w, x, y, s) => line(c, w, [x - s, y], [x - s * 0.3, y + s * 0.7], [x + s, y - s * 0.8]);
  const cross = (c, w, x, y, s) => [line(c, w, [x - s, y - s], [x + s, y + s]), line(c, w, [x + s, y - s], [x - s, y + s])];
  const query = (c, x, y, k = 1) => [curve(c, 3, [x - 6 * k, y - 8 * k], [x - 4 * k, y - 14 * k], [x + 5 * k, y - 14 * k], [x + 6 * k, y - 6 * k], [x, y - 2 * k], [x, y + 4 * k]), ball(c, 3, x, y + 10 * k, 1)];
  const say = (x, y, w, c = GOLD, flipped) => { const d = flipped ? -1 : 1; return [closed([c, 3, [[x - w / 2, y - 22], [x + w / 2, y - 22], [x + w / 2, y], [x + 3 * d, y], [x - 5 * d, y + 9], [x - 5 * d, y], [x - w / 2, y], [x - w / 2, y - 22]]], BROWN), line(c, 2.4, [x - w * 0.3, y - 15], [x + w * 0.3, y - 15]), line(c, 2.4, [x - w * 0.3, y - 8], [x + w * 0.12, y - 8])]; };
  const stride = (x, p, l = 9) => [[x - l * sin(p), 105 - 5 * max(0, cos(p))], [x + l * sin(p), 105 - 5 * max(0, -cos(p))]];
  const swing = p => [[[-7 - 3 * sin(p), 52], [-2 - 7 * sin(p), 66]], [[9 + 3 * sin(p), 52], [6 + 7 * sin(p), 65]]];
  const walk = (c, p) => who(c, 0, 1.5 * abs(cos(p)), 2, ...swing(p), ...stride(0, p));
  // sits on a chair, facing right
  const sit = (c, x, left, right, lean = 2) => [line(TAN, 3.4, [x - 12, 105], [x - 12, 76], [x + 11, 76], [x + 11, 105]), line(TAN, 3.4, [x - 12, 76], [x - 15, 44]), line(c, 4.6, [x, 71], [x + 25, 74], [x + 23, 104], [x + 30, 104]), line(c, 4.6, [x + lean, 34], [x, 71]), line(c, 4.6, [x + lean, 40], ...left), line(c, 4.6, [x + lean, 40], ...right), [CREAM, 4, x + lean * 1.4, 20, 11]];
  const desk = (a, b) => [line(TAN, 3.6, [a, 66], [b, 66]), line(TAN, 3.6, [a + 5, 66], [a + 5, 105]), line(TAN, 3.6, [b - 5, 66], [b - 5, 105])];
  // a laptop seen from the side of the one who types: its back edge at x
  const laptop = (x, c = GOLD) => [line(c, 3.6, [x - 20, 64], [x, 64], [x + 9, 40])];
  const screen = (x, y, w, h, fill = PANEL) => [line(CREAM, 3.2, [x + w / 2, y + h], [x + w / 2, y + h + 9]), box(CREAM, 3.4, x, y, w, h, fill)];
  // in a wheelchair, facing right; a turns the wheels
  const chair = (c, x, a, p = 0) => {
    const hand = [x + 7 * sin(p) + 3, 70 + 4 * cos(p)];
    return [line(TAN, 3.4, [x - 13, 74], [x - 16, 46], [x - 22, 45]), line(TAN, 3.4, [x - 13, 74], [x + 15, 74], [x + 24, 98]), line(c, 4.6, [x - 4, 70], [x + 18, 70], [x + 22, 94], [x + 30, 94]), line(c, 4.6, [x - 2, 33], [x - 4, 70]), [CREAM, 4, x, 19, 11],
      ball(GOLD, 3.8, x - 3, 86, 19), ...[0, 1, 2].map(i => line(GOLD, 2, [x - 3 + cos(a + i * PI / 3) * 17, 86 + sin(a + i * PI / 3) * 17], [x - 3 - cos(a + i * PI / 3) * 17, 86 - sin(a + i * PI / 3) * 17])), ball(GOLD, 3.2, x + 24, 99, 6), line(c, 4.6, [x - 2, 39], [x - 11 + 3 * sin(p), 55], hand)];
  };
  const hex = (x, y, r, c, fill) => closed([c, 2.4, Array.from({ length: 7 }, (_, i) => [x + sin(i * PI / 3) * r, y - cos(i * PI / 3) * r])], fill);
  const card = (x, y, c = GOLD, w = 30, h = 20) => [box(c, 3, x - w / 2, y - h / 2, w, h, BROWN), line(c, 2.2, [x - w * 0.3, y - h * 0.15], [x + w * 0.3, y - h * 0.15]), line(c, 2.2, [x - w * 0.3, y + h * 0.2], [x + w * 0.1, y + h * 0.2])];

  /* ---------- the one who hops over the steps ----------
     At each step they do what it says; x = 0 is the middle of the circle and y = 105 its top. */
  const YELLOW = '#eeb064', hop = { el: document.querySelector('[data-fig=steps]'), items: $$('.track>ol>li,.track [role=tab]'), at: [] };
  const me = (h, lean, l, r, f, g) => who(RED, 0, h, lean, l, r, f, g, YELLOW);
  const ACTS = [
    t => { const x = 5 * sin(t * 2); return [me(0, 9, [[2, 56], [-9, 66]], [[26, 54], [34 + x, 62]], -9, 9), lens(42 + x, 74, 11, 3.9)]; },
    t => { const n = floor(t * 1.6) % 5; return [me(0, 2, [[-14, 50], [-9, 66]], [[17, 42], [28, 30 + 3 * sin(t * 5)]], -9, 7), [0, 1, 2, 3].map(i => box(i % 2 ? GOLD : BLUE, 2.8, 32 + (i % 2) * 17, 8 + floor(i / 2) * 18, 13, 13, i < n ? (i % 2 ? '#8a6330' : '#47697a') : PANEL))]; },
    t => { const g = sin(t * 6) * 2; return [me(0, 0, [[-16, 50], [-9, 64]], [[17, 42], [21, 22]], -8, 9), [curve(GOLD, 3.4, [-5, -10], [-7, -17], [-12, -25], [-8, -36], [0, -39], [8, -36], [12, -25], [7, -17], [5, -10]), line(GOLD, 3, [-5, -7], [5, -7]), ...[-1.1, 0, 1.1].map(q => line(GOLD, 2.8, [sin(q) * 21, -26 - cos(q) * 21], [sin(q) * (28 + g), -26 - cos(q) * (28 + g)]))]]; },
    t => { const x = 6 * sin(t * 4), p = [[24 + x, 50], [38 + x, 84]]; return [me(0, 6, [[8, 58], [24 + x, 56]], [[22, 46], [28 + x, 62]], -10, 8), [closed([GOLD, 3.2, [[20 + x, 34], [29 + x, 30], [43 + x, 74], [42 + x, 88], [34 + x, 78], [20 + x, 34]]], BROWN), line(GOLD, 2.6, [34 + x, 78], [43 + x, 74]), line(CREAM, 2.8, [22, 96], ...p.slice(1).map(q => [q[0], 96]))]]; },
    t => { const q = (t * 0.6) % 1, k = span(q, 0.2, 0.5); return [me(6 * max(0, sin(t * 6)) * (q > 0.5 ? 1 : 0), 0, [[-15, 46], [-22, 30]], [[17, 48], [27, 52]], -9, 9), [box(CREAM, 3.2, 30, 24, 25, 42, PANEL), tick(GOLD, 4 * k, 42, 44, 8), line(CREAM, 2.2, [39, 61], [46, 61])]]; },
  ];
  const place = () => {
    const o = hop.el.getBoundingClientRect(), k = parseFloat(getComputedStyle(document.documentElement).fontSize) * (innerWidth < 700 ? 4.3 : 5) / 105;
    hop.at = hop.items.map(li => { const r = li.querySelector('.dot').getBoundingClientRect(); return [(r.left + r.width / 2 - o.left) / k, (r.top - o.top) / k - 105]; });
    hop.el.setAttribute('viewBox', `0 0 ${(o.width / k).toFixed(1)} ${(o.height / k).toFixed(1)}`);
  };
  function steps(t) {
    const STAY = 2.6, HOP = 0.95, n = ACTS.length, tabs = hop.items[0].matches('[role=tab]');
    let a, b, r, u;
    if (tabs) {                                                  // the steps are tabs: they hop to the one that is open, and stay
      const open = max(0, hop.items.findIndex(el => el.getAttribute('aria-selected') === 'true'));
      if (hop.b === undefined || still.matches) { hop.a = hop.b = open; hop.since = t - HOP; }
      if (hop.a !== hop.b && t - hop.since >= HOP) hop.a = hop.b;
      if (hop.a === hop.b && open !== hop.b) { hop.b = open; hop.since = t; }
      a = hop.a; b = hop.b; u = a === b ? 0 : min(1, (t - hop.since) / HOP); r = t - hop.since - HOP;
    } else {
      const way = [0, 1, 2, 3, 4, 3, 2, 1], q = t % (way.length * (STAY + HOP)), i = floor(q / (STAY + HOP));
      r = q - i * (STAY + HOP); u = max(0, (r - STAY) / HOP); a = way[i]; b = way[(i + 1) % way.length];
    }
    const A = hop.at[a], B = hop.at[b];
    if (hop.on !== (u ? -1 : a)) { hop.on = u ? -1 : a; hop.items.forEach((el, k) => el.classList.toggle('on', k === hop.on)); }
    const low = me(-13, 10, [[-8, 64], [-20, 74]], [[4, 66], [-8, 80]], -9, 9), air = me(4, 5, [[-15, 30], [-27, 18]], [[23, 30], [33, 16]], [[-13, 90], [11, 86]]), from = ACTS[a](t)[0], to = ACTS[b](t)[0];
    let man = !u ? from : u < 0.22 ? blend(from, low, ease(u / 0.22)) : u < 0.5 ? blend(low, air, ease((u - 0.22) / 0.28)) : u < 0.8 ? blend(air, low, ease((u - 0.5) / 0.3)) : blend(low, to, ease((u - 0.8) / 0.2));
    const v = min(1, max(0, (u - 0.2) / 0.6)), down = abs(B[1] - A[1]) > 40, x = mix(A[0], B[0], v) - (down ? 46 * sin(PI * v) : 0), y = mix(A[1], B[1], v) - (down ? 20 : 180) * v * (1 - v);
    const things = ACTS.flatMap((f, k) => move(fade(f(t)[1], !u && k === a ? min(1, max(0, r * 4)) : 0), ...hop.at[k]));
    return [...shift(man, x, y), ...things];
  }

  const FIGS = {
    steps,
    /* ---------- Research Repository ---------- */
    // it must be somewhere in here
    heap(t) {
      const b = 2 * sin(t * 3), up = [0, 1, 2].map(i => { const q = (t * 0.22 + i / 3) % 1; return fade(spin(doc(mix(176, 250 - i * 45, q), 6 - 92 * q + 60 * q * q, 0.9), 3 * q + i, mix(176, 250 - i * 45, q), 6 - 92 * q + 60 * q * q), min(1, 6 * q, 5 * (1 - q))); });
      const pile = [[132, 94, 0], [166, 95, 0.06], [200, 94, -0.05], [234, 95, 0.03], [146, 74, -0.12], [180, 73, 0.1], [215, 74, 0.02], [162, 53, 0.08], [197, 52, -0.14], [180, 32, 0.12]];
      return [...pile.flatMap(([x, y, a], i) => i % 3 === 1 ? spin(doc(x, y - 1, 1.1), a + PI / 2, x, y) : spin(folder(x, y, 1, i % 3 ? CREAM : GOLD, i % 3 ? PANEL : BROWN), a, x, y)), ...up.flat(),
        ...who(RED, 56, 0, 5, [[40, 48], [50, 24 + b]], [[78, 54], [94, 48 + b]], [44, 68]), ...lens(110, 42 + b, 14, 2.8), ...query(GOLD, 36, -4 - b), ...query(TAN, 78, -14 + b, 0.8), ground(20, 262)];
    },
    // the same thing, again and again
    copies(t) { const w = 3 * sin(t * 4), p = t * 5; return [...who(RED, 52, 0, -4, [[60, 54], [74, 60]], [[58, 60], [76, 66]], ...stride(52, p, 7)), ...[0, 1, 2, 3, 4].flatMap(i => doc(84 + w * i * 0.5, 56 - i * 13, 1, i % 2 ? GOLD : CREAM, i % 2 ? BROWN : PANEL))]; },
    // looks at one after the other
    seeker(t) { const c = sin(t * 0.9), x = 66 + 36 * c, way = cos(t * 0.9) > 0, man = [...who(RED, 0, 0, 10, [[2, 56], [-8, 66]], [[26, 54], [32, 64]], ...stride(0, t * 5, 8)), ...lens(38, 78, 11, 3.9)]; return [...[14, 50, 86, 122].flatMap((q, i) => doc(q, 93, 0.95, abs(q - x - (way ? 38 : -38)) < 20 ? GOLD : TAN)), ...move(way ? man : flip(man, 0), x, 0)]; },
    // over the shoulder and gone
    tosser(t) { const k = (t * 0.7) % 1, a = k < 0.3 ? k / 0.3 : max(0, 1 - (k - 0.3) / 0.4), q = max(0, (k - 0.25) / 0.75), x = mix(62, 122, q), y = 8 - 50 * sin(PI * q * 0.62) + 78 * q * q; return [...[[96, 98, 1.4], [118, 95, 0.4], [134, 99, 1.9]].flatMap(([u, v, r]) => spin(doc(u, v, 0.85, TAN), r, u, v)), ...who(RED, 40, 0, -2, [[24, 52], [18, 66]], [[mix(56, 52, a), mix(54, 24, a)], [mix(66, 58, a), mix(62, 6, a)]], [29, 50]), ...fade(spin(doc(x, y, 0.9), 5 * q, x, y), q > 0 ? 1 : 0)]; },
    // each says it to the wall
    backs(t) { const n = (t * 0.6) % 2 < 1; return [...flip(who(RED, 40, 0, 1, [[26, 50], [40, 58]], [[54, 48], [64, 34]], [32, 49]), 92), ...who(CREAM, 88, 0, 1, [[76, 50], [88, 58]], [[102, 48], [112, 34]], [80, 97]), ...fade(say(18, -2, 32, GOLD, true), n ? 1 : 0.35), ...fade(say(124, -2, 32, CREAM), n ? 0.35 : 1)]; },
    // it only has to be plugged in
    plugger(t) { const q = (t * 0.35) % 1, k = span(q, 0.15, 0.35) - span(q, 0.82, 0.95), x = mix(0, 17, k), on = q > 0.34 && q < 0.84; return [...screen(118, 14, 60, 44, on ? '#8a6330' : PANEL), ...(on ? [tick(CREAM, 4.4, 148, 36, 10)] : [line(TAN, 3, [140, 36], [156, 36])]), line(TAN, 3.4, [110, 67], [186, 67]), line(TAN, 3.4, [116, 67], [116, 105]), line(TAN, 3.4, [180, 67], [180, 105]), box(CREAM, 3, 108, 29, 10, 16),
      curve(GOLD, 3.2, [82 + x, 37], [66 + x, 44], [54, 84], [30, 98], [6, 96]), ...who(RED, 46 + x * 0.4, 0, 6, [[60 + x * 0.6, 54], [80 + x, 42]], [[64 + x * 0.6, 48], [82 + x, 37]], [35, 58]), box(GOLD, 3, 80 + x, 30, 10, 14, BROWN), line(GOLD, 2.8, [90 + x, 33], [96 + x, 33]), line(GOLD, 2.8, [90 + x, 41], [96 + x, 41])]; },
    // up the bars
    riser(t) { const q = (t * 0.3) % 1, S = [[22, 105], [55, 84], [88, 60], [121, 32]], i = min(3, floor(q * 4)), r = q * 4 - i, v = i < 3 ? span(r, 0.4, 1) : 0, A = S[i], B = S[min(3, i + 1)], up = i === 3; return [...[1, 2, 3].map(k => box(k === i || (v > 0.5 && k === i + 1) ? GOLD : TAN, 3, S[k][0] - 14, S[k][1], 28, 105 - S[k][1], k === i ? '#8a6330' : PANEL)), ...size(who(RED, 0, 0, 2, [[-15, up ? 30 : 50], [up ? -22 : -9, up ? 10 : 66]], [[17, up ? 30 : 46], [up ? 24 : 26, up ? 8 : 34]], -9, 9), 0.62, mix(A[0], B[0], v), mix(A[1], B[1], v) - 65 - 60 * v * (1 - v))]; },
    // one is enough
    binner(t) { const q = (t * 0.6) % 1, x = mix(58, 112, q), y = 40 - 60 * q + 88 * q * q; return [...who(RED, 36, 0, 3, [[22, 50], [16, 64]], [[54, 46], [64, 40 - 8 * sin(PI * min(1, q * 3))]], [26, 46]), ...fade(spin(doc(x, y, 0.85), 3 * q, x, y), q < 0.92 ? 1 : 0), closed([GOLD, 3.4, [[95, 64], [131, 64], [126, 105], [100, 105], [95, 64]]], PANEL), line(GOLD, 2.4, [107, 73], [109, 97]), line(GOLD, 2.4, [119, 73], [117, 97]), ...doc(22, 20, 0.85, GOLD, BROWN)]; },
    sprint: t => size(run(t, RED, CREAM, 9.5), 0.42, 74, 105),
    // puts the piece where they want it
    arranger(t) { const k = ease(0.5 + 0.5 * sin(t * 1.4)), x = mix(76, 100, k), y = mix(52, 40, k); return [...[[88, 28], [112, 28], [124, 28], [124, 52], [112, 52], [88, 52]].map((p, i, l) => line(TAN, 2.4, p, [p[0] + (i % 3 === 1 ? 0 : 6), p[1]])), box(TAN, 2.4, 86, 26, 40, 40, 'none'), box(GOLD, 3.2, x - 10, y - 6, 26, 26, '#8a6330'), ...who(RED, 44, 0, 4, [[58, 56], [x - 10, y + 12]], [[62, 48], [x - 8, y + 4]], [34, 54])]; },
    // knows this one already
    greeter(t) { const w = 7 * sin(t * 7); return [...who(RED, 40, 0, 0, [[26, 50], [32, 66]], [[56, 34], [62 + w, 12]], [31, 49]), ...flip(who(CREAM, 40, 0, 0, [[26, 50], [32, 66]], [[56, 34], [62 - w, 12]], [31, 49]), 152)]; },
    // hangs a tag on it
    tagger(t) { const k = span((t * 0.4) % 1, 0.1, 0.4) - span((t * 0.4) % 1, 0.85, 1), x = mix(68, 88, k), a = 0.2 * sin(t * 4); return [...folder(122, 62, 2.1), ...who(RED, 40, 0, 4, [[24, 52], [18, 66]], [[58, 50], [x - 8, 56]], [30, 50]), ...spin([closed([RED, 3, [[x - 6, 58], [x, 50], [x + 6, 58], [x + 6, 76], [x - 6, 76], [x - 6, 58]]], BRICK), line(CREAM, 2.2, [x - 2, 66], [x + 3, 66])], a, x, 50)]; },
    // asks for the key, and is let in
    keyer(t) { const q = (t * 0.32) % 1, k = span(q, 0.05, 0.3) - span(q, 0.9, 1), o = span(q, 0.4, 0.5) - span(q, 0.85, 0.95), x = mix(66, 92, k); return [curve(o > 0.4 ? GOLD : CREAM, 4, [108, 46 - 9 * o], [108, 24 - 9 * o], [122, 16 - 9 * o], [136, 24 - 9 * o], [136, o > 0.4 ? 30 : 46]), box(o > 0.4 ? GOLD : CREAM, 3.6, 100, 46, 44, 38, o > 0.4 ? '#8a6330' : PANEL), ball(GOLD, 3.2, 122, 62, 3.4), line(GOLD, 3.2, [122, 66], [122, 74]), ...who(RED, 40, 0, 4, [[24, 52], [18, 66]], [[56, 54], [x - 14, 62]], [30, 50]), ball(GOLD, 3.2, x - 10, 62, 5), line(GOLD, 3.2, [x - 5, 62], [x + 9, 62], [x + 9, 67]), line(GOLD, 3.2, [x + 4, 62], [x + 4, 66])]; },
    // everything flies to its own folder
    sorter(t) { return [...[0, 1, 2].flatMap(i => folder(104 + (i === 1 ? 26 : 0), 22 + i * 32, 0.95, [GOLD, CREAM, RED][i], [BROWN, PANEL, BRICK][i])), ...who(RED, 36, 0, 2, [[22, 50], [16, 64]], [[54, 44], [64, 34 + 5 * sin(t * 5)]], [26, 46]), ...[0, 1, 2].flatMap(i => { const q = (t * 0.45 + i / 3) % 1, x = mix(64, 100 + (i === 1 ? 22 : 0), q), y = mix(30, 20 + i * 32, q) - 26 * q * (1 - q); return fade(doc(x, y, 0.62, [GOLD, CREAM, RED][i]), min(1, 5 * q, 7 * (1 - q))); })]; },
    reader(t) { const b = 2 * sin(t * 2), f = (t * 0.5) % 1; return [...sit(RED, 40, [[50, 58], [66, 54 + b]], [[54, 54], [68, 50 + b]]), closed([GOLD, 3.2, [[60, 40 + b], [74, 46 + b], [88, 40 + b], [88, 58 + b], [74, 64 + b], [60, 58 + b], [60, 40 + b]]], BROWN), line(GOLD, 2.8, [74, 46 + b], [74, 64 + b]), line(CREAM, 2.6, [74, 46 + b], [mix(87, 61, f), 38 + b - 10 * sin(PI * f)], [mix(87, 61, f), 55 + b - 8 * sin(PI * f)], [74, 64 + b])]; },
    // one asks, the other tells
    talkers(t) { const a = (t * 0.5) % 2 < 1, n = 4 * sin(t * 6); return [...who(RED, 32, 0, 1, [[18, 52], [26, 66]], [[48, 50], [60, 44 + (a ? n : 0)]], [23, 41]), ...flip(who(CREAM, 32, 0, 1, [[18, 52], [26, 66]], [[48, 50], [60, 44 + (a ? 0 : n)]], [23, 41]), 148), ...fade(say(54, -4, 34), a ? 1 : 0), ...fade(say(96, -4, 34, CREAM, true), a ? 0 : 1)]; },
    // from far away
    spotter(t) { const a = 4 * sin(t * 1.4); return [...who(RED, 36, 0, 3, [[52, 46], [52, 22 + a * 0.3]], [[56, 44], [56, 24 + a * 0.3]], [26, 46]), box(GOLD, 3.2, 50, 11 + a * 0.3, 14, 12, BROWN), line(GOLD, 2.2, [72, 14 + a], [82, 12 + a]), line(GOLD, 2.2, [72, 20 + a], [80, 21 + a]), ...size([...sit(CREAM, 0, [[14, 58], [28, 60]], [[16, 54], [30, 58 + 2 * sin(t * 9)]]), ...desk(20, 70), ...laptop(48)], 0.52, 98, 50.4)]; },
    seated(t) { const n = 4 * sin(t * 5); return [...sit(RED, 26, [[34, 58], [48, 60]], [[42, 50], [56, 46 + n]]), ...flip(sit(CREAM, 26, [[36, 58], [50, 62]], [[40, 56], [52, 58 - n * 0.5]]), 152), ...card(92, 58, GOLD, 13, 17)]; },
    // walks through it, thinking at every step
    pacer(t) { const x = 66 + 40 * sin(t * 0.7), way = cos(t * 0.7) > 0, man = walk(RED, t * 5); return [...[14, 40, 66, 92, 118].map((q, i) => line(q < x === way ? GOLD : TAN, 3.4, [q - 6, 106], [q + 6, 106])), ...move(way ? man : flip(man, 0), x, 0), ball(TAN, 2.6, x + 15, 2, 2.4), ball(TAN, 2.6, x + 22, -7, 3.6), ...spin([ball(GOLD, 3, x + 38, -22, 9), ...[0, 1, 2, 3, 4, 5].map(i => line(GOLD, 3.4, [x + 38 + cos(i * PI / 3) * 10, -22 + sin(i * PI / 3) * 10], [x + 38 + cos(i * PI / 3) * 14, -22 + sin(i * PI / 3) * 14]))], t, x + 38, -22)]; },
    // a call: they show, the others tell
    caller(t) { const a = (t * 0.5) % 2 < 1, face = (x, y, c) => [box(CREAM, 3.2, x, y, 46, 40), ball(c, 3.4, x + 23, y + 15, 7), curve(c, 3.6, [x + 9, y + 38], [x + 13, y + 28], [x + 23, y + 26], [x + 33, y + 28], [x + 37, y + 38])]; return [...sit(RED, 34, [[44, 58], [60, 60]], [[48, 54], [64, 58 + 2 * sin(t * 10)]]), ...desk(54, 100), ...laptop(84), ...face(114, -10, GOLD), ...face(114, 42, CREAM), ...fade(say(70, 0, 34), a ? 1 : 0), ...fade(say(190, 8, 34, CREAM), a ? 0 : 1)]; },
    // draws it on a big sheet
    sketcher(t) { const q = (t * 0.35) % 1, n = q * 4, L = [[92, 18, 138], [92, 30, 122], [92, 42, 132]], i = min(2, floor(n)), k = min(1, n - i), l = L[i], x = mix(l[0], l[2], k), y = l[1]; return [line(TAN, 3.2, [92, 58], [84, 105]), line(TAN, 3.2, [138, 58], [146, 105]), box(CREAM, 3.4, 80, 4, 70, 54), ...L.slice(0, i + 1).map((m, j) => line(GOLD, 3, [m[0], m[1]], [j < i ? m[2] : max(m[0] + 1, x), m[1]])), line(GOLD, 3.6, [x, y], [x - 11, y + 8]), ...who(RED, 46, 0, 3, [[32, 50], [27, 66]], [[62, 52], [x - 11, y + 8]], [36, 56])]; },
    // not one more
    fedup(t) { const w = 3 * sin(t * 4); return [...[[22, -8], [52, -22], [84, -22]].flatMap(([x, y], i) => [box(CREAM, 3, x + 2, y + 2 * sin(t * 2 + i), 22, 17), line(CREAM, 2.2, [x + 7, y + 8 + 2 * sin(t * 2 + i)], [x + 19, y + 8 + 2 * sin(t * 2 + i)])]), box(GOLD, 3, 116, -8, 24, 19, BROWN), ...cross(RED, 3.6, 128, 1.5, 5), ...who(RED, 80, 0, 0, [[62, 56], [48, 46 + w]], [[98, 56], [112, 46 + w]], [71, 89])]; },
    // ten times: from no to yes
    rating(t) { const n = floor(t * 1.1) % 4, P = [3, 1, 4]; return [box(CREAM, 3.4, 22, -4, 116, 108), ...[0, 1, 2].flatMap(j => [line(CREAM, 2.4, [36, 12 + j * 32], [j === 1 ? 104 : 88, 12 + j * 32]), ...[0, 1, 2, 3, 4].map(i => ball(GOLD, 2.8, 42 + i * 19, 25 + j * 32, 5.4, j < n && P[j] === i ? GOLD : 'none'))])]; },
    // six scales, and how much of each
    scales(t) { return [0, 1, 2, 3, 4, 5].flatMap(i => { const x = 76 + 40 * sin(t * 0.9 + i * 1.7), y = 2 + i * 19; return [line(CREAM, 3, [20, y], [140, y]), line(CREAM, 3, [20, y - 4], [20, y + 4]), line(CREAM, 3, [140, y - 4], [140, y + 4]), ball(GOLD, 3.2, x, y, 5.6, BROWN)]; }); },
    // the story of Roma
    day1(t) { const w = 6 * sin(t * 7); return [...who(RED, 90, 0, 0, [[76, 52], [82, 66]], [[106, 34], [112 + w, 12]], [81, 99]), box(GOLD, 2.8, 86, 48, 8, 10, BROWN), ...who(CREAM, 40, 0, 0, [[24, 34], [18 - w, 12]], [[56, 50], [66, 58]], [31, 49]), ...who(CREAM, 140, 0, 0, [[124, 50], [114, 58]], [[156, 34], [162 + w, 12]], [131, 149]), line(TAN, 2.6, [22, -20], [90, -13], [158, -20]), ...[0, 1, 2, 3, 4, 5].map(i => { const x = 28 + i * 23, y = -19 + 5 * sin(PI * (i + 0.5) / 6.2); return closed([i % 2 ? GOLD : RED, 2.6, [[x, y], [x + 14, y + 0.5], [x + 7, y + 13], [x, y]]], i % 2 ? '#8a6330' : BRICK); })]; },
    day2(t) { const b = 2 * sin(t * 3); return [...sit(RED, 40, [[50, 58], [66, 62]], [[54, 34], [48, 24 + b * 0.6]]), ...desk(60, 146), ...screen(80, 8, 56, 44), ...folder(108, 27, 1, GOLD), ...query(GOLD, 60, -6 + b)]; },
    day3(t) { return [...sit(RED, 36, [[46, 58], [62, 60 + 2 * sin(t * 11)]], [[50, 54], [66, 60 - 2 * sin(t * 11)]]), ...desk(56, 104), ...laptop(86), ...[0, 1, 2].flatMap(i => { const q = (t * 0.35 + i / 3) % 1, x = 98 + 66 * q, y = 36 - 50 * q + (i - 1) * 16 * q; return fade([box(CREAM, 2.8, x - 9, y - 6, 18, 12), line(CREAM, 2.4, [x - 9, y - 6], [x, y + 1], [x + 9, y - 6])], min(1, 6 * q, 5 * (1 - q))); })]; },
    day4(t) { const n = 3 * abs(sin(t * 4)); return [...who(RED, 44, 0, 0, [[28, 52], [44, 58]], [[60, 52], [46, 48]], [36, [54, 105 - n]]), box(CREAM, 3.4, 92, 34, 62, 42), line(CREAM, 3, [92, 34], [123, 58], [154, 34]), ball(RED, 3.4, 154, 34, 12, '#8f2f1f'), closed([CREAM, 2.8, Array.from({ length: 13 }, (_, i) => [154 + 4 * cos(i * PI / 6), 34 + 6 * sin(i * PI / 6)]), true], 'none'), ...arrowClock(24, -4, t)]; },
    day5(t) { const s = 3 * sin(t * 3); return [...who(RED, 48, 0, 1, [[34, 52], [42, 66]], [[64, 50], [78, 42 + s]], [39, 57]), ...flip(who(CREAM, 48, 0, 0, [[32, 52], [22, 42 + s]], [[64, 52], [74, 42 + s]], [39, 57]), 176), ...query(GOLD, 128, -8 + s * 0.6), ...say(56, -6, 34)]; },
    day6(t) { const b = sin(t * 9) * 1.4; return [...sit(RED, 44 + b * 0.3, [[60, 40], [56, 24]], [[62, 36], [54, 14]], 6), ...desk(64, 150), ...[0, 1, 2, 3].flatMap(i => doc(100 + b * 0.3 * i, 58 - i * 7, 0.9, i % 2 ? GOLD : CREAM).slice(0, 1).map(s => closed([s[0], s[1], [[84, 63 - i * 9], [118, 63 - i * 9], [118, 56 - i * 9], [84, 56 - i * 9], [84, 63 - i * 9]]], i % 2 ? BROWN : PANEL))), curve(RED, 3, [36, -4 + b], [44, -12 - b], [50, -3 + b], [58, -13], [64, -5 + b], [72, -12 - b])]; },
    day7(t) { const k = ease(0.5 + 0.5 * sin(t * 1.5)), x = mix(82, 118, k), y = 46; return [...who(RED, 50, 0, 3, [[36, 52], [30, 66]], [[68, 54], [84, 50]], [40, 60]), ...flip(who(CREAM, 50, 0, 3, [[36, 52], [30, 66]], [[68, 54], [84, 50]], [40, 60]), 200), closed([GOLD, 3.2, [[x - 4, y - 14], [x + 4, y - 14], [x + 11, y + 2], [x + 7, y + 11], [x - 7, y + 11], [x - 11, y + 2], [x - 4, y - 14]]], '#8a6330'), curve(DARK, 2.6, [x + 3, y - 3], [x - 3, y - 4], [x - 2, y], [x + 3, y + 2], [x + 2, y + 6], [x - 4, y + 5]), ...doc(200 - x, y + 32, 0.95, CREAM)]; },

    /* ---------- PARQR ---------- */
    // someone types a question, and the one that was asked before comes flying
    asker(t) {
      const q = (t * 0.32) % 1, k = span(q, 0.15, 0.5), b = 2 * sin(t * 2.4), x = mix(186, 104, k), y = mix(34, -14, k) - 40 * k * (1 - k), g = (...l) => line(GOLD, 3.4, ...l.map(p => add(p, 0, b)));
      return [...sit(RED, 36, [[46, 58], [62, 60 + 2 * sin(t * 12)]], [[50, 54], [66, 60 - 2 * sin(t * 12)]]), ...desk(56, 104), ...laptop(86), ...query(GOLD, 58, -6), ...[0, 1, 2, 3].flatMap(i => card(248 + (i % 2) * 5, 95 - i * 20, i === 3 && q > 0.1 ? GOLD : TAN, 36, 17)),
        closed(g([180, 6], [212, 6], [213, 30], [179, 30], [180, 6]), '#3a3029'), g([196, 6], [196, -4]), ball(GOLD, 3, 196, -8 + b, 3.4), ball(CREAM, 2.6, 188, 17 + b, 2.2), ball(CREAM, 2.6, 204, 17 + b, 2.2), closed(g([182, 38], [210, 38], [206, 76], [186, 76], [182, 38]), '#3a3029'), g([181, 44], [170, 52], [172 - 6 * k, 36]), g([211, 44], [224, 52], [231, 40]), line(GOLD, 3.4, [190, 76 + b], [189, 104], [183, 104]), line(GOLD, 3.4, [202, 76 + b], [203, 104], [209, 104]),
        ...fade(card(x, y, CREAM, 38, 23), min(1, q * 8, (1 - q) * 6)), ...fade([tick(GOLD, 4.4, x + 14, y - 14, 7)], q > 0.5 && q < 0.88 ? 1 : 0), ground(14, 276)];
    },
    pupil(t) { return [...sit(RED, 32, [[42, 58], [58, 60 + 2 * sin(t * 11)]], [[46, 54], [62, 60 - 2 * sin(t * 11)]]), closed([GOLD, 3, [[19, 9], [35, 2], [52, 9], [35, 16], [19, 9]]], BROWN), line(GOLD, 2.6, [48, 10], [50 + sin(t * 3), 24]), ...desk(52, 100), ...laptop(82)]; },
    tutor(t) { const p = 4 * sin(t * 4); return [box(CREAM, 3.4, 60, 4, 56, 44), line(GOLD, 2.8, [69, 16], [98, 16]), line(GOLD, 2.8, [69, 26], [106, 26]), line(GOLD, 2.8, [69, 36], [90, 36]), ...who(RED, 32, 0, 2, [[18, 52], [28, 62]], [[48, 46], [60, 32 + p]], [23, 41]), line(TAN, 3, [60, 32 + p], [74, 24 + p]), ball(GOLD, 2.4, 32, 19, 3.6), ball(GOLD, 2.4, 41, 19, 3.6)]; },
    // it rains posts
    flood(t) { const b = 2 * sin(t * 3); return [...[0, 1, 2, 3, 4, 5, 6].flatMap(i => { const q = (t * 0.28 + i * 0.37) % 1, x = 16 + ((i * 47) % 168); return fade(spin(card(x, mix(-46, 84, q), i % 3 ? TAN : GOLD, 26, 17), 0.5 * sin(t * 2 + i), x, mix(-46, 84, q)), min(1, 6 * q, 5 * (1 - q))); }), ...[24, 58, 142, 176].flatMap((x, i) => card(x, 95, i % 2 ? GOLD : TAN, 32, 18)), ...who(RED, 100, 0, 0, [[82, 40], [90, 14 + b]], [[118, 40], [110, 14 - b]], [90, 110]), closed([CREAM, 3, [[62, 12 + b], [100, -14 + b], [138, 12 + b], [62, 12 + b]]], PANEL)]; },
    // the answer is there before the question is finished
    typer(t) { const q = (t * 0.4) % 1, n = floor(q * 5); return [...sit(RED, 34, [[44, 58], [60, 60 + 2 * sin(t * 12)]], [[48, 54], [64, 60 - 2 * sin(t * 12)]]), ...desk(54, 140), ...screen(74, -4, 60, 54), line(CREAM, 3, [82, 6], [82 + 40 * min(1, q * 2.2), 6]), ...[0, 1, 2].map(i => line(GOLD, n > i + 1 ? 4.4 : 0, [82, 18 + i * 10], [114 + (i % 2) * 8, 18 + i * 10]))]; },
    // back again: here is what you missed
    returner(t) { const q = (t * 0.28) % 1, x = mix(8, 58, min(1, q / 0.45)), go = q < 0.45, w = 5 * sin(t * 7); return [...(go ? move(walk(RED, t * 6), x, 0) : who(RED, 58, 0, 2, [[44, 34], [38 + w, 14]], [[74, 50], [86, 42]], [49, 67])), box(CREAM, 3.4, 98, 0, 62, 62), ...[0, 1, 2].flatMap(i => [box(!go && floor(t * 2) % 3 === i ? GOLD : TAN, 2.8, 105, 7 + i * 17, 12, 11, BROWN), line(TAN, 2.6, [123, 12 + i * 17], [150 - i * 6, 12 + i * 17])]), line(TAN, 3, [110, 62], [104, 105]), line(TAN, 3, [148, 62], [154, 105])]; },
    // this one has its answer already
    pointer(t) { const k = (t * 0.7) % 1, p = i => [mix(92, 150, i), 22 - 26 * sin(PI * i)]; return [...who(RED, 30, 0, 2, [[16, 52], [24, 66]], [[48, 46], [62, 34 + 2 * sin(t * 5)]], [21, 39]), ...card(88, 40, CREAM, 34, 26), ...query(CREAM, 88, 70, 0.8), ...card(154, 40, GOLD, 34, 26), tick(GOLD, 4.4, 154, 70, 9), ...[0, 1, 2, 3, 4].map(i => line(GOLD, 3, p((i + k * 0.5) / 5), p((i + k * 0.5 + 0.55) / 5)))]; },
    // many questions, one string, one answer
    bundler(t) { const w = 2 * sin(t * 4); return [...[[-0.2, 104, 44], [0.15, 126, 42], [-0.05, 114, 58], [0.1, 130, 62]].flatMap(([a, x, y], i) => spin(card(x, y, i % 2 ? CREAM : TAN, 34, 22), a, x, y)), curve(RED, 3.8, [84, 52 + w], [100, 58], [118, 53], [136, 58], [150, 50]), curve(RED, 3.4, [150, 50], [158, 40], [164, 52], [150, 50], [160, 62]), ...who(RED, 46, 0, -4 - w * 0.5, [[60, 56], [82, 54 + w]], [[64, 50], [84, 50 + w]], [33, 60])]; },
    // fewer of them
    cheer(t) { const h = 9 * max(0, sin(t * 5)), n = 3 * sin(t * 2); return [box(TAN, 3, 88, 20, 24, 85), box(GOLD, 3, 122, 46 + n, 24, 59 - n, '#8a6330'), line(RED, 3.8, [92, 6], [134, 30 + n]), line(RED, 3.8, [122, 30 + n], [134, 30 + n], [132, 18 + n]), ...who(RED, 42, h, 0, [[26, 30 - h], [20, 8 - h]], [[58, 30 - h], [64, 8 - h]], [[32, 105 - h], [51, 105 - h]])]; },

    /* ---------- Poison ---------- */
    // to good taste
    toast(t) { const a = 0.12 * sin(t * 2.2), y = 4 * sin(t * 2.2); return [...who(RED, 44, 0, -2, [[28, 52], [38, 66]], [[62, 42], [76, 24 - y]], [35, 54]), ...spin([closed([SATIN, 0, [[70, -6 - y], [88, -6 - y], [79, 5 - y], [70, -6 - y]]], '#f2505d'), line(CREAM, 3.2, [64, -14 - y], [94, -14 - y], [79, 6 - y], [64, -14 - y]), line(CREAM, 3.2, [79, 6 - y], [79, 26 - y]), line(CREAM, 3.2, [71, 26 - y], [87, 26 - y]), ball(GOLD, 2.6, 82, -10 - y, 3)], a, 79, 26 - y)]; },
    // a ribbon that turns into a P
    ribbon(t) { const w = i => 5 * sin(t * 3 - i * 0.8); return [...who(CREAM, 46, 3 * abs(sin(t * 1.5)), 4, [[30, 34], [20, 16]], [[66, 36], [82, 20 + 3 * sin(t * 3)]], [[34, 105], [66, 92]]), curve(SATIN, 7, [82, 20 + 3 * sin(t * 3)], [100, -10 + w(1)], [132, -22 + w(2)], [152, 0 + w(3)], [142, 26 + w(4)], [116, 40 + w(5)], [100, 62 + w(6)], [116, 84 + w(7)], [140, 88 + w(8)], [160, 98 + w(9)]), closed([SATIN, 3, [[156, 92 + w(9)], [172, 100 + w(9)], [157, 107 + w(9)], [156, 92 + w(9)]]], SATIN)]; },
    painter(t) { const y = 12 * sin(t * 2.4); return [...['#fde6d3', '#ffffff', '#fddde1', '#fb949c', '#f2505d'].map((c, i) => closed([c, 2, [[92 + i * 15, 4], [105 + i * 15, 4], [105 + i * 15, 88], [92 + i * 15, 88], [92 + i * 15, 4]]], c + (i === 0 ? 'ff' : 'e6'))), ...who(RED, 46, 0, 4, [[32, 54], [40, 64]], [[66, 46], [80, 40 + y]], [36, 56]), line(TAN, 4, [76, 44 + y], [90, 32 + y]), line('#fde6d3', 6, [90, 32 + y], [94, 28 + y]), closed([GOLD, 3, [[30, 60], [48, 56], [52, 66], [40, 74], [30, 70], [30, 60]]], BROWN)]; },
    // the letters want room
    spacer(t) { const k = 5 * (0.5 + 0.5 * sin(t * 1.8)), L = (x, ...p) => line(SATIN, 5, ...p.map(q => [x + q[0], q[1]])); return [L(78 - k, [0, 88], [0, 26], [18, 26], [18, 54], [0, 54]), closed(L(112, [0, 26], [18, 26], [18, 88], [0, 88], [0, 26]), 'none'), L(146 + k, [0, 26], [0, 88]), ...who(RED, 36, 0, 6, [[52, 58], [74 - k, 60]], [[54, 50], [74 - k, 48]], [22, 46])]; },
    // the same look, large and small
    screens(t) { const y = 3 * sin(t * 3); return [...who(RED, 84, 0, 0, [[66, 44], [56, 30 + y]], [[102, 44], [112, 30 - y]], [75, 93]), box(SATIN, 3.4, -6, -8 + y, 62, 42, '#f2505dcc'), line(CREAM, 3.4, [12, 13 + y], [44, 13 + y]), box(CREAM, 3.4, 112, -6 - y, 24, 42, '#fff6ec'), line(SATIN, 3.4, [118, 15 - y], [130, 15 - y])]; },
    // up the ladder with the sign
    hanger(t) { const a = 0.13 * sin(t * 2); return [line(TAN, 3.4, [20, 105], [46, 6]), line(TAN, 3.4, [44, 105], [62, 6]), ...[0, 1, 2, 3, 4].map(i => line(TAN, 3, [24 + i * 5, 90 - i * 19], [47 + i * 3.4, 90 - i * 19])), line(CREAM, 4, [150, 105], [150, -34], [98, -34]), ...spin([line(CREAM, 3, [112, -34], [112, -16]), ball(SATIN, 3.6, 112, 6, 22, '#1b1a17'), line(SATIN, 3.4, [106, 18], [106, -7], [118, -5], [117, 6], [106, 7])], a, 112, -34), ...move(who(RED, 50, 0, 6, [[66, 38], [80, 24]], [[68, 34], [90, 8]], [[42, 90], [54, 71]]), 0, -36)]; },

    /* ---------- Abled_D ---------- */
    // where there is a ramp there is a way
    ramp(t) {
      const q = (t * 0.13) % 1, up = q < 0.5, u = up ? min(1, q / 0.42) : max(0, 1 - (q - 0.5) / 0.42), X = mix(30, 236, u), on = min(1, max(0, (X - 66) / 116)), y = -48 * on, a = X > 60 && X < 186 ? -Math.atan2(48, 116) : 0;
      const man = spin(chair(RED, X, X * 0.055, t * 5), a, X, 105);
      return [closed([CREAM, 3.4, [[96, 105], [96, 93], [122, 93], [122, 81], [148, 81], [148, 69], [174, 69], [174, 57], [284, 57], [284, 105], [96, 105]]], PANEL), line(GOLD, 4.4, [66, 105], [182, 57]), ...move(man, 0, y), ...who(CREAM, 268, 0, 0, [[252, 34], [246 + 5 * sin(t * 6), 12]], [[284, 50], [277, 66]], [259, 277]).map(s => shift([s], 0, -48)[0]), ground(4, 290)];
    },
    mapper(t) { const x = 100 + 14 * sin(t * 1.2), l = [[62, 12], [84, 6], [106, 12], [130, 5], [146, 14], [142, 34], [128, 48], [120, 62], [104, 56], [84, 60], [66, 48], [62, 12]]; return [closed([GOLD, 3.2, l], BROWN), ...[[74, 24], [90, 22], [106, 28], [124, 22], [96, 42], [114, 42]].map(([u, v], i) => hex(u, v, 6 + 2 * sin(t * 2 + i), i % 2 ? AMBER : PALE, i % 2 ? AMBER : PALE)), ...who(RED, 34, 0, 2, [[18, 52], [28, 66]], [[52, 48], [x - 36, 40]], [25, 44])]; },
    stacker(t) { const n = (t * 0.5) % 1, C = ['#5fc0ac', '#c7415c', '#b48ad6', '#f0983c']; return [...C.flatMap((c, i) => Array.from({ length: [2, 5, 3, 4][i] }, (_, j) => box(c, 2.4, 78 + i * 20, 93 - j * 14, 14, 11, c + '88'))), ...who(RED, 38, 0, 5, [[54, 50], [68, mix(64, 34, ease(n))]], [[58, 46], [72, mix(62, 32, ease(n))]], [27, 47]), box('#5fc0ac', 2.4, 72, mix(54, 24, ease(n)), 14, 11, '#5fc0ac88')]; },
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
  function arrowClock(x, y, t) { return [ball(GOLD, 3, x, y, 13), line(GOLD, 2.8, [x, y], [x + sin(t * 3) * 9, y - cos(t * 3) * 9]), line(GOLD, 2.8, [x, y], [x + sin(t / 4) * 6, y - cos(t / 4) * 6])]; }

  /* ---------- drawing them ---------- */
  const cast = $$('[data-fig]').filter(el => FIGS[el.dataset.fig]).map((el, i) => ({ el, fig: FIGS[el.dataset.fig], nodes: [], seen: false, live: el.closest('.live'), time: el === hop.el ? 0.8 : 1.3 + i * 0.37 }));
  // a stroke of no width would still be filled, and a fill stays until another comes
  const show = c => draw(c.el, c.nodes, c.fig(c.time).map(s => filled(s) ? s : closed(s, 'none')));
  if (hop.el) { place(); new ResizeObserver(() => { place(); cast.filter(c => c.el === hop.el).forEach(show); }).observe(hop.el); }
  cast.forEach(show);
  if (still.matches) hop.items.forEach(el => el.addEventListener('click', () => cast.filter(c => c.el === hop.el).forEach(show)));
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
})();
