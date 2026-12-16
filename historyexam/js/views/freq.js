// 4. 자주 나오는 것 (#/freq)
// stats.json 데이터로만 표시: 단원별 출제 수 막대, 회차×시대 열지도, 많이 나온 주제 순위(클릭 시 해당 문제 풀기)

import { ERAS, resolveEra } from '../motifs.js?v=2';
import { esc, renderEmpty } from '../ui.js?v=2';

export async function renderFreq(container, { content }) {
  const stats = content.stats || { papers: [], units: {}, eras: {}, topics: [], kinds: {} };
  const units = content.units || [];
  const unitsById = Object.fromEntries(units.map(u => [u.id, u]));

  const papers = Array.isArray(stats.papers) ? stats.papers : [];
  const hasData = papers.length > 0;

  if (!hasData) {
    container.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">자주 나오는 것</h1>
          <p class="page-desc">실제 기출문제를 분석해 단원별 출제 수, 회차×시대 열지도, 최다 출제 주제를 보여 드려요.</p>
        </div>
      </div>

      ${renderEmpty({
        title: '아직 집계된 기출 통계가 없어요',
        body: '기출 분석이 끝나면 단원별 출제 수와 자주 나온 주제가 여기에 보여요.',
        actionLabel: '핵심 정리 보러 가기',
        actionHref: '#/learn',
      })}

      <section class="panel" style="margin-top:18px;">
        <h2 class="section-title" style="margin-bottom:8px;">통계가 채워지면 이런 화면이 열려요</h2>
        <div class="grid-3">
          <div class="kpi-card">
            <div class="kpi-label">01 · 단원별 출제 막대</div>
            <p class="muted-note" style="margin-top:6px;">24개 단원마다 심화·기본 출제 문항 수를 한눈에 비교해요.</p>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">02 · 회차 × 시대 열지도</div>
            <p class="muted-note" style="margin-top:6px;">최근 회차별 어느 시대가 많이 나왔는지 색 농도로 확인해요.</p>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">03 · 최다 주제 바로 풀기</div>
            <p class="muted-note" style="margin-top:6px;">자주 나온 주제를 누르면 해당 기출문제만 모아 바로 풀어요.</p>
          </div>
        </div>
      </section>
    `;
    return;
  }

  // 실제 stats 데이터 계산 (stats에 있는 숫자만 사용)
  const unitRows = Object.entries(stats.units || {}).map(([uid, counts]) => {
    const a = Number(counts?.a) || 0;
    const b = Number(counts?.b) || 0;
    return {
      uid,
      title: unitsById[uid]?.title || uid,
      era: resolveEra(uid),
      a,
      b,
      total: a + b,
    };
  });

  const maxUnitTotal = Math.max(1, ...unitRows.map(r => r.total));
  const totalCounted = unitRows.reduce((acc, r) => acc + r.total, 0);

  // 회차×시대 열지도
  const eraKeys = Object.keys(stats.eras || {});
  const orderedEraKeys = [
    ...ERAS.map(e => e.short).filter(k => eraKeys.includes(k)),
    ...eraKeys.filter(k => !ERAS.some(e => e.short === k)),
  ];
  let maxHeat = 1;
  for (const ek of orderedEraKeys) {
    for (const pid of papers) {
      const v = Number(stats.eras?.[ek]?.[pid]) || 0;
      if (v > maxHeat) maxHeat = v;
    }
  }

  const topics = Array.isArray(stats.topics) ? stats.topics : [];
  const kinds = Object.entries(stats.kinds || {});
  const maxKind = Math.max(1, ...kinds.map(([, v]) => Number(v) || 0));

  let unitSortMode = 'count'; // 'count' | 'order'

  const renderBarsHtml = (mode) => {
    const list = unitRows.slice().sort((x, y) =>
      mode === 'count' ? (y.total - x.total || x.uid.localeCompare(y.uid)) : x.uid.localeCompare(y.uid)
    );
    return list.map(r => {
      const aW = (r.a / maxUnitTotal) * 100;
      const bW = (r.b / maxUnitTotal) * 100;
      return `
        <div class="bar-row">
          <a class="bar-label" href="#/learn/${esc(r.uid)}" title="${esc(r.title)}">${esc(r.title)}</a>
          <div class="bar-track" aria-label="${esc(r.title)} 심화 ${r.a}문항 기본 ${r.b}문항">
            ${r.a > 0 ? `<div class="bar-seg-a" style="width:${aW.toFixed(1)}%" title="심화 ${r.a}문항"></div>` : ''}
            ${r.b > 0 ? `<div class="bar-seg-b" style="width:${bW.toFixed(1)}%" title="기본 ${r.b}문항"></div>` : ''}
          </div>
          <span class="bar-count tnum">${r.total}문항</span>
        </div>`;
    }).join('');
  };

  container.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">자주 나오는 것</h1>
        <p class="page-desc">
          분석된 기출 <strong class="tnum">${papers.length}회분</strong>(총 <strong class="tnum">${totalCounted}문항</strong>)의 실제 집계 결과예요.
        </p>
      </div>
      <div class="chip-row">
        <span class="badge badge-celadon">심화</span>
        <span class="badge badge-gold">기본</span>
      </div>
    </div>

    <!-- 1. 단원별 출제 수 막대 -->
    <section class="section-block panel">
      <div class="section-head">
        <div>
          <h2 class="section-title">단원별 출제 수</h2>
          <p class="section-sub">단원 이름을 누르면 바로 핵심 정리로 이동해요.</p>
        </div>
        <div class="chip-row">
          <button type="button" class="chip is-active" data-sort-bars="count">출제 많은 순</button>
          <button type="button" class="chip" data-sort-bars="order">시대순</button>
        </div>
      </div>
      <div class="bar-list" id="freq-unit-bars">${renderBarsHtml('count')}</div>
    </section>

    <!-- 2. 회차 × 시대 열지도 -->
    <section class="section-block panel">
      <div class="section-head">
        <div>
          <h2 class="section-title">회차 × 시대 열지도</h2>
          <p class="section-sub">색이 진할수록 해당 회차에서 그 시대가 많이 출제되었어요.</p>
        </div>
      </div>
      <div class="table-scroll">
        <table class="heatmap-table">
          <thead>
            <tr>
              <th>시대</th>
              ${papers.map(pid => `<th class="tnum">${parseInt(pid)}<br><small>${pid.endsWith("b") ? "기본" : "심화"}</small></th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${orderedEraKeys.map(ek => `
              <tr>
                <th>${esc(ek)}</th>
                ${papers.map(pid => {
                  const val = Number(stats.eras?.[ek]?.[pid]) || 0;
                  const ratio = val / maxHeat;
                  const alpha = val === 0 ? 0.06 : (0.18 + ratio * 0.72);
                  const textColor = ratio > 0.55 ? '#FFFEFA' : 'var(--ink)';
                  return `<td class="hm-cell" style="background:rgba(27,102,91,${alpha.toFixed(2)});color:${textColor};">${val}</td>`;
                }).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </section>

    <!-- 3. 많이 나온 주제 순위 & 유형 분포 -->
    <section class="grid-2 section-block">
      <div class="panel">
        <div class="section-head">
          <div>
            <h2 class="section-title">많이 나온 주제 순위</h2>
            <p class="section-sub">주제를 누르면 해당 기출문제를 바로 모아 풀 수 있어요.</p>
          </div>
        </div>
        ${topics.length ? `
          <div class="topic-rank-list">
            ${topics.slice(0, 20).map((t, idx) => `
              <button type="button" class="topic-rank-btn"
                data-solve-ids="${esc((t.ids || []).join(','))}"
                data-solve-title="${esc(t.topic)}">
                <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                  <span class="rank-num tnum">${idx + 1}</span>
                  <div style="min-width:0;">
                    <div style="font-weight:700;overflow:hidden;text-overflow:ellipsis;">${esc(t.topic)}</div>
                    ${t.unit ? `<div style="font-size:0.78rem;color:var(--ink-muted);">${esc(unitsById[t.unit]?.title || '')}</div>` : ''}
                  </div>
                </div>
                <span class="badge badge-celadon tnum" style="flex-shrink:0;">${t.count}회 출제 →</span>
              </button>
            `).join('')}
          </div>
        ` : `<p class="muted-note">집계된 주제가 아직 없어요.</p>`}
      </div>

      <div class="panel">
        <div class="section-head">
          <div>
            <h2 class="section-title">문항 유형별 분포</h2>
            <p class="section-sub">사료·유물·지도·연표 등 어떤 형식이 많은지 확인해요.</p>
          </div>
        </div>
        ${kinds.length ? `
          <div class="bar-list">
            ${kinds.map(([k, v]) => `
              <div class="bar-row" style="grid-template-columns:100px 1fr auto;">
                <span style="font-weight:700;">${esc(k)}</span>
                <div class="bar-track">
                  <div class="bar-seg-a" style="width:${((v / maxKind) * 100).toFixed(1)}%"></div>
                </div>
                <span class="bar-count tnum">${v}문항</span>
              </div>
            `).join('')}
          </div>
        ` : `<p class="muted-note">집계된 유형 데이터가 아직 없어요.</p>`}
      </div>
    </section>
  `;

  // 정렬 버튼
  container.querySelectorAll('[data-sort-bars]').forEach(btn => {
    btn.addEventListener('click', () => {
      unitSortMode = btn.dataset.sortBars;
      container.querySelectorAll('[data-sort-bars]').forEach(b => b.classList.toggle('is-active', b.dataset.sortBars === unitSortMode));
      container.querySelector('#freq-unit-bars').innerHTML = renderBarsHtml(unitSortMode);
    });
  });

  // 주제 클릭 -> 해당 문제 ID들 바로 풀기
  container.querySelectorAll('[data-solve-ids]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ids = btn.dataset.solveIds;
      const title = encodeURIComponent(btn.dataset.solveTitle || '빈출 주제');
      location.hash = `#/exam?ids=${encodeURIComponent(ids)}&title=${title}`;
    });
  });
}
