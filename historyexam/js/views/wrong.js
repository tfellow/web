// 7. 오답 노트 (#/wrong)
// 틀린 문제를 시대별로 정리, 왜 틀렸는지 표시(몰랐음·헷갈림·실수), 다시 풀어 두 번 연속 맞히면 졸업!

import { loadProgress, saveProgress, loadQuestions } from '../api.js?v=1';
import { ERAS, resolveEra } from '../motifs.js?v=1';
import {
  esc, circledNum, recordStudyActivity, renderEmpty, openLightbox, toast, paperName, scrollToQuestion, showCommentary,
} from '../ui.js?v=1';

const REASONS = [
  { code: 'unknown', label: '몰랐음' },
  { code: 'confused', label: '헷갈림' },
  { code: 'mistake', label: '실수' },
];

export async function renderWrong(container, { content }) {
  let prog = await loadProgress();
  const unitsById = Object.fromEntries((content.units || []).map(u => [u.id, u]));

  let tab = 'active'; // 'active' | 'graduated'
  let eraFilter = '전체';
  let reasonFilter = '전체';

  // 오답 다시 풀기 세션
  let retryQueue = null; // null | { questions: [Q...], idx: 0, picked: null }

  const getAllNotes = () => {
    const notes = Object.values(prog.wrongNotes || {});
    return notes.map(n => {
      const eraLabel = n.era || (n.unit && unitsById[n.unit]?.era) || '여러 시대';
      const eraObj = ['여러 시대', '통합'].includes(eraLabel) ? null : resolveEra(eraLabel);
      return {
        ...n,
        eraDisplay: eraObj ? eraObj.name : '여러 시대',
      };
    }).sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  };

  const launchRetry = async (qids) => {
    const qs = await loadQuestions({ ids: qids });
    if (!qs.length) {
      toast('해당 문항 데이터를 찾을 수 없어요.', 'error');
      return;
    }
    retryQueue = { questions: qs, idx: 0, picked: null, ok: null };
    drawRetry();
  };

  const drawRetry = () => {
    const q = retryQueue.questions[retryQueue.idx];
    const optCount = q.paper.endsWith('b') ? 4 : 5;
    const note = prog.wrongNotes?.[q.id] || { streak: 0, reason: '' };
    const { picked, ok } = retryQueue;

    container.innerHTML = `
      <div class="exam-topbar">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-ghost btn-sm" id="wr-back">← 오답 노트로</button>
          <strong style="font-family:var(--font-serif);">오답 다시 풀기</strong>
          <span class="badge badge-celadon tnum">${retryQueue.idx + 1} / ${retryQueue.questions.length}</span>
        </div>
        <div class="streak-dots" aria-label="졸업까지 연속 정답 ${note.streak}/2">
          <span class="streak-dot ${note.streak >= 1 ? 'is-filled' : ''}"></span>
          <span class="streak-dot ${note.streak >= 2 ? 'is-filled' : ''}"></span>
          <span style="font-size:0.82rem;font-weight:700;margin-left:4px;">${note.streak >= 2 ? '졸업!' : `연속 ${note.streak}/2`}</span>
        </div>
      </div>

      <div class="exam-workspace">
        <div class="q-image-card">
          <div class="q-meta-bar">
            <span class="badge badge-celadon tnum">${paperName(q.paper)} ${q.n}번 (${q.pts}점)</span>
            <button type="button" class="btn btn-secondary btn-sm" id="wr-zoom">크게 보기</button>
          </div>
          <div class="q-img-frame" id="wr-img-box" role="button" tabindex="0">
            <img src="${esc(q.img)}" alt="${esc(q.stem)}">
            <span class="q-zoom-pill">눌러서 크게 보기 +</span>
          </div>
        </div>

        <div class="exam-side-col">
          <div class="panel">
            <strong style="display:block;margin-bottom:10px;">이번엔 맞혀 볼까요? (두 번 연속 맞히면 졸업!)</strong>
            <div class="answer-dock">
            <div class="choice-list ${optCount === 4 ? 'is-four' : ''}">
              ${Array.from({ length: optCount }, (_, i) => i + 1).map(n => {
                let cls = 'choice-btn';
                if (picked !== null) {
                  if (q.ans === 0 || n === q.ans) cls += ' is-correct';
                  else if (n === picked) cls += ' is-wrong';
                }
                return `<button type="button" class="${cls}" data-wr-pick="${n}" ${picked !== null ? 'disabled' : ''}>${circledNum(n)}</button>`;
              }).join('')}
            </div>
            ${picked !== null ? `
              <div style="margin-top:12px;display:flex;justify-content:flex-end;gap:8px;">
                ${retryQueue.idx < retryQueue.questions.length - 1
                  ? `<button type="button" class="btn btn-primary" id="wr-next">다음 오답 →</button>`
                  : `<button type="button" class="btn btn-primary" id="wr-finish">오답 노트로 돌아가기 ✓</button>`}
              </div>
            ` : ''}
            </div>

            ${picked !== null ? `
              <div class="answer-result panel ${ok ? 'panel-accent' : 'panel-seal'}" style="margin-top:14px;">
                <strong>
                  ${ok
                    ? (note.graduated
                        ? '축하해요! 두 번 연속 맞혀서 오답 노트에서 졸업했어요!'
                        : '정답이에요! 한 번만 더 맞히면 졸업이에요.')
                    : `아쉬워요! 정답은 ${circledNum(q.ans)}번이에요. 다시 차근차근 익혀 봐요.`}
                </strong>
                ${q.why ? `<p style="margin-top:8px;font-size:0.92rem;">${esc(q.why)}</p>` : ''}
                ${q.tip ? `<p class="muted-note" style="margin-top:6px;">요령: ${esc(q.tip)}</p>` : ''}
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    `;

    const z = () => openLightbox(q.img, `${q.n}번 · ${q.stem}`);
    container.querySelector('#wr-zoom')?.addEventListener('click', z);
    container.querySelector('#wr-img-box')?.addEventListener('click', z);
    container.querySelector('#wr-back')?.addEventListener('click', () => { retryQueue = null; drawList(); });
    container.querySelector('#wr-finish')?.addEventListener('click', () => { retryQueue = null; drawList(); });
    container.querySelector('#wr-next')?.addEventListener('click', () => {
      retryQueue.idx += 1;
      retryQueue.picked = null;
      retryQueue.ok = null;
      drawRetry();
      scrollToQuestion();
    });

    container.querySelectorAll('[data-wr-pick]').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (retryQueue.picked !== null) return;
        const pick = Number(btn.dataset.wrPick);
        const isOk = q.ans === 0 || pick === q.ans;
        retryQueue.picked = pick;
        retryQueue.ok = isOk;

        prog = await loadProgress();
        const curNote = prog.wrongNotes?.[q.id] || { qid: q.id, paper: q.paper, n: q.n, streak: 0, graduated: false };
        if (isOk) {
          curNote.streak = (curNote.streak || 0) + 1;
          if (curNote.streak >= 2) {
            curNote.graduated = true;
            toast('2회 연속 정답으로 오답 졸업 도장을 찍었어요!', 'success');
          }
        } else {
          curNote.streak = 0;
          curNote.graduated = false;
        }
        curNote.updatedAt = new Date().toISOString();
        prog.wrongNotes[q.id] = curNote;
        await saveProgress(prog);
        await recordStudyActivity({ quiz: 1, graduated: curNote.graduated });
        drawRetry();
        showCommentary(container.querySelector('.answer-result'));
      });
    });
  };

  const drawList = () => {
    const all = getAllNotes();
    const activeNotes = all.filter(n => !n.graduated);
    const gradNotes = all.filter(n => n.graduated);
    const baseList = tab === 'active' ? activeNotes : gradNotes;

    const filtered = baseList.filter(n =>
      (eraFilter === '전체' || n.eraDisplay === eraFilter) &&
      (reasonFilter === '전체' || (reasonFilter === 'none' ? !n.reason : n.reason === reasonFilter))
    );

    const eraNamesPresent = Array.from(new Set(baseList.map(n => n.eraDisplay)));

    container.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">오답 노트</h1>
          <p class="page-desc">틀린 이유를 표시하고 다시 풀어 <strong>두 번 연속 맞히면 졸업</strong>해요.</p>
        </div>
        ${tab === 'active' && filtered.length ? `
          <button type="button" class="btn btn-primary" id="btn-retry-all">
            지금 보이는 ${filtered.length}문제 다시 풀기 →
          </button>
        ` : ''}
      </div>

      <div class="tabs-bar" role="tablist" aria-label="오답 노트 분류">
        <button type="button" class="tab-btn ${tab === 'active' ? 'is-active' : ''}" role="tab" aria-selected="${tab === 'active'}" data-wtab="active">
          복습할 오답 (${activeNotes.length})
        </button>
        <button type="button" class="tab-btn ${tab === 'graduated' ? 'is-active' : ''}" role="tab" aria-selected="${tab === 'graduated'}" data-wtab="graduated">
          졸업한 문제 (${gradNotes.length})
        </button>
      </div>

      ${baseList.length ? `
        <section class="panel section-block" style="display:flex;flex-direction:column;gap:10px;">
          <div class="chip-row" aria-label="시대별 필터">
            <button type="button" class="chip ${eraFilter === '전체' ? 'is-active' : ''}" data-wera="전체">전체 시대</button>
            ${[...ERAS.map(e => e.name), '여러 시대'].filter(nm => eraNamesPresent.includes(nm)).map(nm => `
              <button type="button" class="chip ${eraFilter === nm ? 'is-active' : ''}" data-wera="${esc(nm)}">${esc(nm)}</button>
            `).join('')}
          </div>
          <div class="chip-row" aria-label="틀린 이유 필터">
            <button type="button" class="chip ${reasonFilter === '전체' ? 'is-active' : ''}" data-wreason="전체">이유 전체</button>
            ${REASONS.map(r => `
              <button type="button" class="chip ${reasonFilter === r.code ? 'is-active' : ''}" data-wreason="${r.code}">${r.label}</button>
            `).join('')}
            <button type="button" class="chip ${reasonFilter === 'none' ? 'is-active' : ''}" data-wreason="none">미표시</button>
          </div>
        </section>

        ${filtered.length ? `
          <div class="grid-2">
            ${filtered.map(n => `
              <article class="wrong-card">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <span class="badge badge-celadon tnum">${paperName(n.paper)} ${n.n}번</span>
                    <span class="badge">${esc(n.eraDisplay)}</span>
                  </div>
                  <div class="streak-dots" title="연속 정답 ${n.streak || 0}/2">
                    <span class="streak-dot ${(n.streak || 0) >= 1 ? 'is-filled' : ''}"></span>
                    <span class="streak-dot ${(n.streak || 0) >= 2 ? 'is-filled' : ''}"></span>
                    <span style="font-size:0.78rem;font-weight:700;margin-left:3px;color:var(--celadon);">
                      ${n.graduated ? '졸업 ✓' : `${n.streak || 0}/2`}
                    </span>
                  </div>
                </div>

                <p style="font-weight:700;font-size:0.96rem;">${esc(n.stem || `${paperName(n.paper)} ${n.n}번 문제`)}</p>

                <div>
                  <span style="font-size:0.8rem;color:var(--ink-muted);display:block;margin-bottom:6px;">왜 틀렸나요?</span>
                  <div class="chip-row">
                    ${REASONS.map(r => `
                      <button type="button" class="chip ${n.reason === r.code ? 'is-active' : ''}"
                        style="min-height:38px;padding:4px 12px;font-size:0.82rem;"
                        data-set-reason="${r.code}" data-note-id="${esc(n.qid)}">${r.label}</button>
                    `).join('')}
                  </div>
                </div>

                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:auto;">
                  <button type="button" class="btn btn-primary btn-sm" data-retry-one="${esc(n.qid)}">
                    ${n.graduated ? '다시 확인하기' : '다시 풀기'}
                  </button>
                  ${n.graduated ? `
                    <button type="button" class="btn btn-ghost btn-sm" data-restore-one="${esc(n.qid)}">복습 목록으로</button>
                  ` : ''}
                  ${n.unit ? `<a class="btn btn-ghost btn-sm" href="#/learn/${esc(n.unit)}">단원 복습</a>` : ''}
                </div>
              </article>
            `).join('')}
          </div>
        ` : renderEmpty({
          title: '선택한 필터에 맞는 오답이 없어요',
          body: '다른 시대나 이유 필터를 골라 보세요.',
          actionLabel: '필터 초기화',
          actionAttr: 'id="btn-reset-wfilter"',
        })}
      ` : renderEmpty({
        title: tab === 'active' ? '아직 복습할 오답이 없어요' : '아직 졸업한 문제가 없어요',
        body: tab === 'active'
          ? '기출문제를 풀다 틀린 문제가 생기면 이곳에 자동으로 모여요. 지금 기출 10문제에 도전해 볼까요?'
          : '복습할 오답을 다시 풀어 두 번 연속 맞히면 졸업 목록에 자랑스럽게 쌓여요.',
        actionLabel: '기출문제 풀러 가기',
        actionHref: '#/exam',
      })}
    `;

    container.querySelectorAll('[data-wtab]').forEach(b => {
      b.addEventListener('click', () => { tab = b.dataset.wtab; eraFilter = '전체'; reasonFilter = '전체'; drawList(); });
    });
    container.querySelectorAll('[data-wera]').forEach(b => {
      b.addEventListener('click', () => { eraFilter = b.dataset.wera; drawList(); });
    });
    container.querySelectorAll('[data-wreason]').forEach(b => {
      b.addEventListener('click', () => { reasonFilter = b.dataset.wreason; drawList(); });
    });
    container.querySelector('#btn-reset-wfilter')?.addEventListener('click', () => {
      eraFilter = '전체'; reasonFilter = '전체'; drawList();
    });

    container.querySelectorAll('[data-set-reason]').forEach(b => {
      b.addEventListener('click', async () => {
        const qid = b.dataset.noteId;
        const reason = b.dataset.setReason;
        prog = await loadProgress();
        if (prog.wrongNotes?.[qid]) {
          prog.wrongNotes[qid].reason = prog.wrongNotes[qid].reason === reason ? '' : reason;
          await saveProgress(prog);
          toast('틀린 이유를 저장했어요.');
          drawList();
        }
      });
    });

    container.querySelectorAll('[data-retry-one]').forEach(b => {
      b.addEventListener('click', () => launchRetry([b.dataset.retryOne]));
    });
    container.querySelector('#btn-retry-all')?.addEventListener('click', () => {
      launchRetry(filtered.map(n => n.qid));
    });
    container.querySelectorAll('[data-restore-one]').forEach(b => {
      b.addEventListener('click', async () => {
        const qid = b.dataset.restoreOne;
        prog = await loadProgress();
        if (prog.wrongNotes?.[qid]) {
          prog.wrongNotes[qid].graduated = false;
          prog.wrongNotes[qid].streak = 0;
          await saveProgress(prog);
          toast('복습 목록으로 다시 옮겼어요.');
          drawList();
        }
      });
    });
  };

  // 다시 풀기에서도 숫자 키로 고르고 → 로 넘어가요
  const onKey = (e) => {
    if (!retryQueue || e.ctrlKey || e.altKey || e.metaKey || !document.getElementById('img-lightbox')?.hidden) return;
    if (/^[1-5]$/.test(e.key) && retryQueue.picked === null) container.querySelector(`[data-wr-pick="${e.key}"]`)?.click();
    else if (e.key === 'ArrowRight') container.querySelector('#wr-next')?.click();
    else if (e.key.toLowerCase() === 'z') container.querySelector('#wr-zoom')?.click();
  };
  document.addEventListener('keydown', onKey);

  drawList();
  return () => document.removeEventListener('keydown', onKey);
}
