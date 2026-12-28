/* The figures of the DIY drone kit page; the ground is y = 105. */
(function () {
  'use strict';
  const { CREAM, GOLD, RED, TAN, mix, ease, knee } = window.Figures;
  const { BROWN, who, move, size, spin, line, curve, shape, box, arc, disc, fade, dash, hash, phone, waves, stride, drone, beacon, play } = window.Sketchbook;
  const { sin, cos, PI, min, max, abs } = Math;
  const ground = (a, b) => curve(TAN, 2.4, [a, 106], [mix(a, b, 0.35), 105], [mix(a, b, 0.7), 106.5], [b, 105.5]);
  const lerp = (p, u) => { const n = p.length - 1, i = min(n - 1, max(0, Math.floor(u * n))), v = u * n - i; return [mix(p[i][0], p[i + 1][0], v), mix(p[i][1], p[i + 1][1], v)]; };
  const quad = (a, c, b) => Array.from({ length: 13 }, (_, i) => { const u = i / 12, v = 1 - u; return [v * v * a[0] + 2 * u * v * c[0] + u * u * b[0], v * v * a[1] + 2 * u * v * c[1] + u * u * b[1]]; });
  const dots = (c, w, path, t, n = 7) => Array.from({ length: n }, (_, i) => { const u = (i + t % 1) / n; return line(c, w, lerp(path, u), lerp(path, min(1, u + 0.45 / n))); });
  const money = (c, w, x, y, s) => [curve(c, w, [x + s * 0.5, y - s * 0.62], [x, y - s * 0.95], [x - s * 0.55, y - s * 0.6], [x - s * 0.3, y - s * 0.12], [x + s * 0.35, y + s * 0.12], [x + s * 0.55, y + s * 0.6], [x, y + s * 0.95], [x - s * 0.55, y + s * 0.6]), line(c, w, [x, y - s * 1.3], [x, y + s * 1.3])];

  play({
    // steers the drone with a phone; it answers
    remote(t) {
      const a = 0.18 * sin(t * 1.3), x = 200 + 9 * sin(t * 1.3), y = -28 + 6 * sin(t * 2.1);
      return [...who(46, 0, 2, [[60, 56], [72, 46]], [[34, 52], [62, 52]], [36, 57]), ...spin(phone(GOLD, 3, 66, 28, 15, 26, BROWN), 0.2 + a, 73, 41),
        ...dots(GOLD, 2.6, quad([92, 48], [170, 60], [x, y + 28]), t * 1.6), line(GOLD, 2.6, [x - 7, y + 35], [x, y + 26], [x + 8, y + 34]),
        ...dots(TAN, 2.4, quad([x - 50, y - 2], [92, -34], [78, 14]), t * 1.6), line(TAN, 2.4, [72, 6], [77, 16], [86, 9]), ...drone(x, y, 1.15, t, a), ground(6, 250)];
    },
    // unpacks a new drone
    gift(t) {
      const y = 24 + 4 * sin(t * 2.4), k = 3 * sin(t * 5);
      return [...who(34, 0, 1, [[22, 40], [16 + k, 20]], [[50, 42], [58 + k, 22]], [24, 44]), box(TAN, 3, 80, 72, 52, 33, '#3a3029'), line(TAN, 3, [80, 72], [68, 60]), line(TAN, 3, [132, 72], [144, 60]), line(RED, 3, [106, 72], [106, 105]), ...drone(106, y, 0.85, t, 0.1 * sin(t * 2)),
        ...[-0.7, 0, 0.7].map(a => line(GOLD, 2.4, [106 + sin(a) * 34, y - cos(a) * 26], [106 + sin(a) * 42, y - cos(a) * 34]))];
    },
    // everything that has to be near enough
    range(t) {
      const y = -8 + 3 * sin(t * 2), at = [[18, 34], [50, 74], [88, 98], [132, 98], [170, 74], [202, 34]];
      return [...at.flatMap(([a, b], i) => [...dash((t * 1.2 | 0) % 6 === i ? GOLD : TAN, 2, [110, y + 16], [a, b - 22], 7, t), beacon(a, b, 0.75, (t * 1.2 | 0) % 6 === i ? GOLD : TAN)]), ...drone(110, y, 1.15, t)];
    },
    hello(t) {
      const y = 6 + 4 * sin(t * 2.2);
      return [...drone(168, y, 0.8, t, 0.1 * sin(t * 2)), ...waves(TAN, 2.4, 128, y + 2, PI, t, 2, 8), beacon(44, 105, 1.5, GOLD), ...waves(GOLD, 2.4, 66, 78, -0.2, t + 1, 2, 9), ground(8, 214)];
    },
    // runs after it with the remote
    chase(t) {
      const p = t * 8, x = 62 + 5 * sin(t), b = 2 * abs(cos(p)), y = -22 + 6 * sin(t * 1.9);
      return [...who(x, b, 9, [[x + 10, 52 - b], [x + 25, 44 - b]], [[x + 14, 58 - b], [x + 27, 48 - b]], ...stride(x, p, 19)), box(GOLD, 2.8, x + 24, 38 - b, 15, 10, BROWN), line(GOLD, 2.4, [x + 34, 38 - b], [x + 38, 26 - b]),
        ...[0, 1, 2].map(i => { const q = (t * 2 + i / 3) % 1; return line(CREAM, 2.4 * (1 - q), [x - 26 - q * 16, 50 + i * 15], [x - 40 - q * 16, 50 + i * 15]); }),
        ...waves(GOLD, 2.4, 138, 2 + y * 0.4, 2.5, t, 3, 8), ...drone(186 + 8 * sin(t * 1.3), y, 1.05, t, 0.2), ground(4, 236)];
    },
    // the drone goes from one beacon to the next
    relay(t) {
      const u = 0.5 - 0.5 * cos(t * 0.8), x = mix(46, 194, u), at = [[24, 78], [72, 98], [120, 105], [168, 98], [216, 78]], n = at.reduce((b, p, i) => abs(p[0] - x) < abs(at[b][0] - x) ? i : b, 0);
      return [...at.map((p, i) => beacon(...p, 1, i === n ? GOLD : TAN)), ...dash(GOLD, 2.2, [at[n][0], at[n][1] - 27], [x, 6], 6, t * 2), ...drone(x, -14 + 3 * sin(t * 3), 1.05, t, 0.16 * sin(t * 0.8))];
    },
    // can't go further than the chain
    tied(t) {
      const p = 3 * sin(t * 4), x = 84 + p;
      return [...who(x, 0, 11, [[x + 8, 54], [x + 22, 60]], [[x + 6, 60], [x + 20, 68]], [x - 16, x + 7]), box(TAN, 3, 6, 82, 22, 23, '#3a3029'), ...Array.from({ length: 6 }, (_, i) => { const u = (i + 0.5) / 6; return Object.assign([GOLD, 2.4, mix(30, x - 5, u), mix(88, 66, u) + 7 * sin(PI * u), 4.4], {}); }),
        ...drone(122, -14 + 3 * sin(t * 3), 0.62, t, 0.15)];
    },
    // up a lot of steps, with a beacon on the back
    stairs(t) {
      const p = t * 3, y = 4 * abs(sin(p)), s = [[20, 105], [58, 105], [58, 90], [80, 90], [80, 75], [102, 75], [102, 60], [124, 60], [124, 45], [146, 45]];
      return [line(TAN, 3, ...s), beacon(138, 45, 0.8, GOLD), ...who(44, y, 10, [[52, 58 - y], [62, 66 - y]], [[38, 58 - y], [32, 48 - y]], [36, 105], [62, 90 - 3 * max(0, sin(p))]), ...spin([beacon(30, 56 - y, 0.95, GOLD)], -0.35, 30, 48), ...[0, 0.5].map(o => { const q = (t * 0.8 + o) % 1; return line(CREAM, 2.2 * (1 - q), [66 + q * 8, 6 + q * 6], [69 + q * 8, 11 + q * 6]); })];
    },
    // the money flies away
    costly(t) {
      return [...who(48, 0, 0, [[32, 46], [22, 32]], [[64, 46], [74, 32]], [39, 57]), ...[0, 0.33, 0.66].flatMap((o, i) => { const q = (t * 0.32 + o) % 1; return fade(money(GOLD, 3, 84 + 22 * i - 4 * sin(q * 6), 50 - 58 * q, 9), min(6 * q, 5 * (1 - q))); }), beacon(92, 105, 1), beacon(118, 105, 1), ...(sin(t * 6) > 0 ? [line(RED, 2.4, [112, 76], [117, 70]), line(RED, 2.4, [124, 76], [129, 71])] : [])];
    },
    boost: t => [...drone(98, 44 + 3 * sin(t * 2), 1.6, t), ...waves(GOLD, 3, 152, 16, -0.7, t, 4, 11)],
    // a beacon for a phone
    swap(t) {
      const o = 6 * sin(t * 2.4);
      return [beacon(54, 84, 1.7), ...waves(TAN, 2.8, 54, 40, -PI / 2, t, 3, 11), line(GOLD, 3, [96 + o, 48], [128 + o, 48]), line(GOLD, 3, [120 + o, 42], [128 + o, 48], [120 + o, 54]), line(CREAM, 3, [128 - o, 66], [96 - o, 66]), line(CREAM, 3, [104 - o, 60], [96 - o, 66], [104 - o, 72]), ...phone(GOLD, 3.4, 154, 18, 38, 66, BROWN), ...waves(RED, 2.6, 173, 60, -PI / 2, t, 3, 8)];
    },
    // on cream paper: dark lines
    idea(t) {
      const y = 3 * sin(t * 3);
      return [...who(56, 0, 0, [[42, 50], [46, 66]], [[72, 42], [86, 24 + y]], [47, 66], undefined, '#cf5f41', '#26221d'), ...phone('#26221d', 3, 80, -8 + y, 18, 30, '#eeb064'), ...[-0.9, -0.3, 0.3, 0.9].map(a => line('#b34526', 2.6, [89 + sin(a) * 24, 4 + y - cos(a) * 22], [89 + sin(a) * 32, 4 + y - cos(a) * 30]))];
    },
    // commands go one way, answers come back
    parcels(t) {
      const out = [quad([100, 140], [150, 95], [205, 150]), quad([268, 140], [300, 85], [362, 92]), quad([424, 82], [500, 52], [566, 92]), quad([724, 92], [780, 62], [842, 100])], back = [quad([836, 124], [780, 150], [726, 116]), quad([590, 130], [450, 290], [274, 190]), quad([200, 195], [150, 235], [98, 180])];
      const at = (l, q) => { const n = l.length, i = min(n - 1, Math.floor(q * n)); return lerp(l[i], ease(q * n - i)); }, a = at(out, (t * 0.22) % 1), b = at(back, (t * 0.22 + 0.4) % 1), y = 160 + 3 * sin(t * 2.4);
      return [...drone(860, y, 0.95, t), box(GOLD, 2.8, a[0] - 8, a[1] - 6, 16, 12, BROWN), disc(RED, 2.4, b[0], b[1], 6, '#5a2c1f')];
    },
    // puts the controller on top
    mount(t) {
      const d = 9 * (0.5 + 0.5 * sin(t * 1.8));
      return [...who(40, 0, 6, [[56, 46], [74, 34 - d]], [[52, 52], [72, 44 - d]], [30, 50]), ...drone(118, 62, 1.35, t * 0.12), box(RED, 3, 104, 26 - d, 28, 14, '#5a2c1f'), line(CREAM, 2.2, [110, 33 - d], [120, 33 - d]), line(RED, 2.6, [126, 26 - d], [130, 12 - d]), ...waves(GOLD, 2.2, 130, 8 - d, -PI / 2, t, 2, 7), line(TAN, 3, [78, 88], [158, 88]), line(TAN, 3, [88, 88], [86, 105]), line(TAN, 3, [148, 88], [150, 105])];
    },
    steer(t) {
      const a = 0.35 * sin(t * 1.5), x = 138 + 14 * sin(t * 1.5);
      return [...who(44, 0, 1, [[34, 54], [46, 60]], [[58, 54], [64, 58]], [35, 54]), ...spin([...phone(GOLD, 3, 42, 46, 32, 19, BROWN), line(RED, 2.4, [54, 55], [62, 55]), line(RED, 2.4, [58, 51], [58, 59])], a, 58, 56), ...drone(x, -8, 1, t, a), ...dots(GOLD, 2.4, quad([82, 52], [128, 58], [x, 16]), t * 2, 6), ground(8, 170)];
    },
    // films the band from above
    stream(t) {
      const x = 104 + 16 * sin(t * 0.9), y = -24 + 3 * sin(t * 2.3), h = max(0, sin(t * 6)) * 5;
      return [shape(GOLD, 0.6, '#ecb87326', [x, y + 14], [x + 48, 104], [x - 48, 104]), ...drone(x, y, 1, t, 0.1 * cos(t * 0.9)),
        ...[[38, RED, 0], [104, CREAM, 1], [168, GOLD, 2]].flatMap(([a, c, i]) => { const k = i === 1 ? h : 5 - h; return size(who(0, k, 0, [[-16, 32 - k], [-22, 8 - k]], [[16, 32 - k], [22, 8 - k]], [[-9, 105 - k], [9, 105 - k]], undefined, c), 0.68, a, 34); })];
    },
    // the slow clock and the quick one
    lag(t) {
      const c = (x, a, col) => [disc(col, 3.4, x, 48, 32, '#2b2521'), line(col, 3, [x, 48], [x + sin(a) * 22, 48 - cos(a) * 22]), ...[0, 1, 2, 3].map(i => line(col, 2.4, [x + sin(i * PI / 2) * 26, 48 - cos(i * PI / 2) * 26], [x + sin(i * PI / 2) * 29, 48 - cos(i * PI / 2) * 29]))];
      return [...c(50, t * 0.9, TAN), ...c(180, t * 6, RED), ...dash(GOLD, 3, [92, 48], [134, 48], 5, t * 2), line(GOLD, 3, [130, 41], [139, 48], [130, 55])];
    },
    // sees the beacon in time, and goes round it
    dodge(t) {
      const u = 0.5 - 0.5 * cos(t * 0.9), x = mix(48, 172, u), near = max(0, 1 - abs(x - 112) / 60), y = 22 - 46 * ease(near);
      return [...dash(TAN, 2, [18, 48], [206, 48], 12), beacon(112, 105, 2.3, GOLD), ...drone(x, y, 1.05, t, -0.35 * sin(t * 0.9) * (1 - near)), ...(near > 0.05 ? waves(RED, 2.8, x + (112 - x) * 0.2, y + 18, Math.atan2(70 - y, 112 - x), t * 2, 3, 8) : []), ground(20, 206)];
    },
  });
})();
