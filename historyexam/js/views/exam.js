// 6. 기출문제 (#/exam)
// 연도별(2026~2022) → 회차 → 심화/기본 선택, 푼 기록·최고 점수 표시
// 실전 모드(심화 80분·기본 70분 타이머, OMR, 플래그, 안 푼 문제 확인, 중간 저장·이어 풀기, 배점 채점, 급수 판정, 합격 도장, 시대별 정답률, 문항별 표, 틀린 문제 해설)
// 연습 모드(한 문제씩 즉시 채점·해설·오답 노트), 시대별·유형별·10문제 빠른 풀기

import {
  loadPapers, loadPaper, loadQuestions, myAttempts, saveAttempt, loadProgress, saveProgress,
} from '../api.js?v=1';
import { ERAS, resolveEra, stampSvg } from '../motifs.js?v=1';
import {
  esc, formatKoreanDate, formatDuration, formatKoreanDuration,
  calcGrade, levelName, circledNum, recordStudyActivity,
  renderEmpty, openLightbox, toast, paperName, scrollToQuestion, showCommentary,
} from '../ui.js?v=1';

const KINDS = ['사료', '사진·유물', '지도', '연표·순서', '대화·삽화', '표·자료', '개념'];
const YEARS = ['2026', '2025', '2024', '2023', '2022'];

function isQuestionCorrect(q, pick) {
  if (q.ans === 0) return true; // 정답 없음 → 모두 정답 처리
  return Number(pick) === Number(q.ans);
}

function renderCommentaryHtml(q, pick, { showWrongReason = false, currentReason = '' } = {}) {
  const ok = isQuestionCorrect(q, pick);
  const hasDetails = Boolean(q.why || (q.opts && q.opts.length) || (q.clues && q.clues.length) || q.tip);
  const ansText = q.ans === 0 ? '모두 정답 처리' : circledNum(q.ans);

  return `
    <div class="commentary-box">
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="badge ${ok ? 'badge-ok' : 'badge-seal'}" style="font-size:0.86rem;padding:5px 12px;">
            ${ok ? '정답이에요!' : '아쉬워요, 다시 살펴봐요'}
          </span>
          <span class="badge badge-celadon tnum">정답 ${ansText}</span>
          <span class="badge tnum">배점 ${q.pts}점</span>
        </div>
        ${q.unit ? `<a class="btn btn-ghost btn-sm" href="#/learn/${esc(q.unit)}">관련 단원 보기 →</a>` : ''}
      </div>

      ${q.ans === 0 ? `
        <p class="muted-note">공식 정답표에서 '정답 없음'으로 처리되어 모두 맞힌 것으로 채점하는 문항이에요.</p>
      ` : ''}

      ${hasDetails ? `
        ${q.clues?.length ? `
          <div class="commentary-section">
            <h4>자료 속 결정적 단서</h4>
            <div class="chip-row">
              ${q.clues.map(c => `<span class="badge badge-gold">${esc(c)}</span>`).join('')}
            </div>
          </div>
        ` : ''}

        ${q.why ? `
          <div class="commentary-section">
            <h4>정답인 까닭</h4>
            <p style="font-size:0.94rem;color:var(--ink);line-height:1.68;">${esc(q.why)}</p>
          </div>
        ` : ''}

        ${q.opts?.length ? `
          <div class="commentary-section">
            <h4>선택지별 설명</h4>
            <ul class="opt-explain-list">
              ${q.opts.map(o => `
                <li class="${o.n === q.ans ? 'is-ans' : ''}">
                  <strong>${circledNum(o.n)} ${esc(o.t)}</strong>
                  <div style="color:var(--ink-2);margin-top:2px;">${esc(o.x)}</div>
                </li>
              `).join('')}
            </ul>
          </div>
        ` : ''}

        ${q.tip ? `
          <div class="panel panel-gold" style="padding:12px 14px;">
            <strong style="font-size:0.84rem;color:var(--gold);">풀이 요령</strong>
            <p style="font-size:0.9rem;margin-top:3px;">${esc(q.tip)}</p>
          </div>
        ` : ''}
      ` : `
        <div class="panel" style="background:var(--surface-2);padding:14px;">
          <p style="font-weight:700;font-size:0.92rem;">공식 정답은 ${ansText}이에요.</p>
          <p class="muted-note" style="margin-top:4px;">
            이 문항의 상세 해설은 아직 준비 중이에요. 문제 이미지를 눌러 크게 보면서 사료와 선택지를 확인해 보세요.
          </p>
        </div>
      `}

      ${showWrongReason && !ok ? `
        <div style="border-top:1px solid var(--line);padding-top:12px;">
          <div style="font-size:0.84rem;font-weight:700;margin-bottom:8px;color:var(--ink-2);">
            오답 노트에 담았어요. 왜 틀렸는지 표시해 둘까요?
          </div>
          <div class="chip-row">
            ${[['unknown', '몰랐음'], ['confused', '헷갈림'], ['mistake', '실수']].map(([code, label]) => `
              <button type="button" class="chip ${currentReason === code ? 'is-active' : ''}" data-wrong-reason="${code}" data-qid="${esc(q.id)}">${label}</button>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

async function addWrongNote(q, pick, reason = '') {
  const prog = await loadProgress();
  prog.wrongNotes = prog.wrongNotes || {};
  const prev = prog.wrongNotes[q.id];
  prog.wrongNotes[q.id] = {
    qid: q.id,
    paper: q.paper,
    n: q.n,
    era: q.era || '',
    unit: q.unit || '',
    stem: q.stem || '',
    reason: reason || prev?.reason || '',
    streak: 0,
    graduated: false,
    lastPick: pick,
    updatedAt: new Date().toISOString(),
  };
  await saveProgress(prog);
}

export async function renderExam(container, { content, query, rerender }) {
  const cleanups = [];
  const registerCleanup = (fn) => cleanups.push(fn);

  const [papers, attempts, prog] = await Promise.all([
    loadPapers(),
    myAttempts(),
    loadProgress(),
  ]);

  // URL 쿼리에 따른 바로 진입 처리
  const qResume = query.get('resume');
  const qPaper = query.get('paper');
  const qMode = query.get('mode');
  const qQuick = query.get('quick');
  const qUnit = query.get('unit');
  const qEra = query.get('era');
  const qKind = query.get('kind');
  const qIds = query.get('ids');
  const qTitle = query.get('title');

  // ---------------- 1. 실전 모드 러너 ----------------
  async function startRealExam(paperId, resumeState = null) {
    const paper = await loadPaper(paperId);
    const totalSec = paper.level === 'b' ? 70 * 60 : 80 * 60;
    const optCount = paper.level === 'b' ? 4 : 5;

    let state = resumeState && resumeState.paperId === paperId ? {
      paperId,
      round: paper.round,
      level: paper.level,
      idx: Math.min(paper.questions.length - 1, Math.max(0, resumeState.currentIdx || 0)),
      picks: { ...(resumeState.picks || {}) },
      flags: new Set(resumeState.flags || []),
      remainSec: typeof resumeState.remainSec === 'number' ? resumeState.remainSec : totalSec,
      elapsedSec: resumeState.elapsedSec || 0,
      paused: false,
      omrFilter: 'all', // 'all' | 'unanswered' | 'flagged'
      showSubmitModal: false,
    } : {
      paperId,
      round: paper.round,
      level: paper.level,
      idx: 0,
      picks: {},
      flags: new Set(),
      remainSec: totalSec,
      elapsedSec: 0,
      paused: false,
      omrFilter: 'all',
      showSubmitModal: false,
    };

    const persistSnapshot = async () => {
      if (!Object.keys(state.picks).length && !state.flags.size) return;
      const cur = await loadProgress();
      cur.inProgressExam = {
        paperId: state.paperId,
        round: state.round,
        level: state.level,
        currentIdx: state.idx,
        picks: state.picks,
        flags: Array.from(state.flags),
        remainSec: state.remainSec,
        elapsedSec: state.elapsedSec,
        savedAt: new Date().toISOString(),
      };
      saveProgress(cur);
    };

    let lastTick = Date.now(), lastSave = 0;
    let timerId = setInterval(() => {
      const gone = Math.round((Date.now() - lastTick) / 1000);
      if (gone < 1) return;
      lastTick += gone * 1000;
      if (state.paused) return;
      const used = Math.min(gone, state.remainSec);
      state.remainSec -= used;
      state.elapsedSec += used;
      const tEl = container.querySelector('#exam-timer-val');
      const badge = container.querySelector('#exam-timer-badge');
      if (tEl) tEl.textContent = formatDuration(state.remainSec * 1000);
      if (badge) badge.classList.toggle('is-warn', state.remainSec <= 600);
      if (state.elapsedSec - lastSave >= 20) { lastSave = state.elapsedSec; persistSnapshot(); }
      if (state.remainSec === 0) {
        clearInterval(timerId);
        timerId = null;
        toast('시험 시간이 끝나 자동으로 채점해요.');
        finishAndGrade();
      }
    }, 1000);

    const stopTimer = () => { if (timerId) { clearInterval(timerId); timerId = null; } };
    registerCleanup(stopTimer);

    const onKey = (e) => {
      if (!document.getElementById('img-lightbox')?.hidden) return;
      if (state.showSubmitModal) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      const q = paper.questions[state.idx];
      if (!q) return;
      if (e.key >= '1' && e.key <= String(optCount)) {
        state.picks[q.n] = Number(e.key);
        persistSnapshot();
        drawExam();
      } else if (e.key === 'ArrowRight') {
        if (state.idx < paper.questions.length - 1) { state.idx += 1; persistSnapshot(); drawExam(); }
      } else if (e.key === 'ArrowLeft') {
        if (state.idx > 0) { state.idx -= 1; persistSnapshot(); drawExam(); }
      } else if (e.key.toLowerCase() === 'f') {
        if (state.flags.has(q.n)) state.flags.delete(q.n); else state.flags.add(q.n);
        persistSnapshot();
        drawExam();
      } else if (e.key.toLowerCase() === 'z') {
        openLightbox(q.img, `${q.n}번 · ${q.stem}`);
      }
    };
    document.addEventListener('keydown', onKey);
    registerCleanup(() => document.removeEventListener('keydown', onKey));

    const finishAndGrade = async () => {
      stopTimer();
      document.removeEventListener('keydown', onKey);

      let score = 0;
      let correctCount = 0;
      const answers = [];
      for (const q of paper.questions) {
        const pick = state.picks[q.n] || 0;
        const ok = isQuestionCorrect(q, pick);
        if (ok) {
          score += q.pts;
          correctCount += 1;
        } else {
          await addWrongNote(q, pick);
        }
        answers.push({ q: q.id, n: q.n, pick, ok, pts: q.pts, era: q.era, unit: q.unit });
      }

      const gradeInfo = calcGrade(paper.level, score);
      const attempt = await saveAttempt({
        mode: 'exam',
        paper: paper.id,
        level: paper.level,
        score,
        grade: gradeInfo.grade,
        total: paper.questions.length,
        correct: correctCount,
        ms: state.elapsedSec * 1000,
        answers,
      });

      const cur = await loadProgress();
      cur.inProgressExam = null;
      await saveProgress(cur);
      await recordStudyActivity({ quiz: paper.questions.length, score });

      renderExamResult(paper, attempt, answers);
    };

    let shown = -1;
    const drawExam = () => {
      const moved = shown !== -1 && shown !== state.idx;
      shown = state.idx;
      if (moved) queueMicrotask(scrollToQuestion);
      const q = paper.questions[state.idx];
      const answeredCount = Object.keys(state.picks).length;
      const unansweredNums = paper.questions.filter(item => !state.picks[item.n]).map(item => item.n);
      const isFlagged = state.flags.has(q.n);
      const picked = state.picks[q.n] || 0;

      const omrList = paper.questions.filter(item => {
        if (state.omrFilter === 'unanswered') return !state.picks[item.n];
        if (state.omrFilter === 'flagged') return state.flags.has(item.n);
        return true;
      });

      container.innerHTML = `
        <div class="exam-topbar">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong style="font-family:var(--font-serif);">제${paper.round}회 ${levelName(paper.level)} 실전</strong>
            <span class="badge badge-celadon tnum">${answeredCount} / 50 응답</span>
            ${state.flags.size ? `<span class="badge badge-gold tnum">표시 ${state.flags.size}</span>` : ''}
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="timer-badge ${state.remainSec <= 600 ? 'is-warn' : ''}" id="exam-timer-badge" aria-live="off">
              남은 시간 <strong id="exam-timer-val">${formatDuration(state.remainSec * 1000)}</strong>
            </span>
            <button type="button" class="btn btn-ghost btn-sm" id="btn-pause-timer">${state.paused ? '계속' : '일시정지'}</button>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-save-exit">중간 저장</button>
            <button type="button" class="btn btn-primary btn-sm" id="btn-open-submit">답안 제출</button>
          </div>
        </div>

        <div class="exam-workspace">
          <!-- 왼쪽: 문제 이미지 -->
          <div class="q-image-card">
            <div class="q-meta-bar">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span class="badge badge-celadon tnum" style="font-size:0.9rem;">${q.n}번</span>
                <span class="badge tnum">${q.pts}점</span>
              </div>
              <div style="display:flex;gap:6px;">
                <button type="button" class="btn btn-ghost btn-sm" id="btn-flag-q" aria-pressed="${isFlagged}">
                  ${isFlagged ? '★ 표시됨' : '☆ 표시해 두기'}
                </button>
                <button type="button" class="btn btn-secondary btn-sm" id="btn-zoom-q">크게 보기</button>
              </div>
            </div>

            <div class="q-img-frame" id="q-img-trigger" role="button" tabindex="0" aria-label="${q.n}번 문제 이미지 크게 보기">
              <img src="${esc(q.img)}" alt="${esc(q.stem)}">
              <span class="q-zoom-pill">눌러서 크게 보기 +</span>
            </div>
          </div>

          <!-- 오른쪽: 답안 선택 + OMR -->
          <div class="exam-side-col">
            <div class="panel">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                <strong>정답 고르기</strong>
                <span class="muted-note" style="font-size:0.8rem;">키보드 1~${optCount} · ← → 이동</span>
              </div>
              <div class="answer-dock">
              <div class="choice-list ${optCount === 4 ? 'is-four' : ''}" role="radiogroup" aria-label="${q.n}번 답 선택">
                ${Array.from({ length: optCount }, (_, i) => i + 1).map(n => `
                  <button type="button" class="choice-btn ${picked === n ? 'is-picked' : ''}"
                    data-pick="${n}" aria-pressed="${picked === n}">
                    ${circledNum(n)}
                  </button>
                `).join('')}
              </div>

              <div class="q-nav-row" style="margin-top:14px;">
                <button type="button" class="btn btn-secondary" id="btn-prev-q" ${state.idx === 0 ? 'disabled' : ''}>← 이전</button>
                ${unansweredNums.length ? `<button type="button" class="btn btn-ghost btn-sm" id="btn-next-unanswered">안 푼 문제 (${unansweredNums.length})</button>` : `<span class="badge badge-ok">50문항 모두 응답!</span>`}
                <button type="button" class="btn btn-primary" id="btn-next-q" ${state.idx === paper.questions.length - 1 ? 'disabled' : ''}>다음 →</button>
              </div>
              </div>
            </div>

            <div class="omr-panel">
              <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
                <strong style="font-size:0.94rem;">OMR 답안지</strong>
                <div class="chip-row">
                  <button type="button" class="chip ${state.omrFilter === 'all' ? 'is-active' : ''}" style="min-height:36px;padding:4px 10px;font-size:0.78rem;" data-omr-filter="all">전체</button>
                  <button type="button" class="chip ${state.omrFilter === 'unanswered' ? 'is-active' : ''}" style="min-height:36px;padding:4px 10px;font-size:0.78rem;" data-omr-filter="unanswered">안 품 (${unansweredNums.length})</button>
                  <button type="button" class="chip ${state.omrFilter === 'flagged' ? 'is-active' : ''}" style="min-height:36px;padding:4px 10px;font-size:0.78rem;" data-omr-filter="flagged">표시 (${state.flags.size})</button>
                </div>
              </div>

              ${omrList.length ? `
                <div class="omr-grid">
                  ${omrList.map(item => {
                    const ans = state.picks[item.n];
                    const cls = [
                      'omr-cell',
                      ans ? 'is-answered' : '',
                      item.n === q.n ? 'is-current' : '',
                      state.flags.has(item.n) ? 'is-flagged' : '',
                    ].filter(Boolean).join(' ');
                    return `
                      <button type="button" class="${cls}" data-jump-q="${item.n - 1}" aria-label="${item.n}번 ${ans ? `${ans}번 선택` : '미응답'}">
                        <span>${item.n}</span>
                        <small>${ans ? circledNum(ans) : '·'}</small>
                      </button>`;
                  }).join('')}
                </div>
              ` : `<p class="muted-note" style="margin-top:10px;font-size:0.84rem;">해당하는 문항이 없어요.</p>`}
            </div>
          </div>
        </div>

        ${state.showSubmitModal ? `
          <div class="sheet-backdrop" id="submit-confirm-modal" role="dialog" aria-modal="true" aria-label="답안 제출 확인">
            <div class="sheet-panel">
              <div class="sheet-head">
                <h2>답안을 제출할까요?</h2>
                <button type="button" class="btn-icon" id="btn-cancel-submit" aria-label="닫기">✕</button>
              </div>
              <p style="margin-bottom:12px;">
                총 50문항 중 <strong class="tnum">${answeredCount}문항</strong>에 답을 골랐어요.
                ${unansweredNums.length > 0 ? `<br><span style="color:var(--seal);font-weight:700;">아직 안 푼 문제 ${unansweredNums.length}개가 남아 있어요.</span>` : ' 모든 문항에 답을 적었어요!'}
              </p>
              ${unansweredNums.length > 0 ? `
                <div class="chip-row" style="margin-bottom:14px;">
                  ${unansweredNums.slice(0, 15).map(n => `
                    <button type="button" class="chip" data-jump-unans="${n - 1}">${n}번 가기</button>
                  `).join('')}
                  ${unansweredNums.length > 15 ? `<span class="muted-note">외 ${unansweredNums.length - 15}개</span>` : ''}
                </div>
              ` : ''}
              <div style="display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;">
                <button type="button" class="btn btn-secondary" id="btn-back-to-exam">돌아가서 확인</button>
                <button type="button" class="btn btn-primary" id="btn-confirm-submit">채점하고 결과 보기</button>
              </div>
            </div>
          </div>
        ` : ''}
      `;

      // 이벤트 연결
      const triggerZoom = () => openLightbox(q.img, `${q.n}번 · ${q.stem}`);
      container.querySelector('#q-img-trigger')?.addEventListener('click', triggerZoom);
      container.querySelector('#q-img-trigger')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); triggerZoom(); }
      });
      container.querySelector('#btn-zoom-q')?.addEventListener('click', triggerZoom);

      container.querySelectorAll('[data-pick]').forEach(b => {
        b.addEventListener('click', () => {
          state.picks[q.n] = Number(b.dataset.pick);
          persistSnapshot();
          drawExam();
        });
      });

      container.querySelector('#btn-flag-q')?.addEventListener('click', () => {
        if (state.flags.has(q.n)) state.flags.delete(q.n);
        else state.flags.add(q.n);
        persistSnapshot();
        drawExam();
      });

      container.querySelector('#btn-prev-q')?.addEventListener('click', () => {
        state.idx = Math.max(0, state.idx - 1);
        persistSnapshot();
        drawExam();
      });
      container.querySelector('#btn-next-q')?.addEventListener('click', () => {
        state.idx = Math.min(paper.questions.length - 1, state.idx + 1);
        persistSnapshot();
        drawExam();
      });
      container.querySelector('#btn-next-unanswered')?.addEventListener('click', () => {
        const nextNum = unansweredNums.find(n => n > q.n) || unansweredNums[0];
        if (nextNum) { state.idx = nextNum - 1; drawExam(); }
      });

      container.querySelectorAll('[data-omr-filter]').forEach(b => {
        b.addEventListener('click', () => { state.omrFilter = b.dataset.omrFilter; drawExam(); });
      });
      container.querySelectorAll('[data-jump-q]').forEach(b => {
        b.addEventListener('click', () => { state.idx = Number(b.dataset.jumpQ); persistSnapshot(); drawExam(); });
      });

      container.querySelector('#btn-pause-timer')?.addEventListener('click', () => {
        state.paused = !state.paused;
        toast(state.paused ? '타이머를 잠시 멈췄어요.' : '타이머를 다시 시작했어요.');
        drawExam();
      });

      container.querySelector('#btn-save-exit')?.addEventListener('click', async () => {
        await persistSnapshot();
        stopTimer();
        toast('지금까지 푼 내용을 안전하게 저장했어요. 홈에서 이어 풀 수 있어요.', 'success');
        location.hash = '#/exam';
      });

      container.querySelector('#btn-open-submit')?.addEventListener('click', () => {
        state.showSubmitModal = true;
        drawExam();
      });
      container.querySelector('#btn-cancel-submit')?.addEventListener('click', () => {
        state.showSubmitModal = false;
        drawExam();
      });
      container.querySelector('#btn-back-to-exam')?.addEventListener('click', () => {
        state.showSubmitModal = false;
        drawExam();
      });
      container.querySelectorAll('[data-jump-unans]').forEach(b => {
        b.addEventListener('click', () => {
          state.idx = Number(b.dataset.jumpUnans);
          state.showSubmitModal = false;
          drawExam();
        });
      });
      container.querySelector('#btn-confirm-submit')?.addEventListener('click', finishAndGrade);
    };

    await persistSnapshot();
    drawExam();
  }

  // ---------------- 2. 실전 채점 결과 리포트 ----------------
  function renderExamResult(paper, attempt, answers) {
    const gradeInfo = calcGrade(paper.level, attempt.score);
    const wrongItems = answers
      .map((a, i) => ({ a, q: paper.questions[i] }))
      .filter(x => !x.a.ok);

    // 시대별 정답률 집계 (해설 분류가 있는 경우)
    const eraMap = new Map();
    for (const a of answers) {
      if ((!a.era && !a.unit) || a.era === '통합') continue;
      const e = resolveEra(a.era || a.unit);
      if (!eraMap.has(e.name)) eraMap.set(e.name, { era: e, total: 0, ok: 0 });
      const row = eraMap.get(e.name);
      row.total += 1;
      if (a.ok) row.ok += 1;
    }
    const eraRows = Array.from(eraMap.values()).sort((x, y) => ERAS.indexOf(x.era) - ERAS.indexOf(y.era));

    let reviewNum = wrongItems[0]?.q.n || 1;
    let onlyWrong = wrongItems.length > 0;

    const drawResult = () => {
      const reviewQ = paper.questions[reviewNum - 1];
      const reviewA = answers[reviewNum - 1];

      container.innerHTML = `
        <section class="result-hero">
          <div>
            <span class="page-kicker">제${paper.round}회 ${levelName(paper.level)}</span>
            <div style="display:flex;align-items:baseline;gap:12px;margin:6px 0;">
              <span class="score-big">${attempt.score}점</span>
              <span class="badge ${gradeInfo.passed ? 'badge-celadon' : 'badge-seal'}" style="font-size:0.95rem;padding:5px 12px;">
                ${gradeInfo.passed ? `${gradeInfo.label} 합격 기준 달성!` : '합격 기준 60점에 조금 못 미쳤어요'}
              </span>
            </div>
            <p class="page-desc" style="margin-top:4px;">
              ${gradeInfo.passed
                ? '정말 수고했어요! 틀린 문제만 가볍게 정리하면 실제 시험장에서도 든든할 거예요.'
                : '괜찮아요, 처음부터 완벽한 사람은 없어요. 틀린 문제들은 오답 노트에 차곡차곡 담아 두었어요.'}
            </p>
            <div class="chip-row" style="margin-top:12px;">
              <span class="badge tnum">정답 ${attempt.correct} / ${attempt.total}문항</span>
              <span class="badge tnum">틀린 문항 ${wrongItems.length}개</span>
              <span class="badge tnum">소요 시간 ${formatKoreanDuration(attempt.ms)}</span>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;">
              <a class="btn btn-primary btn-sm" href="#/wrong">오답 노트에서 복습하기</a>
              <a class="btn btn-secondary btn-sm" href="#/exam">기출 목록으로</a>
              <a class="btn btn-ghost btn-sm" href="#/me">나의 기록 보기</a>
            </div>
          </div>
          ${stampSvg({ passed: gradeInfo.passed, gradeLabel: gradeInfo.label, score: attempt.score })}
        </section>

        <!-- 시대별 정답률 -->
        <section class="section-block panel">
          <h2 class="section-title" style="margin-bottom:10px;">시대별 정답률</h2>
          ${eraRows.length ? `
            <div class="bar-list">
              ${eraRows.map(r => {
                const pct = Math.round((r.ok / r.total) * 100);
                return `
                  <div class="bar-row">
                    <span style="font-weight:700;">${esc(r.era.name)}</span>
                    <div class="bar-track"><div class="bar-seg-a" style="width:${pct}%"></div></div>
                    <span class="bar-count tnum">${pct}% (${r.ok}/${r.total})</span>
                  </div>`;
              }).join('')}
            </div>
          ` : `
            <p class="muted-note">이 회차는 시대 분류가 아직 준비 중이에요. 아래 문항별 표에서 모든 문제를 확인해 보세요.</p>
          `}
        </section>

        <!-- 문항별 정오표 -->
        <section class="section-block panel">
          <div class="section-head">
            <div>
              <h2 class="section-title">문항별 정오표</h2>
              <p class="section-sub">번호를 누르면 아래에서 해당 문제 이미지와 해설을 바로 확인해요.</p>
            </div>
            <div class="chip-row">
              <button type="button" class="chip ${onlyWrong ? 'is-active' : ''}" id="res-filter-wrong">틀린 문제만 (${wrongItems.length})</button>
              <button type="button" class="chip ${!onlyWrong ? 'is-active' : ''}" id="res-filter-all">전체 50문항</button>
            </div>
          </div>
          <div class="item-grid-50">
            ${answers.filter(a => !onlyWrong || !a.ok).map(a => `
              <button type="button" class="item-pill ${a.ok ? 'is-ok' : 'is-bad'}"
                style="${a.n === reviewNum ? 'box-shadow:0 0 0 2.5px var(--ink);' : ''}"
                data-res-q="${a.n}">
                <span class="tnum">${a.n}번</span>
                <small>${a.ok ? '○' : '✕'}</small>
              </button>
            `).join('')}
          </div>
        </section>

        <!-- 선택한 문항 해설 보기 -->
        <section class="section-block">
          <h2 class="section-title" style="margin-bottom:12px;">${reviewQ.n}번 문제 해설</h2>
          <div class="exam-workspace">
            <div class="q-image-card">
              <div class="q-meta-bar">
                <span class="badge badge-celadon tnum">${reviewQ.n}번 · ${reviewQ.pts}점</span>
                <span class="badge tnum">내 답: ${reviewA.pick ? circledNum(reviewA.pick) : '미응답'}</span>
                <button type="button" class="btn btn-secondary btn-sm" id="res-zoom-img">크게 보기</button>
              </div>
              <div class="q-img-frame" id="res-img-frame" role="button" tabindex="0">
                <img src="${esc(reviewQ.img)}" alt="${esc(reviewQ.stem)}">
                <span class="q-zoom-pill">눌러서 크게 보기 +</span>
              </div>
            </div>
            <div>
              ${renderCommentaryHtml(reviewQ, reviewA.pick)}
            </div>
          </div>
        </section>
      `;

      container.querySelector('#res-filter-wrong')?.addEventListener('click', () => { onlyWrong = true; drawResult(); });
      container.querySelector('#res-filter-all')?.addEventListener('click', () => { onlyWrong = false; drawResult(); });
      container.querySelectorAll('[data-res-q]').forEach(b => {
        b.addEventListener('click', () => { reviewNum = Number(b.dataset.resQ); drawResult(); });
      });
      const z = () => openLightbox(reviewQ.img, `${reviewQ.n}번 · ${reviewQ.stem}`);
      container.querySelector('#res-zoom-img')?.addEventListener('click', z);
      container.querySelector('#res-img-frame')?.addEventListener('click', z);
    };

    drawResult();
  }

  // ---------------- 3. 연습 모드 / 빠른 10문제 / 단원·주제별 풀이 ----------------
  async function startPracticeSession({ title, questions, mode = 'practice', paperId = '', level = 'a' }) {
    if (!questions.length) {
      container.innerHTML = `
        <div class="page-head">
          <div>
            <h1 class="page-title">${esc(title)}</h1>
          </div>
          <a class="btn btn-ghost btn-sm" href="#/exam">← 기출 목록으로</a>
        </div>
        ${renderEmpty({
          title: '아직 이 조건에 연결된 기출문제가 없어요',
          body: '다른 단원이나 시대를 골라 보거나, 기출 10문제 빠른 풀기로 연습해 보세요.',
          actionLabel: '기출 10문제 바로 풀기',
          actionHref: '#/exam?quick=10',
        })}
      `;
      return;
    }

    const startedAt = Date.now();
    let idx = 0;
    const records = new Map(); // idx -> { pick, ok, reason }
    let finished = false;

    const onKey = (e) => {
      if (finished || !document.getElementById('img-lightbox')?.hidden) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      const q = questions[idx];
      const optCount = q.paper.endsWith('b') ? 4 : 5;
      if (e.key >= '1' && e.key <= String(optCount) && !records.has(idx)) {
        handlePick(Number(e.key));
      } else if (e.key === 'ArrowRight') {
        if (idx < questions.length - 1) { idx += 1; drawPractice(); }
      } else if (e.key === 'ArrowLeft') {
        if (idx > 0) { idx -= 1; drawPractice(); }
      } else if (e.key.toLowerCase() === 'z') {
        openLightbox(q.img, `${q.n}번 · ${q.stem}`);
      }
    };
    document.addEventListener('keydown', onKey);
    registerCleanup(() => document.removeEventListener('keydown', onKey));

    const handlePick = async (pick) => {
      if (records.has(idx)) return;
      const q = questions[idx];
      const ok = isQuestionCorrect(q, pick);
      records.set(idx, { pick, ok, reason: '' });
      if (!ok) {
        await addWrongNote(q, pick);
        toast('오답 노트에 자동으로 담아 두었어요.');
      }
      await recordStudyActivity({ quiz: 1 });
      drawPractice();
      showCommentary(container.querySelector('.commentary-box'));
    };

    const finishPractice = async () => {
      if (finished) return;
      if (!records.size) { toast('한 문제 이상 풀면 저장할 수 있어요.'); return; }
      finished = true;
      document.removeEventListener('keydown', onKey);
      const answers = [...records.entries()].sort((a, b) => a[0] - b[0]).map(([i, rec]) => {
        const q = questions[i];
        return { q: q.id, n: q.n, pick: rec.pick, ok: rec.ok, pts: q.pts, era: q.era, unit: q.unit };
      });
      const totalPts = answers.reduce((acc, a) => acc + a.pts, 0) || 1;
      const earnedPts = answers.reduce((acc, a) => acc + (a.ok ? a.pts : 0), 0);
      const pctScore = Math.round((earnedPts / totalPts) * 100);
      const correctCount = answers.filter(a => a.ok).length;
      const gradeInfo = calcGrade(level, pctScore);

      await saveAttempt({
        mode,
        paper: paperId || '',
        level,
        score: pctScore,
        grade: 0,
        total: answers.length,
        correct: correctCount,
        ms: Date.now() - startedAt,
        answers,
      });

      container.innerHTML = `
        <section class="result-hero">
          <div>
            <span class="page-kicker">${esc(title)}</span>
            <div style="display:flex;align-items:baseline;gap:12px;margin:6px 0;">
              <span class="score-big">${pctScore}점</span>
              <span class="badge badge-celadon tnum">${correctCount} / ${answers.length}문항 정답</span>
            </div>
            <p class="page-desc">
              ${pctScore >= 70
                ? '차분하게 잘 풀어냈어요! 틀린 문제는 오답 노트에서 두 번 연속 맞혀 졸업시켜 보세요.'
                : '좋은 연습이었어요! 틀린 문제는 자동으로 오답 노트에 정리해 두었으니 가볍게 복습해 봐요.'}
            </p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px;">
              <a class="btn btn-primary" href="#/wrong">오답 노트 확인</a>
              <a class="btn btn-secondary" href="#/exam">기출 목록으로</a>
              <a class="btn btn-ghost" href="#/home">홈으로</a>
            </div>
          </div>
          ${answers.length >= 50 ? stampSvg({ passed: gradeInfo.passed, gradeLabel: gradeInfo.label, score: pctScore }) : ''}
        </section>
      `;
    };

    let shown = -1;
    const drawPractice = () => {
      const moved = shown !== -1 && shown !== idx;
      shown = idx;
      if (moved) queueMicrotask(scrollToQuestion);
      const q = questions[idx];
      const optCount = q.paper.endsWith('b') ? 4 : 5;
      const rec = records.get(idx);
      const solvedCount = records.size;

      container.innerHTML = `
        <div class="exam-topbar">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <a class="btn btn-ghost btn-sm" href="#/exam">← 목록</a>
            <strong style="font-family:var(--font-serif);">${esc(title)}</strong>
            <span class="badge badge-celadon tnum">${idx + 1} / ${questions.length}</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="badge tnum">채점 완료 ${solvedCount}/${questions.length}</span>
            <button type="button" class="btn btn-primary btn-sm" id="btn-finish-practice">연습 마치고 저장</button>
          </div>
        </div>

        <div class="exam-workspace">
          <div class="q-image-card">
            <div class="q-meta-bar">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span class="badge badge-celadon tnum">${paperName(q.paper)} ${q.n}번</span>
                <span class="badge tnum">${q.pts}점</span>
                ${rec && q.era ? `<span class="badge">${esc(q.era)}</span>` : ''}
                ${rec && q.kind ? `<span class="badge">${esc(q.kind)}</span>` : ''}
              </div>
              <button type="button" class="btn btn-secondary btn-sm" id="p-zoom-btn">크게 보기</button>
            </div>
            <div class="q-img-frame" id="p-img-trigger" role="button" tabindex="0" aria-label="${q.n}번 문제 크게 보기">
              <img src="${esc(q.img)}" alt="${esc(q.stem)}">
              <span class="q-zoom-pill">눌러서 크게 보기 +</span>
            </div>
          </div>

          <div class="exam-side-col">
            <div class="panel">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                <strong>${rec ? '채점 결과' : '정답을 고르면 바로 채점돼요'}</strong>
                <span class="muted-note" style="font-size:0.8rem;">키보드 1~${optCount} · ← →</span>
              </div>
              <div class="answer-dock">
              <div class="choice-list ${optCount === 4 ? 'is-four' : ''}">
                ${Array.from({ length: optCount }, (_, i) => i + 1).map(n => {
                  let cls = 'choice-btn';
                  if (rec) {
                    if (q.ans === 0 || n === q.ans) cls += ' is-correct';
                    else if (n === rec.pick) cls += ' is-wrong';
                  }
                  return `
                    <button type="button" class="${cls}" data-p-pick="${n}" ${rec ? 'disabled' : ''}>
                      ${circledNum(n)}
                    </button>`;
                }).join('')}
              </div>

              <div class="q-nav-row" style="margin-top:14px;">
                <button type="button" class="btn btn-secondary" id="p-prev" ${idx === 0 ? 'disabled' : ''}>← 이전</button>
                ${idx < questions.length - 1
                  ? `<button type="button" class="btn btn-primary" id="p-next">다음 문제 →</button>`
                  : `<button type="button" class="btn btn-primary" id="p-done-last">결과 저장하기 ✓</button>`}
              </div>
              </div>
            </div>

            ${rec ? renderCommentaryHtml(q, rec.pick, { showWrongReason: true, currentReason: rec.reason }) : ''}
          </div>
        </div>
      `;

      const z = () => openLightbox(q.img, `${q.n}번 · ${q.stem}`);
      container.querySelector('#p-zoom-btn')?.addEventListener('click', z);
      container.querySelector('#p-img-trigger')?.addEventListener('click', z);
      container.querySelector('#p-img-trigger')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); z(); }
      });

      container.querySelectorAll('[data-p-pick]').forEach(b => {
        b.addEventListener('click', () => handlePick(Number(b.dataset.pPick)));
      });
      container.querySelector('#p-prev')?.addEventListener('click', () => { idx -= 1; drawPractice(); });
      container.querySelector('#p-next')?.addEventListener('click', () => { idx += 1; drawPractice(); });
      container.querySelector('#p-done-last')?.addEventListener('click', finishPractice);
      container.querySelector('#btn-finish-practice')?.addEventListener('click', finishPractice);

      container.querySelectorAll('[data-wrong-reason]').forEach(btn => {
        btn.addEventListener('click', async () => {
          const reason = btn.dataset.wrongReason;
          const r = records.get(idx);
          if (r) r.reason = reason;
          await addWrongNote(q, r?.pick || 0, reason);
          toast('틀린 이유를 오답 노트에 기록했어요.', 'success');
          drawPractice();
        });
      });
    };

    drawPractice();
  }

  // URL 직행 라우팅 실행
  if (qResume === '1' && prog.inProgressExam) {
    await startRealExam(prog.inProgressExam.paperId, prog.inProgressExam);
    return () => cleanups.forEach(fn => fn());
  }
  if (qPaper && qMode === 'exam') {
    await startRealExam(qPaper);
    return () => cleanups.forEach(fn => fn());
  }
  if (qPaper && qMode === 'practice') {
    const paper = await loadPaper(qPaper);
    await startPracticeSession({
      title: `제${paper.round}회 ${levelName(paper.level)} 연습 모드`,
      questions: paper.questions,
      mode: 'practice',
      paperId: paper.id,
      level: paper.level,
    });
    return () => cleanups.forEach(fn => fn());
  }
  if (qQuick) {
    const lim = Math.min(50, Math.max(5, Number(qQuick) || 10));
    const qs = await loadQuestions({ limit: lim, shuffle: true, level: prog.goal?.level || 'a' });
    await startPracticeSession({
      title: `기출 ${lim}문제 빠른 풀기`,
      questions: qs,
      mode: 'practice',
      level: qs[0]?.paper.endsWith('b') ? 'b' : 'a',
    });
    return () => cleanups.forEach(fn => fn());
  }
  if (qUnit) {
    const unitObj = (content.units || []).find(u => u.id === qUnit);
    const qs = await loadQuestions({ unit: qUnit });
    await startPracticeSession({
      title: `${unitObj ? unitObj.title : qUnit} 기출 풀기`,
      questions: qs,
      mode: 'unit',
    });
    return () => cleanups.forEach(fn => fn());
  }
  if (qEra) {
    const qs = await loadQuestions({ era: qEra });
    await startPracticeSession({ title: `${qEra} 시대별 기출`, questions: qs, mode: 'unit' });
    return () => cleanups.forEach(fn => fn());
  }
  if (qKind) {
    const qs = await loadQuestions({ kind: qKind });
    await startPracticeSession({ title: `${qKind} 유형별 기출`, questions: qs, mode: 'unit' });
    return () => cleanups.forEach(fn => fn());
  }
  if (qIds) {
    const idList = qIds.split(',').map(s => s.trim()).filter(Boolean);
    const qs = await loadQuestions({ ids: idList });
    await startPracticeSession({ title: qTitle ? `${qTitle} 빈출 기출` : '선택 문항 풀기', questions: qs, mode: 'review' });
    return () => cleanups.forEach(fn => fn());
  }

  // ---------------- 4. 기출 선택 허브 (연도별 → 회차 → 심화/기본) ----------------
  let selectedYear = '2026';
  let levelFilter = 'all'; // 'all' | 'a' | 'b'

  // 회차별 응시 횟수 & 최고 점수 계산
  const statsByPaper = new Map();
  for (const att of attempts) {
    if (!att.paper || att.mode !== 'exam') continue;
    const prev = statsByPaper.get(att.paper) || { count: 0, bestScore: 0, bestGrade: 0 };
    prev.count += 1;
    if (att.score >= prev.bestScore) {
      prev.bestScore = att.score;
      prev.bestGrade = att.grade;
    }
    statsByPaper.set(att.paper, prev);
  }

  const drawHub = () => {
    const yearPapers = papers.filter(p =>
      p.date.startsWith(selectedYear) &&
      (levelFilter === 'all' || p.level === levelFilter)
    );

    // 같은 회차끼리 묶기
    const roundsMap = new Map();
    for (const p of yearPapers) {
      if (!roundsMap.has(p.round)) roundsMap.set(p.round, { round: p.round, date: p.date, items: [] });
      roundsMap.get(p.round).items.push(p);
    }
    const roundGroups = Array.from(roundsMap.values());

    container.innerHTML = `
      <div class="page-head">
        <div>
          <span class="page-kicker">제57~81회</span>
          <h1 class="page-title">기출문제 풀기</h1>
          <p class="page-desc">실제 시험지 이미지로 실전(80분/70분)과 연습(즉시 해설) 두 가지 방식으로 공부해요.</p>
        </div>
        <button type="button" class="btn btn-primary" id="btn-hub-quick10">10문제 빠른 풀기 →</button>
      </div>

      ${prog.inProgressExam ? `
        <div class="resume-strip section-block">
          <div>
            <span class="badge badge-celadon">이어 풀기</span>
            <h2 class="section-title" style="margin-top:4px;">
              제${prog.inProgressExam.round}회 ${levelName(prog.inProgressExam.level)} 실전 (${Object.keys(prog.inProgressExam.picks || {}).length}/50 응답)
            </h2>
          </div>
          <a class="btn btn-primary" href="#/exam?resume=1">저장한 곳부터 이어 풀기</a>
        </div>
      ` : ''}

      <!-- 연도별 선택 -->
      <section class="section-block">
        <div class="tabs-bar" role="tablist" aria-label="시행 연도 선택">
          ${YEARS.map(y => {
            const cnt = papers.filter(p => p.date.startsWith(y)).length;
            return `<button type="button" class="tab-btn ${selectedYear === y ? 'is-active' : ''}" role="tab" aria-selected="${selectedYear === y}" data-year="${y}">${y}년 (${cnt})</button>`;
          }).join('')}
        </div>

        <div class="chip-row" style="margin-bottom:16px;">
          <button type="button" class="chip ${levelFilter === 'all' ? 'is-active' : ''}" data-lv="all">전체 (심화 ${papers.filter(p => p.level === 'a').length} · 기본 ${papers.filter(p => p.level === 'b').length})</button>
          <button type="button" class="chip ${levelFilter === 'a' ? 'is-active' : ''}" data-lv="a">심화만 (1·2·3급)</button>
          <button type="button" class="chip ${levelFilter === 'b' ? 'is-active' : ''}" data-lv="b">기본만 (4·5·6급)</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:14px;">
          ${roundGroups.map(g => `
            <div class="panel" style="padding:16px 18px;">
              <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:12px;">
                <h2 style="font-size:1.12rem;">제${g.round}회</h2>
                <span class="muted-note tnum">${formatKoreanDate(g.date)} 시행</span>
              </div>
              <div class="paper-grid">
                ${g.items.map(p => {
                  const rec = statsByPaper.get(p.id);
                  const lvLabel = levelName(p.level);
                  const gInfo = rec ? calcGrade(p.level, rec.bestScore) : null;
                  return `
                    <article class="paper-card ${p.available ? 'is-ready' : 'is-locked'}">
                      <div>
                        <div class="paper-head">
                          <span class="paper-round">${lvLabel} (${p.level === 'a' ? '1~3급' : '4~6급'})</span>
                          ${p.available
                            ? (p.hasCommentary
                                ? `<span class="badge badge-celadon">상세 해설</span>`
                                : `<span class="badge">정답·이미지</span>`)
                            : `<span class="badge">준비 중</span>`}
                        </div>
                        <p class="muted-note tnum" style="margin-top:6px;">
                          50문항 · ${p.level === 'a' ? '80분 · 5지선다' : '70분 · 4지선다'}
                        </p>
                        ${rec ? `
                          <div class="chip-row" style="margin-top:8px;">
                            <span class="badge badge-ok tnum">${rec.count}회 풀이</span>
                            <span class="badge badge-gold tnum">최고 ${rec.bestScore}점 (${gInfo.label})</span>
                          </div>
                        ` : ''}
                      </div>

                      ${p.available ? `
                        <div class="paper-actions">
                          <button type="button" class="btn btn-primary btn-sm" data-start-exam="${p.id}">실전 모드</button>
                          <button type="button" class="btn btn-secondary btn-sm" data-start-practice="${p.id}">연습 모드</button>
                        </div>
                      ` : `
                        <button type="button" class="btn btn-ghost btn-sm" disabled>곧 공개될 예정이에요</button>
                      `}
                    </article>`;
                }).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- 맞춤 풀기: 시대별 · 유형별 · 10문제 빠른 풀기 -->
      <section class="section-block grid-2">
        <div class="panel">
          <h2 class="section-title" style="margin-bottom:6px;">시대별 골라 풀기</h2>
          <p class="muted-note" style="margin-bottom:12px;">집중해서 보완하고 싶은 시대 문제만 모아요.</p>
          <div class="chip-row">
            ${ERAS.map(e => `<a class="chip" href="#/exam?era=${encodeURIComponent(e.short)}">${esc(e.short)}</a>`).join('')}
          </div>
        </div>
        <div class="panel">
          <h2 class="section-title" style="margin-bottom:6px;">유형별 골라 풀기</h2>
          <p class="muted-note" style="margin-bottom:12px;">사료·사진·지도·연표 등 약한 문제 형식을 집중 연습해요.</p>
          <div class="chip-row">
            ${KINDS.map(k => `<a class="chip" href="#/exam?kind=${encodeURIComponent(k)}">${esc(k)}</a>`).join('')}
          </div>
        </div>
      </section>
    `;

    container.querySelector('#btn-hub-quick10')?.addEventListener('click', () => {
      location.hash = '#/exam?quick=10';
    });
    container.querySelectorAll('[data-year]').forEach(b => {
      b.addEventListener('click', () => { selectedYear = b.dataset.year; drawHub(); });
    });
    container.querySelectorAll('[data-lv]').forEach(b => {
      b.addEventListener('click', () => { levelFilter = b.dataset.lv; drawHub(); });
    });
    container.querySelectorAll('[data-start-exam]').forEach(b => {
      b.addEventListener('click', () => { location.hash = `#/exam?paper=${b.dataset.startExam}&mode=exam`; });
    });
    container.querySelectorAll('[data-start-practice]').forEach(b => {
      b.addEventListener('click', () => { location.hash = `#/exam?paper=${b.dataset.startPractice}&mode=practice`; });
    });
  };

  drawHub();
  return () => cleanups.forEach(fn => fn());
}
