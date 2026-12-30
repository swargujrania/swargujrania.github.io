/* The Medline Wheelchair page only: its figures. Goes after stories.js. */
(function () {
  'use strict';
  const { CREAM, GOLD, RED, TAN, WIRE, mix, span, closed } = window.Figures;
  const { PANEL, BROWN, ALERT, who, keep, move, flip, size, when, line, curve, shape, box, arc, oval, walker, play, tabs } = window.Stories;
  const { sin, cos, PI, abs, floor } = Math;

  // the wheelchair from the side, about 100 units each way; the ground is y = 96. `a` turns the wheels
  const side = (c, a = 0, w = 1) => [oval(c, 4 * w, 38, 72, 24, 24, PANEL), ...[0, 1, 2].map(i => line(c, 1.8 * w, [38 + cos(a + i * PI / 3) * 21, 72 + sin(a + i * PI / 3) * 21], [38 - cos(a + i * PI / 3) * 21, 72 - sin(a + i * PI / 3) * 21])), oval(c, 3.6 * w, 80, 87, 9, 9, PANEL), [c, 2 * w, 80, 87, 1.6],
    line(c, 5 * w, [8, 8], [24, 8], [35, 61]), line(c, 5 * w, [35, 61], [74, 59]), line(c, 5 * w, [29, 34], [64, 34], [71, 39], [73, 59], [77, 78]), line(c, 4 * w, [74, 60], [86, 84], [97, 84])];
  // and from the front
  const front = (c, w = 1) => [oval(c, 4 * w, 17, 66, 5, 30, PANEL), oval(c, 4 * w, 83, 66, 5, 30, PANEL), box(c, 4 * w, 28, 18, 44, 34), line(c, 5 * w, [28, 54], [28, 5]), line(c, 5 * w, [72, 54], [72, 5]), line(c, 6 * w, [28, 5], [28, 10]), line(c, 6 * w, [72, 5], [72, 10]),
    line(c, 4.4 * w, [24, 38], [24, 58]), line(c, 4.4 * w, [76, 38], [76, 58]), box(c, 4 * w, 25, 58, 50, 8, BROWN), line(c, 4 * w, [31, 66], [31, 86]), line(c, 4 * w, [69, 66], [69, 86]), oval(c, 3.4 * w, 31, 91, 3.5, 5), oval(c, 3.4 * w, 69, 91, 3.5, 5), line(c, 4 * w, [36, 82], [47, 82]), line(c, 4 * w, [53, 82], [64, 82])];
  // a length to measure, with a mark at both ends
  const bar = (w, [x, y], [X, Y], s = 5) => { const d = Math.hypot(X - x, Y - y), a = (Y - y) / d * s, b = (X - x) / d * s; return [line(ALERT, w, [x, y], [X, Y]), line(ALERT, w, [x - a, y + b], [x + a, y - b]), line(ALERT, w, [X - a, Y + b], [X + a, Y - b])]; };
  const HOT = {
    'seat-angle': (w, s) => [shape(ALERT, w * 0.7, '#e0523a88', [35, 61], [74, 59], [74, 49 - s])],
    'seat-back': (w, s) => [shape(ALERT, w * 0.7, '#e0523a88', [35, 61], [24, 8], [42 + s, 8])],
    'handle-dia': (w, s) => [arc(ALERT, w, 12, 8, 13, 0.6 + s * 0.2, 5.4 + s * 0.2), line(ALERT, w, [13 + s, -10], [21, -3], [11, 0])],
    'handle-len': w => bar(w, [7, -4], [25, -4]),
    backrest: w => bar(w, [15, 14], [26, 62]),
    'seat-depth': w => bar(w, [36, 50], [74, 48]),
    'push-height': w => bar(w, [-4, 8], [-4, 96], 6),
    armrest: w => bar(w, [55, 34], [56, 59]),
    'seat-height': w => bar(w, [64, 60], [65, 96]),
    'seat-width': w => bar(w, [25, 50], [75, 50], 6),
    'handle-gap': w => bar(w, [28, -5], [72, -5], 6),
  };
  // someone who sits in it
  const sits = (c, hands, lean = 0, w = 1) => [line(c, 5 * w, [44, 54], [70, 54], [80, 82], [89, 82]), line(c, 5 * w, [44, 54], [38 + lean, 18]), line(c, 5 * w, [39 + lean, 25], ...hands), [CREAM, 4.4 * w, 40 + lean * 1.4, 3, 12]];
  const small = (list, x, k = 0.72) => move(size(list, k, k * 1.12), x, 105 - 96 * k);

  play({
    chair: (t, d) => [...(/width|gap/.test(d.hot) ? front(CREAM) : side(CREAM)), ...HOT[d.hot](5 + 0.9 * sin(t * 5), 2.5 * sin(t * 3))],
    // goes along by hand
    roller(t) {
      const q = t * 1.6, p = sin(q), a = t * 1.5, x = 46 + 10 * p;
      return [...move(side(CREAM, a), 12, 9), ...move(sits(RED, [[25 + 9 * p, 42 - 5 * p], [36 + 17 * p, 51 + 3 * abs(p)]], 3 * p), 12, 9), ...[0, 1].map(i => line(TAN, 2.8, [-14 - 4 * p, 62 + i * 16], [-2 - 4 * p, 62 + i * 16]))];
    },
    pusher(t) {
      const p = t * 5.5;
      const man = who(RED, 26, 1.5 * abs(cos(p)), 8, [[36, 54], [53, 47]], [[42, 50], [57, 46]], [26 - 12 * sin(p), 105 - 5 * Math.max(0, cos(p))], [26 + 12 * sin(p), 105 - 5 * Math.max(0, -cos(p))]);
      return [...man, ...small(side(CREAM, t * 2.2), 48)];
    },
    // the measures of the body
    measured(t) {
      const k = 0.5 - 0.5 * cos(t * 1.1), up = [[36, 26], [18, 12]], flat = [[36, 38], [14, 38]], L = up.map((p, i) => [mix(flat[i][0], p[0], k), mix(flat[i][1], p[1], k)]), f = mix(4, 24, k);
      return [oval(WIRE, 2.6, 60, 58, 60, 60), ...who(RED, 60, 0, 0, L, L.map(([x, y]) => [120 - x, y]), [60 - f, 60 + f]), ...bar(3, [-8, 6], [-8, 105]), ...bar(3, [14, 126], [106, 126]), ...[0, 1, 2, 3].map(i => line(ALERT, 2, [-8, 26 + i * 20], [-3, 26 + i * 20]))];
    },

    // the five steps
    crowd(t) {
      const s = floor(t * 0.9) % 5, X = [22, 98, 41, 79, 60], c = [0, 0, 1, 1, 2];
      return X.flatMap((x, i) => { const h = i === s ? 5 * abs(sin(t * 6)) : 0, w = [[-14, 50], [-9, 66]].map(([a, b]) => [a, b - h]); return move(who(i === s ? RED : [TAN, CREAM, CREAM][c[i]], 0, h, 0, w, i === s ? [[14, 34 - h], [20, 14 - h]] : [[14, 50], [9, 66]], [-8, 9]), x, c[i] * 5 - 6); });
    },
    gauged(t) {
      const k = 0.55 + 0.45 * sin(t * 1.8);
      return [...move(side(CREAM), 16, 0), ...bar(4, [4, 8], [4, mix(20, 96, k)], 6), ...bar(4, [22, 108], [mix(34, 112, k), 108], 6)];
    },
    heights(t) {
      const s = floor(t) % 3, K = [0.72, 1, 0.86], X = [26, 62, 98];
      return [...K.flatMap((k, i) => move(size(who(i === s ? RED : CREAM, 0, 0, 0, [[-14, 50], [-8, 66]], [[14, 50], [8, 66]], [-8, 9]), k), X[i], 105 - 105 * k)), ...bar(3.6, [118, 105 - 98 * K[s]], [118, 105], 5), line(ALERT, 2, [X[s] - 14, 105 - 98 * K[s]], [118, 105 - 98 * K[s]])];
    },
    // the round one does not fit
    misfit(t) {
      const b = (x, y) => box(TAN, 2.8, x, y, 26, 18), n = 3 * abs(sin(t * 4));
      return [...[0, 1, 2, 3].map(i => b(8 + i * 27, 84)), b(21, 65), b(75, 65), ...[0, 1, 3].map(i => b(8 + i * 27, 46)), closed([ALERT, 4, 61, 48 - n, 15], '#8f2f1f'), ...move(size(who(RED, 0, 0, 0, [[-13, 34], [-6, 20 + n]], [[13, 34], [6, 20 + n]], [-9, 9]), 0.42, 0.8), 98, 2), line(ALERT, 2.6, [38, 28 - n], [42, 33 - n]), line(ALERT, 2.6, [54, 20 - n], [55, 26 - n])];
    },
    // the round one becomes a square one
    remedy(t) {
      const q = (t * 0.32) % 1, k = span(q, 0.25, 0.55) - span(q, 0.92, 1), x = mix(20, 96, k), P = Array.from({ length: 17 }, (_, i) => { const a = i * PI / 8 + PI / 4, r = mix(15, 14.5 / Math.max(abs(cos(a)), abs(sin(a))), k); return [x + cos(a) * r, 78 + sin(a) * r]; });
      return [closed([k > 0.7 ? GOLD : ALERT, 4, P], k > 0.7 ? '#8a6330' : '#8f2f1f'), box(TAN, 2.4, 80, 62, 32, 32, 'none'), line(TAN, 2.6, [40, 105], [74, 105]), line(TAN, 2.6, [67, 100], [75, 105], [67, 110]), ...move(size(who(RED, 0, 0, 3, [[12, 56], [24, 60]], [[14, 48], [26, 50]], [-10, 10]), 0.62, 0.9), x - 36 + 4 * k, 40)];
    },

    // from the shorter to the taller
    range(t) {
      const k = 0.5 - 0.5 * cos(t * 0.9), x = mix(24, 156, k), h = mix(0.74, 1, k), y = 105 - 105 * h, w = 4 * sin(t * 4);
      return [...move(size(who(CREAM, 0, 0, 0, [[-14, 50], [-8, 66]], [[14, 50], [8, 66]], [-8, 9]), 0.74), 24, 27), ...who(CREAM, 156, 0, 0, [[142, 50], [148, 66]], [[170, 50], [164, 66]], [148, 165]), ...bar(3, [4, 32], [4, 105]), ...bar(3, [178, 7], [178, 105]), line(TAN, 2.4, [46, 105], [134, 105]), ...move(size(who(RED, 0, 0, 3, [[-13, 50], [-9 + w, 65]], [[16, 50], [16 - w, 64]], [[-9 * sin(t * 7), 105], [9 * sin(t * 7), 105]]), h), x < 90 ? Math.max(58, x) : Math.min(124, x), y)];
    },

    // sits well
    comfy(t) {
      const w = 5 * sin(t * 5);
      return [...side(CREAM), ...sits(RED, [[52, 14], [58 + w, -6]]), curve(GOLD, 2.4, [35, 4], [39, 8], [44, 6], [46, 3])];
    },
    // the handle is too low: that goes to the back
    sore(t) {
      const n = sin(t * 7) > -0.2, p = 1.5 * sin(t * 3);
      const man = [line(RED, 4.6, [24, 66], [20, 86], [14, 105], [20, 105]), line(RED, 4.6, [24, 66], [32, 86], [30, 105], [36, 105]), curve(RED, 4.6, [24, 67], [24, 52 + p], [34, 41 + p], [46, 39 + p]), line(RED, 4.6, [43, 42 + p], [46, 58], [58, 66]), [CREAM, 4, 58, 34 + p, 11]];
      return [...man, ...when(n, [line(ALERT, 3.4, [15, 48], [6, 44]), line(ALERT, 3.4, [19, 39], [12, 31]), line(ALERT, 3.4, [28, 33], [25, 23])]), ...move(size(side(CREAM), 0.5, 0.75), 54, 57)];
    },
  });
  tabs();
})();
