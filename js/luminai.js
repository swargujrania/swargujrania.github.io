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
    // each one inside an icosahedron, reaching for its corners; the machine answers with the mirrored gesture (Gujrania, Long & Magerko, 2019)
    kin(t) {
      const a = 0.2 + 0.12 * sin(t * 0.7), b = 0.12 + 0.07 * sin(t * 0.9), F = 1.618, k = 74 / Math.hypot(1, F), Y = 54;
      const V = [];
      for (const p of [1, -1]) for (const q of [F, -F]) V.push([0, p, q], [p, q, 0], [q, 0, p]);
      const at = V.map(([x, y, z]) => { const X = x * cos(a) + z * sin(a), Z = z * cos(a) - x * sin(a); return [X * k, (y * cos(b) - Z * sin(b)) * k, (y * sin(b) + Z * cos(b)) * k]; });
      const find = (x, y, z) => at[V.findIndex(v => abs(v[0] - x) + abs(v[1] - y) + abs(v[2] - z) < 0.01)];
      const UL = find(-1, -F, 0), UR = find(1, -F, 0), L = find(-F, 0, -1), E = find(F, 0, 1);
      const reach = [[UL, E], [L, UR], [UL, UR], [L, E]];
      const one = (u, wide = 0, up = 38) => {
        const q = u % 4, i = floor(q), s = span(q - i, 0.5, 1), P = reach[i], Q = reach[(i + 1) % 4];
        const hold = [0, 1].map(n => [mix(P[n][0], Q[n][0], s), mix(P[n][1], Q[n][1], s)]), mid = (hold[0][0] + hold[1][0]) * 0.06;
        const arm = (p, way) => { const sh = [mid - wide * way, up - Y], d = Math.hypot(p[0] - sh[0], p[1] - sh[1]), x = (p[0] - sh[0]) / d, y = (p[1] - sh[1]) / d; return [[sh[0] + x * 20 - y * 5 * way, sh[1] + y * 20 + x * 5 * way], [sh[0] + x * 39, sh[1] + y * 39]]; };
        return { hold, arms: [arm(hold[0], 1), arm(hold[1], -1)], mid };
      };
      const cage = (c, W) => { const o = []; for (let i = 0; i < 12; i++) for (let n = i + 1; n < 12; n++) if (Math.hypot(...V[i].map((v, m) => v - V[n][m])) < 2.1) o.push([at[i][2] + at[n][2] < -2 ? W : c, at[i][2] + at[n][2] < -2 ? 1.8 : 2.8, [at[i].slice(0, 2), at[n].slice(0, 2)]]); return o.sort((p, q) => p[1] - q[1]); };
      const dots = (o, c) => o.hold.flatMap((h, i) => [line(c, 2, ...[0.3, 0.5].map(n => [mix(o.arms[i][1][0], h[0], n), mix(o.arms[i][1][1], h[1], n)])), Object.assign([c, 3, h[0], h[1], 4.6], { fill: c })]);
      const m = one(t * 0.55), r = one(t * 0.55 + 4 - Math.min(0.3, t * 0.2), 11, 43);
      const man = move(who(RED, 0, 0, m.mid, m.arms[0].map(p => [p[0], p[1] + Y]), m.arms[1].map(p => [p[0], p[1] + Y]), [-13, 13]), 0, -Y);
      const bot = move(robot(0, [[r.arms[0][0][0], r.arms[0][0][1] + Y], [r.arms[0][1][0], r.arms[0][1][1] + Y]], [[r.arms[1][0][0], r.arms[1][0][1] + Y], [r.arms[1][1][0], r.arms[1][1][1] + Y]]), 0, -Y);
      const X = 160 - E[0];
      return [...move(cage(GOLD, WIRE), X, Y), ...move(man, X, Y), ...move(dots(m, GOLD), X, Y), ...flip(move([...cage(LILAC, WIRE), ...bot, ...dots(r, LILAC)], X, Y), 320)];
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
})();
