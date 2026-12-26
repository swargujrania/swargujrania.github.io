/* Home page, 2026: view switching, the woven band, the work board and draggable notes. */
(function () {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const body = document.body;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(max-width: 1023px)');
  const VIEWS = ['home', 'about', 'work', 'contact'];
  // The case-study pages still link to the old section names.
  const OLD = { projects: 'work', 'art-intro': 'about' };

  /* ---------- woven band ---------- */
  const band = $('.band'), svg = $('.band svg');
  const NS = 'http://www.w3.org/2000/svg';
  const COLORS = ['#ffe8d2', '#ffafa3'];
  let W = 0, H = 0, shift = 0, target = 0, pull = 0, pullTo = 0, mx = 0, raf = 0;
  let strands = [];

  function buildBand() {
    W = band.clientWidth; H = band.clientHeight;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.textContent = '';
    strands = [];
    const add = (color, width) => {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', color);
      p.setAttribute('stroke-width', width);
      svg.append(p);
      return p;
    };
    const t = H * 0.15;
    const warp = add('#372017', t);
    const pairs = [];
    const base = add('#bb3252', t * 1.55); // clears the bars behind both strands
    // Each strand is drawn as an "under" half and an "over" half so the two braid.
    for (const layer of ['under', 'over']) {
      for (const s of [0, 1]) {
        const gap = layer === 'over' ? add('#bb3252', t * 1.55) : null;
        pairs.push({ s, layer, gap, line: add(COLORS[s], t) });
      }
    }
    strands = { warp, base, pairs };
    drawBand();
  }

  function drawBand() {
    const step = H * 1.02, amp = H * 0.2, mid = H / 2;
    const y = (x, s) => {
      const near = Math.exp(-(((x - mx) / (H * 0.9)) ** 2));
      return mid + (s ? -1 : 1) * (amp + pull * near * H * 0.16) * Math.sin(((x + shift) / step) * Math.PI);
    };
    const first = Math.floor(shift / step) - 1, last = Math.ceil((W + shift) / step) + 1;
    let warp = '';
    for (let k = first; k <= last; k++) {
      const x = (k + 0.5) * step - shift;
      warp += `M${x.toFixed(1)} ${-H * 0.1}V${H * 1.1}`;
    }
    strands.warp.setAttribute('d', warp);
    let base = '';
    for (const p of strands.pairs) {
      let line = '', gap = '';
      // One span runs from antinode to antinode, so the crossing sits in its middle.
      for (let k = first; k <= last; k++) {
        const over = (((k + p.s) % 2) + 2) % 2 === 0;
        if (over !== (p.layer === 'over')) continue;
        const x0 = (k - 0.5) * step - shift;
        for (let i = 0; i <= 14; i++) {
          // Lines overlap by a pixel so spans join cleanly; the gap is only needed near the crossing.
          const at = pad => {
            const x = x0 - pad + (i / 14) * (step + 2 * pad);
            return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y(x, p.s).toFixed(1)}`;
          };
          line += at(1);
          gap += at(-step * 0.2);
        }
      }
      base += line;
      if (p.gap) p.gap.setAttribute('d', gap);
      p.line.setAttribute('d', line);
    }
    strands.base.setAttribute('d', base);
  }

  function tick() {
    shift += (target - shift) * 0.09;
    pull += (pullTo - pull) * 0.12;
    drawBand();
    const busy = Math.abs(target - shift) > 0.3 || Math.abs(pullTo - pull) > 0.01;
    raf = busy ? requestAnimationFrame(tick) : 0;
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };

  band.addEventListener('pointermove', e => {
    if (still.matches) return;
    mx = e.clientX - band.getBoundingClientRect().left;
    pullTo = 1;
    wake();
  });
  band.addEventListener('pointerleave', () => { pullTo = 0; wake(); });
  const bandSize = new ResizeObserver(buildBand);
  bandSize.observe(band);

  /* ---------- views ---------- */
  function show(move) {
    let v = location.hash.slice(1);
    v = OLD[v] || v;
    if (!VIEWS.includes(v)) v = 'home';
    body.dataset.view = v;
    document.title = v === 'home' ? 'Swar Gujrania' : `${v[0].toUpperCase()}${v.slice(1)} | Swar Gujrania`;
    $('meta[name=theme-color]').content = v === 'home' ? '#372017' : '#1e1e1e';
    for (const a of $$('.tabs a')) {
      if (a.hash === '#' + v) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
    target = VIEWS.indexOf(v) * H * 1.6;
    if (still.matches || !move) { shift = target; drawBand(); } else wake();
    if (move) {
      scrollTo(0, 0);
      $('#view-' + v).focus({ preventScroll: true });
    }
    if (v === 'work') placeNotes();
  }
  addEventListener('hashchange', () => show(true));

  // On phones the tabs turn into a slim bar once the header has scrolled away.
  const onScroll = () => body.classList.toggle('scrolled', phone.matches && scrollY > 90);
  addEventListener('scroll', onScroll, { passive: true });

  /* ---------- work board ---------- */
  const board = $('.board'), photo = $('.photo'), tags = $('.tags');
  const cats = $$('.cats button');
  let card = null;

  function placeNotes() {
    if (card && phone.matches) {
      board.style.setProperty('--note-y', card.offsetTop + card.offsetHeight - 78 + 'px');
    }
  }
  function open(c) {
    if (c === card) return;
    if (card) card.classList.remove('on');
    card = c;
    c.classList.add('on');
    board.dataset.at = $$('.card', c.parentNode).indexOf(c);
    $('img', photo).src = c.dataset.photo;
    $('p', tags).innerText = c.dataset.tags.split(', ').join('\n');
    for (const n of [photo, tags]) {
      n.classList.remove('pop');
      void n.offsetWidth;
      n.classList.add('pop');
    }
    placeNotes();
  }
  let touch = false;
  for (const c of $$('.card:not(.slot)')) {
    c.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') open(c); });
    c.addEventListener('focus', () => { if (!touch) open(c); });
    c.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; });
    // On touch the first tap opens the card and the second follows the link.
    c.addEventListener('click', e => {
      if (touch && c !== card) { e.preventDefault(); open(c); }
      touch = false;
    });
  }
  function pick(b) {
    for (const x of cats) {
      const on = x === b;
      x.setAttribute('aria-selected', on);
      x.tabIndex = on ? 0 : -1;
      $('#' + x.getAttribute('aria-controls')).hidden = !on;
    }
    open($('.card', $('#' + b.getAttribute('aria-controls'))));
  }
  cats.forEach((b, i) => {
    b.addEventListener('click', () => pick(b));
    b.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      const n = cats[(i + d + cats.length) % cats.length];
      n.focus();
      pick(n);
    });
  });
  addEventListener('resize', placeNotes);

  /* ---------- draggable notes ---------- */
  for (const s of $$('.sticky')) {
    let x = 0, y = 0, from = null;
    s.addEventListener('pointerdown', e => {
      from = [e.clientX - x, e.clientY - y];
      s.setPointerCapture(e.pointerId);
    });
    s.addEventListener('pointermove', e => {
      if (!from) return;
      x = e.clientX - from[0]; y = e.clientY - from[1];
      s.style.setProperty('--x', x + 'px');
      s.style.setProperty('--y', y + 'px');
    });
    for (const t of ['pointerup', 'pointercancel']) s.addEventListener(t, () => { from = null; });
  }

  buildBand();
  pick(cats.find(b => b.getAttribute('aria-selected') === 'true'));
  show(false);
  document.fonts.ready.then(placeNotes);
})();
