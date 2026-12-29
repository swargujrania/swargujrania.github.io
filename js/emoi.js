/* The figures of the Emoi page; the ground is y = 105. */
(function () {
  'use strict';
  const { CREAM, GOLD, RED, TAN, mix, ease } = window.Figures;
  const { PANEL, BROWN, INK, who, size, flip, line, curve, shape, box, arc, oval, disc, dash, tick, cross, hash, heart, star, page, waves, bubble, stride, face, mesh, pad, spin, fade, play, stages } = window.Sketchbook;
  const { sin, cos, PI, min, max, abs, floor } = Math;
  const RUST = '#43231a';
  // a spider graph whose shape changes with the feelings
  const spider = (x, y, r, t) => {
    const at = (i, k) => [x + sin(i * 2 * PI / 7) * r * k, y - cos(i * 2 * PI / 7) * r * k], ring = k => Array.from({ length: 8 }, (_, i) => at(i % 7, k)), v = [0.75, 0.9, 0.5, 0.8, 0.3, 0.85, 0.25];
    return [...[1, 0.75, 0.5, 0.25].map(k => [TAN, 1.8, ring(k)]), ...[0, 1, 2, 3, 4, 5, 6].map(i => line(TAN, 1.4, [x, y], at(i, 1))), Object.assign([RED, 3.2, Array.from({ length: 8 }, (_, i) => at(i % 7, v[i % 7] + 0.14 * sin(t * 1.5 + (i % 7) * 2.1)))], { fill: '#cf5f4155' })];
  };
  const screen = (x, y, a, b) => [box(CREAM, 3.2, x, y, a, b), line(CREAM, 3.2, [x + a / 2, y + b], [x + a / 2, y + b + 11]), line(CREAM, 3.2, [x + a / 2 - 13, y + b + 12], [x + a / 2 + 13, y + b + 12])];
  const cam = (x, y, a = 0) => spin([box(GOLD, 3, x - 15, y - 9, 26, 18, BROWN), shape(GOLD, 3, BROWN, [x + 11, y - 3], [x + 20, y - 8], [x + 20, y + 8], [x + 11, y + 3]), disc(RED, 1.6, x - 8, y - 3, 1.6)], a, x, y);
  const chart = (x, y, a, b, t) => { const v = i => b * (0.52 + 0.3 * sin(i * 1.9 + 0.6) + 0.16 * sin(t * 1.8 + i)), n = 5; return [line(CREAM, 3, [x, y - b], [x, y], [x + a, y]), ...Array.from({ length: n }, (_, i) => line(TAN, 2.6, [x + a * (i + 0.7) / n, y - 2], [x + a * (i + 0.7) / n, y - v(i)])), line(RED, 3, ...Array.from({ length: n }, (_, i) => [x + a * (i + 0.7) / n, y - v(i)])), ...Array.from({ length: n }, (_, i) => disc(GOLD, 2.4, x + a * (i + 0.7) / n, y - v(i), 3.4, BROWN))]; };
  const seat = (x, c, m, t, s = 1) => [...who(x, -18 + m, 0, [[x - 14, 76 - m], [x - 6, 88 - m]], [[x + 14, 76 - m], [x + 6, 88 - m]], [[x - 9, 105], [x + 9, 105]], undefined, c)];

  play({
    // a feedback form, with arrows from its questions to the notes around it
    form(t) {
      const n = 93 + 28 * (2.5 + 0.5 * sin(t * 1.8)), k = 1.6 * sin(t * 3);
      const point = (x, y, to, q) => { const s = Math.sign(to - x); return [curve(GOLD, 2.6, [x, y], [mix(x, to, 0.4), y - 3], [mix(x, to, 0.7), mix(y, q, 0.6)], [to + k * s, q]), line(GOLD, 2.6, [to - 8 * s + k * s, q - 7], [to + k * s, q], [to - 9 * s + k * s, q + 5])]; };
      return [box(CREAM, 3.4, 72, 6, 156, 250, '#0000'), line(TAN, 2, [84, 40], [216, 40]), ...[0, 1, 2, 3, 4].map(i => disc(GOLD, 2.4, 94 + 28 * i, 80, 10, '#0000')), shape(RED, 2.4, RED, [n, 92], [n + 4, 106], [n + 7, 101], [n + 13, 101]), ...[0, 1].map(i => line(TAN, 2, [92, 130 + 9 * i], [i ? 176 : 208, 130 + 9 * i])), ...[0, 1].map(i => line(TAN, 2, [92, 176 + 9 * i], [i ? 150 : 208, 176 + 9 * i])), ...[0, 1, 2].flatMap(i => face(i === 1 ? RED : CREAM, 2.4, 118 + 32 * i, 234, 10, i === 1 ? sin(t * 1.4) : 1)), ...point(234, 80, 288, 66), ...point(66, 118, 12, 70), ...point(66, 172, 12, 190), ...point(234, 222, 288, 196)];
    },
    sitting: stages(document.querySelector('.stages')),      // someone sits on the open step
    scores: t => mesh(196, 58, 1.18, t, 0.4 + 0.6 * sin(t * 1.1)),
    observe(t) {
      return [...cam(34, 40, 0.06 * sin(t * 2)), shape(GOLD, 0.6, '#ecb87322', [56, 40], [96, -10], [96, 94]), line(GOLD, 3, [32, 50], [32, 82]), line(GOLD, 3, [32, 82], [18, 105]), line(GOLD, 3, [32, 82], [46, 105]), ...mesh(134, 42, 1.12, t, sin(t * 1.3))];
    },
    spider: t => [...face(CREAM, 3.4, 36, 44, 24, sin(t * 1.5), 1), line(GOLD, 3, [70, 44], [92, 44]), line(GOLD, 3, [85, 37], [93, 44], [85, 51]), ...spider(142, 44, 44, t)],
    // stopped at the door on the way out
    door(t) {
      const w = 5 * sin(t * 4);
      return [box(TAN, 3.2, 100, 6, 42, 99), shape(GOLD, 3.2, BROWN, [100, 6], [80, -4], [80, 112], [100, 105]), disc(CREAM, 2, 85, 56, 2), ...who(24, 2, -3, [[10, 50], [4, 64]], [[38, 50], [44, 62]], [16, 34]), star(GOLD, 2.4, 10, -6, 6, t), star(GOLD, 2.4, 38, -12, 5, -t), ...who(120, 0, -4, [[102, 50], [80 + w, 44]], [[130, 54], [122, 68]], [112, 129], undefined, CREAM), ...page(GOLD, 58 + w, 26, 20, 26, 2, 2.6)];
    },
    writer(t) {
      const w = 5 * sin(t * 6);
      return [...who(44, 0, 6, [[36, 52], [58, 60]], [[66, 48], [80 + w, 50 + 3 * sin(t * 2)]], [35, 53]), ...page(GOLD, 70, 34, 42, 54, 4), line(RED, 3.4, [80 + w, 50 + 3 * sin(t * 2)], [90 + w, 36 + 3 * sin(t * 2)]), ...[0, 1].map(i => { const q = (t * 0.4 + i / 2) % 1; return star(TAN, 2 * (1 - q), 24 - 6 * i, 4 + 40 * q, 5 * (1 - q * 0.6), t); })];
    },
    // goes from the four to the five and back
    between(t) {
      const x = 96 + 14 * sin(t * 1.6) + 2 * sin(t * 7);
      return [box(GOLD, 3, 4, 18, 142, 40, BROWN), ...[20, 46, 72, 98, 124].map((a, i) => disc(CREAM, 2.6, a, 44, 6.5, abs(a - x) < 9 ? RED : PANEL)), ...[20, 46, 72, 98, 124].map((a, i) => line(CREAM, 3.6, [a, 32], [a, 30 - 1.8 * i])),
        shape(CREAM, 2.8, RED, [x + 1, 50], [x + 1, 74], [x + 7, 69], [x + 12, 79], [x + 17, 76], [x + 12, 67], [x + 20, 66])];
    },
    // hurries home; the daughter waves
    home(t) {
      const p = t * 8, b = 2 * abs(cos(p)), w = 5 * sin(t * 7);
      return [...who(38, b, 9, [[34, 54 - b], [22, 62 - b + 5 * sin(p)]], [[60, 52 - b], [70, 42 - b - 5 * sin(p)]], ...stride(38, p, 17)), ...page(TAN, 6 - (t * 3 % 6), 72, 14, 18, 1, 2.2),
        shape(GOLD, 3.2, BROWN, [96, 46], [122, 20], [148, 46], [148, 105], [96, 105]), box(CREAM, 2.8, 106, 58, 30, 47, INK), ...size(who(0, 0, 0, [[-14, 46], [-19 - w * 0.6, 26]], [[14, 54], [12, 70]], [-8, 9], undefined, RED), 0.4, 121, 62)];
    },
    later(t) {
      const y = 2 * sin(t * 3), k = 0.12 * sin(t * 8);
      return [...who(56, 0, -2, [[40, 50], [44, 64]], [[72, 46], [88, 34 + y]], [47, 66]), ...spin([disc(GOLD, 3, 104, 18, 17, BROWN), line(CREAM, 2.6, [104, 18], [104, 7]), line(CREAM, 2.6, [104, 18], [112, 21]), line(GOLD, 3, [94, 2], [89, -3]), line(GOLD, 3, [114, 2], [119, -3])], k, 104, 18), ...page(TAN, 102, 78, 20, 26, 2, 2.4)];
    },
    // measures a smile with a ruler
    ruler(t) {
      const y = 4 * sin(t * 1.7);
      return [...face(CREAM, 3.4, 98, 34, 30, 0.4 + 0.6 * sin(t * 1.7), 1), box(GOLD, 3, 42, -8, 16, 90, BROWN), ...[0, 1, 2, 3, 4].map(i => line(CREAM, 2.4, [42, 6 + i * 15], [i % 2 ? 48 : 52, 6 + i * 15])), line(RED, 3, [58, 38 + y], [66, 38 + y]), shape(RED, 2.4, RED, [36, 38 + y], [28, 33 + y], [28, 43 + y])];
    },
    // scratches the head
    forgot(t) {
      const w = 3 * sin(t * 8), q = 3 * sin(t * 2);
      return [...who(62, 0, 0, [[46, 50], [52, 66]], [[82, 34], [74 + w, 12]], [53, 72]), ...[0, 1, 2].map(i => disc(TAN, 2, 84 + 8 * i, 4 - 6 * i, 2 + i * 0.8, PANEL)), curve(GOLD, 3.4, [104, -10 + q], [106, -20 + q], [118, -20 + q], [118, -9 + q], [110, -3 + q], [110, 4 + q]), disc(GOLD, 2, 110, 12 + q, 1.8)];
    },
    // smiles because the others do
    fitin(t) {
      const m = 0.5 + 0.5 * sin(t * 1.4 + 1.2), w = 3 * sin(t * 5);
      const vote = (x, u, c) => who(x, 0, 0, [[x - 13, 50], [x - 10, 66]], [[x + 14, mix(52, 42, u)], [x + mix(12, 15, u), mix(68, 18, u) + u * w]], [x - 8, x + 9], undefined, c);
      return [...vote(24, 1, CREAM), ...vote(72, m, RED), ...vote(120, 1, CREAM)];
    },
    // laughs out loud
    natural(t) {
      const b = 2 * abs(sin(t * 7));
      return [...who(70, b, -5, [[54, 52 - b], [64, 66 - b]], [[88, 50 - b], [104, 40 - b]], [61, 80]), ...[-0.3, 0.2, 0.7].map(a => line(GOLD, 2.8, [66 + sin(a) * 20, 14 - b - cos(a) * 20], [66 + sin(a) * 28, 14 - b - cos(a) * 28])), ...heartAt(108, 8 - 4 * sin(t * 2), 8), ...heartAt(124, 26 - 4 * sin(t * 2 + 1), 5)];
    },
    happy(t) {
      const L = (sx, sy) => line(GOLD, 3.2, [75 + sx * 40, 48 + sy * 24], [75 + sx * 40, 48 + sy * 42], [75 + sx * 22, 48 + sy * 42]);
      return [L(-1, -1), L(1, -1), L(1, 1), L(-1, 1), ...face(CREAM, 3.6, 75, 48, 28, 0.8 + 0.2 * sin(t * 3), t % 3 > 2.8 ? 0.2 : 1)];
    },
    capture: t => [...who(110, 0, -3, [[96, 50], [100, 66]], [[124, 48], [128, 62]], [101, 120]), ...cam(40, 22, 0.05 * sin(t * 2)), line(GOLD, 3, [38, 32], [38, 74]), line(GOLD, 3, [38, 74], [24, 105]), line(GOLD, 3, [38, 74], [52, 105]), ...waves(TAN, 2.4, 66, 21, 0, t, 3, 7, 0.45)],
    process(t) {
      const g = (x, y, r, a) => Object.assign([RED, 3, Array.from({ length: 33 }, (_, i) => { const q = a + i / 32 * 2 * PI, k = i % 4 < 2 ? r : r * 0.76; return [x + cos(q) * k, y + sin(q) * k]; })], { fill: RUST });
      return [Object.assign(curve(GOLD, 3.4, [30, 66], [12, 62], [12, 38], [32, 36], [36, 8], [72, 2], [84, 22], [108, 14], [120, 34], [140, 38], [140, 62], [120, 66], [30, 66]), { fill: BROWN }), g(76, 58, 26, t * 0.9), disc(CREAM, 2.6, 76, 58, 8, PANEL), ...[0, 1].map(i => { const q = (t * 0.6 + i / 2) % 1; return line(CREAM, 2.6 * min(1, 4 * (1 - q)), [34 + i * 84, 102 - 26 * q], [34 + i * 84, 94 - 26 * q]); })];
    },
    visualize: t => chart(24, 94, 108, 100, t),
    camera: t => [...cam(28, 26, 0.05 * sin(t * 2)), ...waves(TAN, 2.4, 52, 27, 0.05, t, 3, 7, 0.4), ...mesh(120, 42, 1.12, t, sin(t * 1.4))],
    // bands on two fingers, wires to the meter
    hand(t) {
      const P = Array.from({ length: 13 }, (_, i) => [118 + i * 5, 36 - (sin(i * 0.8 - t * 5) * (8 + 5 * sin(t * 1.1)))]);
      return [Object.assign(curve(CREAM, 3.2, [30, 105], [32, 84], [14, 62], [8, 46], [17, 42], [30, 58], [28, 20], [29, 4], [38, 4], [41, 38], [44, -4], [46, -14], [55, -12], [55, 38], [60, 2], [63, -6], [71, -2], [68, 42], [75, 18], [79, 12], [86, 18], [80, 58], [72, 84], [72, 105]), { fill: PANEL }), line(RED, 6, [30, 14], [39, 14]), line(RED, 6, [46, -2], [55, -1]),
        curve(RED, 2.4, [39, 14], [70, -30], [104, -20], [110, 20]), curve(RED, 2.4, [55, -1], [80, -18], [100, 0], [110, 30]), box(GOLD, 3.2, 110, 10, 74, 52, BROWN), line(CREAM, 2.6, ...P)];
    },
    // walks round the circle of feelings, and looks the part
    feeling(t) {
      const a = -0.55 + t * 0.28, k = 92, x = 460 + cos(a) * k, y = 232 - sin(a) * k, up = max(0, sin(a)), good = cos(a), j = 9 * up * abs(sin(t * 7)), h = min(0, sin(a)) * 13 + j, w = 26 * good + 10 * up;
      return size(who(0, h, good > 0 ? 0 : 5 * -good, [[-15, 48 - h - w * 0.6], [-20 - 4 * up, 60 - h - w * 1.5]], [[15, 48 - h - w * 0.6], [20 + 4 * up, 60 - h - w * 1.5]], [[-9, 105 - j], [9, 105 - j]]), 0.72, x, y - 40);
    },
    bars: t => chart(12, 92, 124, 104, t),
    web: t => spider(75, 40, 58, t),
    wave: t => [line(CREAM, 3, [12, -16], [12, 92], [140, 92]), line(RED, 3.2, ...Array.from({ length: 30 }, (_, i) => [16 + i * 4.1, 42 + sin(i * 0.72 - t * 3) * (12 + 14 * sin(i * 0.13 + t * 0.6))]))],
    // watches someone use a product, through a magnifier
    tester(t) {
      const x = 6 * sin(t * 1.4);
      return [...who(28, 0, 6, [[24, 52], [34, 66]], [[50, 48], [68 + x, 46]], [19, 38]), line(GOLD, 4.4, [68 + x, 46], [80 + x, 36]), disc(GOLD, 3.8, 96 + x, 22, 21, '#ecb87318'), ...face(CREAM, 2.8, 96 + x, 22, 11, sin(t * 1.4)), ...seat(142, CREAM, 0, t), box(GOLD, 2.8, 132, 80, 20, 13, BROWN)];
    },
    gaming(t) {
      const k = 1.6 * sin(t * 9);
      return [box(TAN, 3, 12, 96, 46, 11, '#3a3029'), ...who(36, -20, 5, [[34, 82], [54, 80 + k]], [[50, 80], [64, 80 - k]], [[66, 104], [72, 104]], undefined), ...pad(GOLD, 62, 79, 0.7, k * 0.03), ...screen(108, 22, 70, 46), disc(GOLD, 2.6, 130, 46 - 14 * abs(sin(t * 3)), 5, BROWN), line(RED, 3, [150, 62], [150, 52], [158, 52], [158, 62]), ...heartAt(36, -8 + 3 * sin(t * 3), 7), ...heartAt(56, 2 + 3 * sin(t * 3 + 1), 4.5)];
    },
    movie(t) {
      const m = sin(t * 0.9);
      return [box(CREAM, 3.4, 30, -20, 130, 56), shape(RED, 3, RUST, [84, -6], [106, 8 + sin(t * 3)], [84, 22]), ...[0, 1, 2, 3, 4, 5].map(i => box(TAN, 2, 36 + 21 * i, -16, 8, 5)), ...[0, 1, 2, 3, 4, 5].map(i => box(TAN, 2, 36 + 21 * i, 27, 8, 5)), ...[44, 95, 146].flatMap((x, i) => [...face([RED, CREAM, GOLD][i], 3, x, 68, 13, [m, 1, -m][i]), curve([RED, CREAM, GOLD][i], 3, [x - 18, 105], [x - 14, 87], [x + 14, 87], [x + 18, 105])])];
    },
    talk(t) {
      const w = 7 * sin(t * 4);
      return [...who(30, 0, 2, [[16, 50], [22, 66]], [[48, 42], [62, 28 + w]], [21, 40]), bubbleAt(66, -8), line(CREAM, 2.4, [54, -12], [78, -12]), line(CREAM, 2.4, [54, -4], [70, -4]), ...[96, 128, 160].flatMap((x, i) => { const h = i === floor(t * 0.8) % 3 ? 20 : 0; return size(who(0, -18, 0, [[-14, 76], [-6, 88]], h ? [[15, 56], [18, 34]] : [[14, 76], [6, 88]], [[-9, 105], [9, 105]], undefined, [CREAM, GOLD, TAN][i]), 0.9, x, 11); })];
    },
    // turns the table; on cream paper
    table(t) {
      const a = 0.35 + 0.35 * sin(t * 2.2), c = RED, d = CREAM;
      return [...who(34, 0, 5, [[48, 54], [66, 60 - 26 * a]], [[50, 62], [68, 68 - 26 * a]], [22, 44], undefined, c, d), ...spin([oval(GOLD, 3.4, 98, 62, 34, 7, BROWN), line(GOLD, 4, [98, 69], [98, 98]), oval(GOLD, 3, 98, 101, 15, 4, BROWN)], a, 122, 98), ...spin(page2(d, 96 + 24 * a, 14 - 34 * a), a * 2, 104, 20)];
    },
  });
  function heartAt(x, y, s) { return [heart(RED, 2.6, x, y, s, RUST)]; }
  function bubbleAt(x, y) { return bubble(GOLD, 3, x, y, 20, 13, -1, BROWN); }
  function page2(c, x, y) { return [box(c, 2.6, x, y, 18, 24, PANEL), line(c, 2, [x + 4, y + 8], [x + 14, y + 8]), line(c, 2, [x + 4, y + 14], [x + 12, y + 14])]; }
})();
