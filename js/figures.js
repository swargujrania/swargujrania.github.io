/* The stick figures: how they are described and drawn. Shared by the first page (site.js) and the project pages (project.js). */
window.Figures = (function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';

  /* ---------- stick figures ----------
     Each one is a function of time that returns its strokes: [colour, width, points] for a line, with
     true after the points when it is a curve, and [colour, width, x, y, r] for a head. They are redrawn a dozen times a second with a slight
     tremble, like animation on paper, and only while they can be seen. */
  const WHITE = '#f8eedc', CREAM = '#e6cfa9', GOLD = '#ecb873', RED = '#cf5f41', TAN = '#c5a27b', DARK = '#26221d', CARD = '#fbf5e8', SKETCH = '#a08a74', WIRE = '#5d4e41';
  const { sin, cos, PI, max, abs, min } = Math;
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = t => t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
  const span = (t, a, b) => ease(min(1, max(0, (t - a) / (b - a))));
  const add = (p, x, y) => [p[0] + x, p[1] + y];
  const shift = (list, x, y) => list.map(s => s.length === 5 ? [s[0], s[1], s[2] + x, s[3] + y, s[4]] : [s[0], s[1], s[2].map(p => add(p, x, y)), s[3]]);
  const turn = (list, a, cx, cy) => {
    const r = ([x, y]) => [cx + (x - cx) * cos(a) - (y - cy) * sin(a), cy + (x - cx) * sin(a) + (y - cy) * cos(a)];
    return list.map(s => s.length === 5 ? [s[0], s[1], ...r([s[2], s[3]]), s[4]] : [s[0], s[1], s[2].map(r), s[3]]);
  };

  // A run cycle; the ground is y = 0 and the figure faces right.
  function run(t, body, head, w) {
    const f = t * 11, hip = [-12, -132 - 9 * abs(cos(f))], neck = [38, hip[1] - 88];
    const down = (from, a, l) => [from[0] + sin(a) * l, from[1] + cos(a) * l];
    const leg = p => {
      const a = 0.28 + 0.98 * sin(p), k = 0.3 + 1.25 * max(0, cos(p + 0.5));
      const knee = down(hip, a, 74), foot = down(knee, a - k, 70);
      return [body, w, [hip, knee, foot, down(foot, a - k + 1.45, 28)]];
    };
    const arm = p => {
      const a = -0.15 + 0.95 * sin(p), sh = add(neck, -2, 6), el = down(sh, a, 56);
      return [body, w, [sh, el, down(el, a + 1.5, 54)]];
    };
    const blow = (t * 5) % 1 * 14;
    return [arm(f), leg(f + PI), [body, w, [neck, hip]], leg(f), arm(f + PI), [head, w * 0.8, neck[0] + 18, neck[1] - 46, 28],
      [head, w * 0.6, [[-182 - blow, -128], [-118 - blow, -128]]], [head, w * 0.5, [[-140 - blow, -152], [-108 - blow, -150]]], [head, w * 0.5, [[-150 - blow, -104], [-122 - blow, -104]]]];
  }

  // someone 105 units tall at x: up by h, leaning, with the elbow and hand of each arm and where the feet are
  const person = (c, x, h, lean, left, right, f, g) => {
    const hip = [x, 68 - h], neck = [x + lean, 32 - h], sh = add(neck, 0, 6), foot = p => typeof p === 'number' ? [p, 105] : p, leg = p => [c, 4.6, [hip, knee(hip, foot(p), 20, 20, 1), foot(p), add(foot(p), 6, 0)]];
    const [a, b] = Array.isArray(f) && g === undefined ? f : [f, g];
    return [leg(a), leg(b), [c, 4.6, [neck, hip]], [c, 4.6, [sh, ...left]], [c, 4.6, [sh, ...right]], [c, 4, x + lean * 1.5, 18 - h, 11]];
  };
  const closed = (s, colour) => Object.assign(s, { fill: colour });

  const blend = (P, Q, k) => P.map((s, i) => s.length === 5 ? [s[0], s[1], mix(s[2], Q[i][2], k), mix(s[3], Q[i][3], k), s[4]] : [s[0], mix(s[1], Q[i][1], k), s[2].map((p, j) => [mix(p[0], Q[i][2][j][0], k), mix(p[1], Q[i][2][j][1], k)]), s[3]]);
  // where the knee is, for a leg of two lengths that reaches from hip to foot
  function knee(hip, foot, a, b, way) {
    const dx = foot[0] - hip[0], dy = foot[1] - hip[1], d = min(a + b - 0.5, Math.hypot(dx, dy)), h = (a * a - b * b + d * d) / (2 * d), o = Math.sqrt(max(0, a * a - h * h)) * way;
    return [hip[0] + dx / d * h + dy / d * o, hip[1] + dy / d * h - dx / d * o];
  }
  let beat = 0;
  const tremble = () => { beat++; };                             // once for every redraw
  const shake = (i, j) => (sin(i * 12.9898 + j * 78.233 + (beat % 3) * 37.7) * 43758.5453 % 1) - 0.5;
  // puts the strokes into `el`, a path for each; `nodes` keeps the paths for the next time
  function draw(el, nodes, strokes) {
    strokes.forEach((s, i) => {
      let n = nodes[i];
      if (!n) {
        n = nodes[i] = document.createElementNS(NS, 'path');
        n.setAttribute('class', 'ink');
        el.append(n);
      }
      const w = s[1], j = w * 0.16;
      let d;
      if (s.length === 5) {                                      // a head: once round and a bit, not quite closed
        const [, , x, y, r] = s, pts = [];
        for (let k = 0; k <= 15; k++) {
          const a = -1.9 + k * 0.45, q = r * (k > 13 ? 0.9 : 1) + shake(i, k) * j;
          pts.push([x + cos(a) * q, y + sin(a) * q]);
        }
        d = smooth(pts);
      } else {
        const pts = s[2].map((p, k) => [p[0] + shake(i, k) * j, p[1] + shake(i + 9, k) * j]);
        d = s[3] ? smooth(pts) : 'M' + pts.map(p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L');
      }
      n.setAttribute('d', d);
      if (s.fill) n.style.fill = s.fill;
      n.style.stroke = s[0];
      n.style.strokeWidth = w;
    });
  }
  function smooth(p) {
    const f = v => v.toFixed(1);
    let d = `M${f(p[0][0])} ${f(p[0][1])}`;
    for (let i = 1; i < p.length - 1; i++) d += `Q${f(p[i][0])} ${f(p[i][1])} ${f((p[i][0] + p[i + 1][0]) / 2)} ${f((p[i][1] + p[i + 1][1]) / 2)}`;
    const e = p[p.length - 1];
    return d + `L${f(e[0])} ${f(e[1])}`;
  }

  return { WHITE, CREAM, GOLD, RED, TAN, DARK, CARD, SKETCH, WIRE, mix, span, ease, add, shift, turn, run, person, closed, blend, knee, draw, tremble };
})();
