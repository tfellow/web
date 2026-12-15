// 9. 교사 화면 (#/teacher) — 관리자 전용
// 학생별 응시 횟수·최고 점수·급수·약한 시대·마지막 학습일 표(정렬·검색·CSV)
// 설정(앱 열기/닫기, 학교 밖 계정 허용: 기본 꺼짐)

import { getUser, teacher } from '../api.js?v=1';
import { esc, todayStr, gradeLabel, renderEmpty, toast, analyzeEraWeakness } from '../ui.js?v=1';

function csvEscape(v) {
  const s = String(v ?? '');
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function renderTeacher(container) {
  const user = getUser();
  if (!user || !user.isAdmin) {
    container.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">교사 화면</h1>
        </div>
      </div>
      ${renderEmpty({
        title: '교사(관리자) 계정만 볼 수 있는 화면이에요',
        body: '교사 계정으로 로그인하면 학생 학습 현황과 앱 설정을 볼 수 있어요.',
        actionLabel: '홈으로 돌아가기',
        actionHref: '#/home',
      })}
    `;
    return;
  }

  const [allAttempts, progressRows, initialSettings] = await Promise.all([
    teacher.attempts(),
    teacher.progress(),
    teacher.getSettings(),
  ]);

  let settings = { ...initialSettings };

  // 약한 시대: 그 학생의 풀이 기록과 오답 노트로 계산
  const attemptsBy = new Map();
  for (const a of allAttempts) attemptsBy.set(a.studentEmail, [...(attemptsBy.get(a.studentEmail) || []), a]);
  const progressBy = new Map(progressRows.map(p => [p.email, p]));
  const weakOf = (email) => analyzeEraWeakness(attemptsBy.get(email) || [], progressBy.get(email)?.data?.wrongNotes || {}).weak[0]?.era.name || '—';
  const classOf = (r) => (r?.gradeNo && r?.classNo ? `${r.gradeNo}-${r.classNo} ${r.studentNo}번` : '');

  // 학생별 집계
  const byEmail = new Map();
  for (const p of progressRows) {
    byEmail.set(p.email, {
      email: p.email,
      name: p.name,
      attemptsCount: 0,
      bestScore: 0,
      bestGrade: 0,
      bestLevel: 'a',
      cls: classOf(p),
      weakEra: weakOf(p.email),
      lastActive: p.lastActive || '—',
      readCount: p.readCount || 0,
    });
  }

  for (const a of allAttempts) {
    const email = a.studentEmail || 'unknown';
    if (!byEmail.has(email)) {
      byEmail.set(email, {
        email,
        name: a.studentName || email,
        attemptsCount: 0,
        bestScore: 0,
        bestGrade: 0,
        bestLevel: a.level || 'a',
        cls: classOf(a),
        weakEra: weakOf(email),
        lastActive: (a.at || '').slice(0, 10) || '—',
        readCount: 0,
      });
    }
    const row = byEmail.get(email);
    row.attemptsCount += 1;
    if (a.mode === 'exam') row.examCount = (row.examCount || 0) + 1;
    if (a.mode === 'exam' && (a.score || 0) >= row.bestScore) {
      row.bestScore = a.score || 0;
      row.bestGrade = a.grade || 0;
      row.bestLevel = a.level || 'a';
    }
    const d = (a.at || '').slice(0, 10);
    if (d && (row.lastActive === '—' || d > row.lastActive)) row.lastActive = d;
  }

  const students = Array.from(byEmail.values());
  let search = '';
  let sortKey = 'bestScore';
  let sortDir = 'desc'; // 'asc' | 'desc'

  const getFilteredSorted = () => {
    const q = search.trim().toLowerCase();
    const list = students.filter(s =>
      !q || `${s.name} ${s.cls} ${s.email} ${s.weakEra} ${gradeLabel(s.bestGrade)}`.toLowerCase().includes(q)
    );
    list.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'name' || sortKey === 'weakEra' || sortKey === 'lastActive') {
        cmp = String(a[sortKey]).localeCompare(String(b[sortKey]), 'ko');
      } else {
        cmp = (Number(a[sortKey]) || 0) - (Number(b[sortKey]) || 0);
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return list;
  };

  const exportCsv = () => {
    const rows = getFilteredSorted();
    const header = ['학급', '이름', '이메일', '푼 횟수', '최고 점수', '급수', '약한 시대', '단원 읽음', '마지막 학습일'];
    const lines = [
      header.map(csvEscape).join(','),
      ...rows.map(r => [
        r.cls, r.name, r.email, r.attemptsCount, r.bestScore, gradeLabel(r.bestGrade), r.weakEra, `${r.readCount}/24`, r.lastActive,
      ].map(csvEscape).join(',')),
    ];
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `my-history-exam-students-${todayStr()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast(`학생 ${rows.length}명 기록을 CSV로 내려받았어요.`, 'success');
  };

  const rowsHtml = (list) => list.length ? list.map(s => `
                <tr>
                  <td>
                    <strong>${esc(s.name)}</strong>
                    <div class="muted-note" style="font-size:0.78rem;">${esc(s.cls || s.email)}</div>
                  </td>
                  <td class="tnum">${s.attemptsCount}회</td>
                  <td class="tnum"><strong>${s.examCount ? `${s.bestScore}점` : '—'}</strong></td>
                  <td><span class="badge ${s.bestGrade ? 'badge-celadon' : ''}">${s.examCount ? `${s.bestLevel === 'b' ? '기본' : '심화'} ${gradeLabel(s.bestGrade)}` : '—'}</span></td>
                  <td>${esc(s.weakEra)}</td>
                  <td class="tnum">${esc(s.lastActive)}</td>
                </tr>
              `).join('') : `
                <tr><td colspan="6" style="text-align:center;padding:24px;color:var(--ink-muted);">검색한 조건에 맞는 학생이 없어요.</td></tr>
              `;

  const draw = () => {
    const list = getFilteredSorted();
    const totalAttempts = students.reduce((acc, s) => acc + s.attemptsCount, 0);
    const scored = students.filter(s => s.examCount > 0);
    const avgBest = scored.length ? Math.round(scored.reduce((a, s) => a + s.bestScore, 0) / scored.length) : 0;
    const passedCount = students.filter(s => s.bestGrade > 0).length;

    const sortArrow = (k) => sortKey !== k ? '↕' : (sortDir === 'asc' ? '▲' : '▼');

    container.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">교사 화면</h1>
          <p class="page-desc">학생별 응시 현황과 약한 시대를 살피고, 앱 공개 범위와 계정 설정을 관리해요.</p>
        </div>
        <button type="button" class="btn btn-primary" id="btn-export-csv">CSV 내려받기 ↓</button>
      </div>

      <section class="stat-kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">공부한 학생</div>
          <div class="kpi-val">${students.length}명</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">누적 풀이</div>
          <div class="kpi-val">${totalAttempts}회</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">최고 점수 평균</div>
          <div class="kpi-val">${avgBest}점</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">합격선 달성</div>
          <div class="kpi-val">${passedCount}명</div>
        </div>
      </section>

      <!-- 학생 현황 표 -->
      <section class="section-block panel">
        <div class="section-head">
          <div>
            <h2 class="section-title">학생별 학습 현황</h2>
            <p class="section-sub">열 제목을 누르면 정렬돼요. 검색 결과 그대로 CSV로 내려받을 수 있어요.</p>
          </div>
          <div style="width:min(280px, 100%);">
            <label for="teacher-search" class="skip-link">학생 검색</label>
            <input type="search" id="teacher-search" class="input" value="${esc(search)}" placeholder="이름, 학급, 시대, 급수 검색…">
          </div>
        </div>

        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th><button type="button" class="sort-btn" data-sort="name">학생 ${sortArrow('name')}</button></th>
                <th><button type="button" class="sort-btn" data-sort="attemptsCount">푼 횟수 ${sortArrow('attemptsCount')}</button></th>
                <th><button type="button" class="sort-btn" data-sort="bestScore">최고 점수 ${sortArrow('bestScore')}</button></th>
                <th><button type="button" class="sort-btn" data-sort="bestGrade">급수 ${sortArrow('bestGrade')}</button></th>
                <th><button type="button" class="sort-btn" data-sort="weakEra">약한 시대 ${sortArrow('weakEra')}</button></th>
                <th><button type="button" class="sort-btn" data-sort="lastActive">마지막 학습일 ${sortArrow('lastActive')}</button></th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml(list)}
            </tbody>
          </table>
        </div>
      </section>

      <!-- 운영 설정 -->
      <section class="section-block panel">
        <h2 class="section-title" style="margin-bottom:4px;">앱 운영 설정</h2>
        <p class="muted-note" style="margin-bottom:12px;">변경하면 바로 저장돼요.</p>

        <div class="switch-row">
          <div>
            <strong>앱 열기 / 닫기</strong>
            <p class="muted-note">닫아 두면 관리자만 화면에 들어올 수 있어요. (현재: ${settings.appOpen ? '열림' : '닫힘'})</p>
          </div>
          <button type="button" class="toggle-switch" role="switch" id="sw-app-open"
            aria-checked="${settings.appOpen}" aria-label="앱 열기 또는 닫기"></button>
        </div>

        <div class="switch-row">
          <div>
            <strong>학교 밖 계정 허용</strong>
            <p class="muted-note">기본은 꺼짐이에요. 외부 이메일 로그인을 허용할 때만 켜 주세요. (현재: ${settings.allowExternalAccounts ? '허용' : '꺼짐'})</p>
          </div>
          <button type="button" class="toggle-switch" role="switch" id="sw-ext-accounts"
            aria-checked="${settings.allowExternalAccounts}" aria-label="학교 밖 계정 허용"></button>
        </div>
      </section>
    `;

    container.querySelector('#btn-export-csv').addEventListener('click', exportCsv);

    const searchInput = container.querySelector('#teacher-search');
    searchInput.addEventListener('input', () => {
      search = searchInput.value;
      container.querySelector('.data-table tbody').innerHTML = rowsHtml(getFilteredSorted()); // 한글 입력이 끊기지 않게 표만
    });

    container.querySelectorAll('[data-sort]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.sort;
        if (sortKey === k) sortDir = sortDir === 'asc' ? 'desc' : 'asc';
        else { sortKey = k; sortDir = k === 'name' ? 'asc' : 'desc'; }
        draw();
      });
    });

    container.querySelector('#sw-app-open').addEventListener('click', async () => {
      settings = await teacher.saveSettings({ ...settings, appOpen: !settings.appOpen });
      toast(settings.appOpen ? '앱을 열었어요.' : '앱을 닫아 두었어요.');
      draw();
    });

    container.querySelector('#sw-ext-accounts').addEventListener('click', async () => {
      settings = await teacher.saveSettings({ ...settings, allowExternalAccounts: !settings.allowExternalAccounts });
      toast(settings.allowExternalAccounts ? '학교 밖 계정을 허용했어요.' : '학교 밖 계정 허용을 껐어요.');
      draw();
    });
  };

  draw();
}
