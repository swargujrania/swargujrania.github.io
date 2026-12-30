/* The LuminAI page only: its figures. Goes after stories.js. */
(function () {
  'use strict';
  const { CREAM, GOLD, RED, TAN, WIRE, mix, span } = window.Figures;
  const { PANEL, BROWN, LILAC, who, move, flip, paint, size, when, line, curve, shape, box, arc, oval, poses, says, solid, play } = window.Stories;
  const { sin, cos, PI, abs, floor } = Math;

  // the steps of the dance, at x = 0
  const steps = (c, head) => [
    who(c, 0, 0, -4, [[-20, 30], [-35, 12]], [[18, 46], [35, 52]], [-14, 11], undefined, head),
    who(c, 0, 12, 5, [[-15, 16], [-30, -2]], [[24, 14], [38, -4]], [[-30, 82], [27, 86]], undefined, head),
    who(c, 0, -13, 9, [[-12, 62], [-32, 58]], [[26, 50], [45, 40]], [-25, 20], undefined, head),
    who(c, 0, 0, 13, [[-6, 34], [-25, 24]], [[33, 32], [50, 18]], [[1, 105], [-37, 64]], undefined, head),
    who(c, 0, 3, 0, [[-19, 24], [-7, 0]], [[19, 24], [7, 0]], [[-2, 105], [6, 82]], undefined, head),
  ];
  const HUMAN = steps(RED), SHADE = steps(LILAC, LILAC), PALE = steps(CREAM);
  const beat = t => t * 0.95;
  const robot = (x, a, b, y = 0) => [box(CREAM, 3.4, x - 12, 12 - y, 24, 19, PANEL), line(CREAM, 2.8, [x, 12 - y], [x, 3 - y]), [GOLD, 2.8, x, y ? 0 - y : 0, 2.6], line(GOLD, 3.2, [x - 5, 20 - y], [x - 5, 22 - y]), line(GOLD, 3.2, [x + 5, 20 - y], [x + 5, 22 - y]),
    box(CREAM, 3.6, x - 11, 37 - y, 22, 32, PANEL), line(CREAM, 3.6, [x - 11, 43 - y], ...a), line(CREAM, 3.6, [x + 11, 43 - y], ...b), line(CREAM, 3.6, [x - 6, 69 - y], [x - 7, 105 - y * 0.5], [x - 13, 105 - y * 0.5]), line(CREAM, 3.6, [x + 6, 69 - y], [x + 7, 105 - y], [x + 13, 105 - y])];

  // someone in front of the screen, and the shadow on it
  const stage = (man, shade) => [shape(CREAM, 3.2, '#3a332c', [86, 20], [172, 20], [172, 116], [86, 116]), ...move(size(shade, 0.72, 0.86), 129, 32), ...move(size(man, 0.9, 0.95), 40, 26)];

  play({
    human: t => poses(HUMAN, beat(t)),
    // the same steps, a little late
    shade: t => poses(SHADE, beat(t - 0.75) + 10),
    cube: t => solid('cube', GOLD, 3, 0, 0, 40, t * 0.6, 0.55),
    ico: t => solid('ico', GOLD, 3, 0, 0, 40, t * 0.6, 0.3),
    // person and machine hold one icosahedron between them
    kin(t) {
      const y = 40 + 4 * sin(t * 1.8), a = 0.12 * sin(t * 1.1), at = (d, r) => [110 + cos(d * PI / 180 + a) * r, y + sin(d * PI / 180 + a) * r];
      const O = [-90, -30, 30, 90, 150, 210].map(d => at(d, 38)), I = [-90, 30, 150].map(d => at(d, 20)), n = 3 * sin(t * 1.8);
      const arms = (hand, s) => [[[mix(s, hand[0], 0.5), 49 + n * 0.4], hand], [[s < 110 ? s - 17 : s + 17, 48], [s < 110 ? s - 25 : s + 25, 62 + n]]];
      const L = arms(O[4], 36), Q = arms(O[2], 184), bot = who(LILAC, 184, 0, 0, Q[0], Q[1], [174, 194], undefined, LILAC);
      bot[5] = box(LILAC, 4, 173, 8, 22, 19, PANEL);
      return [...who(RED, 36, 0, 0, L[1], L[0], [26, 46]), ...bot, line(LILAC, 3.4, [180, 16], [180, 19]), line(LILAC, 3.4, [188, 16], [188, 19]),
        line(GOLD, 3.4, ...O, O[0]), line(GOLD, 3.4, ...I, I[0]), line(GOLD, 3.4, O[5], I[0], O[1]), line(GOLD, 3.4, O[1], I[1], O[3]), line(GOLD, 3.4, O[3], I[2], O[5]), line(GOLD, 3.4, I[0], O[0]), line(GOLD, 3.4, I[1], O[2]), line(GOLD, 3.4, I[2], O[4])];
    },

    // on-going work
    inside: t => [...solid('ico', GOLD, 2.8, 60, 50, 58, t * 0.45, 0.3, 0.4), ...move(size(poses(HUMAN, beat(t)), 0.62, 0.86), 60, 16)],
    // loose dots find their group
    clusters(t) {
      const k = span((t * 0.22) % 1, 0.1, 0.45) - span((t * 0.22) % 1, 0.9, 1), A = [38, 66], B = [104, 34];
      const free = [[10, 20], [34, 12], [60, 28], [14, 92], [70, 88], [78, 60], [130, 84], [96, 96], [134, 12], [62, 6]];
      return [oval(TAN, k > 0.6 ? 3 : 0, ...A, 29), oval(TAN, k > 0.6 ? 3 : 0, ...B, 29), ...free.map(([x, y], i) => { const [cx, cy] = i % 2 ? B : A, a = i * 1.257 + t * 0.3, r = i > 7 ? 0 : 15; return Object.assign([i % 2 ? RED : GOLD, 3, mix(x, cx + cos(a) * r, k), mix(y, cy + sin(a) * r, k), 4.5], { fill: i % 2 ? '#8a3a26' : '#8a6330' }); })];
    },
    // shows people what goes on in the head of the machine
    teach(t) {
      const n = 3 * sin(t * 3), s = floor(t * 1.5) % 3;
      return [oval(CREAM, 3.4, 98, 28, 24, 27, PANEL), line(CREAM, 3.4, [92, 55], [91, 64], [72, 70]), line(CREAM, 3.4, [104, 55], [105, 64], [124, 70]), ...[0, 1, 2].flatMap(i => { const y = 16 + i * 12, e = i % 2 ? 128 : 68, m = i % 2 ? 100 : 96, c = i === s ? GOLD : TAN; return [line(c, 2.6, [e, y], [m, y]), [c, 2.6, m, y, 2.4]]; }),
        ...who(RED, 34, 0, 3, [[20, 50], [25, 66]], [[52, 44], [64, 30 + n]], [24, 45]), ...[0, 1].flatMap(i => move(size(who(CREAM, 0, 0, 0, [[-15, 50], [-9, 66]], [[15, 40], [18, 22 + n * (i ? 1 : -1)]], [-9, 9]), 0.42, 0.7), 84 + i * 27, 62))];
    },

    // role
    lens(t) {
      const x = 62 + 9 * sin(t * 1.1), y = 34 + 7 * cos(t * 1.3);
      return [...move(poses(PALE, beat(t)), 60, 0), oval(GOLD, 4.4, x, y, 27, 27, '#ecb87320'), line(GOLD, 6, [x + 20, y + 20], [x + 39, y + 39])];
    },
    // the band on the arm feels every muscle
    band(t) {
      const w = 7 * sin(t * 4), g = (t * 1.3) % 1;
      return [...who(RED, 48, 0, 2, [[32, 50], [38, 66]], [[70, 38], [78 + w * 0.6, 12]], [37, 59]), line(GOLD, 8, [73 + w * 0.12, 30], [75 + w * 0.3, 23]), ...[0, 1, 2].map(i => arc(GOLD, 2.8 * (1 - g * 0.6), 79, 25, 14 + i * 8 + 5 * g, -0.6, 0.6)), line(TAN, 2.8, [94, 84], [101, 84], [105, 74], [112, 95], [117, 80], [121, 84], [132, 84])];
    },
    // makes simple shapes of it
    shapes(t) {
      const w = 5 * sin(t * 3);
      return [...who(RED, 34, 0, 4, [[48, 54], [62, 60]], [[50, 48], [64, 44 + w]], [23, 45]), ...solid('cube', GOLD, 3, 84, 80, 27, 0.6 + 0.35 * sin(t), 0.5), oval(CREAM, 3, 118, 88, 16, 16, PANEL), arc(CREAM, 1.6, 118, 88, 16, 0, PI, 5), shape(RED, 3, '#5a2c1f', [82, 44 + w], [98, 8 + w], [112, 44 + w]), line(RED, 2.2, [98, 8 + w], [102, 38 + w], [112, 44 + w])];
    },
    // the model steps into the machine
    merge(t) {
      const k = 0.5 - 0.5 * cos(t * 0.9), man = poses(HUMAN, beat(t));
      return [...move(paint(man, LILAC), mix(98, 66, k), -4), ...move(man, 50, 0)];
    },

    // paradigms
    joints(t) {
      const m = move(poses(PALE, beat(t)), 60, 0), at = [...m[0][2].slice(0, 3), ...m[1][2].slice(1, 3), ...m[2][2].slice(0, 1), ...m[3][2].slice(1), ...m[4][2].slice(1)], s = floor(t * 3) % at.length;
      return [...m, ...at.map(([x, y], i) => Object.assign([GOLD, 2.8, x, y, i === s ? 6 : 3.4], { fill: i === s ? GOLD : BROWN }))];
    },
    hull(t) {
      const m = move(poses(HUMAN, beat(t)), 60, 0), P = [[m[5][2], m[5][3] - 16], m[4][2][2], m[1][2][2], m[0][2][2], m[3][2][2]];
      return [shape(GOLD, 3, '#ecb87318', ...P), ...P.slice(1).map(p => line(GOLD, 1.4, P[0], p)), ...m];
    },
    kinesphere: t => [...solid('ico', TAN, 2.6, 60, 52, 62, 0.4, 0.3, 0.4), ...move(size(poses(HUMAN, beat(t)), 0.66, 0.9), 60, 16), curve(GOLD, 2.6, ...Array.from({ length: 8 }, (_, i) => { const a = t * 1.6 - i * 0.16; return [60 + cos(a) * 50, 50 + sin(a * 1.4) * 40]; }))],

    // each quality of movement, from one end to the other
    focus(t) {
      const q = 0.5 - 0.5 * cos(t * 1.4), A = [mix(78, 124, q), 38], wave = n => [228 + 44 * n, 38 + 20 * sin(n * 9)], B = wave(q);
      return [...who(RED, 46, 0, 3, [[33, 50], [27, 66]], [[64, 42], A], [36, 57]), line(TAN, 2, [78, 38], [134, 38]), Object.assign([GOLD, 3, 138, 38, 5], { fill: GOLD }),
        ...who(RED, 196, 0, 3, [[183, 50], [177, 66]], [[213, 44], B], [186, 207]), [TAN, 2, Array.from({ length: 13 }, (_, i) => wave(i / 12)), true], Object.assign([GOLD, 3, 288, 38, 5], { fill: GOLD })];
    },
    mass(t) {
      const k = 0.5 - 0.5 * cos(t * 1.1), y = mix(62, 50, k), f = 5 * sin(t * 1.8);
      return [...who(RED, 66, -8 * (1 - k), 5, [[56, y + 6], [66, y + 14]], [[88, y + 2], [98, y + 14]], [54, 80]), box(GOLD, 3.6, 78, y - 14, 34, 28, BROWN),
        ...who(RED, 214, 5, -2, [[199, 34], [189, 20 + f * 0.5]], [[230, 32], [240, 16 + f]], [208, 221]), oval(GOLD, 3.2, 246, -8 + f, 13, 15, PANEL), line(GOLD, 2, [246, 7 + f], [240, 16 + f])];
    },
    pace(t) {
      const q = (t * 0.5) % 1, k = span(q, 0.3, 0.38) - span(q, 0.8, 0.95), s = 0.5 - 0.5 * cos(t * 0.8), burst = k > 0.9 && q < 0.62;
      return [...who(RED, 60, 0, 4 * k, [[46, 50], [39, 64]], [[mix(70, 80, k), mix(52, 36, k)], [mix(62, 102, k), mix(66, 30, k)]], [49, 71 + 6 * k]), ...[-0.6, 0, 0.6].map(d => line(GOLD, burst ? 3 : 0, [110 + 2 * cos(d), 30 + 12 * sin(d)], [122, 30 + 24 * sin(d)])),
        ...who(RED, 210, 0, 1, [[196, 50], [189, 64]], [[210 + 20 * cos(1.2 - 2.2 * s), 38 + 20 * sin(1.2 - 2.2 * s)], [211 + 40 * cos(1.2 - 2.2 * s), 38 + 40 * sin(1.2 - 2.2 * s)]], [199, 221]), arc(GOLD, 2.6, 211, 38, 50, -1, 1.2)];
    },
    loose(t) {
      const w = sin(t * 2.6), v = cos(t * 2.6), n = 1.5 * sin(t * 9);
      return [...who(RED, 66, 3 * abs(w), 6 * w, [[47, 40 - 10 * w], [30, 30 - 24 * w]], [[85, 40 + 10 * w], [102, 30 + 24 * w]], [54 - 3 * v, 78 + 3 * v]), arc(GOLD, 2.6, 66, 36, 48, -0.6, 0.6), arc(GOLD, 2.6, 66, 36, 48, PI - 0.6, PI + 0.6),
        ...who(RED, 214, 0, 0, [[202, 52], [211, 58 + n]], [[226, 52], [217, 58 - n]], [210, 218]), line(GOLD, 2.6, [194, 0], [194, 105]), line(GOLD, 2.6, [234, 0], [234, 105])];
    },

    // the shadow on the screen does what the one in front does
    curtain(t) {
      const m = poses(HUMAN, beat(t)), late = poses(SHADE, beat(t - 0.5) + 10);
      return [shape(CREAM, 3.4, '#3a332c', [84, -66], [226, -34], [226, 96], [84, 62]), ...move(size(late, 0.92), 158, -38), ...move(m, 56, 14), line(WIRE, 2.8, [8, 120], [112, 120])];
    },
    // how it answers: you move, it copies, it changes the step, or it remembers another
    you: t => [...move(poses(HUMAN, beat(t)), 62, 14), ...[0, 1].flatMap(i => { const k = 5 * ((t * 1.2 + i * 0.4) % 1); return [arc(GOLD, 2.8, 62, 62, 62 + i * 10 + k, -0.5, 0.35), arc(GOLD, 2.8, 62, 62, 62 + i * 10 + k, PI - 0.35, PI + 0.5)]; })],
    copy: t => stage(poses(HUMAN, beat(t)), poses(SHADE, beat(t - 0.12) + 10)),
    vary: t => [...stage(poses(HUMAN, beat(t)), flip(poses(SHADE, beat(t - 0.12) + 10), 0)), ...[1, -1].map(s => arc(GOLD, 2.8, 130, 6, 15, s > 0 ? 0.3 : PI + 0.3, s > 0 ? PI - 0.5 : 2 * PI - 0.5, 6)), line(GOLD, 2.8, [110, 2], [116, 9], [123, 5]), line(GOLD, 2.8, [150, 10], [144, 3], [137, 7])],
    recall(t) {
      const n = floor(t * 0.8) % 3;
      return [...stage(poses(HUMAN, beat(t)), poses(SHADE, beat(t - 0.4) + 12.4)), ...[0, 1, 2].flatMap(i => [box(i === n ? GOLD : TAN, i === n ? 3 : 2, 91 + i * 27, -14, 22, 26, PANEL), ...move(size(paint([SHADE[1], SHADE[3], SHADE[2]][i], i === n ? LILAC : TAN), 0.17, 0.42), 102 + i * 27, -11)])];
    },
    core: t => poses(HUMAN, beat(t)),

    // slow and sustained, then sudden
    tempo(t) {
      const q = (t * 0.3) % 1, fast = q > 0.55, k = fast ? 1 - span(q, 0.62, 0.7) : span(q, 0.02, 0.5), x = mix(30, 128, k), y = n => 60 - 26 * sin(PI * n), pts = Array.from({ length: 8 }, (_, i) => [84 + i * 14, y(i / 7) - 44]);
      const man = who(RED, 60, 0, mix(-6, 8, k), [[44, 52], [36, 66]], [[mix(66, 78, k), mix(52, 36, k)], [mix(56, 96, k), mix(70, 28, k)]], [49, 73]);
      return [...man, curve(TAN, 2.6, ...pts), line(CREAM, 2.6, [84, 28], [84, -30]), line(CREAM, 2.6, [84, 28], [188, 28]), Object.assign([GOLD, 3, 84 + 98 * k, y(k) - 44, 4.5], { fill: GOLD }), ...when(fast && q < 0.74, [0, 1, 2].map(i => line(CREAM, 2.8, [102 + i * 3, 44 + i * 9], [124 + i * 3, 44 + i * 9])))];
    },
    // sensors all over
    suit(t) {
      const m = move(poses(PALE, beat(t)), 88, 0), at = [m[0][2][1], m[0][2][2], m[1][2][1], m[1][2][2], m[2][2][0], m[3][2][1], m[3][2][2], m[4][2][1], m[4][2][2]], g = (t * 1.1) % 1;
      return [...solid('ico', WIRE, 2.6, 88, 50, 74, t * 0.3, 0.3, 0.6), ...m, ...at.map(([x, y]) => Object.assign([RED, 2.6, x, y, 4], { fill: '#8a3a26' })), box(GOLD, 3, 2, 88, 28, 12, BROWN), [GOLD, 2.2, 10, 94, 2], [GOLD, 2.2, 21, 94, 2], ...[0, 1].map(i => arc(GOLD, 2.6 * (1 - g * 0.6), 18, 84, 12 + 9 * i + 5 * g, -1.2, -0.2))];
    },
  });
  window.Stories.tabs();
})();
