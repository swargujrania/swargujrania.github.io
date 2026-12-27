'use strict';

(function () {
  const tabs = Array.from(document.querySelectorAll('.folder-tab'));
  const sections = tabs
    .map((tab) => {
      const target = tab.getAttribute('href');
      if (!target || !target.startsWith('#')) return null;
      return { tab, el: document.querySelector(target), id: target.slice(1) };
    })
    .filter((entry) => entry && entry.el);

  function setActiveTab(activeTab) {
    tabs.forEach((tab) => {
      const isCurrent = tab === activeTab;
      tab.classList.toggle('is-active', isCurrent);
      if (isCurrent) {
        tab.setAttribute('aria-current', 'page');
      } else {
        tab.removeAttribute('aria-current');
      }
    });
  }

  const siteHeader = document.querySelector('.site-header');
  let ignoreScrollSpyUntil = 0;

  function setBrandVisible(visible) {
    if (siteHeader) {
      siteHeader.classList.toggle('show-brand', visible);
    }
  }

  // Click handling for folder tabs
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      ignoreScrollSpyUntil = Date.now() + 900;
      setActiveTab(tab);
      setBrandVisible(true);
    });
  });

  // Clicking the brand returns cleanly to top, clears active tab, and hides header brand
  const brandLink = document.querySelector('.brand-link');
  if (brandLink) {
    brandLink.addEventListener('click', () => {
      ignoreScrollSpyUntil = Date.now() + 900;
      setActiveTab(null);
      setBrandVisible(false);
    });
  }

  // Sync active folder tab and header brand visibility with scroll position
  const heroSection = document.querySelector('.hero-section');

  function syncTabFromScroll() {
    if (Date.now() < ignoreScrollSpyUntil) return;

    if (heroSection) {
      const heroRect = heroSection.getBoundingClientRect();
      if (heroRect.bottom > window.innerHeight * 0.45) {
        setActiveTab(null);
        setBrandVisible(false);
        return;
      }
    }

    setBrandVisible(true);

    const triggerLine = window.innerHeight * 0.35;
    let current = null;
    for (const entry of sections) {
      const rect = entry.el.getBoundingClientRect();
      if (rect.top <= triggerLine) {
        current = entry.tab;
      }
    }
    setActiveTab(current);
  }

  let scrollTicking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(() => {
          syncTabFromScroll();
          scrollTicking = false;
        });
      }
    },
    { passive: true }
  );

  // Set initial tab and brand visibility only if loaded directly at a section hash
  const initialHash = window.location.hash;
  const initialMatch = sections.find((s) => '#' + s.id === initialHash);
  if (initialMatch) {
    setActiveTab(initialMatch.tab);
    setBrandVisible(true);
  } else {
    setActiveTab(null);
    setBrandVisible(false);
  }

  // Selected Works category filter chips
  const filterChips = Array.from(document.querySelectorAll('.filter-chip[data-filter]'));
  const workCards = Array.from(document.querySelectorAll('.work-card[data-categories]'));

  function applyWorkFilter(filterKey) {
    filterChips.forEach((chip) => {
      const active = chip.getAttribute('data-filter') === filterKey;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    workCards.forEach((card) => {
      const cats = (card.getAttribute('data-categories') || '')
        .split(',')
        .map((c) => c.trim());
      const matches = filterKey === 'all' || cats.includes(filterKey);
      card.classList.toggle('is-hidden', !matches);
    });
  }

  filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      applyWorkFilter(chip.getAttribute('data-filter') || 'highlights');
    });
  });

  if (filterChips.length) {
    applyWorkFilter('highlights');
  }
})();
