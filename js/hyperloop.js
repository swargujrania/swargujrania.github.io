/* The Hyperloop page only: its figures. Goes after stories.js. */
(function () {
  'use strict';
  const { CREAM, GOLD, RED, TAN, WIRE, mix, span, closed } = window.Figures;
  const { PANEL, BROWN, ALERT, who, keep, move, size, when, line, curve, shape, box, arc, oval, stride, phone, play } = window.Stories;
  const { sin, cos, PI, abs, floor } = Math;
  const BLUE = '#5b8bf0', INDIGO = '#6459ff', AQUA = '#4fd3ea';

  // a pod that goes to the right, its nose at x = 60
  const pod = (c, fill = PANEL) => [closed([c, 4, [[-52, 16], [-55, 0], [-46, -17], [-10, -21], [22, -18], [44, -6], [60, 12], [54, 17], [-52, 16]], true], fill)];
  const pin = (c, x, y, k = 1) => [closed([c, 3, [[x, y], [x - 8 * k, y - 15 * k], [x - 5 * k, y - 23 * k], [x + 5 * k, y - 23 * k], [x + 8 * k, y - 15 * k], [x, y]], true], BROWN), [c, 2.4, x, y - 16 * k, 2.4 * k]];

  play({
    // through the tube
    zoom(t) {
      const x = 118 + 7 * sin(t * 1.7), y = 60 + 1.6 * sin(t * 7), w = 6 * sin(t * 6);
      const rings = Array.from({ length: 6 }, (_, i) => { const X = 262 - ((t * 95 + i * 46) % 276); return arc(WIRE, 2.6, X, 60, 11, PI / 2, PI * 3 / 2, 42); });
      const dash = Array.from({ length: 4 }, (_, i) => { const X = 52 - ((t * 120 + i * 29) % 60), Y = 44 + i * 10; return line(i % 2 ? AQUA : INDIGO, 3, [X - 22, Y], [X, Y]); });
      const man = [line(RED, 4.4, [x - 22, y + 11], [x - 25, y - 7]), line(RED, 4.4, [x - 24, y - 3], [x - 12, y - 2 - w * 0.3], [x - 5, y - 13 - w]), line(RED, 4.4, [x - 22, y + 11], [x - 7, y + 10]), [CREAM, 4, x - 25, y - 21, 9.5]];
      return [line(TAN, 3.4, [-10, 18], [250, 18]), line(TAN, 3.4, [-10, 102], [250, 102]), ...rings, ...dash, ...move(pod(CREAM), x, y), ...man, curve(CREAM, 3, [x + 2, y - 20], [x + 14, y - 3], [x + 44, y - 5])];
    },
    // a trip, booked in a moment
    book(t) {
      const n = floor(t * 1.1) % 4, p = 1.2 * sin(t * 6);
      return [...who(RED, 26, 0, 3, [[14, 52], [30, 58]], [[40, 48], [50, 38 + p]], [17, 35]), ...phone(CREAM, 74, 44, 38, 66), ...when(n > 0, pin(GOLD, 65, 38, 0.6)), ...when(n > 1, [curve(AQUA, 2.8, [65, 40], [70, 52], [78, 46], [83, 58])]), ...when(n > 2, pin(GOLD, 83, 58, 0.6)), line(ALERT, 2.6, [55, 32 + p], [59, 28 + p])];
    },
    // the pod from the front, on its rails
    pods(t) {
      const h = 1.6 * abs(sin(t * 5)), w = 5 * sin(t * 6), y = -h;
      const k = (t * 1.6) % 1, rung = i => { const u = (i + k) / 3; return line(TAN, 3, [mix(40, 22, u), mix(82, 105, u)], [mix(80, 98, u), mix(82, 105, u)]); };
      return [line(TAN, 3.6, [40, 80], [20, 108]), line(TAN, 3.6, [80, 80], [100, 108]), ...[0, 1, 2].map(rung), closed([CREAM, 4, [[18, 46 + y], [24, 20 + y], [44, 6 + y], [60, 4 + y], [76, 6 + y], [96, 20 + y], [102, 46 + y], [94, 66 + y], [80, 76 + y], [40, 76 + y], [26, 66 + y], [18, 46 + y]], true], PANEL), line(CREAM, 3.6, [19, 50 + y], [101, 50 + y]),
        line(RED, 4.4, [60, 48 + y], [60, 36 + y]), line(RED, 4.4, [60, 39 + y], [48, 45 + y]), line(RED, 4.4, [60, 39 + y], [74, 35 + y], [78 + w, 22 + y]), [CREAM, 4, 60, 25 + y, 9], closed([GOLD, 3, 36, 62 + y, 5], GOLD), closed([GOLD, 3, 84, 62 + y, 5], GOLD)];
    },
    // the tube, and what comes out of it
    tube(t) {
      const k = (t * 0.5) % 1, z = 0.2 + 0.8 * k * k, r = i => { const u = ((i + t * 0.9) % 5) / 5; return oval(u > 0.75 ? CREAM : TAN, 1.6 + 2 * u, mix(74, 58, u), mix(50, 56, u), 6 + 46 * u); };
      const x = mix(74, 50, k), y = mix(50, 66, k), m = z * 0.52;
      return [...[0, 1, 2, 3, 4].map(r), ...move(size([line(RED, 7, [0, 4], [0, 44]), line(RED, 7, [-34, 6], [0, 12], [34, 6]), line(RED, 7, [-13, 78], [0, 44], [13, 78]), closed([CREAM, 7, 0, -12, 15], PANEL)], m, 0.4 + 0.45 * z), x, y - 12 * m)];
    },
    // from Los Angeles to San Francisco
    route(t) {
      const P = [[14, 92], [26, 74], [44, 62], [64, 62], [84, 62], [98, 48], [106, 28]], q = (t * 0.36) % 1, u = span(q, 0.08, 0.8), f = u * 6, i = Math.min(5, floor(f)), v = f - i, x = mix(P[i][0], P[i + 1][0], v), y = mix(P[i][1], P[i + 1][1], v);
      const a = -PI / 2 + u * 2 * PI * 35 / 60;
      return [curve(CREAM, 2.8, ...P), ...pin(GOLD, 14, 92), ...pin(GOLD, 106, 28), closed([CREAM, 3.6, 50, 24, 17], PANEL), line(TAN, 2.4, [50, 10], [50, 13]), line(ALERT, 3, [50, 24], [50 + 12 * cos(a), 24 + 12 * sin(a)]), closed([RED, 3.4, x, y, 6.5], '#8f2f1f'), ...when(u > 0 && u < 1, [line(AQUA, 2.4, [x - 12, y + 5], [x - 22, y + 10]), line(INDIGO, 2.4, [x - 10, y + 11], [x - 18, y + 17])])];
    },
    // the flame that the colours come from
    rocket(t) {
      const y = 3 * sin(t * 2.3), f = i => 9 * sin(t * 13 + i * 2), h = who(RED, 26, 0, 3, [[14, 40], [8, 26]], [[40, 40], [50, 28]], [17, 35]);
      return [...h, ...keep([closed([INDIGO, 3, [[84, 68], [78, 86], [92, 108 + f(0)], [106, 86], [100, 68]], true], '#3a33a0'), closed([AQUA, 3, [[88, 70], [86, 80], [92, 92 + f(1)], [98, 80], [96, 70]], true], '#2a7d96'), closed([CREAM, 4, [[78, 66], [77, 34], [92, 4], [107, 34], [106, 66], [78, 66]]], PANEL), line(CREAM, 4, [78, 46], [66, 64], [78, 63]), line(CREAM, 4, [106, 46], [118, 64], [106, 63]), closed([GOLD, 3.4, 92, 36, 7], BROWN)], s => move([s], 0, y - 4)[0])];
    },
    // a train from the side becomes the mark
    mark(t) {
      const q = (t * 0.3) % 1, k = span(q, 0.2, 0.5) - span(q, 0.9, 1);
      const A = [[60, 34], [78, 34], [98, 36], [116, 44], [130, 58], [134, 66], [112, 66], [88, 66], [60, 66], [60, 58], [60, 50], [60, 42], [60, 34]], B = [[58, 22], [84, 28], [106, 38], [122, 50], [134, 62], [138, 70], [116, 70], [90, 71], [58, 70], [84, 66], [92, 54], [82, 36], [58, 22]];
      const p = A.map((a, i) => [mix(a[0], B[i][0], k), mix(a[1], B[i][1], k)]), n = 2 * sin(t * 6);
      return [closed([k > 0.6 ? BLUE : CREAM, 4, p], k > 0.6 ? '#29408c' : PANEL), ...when(k < 0.15, [box(CREAM, 2.6, 68, 42, 11, 9, BROWN), box(CREAM, 2.6, 85, 42, 11, 9, BROWN), line(TAN, 3, [54, 74], [138, 74])]), ...who(RED, 22, 0, 4, [[10, 52], [22, 62]], [[38, 44], [50 + n, 48 + n]], [13, 31]), line(GOLD, 3.4, [50 + n, 48 + n], [59 + n, 42 + n])];
    },
    // the notice goes up
    poster(t) {
      const n = 7 * sin(t * 3), p = 1.5 * abs(sin(t * 3));
      return [line(TAN, 4, [66, 105], [66, 8], [124, 8], [124, 105]), shape(CREAM, 3.6, '#17160f', [72, 14], [118, 14], [118, 82], [72, 82]), closed([BLUE, 2.8, [[73, 48], [98, 57], [117, 74], [117, 81], [73, 81], [86, 74], [86, 60], [73, 48]]], '#29408c'), line(CREAM, 2.6, [80, 26], [98, 26]), line(CREAM, 2.6, [80, 34], [90, 34]), ...who(RED, 34, p, 5, [[22, 50], [18, 66]], [[52, 40 - p], [66, 36 + n]], [25, 43]), line(GOLD, 4, [62, 28 + n], [70, 44 + n]), shape(GOLD, 3, BROWN, [11, 68], [25, 68], [23, 82], [13, 82])];
    },
  });
})();
