/* The figures of the Are you in Flow? page; the ground is y = 105. */
(function () {
  'use strict';
  const { CREAM, GOLD, RED, TAN, mix } = window.Figures;
  const { PANEL, BROWN, who, size, line, curve, shape, box, arc, oval, disc, dash, cross, heart, star, page, face, mesh, pad, spin, fade, play } = window.Sketchbook;
  const { sin, cos, PI, min, max, abs, floor } = Math;
  const say = (n, a) => (sin(n * 12.9898 + a * 78.233) * 43758.5453 % 1 + 1) % 1;     // the same surprise every time

  play({
    // plays, and the brain falls in love
    gamer(t) {
      const y = 3 * sin(t * 2), k = 1.5 * sin(t * 9), h = 5 + sin(t * 4), B = (a, b) => [66 + a, -42 + y + b];
      return [box(TAN, 3, 34, 96, 58, 12, '#3a3029'), ...who(58, -20, 5, [[56, 82], [78, 80 + k]], [[72, 80], [88, 80 - k]], [[88, 104], [94, 104]], undefined), ...pad(GOLD, 86, 79, 0.75, k * 0.03),
        closed2([RED, 3.2, [B(-24, 12), B(-31, 2), B(-27, -10), B(-18, -13), B(-13, -21), B(-2, -20), B(4, -24), B(15, -19), B(19, -12), B(28, -7), B(27, 4), B(20, 9), B(10, 13), B(4, 12), B(6, 20), B(0, 21), B(-3, 13), B(-13, 15), B(-24, 12)], true], '#43231a'),
        curve(RED, 2, B(-24, -4), B(-17, -7), B(-12, -3)), curve(RED, 2, B(16, -12), B(20, -6), B(15, -3)), heart(CREAM, 2.2, ...B(-9, -5), h, CREAM), heart(CREAM, 2.2, ...B(9, -5), h, CREAM), curve(CREAM, 2.6, B(-9, 5), B(-3, 9), B(3, 9), B(9, 5)),
        box(CREAM, 3.4, 140, 26, 70, 46), line(CREAM, 3.4, [175, 72], [175, 88]), line(CREAM, 3.4, [158, 89], [192, 89]), line(TAN, 3, [130, 91], [218, 91]), line(TAN, 3, [138, 91], [136, 105]), line(TAN, 3, [210, 91], [212, 105]),
        disc(GOLD, 2.6, 158 + 8 * sin(t * 2), 54, 5, BROWN), ...cross(RED, 2.4, 190 - 6 * sin(t * 3), 42, 4), ...dash(CREAM, 2, [167 + 8 * sin(t * 2), 51], [184, 45], 3, t * 4),
        ...[0, 1, 2].map(i => { const q = (t * 0.5 + i / 3) % 1; return star(GOLD, 2.2 * min(1, 5 * q, 4 * (1 - q)), 110 + 11 * i, 52 - 60 * q, 5, t + i); })];
    },
    alert(t) {
      const y = 3 * abs(sin(t * 4));
      return [...who(70, y, 0, [[54, 48 - y], [50, 66 - y]], [[86, 48 - y], [90, 66 - y]], [61, 79]), ...[-0.8, -0.35, 0.35, 0.8].map(a => line(GOLD, 2.8, [70 + sin(a) * 19, 18 - y - cos(a) * 19], [70 + sin(a) * 27, 18 - y - cos(a) * 27])), line(RED, 4, [104, -12 - y], [102, 8 - y]), disc(RED, 2, 101, 17 - y, 1.8)];
    },
    // keeps three things in the air, sitting down
    steady(t) {
      return [...who(75, -24, 0, [[58, 74], [48, 62]], [[92, 74], [102, 62]], [[50, 104], [100, 104]], undefined), ...[0, 1, 2].map(i => { const u = (t * 0.55 + i / 3) % 1, a = PI * (1 + u); return disc([GOLD, RED, CREAM][i], 3, 75 + cos(a) * 34, 52 + sin(a) * 48, 6, [BROWN, '#43231a', PANEL][i]); })];
    },
    // dances with no one in mind
    unaware(t) {
      const a = 7 * sin(t * 4), b = 7 * cos(t * 4), f = 5 * sin(t * 4);
      return [...who(75 + f, 0, a * 0.6, [[56, 36 + b], [46, 18 - a]], [[96, 40 - b], [110, 26 + a]], [64, 88 + a]), curve(GOLD, 2.8, [28, 34], [28, 14], [36, 18]), disc(GOLD, 2, 25, 35, 3.6), line(GOLD, 2.8, [122, 60], [122, 42]), disc(GOLD, 2, 119, 61, 3.6)];
    },
    // the hands of the clock go their own way
    warped(t) {
      const w = i => 28 + 4 * sin(t * 2 + i * 2.2), P = Array.from({ length: 15 }, (_, i) => { const a = i / 14 * 2 * PI; return [102 + cos(a) * w(i % 14), 20 + sin(a) * w(i % 14)]; });
      return [closed2([GOLD, 3.2, P, true], BROWN), curve(CREAM, 3, [102, 20], [107 + 5 * sin(t), 12], [102 + sin(t * 2.6) * 19, 20 - cos(t * 2.6) * 19]), line(RED, 3, [102, 20], [102 + sin(t * 0.7) * 12, 20 - cos(t * 0.7) * 12]), ...who(42, 0, 2, [[30, 52], [38, 66]], [[58, 46], [70, 34]], [32, 51])];
    },
    soaring(t) {
      const y = 22 + 9 * sin(t * 1.7), a = 6 * sin(t * 3.4);
      return [...who(75, y, 0, [[56, 30 - y - a], [38, 26 - y + a]], [[94, 30 - y - a], [112, 26 - y + a]], [[66, 104 - y], [80, 106 - y]]), ...[0, 1, 2, 3, 4].map(i => { const q = (t * 0.4 + i / 5) % 1; return star(i % 2 ? RED : GOLD, 2.2 * min(1, 5 * q, 4 * (1 - q)), 30 + 23 * i, 104 - 60 * q, 5, t + i); }), oval(TAN, 2, 75, 106, 16 - a * 0.5, 2.5)];
    },
    // is stopped in the middle of a game to fill in a form
    asked(t) {
      const x = 5 * sin(t * 3);
      return [box(TAN, 3, 20, 96, 44, 12, '#3a3029'), ...who(40, -20, 3, [[38, 82], [58, 80]], [[54, 80], [68, 80]], [[66, 104], [72, 104]], undefined), ...pad(GOLD, 66, 79, 0.65), ...who(142, 0, -7, [[122, 48], [108 + x, 46]], [[126, 56], [112 + x, 58]], [134, 152], undefined, CREAM), ...page(GOLD, 86 + x, 26, 26, 34, 3), ...[0, 1, 2].map(i => disc(TAN, 2.2, 56 + i * 9, 14 - i * 9, 2 + i, PANEL)), disc(TAN, 2.4, 94, -18, 13, PANEL), line(CREAM, 2.6, [94, -25], [94, -16]), disc(CREAM, 1.6, 94, -11, 1)];
    },
    // catches everything that was recorded
    gather(t) {
      const q = (t * 0.3) % 1, r = (t * 0.3 + 0.5) % 1, along = (P, u) => { const L = P.slice(1).map((p, i) => abs(p[0] - P[i][0]) + abs(p[1] - P[i][1])); let d = u * L.reduce((a, b) => a + b); for (let i = 0; i < L.length; i++) { if (d <= L[i]) return [mix(P[i][0], P[i + 1][0], d / L[i]), mix(P[i][1], P[i + 1][1], d / L[i])]; d -= L[i]; } return P[P.length - 1]; };
      const a = along([[190, 78], [190, 46], [858, 46], [858, 204]], q), b = along([[275, 322], [275, 372], [858, 372], [858, 216]], r), h = q > 0.92 || r > 0.92 ? 6 : 0;
      return [disc(GOLD, 2.4, ...a, 6, BROWN), box(RED, 2.4, b[0] - 6, b[1] - 6, 12, 12, '#43231a'), ...size(who(0, h, 0, [[-14, 44 - h], [-20, 24 - h]], [[14, 44 - h], [20, 24 - h]], [-9, 9]), 0.8, 916, 126)];
    },
    affect: t => mesh(64, 46, 1.12, t, sin(t * 1.3)),
    // the eye follows what moves on the screen
    gaze(t) {
      const x = 150 + 24 * sin(t * 1.6), y = 38 + 13 * sin(t * 2.7), a = 7 * sin(t * 1.6), b = 4 * sin(t * 2.7), L = (sx, sy) => line(CREAM, 3, [52 + sx * 46, 38 + sy * 24], [52 + sx * 46, 38 + sy * 36], [52 + sx * 33, 38 + sy * 36]);
      return [L(-1, -1), L(1, -1), L(1, 1), L(-1, 1), closed2([GOLD, 3.4, [[16, 38], [32, 22], [52, 16], [72, 22], [88, 38], [72, 54], [52, 60], [32, 54], [16, 38]], true], PANEL), disc(GOLD, 3, 52 + a, 38 + b, 13, BROWN), disc(RED, 3, 52 + a, 38 + b, 4), box(CREAM, 3.2, 112, 10, 78, 56), line(CREAM, 3.2, [151, 66], [151, 80]), line(CREAM, 3.2, [134, 81], [168, 81]), ...dash(TAN, 1.8, [70 + a, 38 + b], [x, y], 6, t), ...cross(RED, 2.8, x, y, 5)];
    },
    // the one who knows the game is all over the place
    dash(t) {
      const x = 96 + 46 * sin(t * 1.4), way = cos(t * 1.4), p = t * 9;
      return [...dash(TAN, 2, [22, 104], [170, 104], 11), ...who(x, 2, 9 * way, [[x - 14, 54], [x - 8, 70 + 6 * sin(p)]], [[x + 14, 50], [x + 24, 40 - 6 * sin(p)]], [x - 14 * sin(p), 104 - 7 * max(0, cos(p))], [x + 14 * sin(p), 104 - 7 * max(0, -cos(p))]), ...[0, 1, 2].map(i => line(CREAM, 2.4 * abs(way), [x - way * (28 + 7 * i), 40 + 16 * i], [x - way * (42 + 7 * i), 40 + 16 * i])), ...cross(GOLD, 2.6, 26, 20 + 3 * sin(t * 3), 6), ...cross(GOLD, 2.6, 168, 8 - 3 * sin(t * 3), 6)];
    },
    // the needle can't decide
    wrong(t) {
      const a = -0.2 + 0.9 * sin(t * 2.1) * cos(t * 1.3);
      return [arc(GOLD, 3.4, 54, 78, 42, PI, 2 * PI), line(GOLD, 3.4, [12, 78], [96, 78]), ...[-1.1, -0.55, 0, 0.55, 1.1].map(q => line(CREAM, 2.4, [54 + sin(q) * 34, 78 - cos(q) * 34], [54 + sin(q) * 38, 78 - cos(q) * 38])), line(CREAM, 3.4, [54, 78], [54 + sin(a) * 28, 78 - cos(a) * 28]), ...cross(RED, 5, 112, 34, 13)];
    },
    // two players whose traces rise and fall together
    twins(t) {
      const w = u => 9 * sin(u * 0.09 - t * 1.6) + 6 * sin(u * 0.17 - t * 1.1), m = w(76) / 15;
      const row = (c, y) => [...face(c, 3.2, 30, y, 21, m, t % 3 > 2.85 ? 0.3 : 1), line(c, 3, ...Array.from({ length: 20 }, (_, i) => [66 + i * 5, y + w(i * 5)]))];
      return [...row(GOLD, 6), ...row(RED, 74), ...[0, 1, 2].map(i => line(TAN, 2, [84 + i * 30, 34], [84 + i * 30, 46]))];
    },
    noise(t) {
      const n = floor(t * 6), P = Array.from({ length: 23 }, (_, i) => [10 + i * 5.6, 44 + (say(i, n % 97) - 0.5) * (i % 2 ? 66 : 34)]);
      return [line(TAN, 2.6, [8, 4], [8, 92], [138, 92]), line(GOLD, 2.8, ...P), ...Array.from({ length: 9 }, (_, i) => disc(i % 3 ? CREAM : RED, 1.6, 16 + say(i, 3) * 116, 4 + say(i, 7 + n % 5) * 80, 1.7))];
    },
    moods(t) {
      const m = i => sin(t * 1.4 + i * 1.9), f = (c, x, y, i) => face(c, 3.2, x, y, 22, m(i), t % 3 > 2.85 ? 0.3 : 1);
      return [...f(GOLD, 34, 14, 0), ...f(RED, 92, 14, 1), ...f(CREAM, 34, 74, 2), ...f(TAN, 92, 74, 3)];
    },
  });
  function closed2(s, fill) { return Object.assign(s, { fill }); }
})();
