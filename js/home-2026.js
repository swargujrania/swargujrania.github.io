/* Home page, 2026: the notepad and its page turns, the doodles, the work board and draggable notes. */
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

  const NS = 'http://www.w3.org/2000/svg';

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
    let dx = Math.min(W * 0.13, H * 0.24) * Math.sin(Math.PI * t) ** 0.8;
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
     Swar's own drawings, traced so that every stroke can draw itself. One is picked at
     random and put in the margin beside the pad, at a new angle after every page turn.
     To add a drawing, add an entry here: its size, its strokes by colour, and its heads
     (centre x, centre y, radius). */
  const DOODLES = [
    // stick figures sliding, moving, jumping
    { w: 891, h: 1120,
      lines: [
        ['#f9a033', ["M412 68L390 44L390 38L394 36","M425 65L446 39L452 36","M282 439L298 398L267 334L226 258L198 199L154 122L131 74L120 58L114 39","M664 150L678 184","M568 260L573 258L627 208L646 194","M567 260L566 224L564 221","M758 504L748 514L740 520L653 510L626 510L597 484L593 484L563 510L552 510L546 507L521 452L521 445L525 417L536 279L537 274L554 258","M96 308L92 310L93 315L108 334L104 369L107 373L242 464L250 464L278 457","M278 456L276 450L270 444","M506 506L402 498L301 494L279 457","M253 482L252 584L253 602","M650 692L658 521","M274 745L236 744L232 738L194 711L120 664L78 634L54 620L52 617L52 615","M377 618L393 619","M399 623L402 645L406 790L406 836L410 908L409 1076","M765 1078L760 1074L726 1027L648 932L587 848L558 812L458 681L420 624","M266 732L288 710L362 624","M252 729L255 661L254 634","M652 724L648 804L626 826","M274 745L281 768","M98 928L100 923L148 870L207 801L242 756","M394 828L320 832L296 832L292 830L290 824L285 798","M496 822L544 820L552 818","M179 918L186 922L206 937L205 969","M97 928L79 922","M147 945L157 970L184 980","M192 972L218 999L245 1016L258 1022L264 1020L272 1016"]],
        ['#c8401e', ["M134 52L153 70L171 82L176 108L173 120","M420 82L420 96L422 104","M150 83L150 88L167 116L172 120","M433 98L446 115L446 122L435 144L430 149","M412 107L391 125","M203 148L198 147L180 132L173 121","M391 126L400 140L414 152","M660 166L658 184L670 201","M209 188L204 184L194 166","M215 177L210 188","M574 181L544 190L527 212","M584 186L491 286L449 335L392 410L338 472L301 472L294 468","M592 194L594 214L582 227","M703 258L703 223L690 198L682 196","M662 496L682 196","M703 204L722 226L723 256","M114 260L92 274","M92 275L102 287L98 303","M110 298L118 300","M108 308L116 304L118 301","M114 328L125 334L126 364","M55 329L80 346L86 352L84 413L84 524L81 540","M758 478L782 516L814 526L818 526","M515 508L512 490L522 478","M763 510L751 537","M62 564L66 563L94 542L100 516","M774 524L766 542L770 569L767 578L738 606L680 674L584 786L582 792","M62 564L66 580L71 584","M402 574L374 608","M393 574L383 576L368 580L368 603","M70 585L60 612","M72 585L88 592L96 616L100 618L154 619L209 616L309 616L356 618L366 620","M391 606L396 596","M413 640L410 609L408 607L392 608L391 606","M299 794L282 780L255 779L252 776L250 758","M300 782L330 783L343 810L342 816","M496 1078L494 1076L492 993L487 889L480 837L486 822L486 810L468 786","M596 816L586 804L582 794","M466 808L467 800","M466 824L468 811L466 808","M466 808L462 810L454 826L427 826L423 828","M613 860L606 854L602 844L610 816","M492 832L516 853","M343 837L338 972L337 1076","M614 860L620 858L642 864L653 890","M614 861L646 904","M64 934L60 950L71 954L76 952L77 948L67 926","M76 966L66 984L64 990L71 1024","M78 966L82 966L80 991L93 1010","M92 971L171 1028","M201 999L188 1026L188 1030L204 1047L220 1054L251 1077"]],
      ],
      heads: [[420.1,125.8,11.1],[664.6,127.4,13.0],[221.9,161.1,12.5],[598.1,172.1,14.2],[120.5,269.7,11.2],[255.2,424.0,12.0],[542.2,449.6,12.1],[743.9,467.8,13.3],[59.8,538.2,10.7],[419.9,558.9,13.5],[453.3,781.2,11.6],[617.1,791.7,15.2],[314.1,810.4,10.6],[52.9,914.9,12.4],[179.7,953.2,11.6]] },
  ];
  const doodles = $('.doodles');
  const rnd = (a, b) => a + Math.random() * (b - a);
  function scatter() {
    const art = DOODLES[Math.floor(Math.random() * DOODLES.length)];
    // the old one is rubbed out first
    const old = [...doodles.children];
    for (const o of old) o.classList.remove('drawn');
    setTimeout(() => { for (const o of old) doodles.removeChild(o); }, 420);
    const el = document.createElementNS(NS, 'svg');
    el.setAttribute('viewBox', `0 0 ${art.w} ${art.h}`);
    el.style.cssText = phone.matches
      ? `right:calc(var(--side) + ${rnd(0, 8).toFixed(0)}px);top:calc(var(--top) - 96px);height:88px;--r:${rnd(-5, 5).toFixed(0)}deg`
      : `left:calc(var(--side)*${rnd(0.02, 0.05).toFixed(2)});top:${rnd(12.5, 17).toFixed(1)}vh;width:calc(var(--side)*.92);--r:${rnd(-4, 4).toFixed(0)}deg`;
    if (Math.random() < 0.5) el.style.scale = '-1 1';
    let n = 0;
    const count = art.lines.reduce((sum, l) => sum + l[1].length, 0);
    for (const [x, y, r] of art.heads) {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', r * 1.5);
      c.style.cssText = `--at:${(y / art.h * 1.5).toFixed(2)}s;--t:${rnd(1.6, 3).toFixed(1)}s;--up:${rnd(5, 12).toFixed(0)}px`;
      el.append(c);
    }
    for (const [color, ds] of art.lines) {
      for (const d of ds) {
        const p = document.createElementNS(NS, 'path');
        p.setAttribute('d', d);
        p.setAttribute('pathLength', 1);
        p.setAttribute('stroke', color);
        // strokes are stored top to bottom, so the drawing grows downwards
        p.style.transitionDelay = (n++ / count * 1.5).toFixed(2) + 's';
        el.append(p);
      }
    }
    doodles.append(el);
    if (still.matches) el.classList.add('drawn', 'calm');
    else setTimeout(() => el.classList.add('drawn'), 440);
  }
  // Hand-drawn lines "boil": the wobble is redrawn a few times a second.
  const noise = $('#boil feTurbulence');
  let seed = 0;
  setInterval(() => {
    if (still.matches || document.hidden || !doodles.firstChild) return;
    seed = (seed + 1) % 4;
    noise.setAttribute('seed', seed + 1);
  }, 170);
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
  pick(cats.find(b => b.getAttribute('aria-selected') === 'true'));
  measure();
  glide(pages[toView(location.hash)].start, 0);
  paint();
  const sizes = new ResizeObserver(measure);
  sizes.observe(stage);
  for (const p of pages) sizes.observe(p.inner);
  document.fonts.ready.then(measure);
})();
