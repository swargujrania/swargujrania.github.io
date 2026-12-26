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
  // Which drawings are in play. The rest stay saved here: add a name to bring it back.
  const SHOWING = ['dancers'];
  const DOODLES = [
    // dancers: filled shapes, kept as separate characters (their box, then their pieces:
    // colour, outline, centre x, centre y, and 1 for the head)
    { name: 'dancers', w: 1046, h: 960,
      who: [{"box":[56,0,195,444],"parts":[["#fda033","M180 196Q178 197 177 197Q176 196 176 195Q175 194 175 183Q175 172 174 162Q173 152 179 150Q184 147 191 143Q197 139 201 135Q205 132 206 129Q207 126 207 124Q207 122 205 120Q202 118 200 118Q198 117 189 116Q181 115 179 113Q177 112 175 109Q173 107 172 103Q171 100 171 95Q171 90 172 86Q173 82 176 76Q178 71 179 70Q180 69 180 69Q181 69 180 73Q180 76 180 82Q180 86 180 89Q181 91 182 93Q183 96 186 97Q188 99 190 99Q192 99 194 98Q196 98 209 91Q221 84 226 82Q230 81 234 80Q238 80 240 81Q242 82 245 85Q248 88 249 90Q250 92 250 96Q251 98 250 106Q249 114 246 122Q242 131 238 138Q233 146 227 152Q222 159 210 170Q198 182 191 188Q183 194 180 196Z",209,129,0],["#fda033","M126 306Q122 307 118 307Q114 307 110 306Q107 305 103 302Q98 300 95 297Q92 294 89 290Q87 286 85 282Q83 277 80 266Q78 254 78 244Q78 235 80 228Q81 222 83 216Q86 210 88 206Q90 203 93 200Q96 197 101 195Q105 193 108 193Q111 194 109 196Q107 198 105 203Q103 208 102 212Q101 216 102 221Q102 226 104 229Q105 232 107 235Q110 238 112 239Q115 241 118 241Q121 241 126 239Q130 236 133 233Q136 230 138 227Q140 224 144 215Q148 206 150 197Q151 188 152 177Q153 166 153 155Q153 144 152 136Q152 128 149 113Q146 98 142 85Q138 73 133 59Q127 46 122 34Q116 22 110 11Q104 -0 106 0Q109 0 112 6Q116 12 127 37Q138 62 145 79Q151 96 154 106Q158 118 160 128Q163 140 165 152Q167 164 168 176Q169 188 170 200Q170 212 169 221Q169 230 167 240Q166 248 163 257Q161 265 157 273Q153 280 149 287Q144 293 140 297Q136 301 132 303Q130 305 126 306Z",128,229,0],["#fda033","M66 440Q58 443 57 443Q56 443 70 435Q84 427 90 423Q95 420 104 413Q112 406 121 397Q131 387 141 373Q151 359 156 349Q161 340 164 332Q166 324 168 319Q169 314 170 306Q171 298 171 292Q171 286 170 282Q169 276 168 275Q167 274 166 273Q165 272 168 265Q171 258 173 251Q174 244 174 240Q175 236 176 235Q178 234 180 234Q182 235 184 238Q187 242 190 247Q192 252 193 260Q195 268 195 279Q195 290 194 297Q193 304 192 310Q190 317 186 326Q183 334 177 345Q172 356 165 365Q158 375 153 382Q147 388 142 393Q136 399 130 404Q124 409 118 414Q110 419 103 423Q96 427 85 432Q74 438 66 440Z",162,329,0],["#fda033","M83 362Q78 364 75 363Q72 363 70 362Q68 360 66 357Q64 354 63 349Q62 343 63 337Q63 332 66 326Q68 322 73 317Q78 313 82 311Q86 309 90 310Q94 310 98 311Q100 313 103 316Q105 318 106 322Q107 326 107 332Q106 338 105 342Q104 345 100 350Q96 354 92 357Q88 360 83 362Z",84,336,1]]},{"box":[209,246,373,699],"parts":[["#c8391b","M394 367Q388 369 387 369Q387 368 386 368Q386 368 386 369Q386 369 384 369Q381 368 378 366Q374 365 372 362Q369 360 368 356Q367 354 367 347Q367 341 368 336Q369 332 371 328Q373 324 376 319Q379 314 383 310Q388 306 393 302Q399 298 403 297Q407 296 410 296Q412 296 418 298Q424 299 426 301Q428 304 430 307Q431 310 430 318Q430 325 427 332Q424 340 421 344Q418 349 413 354Q408 358 404 361Q400 364 394 367Z",399,332,1],["#c8391b","M269 425Q263 435 262 435Q262 435 261 434Q260 432 259 427Q258 421 258 407Q257 394 258 382Q259 371 262 355Q266 338 268 333Q269 327 273 317Q278 307 275 319Q273 330 272 344Q270 356 270 374Q270 392 271 399Q271 406 272 409Q272 413 274 413Q276 414 276 414Q276 415 269 425Z",266,384,0],["#c8391b","M244 944Q244 945 242 945Q241 944 234 921Q228 898 225 883Q222 868 219 848Q216 827 214 804Q211 780 210 754Q209 728 209 698Q209 668 210 644Q212 620 216 596Q220 572 224 555Q228 537 233 522Q237 506 241 495Q245 484 248 477Q251 470 256 462Q260 454 272 435Q283 416 289 409Q294 402 301 396Q308 389 316 383Q325 376 329 374Q334 372 341 369Q348 367 354 366Q360 366 362 367Q364 367 370 369Q376 371 380 373Q385 375 390 378Q395 381 398 384Q400 386 402 389Q404 392 407 397Q409 403 410 413Q412 422 411 428Q411 434 408 443Q406 452 402 461Q398 470 391 480Q385 489 379 495Q372 501 365 506Q357 510 351 512Q346 513 341 513Q336 513 332 512Q328 511 323 509Q318 506 316 504Q315 501 315 500Q315 500 319 502Q324 504 327 504Q330 504 332 503Q335 502 338 499Q341 496 342 493Q344 490 344 485Q344 481 342 476Q341 472 339 469Q336 466 334 464Q332 463 329 462Q326 461 322 461Q319 461 314 463Q309 465 305 468Q300 471 295 477Q289 482 283 489Q277 496 272 505Q266 513 262 521Q257 529 254 536Q251 543 246 555Q242 567 238 578Q235 589 232 602Q229 616 228 626Q226 636 226 640Q226 644 225 657Q223 670 222 693Q220 717 219 742Q218 768 218 789Q218 811 219 826Q220 840 222 851Q224 862 229 884Q234 906 239 925Q244 943 244 944Z",310,489,0],["#c8391b","M294 584Q284 585 272 584Q259 583 253 582Q248 580 247 580Q246 580 246 578Q246 578 249 570Q251 563 259 546Q267 528 272 520Q276 512 282 504Q287 496 288 495Q290 494 291 498Q293 502 295 504Q297 507 305 514Q312 521 320 526Q328 530 336 532Q344 534 355 534Q366 533 375 531Q384 528 394 523Q404 518 416 510Q426 501 439 489Q451 477 458 469Q464 462 476 445Q487 428 503 403Q519 378 527 364Q536 349 548 324Q561 299 567 285Q573 272 577 259Q582 246 574 271Q567 296 562 308Q558 320 552 333Q546 346 526 387Q505 428 494 445Q484 462 471 478Q459 494 448 504Q438 515 429 523Q420 530 410 537Q400 544 388 552Q376 559 364 564Q351 570 338 574Q326 578 315 580Q304 583 294 584Z",373,511,0]]},{"box":[642,78,364,882],"parts":[["#c8391b","M876 280Q872 281 871 281Q870 281 862 273Q853 264 853 263Q853 262 857 254Q860 247 862 240Q863 233 863 222Q862 211 860 202Q859 192 857 186Q855 180 852 174Q849 168 842 157Q835 147 824 136Q812 126 804 120Q796 114 785 107Q773 101 762 97Q752 93 743 90Q734 88 724 87Q714 85 704 84Q693 84 678 84Q664 84 653 86Q642 87 646 86Q650 84 658 82Q666 81 680 79Q695 78 714 78Q734 77 750 79Q766 81 782 85Q798 89 806 92Q814 95 826 102Q838 109 847 115Q855 122 864 131Q873 140 876 145Q880 149 885 158Q890 166 896 180Q902 194 904 202Q907 210 908 214Q908 218 908 225Q908 232 908 235Q907 238 906 243Q905 249 902 254Q900 260 897 264Q893 268 889 272Q886 276 883 278Q881 279 876 280Z",845,170,0],["#c8391b","M767 254Q763 255 757 254Q751 253 746 250Q740 247 736 243Q731 240 727 236Q723 232 720 228Q717 224 713 216Q709 208 708 200Q706 193 706 189Q707 186 708 183Q709 181 711 179Q714 177 716 176Q720 175 721 175Q723 175 729 176Q734 176 740 178Q744 179 750 182Q754 185 758 187Q761 190 768 197Q774 204 776 208Q779 212 780 217Q781 221 782 228Q782 236 781 238Q781 242 780 244Q778 247 777 249Q775 251 773 252Q771 253 767 254Z",745,214,1],["#c8391b","M785 947Q779 960 777 960Q775 960 785 939Q795 919 800 907Q805 894 810 879Q815 864 820 850Q824 836 834 797Q843 759 852 714Q860 668 864 640Q869 611 870 594Q872 578 874 544Q877 510 877 496Q877 484 876 470Q874 456 872 441Q870 426 868 418Q866 408 863 399Q860 390 857 382Q854 376 851 370Q847 364 843 360Q838 355 830 350Q822 344 818 343Q814 342 812 342Q809 341 806 342Q804 342 801 343Q798 344 797 346Q795 348 794 352Q792 358 792 366Q791 374 792 377Q793 380 796 387Q799 394 801 398Q804 402 808 406Q813 411 818 415Q824 419 832 423Q840 427 844 428Q849 429 844 432Q838 435 832 436Q826 438 822 439Q818 439 811 439Q804 439 800 439Q797 438 790 436Q782 434 775 431Q768 427 763 424Q758 421 751 412Q743 404 738 394Q732 384 730 380Q729 374 727 365Q725 355 726 345Q726 336 728 327Q730 319 731 314Q733 310 738 300Q742 290 747 284Q752 278 757 272Q762 267 766 264Q771 261 776 258Q782 255 786 254Q790 252 798 252Q806 251 811 252Q816 252 824 255Q830 257 834 259Q838 261 843 266Q848 270 854 276Q860 282 863 286Q866 290 870 296Q874 302 878 312Q882 320 886 332Q890 342 892 354Q895 364 898 381Q901 397 903 418Q905 438 904 465Q904 491 902 518Q900 545 897 572Q894 600 888 632Q882 664 874 700Q865 735 856 766Q847 797 840 816Q833 836 819 869Q806 902 798 918Q790 934 785 947Z",828,429,0],["#c8391b","M968 658Q969 659 960 656Q950 654 945 651Q940 648 936 643Q932 638 930 632Q927 626 926 620Q925 614 925 606Q925 596 929 581Q933 565 940 544Q946 524 948 511Q950 499 950 489Q950 480 949 475Q948 471 946 467Q945 462 941 458Q936 454 934 452Q930 451 926 451Q922 451 921 451Q920 452 917 454Q914 456 914 428Q914 401 918 395Q923 388 929 384Q934 379 941 376Q948 372 954 370Q961 369 965 369Q970 369 974 370Q978 371 982 374Q986 376 989 378Q991 380 994 384Q997 388 999 394Q1001 398 1003 404Q1005 410 1006 415Q1006 420 1005 432Q1004 444 1000 458Q997 472 990 489Q983 506 966 541Q949 576 946 582Q944 589 943 596Q941 604 941 608Q940 613 940 618Q941 624 943 631Q946 638 948 641Q949 644 952 647Q956 650 962 654Q968 657 968 658Z",959,466,0]]},{"box":[18,536,181,424],"parts":[["#fda033","M50 622Q48 624 43 623Q39 623 36 621Q32 620 28 615Q23 611 21 607Q19 603 18 598Q17 594 18 591Q19 588 21 586Q23 584 24 583Q26 583 28 583Q30 583 34 584Q38 586 40 587Q41 588 47 594Q53 600 55 604Q57 608 57 612Q57 614 57 616Q56 618 55 619Q54 621 50 622Z",37,604,1],["#fda033","M127 649Q125 657 120 650Q116 644 112 640Q109 636 111 633Q113 629 114 625Q116 621 118 608Q119 596 119 582Q119 569 118 561Q117 552 115 544Q113 536 117 544Q120 551 123 558Q125 564 128 578Q130 590 130 610Q130 630 130 636Q129 642 127 649Z",123,608,0],["#fda033","M75 950Q67 960 65 960Q63 960 63 959Q63 959 70 950Q77 940 84 930Q91 918 96 908Q102 898 106 888Q110 878 116 860Q122 843 124 832Q127 822 128 811Q130 800 130 788Q129 776 128 766Q126 756 124 749Q122 742 117 736Q112 729 108 726Q104 723 102 722Q100 722 96 722Q93 722 91 723Q89 724 87 727Q85 730 85 732Q85 734 86 736Q87 738 88 739Q90 740 92 741Q94 742 98 742Q102 742 105 741Q108 740 108 743Q107 746 106 749Q104 752 102 754Q100 757 96 758Q93 760 90 761Q86 762 81 762Q76 761 72 760Q68 759 65 757Q62 756 58 751Q53 747 47 739Q42 732 39 724Q36 717 34 710Q32 703 32 692Q31 682 31 676Q32 670 34 663Q36 656 40 649Q44 642 48 638Q53 633 58 630Q63 627 68 626Q72 625 75 625Q78 625 83 626Q88 627 94 631Q100 634 104 638Q107 641 111 646Q115 652 120 660Q124 668 128 679Q132 690 134 700Q137 710 138 723Q140 736 140 748Q141 761 140 774Q139 788 137 798Q136 808 131 826Q127 844 124 854Q120 864 115 876Q110 888 104 900Q99 912 90 926Q82 940 75 950Z",86,708,0],["#fda033","M194 952Q198 957 195 956Q192 954 188 951Q185 948 184 945Q182 943 173 923Q164 904 159 896Q154 888 149 882Q144 877 141 874Q137 871 131 867Q124 864 128 856Q131 848 135 831Q138 815 142 816Q146 816 149 818Q152 820 157 825Q161 830 163 835Q166 840 169 850Q172 860 174 870Q176 880 178 898Q180 916 182 924Q184 933 186 940Q189 946 194 952Z",157,868,0]]},{"box":[308,630,170,330],"parts":[["#c8391b","M388 682Q386 682 383 682Q379 682 376 681Q372 679 369 676Q366 672 364 666Q362 660 362 654Q362 649 363 645Q365 640 368 637Q371 633 372 632Q374 631 376 630Q378 630 381 631Q384 632 387 634Q389 637 391 641Q393 644 394 648Q395 652 396 658Q396 663 395 667Q395 671 394 674Q392 678 391 679Q390 681 388 682Z",379,657,1],["#c8391b","M433 718Q430 724 428 718Q426 712 424 707Q422 703 424 701Q426 700 430 695Q433 691 436 685Q439 680 442 671Q445 663 446 656Q447 650 447 659Q446 668 444 684Q441 699 439 706Q436 712 433 718Z",436,696,0],["#c8391b","M386 805Q386 805 383 804Q381 804 379 801Q377 798 377 796Q377 793 378 792Q380 791 381 790Q383 790 384 791Q386 791 388 794Q390 796 390 799Q390 802 389 803Q388 805 386 805Z",384,798,0],["#c8391b","M371 957Q368 960 352 960Q336 960 340 958Q344 957 350 956Q356 955 358 954Q361 953 363 951Q365 950 365 947Q365 944 365 943Q364 942 361 939Q358 937 344 931Q329 925 324 921Q318 918 316 916Q314 914 312 910Q310 906 309 902Q308 899 308 896Q308 892 310 887Q311 881 313 876Q315 872 320 867Q325 863 345 848Q365 834 373 826Q381 818 388 810Q394 802 400 790Q406 779 408 772Q410 764 410 757Q411 750 409 743Q407 736 406 733Q404 730 402 728Q400 726 398 724Q396 723 393 722Q390 721 389 721Q388 721 386 722Q384 723 381 726Q378 730 376 734Q374 738 374 746Q373 754 374 760Q375 766 377 770Q378 774 382 781Q386 787 382 785Q378 783 373 777Q368 772 364 764Q360 755 357 746Q355 736 354 728Q354 720 355 718Q355 714 357 710Q358 706 361 702Q363 698 367 694Q370 691 374 689Q377 687 382 686Q387 685 390 685Q394 685 398 686Q401 687 404 689Q408 691 411 694Q415 698 417 701Q420 704 422 709Q424 714 425 718Q426 722 427 731Q428 740 427 745Q426 750 424 757Q422 764 418 772Q414 781 409 790Q403 800 380 825Q357 850 352 857Q348 864 344 872Q341 879 340 882Q340 886 340 891Q340 897 341 900Q342 903 345 907Q348 910 358 919Q368 928 371 931Q374 935 375 938Q376 940 376 945Q377 950 375 952Q373 955 371 957Z",369,803,0],["#c8391b","M444 958Q446 960 428 960Q410 960 408 958Q407 956 407 954Q408 952 409 950Q410 948 413 945Q417 941 427 934Q437 926 443 921Q449 915 452 911Q455 908 456 903Q457 899 456 893Q455 887 452 880Q449 872 442 860Q434 848 423 834Q412 820 411 817Q410 815 409 812Q408 808 416 817Q424 825 439 837Q454 848 459 854Q465 860 468 864Q472 870 475 876Q478 882 478 888Q478 894 478 896Q477 898 476 900Q475 902 473 905Q471 908 461 916Q451 924 437 932Q423 940 418 945Q414 949 414 950Q415 951 420 951Q425 951 430 952Q434 953 438 954Q442 956 444 958Z",448,887,0]]},{"box":[442,427,307,533],"parts":[["#fda033","M673 505Q668 507 665 507Q662 507 660 506Q658 505 656 503Q654 502 653 500Q652 498 651 490Q650 482 652 475Q653 467 656 460Q659 454 662 449Q666 444 669 441Q672 437 676 434Q680 431 683 429Q686 428 688 427Q690 427 692 427Q695 427 699 430Q702 432 704 434Q706 436 707 438Q707 440 708 444Q708 448 706 456Q705 462 700 472Q696 481 691 488Q686 496 682 499Q678 503 673 505Z",679,467,1],["#fda033","M496 583Q496 585 495 582Q494 579 492 577Q490 575 484 572Q478 568 462 559Q446 551 444 548Q442 544 442 542Q442 540 443 538Q444 536 446 534Q448 533 452 531Q456 529 465 526Q475 523 487 522Q499 521 507 521Q515 521 522 522Q529 524 530 525Q530 526 526 532Q523 537 519 545Q514 553 509 551Q504 549 498 548Q493 547 487 548Q481 548 479 549Q477 550 477 552Q477 554 480 557Q484 560 486 561Q488 563 492 567Q495 571 496 573Q497 576 497 578Q497 581 496 583Z",484,541,0],["#fda033","M666 687Q666 688 665 687Q664 686 664 684Q663 682 663 678Q663 675 664 671Q666 668 670 662Q675 656 684 648Q692 641 697 636Q702 631 704 629Q705 627 707 624Q708 620 708 616Q708 612 706 610Q704 607 701 607Q698 606 696 607Q694 608 692 608Q691 608 693 597Q694 586 694 581Q694 576 698 576Q701 577 711 577Q721 578 728 580Q734 582 737 585Q739 587 741 591Q743 595 743 601Q743 606 742 610Q740 613 738 616Q736 619 728 626Q720 634 713 638Q706 643 694 650Q682 657 676 663Q670 668 668 673Q665 678 665 680Q665 682 666 684Q667 686 666 687Z",712,611,0],["#fda033","M646 937Q646 939 645 939Q645 939 644 927Q642 916 640 903Q637 891 635 884Q633 878 628 867Q624 856 616 842Q609 826 580 788Q552 748 547 740Q542 732 537 723Q532 714 527 704Q523 696 519 685Q515 675 512 664Q509 654 508 643Q506 632 506 622Q505 611 507 598Q509 584 514 572Q518 559 526 544Q533 530 536 525Q540 520 543 517Q546 514 555 507Q564 501 570 498Q576 495 586 492Q596 490 602 490Q609 489 619 491Q628 493 636 496Q642 499 649 504Q656 508 663 515Q669 522 675 531Q680 540 683 547Q686 555 688 564Q689 572 690 582Q690 591 688 598Q687 606 685 612Q682 618 678 622Q674 627 666 632Q660 636 652 638Q645 640 638 640Q632 640 629 640Q626 639 622 638Q618 636 615 634Q612 632 607 628Q603 624 600 620Q597 616 596 613Q594 610 592 605Q591 600 592 595Q592 590 594 584Q595 579 598 575Q600 570 603 568Q606 566 609 564Q613 563 617 563Q622 563 624 564Q626 564 631 567Q636 569 639 572Q642 575 644 578Q645 581 646 584Q647 587 646 590Q646 593 645 595Q644 597 642 599Q640 601 638 602Q635 604 633 603Q631 603 634 602Q636 601 640 598Q643 595 644 593Q644 591 644 588Q644 585 642 581Q639 576 636 573Q632 570 629 568Q626 566 622 566Q619 565 617 565Q614 565 610 567Q606 569 604 571Q601 574 598 580Q595 585 594 588Q594 592 594 596Q594 600 595 604Q596 608 598 611Q600 615 603 619Q606 624 609 626Q612 629 616 632Q620 634 624 636Q628 637 636 637Q644 637 648 636Q653 635 659 632Q666 629 670 626Q674 623 677 620Q680 616 682 612Q684 607 686 600Q687 594 687 587Q687 580 686 573Q685 565 683 558Q681 552 678 546Q675 540 669 533Q664 527 657 523Q650 519 645 518Q640 516 635 515Q630 514 619 515Q608 515 602 517Q596 519 592 521Q588 523 581 529Q575 535 572 539Q569 542 566 547Q563 552 560 558Q557 564 554 574Q551 582 550 590Q548 598 547 612Q546 624 546 632Q546 640 548 652Q550 666 552 675Q555 684 559 697Q563 710 571 730Q579 751 586 765Q593 778 604 798Q614 817 620 829Q626 841 630 853Q635 865 639 876Q642 886 644 896Q646 905 646 920Q646 934 646 937Z",566,630,0],["#fda033","M746 927Q748 960 748 960Q747 960 744 940Q741 920 737 906Q734 892 728 875Q721 859 713 844Q705 828 695 816Q685 802 676 793Q666 783 654 774Q642 764 623 752Q604 740 599 735Q593 730 589 725Q584 720 579 714Q574 707 570 700Q567 694 564 687Q562 680 560 672Q559 664 559 661Q558 658 559 658Q560 658 561 661Q561 664 564 672Q568 681 571 686Q575 692 579 696Q582 700 587 704Q591 707 599 712Q606 716 617 721Q628 726 642 732Q657 738 666 744Q676 749 680 753Q686 757 691 763Q696 768 705 780Q714 792 720 804Q726 816 730 829Q734 842 737 854Q740 866 742 880Q744 894 746 927Z",673,785,0]]}] },
    // stick figures sliding, moving, jumping (saved; not showing for now)
    { name: 'sticks', w: 891, h: 1120,
      lines: [
        ['#f9a033', ["M412 68L390 44L390 38L394 36","M425 65L446 39L452 36","M282 439L298 398L267 334L226 258L198 199L154 122L131 74L120 58L114 39","M664 150L678 184","M568 260L573 258L627 208L646 194","M567 260L566 224L564 221","M758 504L748 514L740 520L653 510L626 510L597 484L593 484L563 510L552 510L546 507L521 452L521 445L525 417L536 279L537 274L554 258","M96 308L92 310L93 315L108 334L104 369L107 373L242 464L250 464L278 457","M278 456L276 450L270 444","M506 506L402 498L301 494L279 457","M253 482L252 584L253 602","M650 692L658 521","M274 745L236 744L232 738L194 711L120 664L78 634L54 620L52 617L52 615","M377 618L393 619","M399 623L402 645L406 790L406 836L410 908L409 1076","M765 1078L760 1074L726 1027L648 932L587 848L558 812L458 681L420 624","M266 732L288 710L362 624","M252 729L255 661L254 634","M652 724L648 804L626 826","M274 745L281 768","M98 928L100 923L148 870L207 801L242 756","M394 828L320 832L296 832L292 830L290 824L285 798","M496 822L544 820L552 818","M179 918L186 922L206 937L205 969","M97 928L79 922","M147 945L157 970L184 980","M192 972L218 999L245 1016L258 1022L264 1020L272 1016"]],
        ['#c8401e', ["M134 52L153 70L171 82L176 108L173 120","M420 82L420 96L422 104","M150 83L150 88L167 116L172 120","M433 98L446 115L446 122L435 144L430 149","M412 107L391 125","M203 148L198 147L180 132L173 121","M391 126L400 140L414 152","M660 166L658 184L670 201","M209 188L204 184L194 166","M215 177L210 188","M574 181L544 190L527 212","M584 186L491 286L449 335L392 410L338 472L301 472L294 468","M592 194L594 214L582 227","M703 258L703 223L690 198L682 196","M662 496L682 196","M703 204L722 226L723 256","M114 260L92 274","M92 275L102 287L98 303","M110 298L118 300","M108 308L116 304L118 301","M114 328L125 334L126 364","M55 329L80 346L86 352L84 413L84 524L81 540","M758 478L782 516L814 526L818 526","M515 508L512 490L522 478","M763 510L751 537","M62 564L66 563L94 542L100 516","M774 524L766 542L770 569L767 578L738 606L680 674L584 786L582 792","M62 564L66 580L71 584","M402 574L374 608","M393 574L383 576L368 580L368 603","M70 585L60 612","M72 585L88 592L96 616L100 618L154 619L209 616L309 616L356 618L366 620","M391 606L396 596","M413 640L410 609L408 607L392 608L391 606","M299 794L282 780L255 779L252 776L250 758","M300 782L330 783L343 810L342 816","M496 1078L494 1076L492 993L487 889L480 837L486 822L486 810L468 786","M596 816L586 804L582 794","M466 808L467 800","M466 824L468 811L466 808","M466 808L462 810L454 826L427 826L423 828","M613 860L606 854L602 844L610 816","M492 832L516 853","M343 837L338 972L337 1076","M614 860L620 858L642 864L653 890","M614 861L646 904","M64 934L60 950L71 954L76 952L77 948L67 926","M76 966L66 984L64 990L71 1024","M78 966L82 966L80 991L93 1010","M92 971L171 1028","M201 999L188 1026L188 1030L204 1047L220 1054L251 1077"]],
      ],
      heads: [[420.1,125.8,11.1],[664.6,127.4,13.0],[221.9,161.1,12.5],[598.1,172.1,14.2],[120.5,269.7,11.2],[255.2,424.0,12.0],[542.2,449.6,12.1],[743.9,467.8,13.3],[59.8,538.2,10.7],[419.9,558.9,13.5],[453.3,781.2,11.6],[617.1,791.7,15.2],[314.1,810.4,10.6],[52.9,914.9,12.4],[179.7,953.2,11.6]] },
  ];
  const doodles = $('.doodles');
  const rnd = (a, b) => a + Math.random() * (b - a);
  function scatter() {
    const pool = DOODLES.filter(d => SHOWING.includes(d.name));
    const art = pool[Math.floor(Math.random() * pool.length)];
    // the old one is rubbed out first
    const old = [...doodles.children];
    for (const o of old) o.classList.remove('drawn');
    setTimeout(() => { for (const o of old) if (o.parentNode === doodles) doodles.removeChild(o); }, 420);
    const el = art.who ? troupe(art) : sketch(art);
    doodles.append(el);
    if (still.matches) el.classList.add('drawn', 'calm');
    else setTimeout(() => el.classList.add('drawn'), 440);
  }
  // A line drawing: one picture whose strokes draw themselves.
  function sketch(art) {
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
    return el;
  }
  // A drawing made of separate characters: each one is cut out, put in the margin in a new
  // spot, and dances on its own, all of them at once and none of them in step.
  const MOVES = ['sway', 'bounce', 'lean'];
  function troupe(art) {
    const el = document.createElement('div');
    const cast = art.who.map(w => ({ box: w.box, parts: w.parts })).sort(() => Math.random() - 0.5);
    const small = phone.matches;
    el.className = small ? 'troupe row' : 'troupe';
    // desktop: rows of two down the margin, tall ones together; phone: three in a line
    const rows = [];
    let W = 0, H = 0;
    if (!small) {
      cast.sort((p, q) => q.box[3] - p.box[3]);
      for (let i = 0; i < cast.length; i += 2) rows.push(Math.random() < 0.5 ? [cast[i], cast[i + 1]] : [cast[i + 1], cast[i]]);
      rows.sort(() => Math.random() - 0.5);
      for (const row of rows) {
        row.w = row[0].box[2] + row[1].box[2] + 36;
        row.h = Math.max(row[0].box[3], row[1].box[3]);
        row.y = H;
        W = Math.max(W, row.w);
        H += row.h + 70;
      }
      H -= 70;
      el.style.cssText = `left:calc(var(--side)*.07);top:${rnd(12.5, 14.5).toFixed(1)}vh;--ar:${(W / H).toFixed(3)}`;
    } else {
      rows.push(cast.slice(0, 3));
      el.style.cssText = `right:calc(var(--side) + ${rnd(0, 8).toFixed(0)}px);top:calc(var(--top) - 96px);height:88px`;
    }
    let n = 0;
    for (const row of rows) {
      let x = small ? 0 : rnd(0, W - row.w);
      for (const { box: [bx, by, bw, bh], parts } of row) {
        const one = document.createElement('span');
        one.className = 'who';
        const tall = Math.sqrt(bh / art.h);                      // on a phone small ones are not shrunk as much
        one.style.cssText = (small
          ? `height:${(78 * tall).toFixed(0)}px;aspect-ratio:${bw}/${bh};`
          : `left:${(x / W * 100).toFixed(1)}%;top:${((row.y + row.h - bh) / H * 100).toFixed(1)}%;width:${(bw / W * 100).toFixed(1)}%;`)
          + `--r:${rnd(-5, 5).toFixed(0)}deg;--at:${(n++ * 0.14).toFixed(2)}s`;
        x += bw + 36;
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', `${bx} ${by} ${bw} ${bh}`);
        // each dancer gets a move, a tempo and a starting point in the beat of their own
        svg.style.cssText = `--move:${MOVES[Math.floor(Math.random() * MOVES.length)]};--t:${rnd(1.1, 2.6).toFixed(2)}s;`
          + `--d:-${rnd(0, 3).toFixed(2)}s;--a:${rnd(3, 7).toFixed(1)}deg`;
        const g = document.createElementNS(NS, 'g');
        if (Math.random() < 0.5) g.setAttribute('transform', `translate(${2 * bx + bw} 0) scale(-1 1)`);
        const body = parts.reduce((big, p) => p[1].length > big[1].length ? p : big);
        for (const part of parts) {
          const [color, d, , , head] = part;
          const p = document.createElementNS(NS, 'path');
          p.setAttribute('d', d);
          p.setAttribute('fill', color);
          p.setAttribute('fill-rule', 'evenodd');
          if (head) { p.setAttribute('class', 'head'); p.style.cssText = `--ht:${rnd(0.5, 1.1).toFixed(2)}s;--up:${rnd(10, 26).toFixed(0)}px;--ld:-${rnd(0, 2).toFixed(2)}s`; }
          else if (part !== body) { p.setAttribute('class', 'limb'); p.style.cssText = `--lt:${rnd(0.7, 1.6).toFixed(2)}s;--w:${rnd(3, 7).toFixed(1)}deg;--ld:-${rnd(0, 2).toFixed(2)}s`; }
          g.append(p);
        }
        svg.append(g);
        one.append(svg);
        el.append(one);
      }
    }
    return el;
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
