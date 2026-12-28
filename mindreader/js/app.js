/**
 * MY Mind Reader — Login Version App Controller
 * Connects shared core UI to api.js (auth, textbook wordbooks, assignments, records, leaderboard, teacher).
 */
import {
  getUser, signIn, signOut, loadBooks, loadWords,
  saveSession, mySessions, myWords, leaderboard,
  getSettings, suggest,
} from './api.js';
import {
  CATEGORY_GROUPS, filterSafeWordSet, todayKstString,
} from '../core/engine.js';
import { renderCharacterSvg, iconSvg } from '../core/character.js';
import { isMuted, setMuted, stopSpeak } from '../core/audio.js';
import {
  esc, isLocalhost, mountMindReader, mountReverse, mountClassroom,
  prepareAndPrintWorksheet,
} from '../core/game.js';
import { mountTeacher } from './teacher.js';

/** 저장된 시각을 한국 시각으로 (YYYY-MM-DDTHH:MM…) */
const kstAt = at => { const t = Date.parse(at); return Number.isFinite(t) ? new Date(t + 32400000).toISOString() : ''; };

const $main = document.getElementById('main');
const $who = document.getElementById('who');
const $nav = document.getElementById('nav');
const $navTeacher = document.getElementById('nav-teacher');
const $toast = document.getElementById('toast');
const $soundBtn = document.getElementById('sound-btn');

const appState = {
  me: null,
  knowledge: null,
  books: [],
  settings: { offBooks: [], assign: null },
  wordCache: new Map(),
  wordLookup: new Map(),
  selectedCat: 'all',
  selectedClue: (() => { try { return localStorage.getItem('mindreader_clue') || 'en'; } catch { return 'en'; } })(),
  selectedBookId: '',
  selectedLessons: [],
  customPlaySet: null, // { title, bookId, lessons, words }
  cleanup: null,
};

let toastTimer = null;
function showToast(msg) {
  if (!$toast) return;
  $toast.textContent = msg;
  $toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $toast.classList.add('hidden'), 2600);
}

function updateSoundButton() {
  if (!$soundBtn) return;
  const muted = isMuted();
  $soundBtn.innerHTML = iconSvg(muted ? 'soundOff' : 'soundOn', 19);
  $soundBtn.title = muted ? '효과음 켜기' : '효과음 끄기';
  $soundBtn.setAttribute('aria-pressed', String(!muted));
}
$soundBtn?.addEventListener('click', () => {
  setMuted(!isMuted());
  updateSoundButton();
  showToast(isMuted() ? '효과음을 껐어요.' : '효과음을 켰어요.');
});
updateSoundButton();

function navigate(hash) {
  if (hash.startsWith('#/reverse?custom=1') && appState.customPlaySet) {
    try { sessionStorage.setItem('mindreader_login_set', JSON.stringify({ hash, set: appState.customPlaySet })); } catch {}
  }
  if (location.hash === hash) renderRoute();
  else location.hash = hash;
}

function parseHash() {
  const raw = (location.hash || '#/').slice(1);
  const [pathPart, queryPart] = raw.split('?');
  const path = pathPart || '/';
  const params = new URLSearchParams(queryPart || '');
  return { path, params };
}

function updateHeader() {
  const me = appState.me;
  if (!me) {
    $nav.classList.add('hidden');
    $who.innerHTML = '';
    return;
  }
  $nav.classList.remove('hidden');
  $navTeacher.classList.toggle('hidden', !me.isAdmin);
  // Privacy rule: Student header shows ONLY nickname (never real name or student number).
  const displayLabel = me.isAdmin ? `${me.nick || '선생님'} (교사)` : (me.nick || '학생');
  $who.innerHTML = `
    <span class="pill">${esc(displayLabel)}</span>
    <button type="button" class="btn sm soft" id="btn-signout">로그아웃</button>
  `;
  $who.querySelector('#btn-signout')?.addEventListener('click', async () => {
    await signOut();
    appState.customPlaySet = null;
    try { sessionStorage.removeItem('mindreader_login_set'); } catch {}
    appState.me = null;
    updateHeader();
    renderLoginGate();
  });
}

function highlightNav(path) {
  $nav.querySelectorAll('a[data-r]').forEach(a => {
    const r = a.dataset.r;
    const active = r === '/' ? (path === '/' || path === '/play' || path === '/reverse') : path.startsWith(r);
    a.classList.toggle('on', active);
  });
}

async function getBookWords(bookId) {
  if (appState.wordCache.has(bookId)) return appState.wordCache.get(bookId);
  const list = await loadWords(bookId);
  appState.wordCache.set(bookId, list);
  for (const w of list) {
    const key = String(w.w || '').toLowerCase();
    if (!appState.wordLookup.has(key)) {
      appState.wordLookup.set(key, { ex: w.ex, exKo: w.exKo, bookId, lesson: w.lesson });
    }
  }
  return list;
}

function renderLoginGate() {
  if (appState.cleanup) { appState.cleanup(); appState.cleanup = null; }
  $main.innerHTML = `
    <section class="login-gate pop-in">
      <div style="margin-bottom:10px;">${renderCharacterSvg('confident', { size: 156 })}</div>
      <h1>MY Mind Reader</h1>
      <p class="muted">마음을 읽는 영어 스무고개! 학교 계정으로 로그인하고 루미와 영어 단어를 맞혀 보세요.</p>
      <div class="row-btns c" style="margin-top:18px;">
        <button type="button" class="btn navy big" id="btn-signin">로그인하고 시작하기</button>
        <a href="guide.html" target="_blank" rel="noopener" class="btn big">사용법 보기</a>
      </div>
    </section>
  `;
  $main.querySelector('#btn-signin')?.addEventListener('click', async () => {
    const btn = $main.querySelector('#btn-signin');
    if (btn) { btn.disabled = true; btn.textContent = '로그인 중…'; }
    try {
      appState.me = await signIn();
      await loadCoreData();
      updateHeader();
      renderRoute();
    } catch (err) {
      if (btn) { btn.disabled = false; btn.textContent = '로그인하고 시작하기'; }
      showToast(err?.message || '로그인하지 못했어요. 잠시 뒤 다시 시도해 주세요.');
    }
  });
}

async function loadCoreData() {
  if (!appState.knowledge) {
    const res = await fetch('core/knowledge.json');
    appState.knowledge = await res.json();
  }
  const [books, settings] = await Promise.all([loadBooks(), getSettings()]);
  appState.books = books || [];
  appState.settings = settings || { offBooks: [], assign: null };
  const enabled = enabledBooks();
  if (!appState.selectedBookId && enabled.length) {
    appState.selectedBookId = enabled[0].id;
    appState.selectedLessons = enabled[0].lessons?.[0] ? [enabled[0].lessons[0].n] : [];
  }
  // Preload first enabled book quietly so result cards can show textbook example sentences
  if (enabled.length) {
    getBookWords(enabled[0].id).catch(() => {});
  }
}

function enabledBooks() {
  const off = new Set(appState.settings?.offBooks || []);
  return appState.books.filter(b => !off.has(b.id));
}

async function renderHome() {
  const route = location.hash;
  const cats = CATEGORY_GROUPS;
  const books = enabledBooks();
  const assignment = appState.settings?.assign;
  const assign = books.some(b => b.id === assignment?.bookId) ? assignment : null;
  const curBook = books.find(b => b.id === appState.selectedBookId) || books[0];
  if (curBook && appState.selectedBookId !== curBook.id) {
    appState.selectedBookId = curBook.id;
    appState.selectedLessons = curBook.lessons?.[0] ? [curBook.lessons[0].n] : [];
  }

  let missedList = [];
  try {
    const mw = await myWords();
    missedList = Object.entries(mw)
      .filter(([, v]) => v.last === 'miss')
      .map(([id, v]) => ({ id, w: v.w }));
  } catch {}

  if (route !== location.hash || !appState.me) return;
  const assignBook = assign ? appState.books.find(b => b.id === assign.bookId) : null;

  $main.innerHTML = `
    <div class="pop-in">
      ${assign ? `
        <div class="assign-banner">
          <div>
            <span class="pill gold">선생님이 낸 과제</span>
            <strong style="margin-left:6px;">${esc(assign.title || '단어 스무고개 과제')}</strong>
            <div class="small muted" style="margin-top:4px;">
              ${esc(assignBook?.title || assign.bookId)} · ${(assign.lessons || []).join(', ')}단원${assign.until ? ` · 마감 ${esc(assign.until)}` : ''}
            </div>
          </div>
          <button type="button" class="btn navy" id="home-run-assign">과제 바로 시작</button>
        </div>` : ''}

      <section class="hero-stage">
        <div class="hero-char">${renderCharacterSvg('confident', { size: 144 })}</div>
        <div>
          <span class="pill gold">${iconSvg('spark', 14)} 마음을 읽는 영어 스무고개 · ${appState.knowledge.words.length}단어</span>
          <h1>생각한 영어 단어를 루미가 맞혀 볼게요!</h1>
          <p>머릿속으로 동물·음식·물건·장소·직업·이야기 인물을 하나 떠올리고 영어 질문에 답해 보세요. 반대로 내가 루미의 비밀 단어를 맞힐 수도 있어요.</p>
          <div class="row-btns" style="margin-top:10px;">
            <button type="button" class="btn gold big" id="hero-start-mr">내 마음을 읽어 봐</button>
            <button type="button" class="btn big" id="hero-start-daily">${iconSvg('spark', 16)} 오늘의 비밀 단어</button>
          </div>
        </div>
      </section>

      <div class="card">
        <div class="grid2">
          <div>
            <label class="k" style="margin-top:0;">1. 분야 고르기</label>
            <div class="chip-row">
              ${cats.map(c => `<button type="button" class="chip ${appState.selectedCat === c.id ? 'on' : ''}" data-cat="${c.id}">${esc(c.ko)}</button>`).join('')}
            </div>
          </div>
          <div>
            <label class="k" style="margin-top:0;">2. 질문 · 힌트 표시</label>
            <div class="chip-row">
              <button type="button" class="chip ${appState.selectedClue === 'en' ? 'on' : ''}" data-clue="en">영영풀이 · 영어 먼저</button>
              <button type="button" class="chip ${appState.selectedClue === 'ko' ? 'on' : ''}" data-clue="ko">한국어 뜻</button>
              <button type="button" class="chip ${appState.selectedClue === 'both' ? 'on' : ''}" data-clue="both">영영풀이 + 한국어 뜻</button>
            </div>
          </div>
        </div>
      </div>

      <div class="mode-grid">
        <article class="mode-card">
          <div class="mode-badge">${iconSvg('spark', 14)} 기본 모드</div>
          <h3>내 마음을 읽어 봐</h3>
          <p>루미가 영어로 최대 25번 질문하고 단어를 맞혀요. 영어 질문을 읽고 5가지 버튼으로 답해요.</p>
          <button type="button" class="btn navy" id="m-mindreader">시작하기</button>
        </article>

        <article class="mode-card">
          <div class="mode-badge">${iconSvg('search', 14)} 반대로 놀기</div>
          <h3>내가 맞힐래</h3>
          <p>루미가 숨긴 비밀 단어를 영어 질문 카드로 좁혀 가며 맞혀요. 쉬움(고르기)·어려움(직접 쓰기)을 골라요.</p>
          <div class="row-btns">
            <button type="button" class="btn navy" id="m-rev-easy">쉬움 (고르기)</button>
            <button type="button" class="btn gold" id="m-rev-hard">어려움 (쓰기)</button>
          </div>
        </article>

        <article class="mode-card">
          <div class="mode-badge">${iconSvg('board', 14)} 교실 함께하기</div>
          <h3>교실 전자칠판 모드</h3>
          <p>전자칠판에서 반 전체가 큰 글씨로 영어 질문을 함께 읽고 손을 들어 대답해요.</p>
          <button type="button" class="btn" id="m-classroom">교실 모드 열기</button>
        </article>
      </div>

      ${missedList.length ? `
        <div class="card" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
          <div>
            <h3 style="margin:0 0 4px;">틀린 단어 다시 도전 (${missedList.length}개)</h3>
            <p class="muted small" style="margin:0;">최근에 틀렸거나 포기한 단어만 모아서 다시 풀어 볼 수 있어요.</p>
          </div>
          <button type="button" class="btn gold" id="home-retry-missed">틀린 단어만 다시 하기</button>
        </div>` : ''}

      ${books.length ? `
        <div class="card">
          <div class="row-btns between">
            <div>
              <h3>우리 학교 단어장으로 맞히기</h3>
              <p class="muted small" style="margin:0;">교과서·단어장의 단원을 골라 "내가 맞힐래" 게임이나 A4 학습지를 바로 만들어요.</p>
            </div>
            <span class="pill">${books.length}권 열림</span>
          </div>
          <label class="k" for="home-book">단어장 선택</label>
          <select id="home-book">
            ${books.map(b => `<option value="${esc(b.id)}" ${b.id === curBook?.id ? 'selected' : ''}>${esc(b.title)} (${b.count}개)</option>`).join('')}
          </select>
          <label class="k">단원 선택</label>
          <div class="chip-row">
            ${(curBook?.lessons || []).map(ls => `
              <button type="button" class="chip ${appState.selectedLessons.includes(ls.n) ? 'on' : ''}" data-hlesson="${ls.n}">
                ${ls.n}단원 (${ls.count})
              </button>`).join('')}
          </div>
          <div class="row-btns" style="margin-top:14px;">
            <button type="button" class="btn navy" id="home-play-book">선택 단어장으로 맞히기</button>
            <button type="button" class="btn" id="home-print-book">${iconSvg('print', 16)} A4 학습지 인쇄</button>
          </div>
        </div>` : ''}
    </div>
  `;

  $main.querySelectorAll('[data-cat]').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.selectedCat = btn.dataset.cat;
      renderHome();
    });
  });
  $main.querySelectorAll('[data-clue]').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.selectedClue = btn.dataset.clue;
      try { localStorage.setItem('mindreader_clue', appState.selectedClue); } catch {}
      renderHome();
    });
  });

  $main.querySelector('#hero-start-mr')?.addEventListener('click', () => navigate(`#/play?cat=${encodeURIComponent(appState.selectedCat)}`));
  $main.querySelector('#m-mindreader')?.addEventListener('click', () => navigate(`#/play?cat=${encodeURIComponent(appState.selectedCat)}`));
  $main.querySelector('#hero-start-daily')?.addEventListener('click', () => navigate(`#/reverse?daily=1&cat=all&diff=easy`));
  $main.querySelector('#m-rev-easy')?.addEventListener('click', () => { appState.customPlaySet = null; navigate(`#/reverse?cat=${encodeURIComponent(appState.selectedCat)}&diff=easy`); });
  $main.querySelector('#m-rev-hard')?.addEventListener('click', () => { appState.customPlaySet = null; navigate(`#/reverse?cat=${encodeURIComponent(appState.selectedCat)}&diff=hard`); });
  $main.querySelector('#m-classroom')?.addEventListener('click', () => navigate(`#/classroom?cat=${encodeURIComponent(appState.selectedCat)}`));

  $main.querySelector('#home-run-assign')?.addEventListener('click', async () => {
    if (!assign) return;
    await launchBookWords(assign.bookId, assign.lessons || [], assign.title || '선생님 과제');
  });

  $main.querySelector('#home-retry-missed')?.addEventListener('click', () => {
    launchMissedWords(missedList);
  });

  $main.querySelector('#home-book')?.addEventListener('change', e => {
    appState.selectedBookId = e.target.value;
    const bk = books.find(b => b.id === appState.selectedBookId);
    appState.selectedLessons = bk?.lessons?.[0] ? [bk.lessons[0].n] : [];
    renderHome();
  });
  $main.querySelectorAll('[data-hlesson]').forEach(btn => {
    btn.addEventListener('click', () => {
      const n = Number(btn.dataset.hlesson);
      if (appState.selectedLessons.includes(n)) {
        appState.selectedLessons = appState.selectedLessons.filter(x => x !== n);
      } else {
        appState.selectedLessons = [...appState.selectedLessons, n].sort((a, b) => a - b);
      }
      renderHome();
    });
  });
  $main.querySelector('#home-play-book')?.addEventListener('click', async () => {
    if (!curBook || !appState.selectedLessons.length) {
      showToast('단원을 하나 이상 골라 주세요.');
      return;
    }
    await launchBookWords(curBook.id, appState.selectedLessons, curBook.title);
  });
  $main.querySelector('#home-print-book')?.addEventListener('click', async () => {
    if (!curBook || !appState.selectedLessons.length) {
      showToast('인쇄할 단원을 하나 이상 골라 주세요.');
      return;
    }
    let raw;
    try { raw = await getBookWords(curBook.id); } catch {
      showToast('인쇄할 단어를 불러오지 못했어요. 다시 시도해 주세요.');
      return;
    }
    const filtered = filterSafeWordSet(raw.filter(w => appState.selectedLessons.includes(w.lesson)));
    prepareAndPrintWorksheet({
      title: `${curBook.title} (${appState.selectedLessons.join(', ')}단원)`,
      words: filtered,
      knowledge: appState.knowledge,
    });
  });
}

async function launchBookWords(bookId, lessons, title) {
  try {
    const raw = await getBookWords(bookId);
    const picked = filterSafeWordSet(lessons.length ? raw.filter(w => lessons.includes(w.lesson)) : raw);
    if (!picked.length) {
      showToast('선택한 단원에 사용할 수 있는 단어가 없어요.');
      return;
    }
    appState.customPlaySet = { title, bookId, lessons: lessons.slice(), words: picked };
    navigate(`#/reverse?custom=1&diff=easy&r=${Date.now()}`);
  } catch (err) {
    showToast(err?.message || '단어장을 불러오지 못했어요.');
  }
}

async function launchMissedWords(missedList) {
  const route = location.hash;
  try {
    const books = await Promise.all(enabledBooks().map(b => getBookWords(b.id)));
    if (route !== location.hash || !appState.me) return;
    const catalog = new Map([...appState.knowledge.words, ...books.flat()].map(w => [w.id, w]));
    const words = missedList.map(m => catalog.get(m.id)).filter(Boolean);
    if (!words.length) return showToast('현재 열려 있는 단어장에 복습할 단어가 없어요.');
    appState.customPlaySet = { title: '틀린 단어 복습', bookId: 'review', lessons: [], words };
    navigate('#/reverse?custom=1&diff=easy&r=' + Date.now());
  } catch {
    showToast('복습할 단어를 불러오지 못했어요. 다시 시도해 주세요.');
  }
}

async function renderRecords() {
  $main.innerHTML = `<div class="card"><div class="loading-box"><span class="spinner"></span> 내 기록과 주간 순위를 불러오는 중이에요…</div></div>`;
  try {
    const [sessions, wordsMap, board] = await Promise.all([
      mySessions(),
      myWords(),
      leaderboard(),
    ]);
    if (parseHash().path !== '/records' || !appState.me) return;
    const wordEntries = Object.entries(wordsMap).map(([id, v]) => ({ id, ...v }));
    const missedEntries = wordEntries.filter(x => x.last === 'miss');
    const totalScore = sessions.reduce((a, s) => a + (s.score || 0), 0);

    $main.innerHTML = `
      <div class="pop-in">
        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-val">${sessions.length}</div>
            <div class="kpi-lbl">완료한 게임 수</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-val">${totalScore}</div>
            <div class="kpi-lbl">내 누적 점수</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-val">${wordEntries.length}</div>
            <div class="kpi-lbl">만난 영어 단어</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-val">${missedEntries.length}</div>
            <div class="kpi-lbl">복습이 필요한 단어</div>
          </div>
        </div>

        <div class="grid2" style="margin-top:14px;">
          <div class="card">
            <h3>이번 주 순위 (별명)</h3>
            <p class="muted small">학생 화면에는 별명만 표시돼요. 매주 꾸준히 풀어 보세요!</p>
            <div class="tbl-wrap">
              <table>
                <thead><tr><th>순위</th><th>별명</th><th>점수</th></tr></thead>
                <tbody>
                  ${board.map(row => {
                    const isMe = row.me && !appState.me?.isAdmin;
                    return `
                    <tr class="${isMe ? 'me-row' : ''}">
                      <td><strong>${row.rank}위</strong></td>
                      <td>${esc(row.nick)}${isMe ? ' <span class="pill gold">나</span>' : ''}</td>
                      <td><strong>${row.score}점</strong></td>
                    </tr>`;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div class="card">
            <div class="row-btns between" style="margin-bottom:8px;">
              <h3 style="margin:0;">내 단어장 기록 (${wordEntries.length})</h3>
              ${missedEntries.length ? `<button type="button" class="btn gold sm" id="rec-retry-missed">틀린 단어만 다시 하기 (${missedEntries.length})</button>` : ''}
            </div>
            ${wordEntries.length ? `
              <div class="tbl-wrap">
                <table>
                  <thead><tr><th>단어</th><th>만난 횟수</th><th>성공</th><th>최근 결과</th></tr></thead>
                  <tbody>
                    ${wordEntries.slice(0, 30).map(w => `
                      <tr>
                        <td><strong>${esc(w.w)}</strong></td>
                        <td>${w.seen}회</td>
                        <td>${w.ok}회</td>
                        <td><span class="pill ${w.last === 'ok' ? 'ok' : 'bad'}">${w.last === 'ok' ? '성공' : '다시 도전'}</span></td>
                      </tr>`).join('')}
                  </tbody>
                </table>
              </div>` : '<p class="muted small">아직 기록된 단어가 없어요. 첫 게임을 해 보세요!</p>'}
          </div>
        </div>

        <div class="card">
          <h3>최근 플레이 기록</h3>
          ${sessions.length ? `
            <div class="tbl-wrap">
              <table>
                <thead><tr><th>날짜</th><th>모드</th><th>단어</th><th>점수</th><th>시간</th></tr></thead>
                <tbody>
                  ${sessions.slice(0, 20).map(s => `
                    <tr>
                      <td class="small muted">${esc(kstAt(s.at).slice(0, 16).replace('T', ' '))}</td>
                      <td><span class="pill">${esc(modeLabel(s.mode))}</span></td>
                      <td><strong>${esc((s.items || []).map(i => i.w).join(', ') || '-')}</strong></td>
                      <td>${s.score || 0}점</td>
                      <td class="small muted">${s.sec || 0}초</td>
                    </tr>`).join('')}
                </tbody>
              </table>
            </div>` : '<p class="muted small">아직 저장된 판이 없어요.</p>'}
        </div>
      </div>
    `;

    $main.querySelector('#rec-retry-missed')?.addEventListener('click', () => {
      launchMissedWords(missedEntries);
    });
  } catch (err) {
    $main.innerHTML = `<div class="card"><p class="muted">기록을 불러오지 못했어요: ${esc(err?.message)}</p></div>`;
  }
}

function modeLabel(mode) {
  const map = {
    mindreader: '내 마음을 읽어 봐',
    reverse: '내가 맞힐래',
    'daily-reverse': '오늘의 비밀 단어',
    retry: '다시 도전 (연습)',
    classroom: '교실 (마음 읽기)',
    'classroom-mr': '교실 (마음 읽기)',
    'classroom-reverse': '교실 (내가 맞힐래)',
    play: '단어 놀이',
  };
  return map[mode] || mode || '게임';
}

async function renderRoute() {
  if (!appState.me) {
    renderLoginGate();
    return;
  }
  if (appState.cleanup) {
    appState.cleanup();
    appState.cleanup = null;
  }
  stopSpeak();

  const { path, params } = parseHash();
  highlightNav(path);

  const urlParams = new URLSearchParams(location.search);
  const shot = isLocalhost() ? urlParams.get('shot') : null;

  if (path === '/play') {
    const cat = params.get('cat') || appState.selectedCat || 'all';
    appState.cleanup = mountMindReader($main, {
      appKey: 'mindreader_login',
      knowledge: appState.knowledge,
      categoryGroup: cat,
      clue: appState.selectedClue,
      wordLookup: appState.wordLookup,
      shot,
      onSaveSession: payload => saveSession(payload),
      onSuggest: data => suggest(data),
      onNavigate: navigate,
      showToast,
    });
    return;
  }

  if (path === '/reverse') {
    const cat = params.get('cat') || appState.selectedCat || 'all';
    const diff = params.get('diff') === 'hard' ? 'hard' : 'easy';
    const daily = params.get('daily') === '1';
    let customSet = null;
    if (params.get('custom') === '1') {
      try {
        const saved = JSON.parse(sessionStorage.getItem('mindreader_login_set'));
        if (saved?.hash === location.hash) appState.customPlaySet = saved.set;
      } catch {}
      customSet = appState.customPlaySet;
      if (!customSet?.words?.length || appState.settings?.offBooks?.includes(customSet.bookId)) {
        showToast('단어 세트를 다시 선택해 주세요.');
        navigate('#/');
        return;
      }
    }

    let dailyDone = false;
    if (daily) {
      const route = location.hash;
      try { dailyDone = (await mySessions()).some(s => s.mode === 'daily-reverse' && todayKstString(new Date(s.at)) === todayKstString()); } catch {}
      if (route !== location.hash || !appState.me) return;
    }
    appState.cleanup = mountReverse($main, {
      appKey: 'mindreader_login',
      knowledge: appState.knowledge,
      categoryGroup: cat,
      difficulty: diff,
      clue: appState.selectedClue,
      daily,
      dailyDone,
      customWords: customSet ? customSet.words : null,
      wordLookup: appState.wordLookup,
      onSaveSession: payload => saveSession({
        ...payload,
        bookId: customSet ? customSet.bookId : payload.bookId,
        lessons: customSet ? customSet.lessons : payload.lessons,
      }),
      onNavigate: navigate,
      showToast,
    });
    return;
  }

  if (path === '/classroom') {
    const cat = params.get('cat') || appState.selectedCat || 'all';
    appState.cleanup = mountClassroom($main, {
      appKey: 'mindreader_login',
      knowledge: appState.knowledge,
      categoryGroup: cat,
      clue: appState.selectedClue,
      wordLookup: appState.wordLookup,
      onSaveSession: payload => saveSession(payload),
      onSuggest: data => suggest(data),
      onNavigate: navigate,
      showToast,
    });
    return;
  }

  if (path === '/records') {
    await renderRecords();
    return;
  }

  if (path === '/teacher') {
    appState.cleanup = await mountTeacher($main, {
      me: appState.me,
      showToast,
      onSettingsChanged: s => { appState.settings = s; },
    });
    return;
  }

  await renderHome();
}

async function boot() {
  $main.innerHTML = `<div class="card"><div class="loading-box"><span class="spinner"></span> MY Mind Reader를 준비하는 중이에요…</div></div>`;
  try {
    appState.me = await getUser();
    updateHeader();
    if (!appState.me) {
      renderLoginGate();
      return;
    }
    await loadCoreData();
    await renderRoute();
  } catch (err) {
    $main.innerHTML = `
      <div class="card">
        <h2>불러오는 중에 문제가 생겼어요</h2>
        <p class="muted">${esc(err?.message || '잠시 뒤 다시 시도해 주세요.')}</p>
        <button type="button" class="btn navy" id="boot-retry">다시 시도</button>
      </div>`;
    $main.querySelector('#boot-retry')?.addEventListener('click', boot);
  }
}

window.addEventListener('hashchange', renderRoute);
boot();
