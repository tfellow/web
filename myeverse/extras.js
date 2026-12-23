'use strict';

(() => {
  const recentKey = 'mv_recent_v1';
  const recentRow = document.getElementById('recent-apps');
  const newRow = document.getElementById('new-apps');
  const appKey = ({ app, role }) => `${app}:${role}`;
  const apps = new Map();

  // CSS로 멈출 수 없는 전자책 GIF도 동작 줄이기 설정을 따라요.
  // 같은 출처의 표지만 첫 프레임으로 표시하고 원본 src와 링크는 유지해요.
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const covers = 'img:is(.app-art,.app-chip-art)[src$=".gif"]';
  function updateCover(image) {
    if (!reducedMotion.matches) {
      image.style.removeProperty('content');
      return;
    }
    if (!image.naturalWidth || new URL(image.src).origin !== location.origin) return;
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    canvas.getContext('2d').drawImage(image, 0, 0);
    image.style.content = `url("${canvas.toDataURL()}")`;
  }
  function updateCovers() {
    document.querySelectorAll(covers).forEach(updateCover);
  }
  document.addEventListener('load', event => {
    if (event.target.matches?.(covers)) updateCover(event.target);
  }, true);
  reducedMotion.addEventListener('change', updateCovers);
  updateCovers();

  for (const card of document.querySelectorAll('.app-card[data-app][data-role]')) {
    const link = card.querySelector('h5 a[href]');
    if (link) apps.set(appKey(card.dataset), { card, link });
  }

  function renderChips(row, entries) {
    const chips = entries.map(({ card, link }) => {
      const chip = link.cloneNode(true);
      chip.className = 'app-chip';
      chip.dataset.appChip = appKey(card.dataset);
      const art = card.querySelector('img.app-art, .app-art img');
      if (art) {
        const image = art.cloneNode(false);
        image.className = 'app-chip-art';
        image.alt = '';
        image.width = image.height = 30;
        chip.prepend(image);
      }
      if (card.dataset.no) {
        const no = document.createElement('b');
        no.className = 'app-chip-no';
        no.textContent = card.dataset.no;
        chip.prepend(no);
      }
      if (card.dataset.role === 'teacher') {
        const role = document.createElement('span');
        role.className = 'app-chip-role';
        role.textContent = '교사용';
        chip.append(role);
      }
      const item = document.createElement('li');
      item.append(chip);
      return item;
    });
    row.querySelector('.app-chips').replaceChildren(...chips);
    row.hidden = chips.length === 0;
  }

  function loadRecent() {
    try {
      const entries = JSON.parse(localStorage.getItem(recentKey));
      if (!Array.isArray(entries)) return [];
      const seen = new Set();
      return entries.filter(entry => {
        if (!entry || !Number.isFinite(entry.time)) return false;
        const key = appKey(entry);
        if (!apps.has(key) || seen.has(key)) return false;
        seen.add(key);
        return true;
      }).slice(0, 6);
    } catch (_) {
      return [];
    }
  }

  function renderRecent() {
    const focusedKey = recentRow.contains(document.activeElement) && document.activeElement.dataset.appChip;
    const entries = loadRecent().slice(0, 4).map(entry => apps.get(appKey(entry)));
    renderChips(recentRow, entries);
    if (focusedKey) {
      [...recentRow.querySelectorAll('.app-chip')]
        .find(chip => chip.dataset.appChip === focusedKey)?.focus({ preventScroll: true });
    }
  }

  function recordOpen(event) {
    if (event.defaultPrevented || (event.type === 'auxclick' && event.button !== 1)) return;
    const link = event.target.closest('a[href]');
    if (!link || link.matches('.guide-link:not([data-app-launch])')) return;
    const card = link.closest('.app-card');
    const key = card ? appKey(card.dataset) : link.dataset.appChip;
    const opened = apps.get(key);
    if (!opened) return;

    const { app, role } = opened.card.dataset;
    const remaining = loadRecent().filter(entry => appKey(entry) !== key);
    const entries = [{ app, role, time: Date.now() }, ...remaining].slice(0, 6);
    try {
      localStorage.setItem(recentKey, JSON.stringify(entries));
      requestAnimationFrame(() => renderRecent());
    } catch (_) {
      renderChips(recentRow, []);
    }
  }

  document.addEventListener('click', recordOpen);
  document.addEventListener('auxclick', recordOpen);
  document.getElementById('clear-recent').addEventListener('click', () => {
    try { localStorage.removeItem(recentKey); } catch (_) {}
    renderChips(recentRow, []);
    const nextLink = newRow.querySelector('a') ?? document.querySelector('.starting-points a:last-child');
    nextLink.focus({ preventScroll: true });
  });
  window.addEventListener('storage', event => {
    if (event.key === recentKey || event.key === null) renderRecent();
  });

  function renderNewApps() {
    const now = new Date();
    // Compare calendar dates without involving the length of a local day.
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const dayMs = 24 * 60 * 60 * 1000;
    const cutoff = today - 21 * dayMs;
    const newApps = [];
    for (const entry of apps.values()) {
      const { card } = entry;
      const added = Date.parse(`${card.dataset.added}T00:00:00Z`);
      const isNew = added >= cutoff && added <= today;
      const oldBadge = card.querySelector('.app-new-badge');
      if (!isNew) {
        oldBadge?.remove();
        continue;
      }
      if (!oldBadge) {
        const badge = document.createElement('span');
        badge.className = 'app-new-badge';
        badge.textContent = 'NEW';
        card.querySelector('.card-tag')?.append(' ', badge);
      }
      newApps.push({ ...entry, added });
    }
    newApps.sort((a, b) => b.added - a.added);
    renderChips(newRow, newApps.slice(0, 6));
  }

  const header = document.querySelector('.site-header');
  const explore = document.getElementById('explore');
  const controls = explore.querySelector('.discovery-controls');
  const root = document.documentElement;
  function syncStickyOffsets() {
    root.style.setProperty('--site-header-height', `${header.offsetHeight}px`);
    root.style.setProperty('--discovery-height', `${controls.offsetHeight}px`);
  }
  syncStickyOffsets();
  if ('ResizeObserver' in window) {
    const resizeObserver = new ResizeObserver(syncStickyOffsets);
    resizeObserver.observe(header);
    resizeObserver.observe(controls);
  } else {
    window.addEventListener('resize', syncStickyOffsets);
  }

  controls.addEventListener('click', event => {
    if (event.target.closest('button') && explore.getBoundingClientRect().top < header.offsetHeight) {
      explore.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  });

  const backToTop = document.getElementById('back-to-top');
  function updateBackToTop() {
    const shouldHide = window.scrollY < window.innerHeight * 1.5;
    if (backToTop.hidden !== shouldHide) backToTop.hidden = shouldHide;
  }
  backToTop.addEventListener('click', () => {
    header.querySelector('.brand').focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'auto' });
  });
  window.addEventListener('scroll', updateBackToTop, { passive: true });
  window.addEventListener('resize', updateBackToTop);
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      renderRecent();
      renderNewApps();
      updateBackToTop();
    }
  });

  renderRecent();
  renderNewApps();
  updateBackToTop();
})();
