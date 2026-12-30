/* The PARQR page only: its figures. Goes after figures.js and project.js.
   They move while the .live around them is pointed at, or always when there is none. */
(function () {
  'use strict';
  const { CREAM, GOLD, RED, TAN, mix, span, add, shift, turn, person, closed, blend, draw } = window.Figures;
  const { sin, cos, PI, max, abs, min, floor } = Math;
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const PANEL = '#2b2521', BROWN = '#4a3820';

  /* ---------- parts; the ground is y = 105 ---------- */
  const filled = s => typeof s.fill === 'string';            // every array has a fill of its own, the function
  const keep = (list, f) => list.map(s => filled(s) ? closed(f(s), s.fill) : f(s));
  const who = (c, x, h, lean, left, right, f, g, head = CREAM) => person(c, x, h, lean, left, right, f, g).map((s, i) => i === 5 ? [head, ...s.slice(1)] : s);
  const move = (list, x, y) => keep(list, s => shift([s], x, y)[0]);
  const spin = (list, a, x, y) => keep(list, s => turn([s], a, x, y)[0]);
  const fade = (list, k) => keep(list, s => [s[0], s[1] * max(0, k), ...s.slice(2)]).map(s => k < 0.05 && filled(s) ? closed(s, 'none') : s);
  const line = (c, w, ...p) => [c, w, p];
  const curve = (c, w, ...p) => [c, w, p, true];
  const box = (c, w, x, y, a, b, fill = PANEL) => closed([c, w, [[x, y], [x + a, y], [x + a, y + b], [x, y + b], [x, y]]], fill);
  const ball = (c, w, x, y, r, fill) => closed([c, w, x, y, r], fill || 'none');
  const ground = (a, b) => [TAN, 2.6, [[a, 106], [mix(a, b, 0.5), 105], [b, 106]]];
  const tick = (c, w, x, y, s) => line(c, w, [x - s, y], [x - s * 0.3, y + s * 0.7], [x + s, y - s * 0.8]);
  const query = (c, x, y, k = 1) => [curve(c, 3, [x - 6 * k, y - 8 * k], [x - 4 * k, y - 14 * k], [x + 5 * k, y - 14 * k], [x + 6 * k, y - 6 * k], [x, y - 2 * k], [x, y + 4 * k]), ball(c, 3, x, y + 10 * k, 1)];
  const stride = (x, p, l = 9) => [[x - l * sin(p), 105 - 5 * max(0, cos(p))], [x + l * sin(p), 105 - 5 * max(0, -cos(p))]];
  const swing = p => [[[-7 - 3 * sin(p), 52], [-2 - 7 * sin(p), 66]], [[9 + 3 * sin(p), 52], [6 + 7 * sin(p), 65]]];
  const walk = (c, p) => who(c, 0, 1.5 * abs(cos(p)), 2, ...swing(p), ...stride(0, p));
  // sits on a chair, facing right
  const sit = (c, x, left, right, lean = 2) => [line(TAN, 3.4, [x - 12, 105], [x - 12, 76], [x + 11, 76], [x + 11, 105]), line(TAN, 3.4, [x - 12, 76], [x - 15, 44]), line(c, 4.6, [x, 71], [x + 25, 74], [x + 23, 104], [x + 30, 104]), line(c, 4.6, [x + lean, 34], [x, 71]), line(c, 4.6, [x + lean, 40], ...left), line(c, 4.6, [x + lean, 40], ...right), [CREAM, 4, x + lean * 1.4, 20, 11]];
  const desk = (a, b) => [line(TAN, 3.6, [a, 66], [b, 66]), line(TAN, 3.6, [a + 5, 66], [a + 5, 105]), line(TAN, 3.6, [b - 5, 66], [b - 5, 105])];
  // a laptop seen from the side of the one who types: its back edge at x
  const laptop = (x, c = GOLD) => [line(c, 3.6, [x - 20, 64], [x, 64], [x + 9, 40])];
  const screen = (x, y, w, h, fill = PANEL) => [line(CREAM, 3.2, [x + w / 2, y + h], [x + w / 2, y + h + 9]), box(CREAM, 3.4, x, y, w, h, fill)];
  const card = (x, y, c = GOLD, w = 30, h = 20) => [box(c, 3, x - w / 2, y - h / 2, w, h, BROWN), line(c, 2.2, [x - w * 0.3, y - h * 0.15], [x + w * 0.3, y - h * 0.15]), line(c, 2.2, [x - w * 0.3, y + h * 0.2], [x + w * 0.1, y + h * 0.2])];

  const FIGS = {
    // someone types a question, and the one that was asked before comes flying
    asker(t) {
      const q = (t * 0.32) % 1, k = span(q, 0.15, 0.5), b = 2 * sin(t * 2.4), x = mix(186, 104, k), y = mix(34, -14, k) - 40 * k * (1 - k), g = (...l) => line(GOLD, 3.4, ...l.map(p => add(p, 0, b)));
      return [...sit(RED, 36, [[46, 58], [62, 60 + 2 * sin(t * 12)]], [[50, 54], [66, 60 - 2 * sin(t * 12)]]), ...desk(56, 104), ...laptop(86), ...query(GOLD, 58, -6), ...[0, 1, 2, 3].flatMap(i => card(248 + (i % 2) * 5, 95 - i * 20, i === 3 && q > 0.1 ? GOLD : TAN, 36, 17)),
        closed(g([180, 6], [212, 6], [213, 30], [179, 30], [180, 6]), '#3a3029'), g([196, 6], [196, -4]), ball(GOLD, 3, 196, -8 + b, 3.4), ball(CREAM, 2.6, 188, 17 + b, 2.2), ball(CREAM, 2.6, 204, 17 + b, 2.2), closed(g([182, 38], [210, 38], [206, 76], [186, 76], [182, 38]), '#3a3029'), g([181, 44], [170, 52], [172 - 6 * k, 36]), g([211, 44], [224, 52], [231, 40]), line(GOLD, 3.4, [190, 76 + b], [189, 104], [183, 104]), line(GOLD, 3.4, [202, 76 + b], [203, 104], [209, 104]),
        ...fade(card(x, y, CREAM, 38, 23), min(1, q * 8, (1 - q) * 6)), ...fade([tick(GOLD, 4.4, x + 14, y - 14, 7)], q > 0.5 && q < 0.88 ? 1 : 0), ground(14, 276)];
    },
    pupil(t) { return [...sit(RED, 32, [[42, 58], [58, 60 + 2 * sin(t * 11)]], [[46, 54], [62, 60 - 2 * sin(t * 11)]]), closed([GOLD, 3, [[19, 9], [35, 2], [52, 9], [35, 16], [19, 9]]], BROWN), line(GOLD, 2.6, [48, 10], [50 + sin(t * 3), 24]), ...desk(52, 100), ...laptop(82)]; },
    tutor(t) { const p = 4 * sin(t * 4); return [box(CREAM, 3.4, 60, 4, 56, 44), line(GOLD, 2.8, [69, 16], [98, 16]), line(GOLD, 2.8, [69, 26], [106, 26]), line(GOLD, 2.8, [69, 36], [90, 36]), ...who(RED, 32, 0, 2, [[18, 52], [28, 62]], [[48, 46], [60, 32 + p]], [23, 41]), line(TAN, 3, [60, 32 + p], [74, 24 + p]), ball(GOLD, 2.4, 32, 19, 3.6), ball(GOLD, 2.4, 41, 19, 3.6)]; },
    // sets how the machine should behave
    tuner(t) { const a = 8 * sin(t * 1.6), b = 2 * sin(t * 2.4); return [...who(RED, 32, 0, 3, [[18, 52], [12, 66]], [[50, 50], [80, 47 + a * 0.6]], [23, 42]), box(GOLD, 3.4, 98, 2 + b, 34, 25, '#3a3029'), line(GOLD, 3.2, [115, 2 + b], [115, -7 + b]), ball(GOLD, 3, 115, -10 + b, 3), ball(CREAM, 2.8, 107, 14 + b, 2.2), ball(CREAM, 2.8, 123, 14 + b, 2.2), box(GOLD, 3.4, 92, 34, 46, 48, '#3a3029'), ...[0, 1, 2].flatMap(i => { const y = 45 + i * 13, x = i ? 115 + 11 * sin(t * 1.6 + i * 2.1) : 103 + a; return [line(TAN, 2.6, [100, y], [130, y]), ball(i ? CREAM : RED, 3, x, y, 3.4, i ? '#4a3820' : '#8a3a26')]; }), line(GOLD, 3.4, [106, 82], [105, 104], [99, 104]), line(GOLD, 3.4, [124, 82], [125, 104], [131, 104])]; },
    // it rains posts
    flood(t) { const b = 2 * sin(t * 3); return [...[0, 1, 2, 3, 4, 5, 6].flatMap(i => { const q = (t * 0.28 + i * 0.37) % 1, x = 16 + ((i * 47) % 168); return fade(spin(card(x, mix(-46, 84, q), i % 3 ? TAN : GOLD, 26, 17), 0.5 * sin(t * 2 + i), x, mix(-46, 84, q)), min(1, 6 * q, 5 * (1 - q))); }), ...[24, 58, 142, 176].flatMap((x, i) => card(x, 95, i % 2 ? GOLD : TAN, 32, 18)), ...who(RED, 100, 0, 0, [[82, 40], [90, 14 + b]], [[118, 40], [110, 14 - b]], [90, 110]), closed([CREAM, 3, [[62, 12 + b], [100, -14 + b], [138, 12 + b], [62, 12 + b]]], PANEL)]; },
    // the answer is there before the question is finished
    typer(t) { const q = (t * 0.4) % 1, n = floor(q * 5); return [...sit(RED, 34, [[44, 58], [60, 60 + 2 * sin(t * 12)]], [[48, 54], [64, 60 - 2 * sin(t * 12)]]), ...desk(54, 140), ...screen(74, -4, 60, 54), line(CREAM, 3, [82, 6], [82 + 40 * min(1, q * 2.2), 6]), ...[0, 1, 2].map(i => line(GOLD, n > i + 1 ? 4.4 : 0, [82, 18 + i * 10], [114 + (i % 2) * 8, 18 + i * 10]))]; },
    // back again: here is what you missed
    returner(t) { const q = (t * 0.28) % 1, x = mix(8, 58, min(1, q / 0.45)), go = q < 0.45, w = 5 * sin(t * 7); return [...(go ? move(walk(RED, t * 6), x, 0) : who(RED, 58, 0, 2, [[44, 34], [38 + w, 14]], [[74, 50], [86, 42]], [49, 67])), box(CREAM, 3.4, 98, 0, 62, 62), ...[0, 1, 2].flatMap(i => [box(!go && floor(t * 2) % 3 === i ? GOLD : TAN, 2.8, 105, 7 + i * 17, 12, 11, BROWN), line(TAN, 2.6, [123, 12 + i * 17], [150 - i * 6, 12 + i * 17])]), line(TAN, 3, [110, 62], [104, 105]), line(TAN, 3, [148, 62], [154, 105])]; },
    // this one has its answer already
    pointer(t) { const k = (t * 0.7) % 1, p = i => [mix(92, 150, i), 22 - 26 * sin(PI * i)]; return [...who(RED, 30, 0, 2, [[16, 52], [24, 66]], [[48, 46], [62, 34 + 2 * sin(t * 5)]], [21, 39]), ...card(88, 40, CREAM, 34, 26), ...query(CREAM, 88, 70, 0.8), ...card(154, 40, GOLD, 34, 26), tick(GOLD, 4.4, 154, 70, 9), ...[0, 1, 2, 3, 4].map(i => line(GOLD, 3, p((i + k * 0.5) / 5), p((i + k * 0.5 + 0.55) / 5)))]; },
    // many questions, one string, one answer
    bundler(t) { const w = 2 * sin(t * 4); return [...[[-0.2, 104, 44], [0.15, 126, 42], [-0.05, 114, 58], [0.1, 130, 62]].flatMap(([a, x, y], i) => spin(card(x, y, i % 2 ? CREAM : TAN, 34, 22), a, x, y)), curve(RED, 3.8, [84, 52 + w], [100, 58], [118, 53], [136, 58], [150, 50]), curve(RED, 3.4, [150, 50], [158, 40], [164, 52], [150, 50], [160, 62]), ...who(RED, 46, 0, -4 - w * 0.5, [[60, 56], [82, 54 + w]], [[64, 50], [84, 50 + w]], [33, 60])]; },
    // fewer of them
    cheer(t) { const h = 9 * max(0, sin(t * 5)), n = 3 * sin(t * 2); return [box(TAN, 3, 88, 20, 24, 85), box(GOLD, 3, 122, 46 + n, 24, 59 - n, '#8a6330'), line(RED, 3.8, [92, 6], [134, 30 + n]), line(RED, 3.8, [122, 30 + n], [134, 30 + n], [132, 18 + n]), ...who(RED, 42, h, 0, [[26, 30 - h], [20, 8 - h]], [[58, 30 - h], [64, 8 - h]], [[32, 105 - h], [51, 105 - h]])]; },
  };

  /* ---------- drawing them ---------- */
  const cast = $$('[data-fig]').filter(el => FIGS[el.dataset.fig]).map((el, i) => ({ el, fig: FIGS[el.dataset.fig], nodes: [], seen: false, live: el.closest('.live'), time: 1.3 + i * 0.37 }));
  // a stroke of no width would still be filled, and a fill stays until another comes
  const show = c => draw(c.el, c.nodes, c.fig(c.time).map(s => filled(s) ? s : closed(s, 'none')));
  cast.forEach(show);
  const eye = new IntersectionObserver(es => { for (const e of es) cast.find(c => c.el === e.target).seen = e.isIntersecting; }, { rootMargin: '60px' });
  cast.forEach(c => eye.observe(c.el));
  let last = 0;
  requestAnimationFrame(function tick(ms) {
    requestAnimationFrame(tick);
    if (still.matches || ms - last < 80) return;
    const dt = min(200, ms - last) / 1000;
    last = ms;
    for (const c of cast) if (c.seen && (!c.live || c.live.matches(':hover,:focus-within,.open'))) { c.time += dt; show(c); }
  });

  /* ---------- the tabs of the prototype, see scenes.css ---------- */
  $$('.scenes[role=tablist]').forEach(row => {
    const buttons = $$('[role=tab]', row), panels = buttons.map(b => document.getElementById(b.getAttribute('aria-controls')));
    const open = (i, focus) => {
      buttons.forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; panels[j].hidden = i !== j; });
      if (focus) buttons[i].focus();
    };
    buttons.forEach((b, i) => {
      b.addEventListener('click', () => open(i));
      b.addEventListener('keydown', e => {
        const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: buttons.length - 1 }[e.key];
        if (to !== undefined) { e.preventDefault(); open((to + buttons.length) % buttons.length, true); }
      });
    });
  });

  /* ---------- the prototypes: a click on the ring goes on to the next screen ---------- */
  const tap = matchMedia('(hover: none)').matches ? 'Tap' : 'Click';
  // el holds the screens; the words and the buttons around them may be elsewhere, see the zoom
  const play = (el, words, back, again, moved) => {
    const screens = $$('.held img', el), spots = $$('.spot', el), p = { at: 0 };
    p.go = (n, focus) => {
      p.at = n;
      [screens, spots].forEach(l => l.forEach((s, i) => s.classList.toggle('on', i === n)));
      screens.forEach((s, i) => s.setAttribute('aria-hidden', i !== n));
      el.classList.toggle('used', n > 0);
      words.textContent = (!spots[n] ? 'Last screen' : tap + (n ? ' the ring' : ' the ring to use the prototype')) + ' · ' + (n + 1) + ' of ' + screens.length;
      if (moved) moved(spots[n], screens[n]);
      if (focus) (spots[n] || again).focus({ preventScroll: true });
    };
    spots.forEach((s, i) => s.addEventListener('click', () => p.go(i + 1, true)));
    back.onclick = () => p.go(p.at - 1, true);
    again.onclick = () => p.go(0, true);
    return p;
  };
  const plays = new Map($$('.proto-live').map(fig => {
    const p = play(fig, fig.querySelector('figcaption span'), fig.querySelector('.back'), fig.querySelector('.again'));
    p.go(0);
    return [fig, p];
  }));

  /* ---------- zooming in: a copy of the screen and its labels fills the window ---------- */
  const zoomed = document.createElement('dialog');
  zoomed.className = 'zoomed';
  zoomed.innerHTML = '<div class="bar"><h2 id="zoomed"></h2><p></p><a class="tab" target="_blank" rel="noopener">Open in a new tab ↗</a><button class="back" type="button">Back</button><button class="again" type="button">Start over</button><button class="nearer" type="button"></button><button class="shut" type="button">Close</button></div><div class="room" tabindex="-1"><div></div></div>';
  zoomed.setAttribute('aria-labelledby', 'zoomed');
  document.body.append(zoomed);
  let after = null;   // the page's own prototype goes to the screen that was reached in here
  const part = c => zoomed.querySelector(c), room = part('.room');
  const near = on => {
    // what is in the middle stays there
    const x = (room.scrollLeft + room.clientWidth / 2) / room.scrollWidth, y = (room.scrollTop + room.clientHeight / 2) / room.scrollHeight;
    room.classList.toggle('near', on);
    part('.nearer').textContent = on ? 'Zoom out' : 'Zoom in';
    room.scrollTo(x * room.scrollWidth - room.clientWidth / 2, y * room.scrollHeight - room.clientHeight / 2);
  };
  // the ring may be out of sight
  const aim = (spot, screen) => {
    let s = (spot || screen).getBoundingClientRect();
    if (!spot) {   // the last screen has none, only a part that is new
      const [x, y] = screen.dataset.look.split(' ');
      s = new DOMRect(s.x + s.width * x / 100, s.y + s.height * y / 100, 0, 0);
    }
    const r = room.getBoundingClientRect();
    if (s.left > r.left + 20 && s.right < r.right - 20 && s.top > r.top + 20 && s.bottom < r.bottom - 20) return;
    room.scrollBy({ left: s.x + s.width / 2 - r.x - r.width / 2, top: s.y + s.height / 2 - r.y - r.height / 2, behavior: still.matches ? 'auto' : 'smooth' });
  };
  $$('.wired .zoom').forEach(a => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || !zoomed.showModal) return;   // a link itself still opens a new tab
    e.preventDefault();
    const fig = a.closest('.wired'), img = fig.querySelector('img'), copy = fig.cloneNode(true), own = plays.get(fig);
    copy.querySelector('figcaption').remove();
    $$('img', copy).forEach(i => { i.loading = 'eager'; });
    if (!own) {   // a picture is no link in here
      const pic = copy.querySelector('.zoom'), held = document.createElement('div');
      held.className = 'held'; held.append(...pic.childNodes); pic.replaceWith(held);
    }
    part('h2').textContent = fig.dataset.name;
    part('p').textContent = '';
    part('.tab').hidden = !!own;
    if (!own) part('.tab').href = a.href;
    zoomed.style.setProperty('--r', img.getAttribute('width') / img.getAttribute('height'));
    room.firstChild.replaceChildren(fig.previousElementSibling.cloneNode(true), copy);
    zoomed.showModal();
    near(innerWidth < 700);
    room.scrollTo(0, 0);
    if (own) {
      const p = play(copy, part('p'), part('.back'), part('.again'), aim);
      p.go(own.at);
      after = () => own.go(p.at);
    }
  }));
  part('.nearer').addEventListener('click', () => near(!room.classList.contains('near')));
  part('.shut').addEventListener('click', () => zoomed.close());
  zoomed.addEventListener('close', () => { room.firstChild.replaceChildren(); if (after) after(); after = null; });
})();
