'use strict';
// 학습 안내: 주소의 #에 맞춰 학생용·교사용을 보여 주고, 고른 수준은 이 브라우저에 기억해요.
(() => {
  const panels = [...document.querySelectorAll('.guide-panel')];
  const tabs = [...document.querySelectorAll('.guide-tabs a')];
  function show(first) {
    const id = location.hash.slice(1);
    if (first !== true && id === 'main') return;
    const target = id ? document.getElementById(id) : null;
    const panel = target?.closest('.guide-panel') || panels[0];
    panels.forEach(p => p.classList.toggle('on', p === panel));
    tabs.forEach(t => t.hash.slice(1) === panel.id ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current'));
    if (target === panel) scrollTo(0, 0);
    else if (target && target !== document.getElementById('main')) target.scrollIntoView();
  }
  addEventListener('hashchange', show);
  show(true);

  const KEY = 'mv_guide_level';
  const picks = [...document.querySelectorAll('.level-pick button')];
  function level(lv) {
    picks.forEach(b => b.setAttribute('aria-pressed', b.dataset.level === lv));
    document.querySelectorAll('.level-card').forEach(c => c.classList.toggle('on', c.dataset.level === lv));
  }
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { /* 저장이 막혀 있어도 그대로 써요 */ }
  level(picks.some(b => b.dataset.level === saved) ? saved : 'a0');
  picks.forEach(b => b.addEventListener('click', () => {
    level(b.dataset.level);
    try { localStorage.setItem(KEY, b.dataset.level); } catch (e) { /* 위와 같아요 */ }
  }));
  document.querySelectorAll('.print').forEach(b => b.addEventListener('click', () => print()));
})();
