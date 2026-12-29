/**
 * MY Mind Reader — Shared Interactive Game UI
 * Renders Mind Reader, Reverse Mode, Classroom Mode, Summary Cards & A4 Print Sheets.
 */
import {
  MAX_QUESTIONS, MAX_GUESSES, ANSWER_OPTIONS, CATEGORY_GROUPS,
  hashSeed, todayKstSeed, todayKstString,
  formatGuessQuestion, formatDefinition, buildSummaryParagraph,
  createMindReaderSession, getNextQuestion, submitAnswer, undoAnswer,
  acceptGuess, rejectGuess, getTopCandidates, getPlausibleCandidateCount,
  getCharacterMood, findAnswerDiffs, calculateMindReaderScore,
  createReverseSession, classifyReverseCards, getQuestionGroup,
  askReverseQuestion, getReverseChoices, submitReverseGuess, calculateReverseScore,
  shuffleSeeded,
} from './engine.js';
import { renderCharacterSvg, MOOD_META, iconSvg } from './character.js';
import { playTap, playConfident, playSuccess, playOops, speak, stopSpeak } from './audio.js';

export function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isLocalhost() {
  if (typeof location === 'undefined') return false;
  return location.hostname === 'localhost' || location.hostname === '127.0.0.1';
}

export function renderStars(n, max = 3) {
  let html = '<span class="star-row" aria-label="별 ' + n + '개">';
  for (let i = 0; i < max; i++) {
    html += iconSvg(i < n ? 'star' : 'starEmpty', 22);
  }
  return html + '</span>';
}

function answerLabelKo(val) {
  const opt = ANSWER_OPTIONS.find(o => Math.abs(o.value - val) < 0.13);
  return opt ? `${opt.en} (${opt.ko})` : String(val);
}

/* ---------- Physical Keyboard Code -> English Letter (Korean IME Safe) ---------- */
export function codeToEnglishChar(code) {
  if (!code) return null;
  if (/^Key[A-Z]$/.test(code)) return code.slice(3).toLowerCase();
  if (/^Digit[0-9]$/.test(code)) return code.slice(-1);
  if (code === 'Space') return ' ';
  if (code === 'Minus') return '-';
  if (code === 'Backspace') return 'BACKSPACE';
  if (code === 'Enter') return 'ENTER';
  return null;
}

/* ---------- Print Worksheet Generator (A4 Page 1 Questions / Page 2 Answers) ---------- */
const pickRandom = (items, n) => shuffleSeeded(items, Math.random).slice(0, n);

// 풀이에 정답이 그대로 들어 있으면 빈칸으로 가려요 (예: orange → a thick ____ peel)
function hideAnswer(text, word) {
  const parts = String(word || '').trim().split(/[\s-]+/).filter(Boolean).map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return parts.length ? text.replace(new RegExp(`\\b${parts.join('[\\s-]+')}\\b`, 'gi'), '____') : text;
}

export function prepareAndPrintWorksheet({ title = 'MY Mind Reader 학습지', words = [], knowledge = null } = {}) {
  let root = document.getElementById('print-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'print-root';
    root.className = 'print-only';
    document.body.appendChild(root);
  }
  // 한 장에 12단어: 더 많으면 인쇄할 때마다 새로 뽑고, 적으면 순서 그대로
  const all = words || [];
  const list = all.length > 12 ? pickRandom(all, 12) : all;
  const dateStr = todayKstString();

  const qItems = list.map((w, idx) => {
    const hints = [];
    const known = !!(w.a && knowledge);
    // 단어마다 다른 영영풀이가 먼저예요. 풀이가 없는 단어만 질문 문장으로 대신해요.
    if (w.en) hints.push(hideAnswer(formatDefinition(w.en), w.w));
    else if (known) hints.push(...buildSummaryParagraph([], w, knowledge).slice(0, 3));
    if (w.ko && !known) hints.push(`뜻 힌트: ${w.ko}`);
    const first = String(w.w || '').trim()[0] || '';
    const len = String(w.w || '').replace(/\s+/g, '').length;
    return `
      <li class="print-item">
        <div><strong>${idx + 1}.</strong> ${hints.map(h => esc(h)).join(' ')}</div>
        <div class="small" style="margin-top:4px;">힌트: 첫 글자 <strong>${esc(first.toUpperCase())}</strong> (${len}글자) · 정답: <span class="print-blank"></span></div>
      </li>`;
  }).join('');

  const aItems = list.map((w, idx) => `
    <li class="print-item">
      <strong>${idx + 1}. ${esc(w.w)}</strong> — ${esc(w.ko || '')}
      ${w.en ? `<div class="small">${esc(formatDefinition(w.en))}</div>` : ''}
    </li>`).join('');

  root.innerHTML = `
    <section class="print-page">
      <div class="print-head">
        <h1>${esc(title)} (문제지)</h1>
        <div class="print-meta">MYeVerse · ${esc(dateStr)}</div>
      </div>
      <div class="print-name-line">
        <span>학년: ______</span>
        <span>반: ______</span>
        <span>번호: ______</span>
        <span>이름: __________________</span>
      </div>
      <p class="small">영어 설명을 읽고 알맞은 영어 단어를 빈칸에 써 보세요.</p>
      <ol class="print-list">${qItems}</ol>
    </section>
    <section class="print-page answers-page">
      <div class="print-head">
        <h1>${esc(title)} (정답 및 뜻)</h1>
        <div class="print-meta">MYeVerse · ${esc(dateStr)}</div>
      </div>
      <ol class="print-list">${aItems}</ol>
    </section>
  `;
  if (typeof window !== 'undefined' && typeof window.print === 'function') {
    window.print();
  }
}

/* ---------- In-Progress Save Helpers ---------- */
const RESUME_KEY_PREFIX = 'mindreader_resume_';

export function saveResumeState(appKey, payload) {
  try { localStorage.setItem(RESUME_KEY_PREFIX + appKey, JSON.stringify(payload)); } catch {}
}
export function loadResumeState(appKey) {
  try { return JSON.parse(localStorage.getItem(RESUME_KEY_PREFIX + appKey)); } catch { return null; }
}
export function clearResumeState(appKey) {
  try { localStorage.removeItem(RESUME_KEY_PREFIX + appKey); } catch {}
}

/* ---------- Mode 1: Mind Reader ("내 마음을 읽어 봐") ---------- */
function newRoundId() {
  return globalThis.crypto?.randomUUID?.() || 'mr-' + Date.now() + '-' + Math.floor(Math.random() * 1e6);
}

export function mountMindReader(container, {
  appKey = 'mindreader',
  knowledge,
  categoryGroup = 'all',
  clue = 'en', // 'en' | 'ko' | 'both'
  seed = Date.now(),
  wordIds = null,
  classroom = false,
  secretWord = null, // optional for classroom host
  wordLookup = null, // Map<lowercaseWord, {ex, exKo, bookTitle, lesson}>
  shot = null,       // 'play' | 'result' (localhost only)
  onSaveSession = null,
  onSuggest = null,
  localSuggestions = false,
  onNavigate = null,
  showToast = () => {},
} = {}) {
  const startTime = Date.now();
  let session = createMindReaderSession(knowledge, { categoryGroup, seed, wordIds });
  let currentQ = getNextQuestion(session);
  let showKo = clue !== 'en';
  let secretVisible = false;
  let revealStage = null; // null | 'pick' | 'diff' | 'suggest'
  let revealedWord = null;
  let saveState = { saved: false, saving: false, error: null, payload: null };
  let sessionId = newRoundId();
  let disposed = false;

  // Restore in-progress round if available (and not a special shot/classroom run)
  if (!shot && !classroom) {
    const saved = loadResumeState(appKey + '_mr');
    if (saved && saved.categoryGroup === categoryGroup && Array.isArray(saved.history) && saved.history.length > 0 && saved.history.length <= MAX_QUESTIONS) {
      seed = saved.seed;
      session = createMindReaderSession(knowledge, { categoryGroup, seed, wordIds: saved.wordIds || wordIds });
      for (const step of saved.history) {
        submitAnswer(session, step.qId, step.answer);
        while (session.status === 'guessing' && saved.rejected?.includes(session.pendingGuess?.id)) {
          rejectGuess(session);
        }
      }
      currentQ = session.status === 'playing' ? getNextQuestion(session) : null;
    }
  }

  // Localhost-only deterministic screenshot fixtures (?shot=play, ?shot=result)
  if (shot && isLocalhost()) {
    const target = knowledge.words.find(w => w.w === 'penguin') || knowledge.words[0];
    session = createMindReaderSession(knowledge, { categoryGroup: 'all', seed: 20260401 });
    const steps = shot === 'play' ? 4 : 20;
    for (let i = 0; i < steps; i++) {
      if (session.status === 'guessing') {
        if (shot === 'result' && session.pendingGuess?.id === target.id) {
          acceptGuess(session);
          break;
        }
        if (shot === 'play') break;
        if (session.pendingGuess?.id === target.id) { acceptGuess(session); break; }
        rejectGuess(session);
        continue;
      }
      const q = getNextQuestion(session);
      if (!q) break;
      const v = target.a[q.id];
      submitAnswer(session, q.id, v === undefined ? 0 : v);
    }
    if (shot === 'result' && session.status !== 'won') {
      session.status = 'won';
      session.finalWord = target;
    }
    currentQ = session.status === 'playing' ? getNextQuestion(session) : null;
  }

  function persistProgress() {
    if (classroom || shot) return;
    if (session.status === 'won' || session.status === 'lost') {
      clearResumeState(appKey + '_mr');
      return;
    }
    saveResumeState(appKey + '_mr', {
      categoryGroup: session.categoryGroup,
      seed,
      wordIds,
      history: session.history.map(h => ({ qId: h.qId, answer: h.answer })),
      rejected: session.guesses.filter(g => !g.accepted).map(g => g.wordId),
    });
  }

  function enrichWord(w) {
    if (!w) return w;
    const extra = wordLookup?.get(String(w.w || '').toLowerCase());
    return extra ? { ...w, ex: w.ex || extra.ex, exKo: w.exKo || extra.exKo, bookTitle: extra.bookTitle, lesson: extra.lesson } : w;
  }

  async function finalizeSave(wordObj, okFlag) {
    if (!shot && !classroom) clearResumeState(appKey + '_mr');
    if (shot || !onSaveSession) return;
    const { score, stars, qCount } = calculateMindReaderScore(session);
    const sec = Math.max(1, Math.round((Date.now() - startTime) / 1000));
    const payload = {
      id: sessionId,
      mode: classroom ? 'classroom' : 'mindreader',
      bookId: 'knowledge',
      lessons: [],
      clue,
      level: 1,
      score,
      total: 1,
      ok: okFlag ? 1 : 0,
      hints: showKo ? 1 : 0,
      sec,
      items: wordObj ? [{ id: wordObj.id, w: wordObj.w, ok: Boolean(okFlag), hint: clue === 'en' ? 0 : 1 }] : [],
      extra: {
        category: session.categoryGroup,
        questionsAsked: qCount,
        guessesUsed: session.guesses.length,
        stars,
        guessedRight: session.status === 'won',
      },
    };
    saveState = { saved: false, saving: true, error: null, payload };
    try {
      await onSaveSession(payload);
      saveState.saved = true;
    } catch (err) {
      saveState.error = err?.message || '저장하지 못했어요.';
    } finally {
      saveState.saving = false;
    }
    render();
  }

  async function retrySave() {
    if (!saveState.payload || !onSaveSession || saveState.saving) return;
    saveState.saving = true;
    saveState.error = null;
    render();
    try {
      await onSaveSession(saveState.payload);
      saveState.saved = true;
      showToast('기록을 저장했어요!');
    } catch (err) {
      saveState.error = err?.message || '저장하지 못했어요.';
    } finally {
      saveState.saving = false;
    }
    render();
  }

  function handleAnswer(val) {
    if (session.status !== 'playing' || !currentQ) return;
    playTap();
    stopSpeak();
    const res = submitAnswer(session, currentQ.id, val);
    showKo = clue !== 'en';
    if (res.action === 'guess') {
      playConfident();
      currentQ = null;
    } else if (res.action === 'ask') {
      currentQ = res.nextQuestion;
      if (!currentQ) {
        const top = getTopCandidates(session, 1);
        if (top.length) {
          session.status = 'guessing';
          session.pendingGuess = top[0].word;
        } else {
          session.status = 'lost';
          revealStage = 'pick';
        }
      }
    } else {
      playOops();
      currentQ = null;
      revealStage = 'pick';
    }
    persistProgress();
    render();
  }

  function handleUndo() {
    if (!session.history.length) return;
    playTap();
    undoAnswer(session);
    currentQ = getNextQuestion(session);
    showKo = clue !== 'en';
    persistProgress();
    render();
  }

  function handleAcceptGuess() {
    playSuccess();
    const w = acceptGuess(session);
    persistProgress();
    render();
    finalizeSave(w, true);
  }

  function handleRejectGuess() {
    playOops();
    const res = rejectGuess(session);
    if (res.action === 'ask') {
      currentQ = res.nextQuestion;
      showKo = clue !== 'en';
    } else if (res.action === 'guess') {
      playConfident();
      currentQ = null;
    } else {
      currentQ = null;
      revealStage = 'pick';
    }
    persistProgress();
    render();
  }

  // Keyboard shortcuts 1-5 for Yes..No
  function onKeyDown(e) {
    if (session.status !== 'playing' || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
    const map = { Digit1: 1, Digit2: 0.75, Digit3: 0.5, Digit4: 0.25, Digit5: 0 };
    if (e.code in map) {
      e.preventDefault();
      handleAnswer(map[e.code]);
    } else if (e.code === 'Backspace') {
      e.preventDefault();
      handleUndo();
    }
  }
  window.addEventListener('keydown', onKeyDown);

  function renderSummary(wordObj, wasGuessed) {
    const w = enrichWord(wordObj);
    const sentences = buildSummaryParagraph(session.history, w, knowledge);
    const { score, stars, qCount } = calculateMindReaderScore(session);
    const mood = wasGuessed ? 'correct' : 'wrong';
    const catMeta = CATEGORY_GROUPS.find(c => c.id === session.categoryGroup);

    container.innerHTML = `
      <div class="pop-in ${classroom ? 'classroom-mode' : ''}">
        ${saveState.error ? `
          <div class="save-err-bar" role="alert">
            <span><strong>저장하지 못했어요.</strong>${saveState.error === '저장하지 못했어요.' ? '' : ' ' + esc(saveState.error)} 이 화면에서 다시 저장해 주세요.</span>
            <button type="button" class="btn red sm" id="mr-retry-save" ${saveState.saving ? 'disabled' : ''}>${saveState.saving ? '저장 중…' : '다시 저장'}</button>
          </div>` : ''}
        <div class="summary-hero">
          <div class="hero-char">
            ${renderCharacterSvg(mood, { size: 126 })}
          </div>
          <div>
            <div class="row-btns" style="margin-bottom:6px;">
              <span class="pill gold">${esc(catMeta?.ko || '전부')}</span>
              <span class="pill">${qCount}문제</span>
              ${renderStars(stars)}
              <span class="pill ok">${score}점</span>
            </div>
            <h2>${wasGuessed ? '마음을 정확히 읽었어요!' : '멋져요! 루미를 이겼어요!'}</h2>
            <p>${wasGuessed
              ? `루미가 ${qCount}개의 영어 질문으로 정답을 맞혔어요. 아래 단어 정리 카드를 소리 내어 읽어 보세요.`
              : `루미가 맞히지 못했지만 ${qCount}개의 영어 질문을 읽고 답했어요. 단어 정리 카드를 확인해 보세요.`}</p>
          </div>
        </div>

        <div class="vocab-study">
          <div class="vocab-head">
            <div>
              <h3 class="vocab-word">${esc(w.w)}</h3>
              <div class="vocab-ko">${esc(w.ko)}</div>
            </div>
            <button type="button" class="btn navy" id="mr-speak-word" aria-label="단어 발음 듣기">
              ${iconSvg('speaker')} 발음 듣기
            </button>
          </div>
          ${w.en ? `
            <div class="vocab-en-box">
              <p class="vocab-en"><span class="vocab-en-label">영영풀이</span>${esc(formatDefinition(w.en))}</p>
              <button type="button" class="btn sm soft" id="mr-speak-def" aria-label="영영풀이 듣기">${iconSvg('speaker', 16)}</button>
            </div>` : ''}
          ${w.ex ? `
            <div class="vocab-ex">
              <div class="row-btns between">
                <span><strong>예문:</strong> ${esc(w.ex)}</span>
                <button type="button" class="btn sm soft" id="mr-speak-ex" aria-label="예문 듣기">${iconSvg('speaker', 16)}</button>
              </div>
              ${w.exKo ? `<div class="muted small" style="margin-top:3px;">${esc(w.exKo)}</div>` : ''}
            </div>` : ''}
        </div>

        <div class="story-box">
          <div class="row-btns between">
            <h3>정리 카드 · 영어로 설명해 보기</h3>
            <button type="button" class="btn gold sm" id="mr-speak-all" aria-label="정리 문장 전체 듣기">
              ${iconSvg('speaker')} 전체 소리 내어 듣기
            </button>
          </div>
          <p class="muted small" style="margin:4px 0 0;">질문과 대답을 이은 영어 문장이에요. 문장을 누르면 한 문장씩 들을 수 있어요.</p>
          <div class="story-sents">
            ${sentences.map((s, i) => `
              <button type="button" class="sent-btn" data-sent-idx="${i}" aria-label="문장 듣기: ${esc(s)}">
                ${esc(s)}
              </button>`).join('')}
          </div>
        </div>

        <div class="card">
          <div class="row-btns c">
            <button type="button" class="btn navy big" id="mr-again">${classroom ? '교실 모드 다시 하기' : '같은 분야로 다시 하기'}</button>
            <button type="button" class="btn gold big" id="mr-to-reverse">내가 맞힐래 (거꾸로)</button>
            <button type="button" class="btn" id="mr-print">${iconSvg('print')} 학습지 인쇄</button>
            <button type="button" class="btn" id="mr-home">처음으로</button>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#mr-retry-save')?.addEventListener('click', retrySave);
    container.querySelector('#mr-speak-word')?.addEventListener('click', () => speak(w.w));
    container.querySelector('#mr-speak-def')?.addEventListener('click', () => speak(formatDefinition(w.en).replace(/____/g, 'blank')));
    container.querySelector('#mr-speak-ex')?.addEventListener('click', () => speak(w.ex));
    container.querySelector('#mr-speak-all')?.addEventListener('click', () => speak(sentences.join(' '), { rate: 0.9 }));
    container.querySelectorAll('.sent-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.sentIdx);
        speak(sentences[idx], { rate: 0.92 });
      });
    });
    container.querySelector('#mr-again')?.addEventListener('click', () => {
      stopSpeak();
      const target = classroom
        ? `#/classroom?cat=${encodeURIComponent(categoryGroup)}&r=${Date.now()}`
        : `#/play?cat=${encodeURIComponent(categoryGroup)}&r=${Date.now()}`;
      onNavigate?.(target);
    });
    container.querySelector('#mr-to-reverse')?.addEventListener('click', () => {
      stopSpeak();
      onNavigate?.(`#/reverse?cat=${encodeURIComponent(categoryGroup)}`);
    });
    container.querySelector('#mr-print')?.addEventListener('click', () => {
      const sample = [w, ...pickRandom(session.words.filter(x => x.id !== w.id), 7)]; // 인쇄할 때마다 새로 뽑아요
      prepareAndPrintWorksheet({ title: 'MY Mind Reader 단어 정리지', words: sample, knowledge });
    });
    container.querySelector('#mr-home')?.addEventListener('click', () => {
      stopSpeak();
      onNavigate?.('#/');
    });
  }

  function renderGiveUp() {
    if (revealStage === 'diff' && revealedWord) {
      const diffs = findAnswerDiffs(session, revealedWord);
      container.innerHTML = `
        <div class="card pop-in">
          <div class="row-btns between">
            <h2>아하! "${esc(revealedWord.w)} (${esc(revealedWord.ko)})"였군요!</h2>
            <span class="pill gold">대답 비교</span>
          </div>
          ${diffs.length ? `
            <p class="muted">루미의 지식과 달랐던 대답이에요. 영어 질문 뜻을 한 번 더 살펴보세요!</p>
            <ul class="diff-list">
              ${diffs.map(d => `
                <li>
                  <div><strong>${esc(d.q.en)}</strong> <span class="muted">(${esc(d.q.ko)})</span></div>
                  <div style="margin-top:4px;">내 대답: <span class="err">${esc(answerLabelKo(d.userAnswer))}</span> · 루미의 지식: <span class="ok-text">${esc(answerLabelKo(d.expected))}</span></div>
                </li>`).join('')}
            </ul>
          ` : `<p class="muted">루미가 알고 있는 내용과 크게 다른 대답은 없었어요. 다음에 다시 해 봐요!</p>`}
          <div class="row-btns" style="margin-top:14px;">
            <button type="button" class="btn navy big" id="mr-show-summary">정리 카드 보기</button>
            <button type="button" class="btn" id="mr-home">처음으로</button>
          </div>
        </div>
      `;
      container.querySelector('#mr-show-summary')?.addEventListener('click', () => {
        session.finalWord = revealedWord;
        revealStage = null;
        render();
        finalizeSave(revealedWord, false);
      });
      container.querySelector('#mr-home')?.addEventListener('click', () => onNavigate?.('#/'));
      return;
    }

    if (revealStage === 'suggest') {
      const submitLabel = localSuggestions ? '이 기기에 저장하기' : '제안 보내기';
      container.innerHTML = `
        <div class="card pop-in">
          <h2>새 낱말 제안하기</h2>
          <p class="muted">${localSuggestions ? '이 단어는 이 기기의 내 기록에만 저장돼요.' : '목록에 없는 단어를 선생님께 제안해 보세요.'}</p>
          <label class="k" for="sug-word">영어 단어</label>
          <input id="sug-word" type="text" maxlength="40" placeholder="예: seahorse">
          <label class="k" for="sug-ko">한국어 뜻</label>
          <input id="sug-ko" type="text" maxlength="60" placeholder="예: 해마">
          <label class="k" for="sug-cat">분야</label>
          <select id="sug-cat">
            <option value="animal">동물</option>
            <option value="food">음식</option>
            <option value="object">물건</option>
            <option value="place">장소</option>
            <option value="job">직업</option>
            <option value="character">이야기 속 인물</option>
          </select>
          <label class="k" for="sug-note">특징 한 줄 (선택)</label>
          <input id="sug-note" type="text" maxlength="100" placeholder="예: 바다에 살고 아주 똑똑해요.">
          <div class="row-btns" style="margin-top:14px;">
            <button type="button" class="btn navy" id="sug-send">${submitLabel}</button>
            <button type="button" class="btn" id="sug-back">목록에서 다시 찾기</button>
          </div>
        </div>
      `;
      container.querySelector('#sug-back')?.addEventListener('click', () => { revealStage = 'pick'; render(); });
      container.querySelector('#sug-send')?.addEventListener('click', async () => {
        const sendBtn = container.querySelector('#sug-send');
        const w = container.querySelector('#sug-word').value.trim();
        const ko = container.querySelector('#sug-ko').value.trim();
        const cat = container.querySelector('#sug-cat').value;
        const catNames = { animal: '동물', food: '음식', object: '물건', place: '장소', job: '직업', character: '이야기 속 인물' };
        const note = container.querySelector('#sug-note').value.trim();
        if (!w || !ko) {
          showToast('영어 단어와 한국어 뜻을 모두 적어 주세요.');
          return;
        }
        if (sendBtn) { sendBtn.disabled = true; sendBtn.textContent = localSuggestions ? '저장 중…' : '보내는 중…'; }
        try {
          if (onSuggest) {
            await onSuggest({
              kind: 'new_word',
              text: `${w} (${ko})`,
              data: { w, ko, cat, category: catNames[cat] || cat, note, qCount: session.history.length },
            });
          }
          if (!shot && !classroom) clearResumeState(appKey + '_mr');
          if (disposed) return;
          showToast(localSuggestions ? '이 기기에 단어를 저장했어요.' : '선생님께 단어를 제안했어요.');
          onNavigate?.('#/');
        } catch (err) {
          if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = submitLabel; }
          showToast(err?.message || '제안을 보내지 못했어요.');
        }
      });
      return;
    }

    // Default: pick actual word from knowledge base or suggest new
    const topCands = getTopCandidates(session, 8).map(c => c.word);
    container.innerHTML = `
      <div class="card pop-in">
        <div class="summary-hero" style="margin-bottom:14px;">
          <div class="hero-char">${renderCharacterSvg('wrong', { size: 136 })}</div>
          <div>
            <h2>앗, 루미가 놓쳤어요!</h2>
            <p>무엇을 떠올렸는지 알려 주시면 어느 대답이 달랐는지 함께 확인해 볼 수 있어요.</p>
          </div>
        </div>
        <label class="k" for="mr-find-input">떠올린 단어 찾기 (영어 또는 한국어)</label>
        <input id="mr-find-input" type="text" placeholder="예: penguin 또는 펭귄">
        <div id="mr-find-results" class="choice-grid" style="margin-top:10px;">
          ${topCands.map(w => `<button type="button" class="choice-btn" data-pick="${esc(w.id)}">${esc(w.w)} <span class="muted small">(${esc(w.ko)})</span></button>`).join('')}
        </div>
        <div class="row-btns" style="margin-top:14px;">
          <button type="button" class="btn gold" id="mr-go-suggest">목록에 없어요 · 새 낱말 제안하기</button>
          <button type="button" class="btn" id="mr-home">처음으로</button>
        </div>
      </div>
    `;

    const inputEl = container.querySelector('#mr-find-input');
    const resEl = container.querySelector('#mr-find-results');
    const bindPicks = () => {
      resEl.querySelectorAll('[data-pick]').forEach(btn => {
        btn.addEventListener('click', () => {
          const found = knowledge.words.find(w => w.id === btn.dataset.pick);
          if (found) {
            revealedWord = found;
            revealStage = 'diff';
            render();
          }
        });
      });
    };
    bindPicks();

    inputEl?.addEventListener('input', () => {
      const q = inputEl.value.trim().toLowerCase();
      const matched = q
        ? knowledge.words.filter(w => w.w.toLowerCase().includes(q) || w.ko.includes(q)).slice(0, 18)
        : topCands;
      resEl.innerHTML = matched.length
        ? matched.map(w => `<button type="button" class="choice-btn" data-pick="${esc(w.id)}">${esc(w.w)} <span class="muted small">(${esc(w.ko)})</span></button>`).join('')
        : '<span class="muted small">일치하는 단어가 없어요. 아래 "새 낱말 제안하기"를 눌러 알려 주세요.</span>';
      bindPicks();
    });
    container.querySelector('#mr-go-suggest')?.addEventListener('click', () => { revealStage = 'suggest'; render(); });
    container.querySelector('#mr-home')?.addEventListener('click', () => onNavigate?.('#/'));
  }

  function render() {
    if (disposed) return;
    if (session.status === 'won' && session.finalWord) {
      renderSummary(session.finalWord, true);
      return;
    }
    if (session.status === 'lost' && session.finalWord && !revealStage) {
      renderSummary(session.finalWord, false);
      return;
    }
    if (session.status === 'lost') {
      renderGiveUp();
      return;
    }

    const mood = getCharacterMood(session);
    const top = getTopCandidates(session, 1);
    const confPct = top.length ? Math.min(99, Math.max(4, Math.round(top[0].prob * 100))) : 5;
    const plausibleCount = getPlausibleCandidateCount(session);
    const qNum = session.history.length + (session.status === 'guessing' ? 0 : 1);
    const guessesLeft = MAX_GUESSES - session.guesses.length;
    const catMeta = CATEGORY_GROUPS.find(c => c.id === session.categoryGroup);

    const trailHtml = session.history.slice(-3).reverse().map(h => {
      const qObj = knowledge.questions.find(q => q.id === h.qId);
      const opt = ANSWER_OPTIONS.find(o => o.value === h.answer);
      return `<span class="clue-chip">${esc(qObj?.en || '')} → <strong>${esc(opt?.en || '')}</strong></span>`;
    }).join('');

    let rightMain = '';
    if (session.status === 'guessing' && session.pendingGuess) {
      const gw = enrichWord(session.pendingGuess);
      const guessQ = formatGuessQuestion(gw);
      rightMain = `
        <div class="guess-card pop-in">
          <div class="pill gold" style="margin-bottom:8px;">루미의 추측 (${session.guesses.length + 1} / ${MAX_GUESSES})</div>
          <h2 class="guess-q">${esc(guessQ)}</h2>
          ${clue !== 'en' ? `<div class="guess-ko">${esc(gw.ko)}</div>` : ''}
          ${clue !== 'ko' ? `<p class="guess-en">${esc(formatDefinition(gw.en))}</p>` : ''}
          <div class="row-btns c" style="margin-bottom:14px;">
            <button type="button" class="btn soft sm" id="mr-speak-guess" aria-label="추측 문장 발음 듣기">
              ${iconSvg('speaker')} 발음 듣기
            </button>
          </div>
          <div class="row-btns c">
            <button type="button" class="btn ok big" id="mr-yes-guess">${iconSvg('check')} 맞아요!</button>
            <button type="button" class="btn red big" id="mr-no-guess">${iconSvg('x')} 아니에요, 계속 물어봐요</button>
          </div>
        </div>
      `;
    } else if (currentQ) {
      rightMain = `
        <div class="q-box pop-in" id="mr-q-toggle" role="button" tabindex="0" aria-label="질문 한국어 뜻 보기 토글">
          <div class="q-en-row">
            <h2 class="q-en">${esc(currentQ.en)}</h2>
            <button type="button" class="btn soft sm" id="mr-speak-q" aria-label="질문 영어 발음 듣기">
              ${iconSvg('speaker')}
            </button>
          </div>
          ${showKo
            ? `<p class="q-ko">${esc(currentQ.ko)}</p>`
            : `<p class="q-ko-hint">질문을 누르면 한국어 뜻을 볼 수 있어요</p>`}
        </div>
        <div class="ans-grid" role="group" aria-label="질문에 대답하기">
          ${ANSWER_OPTIONS.map((opt, idx) => `
            <button type="button" class="ans-btn k-${opt.key}" data-ans="${opt.value}" aria-label="${opt.en}, ${opt.ko}">
              <span class="ans-sym">${opt.short} · ${idx + 1}</span>
              <span class="ans-en">${opt.en}</span>
              <span class="ans-ko">${opt.ko}</span>
            </button>`).join('')}
        </div>
      `;
    }

    container.innerHTML = `
      <div class="${classroom ? 'classroom-mode' : ''}">
        ${classroom && secretWord ? `
          <div class="secret-peek" style="margin-bottom:10px;">
            <div>
              <strong>교실 비밀 단어 (발표자용):</strong>
              ${secretVisible
                ? `<span class="pill gold" style="margin-left:8px;font-size:16px;">${esc(secretWord.w)} (${esc(secretWord.ko)})</span>`
                : `<span class="small" style="margin-left:8px;">가려져 있어요</span>`}
            </div>
            <button type="button" class="btn gold sm" id="cls-peek-btn">${secretVisible ? '다시 가리기' : '잠깐 확인하기'}</button>
          </div>` : ''}
        <div class="play-shell">
          <aside class="stage-panel">
            <div class="stage-top">
              <span class="pill gold">${esc(catMeta?.ko || '전부')}</span>
              <span>추측 기회 ${guessesLeft}번</span>
            </div>
            ${renderCharacterSvg(mood, { size: 164 })}
            <div class="stage-body-col" style="width:100%;display:flex;flex-direction:column;gap:8px;">
              <div class="stage-speech">
                <strong>루미</strong> · ${esc(MOOD_META[mood].label)}
              </div>
              <div class="meter-box">
                <div class="meter-head">
                  <span>마음 읽기 확신도</span>
                  <span>${confPct}%</span>
                </div>
                <div class="meter-track" role="progressbar" aria-valuenow="${confPct}" aria-valuemin="0" aria-valuemax="100" aria-label="확신도 ${confPct}퍼센트">
                  <div class="meter-fill" style="width:${confPct}%"></div>
                </div>
              </div>
            </div>
          </aside>

          <section class="q-panel">
            <div class="q-meta">
              <div class="row-btns">
                <span class="pill">질문 ${Math.min(qNum, MAX_QUESTIONS)} / ${MAX_QUESTIONS}</span>
                <span class="pill">${session.history.length ? `유력 후보 ${plausibleCount}개` : `전체 후보 ${plausibleCount}개`}</span>
              </div>
              <div class="row-btns">
                <button type="button" class="btn sm" id="mr-undo" ${session.history.length ? '' : 'disabled'}>
                  ${iconSvg('undo', 16)} 한 문제 뒤로
                </button>
                <button type="button" class="btn sm" id="mr-quit">그만하기</button>
              </div>
            </div>

            ${rightMain}

            <div>
              ${trailHtml ? `<div class="clue-trail">${trailHtml}</div>` : '<div class="muted small">마음속으로 하나를 떠올리고 루미의 질문에 대답해 주세요. (숫자키 1~5도 돼요)</div>'}
            </div>
          </section>
        </div>
      </div>
    `;

    container.querySelector('#cls-peek-btn')?.addEventListener('click', () => {
      secretVisible = !secretVisible;
      render();
    });

    container.querySelector('#mr-speak-q')?.addEventListener('click', e => {
      e.stopPropagation();
      if (currentQ) speak(currentQ.en);
    });
    const toggleQ = () => { showKo = !showKo; render(); };
    container.querySelector('#mr-q-toggle')?.addEventListener('click', toggleQ);
    container.querySelector('#mr-q-toggle')?.addEventListener('keydown', e => {
      if (e.target !== e.currentTarget) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleQ(); }
    });

    container.querySelectorAll('[data-ans]').forEach(btn => {
      btn.addEventListener('click', () => handleAnswer(Number(btn.dataset.ans)));
    });
    container.querySelector('#mr-undo')?.addEventListener('click', handleUndo);
    container.querySelector('#mr-quit')?.addEventListener('click', () => {
      stopSpeak();
      if (!shot && !classroom) clearResumeState(appKey + '_mr');
      onNavigate?.('#/');
    });
    container.querySelector('#mr-speak-guess')?.addEventListener('click', () => {
      if (session.pendingGuess) speak(formatGuessQuestion(session.pendingGuess));
    });
    container.querySelector('#mr-yes-guess')?.addEventListener('click', handleAcceptGuess);
    container.querySelector('#mr-no-guess')?.addEventListener('click', handleRejectGuess);
  }

  render();

  return () => {
    disposed = true;
    window.removeEventListener('keydown', onKeyDown);
    stopSpeak();
  };
}

/* ---------- Mode 2: Reverse Mode ("내가 맞힐래") ---------- */
const KB_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

export function mountReverse(container, {
  appKey = 'mindreader',
  knowledge,
  categoryGroup = 'all',
  difficulty = 'easy',
  clue = 'en',
  seed = Date.now(),
  daily = false,
  dailyDone = false,
  customWords = null,
  classroom = false,
  targetWordId = null,
  wordLookup = null,
  onSaveSession = null,
  onNavigate = null,
  showToast = () => {},
} = {}) {
  let startTime = Date.now();
  let actualSeed = daily ? todayKstSeed(`reverse:${categoryGroup}`) : seed;
  let session = createReverseSession(knowledge, {
    categoryGroup,
    difficulty,
    seed: actualSeed,
    customWords,
    targetWordId,
  });
  let typed = '';
  let lastReply = null;
  let filterChoice = '';
  let activeGroup = 'all';
  let showRedundant = false;
  let showKoCards = clue !== 'en';
  let saveState = { saved: false, saving: false, error: null, payload: null };
  let sessionId = newRoundId();
  let disposed = false;

  let replay = Boolean(daily && dailyDone); // 답을 아는 단어(다시 도전, 오늘 이미 한 비밀 단어)는 연습: 점수를 주지 않아요
  const scoreOf = () => { const r = calculateReverseScore(session); return replay ? { ...r, score: 0 } : r; };
  const resumeKey = appKey + (customWords ? '_custom' : daily ? '_daily' : '_rv');
  const setId = customWords ? hashSeed(customWords.map(w => w.id).join('|')) : null;
  if (!classroom && !targetWordId) {
    const saved = loadResumeState(resumeKey);
    const sameDaily = Boolean(saved?.daily) === Boolean(daily);
    const sameDailySeed = !daily || saved?.seed === actualSeed;
    if (saved && (!customWords || saved.setId === setId) && saved.categoryGroup === categoryGroup && sameDaily && sameDailySeed && saved.targetId && Array.isArray(saved.askedIds)) {
      actualSeed = saved.seed;
      replay ||= Boolean(saved.replay);
      session = createReverseSession(knowledge, {
        categoryGroup,
        difficulty: saved.difficulty || difficulty,
        seed: saved.seed,
        targetWordId: saved.targetId,
        customWords,
      });
      for (const qid of saved.askedIds) {
        const entry = askReverseQuestion(session, qid);
        if (entry) lastReply = entry;
      }
      if (Array.isArray(saved.wrongGuesses)) {
        session.wrongGuesses = saved.wrongGuesses.slice();
      }
    }
  }

  function persistReverse() {
    if (classroom) return;
    if (session.status === 'won' || session.status === 'gave_up') {
      clearResumeState(resumeKey);
      return;
    }
    if (session.asked.length > 0 || session.wrongGuesses.length > 0) {
      saveResumeState(resumeKey, {
        setId,
        categoryGroup: session.categoryGroup,
        difficulty: session.difficulty,
        daily: Boolean(daily),
        replay,
        seed: actualSeed,
        targetId: session.target?.id,
        askedIds: session.asked.map(x => x.q.id),
        wrongGuesses: session.wrongGuesses.slice(),
      });
    }
  }

  function enrichWord(w) {
    if (!w) return w;
    const extra = wordLookup?.get(String(w.w || '').toLowerCase());
    return extra ? { ...w, ex: w.ex || extra.ex, exKo: w.exKo || extra.exKo } : w;
  }

  async function finalizeSave(okFlag) {
    if (!onSaveSession) return;
    const { score, stars } = scoreOf();
    const sec = Math.max(1, Math.round((Date.now() - startTime) / 1000));
    const payload = {
      id: sessionId,
      mode: replay ? 'retry' : daily ? 'daily-reverse' : (classroom ? 'classroom-reverse' : 'reverse'),
      bookId: session.usingCustom ? 'custom' : 'knowledge',
      lessons: [],
      clue,
      level: session.difficulty === 'hard' ? 2 : 1,
      score,
      total: 1,
      ok: okFlag ? 1 : 0,
      hints: session.asked.length,
      sec,
      items: [{ id: session.target.id, w: session.target.w, ok: Boolean(okFlag), hint: Math.min(2, Math.floor(session.asked.length / 5)) }],
      extra: {
        category: session.categoryGroup,
        difficulty: session.difficulty,
        ...(session.usingCustom && String(session.target.id).startsWith('u:') ? { customWord: { ko: session.target.ko, en: session.target.en } } : {}),
        stars,
        questionsUsed: session.asked.length,
        wrongGuesses: session.wrongGuesses.length,
        daily,
      },
    };
    saveState = { saved: false, saving: true, error: null, payload };
    try {
      await onSaveSession(payload);
      saveState.saved = true;
    } catch (err) {
      saveState.error = err?.message || '저장하지 못했어요.';
    } finally {
      saveState.saving = false;
    }
    render();
  }

  function handleAsk(qId) {
    if (session.status !== 'playing') return;
    const entry = askReverseQuestion(session, qId);
    if (!entry) return;
    playTap();
    lastReply = entry;
    persistReverse();
    render();
  }

  function handleGuess(val) {
    if (session.status !== 'playing') return;
    if (!String(val || '').trim()) {
      showToast('먼저 영어 단어를 입력해 주세요.');
      return;
    }
    const res = submitReverseGuess(session, val);
    if (res.correct) {
      playSuccess();
      persistReverse();
      render();
      finalizeSave(true);
    } else {
      playOops();
      typed = '';
      persistReverse();
      showToast(`"${res.guessedWord.w}"은(는) 아니에요! 단서를 더 모아 보세요.`);
      render();
    }
  }

  function handleGiveUp() {
    playOops();
    session.status = 'gave_up';
    persistReverse();
    render();
    finalizeSave(false);
  }

  // Physical PC keyboard support for Hard mode (Korean IME safe via event.code!)
  function onKeyDown(e) {
    if (session.status !== 'playing' || session.difficulty !== 'hard') return;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const ch = codeToEnglishChar(e.code);
    if (!ch) return;
    e.preventDefault();
    if (ch === 'BACKSPACE') {
      typed = typed.slice(0, -1);
      render();
    } else if (ch === 'ENTER') {
      handleGuess(typed);
    } else if (typed.length < 32) {
      typed += ch;
      render();
    }
  }
  window.addEventListener('keydown', onKeyDown);

  function renderFinished() {
    const w = enrichWord(session.target);
    const won = session.status === 'won';
    const qUsed = session.asked.length;
    const { score, stars } = scoreOf();
    const sentences = w.a
      ? buildSummaryParagraph(session.asked.map(x => ({ qId: x.q.id, answer: x.answerVal })), w, knowledge)
      : [w.en ? formatDefinition(w.en) : `The word is ${w.w}.`, ...session.asked.map(x => x.factSentence)].filter(Boolean).slice(0, 6);

    container.innerHTML = `
      <div class="pop-in">
        ${saveState.error ? `
          <div class="save-err-bar" role="alert">
            <span><strong>저장하지 못했어요.</strong>${saveState.error === '저장하지 못했어요.' ? '' : ' ' + esc(saveState.error)}</span>
            <button type="button" class="btn red sm" id="rv-retry-save" ${saveState.saving ? 'disabled' : ''}>${saveState.saving ? '저장 중…' : '다시 저장'}</button>
          </div>` : ''}
        <div class="summary-hero">
          <div class="hero-char">${renderCharacterSvg(won ? 'correct' : 'wrong', { size: 126 })}</div>
          <div>
            <div class="row-btns" style="margin-bottom:6px;">
              ${daily ? '<span class="pill gold">오늘의 비밀 단어</span>' : ''}
              <span class="pill">질문 ${qUsed}개</span>
              ${won ? renderStars(stars) : '<span class="pill bad">포기</span>'}
              <span class="pill ok">${replay ? '연습' : score + '점'}</span>
            </div>
            <h2>${won ? '정답을 맞혔어요!' : `정답은 "${esc(w.w)}"였어요!`}</h2>
            <p>${won ? `${qUsed}개의 영어 질문만으로 루미의 비밀 단어를 맞혔어요!` : '단어 정리 카드를 보고 다음 판에 다시 도전해 보세요.'}</p>
          </div>
        </div>

        <div class="vocab-study">
          <div class="vocab-head">
            <div>
              <h3 class="vocab-word">${esc(w.w)}</h3>
              <div class="vocab-ko">${esc(w.ko)}</div>
            </div>
            <button type="button" class="btn navy" id="rv-speak-word">${iconSvg('speaker')} 발음 듣기</button>
          </div>
          ${w.en ? `
            <div class="vocab-en-box">
              <p class="vocab-en"><span class="vocab-en-label">영영풀이</span>${esc(formatDefinition(w.en))}</p>
              <button type="button" class="btn sm soft" id="rv-speak-def" aria-label="영영풀이 듣기">${iconSvg('speaker', 16)}</button>
            </div>` : ''}
          ${w.ex ? `<div class="vocab-ex"><strong>예문:</strong> ${esc(w.ex)}${w.exKo ? `<div class="muted small">${esc(w.exKo)}</div>` : ''}</div>` : ''}
        </div>

        <div class="story-box">
          <div class="row-btns between">
            <h3>정리 카드 · 영어 문장 읽기</h3>
            <button type="button" class="btn gold sm" id="rv-speak-all">${iconSvg('speaker')} 전체 듣기</button>
          </div>
          <div class="story-sents">
            ${sentences.map((s, i) => `<button type="button" class="sent-btn" data-si="${i}">${esc(s)}</button>`).join('')}
          </div>
        </div>

        <div class="card">
          <div class="row-btns c">
            <button type="button" class="btn navy big" id="rv-next">새 비밀 단어 도전</button>
            ${!won ? `<button type="button" class="btn gold big" id="rv-retry-same">이 단어 다시 도전</button>` : ''}
            <button type="button" class="btn" id="rv-print">${iconSvg('print')} 학습지 인쇄</button>
            <button type="button" class="btn" id="rv-home">처음으로</button>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#rv-retry-save')?.addEventListener('click', async () => {
      if (!saveState.payload || !onSaveSession || saveState.saving) return;
      saveState.saving = true;
      saveState.error = null;
      render();
      try {
        await onSaveSession(saveState.payload);
        saveState.saved = true;
        showToast('저장했어요!');
      } catch (err) {
        saveState.error = err?.message || '저장하지 못했어요.';
      } finally {
        saveState.saving = false;
      }
      render();
    });
    container.querySelector('#rv-speak-word')?.addEventListener('click', () => speak(w.w));
    container.querySelector('#rv-speak-def')?.addEventListener('click', () => speak(formatDefinition(w.en).replace(/____/g, 'blank')));
    container.querySelector('#rv-speak-all')?.addEventListener('click', () => speak(sentences.join(' '), { rate: 0.9 }));
    container.querySelectorAll('.sent-btn').forEach(b => b.addEventListener('click', () => speak(sentences[Number(b.dataset.si)])));
    container.querySelector('#rv-next')?.addEventListener('click', () => {
      stopSpeak();
      if (classroom) {
        onNavigate?.('#/classroom?cat=' + encodeURIComponent(categoryGroup) + '&r=' + Date.now());
        return;
      }
      const nextUrl = session.usingCustom
        ? `#/reverse?custom=1&diff=${session.difficulty}&r=${Date.now()}`
        : `#/reverse?cat=${encodeURIComponent(categoryGroup)}&diff=${session.difficulty}&r=${Date.now()}`;
      onNavigate?.(nextUrl);
    });
    container.querySelector('#rv-retry-same')?.addEventListener('click', () => {
      stopSpeak();
      if (saveState.saving) { showToast('기록을 저장하고 있어요. 잠시만 기다려 주세요.'); return; }
      sessionId = newRoundId();
      replay = true;
      startTime = Date.now();
      saveState = { saved: false, saving: false, error: null, payload: null };
      filterChoice = '';
      activeGroup = 'all';
      session = createReverseSession(knowledge, { categoryGroup, difficulty: session.difficulty, seed: actualSeed, customWords, targetWordId: w.id });
      typed = '';
      lastReply = null;
      render();
    });
    container.querySelector('#rv-print')?.addEventListener('click', () => {
      const sample = [w, ...pickRandom(session.pool.filter(x => x.id !== w.id), 7)]; // 인쇄할 때마다 새로 뽑아요
      prepareAndPrintWorksheet({ title: 'MY Mind Reader 내가 맞힐래 학습지', words: sample, knowledge });
    });
    container.querySelector('#rv-home')?.addEventListener('click', () => { stopSpeak(); onNavigate?.('#/'); });
  }

  function render() {
    if (disposed) return;
    if (session.status === 'won' || session.status === 'gave_up') {
      renderFinished();
      return;
    }

    const { asked, useful, redundant, remainingCount } = classifyReverseCards(session);
    const groupOrder = ['핵심 힌트', '기본', '동물', '음식', '물건', '장소', '직업', '인물', '글자 길이', '알파벳 범위', '포함된 글자', '품사'];
    const groupCounts = new Map();
    for (const q of useful) {
      const g = getQuestionGroup(q);
      groupCounts.set(g, (groupCounts.get(g) || 0) + 1);
    }
    const groups = [...groupCounts.keys()].sort((a, b) => {
      const ia = groupOrder.indexOf(a);
      const ib = groupOrder.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
    if (activeGroup !== 'all' && !groupCounts.has(activeGroup)) {
      activeGroup = 'all';
    }
    if (clue === 'ko' && session.usingCustom) {
      useful.sort((a, b) => Number(b.id === 'x_ko') - Number(a.id === 'x_ko'));
    }
    const visibleUseful = activeGroup === 'all'
      ? useful
      : useful.filter(q => getQuestionGroup(q) === activeGroup);

    const choices = getReverseChoices(session);
    const mood = lastReply ? (lastReply.answerVal >= 0.75 ? 'confident' : 'thinking') : 'thinking';

    container.innerHTML = `
      <div class="rev-layout ${classroom ? 'classroom-mode' : ''}">
        <aside class="stage-panel">
          <div class="stage-top">
            <span class="pill gold">${daily ? '오늘의 비밀 단어' : (session.usingCustom ? '내 단어 세트' : (CATEGORY_GROUPS.find(c => c.id === categoryGroup)?.ko || '전부'))}</span>
            <span>질문 ${asked.length}회</span>
          </div>
          ${renderCharacterSvg(mood, { size: 148 })}
          <div class="stage-body-col" style="width:100%;display:flex;flex-direction:column;gap:8px;">
            <div class="stage-speech">
              ${lastReply
                ? `<strong>${esc(lastReply.labelEn)} (${esc(lastReply.labelKo)})</strong><br>${esc(lastReply.factSentence)}`
                : '비밀 단어를 하나 숨겼어요! 영어 질문 카드를 눌러 물어보세요.'}
            </div>
            <div class="row-btns between small" style="color:var(--stage-muted);">
              <span>남은 후보 <strong>${remainingCount}개</strong></span>
              <span>틀린 횟수 ${session.wrongGuesses.length}회</span>
            </div>
          </div>
          ${asked.length ? `
            <div style="width:100%;text-align:left;margin-top:6px;">
              <div class="small" style="color:var(--gold-2);font-weight:700;margin-bottom:4px;">모은 단서 (${asked.length})</div>
              <ul class="clue-log">
                ${asked.slice().reverse().map((item, idx) => `
                  <li>
                    <span style="color:var(--ink);"><strong>${esc(item.labelEn)}</strong> · ${esc(item.factSentence)}</span>
                    <button type="button" class="btn sm soft" data-speak-fact="${asked.length - 1 - idx}" aria-label="단서 문장 듣기">${iconSvg('speaker', 15)}</button>
                  </li>`).join('')}
              </ul>
            </div>` : ''}
        </aside>

        <div class="rev-main-col">
          <div class="card">
            <div class="row-btns between" style="margin-bottom:8px;">
              <h3>1. 영어 질문 카드 고르기 (${visibleUseful.length}개)</h3>
              <div class="row-btns">
                <button type="button" class="btn sm ${showKoCards ? 'gold' : ''}" id="rv-toggle-ko">
                  ${showKoCards ? '한국어 뜻 숨기기' : '한국어 뜻 보기'}
                </button>
                <button type="button" class="btn sm" id="rv-giveup">포기하고 정답 보기</button>
              </div>
            </div>
            ${groups.length >= 2 ? `
              <div class="q-filter-bar" role="group" aria-label="질문 분류 필터">
                <button type="button" class="chip ${activeGroup === 'all' ? 'on' : ''}" data-qgrp="all">추천 전체 (${useful.length})</button>
                ${groups.map(g => `<button type="button" class="chip ${activeGroup === g ? 'on' : ''}" data-qgrp="${esc(g)}">${esc(g)} (${groupCounts.get(g)})</button>`).join('')}
              </div>` : ''}
            <div class="q-cards-grid">
              ${visibleUseful.map(q => `
                <button type="button" class="q-card-btn ${(q.id === 'x_en' && clue !== 'ko' || q.id === 'x_ko' && clue !== 'en') ? 'highlight-card' : ''}" data-ask="${esc(q.id)}">
                  <b>${esc(q.en)}</b>
                  ${showKoCards ? `<span>${esc(q.ko)}</span>` : ''}
                </button>`).join('') || '<p class="muted small">중요한 질문을 모두 물어봤어요! 이제 정답을 맞혀 보세요.</p>'}
            </div>
            ${redundant.length ? `
              <div style="margin-top:10px;">
                <button type="button" class="btn sm soft" id="rv-toggle-red">
                  정리된 질문 ${redundant.length}개 ${showRedundant ? '접기' : '보기'} (이미 답이 정해지거나 다른 분야)
                </button>
                ${showRedundant ? `
                  <div class="clue-trail" style="margin-top:6px;">
                    ${redundant.map(r => `<span class="clue-chip">${esc(r.q.en)} (${esc(r.reason)})</span>`).join('')}
                  </div>` : ''}
              </div>` : ''}
          </div>

          <div class="card">
            <div class="row-btns between" style="margin-bottom:8px;">
              <h3>2. 정답 맞히기</h3>
              <div class="row-btns">
                <button type="button" class="chip ${session.difficulty === 'easy' ? 'on' : ''}" id="rv-diff-easy">쉬움 (고르기)</button>
                <button type="button" class="chip ${session.difficulty === 'hard' ? 'on' : ''}" id="rv-diff-hard">어려움 (직접 쓰기)</button>
              </div>
            </div>

            ${session.difficulty === 'easy' ? `
              <input type="text" id="rv-filter" value="${esc(filterChoice)}" placeholder="단어 검색 (영어 또는 한국어)…">
              <div class="choice-grid" id="rv-choice-grid"></div>
            ` : `
              <div class="typed-display" aria-live="polite">
                <span>${typed ? esc(typed) : '<span class="muted" style="font-weight:500;font-size:15px;">아래 자판이나 키보드로 영어 단어를 입력하세요</span>'}</span>
                <button type="button" class="btn sm" id="rv-clear">지우기</button>
              </div>
              <div class="kb-wrap" role="group" aria-label="영어 자판">
                ${(session.pool.some(w => /\d/.test(w.w)) ? ['1234567890'.split(''), ...KB_ROWS] : KB_ROWS).map(row => `
                  <div class="kb-row">
                    ${row.map(ch => `<button type="button" class="kb-key" data-k="${ch}">${ch.toUpperCase()}</button>`).join('')}
                  </div>`).join('')}
                <div class="kb-row">
                  <button type="button" class="kb-key wide" data-k="SPACE">띄어쓰기</button>
                  <button type="button" class="kb-key wide" data-k="BACK">← 지움</button>
                  <button type="button" class="kb-key submit" data-k="ENTER">정답 제출</button>
                </div>
              </div>
            `}
          </div>
        </div>
      </div>
    `;

    function renderChoiceGrid() {
      const grid = container.querySelector('#rv-choice-grid');
      if (!grid) return;
      const q = filterChoice.trim().toLowerCase();
      const filtered = q
        ? choices.filter(w => w.w.toLowerCase().includes(q) || w.ko.includes(filterChoice.trim()))
        : choices;
      grid.innerHTML = filtered.length
        ? filtered.map(w => `
            <button type="button" class="choice-btn" data-guess="${esc(w.id)}">
              ${esc(w.w)}${clue !== 'en' && w.ko ? ` <span class="muted small">${esc(w.ko)}</span>` : ''}
            </button>`).join('')
        : '<span class="muted small">검색 결과가 없어요. 다른 글자로 찾아보세요.</span>';
      grid.querySelectorAll('[data-guess]').forEach(btn => {
        btn.addEventListener('click', () => handleGuess(btn.dataset.guess));
      });
    }
    renderChoiceGrid();

    container.querySelectorAll('[data-qgrp]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeGroup = btn.dataset.qgrp;
        render();
      });
    });
    container.querySelectorAll('[data-ask]').forEach(btn => {
      btn.addEventListener('click', () => {
        const qObj = session.allQuestions.find(x => x.id === btn.dataset.ask);
        if (qObj) speak(qObj.en);
        handleAsk(btn.dataset.ask);
      });
    });
    container.querySelectorAll('[data-speak-fact]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.speakFact);
        if (session.asked[idx]) speak(session.asked[idx].factSentence);
      });
    });
    container.querySelector('#rv-toggle-ko')?.addEventListener('click', () => { showKoCards = !showKoCards; render(); });
    container.querySelector('#rv-toggle-red')?.addEventListener('click', () => { showRedundant = !showRedundant; render(); });
    container.querySelector('#rv-giveup')?.addEventListener('click', handleGiveUp);
    container.querySelector('#rv-diff-easy')?.addEventListener('click', () => { session.difficulty = 'easy'; persistReverse(); render(); });
    container.querySelector('#rv-diff-hard')?.addEventListener('click', () => { session.difficulty = 'hard'; persistReverse(); render(); });

    // Update choice grid in-place on filter input so Korean IME composition never breaks!
    container.querySelector('#rv-filter')?.addEventListener('input', e => {
      filterChoice = e.target.value;
      renderChoiceGrid();
    });
    container.querySelector('#rv-clear')?.addEventListener('click', () => { typed = ''; render(); });
    container.querySelectorAll('[data-k]').forEach(btn => {
      btn.addEventListener('click', () => {
        playTap();
        const k = btn.dataset.k;
        if (k === 'BACK') typed = typed.slice(0, -1);
        else if (k === 'SPACE') { if (typed.length < 32) typed += ' '; }
        else if (k === 'ENTER') { handleGuess(typed); return; }
        else if (typed.length < 32) typed += k;
        render();
      });
    });
  }

  render();

  return () => {
    disposed = true;
    window.removeEventListener('keydown', onKeyDown);
    stopSpeak();
  };
}

/* ---------- Mode 3: Classroom Mode Setup & Launch ---------- */
export function mountClassroom(container, opts) {
  const { knowledge, clue = 'en', onNavigate, showToast } = opts;
  let cat = opts.categoryGroup || 'all';
  let subMode = 'mindreader'; // 'mindreader' | 'reverse'
  let cleanup = null;

  function renderSetup() {
    const cats = CATEGORY_GROUPS;
    container.innerHTML = `
      <div class="card pop-in">
        <div class="row-btns between">
          <div>
            <h2>교실 전자칠판 모드</h2>
            <p class="muted" style="margin:0;">큰 글씨로 반 전체가 영어 질문을 함께 읽고 대답해요. (1920×1080 터치 최적화)</p>
          </div>
          <span class="pill gold">${iconSvg('board', 15)} Classroom Mode</span>
        </div>

        <label class="k">놀이 방식</label>
        <div class="chip-row">
          <button type="button" class="chip ${subMode === 'mindreader' ? 'on' : ''}" data-sm="mindreader">루미가 맞히기 (발표자가 비밀 단어 정하기)</button>
          <button type="button" class="chip ${subMode === 'reverse' ? 'on' : ''}" data-sm="reverse">우리 반이 맞히기 (반 전체가 질문 카드 고르기)</button>
        </div>

        <label class="k">분야 고르기</label>
        <div class="chip-row">
          ${cats.map(c => `<button type="button" class="chip ${cat === c.id ? 'on' : ''}" data-cat="${c.id}">${esc(c.ko)}</button>`).join('')}
        </div>

        ${subMode === 'mindreader' ? `
          <label class="k" for="cls-word">발표자의 비밀 단어</label>
          <select id="cls-word">
            <option value="">마음속으로 정할게요</option>
            ${knowledge.words.filter(w => (cats.find(c => c.id === cat) || cats[0]).cats.includes(w.cat))
              .map(w => `<option value="${esc(w.id)}">${esc(w.w)} (${esc(w.ko)})</option>`).join('')}
          </select>` : ''}
        <div class="row-btns" style="margin-top:16px;">
          <button type="button" class="btn navy big" id="cls-start">교실 게임 시작하기</button>
          <button type="button" class="btn" id="cls-home">처음으로</button>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-sm]').forEach(b => b.addEventListener('click', () => { subMode = b.dataset.sm; renderSetup(); }));
    container.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => { cat = b.dataset.cat; renderSetup(); }));
    container.querySelector('#cls-home')?.addEventListener('click', () => onNavigate?.('#/'));
    container.querySelector('#cls-start')?.addEventListener('click', () => {
      if (cleanup) cleanup();
      const picked = knowledge.words.find(w => w.id === container.querySelector('#cls-word')?.value);
      if (subMode === 'mindreader') {
        cleanup = mountMindReader(container, { ...opts, categoryGroup: cat, clue, classroom: true, secretWord: picked, seed: Date.now(), showToast });
      } else {
        cleanup = mountReverse(container, { ...opts, categoryGroup: cat, clue, classroom: true, difficulty: 'easy', seed: Date.now(), showToast });
      }
    });
  }

  renderSetup();
  return () => { if (cleanup) cleanup(); };
}
