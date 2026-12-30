/* A prototype made of real screens, clicked through one at a time: see css/try.css for the markup. */
(function () {
  'use strict';
  // the screens, one at a time: a click on the ring goes on to the next
  const stand = document.createElement('dialog');
  stand.className = 'big stand';
  stand.setAttribute('aria-labelledby', 'stand-title');
  stand.innerHTML = '<header><h2 id="stand-title"></h2><p></p><button type="button" class="shut">Close</button></header><div class="pan"></div>';
  document.body.append(stand);
  stand.querySelector('.shut').addEventListener('click', () => stand.close());
  document.querySelectorAll('.try').forEach(box => {
    const nums = s => s.split(' ').map(Number), [W, H] = nums(box.dataset.size || '1920 1080'), steps = [...box.querySelectorAll('li')], of = n => 100 * n / W + '%', down = n => 100 * n / H + '%';
    box.style.setProperty('--ratio', W / H);
    box.insertAdjacentHTML('beforeend', '<div class="steps"><button type="button">Back</button><span aria-live="polite"></span><button type="button"></button></div>');
    const [back, on] = box.querySelectorAll('.steps button'), count = box.querySelector('.steps span');
    let at = 0;
    // full page on a phone, the screen is wider than the page: bring the ring to the middle, with what the arrow points to if both fit
    const aim = () => {
      const li = steps[at], pic = li.querySelector('.looker'), k = pic.scrollWidth / W, tip = nums(li.dataset.arrow)[2];
      let x = tip;
      if (li.dataset.click) { const [l, , w] = nums(li.dataset.click), ring = l + w / 2; x = (Math.abs(ring - tip) + w) * k < pic.clientWidth * 0.8 ? (ring + tip) / 2 : ring; }
      pic.scrollLeft = x * k - pic.clientWidth / 2;
    };
    const go = (n, focus) => {
      at = n;
      steps.forEach((li, i) => { li.hidden = i !== at; });
      // the one after it is fetched ahead
      steps.slice(at, at + 2).forEach(li => { li.querySelector('img').loading = 'eager'; });
      back.disabled = !at;
      on.textContent = at < steps.length - 1 ? 'Next' : 'Start over';
      count.textContent = at + 1 + ' of ' + steps.length + (at ? '' : (matchMedia('(hover: none)').matches ? ' · tap' : ' · click') + ' the ring');
      aim();
      if (focus) (steps[at].querySelector('.spot') || on).focus({ preventScroll: true });
    };
    steps.forEach((li, i) => {
      const [x, y, w] = nums(li.dataset.note), p = li.querySelector('p');
      p.style.setProperty('--x', of(x)); p.style.setProperty('--y', down(y)); p.style.setProperty('--w', of(w));
      const [a, b, c, d] = nums(li.dataset.arrow), len = Math.hypot(c - a, d - b), bend = c < a ? 0.22 : -0.22, mx = (a + c) / 2 - (d - b) * bend, my = (b + d) / 2 + (c - a) * bend;
      const turn = Math.atan2(d - my, c - mx), tip = (t, l) => `${(c - l * Math.cos(turn + t)).toFixed(1)} ${(d - l * Math.sin(turn + t)).toFixed(1)}`, l = Math.min(W / 64, len * 0.35);
      p.insertAdjacentHTML('afterend', `<svg class="to" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path class="ink" style="stroke-width:${W / 384}" d="M${a} ${b}Q${mx} ${my} ${c} ${d}M${tip(0.5, l)}L${c} ${d}L${tip(-0.5, l)}"/></svg>`);
      // on a phone the note is below the screen, so where to click is measured from the picture
      const pic = document.createElement('div'), sheet = document.createElement('div');
      pic.className = 'looker'; pic.append(sheet); sheet.append(li.querySelector('img')); li.prepend(pic);
      if (!li.dataset.click) return;
      const [sx, sy, sw, sh] = nums(li.dataset.click), spot = document.createElement('button');
      spot.type = 'button'; spot.className = 'spot'; spot.setAttribute('aria-label', li.dataset.what);
      Object.assign(spot.style, { left: of(sx), top: down(sy), width: of(sw), height: down(sh) });
      spot.addEventListener('click', () => go(i + 1, true));
      sheet.append(spot);
    });
    back.addEventListener('click', () => go(at - 1));
    on.addEventListener('click', () => go((at + 1) % steps.length));
    go(0);
    const panel = box.closest('[role=tabpanel]'), button = box.previousElementSibling?.querySelector('.zoom'), place = document.createComment('');
    if (!button) return;
    button.addEventListener('click', () => {
      box.before(place);
      stand.querySelector('.pan').append(box);
      stand.querySelector('h2').textContent = box.dataset.title || document.querySelector(`#${panel.getAttribute('aria-labelledby')} b`).textContent;
      stand.querySelector('p').textContent = (matchMedia('(hover: none)').matches ? 'Tap' : 'Click') + ' the ring to go on' + (innerWidth < 700 ? ', swipe to look around' : '');
      stand.showModal();
      aim();
      stand.addEventListener('close', () => { place.replaceWith(box); button.focus({ preventScroll: true }); }, { once: true });
    });
  });
})();
