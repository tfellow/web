/**
 * MY Mind Reader — Teacher Dashboard (#/teacher)
 * Real names & student numbers appear ONLY here.
 */
import { teacher, loadBooks, getSettings, saveSettings } from './api.js';
import { esc } from '../core/game.js';
import { todayKstString } from '../core/engine.js';
import { iconSvg } from '../core/character.js';

/** 저장된 시각을 한국 시각으로 (YYYY-MM-DDTHH:MM…) */
const kstAt = at => { const t = Date.parse(at); return Number.isFinite(t) ? new Date(t + 32400000).toISOString() : ''; };

function daysAgoIso(days) {
  const d = new Date(Date.now() - days * 86400000);
  const kst = new Date(d.getTime() + 9 * 3600000);
  return kst.toISOString().slice(0, 10);
}

function csvCell(v) {
  const s = String(v ?? '');
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function mountTeacher(container, { me, showToast, onSettingsChanged }) {
  if (!me?.isAdmin) {
    container.innerHTML = `
      <div class="card">
        <h2>교사 전용 화면이에요</h2>
        <p class="muted">교사 계정으로 로그인해야 학생 기록과 과제 설정을 볼 수 있어요.</p>
        <a href="#/" class="btn navy">게임으로 돌아가기</a>
      </div>`;
    return () => {};
  }

  let disposed = false;
  const state = {
    from: daysAgoIso(14),
    to: todayKstString(),
    grade: 'all',
    classNo: 'all',
    loading: true,
    stats: { students: [], sessions: [] },
    suggestions: [],
    books: [],
    settings: { offBooks: [], assign: null },
    assignBookId: '',
    assignLessons: [],
    assignTitle: '',
    assignUntil: daysAgoIso(-7),
    busy: false,
  };

  async function loadAll() {
    state.loading = true;
    render();
    try {
      const [stats, suggestions, books, settings] = await Promise.all([
        teacher.stats({ from: state.from, to: state.to }),
        teacher.suggestions(),
        loadBooks(),
        getSettings(),
      ]);
      state.stats = stats || { students: [], sessions: [] };
      state.suggestions = suggestions || [];
      state.books = books || [];
      state.settings = settings || { offBooks: [], assign: null };
      if (!state.assignBookId) {
        const initialBook = state.settings.assign?.bookId || state.books[0]?.id || '';
        state.assignBookId = initialBook;
        state.assignLessons = state.settings.assign?.lessons?.slice() || [1];
        state.assignTitle = state.settings.assign?.title || '';
        state.assignUntil = state.settings.assign?.until || daysAgoIso(-7);
      }
    } catch (err) {
      showToast(err?.message || '교사 자료를 불러오지 못했어요.');
    } finally {
      state.loading = false;
      render();
    }
  }

  function computeRows() {
    const students = state.stats.students.filter(s => {
      if (state.grade !== 'all' && String(s.grade) !== state.grade) return false;
      if (state.classNo !== 'all' && String(s.classNo) !== state.classNo) return false;
      return true;
    });
    const emailSet = new Set(students.map(s => s.email));
    const sessions = state.stats.sessions.filter(x => emailSet.has(x.email));

    const byEmail = new Map();
    const wordMiss = new Map();

    for (const s of sessions) {
      let rec = byEmail.get(s.email);
      if (!rec) {
        rec = { games: 0, total: 0, ok: 0, score: 0, lastAt: '' };
        byEmail.set(s.email, rec);
      }
      rec.games += 1;
      rec.total += s.total || 0;
      rec.ok += s.ok || 0;
      rec.score += s.score || 0;
      if (!rec.lastAt || s.at > rec.lastAt) rec.lastAt = s.at;

      for (const it of s.items || []) {
        let wm = wordMiss.get(it.w);
        if (!wm) {
          wm = { w: it.w, seen: 0, miss: 0 };
          wordMiss.set(it.w, wm);
        }
        wm.seen += 1;
        if (!it.ok) wm.miss += 1;
      }
    }

    const rows = students.map(st => {
      const r = byEmail.get(st.email) || { games: 0, total: 0, ok: 0, score: 0, lastAt: '' };
      const acc = r.total ? Math.round((r.ok / r.total) * 100) : 0;
      return { ...st, ...r, acc };
    });

    const topMissed = [...wordMiss.values()]
      .filter(x => x.miss > 0)
      .sort((a, b) => b.miss - a.miss || b.seen - a.seen)
      .slice(0, 12);

    const activeStudents = rows.filter(r => r.games > 0).length;
    const totalGames = sessions.length;
    const totItems = sessions.reduce((a, s) => a + (s.total || 0), 0);
    const totOk = sessions.reduce((a, s) => a + (s.ok || 0), 0);
    const avgAcc = totItems ? Math.round((totOk / totItems) * 100) : 0;

    return { rows, topMissed, activeStudents, totalGames, avgAcc };
  }

  function downloadCsv(rows) {
    const header = ['학년', '반', '번호', '이름', '이메일', '플레이 수', '맞힌 수', '전체 문항', '정답률(%)', '누적 점수', '최근 활동'];
    const lines = [
      header.map(csvCell).join(','),
      ...rows.map(r => [
        r.grade ?? '',
        r.classNo ?? '',
        r.studentNo ?? '',
        r.name ?? '',
        r.email ?? '',
        r.games,
        r.ok,
        r.total,
        r.acc,
        r.score,
        r.lastAt ? r.lastAt.slice(0, 16).replace('T', ' ') : '-',
      ].map(csvCell).join(',')),
    ];
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mindreader-report-${todayKstString()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('CSV 파일을 내려받았어요.');
  }

  function render() {
    if (disposed) return;
    if (state.loading) {
      container.innerHTML = `
        <div class="card">
          <div class="loading-box"><span class="spinner"></span> 교사 대시보드 자료를 불러오는 중이에요…</div>
        </div>`;
      return;
    }

    const { rows, topMissed, activeStudents, totalGames, avgAcc } = computeRows();
    const offSet = new Set(state.settings.offBooks || []);
    const selectedBook = state.books.find(b => b.id === state.assignBookId) || state.books[0];
    const grades = [...new Set(state.stats.students.map(s => s.grade).filter(Boolean))].sort((a, b) => a - b);
    const classes = [...new Set(state.stats.students.map(s => s.classNo).filter(Boolean))].sort((a, b) => a - b);

    container.innerHTML = `
      <div class="pop-in">
        <div class="card">
          <div class="row-btns between">
            <div>
              <h2>교사 대시보드</h2>
              <p class="muted" style="margin:0;">학생별 참여 현황, 많이 틀린 단어, 과제 설정 및 단어장 관리를 한눈에 볼 수 있어요.</p>
            </div>
            <button type="button" class="btn navy" id="t-csv">${iconSvg('download', 16)} CSV 내려받기</button>
          </div>

          <div class="filter-bar" style="margin-top:14px;">
            <div>
              <label class="k" for="t-from">시작일</label>
              <input type="date" id="t-from" value="${esc(state.from)}">
            </div>
            <div>
              <label class="k" for="t-to">종료일</label>
              <input type="date" id="t-to" value="${esc(state.to)}">
            </div>
            <div>
              <label class="k" for="t-grade">학년</label>
              <select id="t-grade">
                <option value="all" ${state.grade === 'all' ? 'selected' : ''}>전체 학년</option>
                ${grades.map(g => `<option value="${g}" ${state.grade === String(g) ? 'selected' : ''}>${g}학년</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="k" for="t-class">반</label>
              <select id="t-class">
                <option value="all" ${state.classNo === 'all' ? 'selected' : ''}>전체 반</option>
                ${classes.map(c => `<option value="${c}" ${state.classNo === String(c) ? 'selected' : ''}>${c}반</option>`).join('')}
              </select>
            </div>
            <div>
              <button type="button" class="btn gold" id="t-refresh">조회하기</button>
            </div>
          </div>

          <div class="kpi-grid" style="margin-top:14px;">
            <div class="kpi-card">
              <div class="kpi-val">${activeStudents} / ${rows.length}</div>
              <div class="kpi-lbl">참여 학생 수</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-val">${totalGames}</div>
              <div class="kpi-lbl">기간 내 총 판 수</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-val">${avgAcc}%</div>
              <div class="kpi-lbl">평균 정답률</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-val">${state.suggestions.length}</div>
              <div class="kpi-lbl">학생 새 단어 제안</div>
            </div>
          </div>
        </div>

        <div class="grid2">
          <div class="card">
            <h3>과제 내기</h3>
            <p class="muted small">설정한 과제는 모든 학생의 첫 화면 맨 위에 배너로 떠요.</p>
            ${state.settings.assign ? `
              <div class="assign-banner" style="margin-bottom:12px;">
                <div>
                  <span class="pill gold">현재 과제</span>
                  <strong>${esc(state.settings.assign.title || '단어 과제')}</strong>
                  <div class="small muted">단어장: ${esc(state.books.find(b => b.id === state.settings.assign.bookId)?.title || state.settings.assign.bookId)} · 단원: ${(state.settings.assign.lessons || []).join(', ')}단원 · 마감: ${esc(state.settings.assign.until || '-')}</div>
                </div>
                <button type="button" class="btn sm red" id="t-clear-assign">과제 내리기</button>
              </div>` : ''}
            <label class="k" for="t-abook">단어장</label>
            <select id="t-abook">
              ${state.books.map(b => `<option value="${esc(b.id)}" ${b.id === state.assignBookId ? 'selected' : ''}>${esc(b.title)} (${b.count}개)</option>`).join('')}
            </select>
            <label class="k">단원 선택</label>
            <div class="chip-row">
              ${(selectedBook?.lessons || []).map(ls => `
                <button type="button" class="chip ${state.assignLessons.includes(ls.n) ? 'on' : ''}" data-alesson="${ls.n}">
                  ${ls.n}단원 (${ls.count})
                </button>`).join('')}
            </div>
            <div class="grid2" style="margin-top:8px;">
              <div>
                <label class="k" for="t-atitle">과제 제목</label>
                <input type="text" id="t-atitle" value="${esc(state.assignTitle)}" placeholder="예: 1단원 스무고개 복습">
              </div>
              <div>
                <label class="k" for="t-auntil">마감일</label>
                <input type="date" id="t-auntil" value="${esc(state.assignUntil)}">
              </div>
            </div>
            <div class="row-btns" style="margin-top:12px;">
              <button type="button" class="btn navy" id="t-save-assign" ${state.busy ? 'disabled' : ''}>과제 저장하기</button>
            </div>
          </div>

          <div class="card">
            <h3>단어장 켜고 끄기</h3>
            <p class="muted small">끈 단어장은 학생 화면에서 보이지 않아요.</p>
            <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">
              ${state.books.map(b => {
                const isOn = !offSet.has(b.id);
                return `
                  <div class="row-btns between" style="padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--paper);">
                    <div>
                      <strong>${esc(b.title)}</strong>
                      <div class="small muted">${b.grade ? `${b.grade}학년 · ` : ''}${b.count}개 단어</div>
                    </div>
                    <button type="button" class="btn sm ${isOn ? 'navy' : ''}" data-toggle-book="${esc(b.id)}">
                      ${isOn ? '켜짐' : '꺼짐'}
                    </button>
                  </div>`;
              }).join('')}
            </div>
          </div>
        </div>

        <div class="grid2">
          <div class="card">
            <h3>많이 틀린 단어 TOP 12</h3>
            ${topMissed.length ? `
              <div class="tbl-wrap">
                <table>
                  <thead><tr><th>순위</th><th>단어</th><th>오답 횟수</th><th>출제 횟수</th></tr></thead>
                  <tbody>
                    ${topMissed.map((w, i) => `
                      <tr>
                        <td>${i + 1}</td>
                        <td><strong>${esc(w.w)}</strong></td>
                        <td><span class="pill bad">${w.miss}회</span></td>
                        <td>${w.seen}회</td>
                      </tr>`).join('')}
                  </tbody>
                </table>
              </div>` : '<p class="muted small">선택한 기간에 틀린 단어 기록이 없어요.</p>'}
          </div>

          <div class="card">
            <h3>학생 새 낱말 제안함 (${state.suggestions.length})</h3>
            ${state.suggestions.length ? `
              <div style="display:flex;flex-direction:column;gap:8px;">
                ${state.suggestions.map(s => `
                  <div class="row-btns between" style="padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--paper);">
                    <div>
                      <strong>${esc(s.text || '')}</strong>
                      <div class="small muted">제안자: ${esc(s.nick || '학생')} · ${esc(kstAt(s.at).slice(0, 10))}${s.data?.category || s.data?.cat ? ` · 분야: ${esc(s.data.category || s.data.cat)}` : ''}</div>
                      ${s.data?.note ? `<div class="small" style="margin-top:2px;">메모: ${esc(s.data.note)}</div>` : ''}
                    </div>
                    <button type="button" class="btn sm red" data-del-sug="${esc(s.id)}">삭제</button>
                  </div>`).join('')}
              </div>` : '<p class="muted small">아직 들어온 새 낱말 제안이 없어요.</p>'}
          </div>
        </div>

        <div class="card">
          <h3>학생별 활동 기록 (${rows.length}명)</h3>
          <div class="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th>학년-반-번호</th>
                  <th>이름</th>
                  <th>판 수</th>
                  <th>정답률</th>
                  <th>누적 점수</th>
                  <th>최근 활동</th>
                </tr>
              </thead>
              <tbody>
                ${rows.map(r => `
                  <tr>
                    <td>${r.grade}-${r.classNo}-${r.studentNo}</td>
                    <td><strong>${esc(r.name)}</strong></td>
                    <td>${r.games}판</td>
                    <td>
                      <div style="display:flex;align-items:center;gap:8px;">
                        <div class="progress-bar" style="width:84px;"><span style="width:${r.acc}%"></span></div>
                        <span class="small">${r.acc}%</span>
                      </div>
                    </td>
                    <td>${r.score}점</td>
                    <td class="small muted">${r.lastAt ? esc(r.lastAt.slice(0, 10)) : '-'}</td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#t-csv')?.addEventListener('click', () => downloadCsv(rows));
    container.querySelector('#t-from')?.addEventListener('change', e => { state.from = e.target.value; });
    container.querySelector('#t-to')?.addEventListener('change', e => { state.to = e.target.value; });
    container.querySelector('#t-grade')?.addEventListener('change', e => { state.grade = e.target.value; render(); });
    container.querySelector('#t-class')?.addEventListener('change', e => { state.classNo = e.target.value; render(); });
    container.querySelector('#t-refresh')?.addEventListener('click', loadAll);

    container.querySelector('#t-abook')?.addEventListener('change', e => {
      state.assignBookId = e.target.value;
      const bk = state.books.find(b => b.id === state.assignBookId);
      state.assignLessons = bk?.lessons?.[0] ? [bk.lessons[0].n] : [];
      render();
    });
    container.querySelectorAll('[data-alesson]').forEach(btn => {
      btn.addEventListener('click', () => {
        const n = Number(btn.dataset.alesson);
        if (state.assignLessons.includes(n)) {
          state.assignLessons = state.assignLessons.filter(x => x !== n);
        } else {
          state.assignLessons = [...state.assignLessons, n].sort((a, b) => a - b);
        }
        render();
      });
    });
    container.querySelector('#t-atitle')?.addEventListener('input', e => { state.assignTitle = e.target.value; });
    container.querySelector('#t-auntil')?.addEventListener('change', e => { state.assignUntil = e.target.value; });

    container.querySelector('#t-save-assign')?.addEventListener('click', async () => {
      if (!state.assignBookId || !state.assignLessons.length) {
        showToast('단어장과 단원을 하나 이상 골라 주세요.');
        return;
      }
      state.busy = true;
      render();
      try {
        const assign = {
          bookId: state.assignBookId,
          lessons: state.assignLessons.slice(),
          title: state.assignTitle.trim() || `${selectedBook?.title || state.assignBookId} 과제`,
          until: state.assignUntil || '',
        };
        await saveSettings({ assign });
        state.settings.assign = assign;
        onSettingsChanged?.(state.settings);
        showToast('과제를 저장했어요!');
      } catch (err) {
        showToast(err?.message || '과제를 저장하지 못했어요.');
      } finally {
        state.busy = false;
        render();
      }
    });

    container.querySelector('#t-clear-assign')?.addEventListener('click', async () => {
      try {
        await saveSettings({ assign: null });
        state.settings.assign = null;
        onSettingsChanged?.(state.settings);
        showToast('과제를 내렸어요.');
        render();
      } catch (err) {
        showToast(err?.message || '과제를 내리지 못했어요.');
      }
    });

    container.querySelectorAll('[data-toggle-book]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const bid = btn.dataset.toggleBook;
        const nextOff = new Set(state.settings.offBooks || []);
        if (nextOff.has(bid)) nextOff.delete(bid);
        else nextOff.add(bid);
        try {
          const arr = [...nextOff];
          await saveSettings({ offBooks: arr });
          state.settings.offBooks = arr;
          onSettingsChanged?.(state.settings);
          showToast('단어장 설정을 바꿨어요.');
          render();
        } catch (err) {
          showToast(err?.message || '설정을 바꾸지 못했어요.');
        }
      });
    });

    container.querySelectorAll('[data-del-sug]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.delSug;
        await teacher.removeSuggestion(id);
        state.suggestions = state.suggestions.filter(s => s.id !== id);
        showToast('제안을 삭제했어요.');
        render();
      });
    });
  }

  loadAll();
  return () => { disposed = true; };
}
