/* MY Word Dice — 독립 공개 버전 (로그인·서버·추적 없음, 내 단어 넣기·링크 나누기·인쇄) */
import {
  buildTrie,
  dailySeed,
  unpackShare,
  packShare,
  MAX_SHARE_HASH_LEN,
  generateBoard,
  MAX_CUSTOM_WORDS,
  parseCustomWords,
  todayKstDate, kstDate, sessionCredit,
} from './core/engine.js';
import { MODE_INFO, mountGame, mountResult } from './core/game-ui.js';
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
} from './core/ui-common.js';


const ACTIVE_KEY = 'worddice_open_active_v1';
const PREF_KEY = 'worddice_open_prefs_v1';
const LOG_KEY = 'worddice_open_logs_v1';
const CUSTOM_KEY = 'worddice_open_custom_v1';

const TOPIC_KO = {
  family: '가족',
  people: '사람',
  body: '몸',
  health: '건강',
  food: '음식',
  home: '집',
  school: '학교',
  jobs: '직업',
  city: '도시',
  places: '장소',
  transport: '교통',
  travel: '여행',
  animals: '동물',
  nature: '자연',
  weather: '날씨',
  time: '시간',
  clothes: '옷',
  sports: '스포츠',
  music_art: '음악·미술',
  technology: '기술',
  money: '돈·경제',
  shopping: '쇼핑',
  hobbies: '취미',
  communication: '소통',
  science: '과학',
  actions: '동작',
  feelings: '감정',
  colors: '색깔',
  describing: '꾸밈말',
  numbers: '숫자',
  grammar_words: '연결·문법',
};

const SAMPLE_CUSTOM = [
  'planet, 행성, A huge round world orbiting a star',
  'forest, 숲, A large area of land covered with trees',
  'bridge, 다리, A structure that lets people cross a river or road',
  'garden, 정원, A yard where flowers and plants grow',
  'friend, 친구, Someone you like and enjoy spending time with',
  'bright, 밝은, Shining with lots of clear light',
  'travel, 여행하다, To go on a journey to another place',
  'memory, 기억, Something you remember from the past',
].join('\n');

const answers = answerHistory('worddice_open_answers_v1');

const appState = {
  openWords: [],
  dictWords: [],
  baseTrie: null,
  prefs: loadPrefs(),
  currentGame: null,
  currentResult: null,
  sharedSet: null,
  activeCleanup: null,
  shotHandled: false,
  topicsExpanded: false,
};

function loadPrefs() {
  try {
    const p = JSON.parse(localStorage.getItem(PREF_KEY) || '{}');
    return {
      cefr: Array.isArray(p.cefr) && p.cefr.length > 0 ? p.cefr : ['A1', 'A2'],
      topic: p.topic || 'all',
      mode: MODE_INFO[p.mode] ? p.mode : 'mission',
      size: p.size === 5 ? 5 : 4,
      clue: ['ko', 'en', 'both'].includes(p.clue) ? p.clue : 'both',
    };
  } catch {
    return { cefr: ['A1', 'A2'], topic: 'all', mode: 'mission', size: 4, clue: 'both' };
  }
}

function savePrefs() {
  try { localStorage.setItem(PREF_KEY, JSON.stringify(appState.prefs)); } catch {}
}

function loadActive() {
  try {
    const raw = JSON.parse(localStorage.getItem(ACTIVE_KEY) || 'null');
    return raw && raw.seed ? raw : null;
  } catch { return null; }
}

function saveActive(data) {
  try {
    if (!data) localStorage.removeItem(ACTIVE_KEY);
    else localStorage.setItem(ACTIVE_KEY, JSON.stringify(data));
  } catch {}
}

function loadLogs() {
  try {
    const logs = JSON.parse(localStorage.getItem(LOG_KEY) || '[]');
    return Array.isArray(logs) ? logs.filter(log => Array.isArray(log?.missed)) : [];
  } catch { return []; }
}

function pushLog(entry) {
  const logs = loadLogs();
  logs.unshift(entry);
  localStorage.setItem(LOG_KEY, JSON.stringify(logs.slice(0, 200)));
}

function loadCustomDraft() {
  try {
    const d = JSON.parse(localStorage.getItem(CUSTOM_KEY) || 'null');
    if (d && typeof d.text === 'string') return d;
  } catch {}
  return { title: '우리 반 영어 단어', text: SAMPLE_CUSTOM };
}

function saveCustomDraft(title, text) {
  try { localStorage.setItem(CUSTOM_KEY, JSON.stringify({ title, text })); } catch {}
}

function parseRoute() {
  const raw = location.hash || '#/';
  if (raw.startsWith('#/share#')) {
    return { name: 'share', payload: raw.slice('#/share#'.length) };
  }
  const clean = raw.replace(/^#\/?/, '').split('?')[0];
  return { name: clean || '', payload: '' };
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

function updateNav() {
  const nav = document.getElementById('nav');
  const { name } = parseRoute();
  nav.classList.toggle('hidden', name === 'play');
  nav.querySelectorAll('a').forEach(a => {
    const r = a.getAttribute('data-r') || '';
    a.classList.toggle('on', r === name || (name === 'result' && r === '') || (name === 'share' && r === 'custom'));
  });
}

function filterOpenPool(cefrList, topic) {
  const cefrSet = new Set(cefrList || []);
  return appState.openWords.filter(w => {
    const okC = cefrSet.size === 0 || cefrSet.has(w.cefr);
    const okT = !topic || topic === 'all' || w.topic === topic;
    return okC && okT;
  });
}

/* ==================== 게임 시작 ==================== */

function startOpenSession({
  vocabWords,
  title,
  subtitle = '',
  mode = 'mission',
  size = 4,
  clue = 'both',
  seed = null,
  scopeKey = 'open',
  cefr = appState.prefs.cefr,
  topic = appState.prefs.topic,
  priorityWords = [],
  restoredState = null,
  shotPreset = null,
  isCustom = false,
}) {
  const pool = priorityWords.length ? priorityWords : vocabWords?.length ? vocabWords : appState.openWords;
  const actualSeed = seed || (
    mode === 'daily'
      ? dailySeed(scopeKey, size)
      : `op-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
  );

  const trie = isCustom
    ? buildTrie([...appState.dictWords, ...pool.map(v => v.w)], true)
    : appState.baseTrie;

  const board = generateBoard({
    size,
    seed: actualSeed,
    vocabWords: pool,
    dictWords: appState.dictWords,
    combinedTrie: trie,
    priorityWords,
  });

  const sub = subtitle || (mode === 'daily' ? `${todayKstDate()} 오늘의 판` : `${size}×${size} 판`);

  appState.currentGame = {
    board,
    config: {
      title,
      subtitle: sub,
      mode,
      size,
      clue,
      seed: actualSeed,
      scopeKey, cefr, topic,
      vocabWords: pool,
      priorityWords,
      isCustom,
    },
    initialState: restoredState,
    shotPreset,
  };

  if (!shotPreset) {
    saveActive({
      title,
      subtitle: sub,
      mode,
      size,
      clue,
      seed: actualSeed,
      scopeKey,
      isCustom,
      customWords: isCustom ? pool : null,
      cefr, topic,
      priorityWords,
      state: restoredState || null,
    });
  }

  go('play');
}

function saveLocalResult() {
  const current = appState.currentResult;
  if (current.saveState?.status === 'saved') return;
  try {
    pushLog(current.entry);
    current.saveState = { status: 'saved', message: '이 기기에 기록을 저장했어요.' };
  } catch {
    current.saveState = { status: 'error', message: '이 기기의 저장 공간과 브라우저 설정을 확인해 주세요.' };
  }
  current.handle?.updateSaveState(current.saveState);
}

function handleFinish(result) {
  saveActive(null);
  const cfg = appState.currentGame?.config || {};
  appState.currentGame = null;
  const entry = {
    id: `op-${Date.now()}`,
    at: new Date().toISOString(),
    title: cfg.title || '공개 단어장',
    ...sessionCredit(result, result.practice),
    size: result.board.size,
    ok: result.items.filter(x => x.ok).length,
    total: result.items.length,
    totalFound: result.foundList.length,
    sec: result.sec,
    missed: result.items.filter(x => !x.ok).map(x => x.w),
    customMissed: cfg.isCustom ? result.items.filter(x => !x.ok).map(x => result.board.vocabMap.get(x.w)) : [],
  };

  appState.currentResult = {
    result,
    config: cfg,
    entry,
  };
  saveLocalResult();
  go('result');
}

/* ==================== 1. 첫 화면 (#/) ==================== */

function renderHome() {
  unmountCurrent();
  const main = document.getElementById('main');

  const cefrLevels = ['A1', 'A2', 'B1', 'B2'];
  const topicCounts = new Map();
  for (const w of appState.openWords) {
    if (appState.prefs.cefr.length === 0 || appState.prefs.cefr.includes(w.cefr)) {
      topicCounts.set(w.topic, (topicCounts.get(w.topic) || 0) + 1);
    }
  }
  const topics = Array.from(topicCounts.entries()).sort((a, b) => b[1] - a[1]);
  if (appState.prefs.topic !== 'all' && !topicCounts.has(appState.prefs.topic)) {
    appState.prefs.topic = 'all';
    savePrefs();
  }
  const pool = filterOpenPool(appState.prefs.cefr, appState.prefs.topic);
  const savedActive = loadActive();
  const modes = ['mission', 'timed', 'relaxed', 'daily', 'team'];

  const TOPIC_LIMIT = 14;
  const showAllTopics = appState.topicsExpanded;
  const visibleTopics = topics.filter(([key], i) =>
    showAllTopics || i < TOPIC_LIMIT || key === appState.prefs.topic);
  const hiddenTopicCount = topics.length - visibleTopics.length;

  main.innerHTML = `
  <div class="home-view">
    ${savedActive ? `
      <section class="card resume-banner">
        <div>
          <strong>하던 판이 남아 있어요!</strong>
          <p class="small muted">${esc(savedActive.title)} · ${esc(MODE_INFO[savedActive.mode]?.name || '')} (${savedActive.size}×${savedActive.size})</p>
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
      <p>로그인 없이 바로 놀고, <b>내 단어 넣기</b>에서 우리 반 단어장으로 링크를 만들어 나눌 수 있어요.</p>
      <label class="k">1. 수준 고르기 (CEFR)</label>
      <div class="chips">
        ${cefrLevels.map(lv => `
          <button type="button" class="chip ${appState.prefs.cefr.includes(lv) ? 'on' : ''}" data-cefr="${lv}">${lv}</button>
        `).join('')}
      </div>
    </section>

    <div class="home-grid">
      <section class="card">
        <div class="side-head">
          <h3>2. 주제 고르기</h3>
          <span class="pill">선택 단어 ${pool.length}개</span>
        </div>
        <div class="chips">
          <button type="button" class="chip ${appState.prefs.topic === 'all' ? 'on' : ''}" data-topic="all">전체 주제</button>
          ${visibleTopics.map(([key, cnt]) => `
            <button type="button" class="chip ${appState.prefs.topic === key ? 'on' : ''}" data-topic="${esc(key)}">
              ${esc(TOPIC_KO[key] || key)} <small>${cnt}</small>
            </button>`).join('')}
          ${(hiddenTopicCount || showAllTopics && topics.length > TOPIC_LIMIT) ? `
            <button type="button" class="chip topic-more-btn" id="btnToggleTopics">
              ${showAllTopics ? '주제 접기' : `+ 주제 ${hiddenTopicCount}개 더 보기`}
            </button>` : ''}
        </div>

        <div class="opt-row">
          <div>
            <label class="k" style="margin-top:4px">3. 힌트 종류</label>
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
            const tag = m === 'mission' ? '<span class="pill gold">추천</span>' : m === 'daily' ? `<span class="pill">${todayKstDate().slice(5)}</span>` : '';
            const wideCls = m === 'team' ? 'is-wide' : '';
            return `
            <button type="button" class="mode-card ${wideCls} ${appState.prefs.mode === m ? 'on' : ''}" data-pref-mode="${m}">
              <div class="mc-top">
                <strong>${ICONS[info.icon] || ''} ${esc(info.name)}</strong>
                ${tag}
              </div>
              <p>${esc(info.short)}</p>
            </button>`;
          }).join('')}
        </div>

        <div class="start-bar">
          <button type="button" class="btn" id="btnPrintHome">${ICONS.print} 학습지 인쇄</button>
          <button type="button" class="btn navy big" id="btnStartPlay">${ICONS.dice} 주사위 굴리고 시작!</button>
        </div>
      </section>
    </div>
  </div>
  <div id="openPrintHost"></div>`;

  main.querySelector('#btnResume')?.addEventListener('click', () => {
    const words = savedActive.isCustom && Array.isArray(savedActive.customWords)
      ? savedActive.customWords
      : filterOpenPool(savedActive.cefr || appState.prefs.cefr, savedActive.topic || 'all');
    startOpenSession({
      vocabWords: words,
      title: savedActive.title,
      subtitle: savedActive.subtitle,
      mode: savedActive.mode,
      size: savedActive.size,
      clue: savedActive.clue,
      seed: savedActive.seed,
      cefr: savedActive.cefr, topic: savedActive.topic, scopeKey: savedActive.scopeKey || 'open',
      priorityWords: savedActive.priorityWords,
      restoredState: savedActive.state,
      isCustom: Boolean(savedActive.isCustom),
    });
  });

  main.querySelector('#btnDiscard')?.addEventListener('click', () => {
    saveActive(null);
    appState.currentGame = null;
    renderHome();
  });

  main.querySelectorAll('[data-cefr]').forEach(btn => {
    btn.addEventListener('click', () => {
      const lv = btn.getAttribute('data-cefr');
      const set = new Set(appState.prefs.cefr);
      if (set.has(lv) && set.size > 1) set.delete(lv);
      else set.add(lv);
      appState.prefs.cefr = cefrLevels.filter(x => set.has(x));
      savePrefs();
      renderHome();
    });
  });

  main.querySelectorAll('[data-topic]').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.prefs.topic = btn.getAttribute('data-topic') || 'all';
      savePrefs();
      renderHome();
    });
  });

  main.querySelector('#btnToggleTopics')?.addEventListener('click', () => {
    appState.topicsExpanded = !appState.topicsExpanded;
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

  function currentScopeTitle() {
    const lvLabel = appState.prefs.cefr.join('·');
    const tpLabel = appState.prefs.topic === 'all' ? '전체 주제' : (TOPIC_KO[appState.prefs.topic] || appState.prefs.topic);
    return `${lvLabel} · ${tpLabel}`;
  }

  main.querySelector('#btnStartPlay')?.addEventListener('click', () => {
    const chosenPool = pool.length > 0 ? pool : appState.openWords;
    startOpenSession({
      vocabWords: chosenPool,
      title: currentScopeTitle(),
      mode: appState.prefs.mode,
      size: appState.prefs.size,
      clue: appState.prefs.clue,
      scopeKey: `${appState.prefs.cefr.join('-')}:${appState.prefs.topic}`,
    });
  });

  main.querySelector('#btnPrintHome')?.addEventListener('click', () => {
    const chosenPool = pool.length > 0 ? pool : appState.openWords;
    const seed = appState.prefs.mode === 'daily'
      ? dailySeed(`${appState.prefs.cefr.join('-')}:${appState.prefs.topic}`, appState.prefs.size)
      : `pr-${Date.now().toString(36)}`;
    const board = generateBoard({
      size: appState.prefs.size,
      seed,
      vocabWords: chosenPool,
      dictWords: appState.dictWords,
      combinedTrie: appState.baseTrie,
    });
    main.querySelector('#openPrintHost').innerHTML = buildPrintSheetHtml({
      title: currentScopeTitle(),
      subtitle: `${appState.prefs.size}×${appState.prefs.size}`,
      board,
      clueType: appState.prefs.clue,
      mode: appState.prefs.mode,
    });
    answers.mark(board);
    window.print();
  });
}

/* ==================== 2. 내 단어 넣기 (#/custom) ==================== */

function renderCustom(prefill = null) {
  unmountCurrent();
  const main = document.getElementById('main');
  const draft = prefill || loadCustomDraft();
  let customMode = prefill?.mode || 'mission';
  let customSize = prefill?.size || 4;
  let customClue = prefill?.clue || 'both';
  let customSeed = prefill?.seed || `c-${Date.now().toString(36).slice(-5)}`;

  main.innerHTML = `
  <div class="custom-view">
    <section class="card">
      <h2>내 단어 넣기 · 링크 나누기</h2>
      <p class="muted small">한 줄에 <code>단어, 뜻, 영영풀이(없어도 됨)</code> 형식으로 붙여 넣으세요. 엑셀에서 복사한 탭 구분도 바로 인식해요. 입력한 단어는 서버로 보내지 않아요.</p>

      <label class="k" for="cTitle">세트 제목</label>
      <input type="text" id="cTitle" maxlength="40" value="${esc(draft.title || '')}" placeholder="예: 3단원 핵심 단어">

      <label class="k" for="cInput">단어 목록 (최대 ${MAX_CUSTOM_WORDS}개 · 영어 소문자 3~12글자)</label>
      <textarea id="cInput" rows="8" placeholder="apple, 사과, A round red or green crunchy fruit">${esc(draft.text || '')}</textarea>

      <div class="opt-row">
        <div>
          <label class="k" style="margin-top:4px">놀이 방식</label>
          <div class="seg seg-4">
            <button type="button" class="${customMode === 'mission' ? 'on' : ''}" data-cmode="mission">풀이 임무</button>
            <button type="button" class="${customMode === 'timed' ? 'on' : ''}" data-cmode="timed">3분 도전</button>
            <button type="button" class="${customMode === 'relaxed' ? 'on' : ''}" data-cmode="relaxed">느긋하게</button>
            <button type="button" class="${customMode === 'team' ? 'on' : ''}" data-cmode="team">함께하기</button>
          </div>
        </div>
        <div>
          <label class="k" style="margin-top:4px">힌트 종류</label>
          <div class="seg">
            <button type="button" class="${customClue === 'en' ? 'on' : ''}" data-cclue="en">영영풀이</button>
            <button type="button" class="${customClue === 'ko' ? 'on' : ''}" data-cclue="ko">한국어 뜻</button>
            <button type="button" class="${customClue === 'both' ? 'on' : ''}" data-cclue="both">둘 다</button>
          </div>
        </div>
        <div>
          <label class="k" style="margin-top:4px">판 크기</label>
          <div class="seg">
            <button type="button" class="${customSize === 4 ? 'on' : ''}" data-csize="4">4×4</button>
            <button type="button" class="${customSize === 5 ? 'on' : ''}" data-csize="5">5×5</button>
          </div>
        </div>
      </div>

      <div class="row-btns">
        <button type="button" class="btn navy" id="btnCustomPlay">${ICONS.dice} 바로 놀기</button>
        <button type="button" class="btn" id="btnCopyShare">${ICONS.link} 링크 복사</button>
        <button type="button" class="btn" id="btnCustomPrint">${ICONS.print} 인쇄하기</button>
        <button type="button" class="btn sm" id="btnLoadSample">예시 채우기</button>
      </div>
    </section>

    <section class="card" id="previewCard"></section>
  </div>
  <div id="customPrintHost"></div>`;

  const titleEl = main.querySelector('#cTitle');
  const inputEl = main.querySelector('#cInput');
  const previewCard = main.querySelector('#previewCard');

  function updatePreview() {
    const title = titleEl.value.trim() || '내 단어장';
    saveCustomDraft(title, inputEl.value);
    const { valid, errors } = parseCustomWords(inputEl.value);

    const playBtn = main.querySelector('#btnCustomPlay');
    const copyBtn = main.querySelector('#btnCopyShare');
    const printBtn = main.querySelector('#btnCustomPrint');
    const disabled = valid.length === 0;
    playBtn.disabled = disabled;
    copyBtn.disabled = disabled;
    printBtn.disabled = disabled;

    previewCard.innerHTML = `
      <div class="side-head">
        <h3>미리 보기 <span class="pill ok">사용 가능 ${valid.length}개</span> ${errors.length > 0 ? `<span class="pill bad">확인 필요 ${errors.length}줄</span>` : ''}</h3>
        <span class="small muted">링크를 받은 친구도 같은 글자판으로 놀 수 있어요.</span>
      </div>
      ${errors.length > 0 ? `
        <div class="preview-err">
          <strong>고쳐야 할 줄이 있어요:</strong>
          <ul>${errors.slice(0, 12).map(e => `<li>${e.lineNo}번째 줄 (<code>${esc(e.raw)}</code>): ${esc(e.reason)}</li>`).join('')}</ul>
        </div>
      ` : ''}
      ${valid.length > 0 ? `
        <div class="tbl-wrap" style="margin-top:10px;max-height:280px;overflow-y:auto">
          <table class="tt">
            <thead><tr><th>#</th><th>단어</th><th>뜻</th><th>영영풀이</th></tr></thead>
            <tbody>
              ${valid.map((v, i) => `
                <tr>
                  <td>${i + 1}</td>
                  <td><b>${esc(v.w)}</b></td>
                  <td>${esc(v.ko)}</td>
                  <td>${esc(v.en || '—')}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      ` : `<p class="muted small" style="margin-top:8px">단어를 1개 이상 입력하면 미리 보기가 나타나요.</p>`}
    `;
    return { title, valid };
  }

  inputEl.addEventListener('input', updatePreview);
  titleEl.addEventListener('input', updatePreview);

  main.querySelectorAll('[data-cmode]').forEach(btn => {
    btn.addEventListener('click', () => {
      customMode = btn.getAttribute('data-cmode');
      main.querySelectorAll('[data-cmode]').forEach(b => b.classList.toggle('on', b === btn));
    });
  });
  main.querySelectorAll('[data-cclue]').forEach(btn => {
    btn.addEventListener('click', () => {
      customClue = btn.getAttribute('data-cclue') || 'both';
      main.querySelectorAll('[data-cclue]').forEach(b => b.classList.toggle('on', b === btn));
    });
  });
  main.querySelectorAll('[data-csize]').forEach(btn => {
    btn.addEventListener('click', () => {
      customSize = Number(btn.getAttribute('data-csize'));
      main.querySelectorAll('[data-csize]').forEach(b => b.classList.toggle('on', b === btn));
    });
  });

  main.querySelector('#btnLoadSample')?.addEventListener('click', () => {
    titleEl.value = '영어 단어 예시';
    inputEl.value = SAMPLE_CUSTOM;
    updatePreview();
  });

  main.querySelector('#btnCustomPlay')?.addEventListener('click', () => {
    const { title, valid } = updatePreview();
    if (valid.length === 0) return;
    startOpenSession({
      seed: customSeed,
      vocabWords: valid,
      title,
      subtitle: `내 단어 ${valid.length}개`,
      mode: customMode,
      size: customSize,
      clue: customClue,
      isCustom: true,
    });
  });

  main.querySelector('#btnCopyShare')?.addEventListener('click', async () => {
    const { title, valid } = updatePreview();
    if (valid.length === 0) return;
    const encoded = await packShare({
      title,
      size: customSize,
      mode: customMode,
      clue: customClue,
      seed: customSeed,
      words: valid,
    });
    if (encoded.length > MAX_SHARE_HASH_LEN) {
      return showToast('링크가 너무 길어요. 단어 수나 풀이 길이를 줄여 주세요.');
    }
    const base = location.href.split('#')[0];
    const shareUrl = `${base}#/share#${encoded}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('공유 링크를 복사했어요! 메신저나 게시판에 붙여 넣으세요.');
    } catch {
      window.prompt('아래 링크를 복사해 나누세요:', shareUrl);
    }
  });

  main.querySelector('#btnCustomPrint')?.addEventListener('click', () => {
    const { title, valid } = updatePreview();
    if (valid.length === 0) return;
    const board = generateBoard({
      size: customSize,
      seed: customSeed,
      vocabWords: valid,
      dictWords: appState.dictWords,
      combinedTrie: buildTrie([...appState.dictWords, ...valid.map(v => v.w)], true),
    });
    main.querySelector('#customPrintHost').innerHTML = buildPrintSheetHtml({
      title,
      subtitle: `내 단어 ${valid.length}개`,
      board,
      clueType: customClue,
      mode: customMode,
    });
    answers.mark(board);
    window.print();
  });

  updatePreview();
}

/* ==================== 3. 공유 링크 열기 (#/share#<encoded>) ==================== */

async function renderShare(payload) {
  unmountCurrent();
  const main = document.getElementById('main');
  const decoded = await unpackShare(payload);
  if (parseRoute().payload !== payload) return;

  if (!decoded.ok) {
    main.innerHTML = `
      <section class="card center">
        <h2>공유 링크를 열 수 없어요</h2>
        <p class="err">${esc(decoded.error)}</p>
        <div class="row-btns c">
          <a class="btn navy" href="#/custom">내 단어 넣기로 가기</a>
          <a class="btn" href="#/">첫 화면으로</a>
        </div>
      </section>`;
    return;
  }

  const d = decoded.data;
  main.innerHTML = `
  <div class="custom-view">
    <section class="card hero">
      <span class="pill gold">공유받은 단어장</span>
      <h2 style="margin-top:6px">${esc(d.title)}</h2>
      <p>${d.words.length}개 단어 · ${d.size}×${d.size} 판 · ${esc(MODE_INFO[d.mode]?.name || '풀이 임무')}</p>
      <div class="row-btns">
        <button type="button" class="btn gold big" id="btnStartShared">${ICONS.dice} 이 단어장으로 바로 시작!</button>
        <button type="button" class="btn" id="btnPrintShared">${ICONS.print} 인쇄하기</button>
        <button type="button" class="btn" id="btnEditShared">내 단어장으로 편집</button>
      </div>
    </section>

    <section class="card">
      <h3>포함된 단어 (${d.words.length}개)</h3>
      <div class="tbl-wrap">
        <table class="tt">
          <thead><tr><th>#</th><th>단어</th><th>뜻</th><th>영영풀이</th></tr></thead>
          <tbody>
            ${d.words.map((v, i) => `
              <tr>
                <td>${i + 1}</td>
                <td><b>${esc(v.w)}</b></td>
                <td>${esc(v.ko)}</td>
                <td>${esc(v.en || '—')}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </section>
  </div>
  <div id="sharePrintHost"></div>`;

  main.querySelector('#btnStartShared')?.addEventListener('click', () => {
    startOpenSession({
      vocabWords: d.words,
      title: d.title,
      subtitle: '공유받은 판',
      mode: d.mode,
      size: d.size,
      clue: d.clue,
      seed: d.seed || 'shared-print',
      isCustom: true,
    });
  });

  main.querySelector('#btnPrintShared')?.addEventListener('click', () => {
    const board = generateBoard({
      size: d.size,
      seed: d.seed || 'shared-print',
      vocabWords: d.words,
      dictWords: appState.dictWords,
      combinedTrie: buildTrie([...appState.dictWords, ...d.words.map(v => v.w)], true),
    });
    main.querySelector('#sharePrintHost').innerHTML = buildPrintSheetHtml({
      title: d.title,
      subtitle: '공유 학습지',
      board,
      clueType: d.clue,
      mode: d.mode,
    });
    answers.mark(board);
    window.print();
  });

  main.querySelector('#btnEditShared')?.addEventListener('click', () => {
    const text = d.words.map(v => [v.w, v.ko, v.en].join('\t')).join('\n');
    history.pushState(null, '', '#/custom');
    updateNav();
    renderCustom({ ...d, text });
  });
}

/* ==================== 4. 놀이 · 결과 · 내 기기 기록 ==================== */

function renderPlay() {
  unmountCurrent();
  if (!appState.currentGame) {
    const saved = loadActive();
    if (saved) {
      const words = saved.isCustom && Array.isArray(saved.customWords)
        ? saved.customWords
        : filterOpenPool(saved.cefr || appState.prefs.cefr, saved.topic || 'all');
      startOpenSession({
        vocabWords: words,
        title: saved.title,
        subtitle: saved.subtitle,
        mode: saved.mode,
        size: saved.size,
        clue: saved.clue,
        seed: saved.seed,
        cefr: saved.cefr, topic: saved.topic, scopeKey: saved.scopeKey || 'open',
        priorityWords: saved.priorityWords,
        restoredState: saved.state,
        isCustom: Boolean(saved.isCustom),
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
    practice: Boolean(config.priorityWords?.length || answers.has(board)),
    onPrint: () => answers.mark(board),
    mode: config.mode,
    clueType: config.clue,
    title: config.title,
    subtitle: config.subtitle,
    initialState,
    shotPreset,
    onPersist(snap) {
      if (shotPreset || appState.currentGame?.board !== board) return;
      appState.currentGame.initialState = snap;
      saveActive({
        title: config.title,
        subtitle: config.subtitle,
        mode: config.mode,
        size: config.size,
        clue: snap.clueType || config.clue,
        seed: config.seed,
        cefr: config.cefr, topic: config.topic, scopeKey: config.scopeKey,
        isCustom: config.isCustom,
        customWords: config.isCustom ? config.vocabWords : null,
        priorityWords: config.priorityWords,
        state: snap,
      });
    },
    onFinish(result) {
      result.practice ||= answers.has(board);
      answers.mark(board);
      handleFinish(result);
    },
    onExit() {
      appState.currentGame = null;
      go('');
    },
  });
}

function renderResult() {
  unmountCurrent();
  if (!appState.currentResult) {
    go('');
    return;
  }
  const main = document.getElementById('main');
  const { result, config, saveState } = appState.currentResult;
  const handle = mountResult(main, result, {
    saveState,
    onRetrySave: saveLocalResult,
    onPlayAgain: () => {
      startOpenSession({
        vocabWords: config.vocabWords,
        priorityWords: config.priorityWords,
        title: config.title,
        mode: config.mode,
        size: config.size,
        clue: result.clueType || config.clue,
        cefr: config.cefr, topic: config.topic, scopeKey: config.scopeKey,
        isCustom: config.isCustom,
      });
    },
    onRetryMissed: (missedVocab) => {
      startOpenSession({
        vocabWords: config.vocabWords,
        title: config.title,
        subtitle: '틀린 단어 다시 하기',
        mode: 'mission',
        size: config.size,
        clue: result.clueType || config.clue,
        cefr: config.cefr, topic: config.topic,
        priorityWords: missedVocab,
        isCustom: config.isCustom,
      });
    },
    onHome: () => go(''),
  });
  appState.currentResult.handle = handle;
  appState.activeCleanup = handle.cleanup;
}

function renderRecords() {
  unmountCurrent();
  const main = document.getElementById('main');
  const logs = loadLogs();
  const missCount = new Map();
  for (const log of logs) {
    for (const w of log.missed || []) {
      missCount.set(w, (missCount.get(w) || 0) + 1);
    }
  }
  const missedTop = Array.from(missCount.entries()).sort((a, b) => b[1] - a[1]);

  main.innerHTML = `
  <div class="records-view">
    <section class="card">
      <div class="side-head">
        <h2>내 기기 기록</h2>
        ${logs.length > 0 ? `<button type="button" class="btn sm" id="btnClearLogs">기록 비우기</button>` : ''}
      </div>
      <p class="small muted">모든 기록은 이 기기(브라우저)에만 저장되며, 어떤 서버로도 보내지 않아요.</p>
      ${missedTop.length > 0 ? `
        <div style="margin:12px 0">
          <div class="side-head">
            <h3>자주 놓친 단어 (${missedTop.length}개)</h3>
            <button type="button" class="btn navy sm" id="btnRetryLocalMissed">오답 다시 하기</button>
          </div>
          <div class="word-chips">${missedTop.slice(0, 24).map(([w, cnt]) => `
            <button type="button" class="w-chip" data-speak="${esc(w)}">${ICONS.speaker} <b>${esc(w)}</b> <small class="err">×${cnt}</small></button>
          `).join('')}</div>
        </div>
      ` : ''}
      ${logs.length === 0
        ? `<p class="muted" style="margin-top:12px">아직 기록이 없어요. 첫 판을 시작해 보세요!</p>`
        : `<div class="tbl-wrap" style="margin-top:10px">
            <table class="tt">
              <thead><tr><th>날짜</th><th>범위</th><th>방식</th><th>판</th><th>점수</th><th>단어장</th><th>전체</th><th>시간</th></tr></thead>
              <tbody>
                ${logs.slice(0, 50).map(l => `
                  <tr>
                    <td>${esc(kstDate(l.at))}</td>
                    <td>${esc(l.title)}</td>
                    <td>${esc(l.mode === 'retry' ? '연습' : MODE_INFO[l.mode]?.name || l.mode)}</td>
                    <td>${l.size}×${l.size}</td>
                    <td><b>${l.score}점</b></td>
                    <td>${l.ok}/${l.total}</td>
                    <td>${l.totalFound}개</td>
                    <td>${formatSec(l.sec)}</td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>`}
    </section>
  </div>`;

  main.querySelector('#btnClearLogs')?.addEventListener('click', () => {
    try { localStorage.removeItem(LOG_KEY); answers.clear(); } catch { return showToast('기록을 지우지 못했어요.'); }
    showToast('이 기기의 기록을 비웠어요.');
    renderRecords();
  });

  main.querySelector('#btnRetryLocalMissed')?.addEventListener('click', () => {
    const byW = new Map(appState.openWords.map(v => [v.w, v]));
    for (const log of logs.slice().reverse()) {
      for (const item of log.customMissed || []) if (item?.w) byW.set(item.w, item);
    }
    const prio = missedTop.map(([w]) => byW.get(w)).filter(Boolean).slice(0, 12);
    if (!prio.length) return showToast('저장된 뜻이 없어요. 내 단어 넣기에서 다시 입력해 주세요.');
    startOpenSession({
      vocabWords: appState.openWords,
      title: '내 오답 집중 복습',
      mode: 'mission',
      size: appState.prefs.size,
      clue: appState.prefs.clue,
      isCustom: true,
      priorityWords: prio,
    });
  });
}

/* ==================== 라우터 & 부팅 ==================== */

function renderRoute() {
  updateNav();
  const { name, payload } = parseRoute();
  if (name === 'play') return renderPlay();
  if (name === 'result') return renderResult();
  if (name === 'custom') return renderCustom();
  if (name === 'share') return renderShare(payload);
  if (name === 'records') return renderRecords();
  return renderHome();
}

async function maybeShot() {
  if (appState.shotHandled || !isLocalhost()) return false;
  const shot = new URLSearchParams(location.search).get('shot');
  if (!shot) return false;
  appState.shotHandled = true;
  if (shot === 'play') {
    const pool = filterOpenPool(['A1', 'A2'], 'all');
    const board = generateBoard({ size: 4, seed: 'open-shot-play', vocabWords: pool, dictWords: appState.dictWords, combinedTrie: appState.baseTrie });
    const foundWords = board.vocabWords.slice(0, 2).map(v => v.w);
    const activeW = board.vocabWords[2]?.w;
    appState.currentGame = {
      board,
      config: { title: 'A1·A2 · 전체 주제', subtitle: '4×4 판', mode: 'mission', size: 4, clue: 'both', seed: board.seed, vocabWords: pool, isCustom: false },
      initialState: null,
      shotPreset: { foundWords, selectedPath: activeW ? board.allWords.get(activeW) : [], timeLeft: 120, elapsedSec: 40 },
    };
    updateNav();
    renderPlay();
    return true;
  }
  return false;
}

async function boot() {
  bindGlobalTts();
  try {
    const [openWords, dictWords] = await Promise.all([
      fetch('data/open-words.json').then(r => r.json()),
      fetch('data/dict.json').then(r => r.json()),
    ]);
    appState.openWords = openWords;
    appState.dictWords = dictWords;
    appState.baseTrie = buildTrie([...dictWords, ...openWords.map(v => v.w)], true);
    window.addEventListener('hashchange', renderRoute);
    if (await maybeShot()) return;
    renderRoute();
  } catch (err) {
    const main = document.getElementById('main');
    main.innerHTML = `<div class="card center err">자료 파일을 불러오지 못했어요: ${esc(err?.message || err)}</div>`;
  }
}

boot();
