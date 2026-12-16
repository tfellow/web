// 1. 홈 (#/home)
// 다음 시험 D-day(접수 기간 안내), 나의 목표, 오늘의 미션 3개, 이어서 하기, 약한 시대

import { loadProgress, saveProgress, myAttempts, loadPapers } from '../api.js?v=2';
import { ERAS, eraEmblemSvg, eraPatternBgSvg } from '../motifs.js?v=2';
import {
  esc, todayStr, getNextExamStatus, formatKoreanDate, goalCutoff,
  analyzeEraWeakness, levelName, toast,
} from '../ui.js?v=2';

function countDueSrs(srsMap, today) {
  const entries = Object.values(srsMap || {});
  if (!entries.length) return 0;
  return entries.filter(item => !item.due || item.due <= today).length;
}

function getPlanHint(planName, guide, readCount) {
  if (!planName || !guide?.plans) return null;
  const plan = guide.plans.find(p => p.name === planName);
  if (!plan || !plan.steps?.length) return null;
  const ratio = Math.min(0.99, readCount / 24);
  const idx = Math.min(plan.steps.length - 1, Math.floor(ratio * plan.steps.length));
  return { plan, step: plan.steps[idx], idx };
}

export async function renderHome(container, { content, rerender }) {
  const [prog, attempts, papers] = await Promise.all([
    loadProgress(),
    myAttempts(),
    loadPapers(),
  ]);

  const today = todayStr();
  const examStatus = getNextExamStatus(content.schedule);
  const units = content.units || [];
  const unitsById = Object.fromEntries(units.map(u => [u.id, u]));

  const readIds = Object.keys(prog.readUnits || {}).filter(k => prog.readUnits[k]);
  const readCount = readIds.length;
  const nextUnread = units.find(u => !prog.readUnits?.[u.id]) || units[0];
  const dueSrsCount = countDueSrs(prog.srs, today);

  const daily = prog.daily?.date === today
    ? prog.daily
    : { date: today, memoDone: 0, unitDone: 0, quizDone: 0 };

  const planHint = getPlanHint(prog.plan, content.guide, readCount);
  const { weak } = analyzeEraWeakness(attempts, prog.wrongNotes, unitsById);
  const topWeak = weak.slice(0, 3);

  const availPapers = papers.filter(p => p.available);
  const latestAvail = availPapers[0] || null;
  const inProg = prog.inProgressExam;

  // 목표 급수 옵션 (심화 1~3급 / 기본 4~6급)
  const goalOptions = [
    { level: 'a', grade: 1, title: '심화 1급', sub: '80점 이상' },
    { level: 'a', grade: 2, title: '심화 2급', sub: '70점 이상' },
    { level: 'a', grade: 3, title: '심화 3급', sub: '60점 이상' },
    { level: 'b', grade: 4, title: '기본 4급', sub: '80점 이상' },
    { level: 'b', grade: 5, title: '기본 5급', sub: '70점 이상' },
    { level: 'b', grade: 6, title: '기본 6급', sub: '60점 이상' },
  ];

  // 오늘의 미션 3개 구성 (학습 기록 및 선택한 계획에 따라 동적 변화)
  const memoTarget = dueSrsCount > 0 ? Math.min(15, dueSrsCount) : 10;
  const memoDone = daily.memoDone >= memoTarget;
  const unitDone = daily.unitDone >= 1;
  const quizDone = daily.quizDone >= 10;

  const upcoming = examStatus.upcoming;
  const dDayLabel = examStatus.dDay === 0
    ? 'D-DAY'
    : examStatus.dDay > 0
      ? `D-${examStatus.dDay}`
      : '일정 확인';

  container.innerHTML = `
    <section class="home-hero" aria-label="시험 일정과 목표">
      <div class="hero-motif-bg" aria-hidden="true">${eraPatternBgSvg('고려')}</div>
      <div class="hero-grid">
        <div>
          <div class="dday-row">
            <span class="dday-pill tnum">${esc(dDayLabel)}</span>
            <span class="badge badge-celadon">${upcoming ? `제${upcoming.round}회 · ${esc(upcoming.levelLabel)}` : '시험 일정'}</span>
            ${prog.streak?.count > 0 ? `<span class="badge badge-gold tnum">연속 ${prog.streak.count}일째 공부 중</span>` : ''}
          </div>
          <h1 class="hero-headline">
            ${upcoming
              ? `다음 시험은 ${formatKoreanDate(upcoming.date)}(${esc(upcoming.weekday)})이에요`
              : '한국사능력검정 합격 서재에 오신 걸 환영해요'}
          </h1>
          <p class="hero-meta">
            ${upcoming
              ? `제${upcoming.round}회 원서 접수: ${formatKoreanDate(upcoming.regStart)} ~ ${formatKoreanDate(upcoming.regEnd)} (${esc(content.schedule?.registrationHours || '')})`
              : '시험 안내에서 2027년 시험 일정을 확인해 보세요.'}
          </p>

          ${examStatus.regActive ? `
            <div class="reg-banner" role="status">
              <div>
                <strong>지금 제${examStatus.regActive.round}회 접수 기간이에요!</strong>
                <span> (${formatKoreanDate(examStatus.regActive.regStart)} ~ ${formatKoreanDate(examStatus.regActive.regEnd)}, 마지막 날 17:00 마감)</span>
              </div>
              <a class="btn btn-seal btn-sm" href="${esc(content.schedule?.officialUrl || 'https://www.historyexam.go.kr/')}" target="_blank" rel="noopener noreferrer">접수 누리집 가기</a>
            </div>
          ` : (examStatus.nextReg ? `
            <p class="hero-meta" style="margin-top:8px;">
              다음 접수(제${examStatus.nextReg.round}회) 시작까지 <strong class="tnum">${examStatus.nextRegDays}일</strong> 남았어요.
              <a href="#/info" style="text-decoration:underline;margin-left:6px;">전체 일정 보기</a>
            </p>
          ` : '')}
        </div>

        <div class="goal-box">
          <div class="goal-box-head">
            <strong>나의 목표 급수</strong>
            <span class="tnum">합격선 ${goalCutoff(prog.goal.grade)}점 이상</span>
          </div>
          <div class="goal-grade-grid" role="group" aria-label="목표 급수 선택">
            ${goalOptions.map(g => {
              const active = prog.goal.level === g.level && prog.goal.grade === g.grade;
              return `
                <button type="button" class="goal-btn ${active ? 'is-active' : ''}"
                  data-goal-level="${g.level}" data-goal-grade="${g.grade}" aria-pressed="${active}">
                  <span>${g.title}</span>
                  <small>${g.sub}</small>
                </button>`;
            }).join('')}
          </div>
        </div>
      </div>
    </section>

    <!-- 이어서 하기 -->
    <section class="section-block" aria-label="이어서 하기">
      ${inProg ? `
        <div class="resume-strip">
          <div>
            <span class="badge badge-celadon">푸는 중인 시험이 있어요</span>
            <h2 class="section-title" style="margin-top:6px;">
              제${esc(inProg.round || inProg.paperId.replace(/[ab]/, ''))}회 ${levelName(inProg.level)} · ${Object.keys(inProg.picks || {}).length}/50문항 응답
            </h2>
            <p class="section-sub">중간 저장된 위치(${(inProg.currentIdx || 0) + 1}번 문항)에서 그대로 이어 풀 수 있어요.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <a class="btn btn-primary" href="#/exam?resume=1">이어 풀기</a>
            <button type="button" class="btn btn-ghost" id="btn-discard-resume">처음부터</button>
          </div>
        </div>
      ` : `
        <div class="resume-strip">
          <div>
            <span class="badge badge-celadon">이어서 공부하기</span>
            <h2 class="section-title" style="margin-top:6px;">
              ${prog.lastUnit && unitsById[prog.lastUnit]
                ? `최근 본 단원: ${esc(unitsById[prog.lastUnit].title)}`
                : (nextUnread ? `추천 단원: ${esc(nextUnread.title)}` : '핵심 정리 시작하기')}
            </h2>
            <p class="section-sub">
              지금까지 24개 단원 중 <strong class="tnum">${readCount}개</strong>를 읽었어요.
              ${planHint ? ` · 선택한 계획: <strong>${esc(planHint.plan.name)}</strong> (${esc(planHint.step.day)})` : ''}
            </p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <a class="btn btn-primary" href="#/learn/${esc((prog.lastUnit && unitsById[prog.lastUnit]) ? prog.lastUnit : nextUnread.id)}">단원 펼치기</a>
            ${latestAvail ? `<a class="btn btn-secondary" href="#/exam?paper=${esc(latestAvail.id)}&mode=practice">제${latestAvail.round}회 연습 풀기</a>` : ''}
          </div>
        </div>
      `}
    </section>

    <!-- 오늘의 미션 3개 -->
    <section class="section-block" aria-labelledby="h-missions">
      <div class="section-head">
        <div>
          <h2 class="section-title" id="h-missions">오늘의 미션 3개</h2>
          <p class="section-sub">
            ${planHint
              ? `선택한 「${esc(planHint.plan.name)}」 계획(${esc(planHint.step.day)})에 맞춰 오늘 할 일을 골랐어요.`
              : '하루 20분씩 세 가지만 끝내도 실력이 탄탄해져요.'}
          </p>
        </div>
        <a class="btn btn-ghost btn-sm" href="#/info#plans">${planHint ? '학습 계획 바꾸기' : '학습 계획 고르기'}</a>
      </div>

      ${planHint ? `
        <div class="panel panel-accent" style="margin-bottom:14px;padding:14px 18px;">
          <strong style="color:var(--celadon);font-size:0.86rem;">${esc(planHint.plan.name)} · ${esc(planHint.step.day)}</strong>
          <p style="font-size:0.92rem;margin-top:4px;">${esc(planHint.step.todo)}</p>
        </div>
      ` : ''}

      <div class="grid-3">
        <a class="mission-card ${memoDone ? 'is-done' : ''}" href="#/memo?tab=srs">
          <div>
            <div class="mission-top">
              <span class="mission-num">미션 01 · 복습 카드</span>
              <span class="badge ${memoDone ? 'badge-ok' : 'badge-celadon'} tnum">
                ${memoDone ? '완료' : `${Math.min(daily.memoDone, memoTarget)} / ${memoTarget}`}
              </span>
            </div>
            <h3 class="mission-title">
              ${dueSrsCount > 0 ? `오늘 복습할 카드 ${dueSrsCount}장` : '간격 반복 카드 10장 보기'}
            </h3>
            <p class="mission-desc">낱말·왕·문화유산을 1·3·7·14·30일 간격으로 꺼내 기억해요.</p>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${Math.min(100, Math.round((daily.memoDone / memoTarget) * 100))}%"></div></div>
        </a>

        <a class="mission-card ${unitDone ? 'is-done' : ''}" href="#/learn/${esc(nextUnread.id)}">
          <div>
            <div class="mission-top">
              <span class="mission-num">미션 02 · 단원 1개</span>
              <span class="badge ${unitDone ? 'badge-ok' : 'badge-celadon'} tnum">
                ${unitDone ? '완료' : `${Math.min(daily.unitDone, 1)} / 1`}
              </span>
            </div>
            <h3 class="mission-title">${esc(nextUnread.title)}</h3>
            <p class="mission-desc">${esc(nextUnread.oneLine)}</p>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${unitDone ? 100 : 0}%"></div></div>
        </a>

        <a class="mission-card ${quizDone ? 'is-done' : ''}" href="#/exam?quick=10">
          <div>
            <div class="mission-top">
              <span class="mission-num">미션 03 · 기출 10문제</span>
              <span class="badge ${quizDone ? 'badge-ok' : 'badge-celadon'} tnum">
                ${quizDone ? '완료' : `${Math.min(daily.quizDone, 10)} / 10`}
              </span>
            </div>
            <h3 class="mission-title">
              ${topWeak.length ? `${esc(topWeak[0].era.name)} 포함 기출 10문제` : '기출 10문제 빠른 풀기'}
            </h3>
            <p class="mission-desc">실제 기출 이미지로 감각을 익히고 틀린 문제는 오답 노트에 모아요.</p>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${Math.min(100, Math.round((daily.quizDone / 10) * 100))}%"></div></div>
        </a>
      </div>
    </section>

    <!-- 약한 시대 & 바로가기 -->
    <section class="grid-2 section-block">
      <div class="panel">
        <div class="section-head">
          <div>
            <h2 class="section-title">약한 시대 살펴보기</h2>
            <p class="section-sub">기출 오답과 정답률을 바탕으로 먼저 챙길 시대를 알려 드려요.</p>
          </div>
          <a class="btn btn-ghost btn-sm" href="#/wrong">오답 노트</a>
        </div>

        ${topWeak.length ? `
          <div class="weak-era-list">
            ${topWeak.map(item => `
              <div class="weak-era-row era-themed" style="--era-light:${item.era.color};--era-dark:${item.era.darkColor};--era-soft-light:${item.era.soft};--era-soft-dark:${item.era.darkSoft};">
                <div style="color:var(--era-c);flex-shrink:0;">${eraEmblemSvg(item.era, 32)}</div>
                <div class="weak-era-info">
                  <div class="weak-era-name">
                    <span>${esc(item.era.name)}</span>
                    ${item.accuracy !== null ? `<span class="badge badge-seal tnum">정답률 ${item.accuracy}%</span>` : ''}
                  </div>
                  <div class="weak-era-meta">
                    ${item.total > 0 ? `${item.total}문제 중 ${item.correct}개 정답` : '오답 노트에 복습할 문제가 있어요'}
                    ${item.wrongCount > 0 ? ` · 미졸업 오답 ${item.wrongCount}개` : ''}
                  </div>
                </div>
                <a class="btn btn-secondary btn-sm" href="#/learn/${esc(item.era.units[0])}">복습</a>
              </div>
            `).join('')}
          </div>
        ` : `
          <div class="state-box" style="padding:24px 16px;">
            <p class="state-title">아직 약한 시대 데이터가 없어요</p>
            <p class="state-body">기출 10문제만 풀어 봐도 어떤 시대를 먼저 보완하면 좋을지 바로 알려 드릴게요.</p>
            <a class="btn btn-primary btn-sm" href="#/exam?quick=10">기출 10문제 시작</a>
          </div>
        `}
      </div>

      <div class="panel">
        <div class="section-head">
          <div>
            <h2 class="section-title">공부 서재 한눈에</h2>
            <p class="section-sub">지금까지 쌓인 학습 기록이에요.</p>
          </div>
          <a class="btn btn-ghost btn-sm" href="#/me">자세히 보기</a>
        </div>

        <div class="grid-2" style="gap:10px;margin-bottom:14px;">
          <div class="kpi-card" style="padding:14px;">
            <div class="kpi-label">핵심 정리 완료</div>
            <div class="kpi-val tnum">${readCount} <span style="font-size:0.9rem;color:var(--ink-muted);">/ 24</span></div>
          </div>
          <div class="kpi-card" style="padding:14px;">
            <div class="kpi-label">응시 기록</div>
            <div class="kpi-val tnum">${attempts.length}<span style="font-size:0.9rem;color:var(--ink-muted);">회</span></div>
          </div>
          <div class="kpi-card" style="padding:14px;">
            <div class="kpi-label">미졸업 오답</div>
            <div class="kpi-val tnum">${Object.values(prog.wrongNotes || {}).filter(w => !w.graduated).length}<span style="font-size:0.9rem;color:var(--ink-muted);">개</span></div>
          </div>
          <div class="kpi-card" style="padding:14px;">
            <div class="kpi-label">연속 학습일</div>
            <div class="kpi-val tnum">${prog.streak?.count || 0}<span style="font-size:0.9rem;color:var(--ink-muted);">일</span></div>
          </div>
        </div>

        <div class="chip-row">
          <a class="chip" href="#/learn">흐르는 연표 지도</a>
          <a class="chip" href="#/memo?tab=dict">왕·문화유산 사전</a>
          <a class="chip" href="#/freq">자주 나오는 것</a>
          <a class="chip" href="#/info">2027 시험 일정</a>
        </div>
      </div>
    </section>
  `;

  // 목표 급수 선택 핸들러
  container.querySelectorAll('[data-goal-level]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const next = await loadProgress();
      next.goal = {
        level: btn.dataset.goalLevel,
        grade: Number(btn.dataset.goalGrade),
      };
      await saveProgress(next);
      toast(`목표를 ${levelName(next.goal.level)} ${next.goal.grade}급으로 정했어요!`, 'success');
      rerender();
    });
  });

  // 이어 풀기 초기화
  container.querySelector('#btn-discard-resume')?.addEventListener('click', async () => {
    const next = await loadProgress();
    next.inProgressExam = null;
    await saveProgress(next);
    toast('중간 저장을 비웠어요.');
    rerender();
  });
}
