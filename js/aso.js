/* The Audience's Voice page only: its figures. Goes after stories.js. */
(function () {
  'use strict';
  const { CREAM, GOLD, RED, TAN, WIRE, mix, span, closed } = window.Figures;
  const { PANEL, BROWN, ALERT, RUST, who, keep, move, flip, size, gone, when, line, curve, shape, box, arc, oval, tick, cross, stride, walker, phone, says, note, coin, play } = window.Stories;
  const { sin, cos, PI, abs, max, min, floor } = Math;

  // a sheet with a few lines on it, its corner at (x, y)
  const sheet = (c, x, y, w = 24, h = 32, n = 3, fill = PANEL) => [box(c, 2.8, x, y, w, h, fill), ...Array.from({ length: n }, (_, i) => line(c, 2, [x + 5, y + 8 + i * (h - 12) / n], [x + w - (i === n - 1 ? 9 : 5), y + 8 + i * (h - 12) / n]))];
  // someone who stands
  const stands = (c, x, h = 0) => who(c, x, h, 0, [[x - 14, 50], [x - 9, 66]], [[x + 14, 50], [x + 9, 66]], [x - 8, x + 8]);
  // someone seen down to the seat in front
  const seated = (c, x, y, up = 0) => [line(c, 4.4, [x, y], [x, y - 24]), line(c, 4.4, [x - 13, y - 6], [x, y - 20], [x + 13, y - 6 - up * 24]), [CREAM, 4, x, y - 36, 10]];
  const violin = (c, x, t) => { const b = 6 * sin(t * 4); return [...who(c, x, 0.8 * abs(sin(t * 4)), 2, [[x - 16, 40], [x - 4 + b, 27]], [[x + 13, 42], [x + 27, 26]], [x - 8, x + 9]), closed([GOLD, 2.8, [[x + 5, 26], [x + 12, 22], [x + 17, 24], [x + 17, 30], [x + 11, 33], [x + 5, 26]], true], BROWN), line(GOLD, 2.8, [x + 16, 26], [x + 30, 19]), line(CREAM, 2.4, [x - 10 + b, 38], [x + 20 + b * 0.6, 14])]; };
  const face = (c, x, y, r, sad) => [closed([c, 3, x, y, r], PANEL), line(c, 2.6, [x - r * 0.35, y - r * 0.25], [x - r * 0.35, y - r * 0.05]), line(c, 2.6, [x + r * 0.35, y - r * 0.25], [x + r * 0.35, y - r * 0.05]), arc(c, 2.4, x, sad ? y + r * 0.6 : y + r * 0.1, r * 0.45, sad ? PI * 1.15 : PI * 0.15, sad ? PI * 1.85 : PI * 0.85)];
  const code = (c, x, y, k = 1) => [box(c, 2.4 * k, x, y, 8 * k, 8 * k, 'none'), box(c, 2.4 * k, x + 14 * k, y, 8 * k, 8 * k, 'none'), box(c, 2.4 * k, x, y + 14 * k, 8 * k, 8 * k, 'none'), line(c, 2.4 * k, [x + 14 * k, y + 14 * k], [x + 22 * k, y + 14 * k], [x + 22 * k, y + 22 * k]), line(c, 2.4 * k, [x + 15 * k, y + 21 * k], [x + 17 * k, y + 21 * k])];

  const star = (c, x, y, r) => closed([c, 2, Array.from({ length: 11 }, (_, i) => { const a = -PI / 2 + i * PI / 5, q = i % 2 ? r * 0.45 : r; return [x + cos(a) * q, y + sin(a) * q]; })], c);
  const heart = (c, x, y, r) => closed([c, 2, [[x, y + r], [x - r, y], [x - r * 0.9, y - r * 0.7], [x - r * 0.3, y - r * 0.8], [x, y - r * 0.25], [x + r * 0.3, y - r * 0.8], [x + r * 0.9, y - r * 0.7], [x + r, y], [x, y + r]]], c);
  const smile = (c, x, y) => [c, 2.6, [[x - 7, y - 1], [x - 4, y + 4], [x, y + 5.5], [x + 4, y + 4], [x + 7, y - 1]], true];

  const FIGS = {
    // at a concert, the audience says what it thinks and someone writes it down
    listens(t) {
      const q = (t * 0.55) % 4, n = floor(q), u = q - n, w = 2 * sin(t * 11), X = [92, 136, 180];
      const says_ = i => { const x = X[i], y = 68 - 3 * sin(min(1, u * 3) * PI / 2), what = [heart(ALERT, x, y - 17, 6), star(GOLD, x, y - 16.5, 7.5), smile(CREAM, x, y - 16.5)]; return when(n === i || n === 3, [shape(CREAM, 3, PANEL, [x - 17, y - 28], [x + 17, y - 28], [x + 17, y - 7], [x + 4, y - 7], [x, y], [x - 4, y - 7], [x - 17, y - 7]), what[i]]); };
      const player = move(size(violin(TAN, 0, t), 0.56, 0.72), 132, -34);
      return [shape(TAN, 3.2, BROWN, [84, 25], [194, 25], [202, 35], [76, 35]), ...player, ...note(GOLD, 164, -8 + 3 * sin(t * 3), 0.8, 0.15 * sin(t * 3)), ...note(CREAM, 180, -20 + 3 * sin(t * 3 + 2), 0.7, 0.15 * sin(t * 3 + 2)),
        ...X.flatMap((x, i) => [...seated(i === 1 ? TAN : CREAM, x, 116, n === i ? max(0, sin(u * PI)) : 0), arc(WIRE, 3.4, x, 120, 17, PI, 2 * PI, 14)]), line(WIRE, 3.4, [68, 120], [204, 120]),
        ...X.flatMap((_, i) => says_(i)),
        ...move([...who(RED, 34, 0, 4, [[22, 52], [42, 64]], [[52, 54], [58 + w * 0.6, 50 + 4 * min(n, 2)]], [25, 43]), box(CREAM, 3, 42, 40, 21, 27), line(GOLD, 3, [48, 40], [57, 40]), ...[0, 1, 2].flatMap(i => [line(CREAM, 2, [47, 47 + i * 6], [i < n ? 58 : 50, 47 + i * 6])])], 0, 15)];
    },
    // a way with a stop that is missing
    astray(t) {
      const q = (t * 0.5) % 3, u = min(1, q), x = q < 1 ? mix(14, 52, u) : q < 2.4 ? 52 : mix(52, 14, (q - 2.4) / 0.6), lost = q > 1 && q < 2.4, w = 4 * sin(t * 8);
      return [...[14, 52, 128].map(X => box(CREAM, 3, X - 6, 107, 12, 12)), line(TAN, 2.6, [22, 113], [44, 113]), ...[62, 72, 104, 114].map(X => line(TAN, 2.6, [X, 113], [X + 5, 113])), ...cross(ALERT, 4, 90, 113, 7), ...(lost ? who(RED, x, 0, 0, [[x - 13, 46], [x - 3, 32]], [[x + 14, 48], [x + 23, 38 + w]], [x - 8, x + 8]) : move(q < 1 ? walker(RED, 0, t * 6) : flip(walker(RED, 0, t * 6), 0), x, 0)), ...when(lost, [curve(GOLD, 3.2, [82, 34], [84, 26], [91, 25], [94, 31], [90, 37], [87, 43]), closed([GOLD, 2, 87, 50, 1.6], GOLD)])];
    },
    // one asks, one answers
    asks(t) {
      const n = floor(t * 1.3) % 3, w = 3 * sin(t * 9);
      return [...who(RED, 34, 0, 4, [[24, 50], [38, 58]], [[48, 52], [50 + w * 0.6, 54]], [25, 43]), ...sheet(CREAM, 38, 50, 20, 24, 3), ...who(CREAM, 104, 0, -2, [[90, 50], [82, 40 + w]], [[117, 50], [111, 66]], [96, 112]), ...when(n > 0, says(GOLD, 92, 0, 38, 20, 2, BROWN))];
    },
    // a lot to keep in the air
    juggle(t) {
      const P = i => { const a = t * 2.4 + i * 2 * PI / 3; return [60 + 34 * cos(a), 16 + 17 * sin(a)]; }, [a, b, c] = [P(0), P(1), P(2)], l = 5 * sin(t * 7);
      return [...who(RED, 60, 0, 0, [[43, 60], [32, 45 + l]], [[77, 60], [88, 45 - l]], [51, 69]), ...coin(GOLD, a[0], a[1] - 4, 10), ...phone(CREAM, b[0], b[1] - 4, 14, 22), ...move(size(stands(TAN, 0), 0.26, 0.62), c[0], c[1] - 17)];
    },
    // out they go
    leaving(t) {
      const m = i => { const p = t * 5 + i * 1.3, y = 1.2 * sin(p); return move(size([...walker([CREAM, RED, TAN][i], 0, p, [CREAM, CREAM, TAN][i]), ...face([CREAM, ALERT, TAN][i], 4, -22 + y, 11, true)], 0.8, 1), 20 + i * 38, 22); };
      return [0, 1, 2].flatMap(m);
    },
    // nothing to show on the board
    blank(t) {
      const n = floor(t * 1.6) % 4;
      return [box(CREAM, 3.6, 58, 12, 62, 50), line(TAN, 3.4, [76, 62], [68, 105]), line(TAN, 3.4, [102, 62], [110, 105]), line(TAN, 2.6, [66, 52], [112, 52]), line(TAN, 2.6, [66, 52], [66, 20]), ...[0, 1, 2].flatMap(i => when(n > i, [line(ALERT, 2.6, [75 + i * 13, 46], [75 + i * 13, 49])])), curve(GOLD, 3.2, [84, 26], [87, 20], [94, 21], [95, 27], [90, 32], [90, 36]), closed([GOLD, 2, 90, 42, 1.6], GOLD), ...who(RED, 26, 0, 0, [[10, 44], [4 + 2 * sin(t * 4), 30]], [[41, 46], [50, 34 + 2 * sin(t * 4)]], [18, 34])];
    },
    // the money goes
    drained(t) {
      const c = i => { const u = (t * 0.35 + i / 3) % 1; return u > 0.92 ? gone(coin(GOLD, 0, 0, 8)) : coin(GOLD, 62 + 44 * u + 5 * sin(u * 8 + i), 46 - 40 * u, 8.5); };
      return [...who(RED, 30, 0, -2, [[13, 48], [16, 66]], [[46, 52], [59, 58]], [21, 39]), arc(CREAM, 3.4, 64, 58, 13, 0, PI, 9), line(CREAM, 3.4, [51, 58], [77, 58]), ...[0, 1, 2].flatMap(c)];
    },

    // who has a part in it
    audience(t) {
      const up = i => max(0, sin(t * 2.4 - i * 1.5));
      return [...[36, 72, 108].flatMap((x, i) => seated(i === 1 ? TAN : TAN, x, 72, 0)), ...[18, 54, 90, 126].flatMap((x, i) => [...seated(i === 1 ? RED : CREAM, x, 100, up(i)), arc(WIRE, 3.4, x, 104, 15, PI, 2 * PI, 14)]), line(WIRE, 3.4, [0, 105], [144, 105])];
    },
    team(t) {
      const w = 4 * sin(t * 5);
      return [...who(RED, 42, 0, 3, [[30, 50], [44, 60]], [[56, 50], [57, 58 + w * 0.3]], [33, 51]), ...sheet(CREAM, 46, 52, 20, 24, 3), ...who(CREAM, 98, 0, -2, [[84, 48], [73, 42 + w]], [[112, 50], [106, 66]], [90, 106]), closed([GOLD, 2.6, [[98, 32], [94, 38], [98, 54], [102, 38], [98, 32]]], BROWN)];
    },
    performer: t => [...violin(RED, 46, t), ...note(GOLD, 92, 36 + 4 * sin(t * 3), 1.1, 0.15 * sin(t * 3)), ...note(CREAM, 110, 20 + 4 * sin(t * 3 + 2), 0.9, 0.15 * sin(t * 3 + 2))],
    donor(t) {
      const u = (t * 0.45) % 1, y = 34 - 26 * sin(u * PI);
      return [...who(RED, 46, 0, 2, [[32, 48], [36, 64]], [[62, 48], [74, 42]], [37, 55]), closed([GOLD, 2.6, [[47, 32], [43, 38], [47, 54], [51, 38], [47, 32]]], BROWN), ...coin(GOLD, mix(74, 102, u), y + 34 * u, 9), box(CREAM, 3.4, 88, 74, 30, 31), line(CREAM, 3.4, [97, 74], [109, 74])];
    },

    // the star to go by
    north(t) {
      const r = 15 + 1.6 * sin(t * 3), S = Array.from({ length: 11 }, (_, i) => { const a = -PI / 2 + i * PI / 5, q = i % 2 ? r * 0.45 : r; return [104 + cos(a) * q, 20 + sin(a) * q]; }), p = 1.5 * sin(t * 2.4);
      return [closed([GOLD, 3.4, S], '#8a6330'), ...[0, 1, 2, 3].map(i => { const a = 0.5 + i * 0.75; return line(GOLD, 2.2, [104 + cos(a) * 21, 20 + sin(a) * 21], [104 + cos(a) * (26 + p), 20 + sin(a) * (26 + p)]); }), ...who(RED, 36, 0, 4, [[24, 54], [36, 62]], [[56, 36], [70, 30 + p]], [27, 45]), curve(TAN, 3, [2, 106], [30, 105], [62, 107], [124, 105])];
    },
    // what if
    wonders(t) {
      const y = 3 * sin(t * 2.4);
      return [...who(RED, 44, 0, 3, [[28, 54], [42, 64]], [[62, 56], [53, 36]], [35, 53]), curve(GOLD, 3.6, [72, 6 + y], [75, -4 + y], [85, -5 + y], [88, 4 + y], [81, 11 + y], [80, 18 + y]), closed([GOLD, 2.4, 80, 26 + y, 1.8], GOLD)];
    },
    // three ways to go about it
    stickies(t) {
      const n = floor(t * 1.4) % 5, C = [GOLD, ALERT, '#a78bd6', GOLD, '#6fb6a4'], w = 3 * sin(t * 5);
      const s = i => box(C[i % 5], 2.6, 72 + (i % 4) * 25, 18 + floor(i / 4) * 25 + (i % 2) * 3, 13, 13, i % 5 === 1 ? RUST : BROWN);
      return [box(CREAM, 3.6, 58, 6, 116, 70), ...[0, 1, 2, 3, 5, 6].map(s), ...when(n > 0, [s(4)]), ...when(n > 2, [s(7)]), line(TAN, 3.4, [76, 76], [72, 105]), line(TAN, 3.4, [156, 76], [160, 105]), ...who(RED, 34, 0, 4, [[22, 52], [30, 66]], [[52, 44], [68, 44 + w]], [25, 43])];
    },
    live(t) {
      const h = i => 9 + 15 * (0.5 + 0.5 * sin(t * 1.7 + i * 1.6)), u = (t * 0.5) % 1;
      const b = i => shape([GOLD, ALERT, '#6fb6a4', GOLD][i], 2.8, [BROWN, RUST, '#24413a', BROWN][i], [66 + i * 14, 44], [75 + i * 14, 44], [75 + i * 14, 44 - h(i)], [66 + i * 14, 44 - h(i)]);
      return [box(CREAM, 3.6, 56, 2, 72, 50), ...[0, 1, 2, 3].map(b), ...[28, 150].flatMap((x, i) => { const v = (u + i * 0.5) % 1; return [...who(i ? CREAM : RED, x, 0, 0, [[x - 14, 52], [x - (i ? 20 : 9), i ? 40 : 66]], [[x + 14, 52], [x + (i ? 9 : 20), i ? 66 : 40]], [x - 8, x + 8]), ...phone(CREAM, x + (i ? -22 : 22), 34, 11, 18), ...when(v < 0.8, [closed([GOLD, 2.4, mix(x + (i ? -24 : 24), 92, v), 22 - 10 * sin(v * PI), 2.6], GOLD)])]; }), line(TAN, 3.4, [92, 52], [92, 100]), line(TAN, 3.4, [80, 105], [92, 98], [104, 105])];
    },
    scans(t) {
      const n = floor(t * 1.2) % 4;
      return [...phone(CREAM, 64, 54, 52, 98), ...[0, 1, 2].flatMap(i => [box(GOLD, 2.6, 46, 18 + i * 23, 11, 11, BROWN), line(CREAM, 2.4, [63, 21 + i * 23], [81, 21 + i * 23]), line(TAN, 2.4, [63, 27 + i * 23], [75, 27 + i * 23]), ...when(n > i, [tick(ALERT, 3, 51.5, 23 + i * 23, 5)])]), ...who(RED, 122, 0, -3, [[106, 48], [93, 40 + 3 * sin(t * 6)]], [[136, 54], [127, 62]], [113, 131]), ...code(CREAM, 144, 14, 1)];
    },

    // what it came to
    papers(t) {
      const w = i => 3 * sin(t * 3 + i * 1.4);
      return [...who(RED, 30, 0, 2, [[18, 48], [24, 64]], [[46, 48], [58, 44]], [21, 39]), ...sheet(CREAM, 62, 34 + w(0), 18, 23, 2), ...sheet(CREAM, 86, 16 + w(1), 18, 23, 2), ...sheet(CREAM, 90, 52 + w(2), 18, 23, 2)];
    },
    onway(t) {
      const x = mix(30, 100, 0.5 - 0.5 * cos(t * 0.9)), d = sin(t * 0.9) > 0;
      const man = walker(RED, 0, t * 6);
      return [line(TAN, 3, [6, 112], [20, 112]), ...[14, 64, 114].map(X => closed([GOLD, 3, X, 112, 6], BROWN)), line(TAN, 3, [22, 112], [56, 112]), line(TAN, 3, [72, 112], [106, 112]), ...move(d ? man : flip(man, 0), x, 0), ...sheet(CREAM, 54, 6 + 2 * sin(t * 4), 20, 25, 2), line(GOLD, 2.4, [64, 36], [64, 42])];
    },
    ticket(t) {
      const a = 3 * sin(t * 5), y = 14 + a;
      return [...who(RED, 34, 0, 2, [[20, 50], [26, 66]], [[52, 42], [62, 30 + a]], [25, 43]), shape(GOLD, 3.2, BROWN, [60, y], [118, y - 5], [120, y + 20], [62, y + 25]), line(GOLD, 2.2, [100, y - 2], [102, y + 21]), line(CREAM, 2.6, [70, y + 7], [92, y + 5]), line(CREAM, 2.6, [71, y + 14], [86, y + 13])];
    },
    both(t) {
      const p = 1.4 * sin(t * 6), n = floor(t * 2) % 3;
      return [...who(RED, 24, 0, 3, [[14, 52], [28, 56]], [[38, 50], [43, 42 + p * 0.5]], [15, 33]), ...phone(CREAM, 47, 38, 13, 22), curve(CREAM, 4.6, [92, 66], [91, 50], [86, 36]), line(CREAM, 4.6, [92, 66], [98, 86], [101, 105]), line(CREAM, 4.6, [92, 66], [86, 86], [86, 105]), [CREAM, 4, 83, 23, 11], line(CREAM, 4.6, [87, 40], [82, 54], [72, 54 + p * 0.5]), line(CREAM, 4.6, [87, 40], [102, 54], [114, 60]), line(TAN, 3.4, [110, 58], [118, 57], [118, 105]), ...sheet(GOLD, 58, 50, 16, 22, 1 + n, BROWN), ...gone(sheet(GOLD, 58, 50, 16, 22, 2 - n, BROWN).slice(1))];
    },
    credit(t) {
      const u = (t * 0.6) % 1, y = 42 - 42 * sin(u * PI), l = -3 * sin(u * PI);
      return [...who(RED, 44, max(0, 2 * sin(u * PI * 2)), 2, [[28, 46], [22, 60]], [[62, 52], [74, 50 + l]], [35, 53]), ...coin(GOLD, 78, y - 6, 12), ...when(u > 0.3 && u < 0.7, [line(GOLD, 2.4, [96, y - 10], [102, y - 13]), line(GOLD, 2.4, [97, y], [104, y + 1])])];
    },

    // where it happens
    booking(t) { const p = 2 * sin(t * 6); return [...phone(CREAM, 82, 46, 42, 76), shape(GOLD, 2.8, BROWN, [68, 24], [96, 24], [96, 38], [68, 38]), line(GOLD, 2, [88, 25], [88, 37]), line(CREAM, 2.4, [68, 48], [96, 48]), line(CREAM, 2.4, [68, 56], [88, 56]), ...who(RED, 28, 0, 3, [[16, 52], [30, 60]], [[44, 50], [60 + p, 46]], [19, 37])]; },
    mobile(t) {
      const n = floor(t * 1.5) % 3;
      return [...who(RED, 40, 0, 2, [[28, 52], [42, 58]], [[56, 54], [60, 46]], [31, 49]), ...phone(CREAM, 66, 38, 17, 29), ...when(n > 0, says(GOLD, 82, 26, 30, 17, 1, BROWN)), oval(TAN, 2.6, 104, 58, 14), oval(TAN, 2.2, 104, 58, 6, 14), line(TAN, 2.2, [90, 58], [118, 58])];
    },
    desk(t) {
      const y = i => 32 - [0, 0, 9, -8, 4, 0, 0][i] * (0.7 + 0.3 * sin(t * 4)), w = 3 * sin(t * 9);
      return [box(CREAM, 3.6, 58, 8, 58, 42), line(CREAM, 3.4, [87, 50], [87, 64]), line(TAN, 3.6, [44, 66], [124, 66]), line(TAN, 3.6, [116, 66], [116, 105]), line(GOLD, 3, ...[0, 1, 2, 3, 4, 5, 6].map(i => [66 + i * 7, y(i)])), line(RED, 4.6, [26, 72], [48, 72], [48, 105], [55, 105]), line(RED, 4.6, [26, 72], [28, 40]), line(RED, 4.6, [28, 46], [42, 60], [56, 61 + w * 0.5]), [CREAM, 4, 29, 26, 11], line(TAN, 3.4, [12, 76], [36, 76]), line(TAN, 3.4, [24, 76], [24, 105])];
    },
    reads(t) { const p = 3 * abs(sin(t * 1.5)); return [...who(RED, 44, 0, 3, [[34, 54], [54, 56]], [[60, 58], [82, 54]], [35, 53]), shape(CREAM, 3.2, PANEL, [68, 56], [54, 48], [54, 26], [68, 34]), shape(CREAM, 3.2, PANEL, [68, 56], [84, 48], [84, 26], [68, 34]), line(GOLD, 2.2, [58, 36], [64, 39]), line(GOLD, 2.2, [72, 39], [80, 35]), line(GOLD, 2.2, [72, 46], [77, 43]), curve(CREAM, 2.2, [68, 34], [74 - p, 24 + p], [82, 25])]; },
    writes(t) {
      const n = floor(t * 1.4) % 4, w = 2.4 * sin(t * 11);
      return [...who(RED, 34, 0, 4, [[24, 56], [50, 66]], [[50, 54], [66 + w, 46 + n * 5]], [25, 43]), box(CREAM, 3.4, 58, 22, 42, 54), line(GOLD, 4, [72, 22], [86, 22]), ...[0, 1, 2].flatMap(i => [box(TAN, 2.2, 64, 32 + i * 13, 7, 7, 'none'), line(CREAM, 2.4, [77, 36 + i * 13], [93, 36 + i * 13]), ...when(n > i, [tick(ALERT, 2.8, 68, 36 + i * 13, 4.5)])])];
    },

    // the team
    swar(t) {
      const w = 5 * sin(t * 6), h = 1.2 * abs(sin(t * 3)), HAIR = '#b5773f', [legs, rest] = [who(RED, 40, h, 0, [[27, 52], [24, 66]], [[55, 44], [62 + w, 26]], [34, 47]).slice(0, 2), who(RED, 40, h, 0, [[27, 52], [24, 66]], [[55, 44], [62 + w, 26]], [34, 47]).slice(3)];
      return [...legs, shape(RED, 3.6, RUST, [40, 33 - h], [53, 76 - h], [27, 76 - h]), ...rest, curve(HAIR, 5, [27, 38 - h], [28, 26 - h], [27, 14 - h], [33, 5 - h], [41, 3 - h], [49, 6 - h], [53, 15 - h], [52, 27 - h], [54, 38 - h]), curve(HAIR, 4, [30, 15 - h], [36, 13 - h], [43, 7 - h], [47, 11 - h], [51, 15 - h])];
    },
    tae(t) {
      const y = 0.8 * sin(t * 3), a = 2 * max(0, sin(t * 3));
      return [...who(CREAM, 40, 0, 0, [[26, 54], [37, 66]], [[55, 46], [50, 24 - a]], [32, 48]), oval(GOLD, 2.6, 35, 17 + y - a, 4.6), oval(GOLD, 2.6, 46, 17 + y - a, 4.6), line(GOLD, 2.4, [39.6, 16.5 + y - a], [41.4, 16.5 + y - a])];
    },
    gurudutt: t => who(TAN, 40, 1.2 * abs(sin(t * 3)), 0, [[25, 46], [17 - 5 * sin(t * 6), 28]], [[54, 52], [48, 66]], [32, 48]),

    // from afar
    remote(t) {
      const n = floor(t * 1.2) % 2, p = 2 * sin(t * 6);
      return [box(CREAM, 3.6, 78, 6, 66, 48), line(CREAM, 3.4, [111, 54], [111, 66]), line(TAN, 3.6, [68, 68], [152, 68]), line(TAN, 3.6, [144, 68], [144, 105]), line(RED, 4.2, [110, 52], [110, 38]), line(RED, 4.2, [98, 50], [110, 41], [122, 46 - p]), [CREAM, 3.6, 110, 26, 9], ...phone(GOLD, 125, 38 - p, 8, 13, BROWN), line(CREAM, 4.6, [32, 74], [56, 74], [56, 105], [63, 105]), line(CREAM, 4.6, [32, 74], [34, 42]), line(CREAM, 4.6, [34, 48], [48, 62], [62, 62 + p]), [CREAM, 4, 35, 28, 11], line(TAN, 3.4, [18, 78], [42, 78]), line(TAN, 3.4, [30, 78], [30, 105]), ...when(n, says(GOLD, 58, 24, 26, 14, 1, BROWN))];
    },
    // hands together
    claps(t) {
      const w = 5 * abs(sin(t * 7)), h = 3 * abs(sin(t * 3.5));
      return [...who(RED, 50, h, 0, [[34, 38 - h], [47 - w, 8 - h]], [[66, 38 - h], [53 + w, 8 - h]], [40, 60]), line(GOLD, 2.8, [34, -2], [28, -8]), line(GOLD, 2.8, [50, -6], [50, -14]), line(GOLD, 2.8, [66, -2], [72, -8]), ...face(GOLD, 92, 30 + 2 * sin(t * 4), 12, false)];
    },
  };
  play(FIGS);

  /* ---------- tabs, in boxes as if drawn by hand: gone over twice, and never quite the same ---------- */
  let n = 7;
  const off = k => { n = (n * 16807) % 2147483647; return (n / 2147483647 - 0.5) * 2 * k; };
  const side = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l, p = 1.5 + off(1.5), q = 1.5 + off(1.5), m = off(1.6); return `M${a[0] - x * p + off(0.8)} ${a[1] - y * p + off(0.8)}Q${(a[0] + b[0]) / 2 - y * m} ${(a[1] + b[1]) / 2 + x * m} ${b[0] + x * q + off(0.8)} ${b[1] + y * q + off(0.8)}`; };
  const sketch = el => {
    const h = 40, w = max(60, h * el.offsetWidth / max(1, el.offsetHeight)), c = [[2, 2], [w - 2, 2], [w - 2, h - 2], [2, h - 2]], frame = () => c.map((p, i) => side(p, c[(i + 1) % 4])).join('');
    const svg = (name, inside) => `<svg class="sketch ${name}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${inside}</svg>`;
    el.insertAdjacentHTML('afterbegin', svg('', `<path class="wash" d="M${c.map(p => p.join(' ')).join('L')}Z"/>`) + svg('chalky', `<path class="ink" d="${frame()}"/><path class="ink thin" d="${frame()}"/>`));
  };
  document.querySelectorAll('[role=tablist]').forEach(row => {
    const tabs = [...row.querySelectorAll('[role=tab]')], panels = tabs.map(b => document.getElementById(b.getAttribute('aria-controls')));
    const open = (i, focus) => tabs.forEach((b, j) => {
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
    tabs.forEach((b, i) => {
      sketch(b);
      b.addEventListener('click', () => open(i));
      b.addEventListener('keydown', e => {
        const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (to !== undefined) { e.preventDefault(); open((to + tabs.length) % tabs.length, true); }
      });
    });
    open(max(0, panels.findIndex(p => '#' + p.id === location.hash)));
  });

  /* ---------- goals and themes: point at one to see what it is tied to ---------- */
  document.querySelectorAll('.mapped').forEach(map => {
    const threads = [...map.querySelectorAll('path')];
    const light = li => {
      const { goal, theme } = li.dataset, mine = threads.filter(p => goal ? p.dataset.from === goal : p.dataset.to === theme);
      const on = new Set([li, ...mine, ...mine.map(p => map.querySelector(goal ? `[data-theme="${p.dataset.to}"]` : `[data-goal="${p.dataset.from}"]`))]);
      map.classList.add('lit');
      map.querySelectorAll('li,path').forEach(el => el.classList.toggle('on', on.has(el)));
    };
    map.querySelectorAll('li').forEach(li => { li.addEventListener('pointerenter', () => light(li)); li.addEventListener('pointerleave', () => map.classList.remove('lit')); });
  });
})();
