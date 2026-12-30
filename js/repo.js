/* The tabs of the Research Repository page, and the film of its prototype, which plays by itself while it is in sight, until someone pauses it. */
(function () {
  'use strict';
  window.Stories.tabs();                                         // the four plug-ins
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const film = $('.walk video'), hold = $('.hold'), scenes = $$('.walk .scenes button');

  // a user flow opens full page; there, a click on a screen brings it up close, and another goes back
  const big = document.createElement('dialog');
  big.className = 'big';
  big.setAttribute('aria-labelledby', 'big-title');
  big.innerHTML = '<header><h2 id="big-title"></h2><p></p><button type="button" class="nearer"></button><button type="button" class="shut">Close</button></header><div class="pan" tabindex="0" role="group" aria-label="The user flow"></div>';
  document.body.append(big);
  const stage = big.querySelector('.pan'), nearer = big.querySelector('.nearer');
  let near = false, flow, from, screen;
  const fit = () => {
    const { width: w, height: h } = flow.viewBox.baseVal, css = getComputedStyle(stage), pad = parseFloat(css.paddingLeft) * 2;
    const whole = Math.min(stage.clientWidth - pad, (stage.clientHeight - pad) * w / h);
    // close up, one screen fills most of the page, with room for what it says below
    const pw = screen.width.baseVal.value, ph = screen.height.baseVal.value;
    const wide = near ? Math.min(stage.clientWidth * 0.84, (stage.clientHeight - 150) * pw / ph) * w / pw : whole;
    flow.style.setProperty('--w', wide + 'px');
    // what it says stays a size to read, close to its own screen
    const s = Math.min(1, 24 / 19 / (wide / w)), pics = [...flow.querySelectorAll('image')].map(i => ['x', 'y', 'width', 'height'].map(k => i[k].baseVal.value)), at = (t, k) => +t.getAttribute(k);
    const says = [...flow.querySelectorAll('text')];
    says.forEach(t => {
      const x = at(t, 'x'), y = at(t, 'y'), edges = pics.filter(p => x > p[0] && x < p[0] + p[2]).flatMap(p => [p[1], p[1] + p[3]]).sort((a, b) => Math.abs(a - y) - Math.abs(b - y));
      const o = Math.abs(edges[0] - y) < 60 ? edges[0] : Math.min(...says.filter(u => at(u, 'x') === x && Math.abs(at(u, 'y') - y) < 30).map(u => at(u, 'y')));
      t.setAttribute('transform', `translate(${x} ${o}) scale(${s}) translate(${-x} ${-o})`);
    });
  };
  const show = (to, pic) => {
    near = to;
    screen = pic || flow.querySelector('image');
    const touch = matchMedia('(hover: none)').matches;
    big.classList.toggle('near', near);
    nearer.textContent = near ? 'Zoom out' : 'Zoom in';
    big.querySelector('p').textContent = near ? (touch ? 'Swipe' : 'Scroll or drag') + ' to follow the arrows' : (touch ? 'Tap' : 'Click') + ' a screen to see it up close';
    fit();
    if (!near) return;
    const a = screen.getBoundingClientRect(), b = stage.getBoundingClientRect();
    stage.scrollBy({ left: a.left + a.width / 2 - b.left - b.width / 2, top: a.top + a.height / 2 - b.top - b.height / 2 + 25, behavior: 'instant' });
  };
  $$('#solution .pan').forEach(pan => {
    const panel = pan.closest('[role=tabpanel]'), button = pan.previousElementSibling.querySelector('.zoom');
    const enlarge = () => {
      from = button;
      flow = pan.querySelector('svg').cloneNode(true);
      // the sharper screens go over the small ones, which show until they arrive
      flow.querySelectorAll('image').forEach(i => { const l = i.cloneNode(); l.setAttribute('href', i.getAttribute('href').replace('.webp', '-large.webp')); i.after(l); });
      stage.replaceChildren(flow);
      big.querySelector('h2').innerHTML = document.getElementById(panel.getAttribute('aria-labelledby')).querySelector('b').textContent + '<span>: user flow</span>';
      big.showModal();
      show(innerWidth < 700);                                    // on a phone the whole of it would be smaller than on the page
      stage.focus();
    };
    button.addEventListener('click', enlarge);
    pan.querySelector('svg').addEventListener('click', enlarge);
  });
  let grip, moved = false;
  stage.addEventListener('pointerdown', e => { moved = false; if (near && e.pointerType === 'mouse' && e.button === 0) grip = [e.clientX, e.clientY, stage.scrollLeft, stage.scrollTop]; });
  addEventListener('pointermove', e => {
    if (!grip) return;
    const x = e.clientX - grip[0], y = e.clientY - grip[1];
    if (Math.hypot(x, y) > 5) moved = true;
    stage.scrollTo({ left: grip[2] - x, top: grip[3] - y, behavior: 'instant' });
  });
  addEventListener('pointerup', () => { grip = null; });
  stage.addEventListener('dragstart', e => e.preventDefault());
  stage.addEventListener('click', e => {
    if (moved) return;
    if (near) return show(false);
    // the screen under the pointer, or the one nearest to it
    const far = i => { const r = i.getBoundingClientRect(); return Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY); };
    show(true, [...flow.querySelectorAll('image')].sort((a, b) => far(a) - far(b))[0]);
  });
  nearer.addEventListener('click', () => show(!near));
  big.querySelector('.shut').addEventListener('click', () => big.close());
  big.addEventListener('close', () => { stage.replaceChildren(); from.focus({ preventScroll: true }); });
  addEventListener('resize', () => { if (big.open) fit(); });

  // a picture of the process, full page: whole at first, then close up where it was clicked
  const view = document.createElement('dialog');
  view.className = 'big';
  view.setAttribute('aria-labelledby', 'view-title');
  view.innerHTML = '<header><h2 id="view-title"></h2><p></p><button type="button" class="nearer"></button><button type="button" class="shut">Close</button></header><div class="pan" tabindex="0" role="group" aria-label="The picture"></div>';
  document.body.append(view);
  const wall = view.querySelector('.pan'), closer = view.querySelector('.nearer');
  let full, close = false;
  const size = () => {
    const pad = parseFloat(getComputedStyle(wall).paddingLeft) * 2, w = full.naturalWidth || full.width, h = full.naturalHeight || full.height;
    const whole = Math.min(wall.clientWidth - pad, (wall.clientHeight - pad) * w / h);
    full.style.setProperty('--w', (close ? Math.max(whole * 1.8, Math.min(w, wall.clientWidth * 1.5)) : whole) + 'px');
  };
  const hang = (to, e) => {
    const r = full.getBoundingClientRect(), x = e ? (e.clientX - r.left) / r.width : 0.5, y = e ? (e.clientY - r.top) / r.height : 0;
    close = to;
    view.classList.toggle('near', close);
    closer.textContent = close ? 'Zoom out' : 'Zoom in';
    size();
    if (close) wall.scrollTo({ left: full.offsetWidth * x - wall.clientWidth / 2, top: full.offsetHeight * y - wall.clientHeight / 2, behavior: 'instant' });
  };
  $$('.look').forEach(a => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const pic = a.querySelector('img'), words = a.nextElementSibling;
    full = new Image(pic.naturalWidth || pic.width, pic.naturalHeight || pic.height);
    full.className = 'full'; full.alt = pic.alt; full.src = a.href;
    full.addEventListener('click', e => hang(!close, e));
    wall.replaceChildren(full);
    const row = a.closest('[role=tabpanel]');
    view.querySelector('h2').textContent = row ? document.querySelector(`#${row.getAttribute('aria-labelledby')} b`).textContent : 'Research';
    view.querySelector('header p').textContent = words ? words.textContent : a.closest('.pair')?.previousElementSibling.textContent || '';
    view.showModal();
    hang(false);
    wall.focus();
  }));
  closer.addEventListener('click', () => hang(!close));
  view.querySelector('.shut').addEventListener('click', () => view.close());
  addEventListener('resize', () => { if (view.open) size(); });

  if (!film) return;
  let held = matchMedia('(prefers-reduced-motion: reduce)').matches, seen = false, loading;
  // fetched whole as it comes near, since a simple server can't send the part of a film that someone jumps to
  const load = () => loading ??= fetch(film.dataset.src).then(r => r.ok ? r.blob() : Promise.reject(r.status)).then(URL.createObjectURL).catch(() => film.dataset.src)
    .then(src => new Promise(done => { film.addEventListener('loadedmetadata', done, { once: true }); film.src = src; film.load(); }));
  const starts = scenes.map(b => +b.dataset.at);
  // which scene it is in, and how far
  const mark = () => {
    const now = film.currentTime, n = Math.max(0, starts.filter(s => now >= s - 0.05).length - 1);
    scenes.forEach((b, i) => {
      if (i === n) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      const end = starts[i + 1] ?? film.duration;
      b.style.setProperty('--p', i < n ? 1 : i > n || !end ? 0 : Math.min(1, Math.max(0, (now - starts[i]) / (end - starts[i]))).toFixed(3));
    });
  };
  const roll = () => load().then(() => { if (!held && seen) film.play().catch(() => {}); });
  const say = () => { hold.textContent = held ? 'Play' : 'Pause'; };
  const flick = () => { held = !held; say(); if (held) film.pause(); else roll(); };
  ['timeupdate', 'seeking', 'loadedmetadata'].forEach(e => film.addEventListener(e, mark));
  [film, hold].forEach(el => el.addEventListener('click', flick));
  scenes.forEach((b, i) => b.addEventListener('click', () => {
    held = false; say();
    load().then(() => { film.currentTime = starts[i]; roll(); });
  }));
  new IntersectionObserver(([e], self) => { if (e.isIntersecting) { load(); self.disconnect(); } }, { rootMargin: '100%' }).observe(film);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (held) return; if (seen) roll(); else film.pause(); }, { threshold: 0.35 }).observe(film);
  mark(); say();
})();
