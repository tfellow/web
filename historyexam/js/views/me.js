// 8. 나의 기록 (#/me)
// 점수 변화 그래프, 시대별 실력, 연속 학습일(캘린더), 배지, 응시 이력

import { myAttempts, loadProgress } from '../api.js?v=2';
import { eraEmblemSvg } from '../motifs.js?v=2';
import {
  esc, todayStr, formatKoreanDate, formatKoreanDuration,
  gradeLabel, levelName, analyzeEraWeakness, BADGE_DEFS, renderEmpty, paperName,
} from '../ui.js?v=2';

function renderScoreChartSvg(attempts) {
  const ordered = attempts.slice().reverse().slice(-14); // 최근 14회 시간순
  const W = 680;
  const H = 220;
  const padL = 40;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  const yOf = (score) => padT + innerH - (Math.max(0, Math.min(100, score)) / 100) * innerH;
  const xOf = (i) => ordered.length === 1
    ? padL + innerW / 2
    : padL + (i / (ordered.length - 1)) * innerW;

  const points = ordered.map((a, i) => ({ x: xOf(i), y: yOf(a.score), a }));
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${points[points.length - 1].x.toFixed(1)},${(padT + innerH).toFixed(1)} L${points[0].x.toFixed(1)},${(padT + innerH).toFixed(1)} Z`;

  return `
    <div class="chart-wrap">
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="최근 응시 점수 변화 그래프">
        ${[0, 60, 70, 80, 100].map(v => {
          const y = yOf(v);
          const isCut = v === 60 || v === 70 || v === 80;
          return `
            <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}"
              stroke="${isCut ? 'var(--celadon)' : 'var(--line)'}"
              stroke-dasharray="${isCut ? '4 4' : ''}" stroke-opacity="${isCut ? '0.45' : '0.8'}"/>
            <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="var(--ink-muted)">${v}</text>`;
        }).join('')}
        ${ordered.length > 1 ? `<path d="${areaPath}" fill="var(--celadon)" fill-opacity="0.12"/>` : ''}
        ${ordered.length > 1 ? `<path d="${linePath}" fill="none" stroke="var(--celadon)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
        ${points.map(p => `
          <g>
            <circle cx="${p.x}" cy="${p.y}" r="5.5" fill="var(--surface)" stroke="var(--celadon)" stroke-width="2.8"/>
            <text x="${p.x}" y="${p.y - 10}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink)">${p.a.score}점</text>
            <text x="${p.x}" y="${H - 10}" text-anchor="middle" font-size="10.5" fill="var(--ink-muted)">${esc(p.a.paper ? `${parseInt(p.a.paper)}회` : formatKoreanDate(p.a.at).slice(5))}</text>
          </g>
        `).join('')}
      </svg>
    </div>`;
}

function buildLast28Days(doneDays = []) {
  const doneSet = new Set(doneDays);
  const out = [];
  const now = new Date();
  for (let i = 27; i >= 0; i--) {
    const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const ymd = todayStr(dt);
    out.push({ ymd, day: dt.getDate(), done: doneSet.has(ymd) });
  }
  return out;
}

export async function renderMe(container, { content }) {
  const [attempts, prog] = await Promise.all([
    myAttempts(),
    loadProgress(),
  ]);

  const unitsById = Object.fromEntries((content.units || []).map(u => [u.id, u]));
  const readCount = Object.values(prog.readUnits || {}).filter(Boolean).length;
  const exams = attempts.filter(a => a.mode === 'exam');
  const bestScore = exams.length ? Math.max(...exams.map(a => a.score || 0)) : null;
  const bestAtt = exams.find(a => a.score === bestScore) || null;
  const gradCount = Object.values(prog.wrongNotes || {}).filter(w => w.graduated).length;

  const { rows: eraRows } = analyzeEraWeakness(attempts, prog.wrongNotes, unitsById);
  const calDays = buildLast28Days(prog.streak?.days || []);
  const unlockedCount = BADGE_DEFS.filter(b => prog.badges?.[b.id]).length;

  container.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">나의 기록</h1>
        <p class="page-desc">차곡차곡 쌓인 점수와 연속 학습일, 모은 배지를 한눈에 살펴봐요.</p>
      </div>
      <a class="btn btn-primary" href="#/exam">새 기출 도전하기 →</a>
    </div>

    <section class="stat-kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">최고 점수</div>
        <div class="kpi-val">${bestScore !== null ? `${bestScore}점` : '—'}</div>
        <div class="muted-note">${bestAtt ? `${levelName(bestAtt.level)} ${gradeLabel(bestAtt.grade)}` : '실전 모드로 풀면 나와요'}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">연속 학습일</div>
        <div class="kpi-val">${prog.streak?.count || 0}일</div>
        <div class="muted-note">최고 기록 ${prog.streak?.best || 0}일</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">핵심 정리 완독</div>
        <div class="kpi-val">${readCount} / 24</div>
        <div class="muted-note">${Math.round((readCount / 24) * 100)}% 완료</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">모은 배지 · 오답 졸업</div>
        <div class="kpi-val">${unlockedCount} / ${BADGE_DEFS.length}</div>
        <div class="muted-note">오답 졸업 ${gradCount}문항</div>
      </div>
    </section>

    <!-- 점수 변화 그래프 -->
    <section class="section-block panel">
      <div class="section-head">
        <div>
          <h2 class="section-title">점수 변화 그래프</h2>
          <p class="section-sub">점선은 60점(3·6급), 70점(2·5급), 80점(1·4급) 합격 기준선이에요.</p>
        </div>
      </div>
      ${exams.length ? renderScoreChartSvg(exams) : renderEmpty({
        title: '아직 점수 그래프가 비어 있어요',
        body: '실전 모드로 한 회를 끝까지 풀면 점수가 그래프로 그려져요.',
        actionLabel: '기출문제 고르기',
        actionHref: '#/exam',
      })}
    </section>

    <!-- 시대별 실력 & 최근 28일 학습 달력 -->
    <section class="grid-2 section-block">
      <div class="panel">
        <h2 class="section-title" style="margin-bottom:6px;">시대별 실력</h2>
        <p class="muted-note" style="margin-bottom:14px;">10개 시대의 정답률을 확인해 약한 시대를 보강해요.</p>
        <div class="bar-list">
          ${eraRows.map(r => `
            <div class="bar-row" style="grid-template-columns:130px 1fr auto;">
              <span style="display:inline-flex;align-items:center;gap:6px;font-weight:700;color:${r.era.color};">
                ${eraEmblemSvg(r.era, 18)}
                <span style="color:var(--ink);">${esc(r.era.short)}</span>
              </span>
              <div class="bar-track">
                <div class="bar-seg-a" style="width:${r.accuracy ?? 0}%;background:${r.era.color};"></div>
              </div>
              <span class="bar-count tnum">${r.accuracy !== null ? `${r.accuracy}%` : '미응시'}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="panel">
        <h2 class="section-title" style="margin-bottom:6px;">최근 28일 공부 발자취</h2>
        <p class="muted-note" style="margin-bottom:10px;">하루에 카드 한 장, 단원 하나만 봐도 초록 비색 도장이 채워져요.</p>
        <div class="cal-grid" aria-label="최근 28일 학습 여부">
          ${calDays.map(d => `
            <div class="cal-day ${d.done ? 'is-done' : ''}" title="${d.ymd}${d.done ? ' 학습 완료' : ''}">${d.day}</div>
          `).join('')}
        </div>
        <div style="margin-top:16px;padding-top:12px;border-top:1px solid var(--line);display:flex;justify-content:space-between;font-size:0.88rem;">
          <span>문제 푼 횟수</span>
          <strong class="tnum">${attempts.length}회</strong>
        </div>
      </div>
    </section>

    <!-- 배지 -->
    <section class="section-block">
      <div class="section-head">
        <div>
          <h2 class="section-title">학습 배지 (${unlockedCount}/${BADGE_DEFS.length})</h2>
          <p class="section-sub">공부 습관이 쌓일 때마다 전통 문양 배지가 하나씩 열려요.</p>
        </div>
      </div>
      <div class="badge-grid">
        ${BADGE_DEFS.map(b => {
          const unlockedAt = prog.badges?.[b.id];
          return `
            <article class="badge-tile ${unlockedAt ? 'is-unlocked' : 'is-locked'}">
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <span style="color:var(--celadon);">${eraEmblemSvg(b.motif, 30)}</span>
                <span class="badge ${unlockedAt ? 'badge-celadon' : ''}">${unlockedAt ? '획득 ✓' : '잠김'}</span>
              </div>
              <h3 style="font-size:1rem;margin-top:4px;">${esc(b.name)}</h3>
              <p class="muted-note" style="font-size:0.82rem;">${esc(b.desc)}</p>
              ${unlockedAt ? `<span style="font-size:0.75rem;color:var(--celadon);" class="tnum">${formatKoreanDate(unlockedAt)}</span>` : ''}
            </article>`;
        }).join('')}
      </div>
    </section>

    <!-- 최근 응시 이력 -->
    ${attempts.length ? `
      <section class="section-block">
        <h2 class="section-title" style="margin-bottom:12px;">최근 응시 이력</h2>
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr><th>날짜</th><th>회차 · 방식</th><th>점수</th><th>급수</th><th>정답</th><th>시간</th></tr>
            </thead>
            <tbody>
              ${attempts.slice(0, 20).map(a => `
                <tr>
                  <td class="tnum">${formatKoreanDate(a.at)}</td>
                  <td><strong>${esc(a.paper ? paperName(a.paper) : '모아 풀기')}</strong> · ${a.mode === 'exam' ? '실전' : a.mode === 'unit' ? '단원' : a.mode === 'review' ? '복습' : '연습'}</td>
                  <td class="tnum"><strong>${a.score}점</strong></td>
                  <td><span class="badge ${a.grade ? 'badge-celadon' : ''}">${gradeLabel(a.grade)}</span></td>
                  <td class="tnum">${a.correct}/${a.total}</td>
                  <td class="tnum">${formatKoreanDuration(a.ms)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    ` : ''}
  `;
}
