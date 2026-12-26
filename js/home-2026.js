/* Home page, 2026: the notepad and its page turns, the woven band, the work board and draggable notes. */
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
  let W = 0, H = 0, pull = 0, pullTo = 0, mx = 0, raf = 0;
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
    // The loops and the punched holes line up with the bars of the weave.
    $('.frame').style.setProperty('--step', H * 1.02 + 'px');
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
      return mid + (s ? -1 : 1) * (amp + pull * near * H * 0.16) * Math.sin((x / step) * Math.PI);
    };
    const first = -1, last = Math.ceil(W / step) + 1;
    let warp = '';
    for (let k = first; k <= last; k++) {
      const x = (k + 0.5) * step;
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
        const x0 = (k - 0.5) * step;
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
    pull += (pullTo - pull) * 0.12;
    drawBand();
    raf = Math.abs(pullTo - pull) > 0.01 ? requestAnimationFrame(tick) : 0;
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

  /* ---------- the notepad ----------
     Scroll position drives everything. Each page owns a stretch of scroll: first a
     "read" part, if its content is taller than the sheet, then a "turn" part that
     swings it up over the binding and round the back. */
  const track = $('.track'), stage = $('.stage'), pad = $('.pad');
  const pages = VIEWS.map(v => {
    const el = $('#page-' + v);
    return { v, el, inner: $('.view', el), start: 0, read: 0 };
  });
  const LAST = pages.length - 1;
  let turn = 1, now = -1, tween = 0, dir = 1, lastY = scrollY, touching = false, idle = 0, began = scrollY;

  const toView = hash => {
    let v = hash.slice(1);
    v = OLD[v] || v;
    return Math.max(0, VIEWS.indexOf(v));
  };

  function measure() {
    const at = place();
    const room = pad.clientHeight;
    turn = stage.clientHeight * 0.85;
    let y = 0;
    for (const p of pages) {
      p.start = y;
      p.read = p.v === 'home' ? 0 : Math.max(0, p.inner.scrollHeight - room);
      y += p.read + turn;
    }
    y -= turn;
    // Mobile browsers grow the window when their toolbar hides, so leave room for that.
    const spare = phone.matches ? 120 : 0;
    track.style.height = Math.ceil(y + stage.clientHeight + spare) + 'px';
    if (now >= 0 && !tween && !touching && at.f === 0) {
      const y2 = Math.round(pages[at.i].start + Math.min(at.r, pages[at.i].read));
      if (Math.abs(y2 - scrollY) > 1) scrollTo({ top: y2, behavior: 'instant' });
    }
    paint();
  }

  // Which page we are on, how far it has been read, and how far it has turned.
  function place() {
    const y = Math.max(0, scrollY);
    let i = LAST;
    while (i > 0 && y < pages[i].start - 0.5) i--;
    const r = y - pages[i].start;
    const f = i === LAST ? 0 : Math.min(1, Math.max(0, (r - pages[i].read) / turn));
    return { i, r, f };
  }

  /* The turning sheet folds over like paper. Its bottom right corner is carried up and
     over the top edge; the crease is the line halfway between where that corner was
     and where it is now. Below the crease the next page shows, and the folded part
     lies on top of the sheet with its blank back facing up. Once the whole sheet has
     gone over the binding it drops away behind the pad. */
  const FOLD = 0.86;   // share of a turn spent folding; the rest is the drop behind
  const frame = $('.frame');
  let fold = null;
  function unfold() {
    if (!fold) return;
    fold.curl.remove();
    fold.cast.remove();
    fold.page.el.style.clipPath = '';
    fold.page.el.classList.remove('lifted');
    fold = null;
  }
  function crease(p) {
    unfold();
    const div = (cls, ...kids) => {
      const d = document.createElement('div');
      d.className = cls;
      d.append(...kids);
      return d;
    };
    const roll = div('roll', div('')), shadow = div('roll', div(''));
    const flap = div('flap', roll);
    // shadows thrown by the folded part's two loose edges, drawn as strips beside them
    const lips = [div('lip', div('')), div('lip', div(''))];
    lips[0].firstChild.style.width = pad.offsetWidth + 'px';
    lips[1].firstChild.style.cssText = `width:${pad.offsetHeight}px;left:${-pad.offsetHeight}px`;
    const curl = div('curl', ...lips, flap), cast = div('cast', shadow);
    curl.setAttribute('aria-hidden', 'true');
    cast.setAttribute('aria-hidden', 'true');
    curl.style.top = pad.offsetTop + 'px';
    curl.style.height = pad.offsetHeight + 'px';
    frame.append(curl);
    pad.append(cast);
    fold = { page: p, curl, cast, flap, roll, shadow, lips, W: pad.offsetWidth, H: pad.offsetHeight };
  }
  function bend(f) {
    const { page, flap, roll, shadow, lips, W, H } = fold;
    const t = Math.min(1, f / FOLD);
    if (t >= 1) {
      // Fully over: the sheet stands above the binding, back towards you, and tips away.
      const a = ((f - FOLD) / (1 - FOLD)) * (Math.PI / 2);
      page.el.classList.add('lifted');
      flap.style.transformOrigin = '50% 0';
      flap.style.transform = `perspective(${(H * 2.4).toFixed(0)}px) rotateX(${a.toFixed(4)}rad) scaleY(-1)`;
      flap.style.clipPath = 'none';
      flap.style.setProperty('--dark', (0.45 * Math.sin(a)).toFixed(3));
      roll.style.opacity = shadow.style.opacity = lips[0].style.opacity = lips[1].style.opacity = 0;
      return;
    }
    page.el.classList.remove('lifted');
    flap.style.transformOrigin = '0 0';
    // Where the corner is now. It swings in towards the middle on the way up, which
    // tilts the crease, and it can never be further from the bound edge than the paper allows.
    const cy = H - 2 * H * t;
    let dx = Math.min(W * 0.2, H * 0.34) * Math.sin(Math.PI * t) ** 0.8;
    dx = Math.min(dx, Math.sqrt(Math.max(0, H * H - cy * cy)) * 0.6);
    const cx = W - dx;
    // crease: through the midpoint of the corner's two positions, square to the line between them
    const mx = (W + cx) / 2, my = (H + cy) / 2;
    const len = Math.hypot(W - cx, H - cy) || 1;
    const nx = (W - cx) / len, ny = (H - cy) / len;     // points to the side that has been lifted
    const k = mx * nx + my * ny;
    const far = 4 * Math.max(W, H);
    const px = (v) => v.toFixed(1) + 'px';
    const half = (side) => {
      const a = [mx - ny * far, my + nx * far], b = [mx + ny * far, my - nx * far];
      const c = [b[0] + side * nx * far, b[1] + side * ny * far], d = [a[0] + side * nx * far, a[1] + side * ny * far];
      return `polygon(${[a, b, c, d].map((q) => px(q[0]) + ' ' + px(q[1])).join(',')})`;
    };
    page.el.style.clipPath = half(-1);
    flap.style.clipPath = half(1);
    flap.style.transform = `matrix(${1 - 2 * nx * nx},${-2 * nx * ny},${-2 * nx * ny},${1 - 2 * ny * ny},${2 * k * nx},${2 * k * ny})`;
    flap.style.setProperty('--dark', 0);
    // the rounded part of the fold, and the shadow it throws on the page below
    const turn = `translate(${px(mx)},${px(my)}) rotate(${Math.atan2(-nx, ny).toFixed(4)}rad)`;
    const size = Math.min(1, t / 0.12) * Math.min(1, (1 - t) / 0.1 + 0.35);
    roll.style.transform = shadow.style.transform = turn;
    roll.style.opacity = 1;
    roll.style.setProperty('--r', px(26 + 64 * size * Math.sin(Math.PI * t)));
    shadow.style.opacity = size;
    // the sheet's bottom edge now runs from the moved corner along this direction
    const edge = Math.atan2(2 * nx * ny, 2 * nx * nx - 1);
    lips.forEach((lip, q) => {
      lip.style.transform = `translate(${px(cx)},${px(cy)}) rotate(${(edge + (q * Math.PI) / 2).toFixed(4)}rad)`;
      lip.style.opacity = size;
    });
    shadow.style.setProperty('--r', px(40 + 90 * Math.sin(Math.PI * t)));
  }

  function paint() {
    const { i, r, f } = place();
    const flat = still.matches;
    const turning = f > 0 && !flat;
    if (!turning || (fold && fold.page !== pages[i])) unfold();
    pages.forEach((p, k) => {
      const c = p.el.classList;
      const top = k === i, next = k === i + 1 && f > 0;
      const gone = top && flat && f > 0.5;
      c.toggle('near', (top && !gone) || next);
      c.toggle('more', p.read > 0 && (next || (top && r < p.read - 24)));
      p.el.style.zIndex = 10 - k;
      p.inner.style.transform = p.read ? `translateY(${-Math.min(p.read, top ? Math.max(0, r) : k < i ? p.read : 0)}px)` : '';
    });
    if (turning) {
      if (!fold) crease(pages[i]);
      bend(f);
    }
    const seen = f > 0.45 ? i + 1 : i;
    if (seen !== now) turned(seen);
  }

  function turned(k) {
    const first = now < 0;
    now = k;
    const v = VIEWS[k];
    body.dataset.view = v;
    document.title = v === 'home' ? 'Swar Gujrania' : `${v[0].toUpperCase()}${v.slice(1)} | Swar Gujrania`;
    $('meta[name=theme-color]').content = v === 'home' ? '#372017' : '#1e1e1e';
    for (const a of $$('.tabs a')) {
      if (a.hash === '#' + v) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
    pages.forEach((p, n) => { p.el.inert = n !== k; });
    if (!first && !still.matches) {
      // The weave gives a little tug as each sheet goes over.
      mx = W * 0.5; pullTo = 1; wake();
      setTimeout(() => { pullTo = 0; wake(); }, 220);
    }
    if (v === 'work') placeNotes();
  }

  const stop = () => { cancelAnimationFrame(tween); tween = 0; };
  function glide(to, ms, done) {
    stop();
    to = Math.round(to);
    const from = scrollY, t0 = performance.now();
    if (still.matches || !ms || Math.abs(to - from) < 2) {
      scrollTo({ top: to, behavior: 'instant' });
      paint();
      if (done) done();
      return;
    }
    const step = t => {
      const p = Math.min(1, Math.max(0, (t - t0) / ms));
      const e = p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2;
      scrollTo({ top: from + (to - from) * e, behavior: 'instant' });
      if (p < 1) tween = requestAnimationFrame(step);
      else { tween = 0; if (done) done(); }
    };
    tween = requestAnimationFrame(step);
  }

  // Never leave a sheet standing in the air: finish the turn, or let it fall back.
  function settle() {
    if (tween || touching) return;
    const { i, f } = place();
    if (f > 0 && f < 1) {
      const p = pages[i];
      // A swipe that started partway down a long page stops at its end first.
      const reading = dir > 0 && f < 0.6 && began >= p.start - 1 && began < p.start + p.read - 24;
      const on = !reading && (dir > 0 ? f > 0.1 : f > 0.9);
      glide(on ? pages[i + 1].start : p.start + p.read, 260 + 620 * (on ? 1 - f : f), remember);
    } else remember();
  }
  // Some embedded previews do not allow the address to change; the page works without it.
  function mark(how, hash) {
    try { history[how](null, '', hash || location.pathname + location.search); } catch (e) { /* stays as it is */ }
  }
  function remember() {
    const hash = now ? '#' + VIEWS[now] : '';
    if (location.hash !== hash) mark('replaceState', hash);
  }
  function go(k, focus) {
    const n = Math.abs(k - place().i);
    if (n || place().f) mark('pushState', k ? '#' + VIEWS[k] : '');
    glide(pages[k].start, 1050 + 420 * Math.max(0, n - 1), () => {
      if (focus) pages[k].el.focus({ preventScroll: true });
    });
  }

  addEventListener('scroll', () => {
    const y = scrollY;
    if (y !== lastY) dir = y > lastY ? 1 : -1;
    lastY = y;
    paint();
    clearTimeout(idle);
    idle = setTimeout(settle, 130);
  }, { passive: true });
  let lastWheel = 0;
  addEventListener('wheel', e => {
    if (e.timeStamp - lastWheel > 200) began = scrollY;
    lastWheel = e.timeStamp;
    stop();
  }, { passive: true });
  addEventListener('touchstart', () => { touching = true; began = scrollY; stop(); }, { passive: true });
  for (const t of ['touchend', 'touchcancel']) {
    addEventListener(t, e => {
      touching = e.touches.length > 0;
      clearTimeout(idle);
      idle = setTimeout(settle, 130);
    }, { passive: true });
  }
  // Arrow and page keys turn a whole sheet when there is nothing left to read on it.
  addEventListener('keydown', e => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.closest('[role=tab]') && e.key.startsWith('Arrow')) return;
    if (e.key === ' ' && e.target.closest('a,button')) return;
    const fwd = ['ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !e.shiftKey);
    const back = ['ArrowUp', 'PageUp'].includes(e.key) || (e.key === ' ' && e.shiftKey);
    if (!fwd && !back) return;
    if (tween) { e.preventDefault(); return; }
    const { i, r } = place();
    if (fwd && i < LAST && r >= pages[i].read - 1) { e.preventDefault(); go(i + 1); }
    else if (back && i > 0 && r <= 1) { e.preventDefault(); glide(pages[i - 1].start + pages[i - 1].read, 1050); }
  });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    go(toView(a.hash), true);
  });
  addEventListener('popstate', () => glide(pages[toView(location.hash)].start, 1050));
  // Keyboard focus can land on something further down a long page: bring it into view.
  document.addEventListener('focusin', e => {
    const p = pages[now];
    if (!p || !p.read || tween || !p.inner.contains(e.target) || !e.target.matches(':focus-visible')) return;
    const y = e.target.getBoundingClientRect(), box = pad.getBoundingClientRect();
    if (y.top >= box.top + 30 && y.bottom <= box.bottom) return;
    const at = y.top - p.inner.getBoundingClientRect().top - box.height / 3;
    glide(p.start + Math.min(p.read, Math.max(0, at)), 300);
  });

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
    const put = () => {
      s.style.setProperty('--x', x + 'px');
      s.style.setProperty('--y', y + 'px');
    };
    s.addEventListener('pointerdown', e => {
      from = [e.clientX, e.clientY, x, y];
      s.setPointerCapture(e.pointerId);
    });
    s.addEventListener('pointermove', e => {
      if (!from) return;
      x = from[2] + e.clientX - from[0];
      y = from[3] + e.clientY - from[1];
      put();
    });
    s.addEventListener('pointerup', () => { from = null; });
    // The browser took the gesture over as a scroll, so the note goes back where it was.
    s.addEventListener('pointercancel', () => {
      if (from) { [, , x, y] = from; put(); }
      from = null;
    });
  }

  try { history.scrollRestoration = 'manual'; } catch (e) { /* not allowed in some embeds */ }
  buildBand();
  pick(cats.find(b => b.getAttribute('aria-selected') === 'true'));
  measure();
  glide(pages[toView(location.hash)].start, 0);
  paint();
  const sizes = new ResizeObserver(measure);
  sizes.observe(stage);
  for (const p of pages) sizes.observe(p.inner);
  document.fonts.ready.then(() => { placeNotes(); measure(); });
})();
