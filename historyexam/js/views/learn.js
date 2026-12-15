// 3. 핵심 정리 (#/learn 및 #/learn/u01~u24)
// 선사~현대 24개 단원 흐르는 연표 지도 + 단원 상세(한눈에·핵심·낱말·시험포인트·함정 뒤집기·외우는 방법·이 단원 기출 풀기)

import { loadProgress, saveProgress } from '../api.js?v=1';
import { ERAS, resolveEra, eraEmblemSvg, eraPatternBgSvg } from '../motifs.js?v=1';
import { esc, recordStudyActivity, toast } from '../ui.js?v=1';

function eraStyleAttr(era) {
  return `style="--era-light:${era.color};--era-dark:${era.darkColor};--era-soft-light:${era.soft};--era-soft-dark:${era.darkSoft};"`;
}

async function renderLearnMap(container, units, prog) {
  const readMap = prog.readUnits || {};
  const readCount = units.filter(u => readMap[u.id]).length;
  const pct = Math.round((readCount / Math.max(1, units.length)) * 100);

  container.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">핵심 정리 · 흐르는 연표 지도</h1>
        <p class="page-desc">선사 시대부터 현대까지 24개 단원을 시대의 물줄기 따라 차근차근 읽어 보세요.</p>
      </div>
      <div style="min-width:190px;">
        <div style="display:flex;justify-content:space-between;font-size:0.84rem;font-weight:700;margin-bottom:5px;">
          <span>전체 읽기 진도</span>
          <span class="tnum" style="color:var(--celadon);">${readCount} / ${units.length} (${pct}%)</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
      </div>
    </div>

    <section class="section-block" style="display:flex;flex-direction:column;gap:12px;">
      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
        <div style="flex:1 1 240px;">
          <label for="learn-search" class="skip-link">단원·낱말 검색</label>
          <input type="search" id="learn-search" class="input" placeholder="단원 제목이나 핵심 낱말로 찾아보세요 (예: 광개토대왕, 대동법, 3·1 운동)">
        </div>
        <button type="button" class="chip" id="btn-filter-unread" aria-pressed="false">안 읽은 단원만 보기</button>
      </div>

      <div class="chip-row" aria-label="시대 바로 가기">
        ${ERAS.map(era => `
          <button type="button" class="chip" data-jump-era="${era.id}">${esc(era.short)}</button>
        `).join('')}
      </div>
    </section>

    <div class="timeline-map" id="timeline-map">
      ${ERAS.map((era, eraIdx) => {
        const eraUnits = units.filter(u => resolveEra(u.id).id === era.id);
        const eraRead = eraUnits.filter(u => readMap[u.id]).length;
        return `
          <section class="era-river-section era-themed" id="era-${era.id}" data-era-sec="${era.id}" ${eraStyleAttr(era)} style="--era-light:${era.color};--era-dark:${era.darkColor};--era-soft-light:${era.soft};--era-soft-dark:${era.darkSoft};animation-delay:${eraIdx * 35}ms;">
            <span class="era-river-node" aria-hidden="true"></span>
            <div class="era-river-head">
              ${eraPatternBgSvg(era)}
              <div class="era-river-title-wrap">
                ${eraEmblemSvg(era, 32)}
                <div>
                  <h2 class="era-river-title">${esc(era.name)}</h2>
                  <p class="era-river-period">${esc(era.period)} · ${esc(era.motifName)}</p>
                </div>
              </div>
              <span class="badge tnum" style="position:relative;background:var(--surface);">${eraRead}/${eraUnits.length} 읽음</span>
            </div>
            <div class="era-unit-list">
              ${eraUnits.map(u => {
                const isRead = Boolean(readMap[u.id]);
                const searchBlob = [u.title, u.oneLine, ...(u.keywords || []).map(k => k.w)].join(' ').toLowerCase();
                return `
                  <a class="unit-tile ${isRead ? 'is-read' : ''}" href="#/learn/${esc(u.id)}"
                    data-unit-search="${esc(searchBlob)}" data-unit-read="${isRead ? '1' : '0'}">
                    <div style="min-width:0;">
                      <div class="unit-code tnum">${Number(u.id.slice(1))}단원</div>
                      <div class="unit-tile-title">${esc(u.title)}</div>
                      <p class="unit-tile-one">${esc(u.oneLine)}</p>
                    </div>
                    <span class="badge ${isRead ? 'badge-ok' : ''}" style="flex-shrink:0;">
                      ${isRead ? '읽음 ✓' : '읽기 →'}
                    </span>
                  </a>`;
              }).join('')}
            </div>
          </section>`;
      }).join('')}
    </div>
    <p id="learn-empty-search" class="muted-note" style="margin-top:16px;text-align:center;" hidden>조건에 맞는 단원이 없어요.</p>
  `;

  // 시대 바로 가기 스크롤
  container.querySelectorAll('[data-jump-era]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = container.querySelector(`#era-${btn.dataset.jumpEra}`);
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // 검색 & 안 읽은 단원 필터
  const searchInput = container.querySelector('#learn-search');
  const unreadBtn = container.querySelector('#btn-filter-unread');
  let onlyUnread = false;

  const applyFilter = () => {
    const q = (searchInput.value || '').trim().toLowerCase();
    let totalVisible = 0;
    container.querySelectorAll('[data-era-sec]').forEach(sec => {
      let secVisible = 0;
      sec.querySelectorAll('.unit-tile').forEach(tile => {
        const matchText = !q || tile.dataset.unitSearch.includes(q);
        const matchUnread = !onlyUnread || tile.dataset.unitRead === '0';
        const show = matchText && matchUnread;
        tile.hidden = !show;
        if (show) secVisible++;
      });
      sec.hidden = secVisible === 0;
      totalVisible += secVisible;
    });
    container.querySelector('#learn-empty-search').hidden = totalVisible > 0;
  };

  searchInput.addEventListener('input', applyFilter);
  unreadBtn.addEventListener('click', () => {
    onlyUnread = !onlyUnread;
    unreadBtn.classList.toggle('is-active', onlyUnread);
    unreadBtn.setAttribute('aria-pressed', String(onlyUnread));
    applyFilter();
  });
}

async function renderUnitDetail(container, unit, units, prog, rerender) {
  const era = resolveEra(unit.id);
  const idx = units.findIndex(u => u.id === unit.id);
  const prevUnit = idx > 0 ? units[idx - 1] : null;
  const nextUnit = idx < units.length - 1 ? units[idx + 1] : null;
  const isRead = Boolean(prog.readUnits?.[unit.id]);

  // 최근 본 단원 기억
  if (prog.lastUnit !== unit.id) {
    prog.lastUnit = unit.id;
    saveProgress(prog);
  }

  container.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;flex-wrap:wrap;">
      <a class="btn btn-ghost btn-sm" href="#/learn">← 전체 연표 지도</a>
      <span class="era-tag era-themed" ${eraStyleAttr(era)}>${eraEmblemSvg(era, 18)} ${esc(era.name)} · ${Number(unit.id.slice(1))}단원</span>
    </div>

    <section class="unit-banner era-themed" ${eraStyleAttr(era)}>
      ${eraPatternBgSvg(era)}
      <div class="unit-banner-inner">
        <span style="font-size:0.8rem;font-weight:800;letter-spacing:0.06em;">${esc(era.name)} · ${esc(era.period)}</span>
        <h1>${esc(unit.title)}</h1>
        <p class="unit-banner-one">${esc(unit.oneLine)}</p>
        <div class="unit-banner-actions">
          <button type="button" class="btn ${isRead ? 'btn-secondary' : 'btn-primary'}" id="btn-toggle-read" aria-pressed="${isRead}">
            ${isRead ? '읽었어요 ✓ (표시 취소)' : '이 단원 읽었어요 표시'}
          </button>
          <a class="btn btn-secondary" href="#/exam?unit=${esc(unit.id)}">이 단원 기출 풀기 →</a>
        </div>
      </div>
    </section>

    <div class="chip-row section-block" aria-label="단원 구성 바로 가기">
      <button type="button" class="chip" data-sec-jump="sec-glance">한눈에</button>
      <button type="button" class="chip" data-sec-jump="sec-core">핵심</button>
      <button type="button" class="chip" data-sec-jump="sec-keywords">낱말 (${(unit.keywords || []).length})</button>
      <button type="button" class="chip" data-sec-jump="sec-focus">시험 포인트</button>
      <button type="button" class="chip" data-sec-jump="sec-traps">함정 (${(unit.traps || []).length})</button>
      <button type="button" class="chip" data-sec-jump="sec-memory">외우는 방법</button>
    </div>

    <!-- 1. 한눈에 (한 줄 + 연표) -->
    <section class="section-block panel era-themed" id="sec-glance" ${eraStyleAttr(era)}>
      <h2 class="section-title" style="margin-bottom:10px;">한눈에 보기</h2>
      <p style="font-size:1rem;font-weight:600;color:var(--ink);margin-bottom:16px;">${esc(unit.oneLine)}</p>
      <div class="unit-timeline-strip">
        ${(unit.timeline || []).map(t => `
          <div class="ut-item">
            <span class="ut-year">${esc(t.y)}</span>
            <span>${esc(t.e)}</span>
          </div>
        `).join('')}
      </div>
    </section>

    <!-- 2. 핵심 -->
    <section class="section-block" id="sec-core">
      <div class="section-head">
        <h2 class="section-title">핵심 흐름</h2>
        <span class="section-sub">큰 줄기를 잡고 세부 사건을 붙여 보세요.</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:12px;">
        ${(unit.core || []).map(c => `
          <article class="core-card">
            <h3>${esc(c.h)}</h3>
            <ul class="core-points">
              ${(c.points || []).map(pt => `<li>${esc(pt)}</li>`).join('')}
            </ul>
          </article>
        `).join('')}
      </div>
    </section>

    <!-- 3. 낱말 -->
    <section class="section-block" id="sec-keywords">
      <div class="section-head">
        <div>
          <h2 class="section-title">핵심 낱말</h2>
          <p class="section-sub">뜻을 가린 뒤 카드를 눌러 스스로 확인해 볼 수 있어요.</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-blur-defs" aria-pressed="false">뜻 가리고 확인하기</button>
      </div>
      <div class="kw-grid" id="kw-grid">
        ${(unit.keywords || []).map(k => `
          <button type="button" class="kw-card" data-kw-card>
            <span class="kw-word">${esc(k.w)}</span>
            <span class="kw-def">${esc(k.d)}</span>
          </button>
        `).join('')}
      </div>
    </section>

    <!-- 4. 시험 포인트 -->
    <section class="section-block panel panel-accent" id="sec-focus">
      <h2 class="section-title" style="margin-bottom:12px;">시험에서 자주 묻는 포인트</h2>
      <ol class="core-points" style="color:var(--ink);">
        ${(unit.examFocus || []).map(f => `<li><strong>${esc(f)}</strong></li>`).join('')}
      </ol>
    </section>

    <!-- 5. 함정 (틀린 말 → 바른 말, 누르면 뒤집힘) -->
    <section class="section-block" id="sec-traps">
      <div class="section-head">
        <div>
          <h2 class="section-title">자주 속는 함정 카드</h2>
          <p class="section-sub">카드를 누르면 틀린 말이 바른 말로 뒤집혀요.</p>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" id="btn-flip-all-traps">모두 뒤집기</button>
      </div>
      <div class="trap-grid">
        ${(unit.traps || []).map(t => `
          <button type="button" class="flip-card" data-trap-card aria-pressed="false">
            <span class="flip-inner">
              <span class="flip-face flip-front">
                <span class="flip-label">함정 · 틀린 말 ✕</span>
                <span class="flip-main">${esc(t.wrong)}</span>
                <span class="flip-hint">눌러서 바른 말 확인하기 ↻</span>
              </span>
              <span class="flip-face flip-back">
                <span class="flip-label">바른 말 ○</span>
                <span class="flip-main">${esc(t.right)}</span>
                <span class="flip-why">${esc(t.why)}</span>
              </span>
            </span>
          </button>
        `).join('')}
      </div>
    </section>

    <!-- 6. 외우는 방법 -->
    <section class="section-block" id="sec-memory">
      <div class="section-head">
        <h2 class="section-title">오래 남는 외우는 방법</h2>
      </div>
      <div class="grid-2">
        ${(unit.memory || []).map(m => `
          <article class="memory-card">
            <h3 style="font-size:1.05rem;">${esc(m.title)}</h3>
            <p style="font-size:0.9rem;color:var(--ink-2);">${esc(m.how)}</p>
            <div class="memory-example">${esc(m.example)}</div>
          </article>
        `).join('')}
      </div>
    </section>

    <!-- 하단 행동 & 이전/다음 단원 -->
    <section class="panel" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${prevUnit ? `<a class="btn btn-ghost" href="#/learn/${esc(prevUnit.id)}">← 이전 단원</a>` : ''}
        ${nextUnit ? `<a class="btn btn-ghost" href="#/learn/${esc(nextUnit.id)}">다음 단원 →</a>` : ''}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${!isRead ? `<button type="button" class="btn btn-secondary" id="btn-mark-read-bottom">다 읽었어요 ✓</button>` : ''}
        <a class="btn btn-primary" href="#/exam?unit=${esc(unit.id)}">이 단원 기출 풀기</a>
      </div>
    </section>
  `;

  // 섹션 스크롤
  container.querySelectorAll('[data-sec-jump]').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelector(`#${btn.dataset.secJump}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // 읽었어요 토글
  const toggleRead = async () => {
    const cur = await loadProgress();
    const nowRead = !cur.readUnits?.[unit.id];
    cur.readUnits = cur.readUnits || {};
    cur.readUnits[unit.id] = nowRead;
    cur.lastUnit = unit.id;
    await saveProgress(cur);
    if (nowRead) {
      await recordStudyActivity({ unit: 1 });
      toast(`「${unit.title}」 읽음 표시를 남겼어요!`, 'success');
    } else {
      toast('읽음 표시를 취소했어요.');
    }
    rerender();
  };
  container.querySelector('#btn-toggle-read')?.addEventListener('click', toggleRead);
  container.querySelector('#btn-mark-read-bottom')?.addEventListener('click', toggleRead);

  // 낱말 뜻 가리기 토글
  let blurMode = false;
  const blurBtn = container.querySelector('#btn-blur-defs');
  blurBtn?.addEventListener('click', () => {
    blurMode = !blurMode;
    blurBtn.setAttribute('aria-pressed', String(blurMode));
    blurBtn.textContent = blurMode ? '뜻 모두 보이기' : '뜻 가리고 확인하기';
    container.querySelectorAll('[data-kw-card]').forEach(c => {
      c.classList.toggle('is-hidden-def', blurMode);
    });
  });
  container.querySelectorAll('[data-kw-card]').forEach(c => {
    c.addEventListener('click', () => {
      if (blurMode) c.classList.toggle('is-hidden-def');
    });
  });

  // 함정 카드 뒤집기
  const trapCards = Array.from(container.querySelectorAll('[data-trap-card]'));
  trapCards.forEach(card => {
    card.addEventListener('click', () => {
      const next = !card.classList.contains('is-flipped');
      card.classList.toggle('is-flipped', next);
      card.setAttribute('aria-pressed', String(next));
    });
  });

  let allFlipped = false;
  const flipAllBtn = container.querySelector('#btn-flip-all-traps');
  flipAllBtn?.addEventListener('click', () => {
    allFlipped = !allFlipped;
    flipAllBtn.textContent = allFlipped ? '모두 함정으로 접기' : '모두 뒤집기';
    trapCards.forEach(card => {
      card.classList.toggle('is-flipped', allFlipped);
      card.setAttribute('aria-pressed', String(allFlipped));
    });
  });
}

export async function renderLearn(container, { param, content, rerender }) {
  const prog = await loadProgress();
  const units = content.units || [];
  if (param) {
    const unit = units.find(u => u.id === param);
    if (unit) {
      await renderUnitDetail(container, unit, units, prog, rerender);
      return;
    }
  }
  await renderLearnMap(container, units, prog);
}
