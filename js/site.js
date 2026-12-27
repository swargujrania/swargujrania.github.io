/* Portfolio, 2026: the stick figures, the tabs, the project filters and the notes on touch screens. */
(function () {
  'use strict';
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const $ = (s, el = document) => el.querySelector(s);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const NS = 'http://www.w3.org/2000/svg';

  /* ---------- stick figures ----------
     Each one is a function of time that returns its strokes: [colour, width, points] for a line, with
     true after the points when it is a curve, and [colour, width, x, y, r] for a head. They are redrawn a dozen times a second with a slight
     tremble, like animation on paper, and only while they can be seen. */
  const CREAM = '#e6cfa9', GOLD = '#ecb873', RED = '#cf5f41', TAN = '#c5a27b', DARK = '#26221d', BG = '#1b1a17';
  const { sin, cos, PI, max, abs, min } = Math;
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = t => t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
  const span = (t, a, b) => ease(min(1, max(0, (t - a) / (b - a))));
  const add = (p, x, y) => [p[0] + x, p[1] + y];
  const shift = (list, x, y) => list.map(s => s.length === 5 ? [s[0], s[1], s[2] + x, s[3] + y, s[4]] : [s[0], s[1], s[2].map(p => add(p, x, y)), s[3]]);
  const zoom = (list, k) => list.map(s => s.length === 5 ? [s[0], s[1] * k, s[2] * k, s[3] * k, s[4] * k] : [s[0], s[1] * k, s[2].map(p => [p[0] * k, p[1] * k]), s[3]]);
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

  // Up a rope hand over hand, three pulls, and a slide back down.
  function climb(t, body, head, rope, w) {
    const p = (t / 5.2) % 1, pull = 34;
    let hand, trunk, foot;
    if (p < 0.78) {
      const s = p / 0.26, n = Math.floor(s), q = s - n;
      hand = n + span(q, 0, 0.35); trunk = n + span(q, 0.25, 0.7); foot = n + span(q, 0.6, 1);
    } else hand = trunk = foot = 3 * (1 - span(p, 0.8, 0.97));
    const h = 40 - hand * pull, b = 40 - trunk * pull, f = 40 - foot * pull, e = (h + b) / 2, k = (b + f) / 2;
    return [[rope, w * 0.55, [[1338, 95], [1335, 400], [1333, 715]]],
      [body, w, [[1403, 392 + b], [1362, 345 + e], [1337, 278 + h]]], [body, w, [[1400, 408 + b], [1362, 412 + e], [1328, 350 + h]]],
      [body, w, [[1418, 402 + b], [1421, 465 + b], [1405, 508 + b]]],
      [body, w, [[1390, 502 + b], [1325, 458 + k], [1322, 545 + f], [1292, 540 + f]]],
      [body, w, [[1400, 520 + b], [1362, 575 + k], [1358, 660 + f], [1330, 672 + f]]], [head, w * 0.75, 1425, 352 + b, 24]];
  }
  const glass = (c, w, a) => turn([[c, w, 280, 140, 40], [c, w * 0.8, 280, 140, 31], [c, w, [[258, 176], [208, 226], [216, 234], [266, 184]]]], a, 215, 200);

  const FIGS = {
    runner: t => run(t, GOLD, GOLD, 11),
    sprinter: t => run(t + 0.2, RED, CREAM, 13),
    climber: t => climb(t, RED, CREAM, '#a08c74', 15),
    // on the card the same climber is smaller and in ink
    poler: t => shift(zoom(climb(t + 2, DARK, DARK, '#a58b6e', 13), 0.47), 646, 362),
    // slides down the curve towards the name, limbs in the air
    slider(t) {
      const p = (t / 4.6) % 1, s = span(p, 0, 0.42) - (p > 0.94 ? span(p, 0.94, 1) : 0), w = sin(t * 7) * (s > 0.95 ? 9 : 4);
      const dx = mix(-72, 0, s), dy = mix(-62, 0, s ** 1.4);
      const tube = [[[248, 188], [258, 226], [278, 238]], [[236, 192], [200, 180], [182 - w * 0.4, 134 + w]], [[258, 184], [282, 158], [272 + w * 0.4, 110 - w]],
        [[284, 224], [326, 208], [358, 224 + w * 0.5], [373, 206 + w * 0.5]], [[276, 238], [326, 240], [346, 274 - w * 0.5], [361, 266 - w * 0.5]]].map(l => l.map(q => add(q, dx, dy)));
      const curve = [[90, 70], [104, 112], [126, 152], [156, 192], [196, 232], [246, 266], [304, 290], [362, 302], [424, 305]];
      return [[CREAM, 4, curve, true], [CREAM, 4, [[418, 289], [443, 303], [420, 325]]], [TAN, 3, [[132, 106], [146, 134], [168, 160]]],
        [TAN, 2.6, [[62, 240], [94, 222], [126, 220], [164, 230], [206, 246], [252, 244], [300, 234], [344, 236], [386, 256], [420, 258], [446, 250]], true],
        ...tube.map(l => [CREAM, 14, l]), ...tube.map(l => [BG, 8, l]), [CREAM, 4, 240 + dx, 151 + dy, 18]];
    },
    // hanging from the string on the lower sheet of paper
    swinger(t) {
      const y = 952, a = 0.1 * sin(t * 2.1), k = 8 * sin(t * 2.1 + 1);
      return turn([['#8d6a55', 8, [[618, 158], [612, 230], [592, 350], [601, 430], [582, 497]], true],
        [RED, 14, [[570, 248], [609, 226]]], [RED, 14, [[623, 222], [618, 160]]], [RED, 14, [[552, 252], [544, 320], [612, 273]]], [RED, 14, [[552, 254], [584, 342]]],
        [RED, 14, [[612, 338], [672, 305 - k], [740, 358 - k], [762, 338 - k]]], [RED, 14, [[598, 351], [672, 361 + k], [705, 440 + k], [737, 435 + k]]], [RED, 9, 537, 208, 25],
        ['#a5523c', 5, [[500, 298], [500, 316], [508, 334]]], ['#a5523c', 5, [[516, 284], [516, 308], [524, 330]]]], a, 618, 160)
        .map(s => shift([s], 0, y)[0]);
    },
    // two of them on one rope
    tug(t) {
      const y = 952, a = 12 * sin(t * 2.6), b = 9 * sin(t * 2.6 + 0.5), blow = (t * 3) % 1 * 12;
      return shift([
        [CREAM, 12, [[178, 838], [165 + a * 0.4, 780], [212 + a, 708], [330 + a, 655], [430 + b, 612], [462 + b, 602], [494 + b, 625], [525 + b, 660], [522 + b * 0.5, 730]], true],
        [CREAM, 14, [[375 + b, 662], [398 + b, 728], [468 + b, 758]]], [CREAM, 14, [[490 + b, 742], [560 + b * 0.6, 805], [660, 868], [692, 850]]], [CREAM, 14, [[518 + b, 805], [475 + b * 0.5, 868], [530, 920], [497, 926]]], [CREAM, 9, 460 + b, 690, 26],
        [RED, 14, [[178 + a, 628], [198 + a, 680], [218 + a, 728]]], [RED, 14, [[202 + a, 620], [262 + a, 643], [332 + a, 655]]], [RED, 14, [[168 + a, 650], [155 + a, 692], [268 + a, 682]]],
        [RED, 14, [[222 + a, 745], [285 + a * 0.5, 805], [235, 878], [272, 880]]], [RED, 14, [[240 + a, 738], [340 + a * 0.5, 785], [405, 872], [433, 877]]], [CREAM, 9, 140 + a * 1.2, 600, 26],
        [TAN, 6, [[50 - blow, 867], [154 - blow, 862]]], [TAN, 5, [[104 - blow, 842], [130 - blow, 842]]], [TAN, 5, [[110 - blow, 888], [152 - blow, 887]]]], 0, y);
    },
    // tumbling down the arrow
    faller(t) {
      const p = 0.5 - 0.5 * cos(t * 1.1), w = 14 * sin(t * 8), dx = mix(-44, 12, p), dy = mix(-58, 24, p);
      const arc = [[1058, 617], [1120, 648], [1180, 700], [1232, 768], [1276, 840], [1304, 896], [1321, 938]];
      return shift([[CREAM, 8, arc, true], [CREAM, 8, [[1286, 910], [1322, 941], [1338, 900]]],
        ...turn(tumble(w, RED, CREAM), 0.12 * sin(t * 1.7), 1230, 690).map(s => shift([s], dx, dy)[0])], 0, 952);
    },
    dancer(t) {
      return turn(tumble(16 * sin(t * 4), RED, CREAM), 0.16 * sin(t * 2), 1250, 730);
    },
    lounger(t) {
      const k = 4 * sin(t * 2.4);
      return [[TAN, 3, [[690, 124], [780, 126], [876, 123]]], [CREAM, 3.6, 728, 68, 16], [CREAM, 3.6, [[735, 90], [769, 64], [738, 48]]],
        [CREAM, 3.6, [[732, 88], [748, 104], [772, 118]]], [CREAM, 3.6, [[730, 92], [711, 121], [756, 123]]],
        [CREAM, 3.6, [[772, 118], [800, 87], [826, 118]]], [CREAM, 3.6, [[772, 118], [849, 119], [855 + k, 102]]]];
    },
    sitter(t) {
      const a = 5 * sin(t * 2.6), b = 5 * sin(t * 2.6 + 2), n = sin(t * 1.1);
      return [[CREAM, 3, 1378 + n, 40, 14], [CREAM, 3, [[1378, 55], [1370, 102]]], [CREAM, 3, [[1373, 57], [1359, 80], [1349, 106]]], [CREAM, 3, [[1382, 57], [1393, 82], [1402, 99]]],
        [DARK, 3, [[1371, 103], [1392, 109], [1384 + a, 143], [1393 + a, 145]]], [DARK, 3, [[1384, 101], [1408, 108], [1403 + b, 137], [1411 + b, 139]]]];
    },
    waver(t) {
      const a = 9 * sin(t * 7), n = sin(t * 1.4);
      return [[CREAM, 3, 1378 + n, 40, 14], [CREAM, 3, [[1378, 55], [1376, 102]]], [CREAM, 3, [[1376, 60], [1360, 80], [1354, 100]]], [CREAM, 3, [[1380, 60], [1400, 50], [1404 + a, 22]]],
        [CREAM, 3, [[1376, 102], [1366, 126], [1362, 150], [1354, 150]]], [CREAM, 3, [[1376, 102], [1388, 126], [1390, 150], [1398, 150]]]];
    },
    pencil(t) {
      const a = 9 * sin(t * 2.2), b = 9 * sin(t * 2.2 + 2);
      return [[CREAM, 6, 178, 90, 30], [CREAM, 6, [[194, 120], [226, 172], [231, 218]]],
        [CREAM, 6, [[224, 222], [188, 244], [170, 272]]], [CREAM, 6, [[231, 218], [230, 244], [212, 272]]],
        [DARK, 6, [[170, 272], [166 + a, 344], [148 + a, 350]]], [DARK, 6, [[212, 272], [219 + b, 356], [200 + b, 364]]],
        [BG, 30, [[124, 220], [272, 106]]], [CREAM, 5, [[84, 248], [102, 206], [262, 88], [282, 84], [294, 104], [284, 118], [128, 232], [84, 248]]],
        [CREAM, 4, [[102, 206], [128, 232]]], [CREAM, 4, [[112, 214], [272, 96]]], [CREAM, 4, [[120, 224], [280, 108]]], [CREAM, 6, [[232, 166], [263, 150], [263, 172], [226, 172]]]];
    },
    lens: t => looker(t, DARK, 6),
    walker: t => looker(t, CREAM, 7),
    edge(t) {
      const a = 7 * sin(t * 2.4);
      return [[TAN, 5, [[207, 182], [38, 450]]], [TAN, 5, 115, 98 + a * 0.3, 23], [TAN, 5, [[115, 142], [106, 206]]], [TAN, 5, [[118, 140], [163, 108 + a * 0.5], [191, 56 + a]]], [TAN, 5, [[118, 144], [166, 136 - a * 0.5], [198, 96 - a]]],
        [TAN, 5, [[108, 206], [155, 188], [148, 236 + a * 0.5], [162, 246 + a * 0.5]]], [TAN, 5, [[106, 206], [112, 262], [92, 318], [108, 324]]]];
    },
    drawer(t) {
      const a = 9 * sin(t * 6), spark = 1 + 0.25 * sin(t * 12);
      return [[TAN, 4, 1350, 37, 15], [TAN, 4, [[1354, 52], [1368, 66], [1386, 84]]], [TAN, 4, [[1358, 56], [1330 + a * 0.4, 60], [1312 + a * 0.6, 78]]], [TAN, 4, [[1362, 56], [1388, 48], [1404, 76]]],
        [DARK, 4, [[1385, 85], [1354, 91], [1358, 121], [1341, 125]]], [DARK, 4, [[1386, 85], [1399, 97], [1401, 122], [1420, 124]]],
        ...[[[1308, 52], [1326, 58], [1308, 114], [1296, 128], [1292, 110], [1308, 52]], [[1292, 110], [1308, 114]], [[1317, 56], [1300, 112]]].map(l => [DARK, 4, l.map(q => add(q, a, 0))]),
        [TAN, 3.4, [[1262, 131], [1284, 127], [1270, 135], [1306, 129], [1290, 137], [1318, 133]]],
        ...[0, 1, 2, 3, 4, 5, 6].map(i => { const c = i * 0.9; return [TAN, 3, [[1246 + cos(c) * 7, 122 + sin(c) * 7], [1246 + cos(c) * 16 * spark, 122 + sin(c) * 16 * spark]]]; })];
    },
    pointer(t) {
      const a = 5 * sin(t * 4);
      return [[GOLD, 4.4, 478, 570, 16], [GOLD, 4.4, [[470, 588], [464, 612], [455, 640]]], [GOLD, 4.4, [[472, 592], [506, 592 + a * 0.4], [534 + a, 566]]], [GOLD, 4.4, [[468, 594], [436, 610], [418, 632 + a]]],
        [GOLD, 4.4, [[455, 640], [442, 668], [430, 698], [444, 700]]], [GOLD, 4.4, [[455, 640], [482, 664], [484, 694], [498, 694]]]];
    },
  };
  function looker(t, c, w) {
    const a = 0.16 * sin(t * 1.5), n = 3 * sin(t * 1.5);
    return [[c, w, 197 + n, 95, 31], [c, w, [[166, 130], [140, 172], [115, 210]]], [c, w, [[160, 126], [106, 150], [114, 194]]], [c, w, [[166, 134], [181, 190], [220, 194]]],
      [c, w, [[115, 210], [110, 280], [85, 336], [106, 340]]], [c, w, [[116, 212], [152, 268], [160, 335], [184, 338]]], ...glass(c, w, a)];
  }
  // arms up, legs flying
  function tumble(w, body, head) {
    return [[body, 14, [[1190, 660], [1143, 628], [1125 - w * 0.5, 562 + w * 0.5]]], [body, 14, [[1235, 655], [1277, 628], [1286 + w * 0.5, 565 - w * 0.5]]], [body, 14, [[1211, 656], [1226, 704], [1258, 729]]],
      [body, 14, [[1266, 725], [1322, 699], [1362, 755 + w * 0.6], [1386, 740 + w * 0.6]]], [body, 14, [[1256, 731], [1312, 758], [1323, 825 - w * 0.6], [1350, 826 - w * 0.6]]], [head, 9, 1210, 608, 24]];
  }

  const cast = $$('[data-fig]').map((el, i) => ({ el, draw: FIGS[el.dataset.fig], nodes: [], seen: false, late: i * 0.37, card: el.closest('.extra') && el.closest('.card') }));
  let beat = 0;
  const shake = (i, j) => (sin(i * 12.9898 + j * 78.233 + (beat % 3) * 37.7) * 43758.5453 % 1) - 0.5;
  function show(c, t) {
    c.draw(t).forEach((s, i) => {
      let n = c.nodes[i];
      if (!n) {
        n = c.nodes[i] = document.createElementNS(NS, 'path');
        n.setAttribute('class', 'ink');
        c.el.append(n);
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
  const watch = new IntersectionObserver(es => {
    for (const e of es) cast.filter(c => (c.el.ownerSVGElement || c.el) === e.target).forEach(c => { c.seen = e.isIntersecting; });
  }, { rootMargin: '60px' });
  new Set(cast.map(c => c.el.ownerSVGElement || c.el)).forEach(el => watch.observe(el));
  for (const c of cast) show(c, 2.1 + c.late);
  let last = 0;
  requestAnimationFrame(function tick(ms) {
    requestAnimationFrame(tick);
    if (still.matches || ms - last < 80) return;
    last = ms;
    beat++;
    for (const c of cast) if (c.seen && (!c.card || c.card.matches(':hover,:focus,:focus-within,.open'))) show(c, ms / 1000 + c.late);
  });

  /* ---------- tabs ----------
     The tab of the section in view is lit, and the runner goes to it: beside the first tab, or
     up on top of the others. The landing page belongs to Work, as the way in. */
  const tabs = $$('.tabs a'), runner = $('.runner'), sections = $$('main > section');
  let current = null;
  function light(id) {
    const tab = tabs.find(a => a.hash === '#' + id) || tabs[0];
    for (const a of tabs) if (a === tab) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    if (innerWidth < 1024) { runner.style.scale = runner.style.translate = ''; return; }   // there it stays in its corner
    const first = tab === tabs[0], w = runner.clientWidth || 80;
    runner.style.scale = first ? '' : 0.62;
    runner.style.translate = first ? '' : `${(tab.offsetLeft + tab.offsetWidth * 0.55 - w * 0.62).toFixed(1)}px ${-tab.offsetHeight + 2}px`;
  }
  function look() {
    const line = innerHeight * 0.45;
    let s = sections.filter(x => x.getBoundingClientRect().top <= line).pop() || sections[0];
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) s = sections[sections.length - 1];
    if (s.id !== current) light(current = s.id);
  }
  addEventListener('scroll', look, { passive: true });
  addEventListener('resize', () => { light(current); look(); });
  look();
  document.fonts.ready.then(() => light(current));

  // The case-study pages link to the section names of the old site.
  const old = { '#projects': '#work', '#art-intro': '#after-hours' }[location.hash];
  if (old) location.replace(old);

  /* ---------- filters ---------- */
  const buttons = $$('.filters button'), cards = $$('.card'), none = $('.none');
  for (const b of buttons) {
    b.addEventListener('click', () => {
      for (const x of buttons) x.setAttribute('aria-pressed', x === b);
      const f = b.dataset.f;
      const swap = () => {
        for (const c of cards) c.hidden = f !== 'all' && !c.dataset.tags.split(' ').includes(f);
        none.hidden = cards.some(c => !c.hidden);
      };
      swap();
      if (!still.matches) cards.filter(c => !c.hidden).forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: i * 60, easing: 'ease-out', fill: 'backwards' }));
    });
  }

  /* ---------- notes without a mouse: the card nearest the middle of the screen opens ---------- */
  if (matchMedia('(hover: none)').matches) {
    const open = new IntersectionObserver(es => { for (const e of es) e.target.classList.toggle('open', e.isIntersecting); }, { rootMargin: '-38% 0px -38% 0px' });
    cards.forEach(c => open.observe(c));
  }
})();
