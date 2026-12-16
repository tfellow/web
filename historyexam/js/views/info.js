// 2. 시험 안내 (#/info)
// 시험 구조·급수·준비물·일정표·활용처, 공략(strategy), 학습 계획(plans→홈 미션 반영), FAQ, 공식 누리집 링크 및 기간 한정 개편 안내

import { loadProgress, saveProgress } from '../api.js?v=2';
import { esc, todayStr, formatKoreanDate, getNextExamStatus, toast } from '../ui.js?v=2';

export async function renderInfo(container, { content, rerender }) {
  const prog = await loadProgress();
  const schedule = content.schedule || {};
  const guide = content.guide || {};
  const today = todayStr();
  const status = getNextExamStatus(schedule);

  // 2026-12-21 종료, 12-28 새로 개통 안내는 2027-01-10까지만 표시
  const showRenewalNotice = Boolean(
    schedule.siteRenewalNotice && today <= (schedule.siteRenewalNotice.showUntil || '2027-01-10')
  );

  container.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">시험 안내 & 합격 공략</h1>
        <p class="page-desc">처음 응시해도 헷갈리지 않게 시험 구조, 2027년 일정, 준비물, 공부 계획을 한곳에 모았어요.</p>
      </div>
      <a class="btn btn-primary" href="${esc(schedule.officialUrl || 'https://www.historyexam.go.kr/')}" target="_blank" rel="noopener noreferrer">
        공식 누리집 바로 가기 ↗
      </a>
    </div>

    ${showRenewalNotice ? `
      <div class="notice-renewal" role="note">
        <div>
          <strong>공식 누리집 개편 안내 (2027년 1월 10일까지 표시)</strong>
          <p style="font-size:0.9rem;margin-top:3px;">${esc(schedule.siteRenewalNotice.message)}</p>
        </div>
        <a class="btn btn-secondary btn-sm" href="${esc(schedule.officialUrl)}" target="_blank" rel="noopener noreferrer">누리집 확인</a>
      </div>
    ` : ''}

    <!-- 시험 구조 & 급수 기준 -->
    <section class="section-block grid-2">
      <div class="panel">
        <h2 class="section-title" style="margin-bottom:12px;">심화 · 기본 시험 구조</h2>
        <div class="table-scroll">
          <table class="data-table" style="min-width:340px;">
            <thead>
              <tr><th>구분</th><th>심화 (1·2·3급)</th><th>기본 (4·5·6급)</th></tr>
            </thead>
            <tbody>
              <tr><th>문항 · 유형</th><td>50문항 · 5지선다</td><td>50문항 · 4지선다</td></tr>
              <tr><th>시험 시간</th><td>80분 (10:30~11:50)</td><td>70분 (10:30~11:40)</td></tr>
              <tr><th>만점</th><td>100점 (1·2·3점 차등)</td><td>100점 (1·2·3점 차등)</td></tr>
              <tr><th>응시료</th><td class="tnum">27,000원</td><td class="tnum">22,000원</td></tr>
              <tr><th>출제 범위</th><td colspan="2">선사 시대 ~ 대한민국 현대사 전 범위</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="panel">
        <h2 class="section-title" style="margin-bottom:12px;">급수 판정 기준 (절대평가)</h2>
        <div class="table-scroll">
          <table class="data-table" style="min-width:320px;">
            <thead>
              <tr><th>점수 구간</th><th>심화 취득 급수</th><th>기본 취득 급수</th></tr>
            </thead>
            <tbody>
              <tr><th class="tnum">80점 이상</th><td><span class="badge badge-celadon">1급</span></td><td><span class="badge badge-celadon">4급</span></td></tr>
              <tr><th class="tnum">70점 ~ 79점</th><td><span class="badge badge-ok">2급</span></td><td><span class="badge badge-ok">5급</span></td></tr>
              <tr><th class="tnum">60점 ~ 69점</th><td><span class="badge badge-gold">3급</span></td><td><span class="badge badge-gold">6급</span></td></tr>
              <tr><th class="tnum">60점 미만</th><td colspan="2" style="color:var(--ink-muted);">아쉽지만 불합격 — 다시 도전해요!</td></tr>
            </tbody>
          </table>
        </div>
        <p class="muted-note" style="margin-top:10px;">
          주관: 국사편찬위원회 · 같은 회차에 심화와 기본을 동시에 접수할 수 없어요.
        </p>
      </div>
    </section>

    <!-- 시험 당일 시간표 · 준비물 · 활용처 -->
    <section class="section-block grid-3">
      <div class="panel">
        <h3 class="section-title" style="margin-bottom:8px;">시험 당일 시간표</h3>
        <ul class="core-points">
          <li><strong>10:00</strong> 시험실 입실 및 오리엔테이션</li>
          <li><strong>10:30</strong> 시험 시작</li>
          <li><strong>11:40</strong> 기본 시험 종료 (70분)</li>
          <li><strong>11:50</strong> 심화 시험 종료 (80분)</li>
        </ul>
      </div>
      <div class="panel">
        <h3 class="section-title" style="margin-bottom:8px;">준비물 & 주의 사항</h3>
        <ul class="core-points">
          <li><strong>필수 지참</strong>: 수험표, 규정 신분증</li>
          <li><strong>개인 필기구 반입 불가</strong>: 컴퓨터용 수성 사인펜과 수정테이프는 시험장에서 나눠 줘요.</li>
          <li>전자기기(휴대전화·스마트워치 등)는 전원을 완전히 끄고 가방에 넣어야 해요.</li>
        </ul>
      </div>
      <div class="panel">
        <h3 class="section-title" style="margin-bottom:8px;">어디에 활용되나요?</h3>
        <ul class="core-points">
          <li>국가·지방직 공무원 5·7급 및 외교관 후보자 시험 한국사 과목 대체</li>
          <li>교원 임용시험 응시 자격(3급 이상)</li>
          <li>일부 공기업·군무원·대학 수시/졸업 요건 가산점 및 자격 인정</li>
        </ul>
      </div>
    </section>

    <!-- 2027년 시험 일정표 -->
    <section class="section-block">
      <div class="section-head">
        <div>
          <h2 class="section-title">2027년 시험 일정표</h2>
          <p class="section-sub">${esc(schedule.registrationHours || '접수 첫날 10:00 ~ 마지막 날 17:00')}</p>
        </div>
      </div>
      <div class="table-scroll">
        <table class="data-table">
          <thead>
            <tr>
              <th>회차</th>
              <th>시험일</th>
              <th>시행 급수</th>
              <th>원서 접수 기간</th>
              <th>상태</th>
            </tr>
          </thead>
          <tbody>
            ${(schedule.rounds || []).map(r => {
              const isReg = today >= r.regStart && today <= r.regEnd;
              const isPast = today > r.date;
              const isNext = status.upcoming && status.upcoming.round === r.round;
              const badge = isReg
                ? '<span class="badge badge-seal">접수 중</span>'
                : isPast
                  ? '<span class="badge">종료</span>'
                  : isNext
                    ? '<span class="badge badge-celadon">다음 시험</span>'
                    : '<span class="badge">예정</span>';
              return `
                <tr>
                  <td><strong>제${r.round}회</strong></td>
                  <td class="tnum">${formatKoreanDate(r.date)} (${esc(r.weekday)})</td>
                  <td>${esc(r.levelLabel)}</td>
                  <td class="tnum">${formatKoreanDate(r.regStart)} ~ ${formatKoreanDate(r.regEnd)}</td>
                  <td>${badge}</td>
                </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </section>

    <!-- 학습 계획 (고르면 홈 미션에 반영!) -->
    <section class="section-block" id="plans">
      <div class="section-head">
        <div>
          <h2 class="section-title">나에게 맞는 학습 계획 고르기</h2>
          <p class="section-sub">계획을 고르면 홈 화면의 「오늘의 미션」에 바로 반영돼요.</p>
        </div>
        ${prog.plan ? `<button type="button" class="btn btn-ghost btn-sm" id="btn-clear-plan">계획 선택 해제</button>` : ''}
      </div>
      <div class="grid-3">
        ${(guide.plans || []).map(plan => {
          const selected = prog.plan === plan.name;
          return `
            <article class="plan-card ${selected ? 'is-selected' : ''}">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                <h3 style="font-size:1.15rem;">${esc(plan.name)}</h3>
                ${selected ? '<span class="badge badge-celadon">적용 중</span>' : ''}
              </div>
              <ul class="plan-steps">
                ${(plan.steps || []).map(st => `
                  <li>
                    <strong>${esc(st.day)}</strong>
                    <span>${esc(st.todo)}</span>
                  </li>
                `).join('')}
              </ul>
              <button type="button" class="btn ${selected ? 'btn-secondary' : 'btn-primary'}"
                data-pick-plan="${esc(plan.name)}" style="margin-top:auto;">
                ${selected ? '현재 홈 미션에 반영 중' : '이 계획으로 홈 미션 설정'}
              </button>
            </article>`;
        }).join('')}
      </div>
    </section>

    <!-- 시험 공략 (strategy) & 공부법 (method) -->
    <section class="section-block">
      <div class="tabs-bar" role="tablist" aria-label="공략과 공부법">
        <button type="button" class="tab-btn is-active" role="tab" aria-selected="true" data-info-tab="strategy">
          실전 공략 (${(guide.strategy || []).length})
        </button>
        <button type="button" class="tab-btn" role="tab" aria-selected="false" data-info-tab="method">
          기억에 남는 공부법 (${(guide.method || []).length})
        </button>
      </div>

      <div id="info-tab-strategy" class="grid-2">
        ${(guide.strategy || []).map((s, idx) => `
          <article class="panel">
            <span class="badge badge-celadon tnum" style="margin-bottom:8px;">공략 ${String(idx + 1).padStart(2, '0')}</span>
            <h3 style="font-size:1.05rem;margin-bottom:8px;">${esc(s.title)}</h3>
            <p style="font-size:0.93rem;color:var(--ink-2);">${esc(s.body)}</p>
          </article>
        `).join('')}
      </div>

      <div id="info-tab-method" class="grid-2" hidden>
        ${(guide.method || []).map((m, idx) => `
          <article class="panel">
            <span class="badge badge-gold tnum" style="margin-bottom:8px;">공부법 ${String(idx + 1).padStart(2, '0')}</span>
            <h3 style="font-size:1.05rem;margin-bottom:8px;">${esc(m.title)}</h3>
            <p style="font-size:0.93rem;color:var(--ink-2);">${esc(m.body)}</p>
          </article>
        `).join('')}
      </div>
    </section>

    <!-- 자주 묻는 질문 (FAQ) -->
    <section class="section-block">
      <div class="section-head">
        <div>
          <h2 class="section-title">자주 묻는 질문 (FAQ)</h2>
          <p class="section-sub">궁금한 낱말로 빠르게 찾아볼 수도 있어요.</p>
        </div>
        <div style="width:min(280px, 100%);">
          <label for="faq-search" class="skip-link">FAQ 검색</label>
          <input type="search" id="faq-search" class="input" placeholder="예: 유효기간, 신분증, 사인펜…">
        </div>
      </div>

      <div class="faq-list" id="faq-list">
        ${(guide.faq || []).map(f => `
          <details class="faq-item" data-faq-text="${esc((f.q + ' ' + f.a).toLowerCase())}">
            <summary>${esc(f.q)}</summary>
            <div class="faq-answer">${esc(f.a)}</div>
          </details>
        `).join('')}
      </div>
      <p id="faq-empty" class="muted-note" style="margin-top:12px;" hidden>검색한 말과 맞는 질문이 없어요.</p>
    </section>
  `;

  // 계획 선택
  container.querySelectorAll('[data-pick-plan]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const next = await loadProgress();
      next.plan = btn.dataset.pickPlan;
      await saveProgress(next);
      toast(`「${next.plan}」 계획을 홈 미션에 반영했어요!`, 'success');
      rerender();
    });
  });

  container.querySelector('#btn-clear-plan')?.addEventListener('click', async () => {
    const next = await loadProgress();
    next.plan = null;
    await saveProgress(next);
    toast('학습 계획 선택을 해제했어요.');
    rerender();
  });

  // 공략 / 공부법 탭 전환
  container.querySelectorAll('[data-info-tab]').forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.infoTab;
      container.querySelectorAll('[data-info-tab]').forEach(t => {
        const active = t.dataset.infoTab === target;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      container.querySelector('#info-tab-strategy').hidden = target !== 'strategy';
      container.querySelector('#info-tab-method').hidden = target !== 'method';
    });
  });

  // FAQ 검색
  const faqInput = container.querySelector('#faq-search');
  faqInput?.addEventListener('input', () => {
    const q = faqInput.value.trim().toLowerCase();
    let shown = 0;
    container.querySelectorAll('#faq-list .faq-item').forEach(el => {
      const match = !q || el.dataset.faqText.includes(q);
      el.hidden = !match;
      if (match) shown++;
    });
    container.querySelector('#faq-empty').hidden = shown > 0;
  });
}
