/* The Poison page only: pictures that open full page. */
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
})();
