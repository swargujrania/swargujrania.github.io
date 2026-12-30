/* The tabs of the Research Repository page, and the film of its prototype, which plays by itself while it is in sight, until someone pauses it. */
(function () {
  'use strict';
  window.Stories.tabs();                                         // the four plug-ins
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const film = $('.walk video'), hold = $('.hold'), scenes = $$('.walk .scenes button');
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
