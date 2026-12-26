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
    if (!first) doodle();
    if (!first && !still.matches) {
      // The weave gives a little tug as each sheet goes over.
      mx = W * 0.5; pullTo = 1; wake();
      setTimeout(() => { pullTo = 0; wake(); }, 220);
    }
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
  const cats = $$('.cats button');
  function pick(b) {
    for (const x of cats) {
      const on = x === b;
      x.setAttribute('aria-selected', on);
      x.tabIndex = on ? 0 : -1;
      $('#' + x.getAttribute('aria-controls')).hidden = !on;
    }
    measure();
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

  /* ---------- doodles ----------
     A handful are picked at random and put in the margins around the pad, in new
     places on every visit and after every page turn. Each one draws itself. */
  const DOODLES = [
    ['0 0 120 170', 'M34 0 C36 30 30 52 34 74 M62 0 C60 40 66 76 62 108 M90 0 C92 22 86 36 90 50', 'M34 74 C20 76 16 90 18 100 C20 112 48 112 50 100 C52 88 46 75 34 74 Z M18 99 H50 M34 100 V109', 'M62 108 C46 110 42 126 44 137 C47 151 78 151 80 137 C82 124 76 109 62 108 Z M44 136 H80 M62 137 V147', 'M90 50 C78 52 74 64 76 73 C78 84 103 84 105 73 C106 63 101 51 90 50 Z M76 72 H105 M90 73 V81'],
    ['0 0 160 120', 'M80 104 C56 80 58 40 80 10 C102 40 104 80 80 104 Z', 'M66 88 C44 78 36 48 42 26 C54 30 62 38 66 46 M94 88 C116 78 124 48 118 26 C106 30 98 38 94 46', 'M72 100 C42 102 18 82 10 54 C22 50 34 53 41 58 M88 100 C118 102 142 82 150 54 C138 50 126 53 119 58', 'M80 40 V74 M30 114 C58 106 102 106 130 114'],
    ['0 -10 150 130', 'M12 78 L26 54 L132 -6 L146 18 L40 80 Z M26 54 C32 60 36 70 40 80 M12 78 L20 76 L16 70 M31 62 L138 2', 'M8 98 C22 88 26 108 40 98 C52 90 56 108 70 100'],
    ['0 0 100 100', 'M50 8 L61 38 L93 39 L67 58 L77 90 L50 71 L23 90 L33 58 L7 39 L39 38 Z'],
    ['0 0 100 100', 'M50 50 C50 44 58 44 58 51 C58 60 44 62 42 50 C40 36 60 30 68 46 C76 64 54 78 38 68 C20 56 26 26 52 22 C76 20 90 44 84 66'],
    ['0 0 100 100', 'M50 84 C20 62 8 44 16 28 C24 14 44 16 50 34 C56 16 76 14 84 28 C92 44 80 62 50 84 Z'],
    ['0 0 100 100', 'M50 32 C62 32 68 42 68 50 C68 60 60 68 50 68 C40 68 32 60 32 50 C32 40 40 32 50 32 Z', 'M50 8 V20 M50 80 V92 M8 50 H20 M80 50 H92 M21 21 L29 29 M71 71 L79 79 M79 21 L71 29 M21 79 L29 71'],
    ['0 0 100 100', 'M10 70 C30 20 60 90 62 50 C63 30 44 34 50 52 C56 70 78 60 90 30', 'M74 28 L90 30 L86 46'],
    ['0 0 100 100', 'M6 50 C16 20 26 80 36 50 S56 20 66 50 S86 80 94 50'],
    ['0 0 100 100', 'M26 70 C10 70 8 50 24 48 C22 30 46 24 52 40 C62 28 82 36 78 52 C94 52 94 70 78 70 Z'],
    ['0 0 100 100', 'M8 52 L92 12 L62 88 L48 60 Z M48 60 L92 12', 'M30 74 C24 82 18 84 8 88'],
    ['0 0 100 100', 'M36 58 C22 44 28 16 50 16 C72 16 78 44 64 58 C62 62 62 66 62 70 H38 C38 66 38 62 36 58 Z', 'M40 78 H60 M44 86 H56', 'M50 4 V8 M16 22 L20 25 M84 22 L80 25'],
    ['0 0 100 100', 'M50 46 C38 24 62 24 50 46 C72 34 72 58 50 46 C62 68 38 68 50 46 C28 58 28 34 50 46 Z', 'M50 60 C52 74 48 86 50 96 M50 80 C58 74 64 76 66 82'],
    ['0 0 100 100', 'M50 10 C52 36 64 48 90 50 C64 52 52 64 50 90 C48 64 36 52 10 50 C36 48 48 36 50 10 Z', 'M82 12 V24 M76 18 H88'],
    ['0 0 100 100', 'M50 10 C74 10 90 28 90 50 C90 74 72 90 50 90 C26 90 10 72 10 50 C10 28 26 10 50 10 Z', 'M36 40 V46 M64 40 V46 M32 60 C40 72 60 72 68 60'],
  ];
  const INKS = ['#fff', '#fff', '#fff', '#ffe066', '#ff9fb2', '#a8dcf5', '#bfe8a6', '#ffc38a', '#f4502f'];
  const doodles = $('.doodles');
  const rnd = (a, b) => a + Math.random() * (b - a);
  const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  function scatter() {
    // spots in the margins: [left, top, height], as css lengths
    const up = () => `calc(var(--top)*${rnd(0.06, 0.2).toFixed(2)})`;
    const side = () => `calc(var(--side)*${rnd(0.14, 0.4).toFixed(2)})`;
    const spots = phone.matches
      ? [[`calc(100vw - var(--side) - ${rnd(78, 96).toFixed(0)}px)`, `calc(var(--top) - ${rnd(72, 80).toFixed(0)}px)`, '68px']]
      : [
        [`${rnd(21, 29).toFixed(1)}vw`, up(), 'calc(var(--top)*.7)'],
        [`${rnd(41, 51).toFixed(1)}vw`, up(), 'calc(var(--top)*.7)'],
        [`${rnd(62, 72).toFixed(1)}vw`, up(), 'calc(var(--top)*.7)'],
        [side(), `${rnd(17, 26).toFixed(1)}vh`, '10vh'],
        [side(), `${rnd(40, 50).toFixed(1)}vh`, '10vh'],
      ];
    const kinds = shuffle(DOODLES);
    // the old ones are rubbed out first
    const old = [...doodles.children];
    for (const o of old) {
      o.style.setProperty('--d', '.3s');
      o.classList.remove('drawn');
    }
    setTimeout(() => { for (const o of old) doodles.removeChild(o); }, 320);
    shuffle(spots).slice(0, phone.matches ? 1 : 4).forEach(([left, top, height], n) => {
      const [box, ...paths] = kinds[n];
      const el = document.createElementNS(NS, 'svg');
      el.setAttribute('viewBox', box);
      el.style.cssText = `left:${left};top:${top};height:${height};--r:${rnd(-14, 14).toFixed(0)}deg;--t:${rnd(4, 8).toFixed(1)}s;--c:${INKS[Math.floor(Math.random() * INKS.length)]}`;
      for (const d of paths) {
        const p = document.createElementNS(NS, 'path');
        p.setAttribute('d', d);
        p.setAttribute('pathLength', 1);
        el.append(p);
      }
      doodles.append(el);
      if (still.matches) el.classList.add('drawn');
      else setTimeout(() => el.classList.add('drawn'), 340 + n * 160);
    });
  }
  let redraw = 0;
  const doodle = () => { clearTimeout(redraw); redraw = setTimeout(scatter, 260); };
  phone.addEventListener('change', doodle);
  scatter();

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
  document.fonts.ready.then(measure);
})();
