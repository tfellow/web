'use strict';
// 첫 페이지 앱 배치: MY Teacher Hub의 "✏️ 배치 편집 → 첫 페이지"에서 바꾼 카테고리·순서를 적용해요.
// 배치는 Supabase mv_layouts('front')에 있어요 (표: teacher/supabase_layouts.sql). 받은 배치는 이 브라우저에 기억해 두고
// 다음에 열 때 바로 적용해요. 저장된 배치가 없거나 못 받으면 HTML 그대로예요.
// 카드(article.app-card)는 HTML에 그대로 두고 자리만 옮겨요. 배치에 없는 새 카드는 원래 칸에 남아요.
// app.js 보다 먼저 실행돼야 해요 (index.html 에서 app.js 앞에).
(() => {
  const SB_URL = 'https://jkxdhyvnrvsiokbbbjtu.supabase.co';
  const SB_KEY = 'sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF';
  const CACHE = 'mv_layout_front_v2';
  const ID_RE = /^[\w-]{1,40}$/;
  const root = document.getElementById('app-sections');
  if (!root) return;

  const ownText = h => h ? [...h.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim() : '';
  function setName(h4, name) {
    const t = [...h4.childNodes].find(n => n.nodeType === 3);
    if (t) t.textContent = name + ' '; else h4.prepend(name + ' ');
  }
  // 처음 HTML 상태를 기억해요: 칸의 분야(topic), 카드 꼬리표가 칸 이름과 같았는지
  root.querySelectorAll('.app-group').forEach(g => {
    if (!g.dataset.topic) g.dataset.topic = g.querySelector('.app-card')?.dataset.topic || g.dataset.group;
    const name = ownText(g.querySelector('.group-heading h4'));
    g.querySelectorAll('.app-card').forEach(c => {
      const tag = c.querySelector('.card-tag');
      if (tag && tag.firstChild?.nodeType === 3 && tag.firstChild.textContent.trim() === name) c.dataset.tagFollows = '1';
    });
  });

  function makeGroup(id) {
    const g = document.createElement('section');
    g.className = 'app-group';
    g.dataset.group = id;
    g.setAttribute('aria-labelledby', 'group-' + id);
    g.innerHTML = `<div class="group-heading"><div><h4 id="group-${id}"> <span class="group-count">0</span></h4><p></p></div></div><div class="app-grid"></div>`;
    return g;
  }

  function apply(lay) {
    if (!lay || lay.v !== 2 || typeof lay.sections !== 'object') return false; // v1은 번호 분류가 생기기 전(2026-12-23)의 배치라서 쓰지 않아요
    const cards = {};
    root.querySelectorAll('.app-card').forEach(c => { (cards[c.dataset.role] ||= new Map()).set(c.dataset.app, c); });
    const groups = new Map([...root.querySelectorAll('.app-group')].map(g => [g.dataset.group, g]));
    root.querySelectorAll('[data-domain-section]').forEach(sec => {
      const spec = lay.sections[sec.dataset.domainSection];
      if (!Array.isArray(spec)) return;
      const role = sec.dataset.role;
      const placed = new Set();
      spec.forEach(gs => {
        if (!gs || !ID_RE.test(gs.id) || placed.has(gs.id)) return;
        let g = groups.get(gs.id);
        if (!g) { g = makeGroup(gs.id); groups.set(gs.id, g); }
        if (ID_RE.test(gs.topic || '')) g.dataset.topic = gs.topic;
        else if (!g.dataset.topic) g.dataset.topic = gs.id;
        const name = String(gs.name || '').trim();
        if (name) setName(g.querySelector('.group-heading h4'), name);
        if (typeof gs.desc === 'string') {
          let p = g.querySelector('.group-heading p');
          if (!p) { p = document.createElement('p'); g.querySelector('.group-heading h4').after(p); }
          p.textContent = gs.desc;
          p.hidden = !gs.desc;
        }
        const grid = g.querySelector('.app-grid');
        const apps = Array.isArray(gs.apps) ? gs.apps : [];
        const rest = [...grid.querySelectorAll('.app-card')].filter(c => !apps.includes(c.dataset.app));
        apps.forEach(id => { const c = cards[role]?.get(id); if (c) grid.append(c); });
        rest.forEach(c => { if (c.parentElement === grid) grid.append(c); }); // 배치에 없는 카드는 뒤로
        sec.append(g);
        placed.add(gs.id);
      });
      // 배치에 없는 칸(새 앱이 남아 있을 수 있어요)은 맨 뒤로
      [...sec.querySelectorAll(':scope > .app-group')].forEach(g => { if (!placed.has(g.dataset.group)) sec.append(g); });
    });
    // 카드의 분야·영역·꼬리표를 새 자리에 맞춰요
    root.querySelectorAll('.app-card').forEach(c => {
      const g = c.closest('.app-group'), sec = c.closest('[data-domain-section]');
      if (!g || !sec) return;
      c.dataset.topic = g.dataset.topic;
      c.dataset.domain = sec.dataset.domainSection;
      if (c.dataset.tagFollows) {
        const t = c.querySelector('.card-tag')?.firstChild;
        if (t?.nodeType === 3) t.textContent = ownText(g.querySelector('.group-heading h4'));
      }
    });
    // 분야 버튼: 칸 순서대로, 같은 분야는 하나만 (이름은 그 분야의 첫 칸 이름)
    const bar = document.querySelector('.filter-bar');
    const topics = new Set();
    if (bar) {
      bar.querySelectorAll('.topic-filter').forEach(b => b.remove());
      root.querySelectorAll('.app-group').forEach(g => {
        const t = g.dataset.topic;
        if (topics.has(t) || !g.querySelector('.app-card')) return;
        topics.add(t);
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'filter topic-filter';
        b.dataset.filter = t;
        b.setAttribute('aria-pressed', 'false');
        b.hidden = true;
        b.textContent = ownText(g.querySelector('.group-heading h4'));
        if (g.dataset.band) {
          const band = document.createElement('span');
          band.className = 'filter-band';
          band.textContent = g.dataset.band;
          b.prepend(band);
        }
        bar.append(b);
      });
    }
    document.querySelectorAll('[data-jump-topic]').forEach(b => { b.hidden = !topics.has(b.dataset.jumpTopic); });
    return true;
  }

  let cached = null;
  try { cached = localStorage.getItem(CACHE); } catch (_) {}
  if (cached) { try { apply(JSON.parse(cached)); } catch (_) {} }

  fetch(`${SB_URL}/rest/v1/mv_layouts?id=eq.front&select=data`, { headers: { apikey: SB_KEY }, cache: 'no-store' })
    .then(r => r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status)))
    .then(rows => {
      const data = rows[0]?.data || null;
      const text = data ? JSON.stringify(data) : null;
      if (text === cached) return;
      try { text ? localStorage.setItem(CACHE, text) : localStorage.removeItem(CACHE); } catch (_) {}
      if (!data) { location.reload(); return; } // 배치를 지웠으면 HTML 그대로 다시 열어요
      if (apply(data)) window.mvFilterApps?.();
    })
    .catch(() => {});
})();
