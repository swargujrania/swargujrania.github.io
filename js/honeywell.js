/* The Hierarchical Alarms page only: its figures, the eight levels, and the tabs. Goes after figures.js and project.js.
   Figures work as in project.js: they move while the .live around them is pointed at, or always when there is none. */
(function () {
  'use strict';
  const { CREAM, GOLD, RED, TAN, DARK, WIRE, mix, ease, span, shift, turn, run, person, closed, blend, draw } = window.Figures;
  const { sin, cos, PI, max, abs, min, floor } = Math;
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const $ = (s, el = document) => el.querySelector(s);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const PANEL = '#2b2521', BROWN = '#4a3820', ALERT = '#e0523a';

  /* ---------- parts ---------- */
  // see person() in figures.js; the head has a colour of its own
  const who = (colour, x, h, lean, left, right, f, g, head = CREAM) => person(colour, x, h, lean, left, right, f, g).map((s, i) => i === 5 ? [head, ...s.slice(1)] : s);
  const keep = (list, f) => list.map(s => s.fill ? closed(f(s), s.fill) : f(s));
  const move = (list, x, y) => keep(list, s => shift([s], x, y)[0]);
  const spin = (list, a, x, y) => keep(list, s => turn([s], a, x, y)[0]);
  const flip = (list, w) => keep(list, s => s.length === 5 ? [s[0], s[1], w - s[2], s[3], s[4]] : [s[0], s[1], s[2].map(p => [w - p[0], p[1]]), s[3]]);
  const size = (list, k) => keep(list, s => s.length === 5 ? [s[0], s[1] * k, s[2] * k, s[3] * k, s[4] * k] : [s[0], s[1] * k, s[2].map(p => [p[0] * k, p[1] * k]), s[3]]);
  const box = (c, w, x, y, a, b, fill = PANEL) => closed([c, w, [[x, y], [x + a, y], [x + a, y + b], [x, y + b], [x, y]]], fill);
  const line = (c, w, ...p) => [c, w, p];
  const arc = (c, w, x, y, r, from, to) => [c, w, Array.from({ length: 7 }, (_, i) => { const a = mix(from, to, i / 6); return [x + cos(a) * r, y + sin(a) * r]; }), true];
  const gone = s => s.map(l => { const o = [l[0], 0, ...l.slice(2)]; return l.fill ? closed(o, 'none') : o; });
  // a bell that hangs from (x, y), swung by a
  const bell = (c, x, y, k, a = 0, fill = BROWN) => spin([closed([c, 3, [[x - 11 * k, y + 21 * k], [x - 8 * k, y + 15 * k], [x - 7.5 * k, y + 6 * k], [x - 4 * k, y + k], [x + 4 * k, y + k], [x + 7.5 * k, y + 6 * k], [x + 8 * k, y + 15 * k], [x + 11 * k, y + 21 * k], [x - 11 * k, y + 21 * k]]], fill), [c, 2.6, x, y + 24.5 * k, 2.2 * k]], a, x, y);
  // the cap of the security staff, for a head at (x, y); it looks to the right
  const cap = (x, y, c = GOLD, fill = BROWN) => [closed([c, 3, [[x - 12, y - 4], [x - 11, y - 13], [x - 2, y - 17], [x + 9, y - 14], [x + 11, y - 5], [x - 12, y - 4]]], fill), line(c, 3.4, [x + 9, y - 5], [x + 19, y - 3])];
  const stride = (x, p, l = 9) => [[x - l * sin(p), 105 - 5 * max(0, cos(p))], [x + l * sin(p), 105 - 5 * max(0, -cos(p))]];
  const tick = (c, w, x, y, s) => line(c, w, [x - s, y], [x - s * 0.3, y + s * 0.7], [x + s, y - s * 0.8]);

  /* ---------- the eight levels, as steps ---------- */
  const rise = { el: $('[data-fig=levels]'), items: $$('.levels li'), at: [], from: 0, to: 0, u: 1, wait: 0, way: 1, chosen: false, was: 0 };
  function setRise() {
    const o = rise.el.getBoundingClientRect(), k = parseFloat(getComputedStyle(document.documentElement).fontSize) * (innerWidth < 700 ? 4.1 : 4.8) / 105;
    // on a phone the steps are wide and lie on top of each other: there is room to stand on the left of each
    rise.at = rise.items.map(li => { const r = $('button', li).getBoundingClientRect(); return [((innerWidth < 700 ? r.left + r.height * 0.28 : r.left + r.width / 2) - o.left) / k, (r.top - o.top) / k - 106]; });
    rise.el.setAttribute('viewBox', `0 0 ${(o.width / k).toFixed(1)} ${(o.height / k).toFixed(1)}`);
    // a definition is read inside its step; when one of them has no room there, they are all read below the steps
    const box = rise.el.closest('.levels');
    box.classList.remove('below');
    box.classList.toggle('below', innerWidth < 700 || rise.items.some(li => $('.def', li).getBoundingClientRect().bottom > li.getBoundingClientRect().bottom - 4));
  }
  function pick(i) {
    if (i === rise.to) return;
    rise.from = rise.to; rise.to = i; rise.u = 0; rise.wait = 0;
    if (still.matches) rise.u = 1;
    tell();
  }
  function tell() {
    const li = rise.items[rise.to];
    rise.items.forEach(l => l.classList.toggle('on', l === li));
    $('.meaning b').textContent = $('button span', li).textContent;
    $('.meaning span').textContent = $('.def', li).textContent;
  }
  function levels(t) {
    const dt = min(0.2, max(0, t - rise.was));
    rise.was = t;
    if (rise.u < 1) rise.u = min(1, rise.u + dt / 0.85);
    else if (!rise.chosen && (rise.wait += dt) > 2.3) {          // goes up to the world and down again, until someone picks a level
      const n = rise.items.length - 1;
      if (rise.to === n) rise.way = -1; else if (rise.to === 0) rise.way = 1;
      pick(rise.to + rise.way);
    }
    const w = 4 * sin(t * 4);
    return leap(who(RED, 0, 0, 0, [[-15, 50], [-9, 66]], [[17, 42], [24 + w, 24]], [-8, 9]), rise.at[rise.from], rise.at[rise.to], rise.u);
  }
  // from A to B in the time u, 0 to 1; `stand` is the pose before and after
  function leap(stand, A, B, u) {
    const v = min(1, max(0, (u - 0.22) / 0.56)), low = who(RED, 0, -13, 10, [[-8, 64], [-20, 74]], [[4, 66], [-8, 80]], [-9, 9]), air = who(RED, 0, 4, 5, [[-15, 30], [-27, 18]], [[23, 30], [33, 16]], [[-13, 90], [11, 86]]);
    let man = u >= 1 ? stand : u < 0.22 ? blend(stand, low, ease(u / 0.22)) : u < 0.5 ? blend(low, air, ease((u - 0.22) / 0.28)) : u < 0.8 ? blend(air, low, ease((u - 0.5) / 0.3)) : blend(low, stand, ease((u - 0.8) / 0.2));
    if (B[0] < A[0] && u > 0.22 && u < 0.8) man = flip(man, 0);
    return shift(man, mix(A[0], B[0], v), mix(A[1], B[1], v) - 4 * v * (1 - v) * min(50, 24 + 0.05 * abs(B[0] - A[0])));
  }
  if (rise.el) {
    setRise(); tell();
    new ResizeObserver(() => { setRise(); cast.filter(c => c.el === rise.el).forEach(show); }).observe(rise.el);
    rise.items.forEach((li, i) => {
      const b = $('button', li), go = () => { rise.chosen = true; pick(i); };
      ['pointerenter', 'focus', 'click'].forEach(e => b.addEventListener(e, go));
    });
  }

  /* ---------- the one who sits on the open step of the process ---------- */
  const seat = { el: $('[data-fig=sitting]'), items: $$('.stages b'), at: [], from: 0, to: 0, u: 1, was: 0 };
  function setSeat() {
    const o = seat.el.getBoundingClientRect(), k = parseFloat(getComputedStyle(document.documentElement).fontSize) * (innerWidth < 700 ? 4.4 : 5) / 105;
    seat.at = seat.items.map(b => { const r = b.getBoundingClientRect(); return [(r.left + r.width / 2 - o.left) / k, (r.top - o.top) / k - 105]; });
    seat.el.setAttribute('viewBox', `0 0 ${(o.width / k).toFixed(1)} ${(o.height / k).toFixed(1)}`);
  }
  function sit(i) {
    if (i === seat.to) return;
    seat.from = seat.to; seat.to = i; seat.u = still.matches ? 1 : 0;
  }
  function sitting(t) {
    seat.u = min(1, seat.u + min(0.2, max(0, t - seat.was)) / 0.9);
    seat.was = t;
    const a = 3 * sin(t * 2.4), b = 3 * sin(t * 2.4 + 2), n = 1.5 * sin(t * 1.3);
    return leap(who(RED, 0, -33, -3 + n, [[-13, 84], [-17, 101]], [[12, 86], [21, 97]], [[31 + a, 125], [39 + b, 119]]), seat.at[seat.from], seat.at[seat.to], seat.u);
  }

  /* ---------- the figures; the ground is y = 105 ---------- */
  const FIGS = {
    levels, sitting,
    // shines a light on a building at night: something is wrong on one of the floors
    guard(t) {
      const a = sin(t * 0.9), y = 18 + 50 * a, X = 176, on = sin(t * 7) > -0.2, ring = 0.32 * sin(t * 9), windows = [];
      for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) windows.push(r === 1 && c === 1 ? box(ALERT, 3, X + 12 + c * 31, -38 + r * 34, 18, 18, on ? ALERT : '#5a2c1f') : box(abs(-29 + r * 34 - y) < 20 ? GOLD : TAN, 2.6, X + 12 + c * 31, -38 + r * 34, 18, 18, abs(-29 + r * 34 - y) < 20 ? '#8a6330' : PANEL));
      return [box(CREAM, 3.6, X, -50, 104, 155), ...windows, closed([GOLD, 0, [[84, 50 + a * 4], [X + 104, y - 26], [X + 104, y + 26], [84, 50 + a * 4]]], '#ecb87330'),
        line(CREAM, 3.2, [X + 52, -50], [X + 52, -78]), ...bell(ALERT, X + 52, -78, 1, ring, '#5a2c1f'),
        ...[-1, 1].flatMap(s => [15, 22].map(r => arc(ALERT, on ? 2.6 : 0, X + 52, -66, r, s < 0 ? PI - 0.5 : -0.5, s < 0 ? PI + 0.5 : 0.5))),
        ...who(RED, 46, 0, 3, [[34, 54], [42, 68]], [[62, 56], [74, 51 + a * 3]], [34, 57]), ...cap(50.5, 18), closed([GOLD, 3, [[72, 47 + a * 3], [80, 46 + a * 4], [86, 43 + a * 4], [86, 57 + a * 4], [80, 54 + a * 4], [72, 55 + a * 3], [72, 47 + a * 3]]], BROWN), [TAN, 2.6, [[10, 106], [100, 105], [200, 106.5], [288, 105.5]]]];
    },

    // one organization all over the world: a signal goes from the globe to its buildings, and up their floors
    enterprise(t) {
      const C = [58, 54], R = 46, turned = (t * 0.25) % 1, q = (t * 0.45) % 3, at = floor(q), u = q - at;
      const round = (c, w, rx, ry) => [c, w, Array.from({ length: 17 }, (_, i) => [C[0] + cos(i / 8 * PI) * rx, C[1] + sin(i / 8 * PI) * ry]), true];
      const half = k => { const x = -cos((k + turned) / 3 * PI) * R; return [TAN, 2.2, Array.from({ length: 9 }, (_, i) => { const a = (i / 8 - 0.5) * PI; return [C[0] + x * cos(a), C[1] + sin(a) * R]; }), true]; };
      const flat = d => { const w = Math.sqrt(R * R - d * d); return line(TAN, 2.2, [C[0] - w, C[1] + d], [C[0] + w, C[1] + d]); };
      const B = [[160, 2, 36], [216, 4, 44], [280, 3, 36]].map(([x, n, w], b) => {
        const h = n * 22 + 10, top = 105 - h, windows = [];
        for (let r = 0; r < n; r++) for (let c = 0; c < 2; c++) { const lit = b === at && u > 0.4 + (n - 1 - r) * 0.13; windows.push(box(lit ? GOLD : TAN, 2.4, x + w / 2 - 13 + c * 16, top + 9 + r * 22, 10, 11, lit ? '#a87a3a' : PANEL)); }
        const from = [C[0] + 40, C[1] - 24], to = [x + w / 2, top - 5], mid = [mix(from[0], to[0], 0.5), min(from[1], to[1]) - 12 - b * 5], v = min(1, u / 0.4), p = [0, 1].map(i => (1 - v) ** 2 * from[i] + 2 * v * (1 - v) * mid[i] + v * v * to[i]);
        const way = [WIRE, 2.6, [0, 0.2, 0.4, 0.6, 0.8, 1].map(k => [0, 1].map(i => (1 - k) ** 2 * from[i] + 2 * k * (1 - k) * mid[i] + k * k * to[i])), true];
        return [way, box(CREAM, 3.4, x, top, w, h), ...windows, closed([RED, b === at && v < 1 ? 3 : 0, ...p, 3.4], b === at && v < 1 ? RED : 'none')];
      });
      return [closed(round(CREAM, 3.6, R, R), PANEL), half(0), half(1), half(2), flat(-22), flat(0), flat(22), ...B.flat(), line(TAN, 2.8, [146, 106], [230, 105], [326, 106])];
    },

    // a camera sweeps the ground
    camera(t) {
      const c = sin(t * 0.8), x = 66 + 18 * c, a = Math.atan2(74, x - 26) - 1.0, on = sin(t * 6) > 0;
      return [line(TAN, 3.6, [8, 105], [8, 2], [24, 8]), closed([GOLD, 0, [[34, 18], [x - 22, 105], [x + 22, 105], [34, 18]]], '#ecb8732b'), ...spin([box(GOLD, 3.6, 12, 3, 34, 19, BROWN), box(GOLD, 3.4, 46, 6, 8, 13), [ALERT, on ? 3.4 : 1.8, 20, 12.5, 1.700]], a * 0.7 + 0.45, 26, 10)];
    },
    // a card is held to the reader, and the door opens
    reader(t) {
      const q = (t * 0.32) % 1, tap = span(q, 0.05, 0.2) - span(q, 0.32, 0.45), open = span(q, 0.28, 0.45) - span(q, 0.82, 0.96), ok = q > 0.2 && q < 0.85, x = mix(40, 52, tap);
      return [box(CREAM, 3.6, 92, 2, 46, 103, open > 0.3 ? '#8a633066' : PANEL), box(GOLD, 3.2, 95, 5, mix(40, 10, open), 97, BROWN), [GOLD, 2.8, mix(128, 102, open), 56, 2], box(ok ? GOLD : ALERT, 3.4, 68, 34, 14, 22, ok ? '#8a6330' : '#5a2c1f'), box(CREAM, 3, x, 40, 17, 11, BROWN), line(CREAM, 2, [x + 4, 45.500], [x + 11, 45.500])];
    },
    // a sensor on a post, that goes off now and then
    sensor(t) {
      const hit = (t * 0.26) % 1 > 0.5, on = hit && sin(t * 22) > -0.3;
      return [closed([ALERT, 0, [[124, 22], [42, 105], [112, 105], [124, 22]]], hit ? '#e0523a4a' : '#ecb87322'), line(TAN, 3.6, [134, 105], [134, -2]), box(on ? ALERT : GOLD, 3.4, 117, 8, 17, 21, on ? '#8f2f1f' : BROWN), ...[13, 22].map(r => arc(ALERT, on ? 3 : 0, 115, 18, r, PI - 0.6, PI + 0.6))];
    },
    // looks at the trends
    trends(t) {
      const n = 2.5 * sin(t * 2.4), up = i => 58 - [2, 12, 8, 24, 20, 38][i] - (i === 5 ? n : 0);
      return [line(TAN, 3, [78, 78], [72, 105]), line(TAN, 3, [122, 78], [128, 105]), box(CREAM, 3.4, 62, 4, 76, 74), ...[0, 1, 2, 3].map(i => box(TAN, 2.2, 71 + i * 16, 70 - [10, 18, 14, 26][i], 8, [10, 18, 14, 26][i], BROWN)), line(RED, 3.4, ...[0, 1, 2, 3, 4, 5].map(i => [70 + i * 12, up(i)])),
        ...who(CREAM, 28, 0, 2, [[16, 50], [26, 62]], [[44, 44], [58, 34 + n]], [18, 38]), [GOLD, 2.4, 29, 17, 3.6], [GOLD, 2.4, 38, 17, 3.6], line(GOLD, 2.4, [32.500, 17], [34.500, 17]), line(RED, 3, [31, 38], [33, 54])];
    },
    // the one the design is for; on a cream page
    manager(t) {
      const n = 2 * sin(t * 2), y = 3 * sin(t * 5), g = (t * 1.2) % 1;
      return [...who('#a93a1c', 44, 0, 2, [[28, 48], [40, 62]], [[62, 48], [64, 26 + n]], [32, 57], undefined, DARK), ...cap(47, 18, DARK, '#fbf5e8'), box(DARK, 3, 60, 12 + n, 9, 17, '#fbf5e8'), line(DARK, 2.6, [67, 12 + n], [67, 2 + n]),
        ...[0, 1, 2].map(i => arc(DARK, 2.8 * (1 - g * 0.5), 66, 12 + n, 13 + i * 9 + 5 * g, -0.75, 0.35)), ...[0, 1].flatMap(i => size(person('#6d5a4b', 0, 0, 0, [[-15, 50], [-8, 66]], [[15, 50], [18, 34 + y * (i ? 1 : -1)]], [-9, 9]), 0.42).map(s => shift([s], 96 + i * 24, 61)[0]))];
    },
    // keeps an eye on the screen
    operator(t) {
      const k = 2 * sin(t * 13), on = sin(t * 5) > 0, a = on ? 0.2 * sin(t * 14) : 0;
      return [line(TAN, 3.4, [22, 105], [22, 76], [46, 76]), line(TAN, 3.4, [20, 76], [16, 42]), line(TAN, 3.4, [44, 76], [44, 105]), line(CREAM, 4.6, [34, 70], [60, 74], [58, 104], [65, 104]), line(CREAM, 4.6, [36, 36], [32, 71]), line(CREAM, 4.6, [36, 42], [50, 57], [70, 58 + k]), [CREAM, 4, 38, 20, 11], ...cap(38, 20),
        line(TAN, 3.6, [64, 64], [136, 64]), line(TAN, 3.6, [130, 64], [130, 105]), line(GOLD, 3, [68, 61], [82, 61]), line(CREAM, 3.4, [110, 62], [110, 50]), box(CREAM, 3.4, 88, 10, 44, 40, on ? '#5a2c1f' : PANEL), ...bell(on ? ALERT : GOLD, 110, 17, 0.9, a)];
    },

    // a flat list is gone through one by one; a tree leads straight there
    versus(t) {
      const q = (t * 0.55) % 6, dots = [0, 1, 2, 3, 4, 5].map(i => [20 + i * 44, 44]), T = [[130, 156], [88, 196], [172, 196], [46, 236], [130, 236], [214, 236]], hot = [0, 2, 5], s = floor(q % 3), on = i => floor(q) === i;
      const dot = ([x, y], lit, c, full) => closed([c, 3.4, x, y, lit ? 12 : 10], lit ? full : PANEL);
      return [line('#8a6a3c', 3, dots[0], dots[5]), line('#7d4030', 3, T[3], T[1], T[0], T[2], T[5]), line('#7d4030', 3, T[1], T[4], T[2]), line(RED, 4, T[0], T[2], T[5]), ...dots.map((p, i) => dot(p, on(i), GOLD, '#a87a3a')), ...T.map((p, i) => dot(p, hot.indexOf(i) === s, RED, '#a5432b'))];
    },
    // down the stairs from the country to the city, and up again
    stairs(t) {
      const S = [[182, 110], [388, 200], [594, 290]], way = [0, 1, 2, 1], STAY = 1.7, HOP = 0.95, q = t % (4 * (STAY + HOP)), i = floor(q / (STAY + HOP)), r = q - i * (STAY + HOP), u = max(0, (r - STAY) / HOP), A = S[way[i]], B = S[way[(i + 1) % 4]], v = min(1, max(0, (u - 0.2) / 0.6)), w = 5 * sin(t * 4), back = i > 1;
      const stand = who(RED, 0, 0, 0, [[-15, 50], [-9, 66]], [[17, 42], [24 + w, 24]], [-9, 9]), low = who(RED, 0, -13, 10, [[-8, 64], [-20, 74]], [[4, 66], [-8, 80]], [-9, 9]), air = who(RED, 0, 4, 5, [[-15, 30], [-27, 18]], [[23, 30], [33, 16]], [[-13, 90], [11, 86]]);
      let man = !u ? stand : u < 0.2 ? blend(stand, low, u / 0.2) : u < 0.5 ? blend(low, air, (u - 0.2) / 0.3) : u < 0.8 ? blend(air, low, (u - 0.5) / 0.3) : blend(low, stand, (u - 0.8) / 0.2);
      if (back) man = flip(man, 0);
      const x = mix(A[0], B[0], v), y = mix(A[1], B[1], v) - 4 * v * (1 - v) * 74;
      return [line(CREAM, 3.6, [8, 110], [214, 110.500], [215, 199], [420, 200.500], [421, 289], [632, 290]), ...shift(man, x, y - 107)];
    },

    // keeps five things in the air
    juggler(t) {
      const w = 4 * sin(t * 6), balls = [0, 1, 2, 3, 4].map(i => { const q = (t * 0.55 + i / 5) % 1, up = q < 0.72, k = up ? q / 0.72 : (q - 0.72) / 0.28, x = up ? mix(92, 28, k) : mix(28, 92, k), y = up ? 34 - 4 * k * (1 - k) * 84 : 34 + 4 * k * (1 - k) * 7; return closed([i % 2 ? GOLD : CREAM, 3.2, x, y, 6.500], i % 2 ? '#8a6330' : BROWN); });
      return [...who(RED, 60, 0, 0, [[42, 50], [29, 42 + w]], [[78, 50], [91, 42 - w]], [49, 71]), ...balls];
    },

    // has the whole region in view
    scout(t) {
      const a = 0.09 * sin(t * 1.3), pin = (x, y, on) => [closed([on ? ALERT : GOLD, 3, [[x, y], [x - 7, y - 12], [x - 6, y - 19], [x, y - 22], [x + 6, y - 19], [x + 7, y - 12], [x, y]]], on ? '#8f2f1f' : BROWN), [on ? ALERT : GOLD, 2, x, y - 14, 1.8]], s = floor(t * 1.1) % 3;
      return [closed([CREAM, 3.4, [[96, 98], [104, 42], [122, 50], [142, 40], [164, 48], [160, 104], [138, 96], [118, 105], [96, 98]]], PANEL), line(WIRE, 2.4, [122, 50], [118, 105]), line(WIRE, 2.4, [142, 40], [138, 96]), ...pin(110, 78, s === 0), ...pin(130, 88, s === 1), ...pin(149, 72, s === 2),
        ...who(RED, 30, 0, 3, [[42, 48], [48, 26]], [[46, 52], [60, 32]], [20, 42]), ...spin([closed([GOLD, 3.2, [[44, 17], [66, 15], [66, 13], [84, 11], [84, 29], [66, 27], [66, 25], [44, 23], [44, 17]]], BROWN)], 0.18 + a, 44, 20)];
    },
    // the most urgent goes on top
    ranker(t) {
      const q = (t * 0.28) % 1, k = span(q, 0.15, 0.45) - span(q, 0.85, 1), y = mix(76, 10, k), d = i => 10 + 22 * i + 22 * k, row = (y, c, w, f) => [box(c, 3, 84, y, w, 16, f), [c, 2.6, 93, y + 8, 2.6], line(c, 2.6, [102, y + 8], [84 + w - 9, y + 8])];
      return [...row(d(0), CREAM, 62, PANEL), ...row(d(1), GOLD, 62, BROWN), ...row(d(2), CREAM, 62, PANEL), ...row(y, ALERT, 72, '#5a2c1f'), ...who(RED, 42, 0, 4, [[29, 50], [33, 66]], [[60, mix(66, 40, k)], [81, y + 9]], [31, 55])];
    },
    // too much building noise: the bell is muted
    muter(t) {
      const n = (t * 0.4) % 1 < 0.45, a = n ? 0.35 * sin(t * 16) : 0, j = n ? 1.2 * sin(t * 30) : 0, cut = line(ALERT, n ? 0 : 5, [96, 44], [136, 4]);
      return [line(TAN, 3.4, [116, 4], [116, -14]), ...bell(n ? ALERT : GOLD, 116, 2, 1.7, a, n ? '#5a2c1f' : BROWN), cut, ...[-1, 1].flatMap(s => [27, 35].map(r => arc(ALERT, n ? 2.8 : 0, 116, 24, r, s < 0 ? PI - 0.4 : -0.4, s < 0 ? PI + 0.4 : 0.4))),
        ...(n ? who(RED, 40 + j, 0, 1, [[22, 34], [31 + j, 19]], [[60, 34], [52 + j, 19]], [30, 51]) : who(RED, 40, 0, 3, [[27, 50], [34, 66]], [[60, 44], [78, 34]], [30, 51])),
        closed([GOLD, 3.2, [[104, 102], [114, 68], [122, 68], [132, 102], [104, 102]]], BROWN), line(CREAM, 3.4, [109, 86], [127, 86]), line(GOLD, 3.4, [97, 104], [139, 104])];
    },
    // sweeps them all away
    sweeper(t) {
      const s = sin(t * 3), x = 88 + 12 * s, q = (t * 0.48) % 1;
      const heap = [[110, 82, 0.3], [128, 78, -0.4], [146, 83, 0.6]].map(([a, b, r], i) => { const k = span(q, 0.25 + i * 0.12, 0.5 + i * 0.12); return [...(k < 0.9 ? bell(GOLD, a + 6 * k, b - 10 * k, 0.85 * (1 - k * 0.6), r + k) : gone(bell(GOLD, a, b, 0.85, r))), tick(ALERT, k > 0.7 && q < 0.96 ? 4.4 : 0, a + 4, b + 10, 6)]; }).flat();
      return [...heap, ...who(RED, 46, 0, 5, [[60, 54], [72 + 3 * s, 60]], [[57, 46], [66 + 2 * s, 44]], [35, 60]), line(TAN, 4, [63 + s, 33], [x - 4, 86]), closed([GOLD, 3.2, [[x - 11, 88], [x + 3, 83], [x + 12, 103], [x - 10, 105], [x - 11, 88]]], BROWN), line(GOLD, 2.4, [x - 3, 92], [x - 1, 104]), line(GOLD, 2.4, [x + 2, 90], [x + 5, 103])];
    },
    // one alarm: resolve it, dismiss it or take it over
    catcher(t) {
      const q = (t * 0.5) % 1, f = min(1, q / 0.55), y = mix(-20, 22, f * f), held = q >= 0.55, d = held ? 4 * sin((q - 0.55) * 14) * (1 - q) : 0, s = floor(t * 0.5) % 3, col = [GOLD, CREAM, RED];
      return [...who(RED, 50, 0, 2, [[62, 54 + d], [76, 44 + d]], [[66, 50 + d], [98, 44 + d]], [39, 63]), ...bell(ALERT, 87, y + d, 1.05, held ? 0 : 0.3 * sin(t * 10), '#5a2c1f'),
        ...[0, 1, 2].map(i => box(col[i], held && i === s ? 4.2 : 2.8, 124, 8 + i * 32, 26, 24, held && i === s ? '#5a2c1f' : PANEL)), tick(GOLD, 3.2, 137, 20, 6), line(CREAM, 3.2, [132, 47], [142, 57]), line(CREAM, 3.2, [142, 47], [132, 57]), line(RED, 3.2, [137, 91], [137, 77], [132, 82]), line(RED, 3.2, [137, 77], [142, 82])];
    },

    // a big map and many questions
    puzzled(t) {
      const n = 2 * sin(t * 2.4), a = t * 1.6, knot = Array.from({ length: 14 }, (_, i) => [82 + 22 * cos(i * 2.1 + a) * (1 - i * 0.02), -15 + 15 * sin(i * 2.7 + a)]);
      return [closed([CREAM, 3.4, [[14, 26 + n], [30, 31 + n], [46, 25 + n], [58, 31 + n], [58, 82 + n], [44, 76 + n], [29, 83 + n], [13, 77 + n], [14, 26 + n]]], PANEL), line(WIRE, 2.4, [30, 31 + n], [29, 83 + n]), line(WIRE, 2.4, [46, 25 + n], [44, 76 + n]), line(RED, 2.8, [21, 68 + n], [27, 56 + n], [37, 60 + n], [40, 44 + n], [51, 42 + n]),
        ...who(RED, 82, 0, -1, [[70, 50], [58, 46 + n]], [[104, 34], [93, 14]], [71, 92]), [GOLD, 2.4, knot, true], [GOLD, 3, [[112, -14], [116, -20], [122, -17], [120, -10], [116, -6], [116, -2]], true], [GOLD, 2.4, 116, 5, 1.2]];
    },
    // the operator, the manager in front, and the one at the top
    trio(t) {
      const b = i => 3 * max(0, sin(t * 3 - i * 1.1)), n = 3 * sin(t * 3);
      return [...who(CREAM, 28, b(0), 0, [[14, 50], [21, 65]], [[42, 50], [35, 65]], [19, 36]), ...cap(28, 18 - b(0)), ...who(CREAM, 122, b(2), 0, [[108, 50], [115, 65]], [[136, 50], [129, 65]], [113, 130]), line(GOLD, 3, [122, 40 - b(2)], [122, 56 - b(2)]), [GOLD, 2.2, 118, 17 - b(2), 3.2], [GOLD, 2.2, 126, 17 - b(2), 3.2],
        ...who(RED, 75, b(1), 0, [[57, 46], [49, 32 + n]], [[93, 46], [101, 32 - n]], [66, 83]), ...cap(75, 18 - b(1))];
    },
    // writes them all down
    writer(t) {
      const p = 13 * sin(t * 1.9), y = 1.5 * sin(t * 7), at = (u, v) => [86 + p + u * 0.42 - v * 0.9, 62 + y - u * 0.9 - v * 0.42];
      return [box(CREAM, 3.4, 62, 6, 62, 84), line(TAN, 2.6, [71, 18], [113, 18]), line(TAN, 2.6, [71, 30], [106, 30]), line(TAN, 2.6, [71, 42], [111, 42]), line(RED, 3, [71, 63], [86 + p, 62 + y]), line(TAN, 3, [70, 90], [64, 105]), line(TAN, 3, [116, 90], [122, 105]),
        ...who(RED, 36 + p * 0.3, 0, 4, [[52, 50], at(28, 4)], [[54, 56], at(16, 4)], [25, 46]), closed([GOLD, 3.2, [at(0, 0), at(10, 5), at(58, 5), at(58, -5), at(10, -5), at(0, 0)]], BROWN), line(GOLD, 2.6, at(10, 5), at(10, -5)), line(GOLD, 2.6, at(50, 5), at(50, -5))];
    },
    // puts seven cards in three groups
    sorter(t) {
      const C = [GOLD, RED, CREAM], slot = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, 2]], q = (t * 0.55) % 10, hand = [76, 54];
      const cards = slot.map(([c, r], i) => { const k = q > 8.6 ? 1 - span(q, 8.8, 9.6) : span(q, i, i + 0.75), x = mix(hand[0] + 6, 112 + c * 40, k), y = mix(hand[1] - 2, 16 + r * 32, k) - 18 * sin(PI * k); return spin([box(C[c], 3, x - 14, y - 11, 28, 22, k > 0.5 && c === 1 ? '#5a2c1f' : BROWN), line(C[c], 2.4, [x - 8, y - 3], [x + 7, y - 3]), line(C[c], 2.4, [x - 8, y + 4], [x + 2, y + 4])], (1 - k) * 0.5 + 0.05 * sin(i * 3), x, y); }).reverse().flat();
      const e = 5 * sin(t * 0.55 * 2 * PI);
      return [...cards, ...who(RED, 44, 0, 3, [[56, 58], [70, 62]], [[60, 48], [77 + e, 52 - e]], [33, 57])];
    },
    // lays the missing piece and walks across
    bridger(t) {
      const q = (t * 0.16) % 1, k = span(q, 0, 0.2), x = mix(24, 196, span(q, 0.24, 0.84)), p = x * 0.24, walk = q > 0.24 && q < 0.84, sag = 3 * max(0, 1 - abs(x - 110) / 50), a = mix(-1.15, 0, k);
      return [line(CREAM, 3.6, [2, 82], [66, 82], [63, 96], [68, 108], [64, 119]), line(CREAM, 3.6, [218, 82], [154, 82], [157, 95], [152, 107], [156, 119]), ...spin([closed([GOLD, 3.4, [[56, 76], [110, 76 + sag], [164, 76], [164, 82], [110, 82 + sag], [56, 82], [56, 76]]], BROWN)], a, 56, 82), ...[0, 1, 2].map(i => line(WIRE, 2.4, [94 + i * 14, 112 - i % 2 * 7], [102 + i * 14, 112 - i % 2 * 7])),
        ...move(who(RED, 0, 0, 2, [[-12, 50], [walk ? -16 : -4, walk ? 40 : 66]], [[15, 50], [walk ? 20 : 26, walk ? 40 : 56]], ...stride(0, p)), x, -26 - 4 * (x > 56 && x < 164 ? 1 : 0) + sag)];
    },
    // prototype, feedback, again: the wheel keeps turning
    wheel(t) {
      const X = 410, Y = 164, R = 132, a = t * 1.1;
      return [...Array.from({ length: 24 }, (_, i) => arc(i % 6 ? TAN : GOLD, i % 6 ? 3.4 : 4.6, X, Y, R, -a + i * PI / 12, -a + (i + 0.62) * PI / 12)), ...[0, PI].map(o => closed([RED, 3.4, X - cos(a + o) * R, Y + sin(a + o) * R, 7], '#8a3a26')),
        ...move(size(run(t * 0.8, RED, CREAM, 13).slice(0, 6), 0.42), X - 4, Y + R - 5),
        line(CREAM, 3, [120, 46], [120, 88]), line(CREAM, 3, [112, 79], [120, 90], [128, 79]), box(CREAM, 3.6, 68, 102, 104, 76), line(CREAM, 3.6, [120, 178], [120, 196]), line(CREAM, 3.6, [96, 197], [144, 197]), box(GOLD, 2.8, 80, 114, 28, 20, BROWN), line(TAN, 2.6, [80, 146], [116, 146]), line(TAN, 2.6, [80, 158], [104, 158]), ...spin([closed([GOLD, 3, [[128, 164], [132, 154], [156, 124], [164, 130], [139, 161], [128, 164]]], BROWN)], 0.08 * sin(t * 5), 128, 164),
        line(CREAM, 3, [186, 142], [260, 150]), line(CREAM, 3, [250, 141], [262, 150], [249, 158])];
    },
  };

  /* ---------- drawing them ---------- */
  const cast = $$('[data-fig]').filter(el => FIGS[el.dataset.fig]).map((el, i) => ({ el, fig: FIGS[el.dataset.fig], nodes: [], seen: false, live: el.closest('.live'), time: el === rise.el || el === seat.el ? 0 : 1.3 + i * 0.37 }));
  const show = c => draw(c.el, c.nodes, c.fig(c.time));
  if (seat.el) { setSeat(); new ResizeObserver(() => { setSeat(); cast.filter(c => c.el === seat.el).forEach(show); }).observe(seat.el); }
  cast.forEach(show);
  const eye = new IntersectionObserver(es => { for (const e of es) cast.find(c => c.el === e.target).seen = e.isIntersecting; });
  cast.forEach(c => eye.observe(c.el));
  let last = 0;
  requestAnimationFrame(function tick(ms) {
    requestAnimationFrame(tick);
    if (ms - last < 80) return;
    const dt = min(200, ms - last) / 1000;
    last = ms;
    if (still.matches) { if (seat.el && seat.drawn !== seat.to) { seat.drawn = seat.to; cast.filter(c => c.el === seat.el).forEach(show); } if (rise.el && rise.drawn !== rise.to) { rise.drawn = rise.to; cast.filter(c => c.el === rise.el).forEach(show); } return; }
    for (const c of cast) if (c.seen && (!c.live || c.live.matches(':hover,:focus-within,.open'))) { c.time += dt; show(c); }
  });

  /* ---------- circles, boxes and lines as if drawn by hand: gone over twice, and never quite the same ---------- */
  const sketch = (() => {
    let n = 7;
    const off = k => { n = (n * 16807) % 2147483647; return (n / 2147483647 - 0.5) * 2 * k; };
    const smooth = p => p.slice(1, -1).reduce((d, q, i) => d + `Q${q.map(v => v.toFixed(1)).join(' ')} ${[0, 1].map(k => ((q[k] + p[i + 2][k]) / 2).toFixed(1)).join(' ')}`, `M${p[0].map(v => v.toFixed(1)).join(' ')}`);
    const ring = r => { const a = off(3), x = 50 + off(1.5), y = 50 + off(1.5), e = r + off(1.5); return smooth(Array.from({ length: 19 }, (_, i) => { const q = a + i * 0.4, s = i > 15 ? 1 + (i - 15) * 0.02 : 1; return [x + cos(q) * (r + off(1.6)) * s, y + sin(q) * (e + off(1.6)) * s]; })); };
    // the sides of a box w by h, each a little bowed and a little too long
    const side = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l, p = 1.5 + off(1.5), q = 1.5 + off(1.5), m = off(1.6); return `M${(a[0] - x * p + off(0.8)).toFixed(1)} ${(a[1] - y * p + off(0.8)).toFixed(1)}Q${((a[0] + b[0]) / 2 - y * m).toFixed(1)} ${((a[1] + b[1]) / 2 + x * m).toFixed(1)} ${(b[0] + x * q + off(0.8)).toFixed(1)} ${(b[1] + y * q + off(0.8)).toFixed(1)}`; };
    const frame = (w, h) => { const c = [[2, 2], [w - 2, 2], [w - 2, h - 2], [2, h - 2]]; return c.map((p, i) => side(p, c[(i + 1) % 4])).join(''); };
    const wave = () => smooth([0, 12, 25, 38, 50, 63, 75, 88, 100].map(x => [x, 5 + off(2.6)]));
    const put = (el, name, w, h, paths, wash) => {
      const svg = (c, inside) => `<svg class="sketch ${c}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${inside}</svg>`;
      el.insertAdjacentHTML('afterbegin', (wash ? svg('o', `<path class="wash" d="${wash}"/>`) : '') + svg(name + ' chalky', paths.map(([c, d]) => `<path class="${c}" d="${d}"/>`).join('')));
    };
    return {
      circle: el => put(el, 'o', 100, 100, [['ink', ring(46)], ['ink thin', ring(46.5)]], ring(45)),
      box: el => { const w = 100 * el.offsetWidth / max(1, el.offsetHeight) * 0.4 || 40, h = 40; put(el, 'o', w, h, [['ink', frame(w, h)], ['ink thin', frame(w, h)]], `M${2 + off(1)} ${2 + off(1)}L${w - 2 + off(1)} ${2 + off(1)}L${w - 2 + off(1)} ${h - 2 + off(1)}L${2 + off(1)} ${h - 2 + off(1)}Z`); },
      line: el => put(el, 'joint', 100, 10, [['ink', wave()], ['ink thin', wave()]]),
    };
  })();
  $$('.stages b').forEach(sketch.circle);
  $$('.stages button+button').forEach(sketch.line);

  /* ---------- tabs: the scenarios, the steps of the process, and the use cases ---------- */
  $$('[role=tablist]').forEach(row => {
    const tabs = $$('[role=tab]', row), panels = tabs.map(b => document.getElementById(b.getAttribute('aria-controls')));
    const open = (i, focus) => tabs.forEach((b, j) => {
      b.setAttribute('aria-selected', i === j);
      b.tabIndex = i === j ? 0 : -1;
      panels[j].hidden = i !== j;
      if (focus && i === j) b.focus();
      if (i === j && row.matches('.stages')) sit(i);
    });
    tabs.forEach((b, i) => {
      b.addEventListener('click', () => open(i));
      b.addEventListener('keydown', e => {
        const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (to !== undefined) { e.preventDefault(); open((to + tabs.length) % tabs.length, true); }
      });
      // a step can be long, so its end leads back to the one before and on to the next
      if (row.matches('.stages')) {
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
      }
    });
    if (row.closest('.picks')) tabs.forEach(sketch.box);           // while they can still be measured
    open(max(0, panels.findIndex(p => '#' + p.id === location.hash)));
  });
})();
