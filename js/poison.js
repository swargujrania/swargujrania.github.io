/* The Poison page only: pictures that open full page, and tabs. */
(function () {
  'use strict';
  const big = document.createElement('dialog');
  big.className = 'big';
  big.setAttribute('aria-labelledby', 'big-title');
  big.innerHTML = '<header><h2 id="big-title"></h2><button type="button">Close</button></header><div></div>';
  document.body.append(big);
  document.querySelectorAll('.look').forEach(b => b.addEventListener('click', () => {
    big.querySelector('h2').textContent = b.dataset.title;
    big.querySelector('div').replaceChildren(b.querySelector('img,svg').cloneNode(true));
    big.showModal();
  }));
  big.addEventListener('click', e => { if (!e.target.closest('header') || e.target.closest('button')) big.close(); });

  document.querySelectorAll('[role=tablist]').forEach(row => {
    const tabs = [...row.querySelectorAll('[role=tab]')], panels = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));
    const open = (n, focus) => {
      tabs.forEach((t, i) => { t.setAttribute('aria-selected', i === n); t.tabIndex = i === n ? 0 : -1; panels[i].hidden = i !== n; });
      if (focus) tabs[n].focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => open(i));
      t.addEventListener('keydown', e => {
        const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (to !== undefined) { e.preventDefault(); open((to + tabs.length) % tabs.length, true); }
      });
    });
    open(0);
  });
})();
