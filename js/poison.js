/* The Poison page only: its figures, and posters that open full page. Goes after stories.js. */
(function () {
  'use strict';
  const { CREAM, GOLD, RED, TAN, closed } = window.Figures;
  const { BROWN, who, move, spin, line, curve, box, play } = window.Stories;
  const { sin, abs } = Math;
  const SATIN = '#f2505d', ball = (c, w, x, y, r, fill) => closed([c, w, x, y, r], fill || 'none');

  play({
    ribbon(t) { const w = i => 5 * sin(t * 3 - i * 0.8); return [...who(CREAM, 46, 3 * abs(sin(t * 1.5)), 4, [[30, 34], [20, 16]], [[66, 36], [82, 20 + 3 * sin(t * 3)]], [[34, 105], [66, 92]]), curve(SATIN, 7, [82, 20 + 3 * sin(t * 3)], [100, -10 + w(1)], [132, -22 + w(2)], [152, 0 + w(3)], [142, 26 + w(4)], [116, 40 + w(5)], [100, 62 + w(6)], [116, 84 + w(7)], [140, 88 + w(8)], [160, 98 + w(9)]), closed([SATIN, 3, [[156, 92 + w(9)], [172, 100 + w(9)], [157, 107 + w(9)], [156, 92 + w(9)]]], SATIN)]; },
    painter(t) { const y = 12 * sin(t * 2.4); return [...['#fde6d3', '#ffffff', '#fddde1', '#fb949c', '#f2505d'].map((c, i) => closed([c, 2, [[92 + i * 15, 4], [105 + i * 15, 4], [105 + i * 15, 88], [92 + i * 15, 88], [92 + i * 15, 4]]], c + (i === 0 ? 'ff' : 'e6'))), ...who(RED, 46, 0, 4, [[32, 54], [40, 64]], [[66, 46], [80, 40 + y]], [36, 56]), line(TAN, 4, [76, 44 + y], [90, 32 + y]), line('#fde6d3', 6, [90, 32 + y], [94, 28 + y]), closed([GOLD, 3, [[30, 60], [48, 56], [52, 66], [40, 74], [30, 70], [30, 60]]], BROWN)]; },
    spacer(t) { const k = 5 * (0.5 + 0.5 * sin(t * 1.8)), L = (x, ...p) => line(SATIN, 5, ...p.map(q => [x + q[0], q[1]])); return [L(78 - k, [0, 88], [0, 26], [18, 26], [18, 54], [0, 54]), closed(L(112, [0, 26], [18, 26], [18, 88], [0, 88], [0, 26]), 'none'), L(146 + k, [0, 26], [0, 88]), ...who(RED, 36, 0, 6, [[52, 58], [74 - k, 60]], [[54, 50], [74 - k, 48]], [22, 46])]; },
    screens(t) { const y = 3 * sin(t * 3); return [...who(RED, 84, 0, 0, [[66, 44], [56, 30 + y]], [[102, 44], [112, 30 - y]], [75, 93]), box(SATIN, 3.4, -6, -8 + y, 62, 42, '#f2505dcc'), line(CREAM, 3.4, [12, 13 + y], [44, 13 + y]), box(CREAM, 3.4, 112, -6 - y, 24, 42, '#fff6ec'), line(SATIN, 3.4, [118, 15 - y], [130, 15 - y])]; },
    hanger(t) { const a = 0.13 * sin(t * 2); return [line(TAN, 3.4, [20, 105], [46, 6]), line(TAN, 3.4, [44, 105], [62, 6]), ...[0, 1, 2, 3, 4].map(i => line(TAN, 3, [24 + i * 5, 90 - i * 19], [47 + i * 3.4, 90 - i * 19])), line(CREAM, 4, [150, 105], [150, -34], [98, -34]), ...spin([line(CREAM, 3, [112, -34], [112, -16]), ball(SATIN, 3.6, 112, 6, 22, '#1b1a17'), line(SATIN, 3.4, [106, 18], [106, -7], [118, -5], [117, 6], [106, 7])], a, 112, -34), ...move(who(RED, 50, 0, 6, [[66, 38], [80, 24]], [[68, 34], [90, 8]], [[42, 90], [54, 71]]), 0, -36)]; },
  });

  /* ---------- full page ---------- */
  const big = document.createElement('dialog');
  big.className = 'big';
  big.setAttribute('aria-labelledby', 'big-title');
  big.innerHTML = '<header><h2 id="big-title"></h2><button type="button">Close</button></header><div></div>';
  document.body.append(big);
  document.querySelectorAll('.look').forEach(b => b.addEventListener('click', () => {
    big.querySelector('h2').textContent = b.dataset.title;
    big.querySelector('div').replaceChildren(b.querySelector('img').cloneNode());
    big.showModal();
  }));
  big.addEventListener('click', e => { if (!e.target.closest('header') || e.target.closest('button')) big.close(); });
})();
