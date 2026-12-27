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

  // someone 105 units tall at x: up by h, leaning, with the elbow and hand of each arm and where the feet are
  const person = (c, x, h, lean, left, right, f, g) => {
    const hip = [x, 68 - h], neck = [x + lean, 32 - h], sh = add(neck, 0, 6), foot = p => typeof p === 'number' ? [p, 105] : p, leg = p => [c, 4.6, [hip, knee(hip, foot(p), 20, 20, 1), foot(p), add(foot(p), 6, 0)]];
    const [a, b] = Array.isArray(f) && g === undefined ? f : [f, g];
    return [leg(a), leg(b), [c, 4.6, [neck, hip]], [c, 4.6, [sh, ...left]], [c, 4.6, [sh, ...right]], [c, 4, x + lean * 1.5, 18 - h, 11]];
  };
  const closed = (s, colour) => Object.assign(s, { fill: colour });

  /* The contact cards: what the figures and the things they lift or carry have in common.
     `near` goes to 1 when the email card is pointed at or the address is copied, and the plugs go in. */
  let near = 0, plugged = 0;
  const heave = t => 7 + 7 * sin(t * 1.2);
  const lift = t => 6 + 6 * sin(t * 0.9);
  const pushL = t => mix(3 * sin(t * 2), 11, near);
  const pushR = t => mix(3 * sin(t * 2 + 1.5), -11, near);
  const PROPS = {
    envelope: t => `translate(0 ${(-heave(t)).toFixed(2)})`,
    logo: t => `translate(0 ${(-lift(t)).toFixed(2)})`,
    wheelA: t => `rotate(${(-heave(t) * 6.4).toFixed(1)} 512 432)`,
    socketL: t => `translate(${pushL(t).toFixed(2)} 0)`,
    plugR: t => `translate(${pushR(t).toFixed(2)} 0)`,
  };

  // There is one red character: he is on the line on the first screen or beside one of the titles, and jumps from one to the next as
  // the page is scrolled (see the traveller, below). `host` is the section he is in, null while he is on his way.
  let host = 'home';
  const since = { work: 0, about: 0 };                           // when he got there
  const unless = (id, strokes, from = 0, to = strokes.length) => host === id || still.matches ? strokes : strokes.map((l, i) => i < from || i >= to ? l : [l[0], 0, ...l.slice(2)]);

  const FIGS = {
    runner,
    sprinter,
    hopper,
    climber: t => climb(t, RED, CREAM, '#a08c74', 15),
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
    stroller,
    peeper,
    sitter,

    /* on top of the four notes on the about page: 110 units tall, feet at 105 */
    // has got there, and holds the flag
    flagger(t) {
      const w = 3 * sin(t * 3), edge = o => [0, 1, 2, 3, 4].map(i => [64 + i * 9.5, 8 + o + 1.7 * i * sin(t * 5.5 - i * 1.1)]);
      return [[TAN, 4.5, [[64, 105], [64, 4]]], closed([RED, 3.6, [...edge(0), ...edge(23).reverse(), [64, 8]]], '#cf5f4166'),
        ...person(CREAM, 38, 0, 1, [[24, 48], [15 + w, 33 - w]], [[52, 52], [64, 46]], [28, 47])];
    },
    // draws a line with a pencil as big as they are
    drafter(t) {
      const p = 15 * sin(t * 1.8), y = 1.5 * sin(t * 7), at = (u, v) => [68 + p + u * 0.42 - v * 0.9, 103 + y - u * 0.9 - v * 0.42];
      return [[TAN, 3.4, [[22, 104], [36, 102], [48, 105], [58 + p * 0.6, 102], [68 + p, 104]], true],
        ...person(CREAM, 40 + p * 0.6, 0, 4, [[58 + p * 0.8, 52], at(46, 5)], [[56 + p * 0.8, 58], at(34, 5)], [30, 50]),
        closed([GOLD, 3.6, [at(0, 0), at(17, 7), at(92, 7), at(92, -7), at(17, -7), at(0, 0)]], '#4a3820'), [GOLD, 3, [at(17, 7), at(17, -7)]], [GOLD, 3, [at(80, 7), at(80, -7)]]];
    },
    // one points the way, two follow in step
    marchers(t) {
      const c = t * 4.6, step = (x, o) => { const a = sin(c + o); return [abs(a) * 3, [x - 9 * a, 105 - 6 * max(0, cos(c + o))], [x + 9 * a, 105 - 6 * max(0, -cos(c + o))], 9 * a]; };
      const one = (colour, x, o) => { const [h, l, r, s] = step(x, o); return person(colour, x, h, 2, [[x - 7 - s * 0.4, 52 - h], [x + s, 64 - h]], [[x + 9 + s * 0.4, 52 - h], [x + 6 - s, 63 - h]], l, r); };
      const [h, l, r, s] = step(88, 0), n = 2 * sin(c);
      return [...one(CREAM, 20, 0.7), ...one(CREAM, 53, 0.35), ...person(RED, 88, h, 4, [[79 - s * 0.4, 52 - h], [86 + s, 64 - h]], [[106, 36 - h + n], [122, 27 - h + n]], l, r)];
    },
    // a person and a machine say hello
    buddies(t) {
      const w = 5 * sin(t * 6), v = 5 * sin(t * 6 + 1.5), b = 1.6 * sin(t * 3), k = t % 2.6 > 2.45 ? 0.5 : 2.4, z = 4 + 3 * abs(sin(t * 2.4)), g = list => [GOLD, 4, list.map(q => add(q, 0, b))];
      return [...person(CREAM, 30, 0, 1, [[20, 52], [19, 66]], [[45, 45], [49 + w, 28]], [21, 39]),
        g([[77, 27], [111, 27], [111, 52], [77, 52], [77, 27]]), g([[80, 58], [108, 58], [108, 86], [80, 86], [80, 58]]), g([[94, 27], [94, 15]]), [GOLD, 4, 94, 11 + b, 3],
        [GOLD, 3, 87, 39 + b, k], [GOLD, 3, 101, 39 + b, k], g([[80, 64], [69, 58], [65 + v, 44]]), g([[108, 64], [118, 72], [115, 82]]),
        [GOLD, 4, [[87, 86 + b], [87, 105], [82, 105]]], [GOLD, 4, [[101, 86 + b], [101, 105], [106, 105]]], [RED, 3, [[58, 15 - z], [58, 15 + z]]], [RED, 3, [[58 - z, 15], [58 + z, 15]]]];
    },

    /* the contact page, in the pixels of its key image */
    // a paper plane that loops the loop, and someone who nearly has it
    plane(t) {
      const p = (t / 7) % 1, loop = span(p, 0.62, 0.86), dx = 7 * sin(t * 1.3), dy = 5 * sin(t * 2.1), hop = 15 * max(0, sin(t * 2.6)) ** 1.5, k = hop * 0.4, arm = 3 * sin(t * 5.2);
      const paper = [[[608, 156], [544, 170], [561, 179], [608, 156]], [[561, 179], [562, 196], [571, 183], [608, 156]], [[571, 183], [584, 195], [608, 156]], [[562, 196], [573, 187]]].map(l => [CREAM, 2, l]);
      const flown = shift(turn(turn(paper, 0.09 * sin(t * 1.3 + 1), 575, 178), -2 * PI * loop, 575, 158), dx, dy);
      const trail = [[485, 226], [500, 225], [516, 216], [525, 207], [524, 196], [516, 194], [512, 201], [518, 208], [532, 208], [545, 202], [554 + dx * 0.7, 194 + dy]];
      return unless('contact', [[CREAM, 1.8, trail, true], ...flown,
        ...shift([[CREAM, 2.2, 638, 209, 8.5], [RED, 2.8, [[636, 223], [635, 238], [637, 252]]], [RED, 2.8, [[633, 224], [619, 214 + arm * 0.3], [608, 197 + arm]]], [RED, 2.2, [[608, 197 + arm], [604, 198 + arm]]],
          [RED, 2.8, [[638, 225], [651, 233 - k], [656, 251 - k * 2]]], [RED, 2.8, [[637, 252], [627, 270], [626 - k, 290], [618 - k, 290 + k * 0.4]]], [RED, 2.8, [[637, 252], [644, 269], [661, 274 + k], [660, 282 + k]]]], -hop * 0.3, -hop),
        [TAN, 1.4, [[604 + hop, 292], [640, 291], [674 - hop, 292]]], [TAN, 1.1, [[618 + hop, 295], [650, 294.5]]]], 5, 12);
    },
    // up the rope that hangs from the Contact tab
    dangler(t) {
      const c = 0.5 - 0.5 * cos(t * 0.8), up = -14 * c, q = 4 * sin(t * 5) * abs(sin(t * 0.8)), a = 0.055 * sin(t * 1.7);
      return turn([['#a08c74', 3, [[1177, 88], [1178, 160], [1181, 220], [1184, 284 + 6 * c]], true],
        ...shift([[RED, 3.6, [[1159, 172], [1171, 158], [1177, 140 + q]]], [RED, 3.6, [[1158, 178], [1174, 180], [1181, 161 - q]]], [RED, 3.8, [[1156, 176], [1155, 192], [1161, 208]]],
          [RED, 3.6, [[1162, 207], [1184, 191 - q], [1186, 219 - q], [1195, 215 - q]]], [RED, 3.6, [[1162, 210], [1174, 228 + q], [1177, 253 + q], [1186, 255 + q]]], [CREAM, 2.8, 1151, 163, 7.6],
          [RED, 1.6, [[1142, 193], [1143, 200], [1146, 207]], true], [RED, 1.6, [[1146, 191], [1147, 198], [1150, 204]], true]], 0, up)], a, 1177, 88);
    },
    // swings on the end of the rope; as this one goes down the envelope goes up
    puller(t) {
      const h = heave(t), dx = -h * 0.84, dy = h * 0.54, k = 2.5 * sin(t * 2.4);
      return [[DARK, 1.5, [[506, 424], [399 + dx, 494 + dy], [391 + dx, 503 + dy]]],
        ...shift([[DARK, 2.2, 371, 491, 7], [DARK, 2.3, [[370, 500], [370, 512], [378, 522]]], [DARK, 2, [[370, 501], [386, 501], [399, 494]]], [DARK, 2, [[371, 503], [383, 506], [391, 503]]],
          [DARK, 2.3, [[378, 522], [394, 518 - k], [409, 531 - k], [413, 525 - k]]], [DARK, 2.3, [[378, 522], [392, 528 + k * 0.5], [395 + k, 543], [401 + k, 544]]],
          [TAN, 1.2, [[381, 471], [387, 478], [386, 491]], true], [TAN, 1.2, [[354, 518], [357, 525], [361, 528]], true], [TAN, 1.2, [[359, 511], [361, 520], [367, 527]], true]], dx, dy)];
    },
    // rides on top of the envelope, one hand over the other
    hoister(t) {
      const h = heave(t), g = 2 * sin(t * 2.4), n = sin(t * 1.2);
      return [[DARK, 1.5, [[521, 432], [521, 476 - h]]], ...shift([[DARK, 1.5, [[521, 476], [523, 480], [521, 483], [525, 488], [521, 493], [517, 489]]],
        [DARK, 2.2, 540 + n, 457, 7], [DARK, 2.3, [[546, 465], [553, 473], [557, 481]]], [DARK, 2, [[546, 465], [535, 469], [522, 463 + g]]], [DARK, 2, [[545, 466], [533, 473], [522, 474 - g]]],
        [DARK, 2.3, [[557, 481], [540, 488], [540, 503], [534, 504]]], [DARK, 2.3, [[557, 481], [555, 496], [571, 499], [567, 504]]]], 0, -h)];
    },
    cordL(t) {
      const x = pushL(t);
      return [[DARK, 4, [[270, 590], [318, 607], [394, 608], [410, 600], [424, 582], [446 + x, 568]], true], [CARD, 1.6, [[270, 590], [318, 607], [394, 608], [410, 600], [424, 582], [446 + x, 568]], true]];
    },
    cordR(t) {
      const x = pushR(t), l = [[594 + x, 567], [606 + x, 571], [618, 583], [630, 603], [644, 608], [655, 608]];
      return [[DARK, 4, l, true], [CARD, 1.6, l, true]];
    },
    plugL(t) {
      const x = pushL(t), w = x * 0.7;
      return [[DARK, 2.2, 434 + w, 546, 7], [DARK, 2.3, [[431 + w, 556], [428 + w * 0.8, 580]]], [DARK, 2, [[431 + w, 556], [442 + w, 560], [450 + x, 557]]], [DARK, 2, [[431 + w, 557], [439 + w, 568], [446 + x, 566]]],
        [DARK, 2.3, [[428 + w * 0.8, 580], [428, 596], [417, 609], [422, 612]]], [DARK, 2.3, [[428 + w * 0.8, 580], [440 + w * 0.5, 593], [443, 610], [450, 609]]]];
    },
    plugR(t) {
      const x = pushR(t), w = x * 0.7;
      return [[DARK, 2.2, 613 + w, 547, 7], [DARK, 2.3, [[612 + w, 558], [608 + w * 0.8, 580]]], [DARK, 2, [[612 + w, 558], [603 + w, 565], [594 + x, 564]]], [DARK, 2, [[612 + w, 559], [607 + w, 570], [597 + x, 568]]],
        [DARK, 2.3, [[608 + w * 0.8, 580], [597 + w * 0.5, 595], [594, 611], [588, 611]]], [DARK, 2.3, [[608 + w * 0.8, 580], [608, 597], [619, 608], [615, 613]]]];
    },
    sparks(t) {
      const s = max(0, near - 0.6) * 2.5 * (0.75 + 0.25 * sin(t * 14));
      return [[487, 556, 1], [555, 552, -1]].flatMap(([x, y, d]) => [-0.8, 0, 0.8].map(a => [RED, 2 * min(1, s), [[x + d * cos(a) * 3, y + sin(a) * 3], [x + d * cos(a) * (3 + 9 * s), y + sin(a) * (3 + 9 * s)]]]));
    },
    // the pulleys outside the card, and the rope down to it
    winch(t) {
      const wheel = (x, y, r) => { const a = lift(t) / 4; return [[WIRE, 1.7, x, y, r], [WIRE, 1.4, x, y, r * 0.55], [WIRE, 1.4, [[x - cos(a) * r * 0.9, y - sin(a) * r * 0.9], [x + cos(a) * r * 0.9, y + sin(a) * r * 0.9]]]]; };
      return [...wheel(1051, 218, 11), ...wheel(1062, 383, 9), [WIRE, 1.7, [[1062, 219], [1062, 374]]], [WIRE, 1.7, [[1071, 383], [1071, 400]]], [WIRE, 1.7, [[1052, 388], [1052, 399]]]];
    },
    measure(t) {
      const y = 488 - lift(t);
      return [[SKETCH, 1.2, [[988, y], [1042, y]]], [SKETCH, 1.2, [[988, 596], [1004, 596]]], [SKETCH, 1.2, [[996, y + 1], [996, 595]]], [SKETCH, 1.2, [[992, y + 8], [996, y + 1], [1000, y + 8]]], [SKETCH, 1.2, [[992, 588], [996, 595], [1000, 588]]]];
    },
    // stands on the logo while it is lifted
    rigger(t) {
      const h = lift(t), g = 3 * sin(t * 2.2), n = sin(t * 1.3);
      return [[DARK, 1.5, [[1053, 377], [1053, 485 - h]]], [DARK, 1.5, [[1102, 377], [1102, 460 - h]]], ...shift([[DARK, 1.5, [[1102, 460], [1104, 463], [1102, 466], [1106, 470], [1102, 474], [1098, 470]]],
        [DARK, 1.5, [[1101, 473], [1052, 514]]], [DARK, 1.5, [[1103, 473], [1158, 527]]], [DARK, 1.4, 1053, 514, 2.4], [DARK, 1.4, 1158, 528, 2.4],
        [DARK, 2.2, 1074 + n, 454, 7], [DARK, 2.3, [[1073, 464], [1072, 487]]], [DARK, 2, [[1073, 465], [1060, 462], [1053, 450 + g]]], [DARK, 2, [[1072, 469], [1062, 473], [1053, 470 - g]]], [DARK, 2, [[1074, 464], [1086, 473], [1091, 487]]]], 0, -h)];
    },
    ladder(t) {
      const s = t * 1.5, c = 0.5 - 0.5 * cos(s * 0.5), dx = 8 * c, dy = -22 * c, q = 4 * sin(s * 4) * abs(sin(s * 0.5));
      const rung = [0.13, 0.31, 0.49, 0.67, 0.85].map(k => [DARK, 1.8, [[1043 - 30 * k, 514 + 87 * k], [1058 - 30 * k, 517 + 87 * k]]]);
      return [[DARK, 2.2, [[1043, 514], [1013, 601]]], [DARK, 2.2, [[1058, 517], [1028, 605]]], ...rung,
        ...shift([[DARK, 2.2, 1023, 528, 7], [DARK, 2.3, [[1020, 539], [1015, 551], [1014, 564]]], [DARK, 2, [[1020, 539], [1029, 540], [1037, 535 + q]]], [DARK, 2, [[1020, 540], [1033, 548], [1046, 542 - q]]],
          [DARK, 2.3, [[1014, 564], [1031, 561 + q], [1027, 578 + q], [1032, 579 + q]]], [DARK, 2.3, [[1014, 564], [1014, 578 - q * 0.5], [1008, 595 - q], [1014, 598 - q]]]], dx, dy)];
    },
    // two of them hold the ruler up straight, more or less
    rulers(t) {
      const a = 0.05 * sin(t * 1.6), n = 60 * a, box = closed([DARK, 1.8, [[1192, 522], [1207, 522], [1207, 612], [1192, 612], [1192, 522]]], '#e2c59e');
      const ticks = Array.from({ length: 14 }, (_, i) => [DARK, 1, [[1193, 528 + i * 6], [1193 + (i % 3 ? 3 : 6), 528 + i * 6]]]);
      const [b, ...rest] = turn([box, ...ticks], a, 1200, 612);
      return [closed(b, '#e2c59e'), ...rest,
        [DARK, 2.2, 1177 + n * 0.8, 542, 7], [DARK, 2.3, [[1175 + n * 0.7, 552], [1172 + n * 0.3, 577]]], [DARK, 2, [[1175 + n * 0.7, 552], [1184 + n, 556], [1193 + n, 551]]], [DARK, 2, [[1175 + n * 0.7, 553], [1183 + n, 566], [1194 + n * 0.8, 566]]],
        [DARK, 2.3, [[1172 + n * 0.3, 577], [1171, 593], [1164, 610], [1171, 612]]], [DARK, 2.3, [[1172 + n * 0.3, 577], [1180, 593], [1180, 611], [1186, 611]]],
        [DARK, 2.2, 1221 + n * 0.8, 542, 7], [DARK, 2.3, [[1223 + n * 0.7, 552], [1227 + n * 0.3, 577]]], [DARK, 2, [[1223 + n * 0.7, 552], [1214 + n, 556], [1206 + n, 551]]], [DARK, 2, [[1223 + n * 0.7, 553], [1216 + n, 566], [1205 + n * 0.8, 566]]],
        [DARK, 2.3, [[1227 + n * 0.3, 577], [1219, 593], [1218, 611], [1212, 611]]], [DARK, 2.3, [[1227 + n * 0.3, 577], [1229, 593], [1236, 610], [1229, 612]]]];
    },
  };
  const blend = (P, Q, k) => P.map((s, i) => s.length === 5 ? [s[0], s[1], mix(s[2], Q[i][2], k), mix(s[3], Q[i][3], k), s[4]] : [s[0], mix(s[1], Q[i][1], k), s[2].map((p, j) => [mix(p[0], Q[i][2][j][0], k), mix(p[1], Q[i][2][j][1], k)]), s[3]]);
  // where the knee is, for a leg of two lengths that reaches from hip to foot
  function knee(hip, foot, a, b, way) {
    const dx = foot[0] - hip[0], dy = foot[1] - hip[1], d = min(a + b - 0.5, Math.hypot(dx, dy)), h = (a * a - b * b + d * d) / (2 * d), o = Math.sqrt(max(0, a * a - h * h)) * way;
    return [hip[0] + dx / d * h + dy / d * o, hip[1] + dy / d * h - dx / d * o];
  }
  // The letters of the name, for the one who hops along them.
  let letters = [];
  function measure() {
    const h1 = $('h1'), node = h1.firstChild, css = getComputedStyle(h1), box = h1.getBoundingClientRect();
    const pen = document.createElement('canvas').getContext('2d'), r = document.createRange();
    pen.font = `${css.fontSize} ${css.fontFamily}`;
    const m = pen.measureText('x'), base = (box.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent;
    letters = [...node.data].map((ch, i) => {
      r.setStart(node, i); r.setEnd(node, i + 1);
      const b = r.getBoundingClientRect();
      return { ch, x: b.left + b.width / 2 - box.left, y: base - pen.measureText(ch).actualBoundingBoxAscent };
    }).filter(l => l.ch.trim());
  }

  // Strolls beside the heading, slower and slower, sits down, lies back and sleeps; then up again and back.
  function stroller(t) {
    t = max(0, t - since.work);
    const WALK = 4.6, ROUND = 13.4, trip = Math.floor(t / ROUND), s = still.matches ? 9 : t % ROUND, way = trip % 2 && !still.matches ? -1 : 1;
    const u = min(1, s / WALK), gone = 1 - (1 - u) ** 1.7, x = way > 0 ? mix(56, 440, gone) : mix(440, 56, gone), tired = span(u, 0.35, 1);
    const sit = span(s, WALK + 0.2, WALK + 1) - span(s, 12.4, 13.2), lie = span(s, WALK + 1.4, WALK + 2.2) - span(s, 11.5, 12.3);
    const p = gone * 30, breath = lie * sin(t * 2.2), nap = span(s, 7.4, 7.8) - span(s, 11.2, 11.5), W = 3.6;
    const foot = q => [13 * cos(q) * (1 - 0.4 * u), -7 * max(0, -sin(q)) * (1 - 0.5 * tired)];
    const pose = (hip, neck, head, legs, arms) => [...arms.map(a => [RED, W, a]), [RED, W, [neck, hip]], ...legs.map(l => [RED, W, l]), [CREAM, W * 0.85, ...head, 9.5]];
    const hip = [0, -37 - abs(sin(p))], neck = [2 + 9 * tired, -66 + 5 * tired], hang = q => [neck, [neck[0] + 6 * sin(q) - 2, -50 + 4 * tired], [neck[0] + 12 * sin(q) * (1 - tired) + 5, -35 + 6 * tired]];
    const step = q => { const f = foot(q); return [hip, knee(hip, f, 20, 20, 1), f, add(f, 7, 0)]; };
    const walk = pose(hip, neck, [neck[0] + 3 + 5 * tired, neck[1] - 13 + 5 * tired], [step(p + PI), step(p)], [hang(p), hang(p + PI)]);
    const down = pose([0, -5], [-7, -34], [-3, -47], [[[0, -5], [16, -25], [27, 0], [34, 0]], [[0, -5], [20, -20], [34, 0], [41, 0]]], [[[-7, -33], [-17, -17], [-19, 0]], [[-7, -33], [7, -24], [17, -22]]]);
    const flat = pose([8, -5], [-24, -7 - breath], [-37, -11 - breath * 0.5], [[[8, -5], [25, -26], [36, 0], [43, 0]], [[8, -5], [32, -4], [54, -2], [57, -9]]], [[[-24, -8], [-34, -24], [-46, -10]], [[-24, -8], [-13, -13 - breath], [0, -9 - breath]]]);
    const zs = [0, 1].map(i => { const q = (t * 0.45 + i * 0.5) % 1, r = 3 + 3.5 * q, a = -46 - 16 * q - 4 * i, b = -30 - 40 * q, w = 2.4 * nap * sin(PI * q); return [GOLD, w, [[a - r, b - r], [a + r, b - r], [a - r, b + r], [a + r, b + r]]]; });
    const me = [...blend(blend(walk, down, sit), flat, lie), ...zs];
    const placed = me.map((l, i) => l.length === 5 ? [l[0], l[1], x + way * l[2], 92 + l[3], l[4]] : [l[0], l[1], l[2].map(q => [x + (i > 5 ? q[0] + (way < 0 ? 92 : 0) : way * q[0]), 92 + q[1]])]);
    return unless('work', [[TAN, 2.6, [[14, 94], [170, 95.5], [340, 94], [506, 95.5]]], ...placed], 1);
  }

  /* Two of them sit on a row of tabs, on the lit one: when another is lit they get up and hop there, from
     tab to tab, and sit down again. The one in the header first climbs up, when the page opens. */
  const perch = { s: null, was: 0, at: 0, next: 0, hop: null, way: 1, sit: 0 }, seat = { was: 0, at: 0, next: 0, hop: null, way: 1, sit: 1 };
  const CLIMB = [                       // seconds; hip, neck, two hands, two feet, from the foot of the tab; "up" ones from its top edge
    [0, [-64, -116], [-34, -196], [2, -226], [10, -190], [-84, 0], [-40, 0]],
    [0.3, [-66, -138], [-48, -224], [4, 'up'], [16, 'up'], [-88, 0], [-46, 0]],
    [0.7, [-104, -122], [-68, -200], [4, 'up'], [16, 'up'], [-6, -58], [-70, 0]],
    [1.1, [-108, -168], [-66, -244], [4, 'up'], [16, 'up'], [-6, -58], [-6, -128]],
    [1.5, [-84, 'up', 14], [-34, 'up', -62], [4, 'up'], [20, 'up'], [-6, -172], [-6, -128]],
    [1.9, [-34, 'up', -62], [30, 'up', -112], [30, 'up'], [50, 'up'], [-30, 'up', 66], [16, 'up']],
    [2.3, [22, 'up', -126], [60, 'up', -206], [58, 'up', -106], [90, 'up', -122], [-6, 'up'], [44, 'up']],
  ];
  function haul(s, high) {
    let i = 0;
    while (i < CLIMB.length - 2 && s > CLIMB[i + 1][0]) i++;
    const a = CLIMB[i], b = CLIMB[i + 1], q = span(s, a[0], b[0]), spot = p => [p[0], p[1] === 'up' ? -high + (p[2] || 0) : p[1]];
    const [hip, neck, h1, h2, f1, f2] = a.slice(1).map((p, j) => { const m = spot(p), n = spot(b[j + 1]); return [mix(m[0], n[0], q), mix(m[1], n[1], q)]; });
    return limbs(hip, neck, [neck[0] + 14 - 34 * (span(s, 0, 0.3) - span(s, 1.2, 1.8)), neck[1] - 44], [h1, h2], [f1, f2], high);
  }
  // The same strokes as run(). A foot between the ground and `high` is against the wall, toes up.
  function limbs(hip, neck, head, hands, feet, high = 0) {
    const arm = h => { const sh = add(neck, -2, 6); return [GOLD, 13, [sh, knee(sh, h, 56, 54, 1), h]]; };
    const leg = f => { const wall = f[1] > -high + 1 && f[1] < -20; return [GOLD, 13, [hip, knee(hip, f, 74, 70, 1), f, add(f, wall ? 4 : 26, wall ? -24 : -1)]]; };
    const gone = [[0, -128], [0, -128]];
    return [arm(hands[0]), leg(feet[0]), [GOLD, 13, [neck, hip]], leg(feet[1]), arm(hands[1]), [GOLD, 10.4, ...head, 28], [GOLD, 0, gone], [GOLD, 0, gone], [GOLD, 0, gone]];
  }
  const standing = t => {
    const b = 2.5 * sin(t * 2.2), n = 7 * sin(t * 0.8);
    return limbs([-4, -136 + b * 0.5], [4, -222 + b], [14 + n, -267 + b], [[-36, -132 + b], [44, -130 + b]], [[-30, 0], [18, 0]]);
  };
  // `spot` gives the middle of a tab's top edge; what comes back is where the figure is and its strokes. `high` is how far it jumps.
  function perched(p, t, dt, spot, goal, high) {
    if (still.matches) { p.at = goal; p.hop = null; p.sit = 1; }
    else if (p.hop === null && p.at !== goal) { p.way = goal > p.at ? 1 : -1; p.next = p.at + p.way; p.hop = 0; }
    else if (p.hop !== null && (p.hop += dt / 0.5) >= 1) { p.at = p.next; p.hop = null; }
    p.sit = min(1, max(0, p.sit + (p.hop === null ? dt / 0.5 : -dt * 8)));
    let [x, y] = spot(p.at), me = standing(t);
    if (p.hop !== null) {
      const q = p.hop, u = min(1, max(0, (q - 0.2) / 0.6)), air = sin(PI * u), low = q < 0.2 ? sin(q / 0.2 * PI / 2) : q > 0.8 ? cos((q - 0.8) / 0.2 * PI / 2) : 0;
      const crouch = limbs([-24, -92], [16, -170], [36, -212], [[-40, -96], [-14, -84]], [[-30, 0], [18, 0]]);
      const leap = limbs([-6, -128], [16, -210], [34, -252], [[-62, -200], [82, -216]], [[-62, -34], [48, -22]]);
      const [x1, y1] = spot(p.next);
      x = mix(x, x1, u); y = mix(y, y1, u) - (high + abs(y1 - y) * 0.4) * air;
      me = blend(blend(me, crouch, low), leap, air);
    }
    const a = 7 * sin(t * 2.6), b = 7 * sin(t * 2.6 + 2), n = 5 * sin(t * 0.9), k = ease(p.sit);
    const sit = limbs([0, -8], [-4, -94], [4 + n, -140], [[-46, -6], [42, -12]], [[0, 0], [0, 0]]);
    sit[1][2] = [[0, -8], [26, 3], [18 + a, 50], [36 + a, 54]]; sit[3][2] = [[4, -8], [52, 1], [48 + b, 46], [66 + b, 49]];
    me = blend(me, sit, k);
    if (p.way < 0) me = me.map(l => l.length === 5 ? [l[0], l[1], -l[2], l[3], l[4]] : [l[0], l[1], l[2].map(q => [-q[0], q[1]])]);
    return [x, y, me];
  }
  function sitter(t, el) {
    const k = el.clientWidth / 330, all = $$('.filters button'), dt = min(0.2, max(0, t - seat.was));
    seat.was = t;
    const [x, y, me] = perched(seat, t, dt, i => [(all[i].offsetLeft + all[i].offsetWidth * 0.5) / k, (all[i].offsetTop + all[i].offsetHeight * 0.07) / k], max(0, all.findIndex(b => b.getAttribute('aria-pressed') === 'true')), 42);
    el.style.translate = `${((x - 190) * k).toFixed(1)}px ${((y - 270) * k).toFixed(1)}px`;
    return me;
  }
  function runner(t, el) {
    const k = el.clientWidth / 330, all = $$('.tabs a'), high = all[0].offsetHeight / k, wall = all[0].offsetLeft / k, UP = CLIMB[CLIMB.length - 1][0], WAIT = 0.5, WALK = 0.7;
    // on a phone the name is above the tabs on the left, so it keeps more to the right
    const spot = i => [(all[i].offsetLeft + all[i].offsetWidth * (innerWidth < 1024 ? 0.74 : 0.5)) / k, -high], dt = min(0.2, max(0, t - perch.was));
    perch.was = t;
    perch.s = perch.s === null ? 0 : perch.s + dt;
    const s = perch.s - WAIT;
    let x, y = -high, me;
    if (still.matches || s >= UP + WALK) [x, y, me] = perched(perch, t, dt, spot, max(0, all.findIndex(a => a.hasAttribute('aria-current'))), 24);   // low, so the head stays in the window
    else if (s < UP) { x = wall; y = 0; me = haul(max(0, s), high); }
    else {
      const q = s - UP;
      x = mix(wall + 26, spot(0)[0], q / WALK);
      me = blend(blend(shift(haul(UP, high), -26, high), run(s, WHITE, WHITE, 13), span(q, 0, 0.2)), standing(t), span(q, WALK - 0.2, WALK));
    }
    el.style.translate = `${((x - 190) * k).toFixed(1)}px ${((y + 20) * k).toFixed(1)}px`;
    return me.map(l => [WHITE, ...l.slice(1)]);
  }

  // Behind the title of the about page: looks round the last letter, comes out a little, waves, and goes back.
  function peeper(t) {
    t = max(0, t - since.about);
    // a look round the corner, a walk out to wave, and a moonwalk back behind the word
    const s = still.matches ? 5 : t % 12, peep = span(s, 0.6, 1), go = span(s, 1.8, 3.4), wave = span(s, 3.4, 3.7) - span(s, 6.6, 6.9);
    const gone = 320 * min(1, max(0, (s - 7.3) / 3.6)), moon = span(s, 6.9, 7.3), x = -150 + 88 * peep + 232 * go - gone;
    const a = (x - 170) * 0.06, n = Math.floor(gone / 44), f = gone / 44 - n, sway = sin(gone / 44 * PI) * moon;
    const lean = 12 * peep * (1 - go) + 2 * sin(t * 2.2) * wave + 9 * moon, w = 16 * sin(t * 9) * wave;
    const at = (...list) => list.map(p => add(p, x, 0)), hip = [72, 150 + 2 * moon], sh = [74 + lean, 102];
    // walking, a foot is lifted forward; moonwalking, one stands on its toes while the other slides back flat
    const leg = side => {
      let heel = [72 + side * 21 * cos(a), 213 - 9 * max(0, -side * sin(a))], toe = add(heel, 17, 0), long = 34;
      if (gone) {
        const stands = (n % 2 ? 1 : -1) === side, dx = stands ? 44 * f - 22 : 22 - 44 * f, up = stands ? min(1, f * 6, (1 - f) * 6) : 0;
        toe = [89 + dx, 213];
        heel = [72 + dx + 5 * up, 213 - 15 * up];
        if (!stands) long = Math.hypot(heel[0] - hip[0], heel[1] - hip[1]) / 2 + 0.3;   // the sliding leg is straight
      }
      return [RED, 10, at(hip, knee(hip, heel, long, long, 1), heel, toe)];
    };
    return unless('about', [leg(-1), leg(1), [RED, 10, at([75 + lean, 88], hip)], [RED, 10, at(sh, [48 + lean + 6 * sway, 124], [57 + lean * 0.4 + 16 * sway, 148])],
      [RED, 10, at(sh, [mix(98, 120, wave) + lean - 6 * sway, mix(126, 98, wave)], [mix(110, 134, wave) + w - 12 * sway, mix(148, 44, wave)])], [CREAM, 9, 77 + lean * 1.4 + x, 62, 22]]);
  }

  // Runs the length of the rule and back, and every second or two does one of these on the way, picked at random. A trick takes
  // `secs`, covers about `far` and is given how far it has got, 0 to 1. Its strokes are in the same order as those of run(), so the two can be
  // blended. With `plants`, the hand or foot that is on the ground stays where it is and the body moves over it.
  const body = (hip, neck, head, legs, arms) => {
    const sh = add(neck, -2, 6);
    return [[RED, 13, [sh, ...arms[0]]], [RED, 13, [hip, ...legs[0]]], [RED, 13, [neck, hip]], [RED, 13, [hip, ...legs[1]]], [RED, 13, [sh, ...arms[1]]], [CREAM, 10.4, ...head, 28]];
  };
  const lowest = list => max(...list.map(s => s.length === 5 ? s[3] + s[4] : max(...s[2].map(p => p[1]))));
  const landed = list => shift(list, 0, -lowest(list));          // whatever is lowest touches the ground
  const support = list => {
    let at = [0, 0], y = -1e9;
    list.forEach((s, i) => { if (s.length < 5) s[2].forEach((p, j) => { if (p[1] > y) { y = p[1]; at = [i, j]; } }); });
    return at;
  };
  const TUCK = body([-22, 48], [-40, -34], [2, -56], [[[46, -8], [22, 52], [48, 60]], [[38, 2], [12, 58], [38, 66]]], [[[4, 8], [44, 20]], [[-4, 16], [36, 30]]]);
  const STAR = body([0, 0], [0, -88], [0, -134], [[[-52, 40], [-100, 82], [-122, 74]], [[52, 40], [100, 82], [122, 74]]], [[[-52, -106], [-106, -132]], [[52, -106], [106, -132]]]);
  const SQUAT = body([-34, -72], [16, -146], [38, -186], [[[34, -84], [-4, -12], [24, -2]], [[42, -78], [6, -12], [34, -2]]], [[[-32, -112], [-74, -92]], [[-24, -106], [-64, -80]]]);
  const TRICKS = [
    // cartwheel
    { secs: 1.8, far: 900, plants: true, draw: u => landed(turn(STAR, 2 * PI * u, 0, -24)) },
    // two rolls
    { secs: 1.7, far: 800, draw: u => landed(turn(TUCK, 4 * PI * u, 0, 0)) },
    // somersault in the air
    { secs: 1.2, far: 520, draw: u => {
      const q = min(1, max(0, (u - 0.16) / 0.68));
      return blend(SQUAT, shift(turn(TUCK, 2 * PI * q, 0, 0), 0, -88 - 118 * sin(PI * q)), span(u, 0.1, 0.24) - span(u, 0.78, 0.9));
    } },
    // leap with the legs split
    { secs: 1.15, far: 560, draw: u => {
      const h = -96 - 54 * sin(PI * min(1, max(0, (u - 0.2) / 0.6)));
      return blend(SQUAT, body([0, h], [26, h - 90], [42, h - 134], [[[-62, h + 2], [-126, h + 22], [-146, h + 4]], [[60, h - 14], [126, h + 8], [146, h - 8]]], [[[-34, h - 100], [-78, h - 128]], [[74, h - 100], [120, h - 124]]]), span(u, 0.16, 0.36) - span(u, 0.68, 0.86));
    } },
    // half a cartwheel into a walk on the hands, and the other half out of it
    { secs: 3.3, far: 1080, plants: true, draw: u => {
      const q = u * 26, kick = 26 * sin(q * 0.5), up = span(u, 0.2, 0.32) - span(u, 0.68, 0.8);
      const straight = body([0, 0], [0, -88], [2, -134], [[[-24 - kick * 0.4, 58], [-10 - kick, 112], [-14 - kick, 136]], [[28 + kick * 0.4, 54], [34 + kick, 110], [30 + kick, 134]]],
        [[[-24, -130], [-14 + 20 * sin(q), -184 + 12 * max(0, -cos(q))]], [[24, -130], [14 - 20 * sin(q), -184 + 12 * max(0, cos(q))]]]);
      return landed(turn(blend(STAR, straight, up), PI * (min(1, u / 0.27) + max(0, (u - 0.73) / 0.27)), 0, -24));
    } },
  ];
  const lane = { x: null, dir: 1, face: 1, f: 1, turning: 0, was: 0, next: 1.2, trick: null, pick: null, s: 0, hold: false };
  const another = () => { const can = TRICKS.filter(c => c !== lane.pick); lane.pick = can[Math.floor(Math.random() * can.length)]; };   // never the same one twice in a row
  another();
  function sprinter(t, el) {
    const wide = el.parentNode.clientWidth, k = el.clientWidth / 330, dt = lane.hold ? 0 : min(0.2, max(0, t - lane.was)), from = 62 * k, to = wide - 86 * k;
    lane.was = t;
    if (lane.x === null || still.matches) lane.x = to - 40 * k;
    if (lane.turning > 0) {
      lane.turning -= dt;
      lane.face += max(-dt * 7, min(dt * 7, lane.dir - lane.face));
    } else if (lane.trick) {
      const c = lane.trick, was = c.draw(lane.s), end = 0.2 / c.secs;
      lane.s = min(1, lane.s + dt / c.secs);
      let go = dt * c.far / c.secs;
      if (c.plants) { const now = c.draw(lane.s), [i, j] = support(was); go = was[i][2][j][0] - now[i][2][j][0]; }
      lane.x += lane.dir * k * mix(dt * 300, go, span(lane.s, 0, end) - span(lane.s, 1 - end, 1));
      if (lane.s >= 1) { lane.trick = null; lane.next = 0.5 + Math.random() * 1.5; another(); }
    } else {
      lane.face = lane.dir;
      lane.f += dt * 11;
      lane.x += lane.dir * dt * 300 * k;
      lane.next -= dt;
      // it waits for the way back when there is no room left for it before the end
      if (lane.next < 0 && !still.matches && lane.pick.far < (lane.dir > 0 ? to - lane.x : lane.x - from) / k) { lane.trick = lane.pick; lane.s = 0; }
      if (lane.x > to && lane.dir > 0 || lane.x < from && lane.dir < 0) { lane.x = min(to, max(from, lane.x)); lane.dir = -lane.dir; lane.turning = 0.4; lane.next = 0.2 + Math.random() * 0.7; }
    }
    lane.x = min(lane.x, to);
    el.style.translate = `${(lane.x - 190 * k).toFixed(1)}px`;
    el.style.scale = `${abs(lane.face) < 0.15 ? 0.15 : lane.face.toFixed(2)} 1`;
    const running = run(lane.f / 11, RED, CREAM, 13);
    if (!lane.trick) return unless('home', running);
    const part = 0.2 / lane.trick.secs, on = span(lane.s, 0, part) - span(lane.s, 1 - part, 1);
    return unless('home', [...blend(running.slice(0, 6), lane.trick.draw(lane.s), on), ...running.slice(6).map(l => [l[0], l[1] * (1 - on), l[2]])]);
  }

  // Drops in from above when the page opens and hops along the letters. From then on: peeks out from behind the name in two places, climbs up, hops along the letters and drops behind
  // the last one; then the same the other way.
  const HOP = 0.52, LAND = 1.1, fall = { s: null, was: 0 };
  function hopper(t, el) {
    if (!letters.length) return [];
    const n = letters.length, k = el.clientWidth / 240, round = 5.6 + (n - 1) * HOP + 2.2;
    fall.s = fall.s === null ? 0 : fall.s + min(0.2, max(0, t - fall.was));
    fall.was = t;
    const e0 = fall.s - LAND - 0.5;                              // below 0 while it is still arriving
    let s = still.matches ? 1.4 : e0 < 0 ? e0 : (5.6 + e0) % (2 * round);
    const back = s >= round, L = back ? [...letters].reverse() : letters, way = back ? -1 : 1, HIDE = 215, PEEK = 148;
    if (back) s -= round;
    let at = L[0], x, y, deep = HIDE, low = 0, air = 0, look = 0, wave = 0;
    if (s < 0) deep = 0;
    else if (s < 2.9) { deep = mix(HIDE, PEEK, span(s, 0.5, 0.8) - span(s, 2.3, 2.5)); look = sin((s - 0.8) * 4); }
    else if (s < 4.4) { at = L.find(l => l.ch === 'G') || L[n >> 1]; deep = mix(HIDE, PEEK, span(s, 3, 3.25) - span(s, 4.1, 4.3)); look = sin((s - 3) * 6); }
    else if (s < 5.6) { deep = mix(HIDE, PEEK, span(s, 4.5, 4.75)) - PEEK * span(s, 5.05, 5.45); look = way; low = span(s, 4.9, 5.2) - span(s, 5.3, 5.6); }
    else deep = 0;
    x = at.x; y = at.y + deep * k;
    if (s < 0) {
      const q = min(1, max(0, (fall.s - LAND + 0.6) / 0.6));
      air = q < 1 ? 1 : 0; low = q < 1 ? 0 : sin(PI * min(1, (fall.s - LAND) / 0.35)); look = way;
      y -= (max(160, el.parentNode.getBoundingClientRect().top) + 40) * (1 - q * q);
    }
    const h = (s - 5.6) / HOP;
    if (h >= 0 && h < n - 1) {
      const i = Math.floor(h), q = h - i, u = min(1, max(0, (q - 0.2) / 0.62)), a = L[i], b = L[i + 1];
      at = b; look = way;
      air = sin(PI * u);
      low = q < 0.2 ? sin(q / 0.2 * PI / 2) : q > 0.82 ? cos((q - 0.82) / 0.18 * PI / 2) : 0;
      x = mix(a.x, b.x, u); y = mix(a.y, b.y, u) - air * (52 * k + abs(a.y - b.y) * 0.35);
    } else if (h >= n - 1) {                                    // a wave, then down behind the last letter
      const e = s - 5.6 - (n - 1) * HOP;
      at = L[n - 1]; wave = span(e, 0.1, 0.3) - span(e, 1.15, 1.3);
      air = e > 1.3 ? sin(PI * min(1, (e - 1.3) / 0.35)) * 0.7 : 0;
      deep = HIDE * span(e, 1.6, 1.95); x = at.x; y = at.y + deep * k - air * 40 * k;
    }
    el.style.translate = `${(x - 120 * k).toFixed(1)}px ${(y - 260 * k).toFixed(1)}px`;
    // behind a letter only what is above it shows, so nothing comes through its gaps
    el.style.clipPath = deep > 0 ? `inset(-20% -20% ${(20 * k + deep * k - 26 * k).toFixed(1)}px -20%)` : 'none';
    const grip = min(1, deep / 60), edge = -deep - 2 + max(0, deep - PEEK) * 0.7, hip = [0, -88 + 34 * low], neck = [5 * way, -148 + 44 * low];
    const leg = o => { const foot = [o * 15 + air * way * o * 16, -air * (o > 0 ? 26 : 12)]; return [GOLD, 12, [hip, knee(hip, foot, 48, 46, way), foot, add(foot, 13 * way, 0)]]; };
    const arm = o => {
      const sh = add(neck, 0, 8), free = [[neck[0] + o * 25, mix(neck[1] + 34, neck[1] + 6, air)], [neck[0] + o * mix(32, 46, air), mix(neck[1] + 62, neck[1] - 34, air)]];
      if (o === way) { const w = 12 * sin(t * 13) * wave; free[0][1] -= 26 * wave; free[1] = [free[1][0] + 8 * wave + w, free[1][1] - 98 * wave]; }
      const hold = [[o * 42, edge - 16], [o * 34, edge]];
      return [GOLD, 11, [sh, ...free.map((p, i) => [mix(p[0], hold[i][0], grip), mix(p[1], hold[i][1], grip)])]];
    };
    return [arm(-way), leg(-1), [GOLD, 12, [neck, hip]], leg(1), arm(way), [CREAM, 9, neck[0] + look * 9, neck[1] - 31, 22]];
  }
  // arms up, legs flying
  function tumble(w, body, head) {
    return [[body, 14, [[1190, 660], [1143, 628], [1125 - w * 0.5, 562 + w * 0.5]]], [body, 14, [[1235, 655], [1277, 628], [1286 + w * 0.5, 565 - w * 0.5]]], [body, 14, [[1211, 656], [1226, 704], [1258, 729]]],
      [body, 14, [[1266, 725], [1322, 699], [1362, 755 + w * 0.6], [1386, 740 + w * 0.6]]], [body, 14, [[1256, 731], [1312, 758], [1323, 825 - w * 0.6], [1350, 826 - w * 0.6]]], [head, 9, 1210, 608, 24]];
  }

  // Figures on a contact card or a paper move only while it is pointed at, and each card keeps its own time, so they carry on
  // from where they stopped.
  const gates = new Map($$('.way,.leaf').map(el => [el, { el, time: 2.1, on: false }]));
  const cast = $$('[data-fig],[data-prop]').map((el, i) => ({ el, draw: el.dataset.prop ? PROPS[el.dataset.prop] : FIGS[el.dataset.fig], nodes: [], seen: false, late: i * 0.37, gate: gates.get(el.dataset.fig === 'winch' ? $('.linkedin') : el.closest('.way,.leaf')) }));
  let beat = 0;
  const shake = (i, j) => (sin(i * 12.9898 + j * 78.233 + (beat % 3) * 37.7) * 43758.5453 % 1) - 0.5;
  function show(c, t) {
    const drawn = c.draw(t, c.el);
    if (typeof drawn === 'string') return c.el.setAttribute('transform', drawn);   // a thing that is moved, not redrawn
    drawn.forEach((s, i) => {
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
  const watch = new IntersectionObserver(es => {
    for (const e of es) cast.filter(c => (c.el.ownerSVGElement || c.el) === e.target).forEach(c => { c.seen = e.isIntersecting; });
  }, { rootMargin: '60px' });
  new Set(cast.map(c => c.el.ownerSVGElement || c.el)).forEach(el => watch.observe(el));
  /* The traveller: when another section comes into view the red character crouches where he is, somersaults over to its title and
     turns into the character there. A title that is not in view yet is waited for above the window. */
  const HOUSES = {                                               // which strokes are the arm, leg, back, leg, arm and head; the ground; how tall he is; and where in its act he joins it
    home: { fig: sprinter, order: [0, 1, 2, 3, 4, 5], ground: 0, tall: 270, box: [-190, 330] },
    work: { fig: stroller, order: [1, 4, 3, 5, 2, 6], ground: 92, tall: 88, box: [0, 520], joins: 0 },
    about: { fig: peeper, order: [3, 0, 2, 1, 4, 5], ground: 213, tall: 173, box: [0, 340], joins: 3.4 },
    contact: { fig: FIGS.plane, order: [7, 10, 6, 11, 9, 5], ground: 290, tall: 90, box: [480, 200] },
  };
  for (const h of Object.values(HOUSES)) h.cast = cast.find(c => c.draw === h.fig);
  const jumper = { el: document.createElementNS(NS, 'svg'), nodes: [], strokes: [], draw: () => jumper.strokes };
  jumper.el.setAttribute('class', 'fig jumper');
  jumper.el.setAttribute('viewBox', '-90 -130 180 180');
  jumper.el.setAttribute('aria-hidden', 'true');
  jumper.el.style.display = 'none';
  document.body.append(jumper.el);
  const JUMP = 1.25, OFF = 0.14, DOWN = 0.84;
  let trip = null, bound = null;
  const hue = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k)).toString(16).padStart(2, '0')).join('');
  const morph = (P, Q, k) => blend(P, Q, k).map((l, i) => l.length === 5 ? [hue(P[i][0], Q[i][0], k), ...l.slice(1, 4), mix(P[i][4], Q[i][4], k)] : [hue(P[i][0], Q[i][0], k), ...l.slice(1)]);
  const sized = (list, k, way = 1, x = 0, y = 0) => list.map(l => l.length === 5 ? [l[0], l[1] * k, (l[2] - x) * k * way, (l[3] - y) * k, l[4] * k] : [l[0], l[1] * k, l[2].map(p => [(p[0] - x) * k * way, (p[1] - y) * k])]);
  // him as a house draws him, in pixels from the point on the ground below his hips, and where that point is in the window
  function guest(id, now) {
    const h = HOUSES[id], was = host;
    host = id;
    const drawn = h.fig(now + h.cast.late, h.cast.el);
    host = was;
    const list = h.order.map(i => drawn[i]), r = h.cast.el.getBoundingClientRect(), k = h.cast.el.clientWidth / h.box[1], way = id === 'home' ? lane.face : 1;
    list[2] = [list[2][0], list[2][1], [list[2][2][0], list[2][2][list[2][2].length - 1]]];
    const hip = list[2][2][1][0], x = id === 'home' ? h.cast.el.parentNode.getBoundingClientRect().left + lane.x + hip * k * way : r.left + (hip - h.box[0]) * k;
    const top = { home: -300, work: 0, about: 0, contact: 140 }[id];
    return { list: sized(list, k, way, hip, h.ground), x, y: r.top + (h.ground - top) * k, k: h.tall / 270 * k, hidden: id === 'about' && x < r.left + 6 };
  }
  const inView = y => y > $('.top').offsetHeight + 85 && y < innerHeight - 8;
  const away = -90;                                              // above the window, behind the header
  const settle = id => { if (id in since) since[id] = performance.now() / 1000 + HOUSES[id].cast.late - HOUSES[id].joins; };
  function travel(id) {
    if (bound === null || still.matches) {                       // the page has just opened
      host = bound = id;
      lane.hold = !still.matches && id !== 'home';
      settle(id);
      return Object.values(HOUSES).forEach(h => show(h.cast, performance.now() / 1000 + h.cast.late));
    }
    bound = id;
    const now = performance.now() / 1000;
    if (host) {
      const g = guest(host, now), left = HOUSES[host].cast;
      trip = { q: g.hidden ? OFF : 0, x: g.x, y: g.y + scrollY, k: g.k, pose: g.list, thin: g.hidden, on: 0 };
      if (host === 'home') Object.assign(lane, { trick: null, turning: 0, face: lane.dir, hold: true, next: 0.8 });
      host = null;
      show(left, now + left.late);
    } else if (trip) trip = { q: OFF, x: jumper.x, y: jumper.y + scrollY, k: jumper.k, pose: jumper.strokes, on: 0 };   // changes his mind in the air
    fly(0);
  }
  function fly(dt) {
    if (still.matches) { host = bound; trip = null; lane.hold = !still.matches && host !== 'home'; jumper.el.style.display = 'none'; return; }
    settle(bound);
    const goal = guest(bound, performance.now() / 1000), seen = inView(goal.y);
    if (!trip) {                                                 // waiting above the window
      if (!seen) return;
      trip = { q: OFF, x: goal.x - 50, y: away + scrollY, k: goal.k, pose: null, on: 0 };
    }
    trip.q += dt / JUMP;
    trip.on += dt;
    if (trip.q < OFF || trip.at === undefined) trip.at = min(innerHeight + 60, max(away, trip.y - scrollY));   // on the ground he moves with the page, in the air he does not
    const { q } = trip, u = min(1, max(0, (q - OFF) / (DOWN - OFF))), y0 = trip.at, y1 = min(innerHeight + 130, max(away, goal.y)), roof = $('.top').offsetHeight + 75;
    if (u === 1 && y1 !== goal.y) { trip = null; jumper.el.style.display = 'none'; return; }
    if (q >= 1) {
      host = bound; trip = null; lane.hold = !still.matches && host !== 'home';
      jumper.el.style.display = 'none';
      return show(HOUSES[host].cast, performance.now() / 1000 + HOUSES[host].cast.late);
    }
    const way = goal.x < trip.x ? -1 : 1, k = mix(trip.k, goal.k, u), high = y0 <= away ? 0 : min(46 + 0.15 * abs(y1 - y0), max(6, min(y0, y1) - roof));   // and stays below the header
    const spin = shift(turn(TUCK, 2 * PI * min(1, max(0, (u - 0.12) / 0.74)), 0, 0), 0, -100);
    let me = sized(blend(SQUAT, spin, span(u, 0.06, 0.26) - span(u, 0.76, 0.94)), k, way, -34 * (1 - span(u, 0.06, 0.26) + span(u, 0.76, 0.94)), 0);
    if (trip.pose) me = morph(trip.pose, me, span(trip.on, 0, 0.17));
    if (q > DOWN) me = morph(me, goal.list, span(q, DOWN + 0.02, 1));
    if (trip.thin) me = me.map(l => [l[0], l[1] * span(u, 0, 0.15), ...l.slice(2)]);
    Object.assign(jumper, { strokes: me, x: mix(trip.x, goal.x, u), y: mix(y0, y1, u) - high * 4 * u * (1 - u), k });
    jumper.el.style.display = '';
    jumper.el.style.translate = `${(jumper.x - 90).toFixed(1)}px ${(jumper.y - 130).toFixed(1)}px`;
    show(jumper);
  }

  const setStage = () => { measure(); for (const c of cast) show(c, c.gate ? c.gate.time : 2.1 + c.late); };
  setStage();
  document.fonts.ready.then(setStage);
  addEventListener('resize', () => {
    measure();
    for (const c of cast) if (c.draw === sprinter) show(c, performance.now() / 1000);   // out of view it would stay where the wider window had it
  });
  const mail = $('.email');
  let last = 0, before = 0;
  requestAnimationFrame(function tick(ms) {
    requestAnimationFrame(tick);
    if (!host) fly(min(100, ms - before) / 1000);                // at the full rate, since the page moves under him
    before = ms;
    if (still.matches || ms - last < 80) return;
    const dt = min(200, ms - last) / 1000;
    last = ms;
    beat++;
    near += ((mail.matches(':hover,:focus-within,.open') || ms < plugged ? 1 : 0) - near) * 0.22;
    for (const g of gates.values()) {
      g.on = g.el.matches(':hover,:focus-within,.open') || g.el === mail && near > 0.03;
      if (g.on) g.time += dt;
    }
    for (const c of cast) if (c.seen && (!c.gate || c.gate.on)) show(c, c.gate ? c.gate.time : ms / 1000 + c.late);
  });

  /* ---------- tabs ----------
     The tab of the section in view is lit. */
  const tabs = $$('.tabs a'), sections = $$('main > section');
  const redraw = fig => { if (still.matches) for (const c of cast) if (c.draw === fig) show(c, 0); };
  let current = null;
  function light(id) {
    const tab = tabs.find(a => a.hash === '#' + id) || tabs[0];
    for (const a of tabs) if (a === tab) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    document.body.dataset.at = id;
    redraw(runner);
  }
  function look() {
    const line = innerHeight * 0.45;
    let s = sections.filter(x => x.getBoundingClientRect().top <= line).pop() || sections[0];
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) s = sections[sections.length - 1];
    if (s.id !== current) { light(current = s.id); travel(s.id); }
  }
  addEventListener('scroll', look, { passive: true });
  addEventListener('resize', look);
  look();

  // The case-study pages link to the section names of the old site.
  const old = { '#projects': '#work', '#art-intro': '#about', '#after-hours': '#about' }[location.hash];
  if (old) location.replace(old);

  /* ---------- filters ---------- */
  const buttons = $$('.filters button'), cards = $$('.card');
  for (const b of buttons) {
    b.addEventListener('click', () => {
      for (const x of buttons) x.setAttribute('aria-pressed', x === b);
      redraw(sitter);
      const f = b.dataset.f;
      const swap = () => {
        for (const c of cards) c.hidden = f !== 'all' && !c.dataset.tags.split(' ').includes(f);
      };
      swap();
      if (!still.matches) cards.filter(c => !c.hidden).forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: i * 60, easing: 'ease-out', fill: 'backwards' }));
    });
  }

  /* ---------- copy the address ---------- */
  const copy = $('.copy'), said = $('.said');
  let back;
  copy.addEventListener('click', async () => {
    let ok = true;
    try { await navigator.clipboard.writeText(copy.dataset.copy); } catch (e) { ok = false; }
    if (ok) plugged = performance.now() + 2200;
    else getSelection().selectAllChildren($('.email .addr'));      // leave it selected, ready to copy by hand
    copy.firstElementChild.textContent = ok ? 'Copied!' : 'Selected';
    said.textContent = ok ? 'Email address copied' : 'Could not copy. The email address is selected.';
    clearTimeout(back);
    back = setTimeout(() => { copy.firstElementChild.textContent = 'Copy email'; said.textContent = ''; }, 2200);
  });

  /* ---------- notes without a mouse: the card nearest the middle of the screen opens ---------- */
  if (matchMedia('(hover: none)').matches) {
    const open = new IntersectionObserver(es => { for (const e of es) e.target.classList.toggle('open', e.isIntersecting); }, { rootMargin: '-38% 0px -38% 0px' });
    [...cards, ...$$('.way,.leaf')].forEach(c => open.observe(c));
  }
})();
