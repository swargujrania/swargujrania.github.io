/* The Hyperloop page only: its figures. Goes after stories.js. */
(function () {
  'use strict';
  const { CREAM, GOLD, RED, TAN, WIRE, mix, span, closed } = window.Figures;
  const { PANEL, BROWN, who, keep, move, when, line, curve, shape, box, arc, play } = window.Stories;
  const { sin, cos, PI, abs } = Math;
  const BLUE = '#5b8bf0', INDIGO = '#6459ff', AQUA = '#4fd3ea', WHITE = '#fff';

  // a pod that goes to the right, its nose at x = 60
  const pod = (c, fill = PANEL) => [closed([c, 4, [[-52, 16], [-55, 0], [-46, -17], [-10, -21], [22, -18], [44, -6], [60, 12], [54, 17], [-52, 16]], true], fill)];

  play({
    // through the tube
    zoom(t) {
      const x = 118 + 7 * sin(t * 1.7), y = 60 + 1.6 * sin(t * 7), w = 6 * sin(t * 6);
      const rings = Array.from({ length: 6 }, (_, i) => { const X = 262 - ((t * 95 + i * 46) % 276); return arc(WIRE, 2.6, X, 60, 11, PI / 2, PI * 3 / 2, 42); });
      const dash = Array.from({ length: 4 }, (_, i) => { const X = 52 - ((t * 120 + i * 29) % 60), Y = 44 + i * 10; return line(i % 2 ? AQUA : INDIGO, 3, [X - 22, Y], [X, Y]); });
      const man = [line(RED, 4.4, [x - 22, y + 11], [x - 25, y - 7]), line(RED, 4.4, [x - 24, y - 3], [x - 12, y - 2 - w * 0.3], [x - 5, y - 13 - w]), line(RED, 4.4, [x - 22, y + 11], [x - 7, y + 10]), [CREAM, 4, x - 25, y - 21, 9.5]];
      return [line(TAN, 3.4, [-10, 18], [250, 18]), line(TAN, 3.4, [-10, 102], [250, 102]), ...rings, ...dash, ...move(pod(CREAM), x, y), ...man, curve(CREAM, 3, [x + 2, y - 20], [x + 14, y - 3], [x + 44, y - 5])];
    },
    // the four ideas behind the look
    dial(t) {
      const a = PI * (1.12 + 0.7 * span((t * 0.5) % 1, 0.05, 0.6) - 0.7 * span((t * 0.5) % 1, 0.8, 1)) + 0.03 * sin(t * 22), at = (r, b) => [50 + r * cos(b), 62 + r * sin(b)];
      return [arc(WHITE, 4, 50, 62, 40, PI * 0.94, PI * 2.06, 40), ...[1.12, 1.31, 1.5, 1.69, 1.88].map(k => line(WHITE, 3, at(27, PI * k), at(32, PI * k))), line(AQUA, 4.4, [50, 62], at(27, a)), closed([WHITE, 3.4, 50, 62, 5], PANEL)];
    },
    scope(t) {
      const n = 2.5 * sin(t * 2), k = 1 + 0.16 * sin(t * 6), star = (x, y, r) => [line(AQUA, 3.2, [x - r, y], [x + r, y]), line(AQUA, 3.2, [x, y - r], [x, y + r])];
      return [shape(WHITE, 4, PANEL, [20, 50 - n * .4], [62, 26 + n], [70, 40 + n], [27, 63 - n * .4]), shape(WHITE, 4, PANEL, [62, 22 + n], [70, 18 + n], [80, 35 + n], [71, 41 + n]), line(WHITE, 4, [46, 54], [30, 84]), line(WHITE, 4, [46, 54], [62, 84]), line(WHITE, 4, [46, 54], [46, 80]), ...star(90, 13, 7 * k), ...star(62, 8, 3.6 / k)];
    },
    atom(t) {
      const ring = (r, b) => [50 + 39 * cos(b) * cos(r) - 14 * sin(b) * sin(r), 45 + 39 * cos(b) * sin(r) + 14 * sin(b) * cos(r)], R3 = [0, PI / 3, -PI / 3];
      return [...R3.map(r => [WHITE, 3.4, Array.from({ length: 21 }, (_, i) => ring(r, i * PI / 10)), true]), closed([AQUA, 3.4, 50, 45, 5], '#2a7d96'), ...R3.map((r, i) => { const [x, y] = ring(r, t * 2.4 + i * 2.1); return closed([WHITE, 3, x, y, 3.6], INDIGO); })];
    },
    aim(t) {
      const k = 1 - span((t * 0.55) % 1, 0.1, 0.45) + span((t * 0.55) % 1, 0.86, 1), x = 50 + 20 * k * cos(t * 3), y = 45 - 15 * k * sin(t * 4);
      return [[WHITE, 4, 50, 45, 30], [WHITE, 3, 50, 45, 15], line(WHITE, 3.6, [50, 5], [50, 22]), line(WHITE, 3.6, [50, 68], [50, 85]), line(WHITE, 3.6, [10, 45], [27, 45]), line(WHITE, 3.6, [73, 45], [90, 45]), closed([AQUA, 3.4, x, y, 4.4], '#2a7d96')];
    },
    // the flame that the colours come from
    rocket(t) {
      const y = 3 * sin(t * 2.3), f = i => 9 * sin(t * 13 + i * 2), h = who(RED, 26, 0, 3, [[14, 40], [8, 26]], [[40, 40], [50, 28]], [17, 35]);
      return [...h, ...keep([closed([INDIGO, 3, [[84, 68], [78, 86], [92, 108 + f(0)], [106, 86], [100, 68]], true], '#3a33a0'), closed([AQUA, 3, [[88, 70], [86, 80], [92, 92 + f(1)], [98, 80], [96, 70]], true], '#2a7d96'), closed([CREAM, 4, [[78, 66], [77, 34], [92, 4], [107, 34], [106, 66], [78, 66]]], PANEL), line(CREAM, 4, [78, 46], [66, 64], [78, 63]), line(CREAM, 4, [106, 46], [118, 64], [106, 63]), closed([GOLD, 3.4, 92, 36, 7], BROWN)], s => move([s], 0, y - 4)[0])];
    },
    // the logo: a train from the side...
    train(t) {
      const x = 2.5 * sin(t * 2), y = -0.8 * abs(sin(t * 7)), g = (t * 60) % 24;
      const body = [[20, 28], [84, 28], [108, 33], [126, 46], [136, 64], [134, 72], [20, 72], [20, 28]];
      return [line(TAN, 3.4, [6, 83], [146, 83]), ...[0, 1, 2, 3, 4, 5].map(i => line(WIRE, 3, [144 - ((i * 24 + g) % 138), 83], [138 - ((i * 24 + g) % 138), 91])), ...move([closed([CREAM, 4, body], PANEL), box(CREAM, 3, 30, 38, 16, 14, BROWN), box(CREAM, 3, 52, 38, 16, 14, BROWN), box(CREAM, 3, 74, 38, 16, 14, BROWN), curve(CREAM, 3, [100, 34], [102, 50], [128, 51]), line(RED, 4, [20, 62], [134, 62])], x, y)];
    },
    // ...with its edges pulled thin
    taper(t) {
      const q = (t * 0.3) % 1, k = span(q, 0.1, 0.45) - span(q, 0.9, 1), m = 1 - k;
      const top = [[30, 18], [66, 25], [98, 39], [124, 57], [144, 76]], hole = [[30, 76], [66, 74], [80, 62], [70, 40], [30, 18]].map(([x, y], i) => [x - m * [0, 20, 32, 26, 0][i], y]);
      return [closed([GOLD, 4, [...top, [30, 76], ...hole.slice(1)]], BROWN), ...[0, 1, 2].map(i => { const X = 22 - ((t * 40 + i * 9) % 16); return line(i % 2 ? AQUA : INDIGO, 3, [X - 10, 32 + i * 15], [X, 32 + i * 15]); })];
    },
    // the notice goes up
    poster(t) {
      const n = 7 * sin(t * 3), p = 1.5 * abs(sin(t * 3));
      return [line(TAN, 4, [66, 105], [66, 8], [124, 8], [124, 105]), shape(CREAM, 3.6, '#17160f', [72, 14], [118, 14], [118, 82], [72, 82]), closed([BLUE, 2.8, [[73, 48], [98, 57], [117, 74], [117, 81], [73, 81], [86, 74], [86, 60], [73, 48]]], '#29408c'), line(CREAM, 2.6, [80, 26], [98, 26]), line(CREAM, 2.6, [80, 34], [90, 34]), ...who(RED, 34, p, 5, [[22, 50], [18, 66]], [[52, 40 - p], [66, 36 + n]], [25, 43]), line(GOLD, 4, [62, 28 + n], [70, 44 + n]), shape(GOLD, 3, BROWN, [11, 68], [25, 68], [23, 82], [13, 82])];
    },
  });
})();
