/* MY Word Dice — 로그인 버전 앱 (단어숲 단어장, 기록·순위, 교사 화면) */
import * as api from './api.js';
import {
  buildTrie,
  wordScore,
  dailySeed,
  generateBoard,
  hashSeed, todayKstDate, kstDate, sessionCredit, statsRange, inKstRange,
} from '../core/engine.js';
import { MODE_INFO, mountGame, mountResult } from '../core/game-ui.js';
import {
  answerHistory,
  bindGlobalTts,
  buildPrintSheetHtml,
  esc,
  formatSec,
  HERO_DICE_SVG,
  ICONS,
  isLocalhost,
  showToast,
} from '../core/ui-common.js';


const ACTIVE_KEY = 'worddice_active_v1';
const PREF_KEY = 'worddice_prefs_v1';

let answers;

const appState = {
  user: null,
  books: [],
  settings: { offBooks: [], assign: null },
  dictWords: [],
  wordsCache: new Map(),
  trieCache: new Map(),
  prefs: loadPrefs(),
  currentGame: null,   // { board, config, state }
  currentResult: null, // { result, sessionPayload, saveState, resultHandle }
  activeCleanup: null,
  shotHandled: false,
  routeSeq: 0,
  lessonsExpanded: false,
};

function loadPrefs() {
  try {
    const p = JSON.parse(localStorage.getItem(PREF_KEY) || '{}');
    return {
      bookId: p.bookId || '',
      lessons: Array.isArray(p.lessons) ? p.lessons : [],
      mode: MODE_INFO[p.mode] ? p.mode : 'mission',
      size: p.size === 5 ? 5 : 4,
      clue: ['ko', 'en', 'both'].includes(p.clue) ? p.clue : 'both',
    };
  } catch {
    return { bookId: '', lessons: [], mode: 'mission', size: 4, clue: 'both' };
  }
}

function savePrefs() {
  try {
    localStorage.setItem(PREF_KEY, JSON.stringify(appState.prefs));
  } catch {}
}

function loadSavedActive() {
  try {
    const raw = JSON.parse(localStorage.getItem(ACTIVE_KEY) || 'null');
    return raw && raw.seed && visibleBooks().some(b => b.id === raw.bookId) ? raw : null;
  } catch {
    return null;
  }
}

function saveActive(data) {
  try {
    if (!data) localStorage.removeItem(ACTIVE_KEY);
    else localStorage.setItem(ACTIVE_KEY, JSON.stringify(data));
  } catch {}
}

async function getBookWords(bookId) {
  if (appState.wordsCache.has(bookId)) return appState.wordsCache.get(bookId);
  const words = await api.loadWords(bookId);
  appState.wordsCache.set(bookId, words);
  return words;
}

function getCombinedTrie(key, vocabWords) {
  if (appState.trieCache.has(key)) return appState.trieCache.get(key);
  const trie = buildTrie([...appState.dictWords, ...vocabWords.map(v => v.w)], true);
  appState.trieCache.set(key, trie);
  return trie;
}

function visibleBooks() {
  const off = new Set(appState.settings.offBooks || []);
  if (appState.user?.isAdmin) return appState.books;
  return appState.books.filter(b => !off.has(b.id));
}

function getRoute() {
  const h = (location.hash || '#/').replace(/^#\/?/, '').split('?')[0];
  return h || '';
}

function go(route) {
  const target = `#/${route}`;
  if (location.hash === target) renderRoute();
  else location.hash = target;
}

function unmountCurrent() {
  if (typeof appState.activeCleanup === 'function') {
    appState.activeCleanup();
    appState.activeCleanup = null;
  }
}

/* ==================== 헤더 & 로그인 게이트 ==================== */

function renderHeader() {
  const whoEl = document.getElementById('who');
  const navEl = document.getElementById('nav');
  const user = appState.user;

  if (!user) {
    whoEl.innerHTML = '';
    navEl.classList.add('hidden');
    return;
  }

  // 학생 화면에는 별명(nick)만 표시 (실명·학번 노출 금지)
  const label = user.isAdmin ? '선생님' : (user.nick || '학생');
  whoEl.innerHTML = `<span class="pill">${esc(label)}</span><button type="button" class="btn sm" id="btnSignOut">로그아웃</button>`;
  whoEl.querySelector('#btnSignOut')?.addEventListener('click', async () => {
    await api.signOut();
    appState.routeSeq++;
    appState.user = null;
    appState.currentGame = null;
    appState.currentResult = null;
    saveActive(null);
    renderHeader();
    renderLoginGate();
  });

  const route = getRoute();
  navEl.classList.toggle('hidden', route === 'play');
  const teacherLink = navEl.querySelector('[data-r="teacher"]');
  if (teacherLink) teacherLink.classList.toggle('hidden', !user.isAdmin);
  navEl.querySelectorAll('a').forEach(a => {
    const r = a.getAttribute('data-r') || '';
    a.classList.toggle('on', r === route || (route === 'result' && r === ''));
  });
}

function renderLoginGate() {
  unmountCurrent();
  const main = document.getElementById('main');
  main.innerHTML = `
  <section class="card center" style="max-width:460px;margin:32px auto">
    <img src="../assets/myeverse/logo.svg" alt="MYeVerse" width="64" height="64" style="margin-bottom:10px">
    <h2>MY Word Dice에 오신 걸 환영해요</h2>
    <p class="muted">로그인하면 단어장 맞춤 글자판 놀이와 내 학습 기록, 주간 순위를 함께 쓸 수 있어요.</p>
    <div class="row-btns c" style="margin-top:18px">
      <button type="button" class="btn navy big" id="btnSignIn">로그인하고 시작하기</button>
    </div>
  </section>`;
  main.querySelector('#btnSignIn')?.addEventListener('click', async () => {
    const btn = main.querySelector('#btnSignIn');
    btn.disabled = true;
    btn.textContent = '로그인하는 중…';
    try {
      appState.user = await api.signIn();
      await loadBaseData();
    } catch {
      appState.user = null;
      btn.disabled = false;
      btn.textContent = '다시 로그인하기';
      showToast('로그인하거나 자료를 불러오지 못했어요.');
      return;
    }
    renderHeader();
    renderRoute();
  });
}

/* ==================== 게임 시작 / 복구 ==================== */

async function startBoardSession({
  bookId,
  lessons = [],
  mode = 'mission',
  size = 4,
  clue = 'both',
  seed = null,
  priorityWords = [],
  restoredState = null,
  shotPreset = null,
  customSubtitle = '',
}) {
  const seq = ++appState.routeSeq;
  const main = document.getElementById('main');
  main.innerHTML = `<div class="card center muted">글자 주사위를 굴리는 중이에요…</div>`;

  const book = visibleBooks().find(b => b.id === bookId);
  if (!book) {
    main.innerHTML = `<div class="card center err">사용할 수 있는 단어장이 없어요. 선생님께 문의해 주세요.</div>`;
    return;
  }

  let allBookWords;
  try {
    allBookWords = await getBookWords(book.id);
  } catch {
    if (seq === appState.routeSeq) {
      main.innerHTML = '<div class="card center">단어장을 불러오지 못했어요. <button class="btn" id="retryBook">다시 시도</button> <a href="#/" class="btn">첫 화면으로</a></div>';
      main.querySelector('#retryBook').onclick = () => startBoardSession({ bookId, lessons, mode, size, clue, seed, priorityWords, restoredState, customSubtitle });
    }
    return;
  }
  if (seq !== appState.routeSeq) return;
  const chosenLessons = lessons.length > 0 ? lessons : [];
  const filteredWords = chosenLessons.length > 0
    ? allBookWords.filter(w => chosenLessons.includes(Number(w.lesson)))
    : allBookWords;
  const vocabPool = filteredWords.length > 0 ? filteredWords : allBookWords;

  const actualSeed = seed || (
    mode === 'daily'
      ? dailySeed(`${book.id}:${chosenLessons.join('-') || 'all'}`, size)
      : `r-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
  );

  // 다른 기기에서 끝낸 오늘의 판과 이미 제출된 이어하기도 확인한다.
  let replayed = false;
  if ((mode === 'daily' || seed) && !priorityWords.length) {
    try {
      const history = await api.mySessions();
      replayed = history.some(s => s.extra?.seed === actualSeed);
    } catch {
      // 일시적인 조회 실패라면 놀이를 계속하고 저장 직전에 다시 확인한다.
      replayed = null;
    }
    if (seq !== appState.routeSeq) return;
  }

  const trieKey = `book:${book.id}`;
  const combinedTrie = getCombinedTrie(trieKey, allBookWords);
  const board = generateBoard({
    size,
    seed: actualSeed,
    vocabWords: priorityWords.length ? priorityWords : vocabPool,
    dictWords: appState.dictWords,
    combinedTrie,
    priorityWords,
  });

  const subtitle = customSubtitle || (
    mode === 'daily'
      ? `${todayKstDate()} 오늘의 판`
      : chosenLessons.length > 0
        ? `${chosenLessons.slice(0, 6).join(', ')}과${chosenLessons.length > 6 ? ' 외' : ''}`
        : '전체 단원'
  );

  appState.currentGame = {
    board,
    config: {
      replayed,
      bookId: book.id,
      bookTitle: book.title,
      lessons: chosenLessons,
      mode,
      size,
      clue,
      seed: actualSeed,
      subtitle,
      priorityWords,
    },
    initialState: restoredState,
    shotPreset,
  };

  if (!shotPreset) {
    saveActive({
      bookId: book.id,
      lessons: chosenLessons,
      mode,
      size,
      clue,
      seed: actualSeed,
      subtitle,
      priorityWords,
      state: restoredState || null,
    });
  }

  go('play');
}

async function handleGameFinished(result) {
  saveActive(null);
  const cfg = appState.currentGame?.config || {};
  appState.currentGame = null;
  const sessionPayload = {
    id: crypto.randomUUID ? crypto.randomUUID() : `wd-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    ...sessionCredit(result, result.practice),
    bookId: cfg.bookId || '',
    lessons: cfg.lessons || [],
    clue: result.clueType || cfg.clue || 'both',
    level: result.board.size,
    total: result.items.length,
    ok: result.items.filter(x => x.ok).length,
    hints: result.hints,
    sec: result.sec,
    items: result.items,
    extra: result.extra,
  };

  appState.currentResult = {
    result,
    sessionPayload,
    saveState: { status: 'saving', message: '' },
    config: cfg,
  };

  go('result');
  await attemptSaveCurrentResult();
}

async function attemptSaveCurrentResult() {
  const cur = appState.currentResult;
  if (!cur?.sessionPayload || cur.saving || cur.saveState.status === 'saved') return;
  cur.saving = true;
  cur.saveState = { status: 'saving', message: '' };
  cur.handle?.updateSaveState(cur.saveState);
  try {
    if (cur.config.replayed === null && !cur.result.practice) {
      const history = await api.mySessions().catch(() => []); // 못 불러와도 저장은 해요 (오프라인이면 나중에 다시 보내요)
      cur.config.replayed = history.some(s => s.extra?.seed === cur.config.seed);
      if (cur.config.replayed) {
        cur.result.practice = true;
        Object.assign(cur.sessionPayload, sessionCredit(cur.result, true));
        if (appState.currentResult === cur && getRoute() === 'result') renderResult();
      }
    }
    await api.saveSession(cur.sessionPayload);
    cur.saveState = { status: 'saved', message: '' };
  } catch (err) {
    cur.saveState = { status: 'error', message: '연결 상태와 저장 공간을 확인해 주세요.' };
  }
  cur.saving = false;
  cur.handle?.updateSaveState(cur.saveState);
}

/* ==================== 1. 첫 화면 (#/) ==================== */

function renderHome() {
  unmountCurrent();
  const main = document.getElementById('main');
  const books = visibleBooks();
  if (books.length === 0) {
    main.innerHTML = `<div class="card center">열려 있는 단어장이 없어요. 선생님이 단어장을 열면 바로 놀 수 있어요.</div>`;
    return;
  }

  if (!books.some(b => b.id === appState.prefs.bookId)) {
    appState.prefs.bookId = books[0].id;
    appState.prefs.lessons = books[0].lessons.slice(0, 2).map(l => l.n);
    savePrefs();
  }
  const book = books.find(b => b.id === appState.prefs.bookId) || books[0];
  const savedActive = loadSavedActive();
  const assign = appState.settings.assign;
  const assignBook = assign ? books.find(b => b.id === assign.bookId) : null;

  const modes = ['mission', 'timed', 'relaxed', 'daily', 'team'];
  const LESSON_LIMIT = 14;
  const sortedLessons = appState.prefs.lessons.slice().sort((a, b) => a - b);
  const showAllLessons = appState.lessonsExpanded;
  const visibleLessons = book.lessons.filter((l, i) =>
    showAllLessons || i < LESSON_LIMIT || sortedLessons.includes(l.n));
  const hiddenLessonCount = book.lessons.length - visibleLessons.length;
  const lessonSummary = sortedLessons.length === 0
    ? `전체 ${book.count}단어`
    : sortedLessons.length <= 5
      ? `${sortedLessons.join(', ')}과`
      : `${sortedLessons.slice(0, 4).join(', ')}과 외 ${sortedLessons.length - 4}`;

  main.innerHTML = `
  <div class="home-view">
    ${assign && assignBook ? `
      <section class="card assign-banner">
        <div>
          <span class="pill gold">선생님이 낸 과제</span>
          <h3>${esc(assign.title || `${assignBook.title} 과제`)}</h3>
          <p class="small">${esc(assignBook.title)} · ${assign.lessons?.length ? `${assign.lessons.join(', ')}과` : '전체 단원'}${assign.until ? ` · 마감 ${esc(assign.until)}` : ''}</p>
        </div>
        <button type="button" class="btn navy" id="btnStartAssign">과제 시작하기</button>
      </section>
    ` : ''}

    ${savedActive ? `
      <section class="card resume-banner">
        <div>
          <strong>하던 판이 남아 있어요!</strong>
          <p class="small muted">${esc(MODE_INFO[savedActive.mode]?.name || '')} · ${savedActive.size}×${savedActive.size} · ${esc(savedActive.subtitle || '')}</p>
        </div>
        <div class="row-btns" style="margin-top:0">
          <button type="button" class="btn navy sm" id="btnResume">이어하기</button>
          <button type="button" class="btn sm" id="btnDiscard">새로 할래요</button>
        </div>
      </section>
    ` : ''}

    <section class="card hero">
      <div class="hero-head">
        <h2>글자 주사위에서 영어 단어를 찾아요</h2>
        ${HERO_DICE_SVG}
      </div>
      <p>가로·세로·대각선으로 붙은 글자를 이어 3글자 이상 단어를 만들어요. 고른 단어장 단어는 점수가 2배예요!</p>
      <label class="k">1. 단어장 고르기</label>
      <div class="chips" id="bookChips">
        ${books.map(b => `
          <button type="button" class="chip ${b.id === book.id ? 'on' : ''}" data-book="${esc(b.id)}">
            ${esc(b.title)} <small>(${b.count})</small>
          </button>`).join('')}
      </div>
    </section>

    <div class="home-grid">
      <section class="card">
        <div class="side-head">
          <h3>2. 단원 고르기</h3>
          <span class="pill">${esc(lessonSummary)}</span>
        </div>
        <div class="chips" id="lessonChips">
          <button type="button" class="chip ${appState.prefs.lessons.length === 0 ? 'on' : ''}" id="btnAllLessons">전체 단원</button>
          ${visibleLessons.map(l => {
            const on = appState.prefs.lessons.includes(l.n);
            return `<button type="button" class="chip ${on ? 'on' : ''}" data-lesson="${l.n}">${l.n}과 <small>${l.count}</small></button>`;
          }).join('')}
          ${(hiddenLessonCount || showAllLessons && book.lessons.length > LESSON_LIMIT) ? `
            <button type="button" class="chip topic-more-btn" id="btnToggleLessons">
              ${showAllLessons ? '단원 접기' : `+ 단원 ${hiddenLessonCount}개 더 보기`}
            </button>` : ''}
        </div>

        <div class="opt-row">
          <div>
            <label class="k" style="margin-top:4px">3. 힌트 종류 (풀이 임무 · 정리)</label>
            <div class="seg" role="group" aria-label="힌트 종류">
              <button type="button" class="${appState.prefs.clue === 'en' ? 'on' : ''}" data-pref-clue="en">영영풀이</button>
              <button type="button" class="${appState.prefs.clue === 'ko' ? 'on' : ''}" data-pref-clue="ko">한국어 뜻</button>
              <button type="button" class="${appState.prefs.clue === 'both' ? 'on' : ''}" data-pref-clue="both">둘 다</button>
            </div>
          </div>
          <div>
            <label class="k" style="margin-top:4px">4. 판 크기</label>
            <div class="seg" role="group" aria-label="판 크기">
              <button type="button" class="${appState.prefs.size === 4 ? 'on' : ''}" data-pref-size="4">4×4 보통</button>
              <button type="button" class="${appState.prefs.size === 5 ? 'on' : ''}" data-pref-size="5">5×5 큰 판</button>
            </div>
          </div>
        </div>
      </section>

      <section class="card">
        <h3>5. 놀이 방식 고르기</h3>
        <div class="mode-grid">
          ${modes.map(m => {
            const info = MODE_INFO[m];
            const extraTag = m === 'mission' ? '<span class="pill gold">추천</span>' : m === 'daily' ? `<span class="pill">${todayKstDate().slice(5)}</span>` : '';
            const wideCls = m === 'team' ? 'is-wide' : '';
            return `
            <button type="button" class="mode-card ${wideCls} ${appState.prefs.mode === m ? 'on' : ''}" data-pref-mode="${m}">
              <div class="mc-top">
                <strong>${ICONS[info.icon] || ''} ${esc(info.name)}</strong>
                ${extraTag}
              </div>
              <p>${esc(info.short)}</p>
            </button>`;
          }).join('')}
        </div>

        <div class="start-bar">
          <button type="button" class="btn" id="btnPrintFromHome">${ICONS.print} 학습지 인쇄</button>
          <button type="button" class="btn navy big" id="btnStartPlay">${ICONS.dice} 주사위 굴리고 시작!</button>
        </div>
      </section>
    </div>
  </div>
  <div id="homePrintHost"></div>`;

  // 이벤트
  main.querySelector('#btnStartAssign')?.addEventListener('click', () => {
    startBoardSession({
      bookId: assign.bookId,
      lessons: Array.isArray(assign.lessons) ? assign.lessons.map(Number) : [],
      mode: 'mission',
      size: appState.prefs.size,
      clue: appState.prefs.clue,
      customSubtitle: assign.title || '선생님 과제',
    });
  });

  main.querySelector('#btnResume')?.addEventListener('click', () => {
    startBoardSession({
      bookId: savedActive.bookId,
      lessons: savedActive.lessons || [],
      mode: savedActive.mode || 'timed',
      size: savedActive.size || 4,
      clue: savedActive.clue || 'both',
      seed: savedActive.seed,
      priorityWords: savedActive.priorityWords,
      restoredState: savedActive.state,
      customSubtitle: savedActive.subtitle || '',
    });
  });

  main.querySelector('#btnDiscard')?.addEventListener('click', () => {
    saveActive(null);
    appState.currentGame = null;
    renderHome();
  });

  main.querySelectorAll('[data-book]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-book');
      const nextBook = books.find(b => b.id === id);
      appState.prefs.bookId = id;
      appState.prefs.lessons = nextBook ? nextBook.lessons.slice(0, 2).map(l => l.n) : [];
      appState.lessonsExpanded = false;
      savePrefs();
      renderHome();
    });
  });

  main.querySelectorAll('[data-lesson]').forEach(btn => {
    btn.addEventListener('click', () => {
      const n = Number(btn.getAttribute('data-lesson'));
      const cur = new Set(appState.prefs.lessons);
      if (cur.has(n)) cur.delete(n);
      else cur.add(n);
      appState.prefs.lessons = Array.from(cur).sort((a, b) => a - b);
      savePrefs();
      renderHome();
    });
  });

  main.querySelector('#btnAllLessons')?.addEventListener('click', () => {
    appState.prefs.lessons = [];
    savePrefs();
    renderHome();
  });

  main.querySelector('#btnToggleLessons')?.addEventListener('click', () => {
    appState.lessonsExpanded = !appState.lessonsExpanded;
    renderHome();
  });

  main.querySelectorAll('[data-pref-clue]').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.prefs.clue = btn.getAttribute('data-pref-clue');
      savePrefs();
      renderHome();
    });
  });

  main.querySelectorAll('[data-pref-size]').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.prefs.size = Number(btn.getAttribute('data-pref-size'));
      savePrefs();
      renderHome();
    });
  });

  main.querySelectorAll('[data-pref-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.prefs.mode = btn.getAttribute('data-pref-mode');
      savePrefs();
      renderHome();
    });
  });

  main.querySelector('#btnStartPlay')?.addEventListener('click', () => {
    startBoardSession({
      bookId: book.id,
      lessons: appState.prefs.lessons,
      mode: appState.prefs.mode,
      size: appState.prefs.size,
      clue: appState.prefs.clue,
    });
  });

  main.querySelector('#btnPrintFromHome')?.addEventListener('click', async () => {
    const printBtn = main.querySelector('#btnPrintFromHome');
    if (!printBtn || printBtn.disabled) return;
    printBtn.disabled = true;
    try {
      const allBookWords = await getBookWords(book.id);
      if (!printBtn.isConnected) return;
      const chosen = appState.prefs.lessons;
      const pool = chosen.length > 0 ? allBookWords.filter(w => chosen.includes(Number(w.lesson))) : allBookWords;
      const seed = appState.prefs.mode === 'daily' ? dailySeed(book.id + ':' + (chosen.join('-') || 'all'), appState.prefs.size) : `pr-${Date.now().toString(36)}`;
      const board = generateBoard({
        size: appState.prefs.size,
        seed,
        vocabWords: pool.length > 0 ? pool : allBookWords,
        dictWords: appState.dictWords,
        combinedTrie: getCombinedTrie(`book:${book.id}`, allBookWords),
      });
      const host = main.querySelector('#homePrintHost');
      if (host) {
        host.innerHTML = buildPrintSheetHtml({
          title: book.title,
          subtitle: chosen.length > 0 ? `${chosen.join(', ')}과` : '전체 단원',
          board,
          clueType: appState.prefs.clue,
          mode: appState.prefs.mode,
        });
        answers.mark(board);
        window.print();
      }
    } catch {
      showToast('학습지를 열지 못했어요. 다시 시도해 주세요.');
    } finally {
      printBtn.disabled = false;
    }
  });
}

/* ==================== 2. 놀이 화면 (#/play) ==================== */

function renderPlay() {
  unmountCurrent();
  if (!appState.currentGame) {
    const saved = loadSavedActive();
    if (saved) {
      startBoardSession({
        bookId: saved.bookId,
        lessons: saved.lessons || [],
        mode: saved.mode,
        size: saved.size,
        clue: saved.clue,
        seed: saved.seed,
        priorityWords: saved.priorityWords,
        restoredState: saved.state,
        customSubtitle: saved.subtitle || '',
      });
      return;
    }
    go('');
    return;
  }

  const main = document.getElementById('main');
  const { board, config, initialState, shotPreset } = appState.currentGame;
  appState.activeCleanup = mountGame(main, {
    board,
    practice: Boolean(config.priorityWords?.length || config.replayed || answers.has(board)),
    onPrint: () => answers.mark(board),
    mode: config.mode,
    clueType: config.clue,
    title: config.bookTitle,
    subtitle: config.subtitle,
    initialState,
    shotPreset,
    onPersist(snap) {
      if (shotPreset || appState.currentGame?.board !== board) return;
      appState.currentGame.initialState = snap;
      saveActive({
        bookId: config.bookId,
        lessons: config.lessons,
        mode: config.mode,
        size: config.size,
        clue: snap.clueType || config.clue,
        seed: config.seed,
        subtitle: config.subtitle,
        priorityWords: config.priorityWords,
        state: snap,
      });
    },
    onFinish(result) {
      result.practice ||= answers.has(board);
      answers.mark(board);
      handleGameFinished(result);
    },
    onExit() {
      appState.currentGame = null;
      go('');
    },
  });
}

/* ==================== 3. 결과 화면 (#/result) ==================== */

function renderResult() {
  unmountCurrent();
  if (!appState.currentResult) {
    go('');
    return;
  }
  const main = document.getElementById('main');
  const { result, saveState, config, highlightWord } = appState.currentResult;
  const handle = mountResult(main, result, {
    saveState,
    highlightWord,
    onRetrySave: () => attemptSaveCurrentResult(),
    onPlayAgain: () => {
      startBoardSession({
        bookId: config.bookId,
        lessons: config.lessons || [],
        mode: config.mode || 'mission',
        size: config.size || 4,
        clue: result.clueType || config.clue || 'both',
      });
    },
    onRetryMissed: (missedVocab) => {
      startBoardSession({
        bookId: config.bookId,
        lessons: config.lessons || [],
        mode: 'mission',
        size: config.size || 4,
        clue: result.clueType || config.clue || 'both',
        priorityWords: missedVocab,
        customSubtitle: '틀린 단어 다시 하기',
      });
    },
    onHome: () => go(''),
  });
  appState.currentResult.handle = handle;
  appState.activeCleanup = handle.cleanup;
}

/* ==================== 4. 내 기록 · 주간 순위 (#/records) ==================== */

async function renderRecords() {
  unmountCurrent();
  const seq = ++appState.routeSeq;
  const main = document.getElementById('main');
  main.innerHTML = `<div class="card center muted">내 기록과 주간 순위를 불러오는 중이에요…</div>`;

  const [sessions, wordsMap, board] = await Promise.all([
    api.mySessions(),
    api.myWords(),
    api.leaderboard(),
  ]);
  if (seq !== appState.routeSeq) return;

  const missedList = Object.entries(wordsMap)
    .map(([id, r]) => ({ id, ...r }))
    .filter(r => r.miss > 0)
    .sort((a, b) => b.miss - a.miss || a.w.localeCompare(b.w));

  const bookTitleMap = new Map(visibleBooks().map(b => [b.id, b.title]));

  main.innerHTML = `
  <div class="records-view">
    <div class="home-grid">
      <section class="card">
        <div class="side-head">
          <h2>이번 주 순위</h2>
          <span class="pill">별명만 공개</span>
        </div>
        <div class="tbl-wrap">
          <table class="tt">
            <thead><tr><th>순위</th><th>별명</th><th>점수</th></tr></thead>
            <tbody>
              ${board.map(row => `
                <tr class="${row.me ? 'me' : ''}">
                  <td>${row.rank}위</td>
                  <td>${esc(row.nick)}${row.me ? ' <span class="pill gold">나</span>' : ''}</td>
                  <td><b>${row.score}점</b></td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <section class="card">
        <div class="side-head">
          <h2>내가 틀린 단어 <span class="pill bad">${missedList.length}개</span></h2>
          ${missedList.length > 0 ? `<button type="button" class="btn navy sm" id="btnPlayMissed">오답 다시 하기</button>` : ''}
        </div>
        ${missedList.length === 0
          ? `<p class="muted">아직 틀린 단어가 없어요. 풀이 임무나 3분 도전에 도전해 보세요!</p>`
          : `<div class="word-chips">${missedList.slice(0, 30).map(item => `
              <button type="button" class="w-chip" data-speak="${esc(item.w)}" aria-label="${esc(item.w)} 발음 듣기">
                ${ICONS.speaker} <b>${esc(item.w)}</b> <small class="err">×${item.miss}</small>
              </button>`).join('')}</div>`}
      </section>
    </div>

    <section class="card">
      <h2>최근 놀이 기록 (${sessions.length}판)</h2>
      ${sessions.length === 0
        ? `<p class="muted">아직 기록이 없어요. 첫 판을 시작해 보세요!</p>`
        : `<div class="tbl-wrap">
            <table class="tt">
              <thead><tr><th>날짜</th><th>방식</th><th>단어장</th><th>판</th><th>점수</th><th>단어장 단어</th><th>전체 찾음</th><th>시간</th></tr></thead>
              <tbody>
                ${sessions.slice(0, 40).map(s => `
                  <tr>
                    <td>${esc(kstDate(s.at))}</td>
                    <td>${esc(s.mode === 'retry' ? '연습' : MODE_INFO[s.mode]?.name || s.mode)}</td>
                    <td>${esc(bookTitleMap.get(s.bookId) || '비공개 단어장')}</td>
                    <td>${s.level || 4}×${s.level || 4}</td>
                    <td><b>${s.score}점</b></td>
                    <td>${s.ok}/${s.total}</td>
                    <td>${s.extra?.totalFound ?? s.ok}개</td>
                    <td>${formatSec(s.sec)}</td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>`}
    </section>
  </div>`;

  main.querySelector('#btnPlayMissed')?.addEventListener('click', async () => {
    const available = new Set(visibleBooks().map(b => b.id));
    const session = sessions.find(s => available.has(s.bookId) && s.items?.some(i => !i.ok));
    if (!session) return showToast('복습할 수 있는 단어장이 없어요.');
    const targetBookId = session.bookId;
    let bookWords;
    try {
      bookWords = await getBookWords(targetBookId);
    } catch {
      return showToast('복습할 단어장을 불러오지 못했어요. 다시 시도해 주세요.');
    }
    if (seq !== appState.routeSeq) return;
    const byId = new Map(bookWords.map(v => [v.id, v]));
    const prio = missedList.map(m => byId.get(m.id)).filter(Boolean).slice(0, 12);
    if (!prio.length) return showToast('이 단어장에서 복습할 단어를 찾지 못했어요.');
    startBoardSession({
      bookId: targetBookId,
      lessons: [],
      mode: 'mission',
      size: appState.prefs.size,
      clue: appState.prefs.clue,
      priorityWords: prio,
      customSubtitle: '내 오답 집중 복습',
    });
  });
}

/* ==================== 5. 교사 화면 (#/teacher) ==================== */

async function renderTeacher() {
  unmountCurrent();
  const seq = ++appState.routeSeq;
  const main = document.getElementById('main');
  if (!appState.user?.isAdmin) {
    main.innerHTML = `<div class="card center"><h2>교사 전용 화면이에요</h2><p class="muted">선생님 계정으로 로그인해야 볼 수 있어요.</p><div class="row-btns c"><a class="btn navy" href="#/">첫 화면으로</a></div></div>`;
    return;
  }

  main.innerHTML = `<div class="card center muted">학생 기록과 통계를 불러오는 중이에요…</div>`;

  const today = todayKstDate();
  const monthAgo = todayKstDate(new Date(Date.now() - 30 * 86400000));
  const filter = { from: monthAgo, to: today, grade: '', classNo: '' };

  let savingSettings = false;
  async function saveSettings(patch) {
    if (savingSettings) return false;
    savingSettings = true;
    const controls = main.querySelectorAll('#btnSaveAssign, #btnClearAssign, [data-book-toggle]');
    controls.forEach(el => { el.disabled = true; });
    try {
      await api.saveSettings(patch);
      Object.assign(appState.settings, patch);
      return true;
    } catch {
      showToast('설정을 저장하지 못했어요. 다시 시도해 주세요.');
      return false;
    } finally {
      savingSettings = false;
      controls.forEach(el => { el.disabled = false; });
    }
  }

  let drawSeq = 0;
  async function draw() {
    const request = ++drawSeq;
    const [stats, settings] = await Promise.all([
      api.teacher.stats(statsRange(filter)),
      api.getSettings(),
    ]);
    if (seq !== appState.routeSeq || request !== drawSeq) return;
    appState.settings = settings;
    const sessions = stats.sessions.filter(s => inKstRange(s.at, filter));

    // 많이 틀린 단어에 한국어 뜻을 함께 보여 주기 위해 관련 단어장 뜻 맵 구성
    const seenBookIds = Array.from(new Set(sessions.map(s => s.bookId).filter(Boolean)));
    const koLookup = new Map();
    await Promise.all(seenBookIds.map(async bid => {
      try {
        const list = await getBookWords(bid);
        for (const item of list) if (item.w && item.ko && !koLookup.has(item.w)) koLookup.set(item.w, item.ko);
      } catch {}
    }));
    if (seq !== appState.routeSeq || request !== drawSeq) return;

    const grades = Array.from(new Set(stats.students.map(s => s.grade).filter(Boolean))).sort((a, b) => a - b);
    const classes = Array.from(new Set(
      stats.students
        .filter(s => !filter.grade || String(s.grade) === String(filter.grade))
        .map(s => s.classNo)
        .filter(Boolean)
    )).sort((a, b) => a - b);

    const studentsFiltered = stats.students.filter(s =>
      (!filter.grade || String(s.grade) === String(filter.grade)) &&
      (!filter.classNo || String(s.classNo) === String(filter.classNo))
    );
    const emailSet = new Set(studentsFiltered.map(s => s.email));
    const sessionsFiltered = sessions.filter(s => emailSet.has(s.email));

    // 학생별 집계 (선생님 제외)
    const byStudent = new Map();
    for (const st of studentsFiltered) {
      byStudent.set(st.email, { ...st, plays: 0, score: 0, ok: 0, total: 0, lastAt: '' });
    }
    const wordMiss = new Map();

    for (const ses of sessionsFiltered) {
      const rec = byStudent.get(ses.email);
      if (rec) {
        rec.plays++;
        rec.score += Number(ses.score || 0);
        rec.ok += Number(ses.ok || 0);
        rec.total += Number(ses.total || 0);
        const day = kstDate(ses.at);
        if (day > rec.lastAt) rec.lastAt = day;
      }
      for (const it of ses.items || []) {
        const wm = wordMiss.get(it.w) || { w: it.w, seen: 0, miss: 0 };
        wm.seen++;
        if (!it.ok) wm.miss++;
        wordMiss.set(it.w, wm);
      }
    }

    const rows = Array.from(byStudent.values()).sort((a, b) => a.grade - b.grade || a.classNo - b.classNo || a.studentNo - b.studentNo);
    const activeCount = rows.filter(r => r.plays > 0).length;
    const sumOk = rows.reduce((a, r) => a + r.ok, 0);
    const sumTotal = rows.reduce((a, r) => a + r.total, 0);
    const avgAcc = sumTotal > 0 ? Math.round((sumOk / sumTotal) * 100) : 0;

    const topMissed = Array.from(wordMiss.values())
      .filter(x => x.miss > 0)
      .sort((a, b) => b.miss - a.miss || (b.miss / b.seen) - (a.miss / a.seen))
      .slice(0, 15);

    const offSet = new Set(settings.offBooks || []);
    const curAssign = settings.assign;

    main.innerHTML = `
    <div class="teacher-view">
      <section class="card">
        <div class="side-head">
          <h2>교사 관리 화면</h2>
          <button type="button" class="btn navy sm" id="btnCsv">CSV 내려받기 (엑셀)</button>
        </div>
        <div class="filters">
          <label class="small">기간 <input type="date" id="fFrom" value="${esc(filter.from)}"> ~ <input type="date" id="fTo" value="${esc(filter.to)}"></label>
          <select id="fGrade" aria-label="학년 선택">
            <option value="">전체 학년</option>
            ${grades.map(g => `<option value="${g}" ${String(filter.grade) === String(g) ? 'selected' : ''}>${g}학년</option>`).join('')}
          </select>
          <select id="fClass" aria-label="반 선택">
            <option value="">전체 반</option>
            ${classes.map(c => `<option value="${c}" ${String(filter.classNo) === String(c) ? 'selected' : ''}>${c}반</option>`).join('')}
          </select>
          <button type="button" class="btn sm" id="btnApplyFilter">조회</button>
        </div>
        <div class="kpis">
          <div><span>참여 학생</span><b>${activeCount} / ${rows.length}명</b></div>
          <div><span>총 놀이 판 수</span><b>${sessionsFiltered.length}판</b></div>
          <div><span>평균 정답률</span><b>${avgAcc}%</b></div>
          <div><span>풀이한 단어 수</span><b>${sumTotal}개</b></div>
        </div>
      </section>

      <div class="home-grid">
        <section class="card">
          <h3>학생별 현황</h3>
          <div class="tbl-wrap" style="max-height:420px;overflow-y:auto">
            <table class="tt">
              <thead><tr><th>학년·반</th><th>번호</th><th>이름</th><th>판 수</th><th>정답률</th><th>점수</th><th>마지막 날</th></tr></thead>
              <tbody>
                ${rows.map(r => {
                  const acc = r.total > 0 ? Math.round((r.ok / r.total) * 100) : 0;
                  return `<tr>
                    <td>${r.grade}-${r.classNo}</td>
                    <td>${r.studentNo}</td>
                    <td><b>${esc(r.name)}</b></td>
                    <td>${r.plays}판</td>
                    <td>${r.total > 0 ? `${acc}%` : '—'}</td>
                    <td>${r.score}점</td>
                    <td>${r.lastAt ? esc(r.lastAt) : '—'}</td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </section>

        <section class="card">
          <h3>많이 틀린 단어 순위</h3>
          ${topMissed.length === 0
            ? `<p class="muted small">이 기간에 오답 기록이 없어요.</p>`
            : `<div class="tbl-wrap">
                <table class="tt">
                  <thead><tr><th>순위</th><th>단어</th><th>뜻</th><th>오답</th><th>오답률</th><th>발음</th></tr></thead>
                  <tbody>
                    ${topMissed.map((m, i) => `
                      <tr>
                        <td>${i + 1}</td>
                        <td><b>${esc(m.w)}</b></td>
                        <td class="muted">${esc(koLookup.get(m.w) || '—')}</td>
                        <td class="err">${m.miss} / ${m.seen}</td>
                        <td>${Math.round((m.miss / m.seen) * 100)}%</td>
                        <td><button type="button" class="btn sm tts-btn" data-speak="${esc(m.w)}" aria-label="${esc(m.w)} 발음">${ICONS.speaker}</button></td>
                      </tr>`).join('')}
                  </tbody>
                </table>
              </div>`}
        </section>
      </div>

      <div class="home-grid">
        <section class="card">
          <h3>과제 내기</h3>
          ${curAssign ? `<p class="pill gold" style="margin-bottom:8px">현재 과제: ${esc(curAssign.title || curAssign.bookId)} (${curAssign.until || '마감 없음'})</p>` : ''}
          <label class="k" for="asBook">단어장</label>
          <select id="asBook" style="width:100%">
            ${appState.books.map(b => `<option value="${esc(b.id)}" ${curAssign?.bookId === b.id ? 'selected' : ''}>${esc(b.title)}</option>`).join('')}
          </select>
          <label class="k" for="asLessons">단원 번호 (쉼표로 구분, 비우면 전체)</label>
          <input type="text" id="asLessons" placeholder="예: 1, 2" value="${esc((curAssign?.lessons || []).join(', '))}">
          <label class="k" for="asTitle">과제 제목</label>
          <input type="text" id="asTitle" placeholder="예: 1~2과 단어 주사위 풀이 임무" value="${esc(curAssign?.title || '')}">
          <label class="k" for="asUntil">마감일 (선택)</label>
          <input type="date" id="asUntil" value="${esc(curAssign?.until || '')}">
          <div class="row-btns">
            <button type="button" class="btn navy" id="btnSaveAssign">과제 내기</button>
            ${curAssign ? `<button type="button" class="btn red" id="btnClearAssign">과제 내리기</button>` : ''}
          </div>
        </section>

        <section class="card">
          <h3>단어장 켜고 끄기</h3>
          <p class="small muted">끈 단어장은 학생 첫 화면에서 숨겨져요.</p>
          <div class="toggle-list">
            ${appState.books.map(b => {
              const isOn = !offSet.has(b.id);
              return `
              <label class="toggle-item">
                <span><b>${esc(b.title)}</b><br><small class="muted">${b.count}단어</small></span>
                <input type="checkbox" data-book-toggle="${esc(b.id)}" ${isOn ? 'checked' : ''} style="width:22px;height:22px">
              </label>`;
            }).join('')}
          </div>
        </section>
      </div>
    </div>`;

    main.querySelector('#btnApplyFilter')?.addEventListener('click', () => {
      filter.from = main.querySelector('#fFrom').value;
      filter.to = main.querySelector('#fTo').value;
      filter.grade = main.querySelector('#fGrade').value;
      filter.classNo = main.querySelector('#fClass').value;
      draw();
    });
    main.querySelector('#fGrade')?.addEventListener('change', () => {
      filter.from = main.querySelector('#fFrom').value;
      filter.to = main.querySelector('#fTo').value;
      filter.grade = main.querySelector('#fGrade').value;
      filter.classNo = '';
      draw();
    });

    main.querySelector('#btnCsv')?.addEventListener('click', () => {
      const header = ['학년', '반', '번호', '이름', '판 수', '정답률(%)', '점수', '마지막 날'];
      const lines = [header.join(',')];
      for (const r of rows) {
        const acc = r.total > 0 ? Math.round((r.ok / r.total) * 100) : '';
        const cols = [r.grade, r.classNo, r.studentNo, `"${String(r.name).replace(/"/g, '""')}"`, r.plays, acc, r.score, r.lastAt];
        lines.push(cols.join(','));
      }
      const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `MY_Word_Dice_현황_${today}.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('CSV 파일을 내려받았어요.');
    });

    main.querySelector('#btnSaveAssign')?.addEventListener('click', async () => {
      const bookId = main.querySelector('#asBook').value;
      const lessons = main.querySelector('#asLessons').value
        .split(/[,\s]+/)
        .map(x => Number(x.trim()))
        .filter(n => Number.isInteger(n) && n > 0);
      const title = main.querySelector('#asTitle').value.trim() || '선생님이 낸 단어 과제';
      const until = main.querySelector('#asUntil').value || '';
      const book = appState.books.find(b => b.id === bookId);
      const tokens = main.querySelector('#asLessons').value.trim().split(/[,\s]+/).filter(Boolean);
      if (tokens.length !== lessons.length || lessons.some(n => !book.lessons.some(l => l.n === n))) {
        return showToast('이 단어장에 있는 단원 번호를 입력해 주세요.');
      }
      if (!await saveSettings({ assign: { bookId, lessons, title, until } })) return;
      showToast('과제를 저장했어요.');
      draw();
    });

    main.querySelector('#btnClearAssign')?.addEventListener('click', async () => {
      if (!await saveSettings({ assign: null })) return;
      showToast('과제를 내렸어요.');
      draw();
    });

    main.querySelectorAll('[data-book-toggle]').forEach(chk => {
      chk.addEventListener('change', async () => {
        const nextOff = [];
        main.querySelectorAll('[data-book-toggle]').forEach(el => {
          if (!el.checked) nextOff.push(el.getAttribute('data-book-toggle'));
        });
        if (!await saveSettings({ offBooks: nextOff })) {
          chk.checked = !chk.checked;
          return;
        }
        showToast('단어장 공개 설정을 저장했어요.');
      });
    });
  }

  await draw();
}

/* ==================== localhost 전용 스크린샷 프리셋 ==================== */

async function maybeRunShotHook() {
  if (appState.shotHandled || !isLocalhost()) return false;
  const shot = new URLSearchParams(location.search).get('shot');
  if (!shot) return false;
  appState.shotHandled = true;

  const book = appState.books[0];
  if (!book) return false;
  const words = await getBookWords(book.id);
  const pool = words.filter(w => w.lesson >= 1 && w.lesson <= 3);
  const trie = getCombinedTrie(`book:${book.id}`, words);

  if (shot === 'play' || shot === 'mission') {
    const mode = shot === 'mission' ? 'mission' : 'timed';
    const board = generateBoard({
      size: 4,
      seed: shot === 'mission' ? 'shot-mission-2026' : 'shot-play-2026',
      vocabWords: pool,
      dictWords: appState.dictWords,
      combinedTrie: trie,
    });
    const vocabSample = board.missionWords.slice(0, 2).map(v => v.w);
    const dictSample = Array.from(board.allWords.keys()).filter(w => !board.vocabMap.has(w) && w.length >= 4).slice(0, 3);
    const foundWords = [...vocabSample, ...dictSample];
    // 아직 찾지 않은 긴 단어의 경로를 진행 중 선택 상태로 표시
    const activeTarget = board.vocabWords.find(v => !foundWords.includes(v.w))?.w
      || Array.from(board.allWords.keys()).find(w => !foundWords.includes(w) && w.length >= 4);
    const activePath = activeTarget ? (board.allWords.get(activeTarget) || []) : [];

    appState.currentGame = {
      board,
      config: {
        bookId: book.id,
        bookTitle: book.title,
        lessons: [1, 2, 3],
        mode,
        size: 4,
        clue: 'both',
        seed: board.seed,
        subtitle: '1, 2, 3과',
      },
      initialState: null,
      shotPreset: {
        foundWords,
        selectedPath: activePath,
        timeLeft: 124,
        elapsedSec: 56,
        feedback: { kind: 'vocab', text: `단어장 단어 "${vocabSample[0] || foundWords[0]}" 정답!` },
      },
    };
    renderHeader();
    renderPlay();
    return true;
  }

  if (shot === 'result') {
    const board = generateBoard({
      size: 4,
      seed: 'shot-result-2026',
      vocabWords: pool,
      dictWords: appState.dictWords,
      combinedTrie: trie,
    });
    const foundVocab = board.vocabWords.slice(0, 3);
    const foundDict = Array.from(board.allWords.keys()).filter(w => !board.vocabMap.has(w) && w.length >= 4).slice(0, 5);
    const foundList = [
      ...foundVocab.map(v => ({ word: v.w, points: wordScore(v.w, true), isVocab: true, team: 0 })),
      ...foundDict.map(w => ({ word: w, points: wordScore(w, false), isVocab: false, team: 0 })),
    ];
    const score = foundList.reduce((a, x) => a + x.points, 0);
    const longestWord = foundList.reduce((best, x) => (x.word.length > best.length ? x.word : best), '');
    appState.currentResult = {
      result: {
        board,
        mode: 'mission',
        clueType: 'both',
        title: book.title,
        subtitle: '1, 2, 3과',
        score,
        stars: 2,
        sec: 142,
        foundList,
        foundSet: new Set(foundList.map(x => x.word)),
        longestWord,
        teamScores: null,
      },
      sessionPayload: null,
      saveState: { status: 'saved', message: '' },
      config: { bookId: book.id, lessons: [1, 2, 3], mode: 'mission', size: 4, clue: 'both' },
      highlightWord: board.vocabWords[3]?.w || board.vocabWords[0]?.w,
    };
    renderHeader();
    renderResult();
    return true;
  }

  return false;
}

/* ==================== 라우터 & 부팅 ==================== */

function renderRoute() {
  appState.routeSeq++;
  if (!appState.user) {
    renderHeader();
    renderLoginGate();
    return;
  }
  renderHeader();
  const route = getRoute();
  if (route === 'play') return renderPlay();
  if (route === 'result') return renderResult();
  if (route === 'records') return renderRecords();
  if (route === 'teacher') return renderTeacher();
  return renderHome();
}

async function loadBaseData() {
  const [books, settings, dictRes] = await Promise.all([
    api.loadBooks(),
    api.getSettings(),
    fetch('data/dict.json').then(r => r.json()),
  ]);
  answers = answerHistory('worddice_answers_v1_' + hashSeed(appState.user.email));
  appState.books = books;
  appState.settings = settings;
  appState.dictWords = dictRes;
}

async function boot() {
  bindGlobalTts();
  window.addEventListener('hashchange', renderRoute);
  try {
    appState.user = await api.getUser();
    if (!appState.user) {
      renderHeader();
      renderLoginGate();
      return;
    }
    await loadBaseData();
    if (await maybeRunShotHook()) return;
    renderRoute();
  } catch (err) {
    const main = document.getElementById('main');
    main.innerHTML = `<div class="card center err">화면을 여는 중 문제가 생겼어요: ${esc(err?.message || err)}</div>`;
  }
}

boot();
