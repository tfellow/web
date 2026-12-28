/**
 * MY Mind Reader (Standalone Open Version)
 * Self-contained: zero login, zero external server, localStorage-only history,
 * open-words.json browsing (topic & CEFR), and custom word builder with #custom= share links.
 */
import {
  CATEGORY_GROUPS, filterSafeWordSet, formatDefinition, parseCustomWords,
  encodeCustomWords, decodeCustomWords,
  todayKstString,
} from '@core/engine.js';
import { renderCharacterSvg, iconSvg } from '@core/character.js';
import { isMuted, setMuted, stopSpeak } from '@core/audio.js';
import {
  esc, isLocalhost, mountMindReader, mountReverse, mountClassroom,
  prepareAndPrintWorksheet,
} from '@core/game.js';

/** 저장된 시각을 한국 시각으로 (YYYY-MM-DDTHH:MM…) */
const kstAt = at => { const t = Date.parse(at); return Number.isFinite(t) ? new Date(t + 32400000).toISOString() : ''; };

const SESSIONS_KEY = 'mindreader_open_sessions';
const SUGGESTIONS_KEY = 'mindreader_open_suggestions';
const CLUE_KEY = 'mindreader_open_clue';

const $main = document.getElementById('main');
const $nav = document.getElementById('nav');
const $toast = document.getElementById('toast');
const $soundBtn = document.getElementById('sound-btn');

const appState = {
  knowledge: null,
  openWords: [],
  topics: [],
  cefrs: [],
  selectedCat: 'all',
  selectedClue: (() => { try { return localStorage.getItem(CLUE_KEY) || 'en'; } catch { return 'en'; } })(),
  selectedTopic: 'all',
  selectedCefr: 'all',
  customTitle: '내 영어 단어 세트',
  customRaw: '',
  sharedSet: null,      // decoded from #custom=...
  activeCustomSet: null, // { title, words }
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

/* ---------- Local Storage Helpers ---------- */
function readSessions() {
  try { return JSON.parse(localStorage.getItem(SESSIONS_KEY)) || []; } catch { return []; }
}
async function saveLocalSession(payload) {
  const all = readSessions().filter(x => x.id !== payload.id);
  all.unshift({ ...payload, at: new Date().toISOString() });
  try { localStorage.setItem(SESSIONS_KEY, JSON.stringify(all.slice(0, 300))); } catch { throw new Error('기기의 저장 공간과 브라우저 저장 권한을 확인해 주세요.'); }
}
function readMissedWords() {
  const m = {};
  for (const s of readSessions().slice().reverse()) {
    for (const it of s.items || []) {
      const r = m[it.id] || (m[it.id] = { id: it.id, w: it.w, seen: 0, ok: 0, miss: 0, last: '' });
      if (s.extra?.customWord) Object.assign(r, s.extra.customWord);
      r.seen += 1;
      if (it.ok) r.ok += 1; else r.miss += 1;
      r.last = it.ok ? 'ok' : 'miss';
    }
  }
  return Object.values(m);
}
function readSuggestions() {
  try { return JSON.parse(localStorage.getItem(SUGGESTIONS_KEY)) || []; } catch { return []; }
}
async function saveLocalSuggestion(item) {
  const all = readSuggestions();
  all.unshift({
    id: (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : `sug-${Date.now()}`,
    at: new Date().toISOString(),
    ...item,
  });
  try { localStorage.setItem(SUGGESTIONS_KEY, JSON.stringify(all.slice(0, 100))); } catch { throw new Error('기기의 저장 공간과 브라우저 저장 권한을 확인해 주세요.'); }
}
function deleteLocalSuggestion(id) {
  const next = readSuggestions().filter(x => x.id !== id);
  localStorage.setItem(SUGGESTIONS_KEY, JSON.stringify(next));
}

function navigate(hash) {
  if (hash.startsWith('#/reverse?custom=1') && appState.activeCustomSet) {
    try { sessionStorage.setItem('mindreader_open_set', JSON.stringify({ hash, set: appState.activeCustomSet })); } catch {}
  }
  if (location.hash === hash) renderRoute();
  else location.hash = hash;
}

function highlightNav(path) {
  $nav.querySelectorAll('a[data-r]').forEach(a => {
    const r = a.dataset.r;
    const active = r === '/' ? (path === '/' || path === '/play' || path === '/reverse') : path.startsWith(r);
    a.classList.toggle('on', active);
  });
}

function parseHash() {
  const raw = location.hash || '#/';
  if (raw.startsWith('#custom=')) {
    return { path: '/shared', encoded: raw.slice('#custom='.length), params: new URLSearchParams() };
  }
  const clean = raw.startsWith('#') ? raw.slice(1) : raw;
  const [pathPart, queryPart] = clean.split('?');
  return { path: pathPart || '/', encoded: null, params: new URLSearchParams(queryPart || '') };
}

function getFilteredOpenWords() {
  return filterSafeWordSet(appState.openWords.filter(w => {
    if (appState.selectedTopic !== 'all' && w.topic !== appState.selectedTopic) return false;
    if (appState.selectedCefr !== 'all' && w.cefr !== appState.selectedCefr) return false;
    return true;
  }));
}

function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function fallbackCopy(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

/* ---------- Home ---------- */
function renderHome() {
  const cats = CATEGORY_GROUPS;
  const missed = readMissedWords().filter(x => x.last === 'miss');
  const openPool = getFilteredOpenWords();

  $main.innerHTML = `
    <div class="pop-in">
      <section class="hero-stage">
        <div class="hero-char">${renderCharacterSvg('confident', { size: 144 })}</div>
        <div>
          <span class="pill gold">${iconSvg('spark', 14)} 로그인 없이 바로 즐기는 영어 스무고개 · ${appState.knowledge.words.length}단어</span>
          <h1>생각한 영어 단어를 루미가 맞혀 볼게요!</h1>
          <p>마음속으로 하나를 떠올리고 영어 질문에 답해 보세요. 반대로 루미의 비밀 단어를 맞히거나, 내 단어를 넣어 공유 링크와 학습지를 만들 수도 있어요.</p>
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
          <div class="mode-badge">${iconSvg('board', 14)} 맞춤 단어 · 교실</div>
          <h3>내 단어 넣기 &amp; 공유</h3>
          <p>원하는 영어 단어 목록을 붙여 넣어 바로 게임을 하거나, 공유 링크와 A4 학습지를 만들어요.</p>
          <div class="row-btns">
            <button type="button" class="btn navy" id="m-custom">내 단어 넣기</button>
            <button type="button" class="btn" id="m-classroom">교실 모드</button>
          </div>
        </article>
      </div>

      ${missed.length ? `
        <div class="card" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
          <div>
            <h3 style="margin:0 0 4px;">틀린 단어 다시 도전 (${missed.length}개)</h3>
            <p class="muted small" style="margin:0;">이 기기에 저장된 오답 단어만 모아서 다시 풀어 볼 수 있어요.</p>
          </div>
          <button type="button" class="btn gold" id="home-retry-missed">틀린 단어만 다시 하기</button>
        </div>` : ''}

      ${appState.openWords.length ? `
        <div class="card">
          <div class="row-btns between">
            <div>
              <h3>주제 · 난이도별 공개 단어장 (${openPool.length}개)</h3>
              <p class="muted small" style="margin:0;">주제와 CEFR 단계를 골라 "내가 맞힐래" 게임이나 A4 학습지를 만들 수 있어요.</p>
            </div>
            <span class="pill">전체 ${appState.openWords.length}단어</span>
          </div>

          <div class="grid2" style="margin-top:10px;">
            <div>
              <label class="k" for="open-topic">주제 (Topic)</label>
              <select id="open-topic">
                <option value="all" ${appState.selectedTopic === 'all' ? 'selected' : ''}>모든 주제</option>
                ${appState.topics.map(t => `<option value="${esc(t)}" ${appState.selectedTopic === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="k" for="open-cefr">CEFR 단계</label>
              <select id="open-cefr">
                <option value="all" ${appState.selectedCefr === 'all' ? 'selected' : ''}>전체 단계</option>
                ${appState.cefrs.map(lv => `<option value="${esc(lv)}" ${appState.selectedCefr === lv ? 'selected' : ''}>${esc(lv)}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="row-btns" style="margin-top:14px;">
            <button type="button" class="btn navy" id="open-play-words" ${openPool.length ? '' : 'disabled'}>선택 단어로 맞히기</button>
            <button type="button" class="btn" id="open-print-words" ${openPool.length ? '' : 'disabled'}>${iconSvg('print', 16)} A4 학습지 인쇄</button>
          </div>
        </div>` : ''}
    </div>
  `;

  $main.querySelectorAll('[data-cat]').forEach(btn => {
    btn.addEventListener('click', () => { appState.selectedCat = btn.dataset.cat; renderHome(); });
  });
  $main.querySelectorAll('[data-clue]').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.selectedClue = btn.dataset.clue;
      try { localStorage.setItem(CLUE_KEY, appState.selectedClue); } catch {}
      renderHome();
    });
  });

  $main.querySelector('#hero-start-mr')?.addEventListener('click', () => navigate(`#/play?cat=${encodeURIComponent(appState.selectedCat)}`));
  $main.querySelector('#m-mindreader')?.addEventListener('click', () => navigate(`#/play?cat=${encodeURIComponent(appState.selectedCat)}`));
  $main.querySelector('#hero-start-daily')?.addEventListener('click', () => { appState.activeCustomSet = null; navigate('#/reverse?daily=1&cat=all&diff=easy'); });
  $main.querySelector('#m-rev-easy')?.addEventListener('click', () => { appState.activeCustomSet = null; navigate(`#/reverse?cat=${encodeURIComponent(appState.selectedCat)}&diff=easy`); });
  $main.querySelector('#m-rev-hard')?.addEventListener('click', () => { appState.activeCustomSet = null; navigate(`#/reverse?cat=${encodeURIComponent(appState.selectedCat)}&diff=hard`); });
  $main.querySelector('#m-custom')?.addEventListener('click', () => navigate('#/custom'));
  $main.querySelector('#m-classroom')?.addEventListener('click', () => navigate(`#/classroom?cat=${encodeURIComponent(appState.selectedCat)}`));

  $main.querySelector('#home-retry-missed')?.addEventListener('click', () => launchMissedWords(missed));

  $main.querySelector('#open-topic')?.addEventListener('change', e => { appState.selectedTopic = e.target.value; renderHome(); });
  $main.querySelector('#open-cefr')?.addEventListener('change', e => { appState.selectedCefr = e.target.value; renderHome(); });
  $main.querySelector('#open-play-words')?.addEventListener('click', () => {
    if (!openPool.length) return;
    const label = `${appState.selectedTopic === 'all' ? '전체 주제' : appState.selectedTopic} · ${appState.selectedCefr === 'all' ? '전체 단계' : appState.selectedCefr}`;
    appState.activeCustomSet = { title: label, words: openPool };
    navigate(`#/reverse?custom=1&diff=easy&r=${Date.now()}`);
  });
  $main.querySelector('#open-print-words')?.addEventListener('click', () => {
    if (!openPool.length) return;
    const label = `MY Mind Reader (${appState.selectedTopic === 'all' ? '전체 주제' : appState.selectedTopic} / ${appState.selectedCefr === 'all' ? '전체' : appState.selectedCefr})`;
    prepareAndPrintWorksheet({ title: label, words: openPool.slice(0, 12), knowledge: appState.knowledge });
  });
}

function launchMissedWords(missedList) {
  const catalog = new Map([...appState.knowledge.words, ...appState.openWords].map(w => [w.id, w]));
  const words = missedList.map(m => catalog.get(m.id) || m);
  appState.activeCustomSet = { title: '틀린 단어 복습', words };
  navigate(`#/reverse?custom=1&diff=easy&r=${Date.now()}`);
}

/* ---------- Custom Word Builder (#/custom) ---------- */
const SAMPLE_CUSTOM_TEXT = `penguin, 펭귄, A black and white bird that swims but cannot fly.
umbrella, 우산, A folding object that keeps you dry in the rain.
bakery, 빵집, A shop that bakes and sells bread and cakes.
astronaut, 우주비행사, A person who travels and works in space.
violin, 바이올린, A small wooden string instrument played with a bow.
pineapple, 파인애플, A sweet yellow tropical fruit with a spiky crown.`;

function renderCustomBuilder() {
  $main.innerHTML = `
    <div class="pop-in">
      <div class="card">
        <div class="row-btns between">
          <div>
            <h2>내 단어 넣기 · 공유 링크 만들기</h2>
            <p class="muted" style="margin:0;">한 줄에 하나씩 <code>단어, 뜻, 영영풀이(선택)</code> 형식으로 입력하거나 엑셀에서 바로 복사해 붙여 넣으세요. (최대 60단어)</p>
          </div>
          <button type="button" class="btn sm gold" id="cust-sample">예시 단어 채우기</button>
        </div>

        <label class="k" for="cust-title">단어 세트 제목</label>
        <input type="text" id="cust-title" maxlength="60" value="${esc(appState.customTitle)}" placeholder="예: 이번 주 영어 단어">

        <label class="k" for="cust-input">단어 목록 (쉼표 또는 탭으로 구분)</label>
        <textarea id="cust-input" rows="4" placeholder="apple, 사과, A round red or green fruit.&#10;dolphin, 돌고래, A smart ocean mammal that leaps out of water.">${esc(appState.customRaw)}</textarea>

        <div class="row-btns" style="margin-top:12px;">
          <button type="button" class="btn navy" id="cust-play-easy">바로 놀기 (쉬움)</button>
          <button type="button" class="btn gold" id="cust-play-hard">바로 놀기 (어려움)</button>
          <button type="button" class="btn" id="cust-copy-link">${iconSvg('share', 16)} 공유 링크 복사</button>
          <button type="button" class="btn" id="cust-print">${iconSvg('print', 16)} A4 학습지 인쇄</button>
          <button type="button" class="btn soft" id="cust-clear">비우기</button>
        </div>

        <div id="cust-link-err"></div>
      </div>

      <div id="cust-errors"></div>
      <div id="cust-preview"></div>
    </div>
  `;

  let latestParsed = parseCustomWords(appState.customRaw);

  function refreshCustomPreview() {
    latestParsed = parseCustomWords(appState.customRaw);
    const hasWords = latestParsed.words.length > 0;
    const encodedRes = hasWords ? encodeCustomWords(latestParsed.words, appState.customTitle) : null;

    ['#cust-play-easy', '#cust-play-hard', '#cust-copy-link', '#cust-print'].forEach(sel => {
      const btn = $main.querySelector(sel);
      if (btn) btn.disabled = !hasWords;
    });

    const linkErrEl = $main.querySelector('#cust-link-err');
    if (linkErrEl) {
      linkErrEl.innerHTML = encodedRes?.error
        ? `<p class="small err" style="margin:10px 0 0;">공유 링크 안내: ${esc(encodedRes.error)}</p>`
        : '';
    }

    const errEl = $main.querySelector('#cust-errors');
    if (errEl) {
      errEl.innerHTML = latestParsed.errors.length ? `
        <div class="card" style="border-color:var(--warn);background:var(--warn-soft);">
          <h3 style="color:var(--warn);">확인이 필요한 줄 (${latestParsed.errors.length}건)</h3>
          <ul class="small" style="margin:6px 0 0;padding-left:20px;line-height:1.7;">
            ${latestParsed.errors.map(e => `<li><strong>${e.line}번째 줄:</strong> ${esc(e.reason)}</li>`).join('')}
          </ul>
        </div>` : '';
    }

    const prevEl = $main.querySelector('#cust-preview');
    if (prevEl) {
      prevEl.innerHTML = `
        <div class="card">
          <div class="row-btns between">
            <h3>미리보기 (${latestParsed.words.length}개 단어 준비됨)</h3>
            <span class="pill ${hasWords ? 'ok' : ''}">${latestParsed.words.length} / 60</span>
          </div>
          ${hasWords ? `
            <div class="tbl-wrap" style="margin-top:8px;">
              <table>
                <thead><tr><th>#</th><th>영어 단어</th><th>한국어 뜻</th><th>영영풀이</th></tr></thead>
                <tbody>
                  ${latestParsed.words.map((w, i) => `
                    <tr>
                      <td>${i + 1}</td>
                      <td><strong>${esc(w.w)}</strong></td>
                      <td>${esc(w.ko || '-')}</td>
                      <td class="small muted">${esc(w.en ? formatDefinition(w.en) : '-')}</td>
                    </tr>`).join('')}
                </tbody>
              </table>
            </div>` : '<p class="muted small" style="margin:6px 0 0;">위 칸에 단어를 넣으면 여기에 실시간으로 정리돼요. "예시 단어 채우기"를 눌러 바로 시험해 보세요.</p>'}
        </div>`;
    }
  }

  refreshCustomPreview();

  const titleEl = $main.querySelector('#cust-title');
  const inputEl = $main.querySelector('#cust-input');

  $main.querySelector('#cust-sample')?.addEventListener('click', () => {
    appState.customRaw = SAMPLE_CUSTOM_TEXT;
    appState.customTitle = '예시 영어 단어 세트';
    if (titleEl) titleEl.value = appState.customTitle;
    if (inputEl) inputEl.value = appState.customRaw;
    refreshCustomPreview();
  });
  $main.querySelector('#cust-clear')?.addEventListener('click', () => {
    appState.customRaw = '';
    if (inputEl) inputEl.value = '';
    refreshCustomPreview();
  });
  titleEl?.addEventListener('input', e => {
    appState.customTitle = e.target.value;
    refreshCustomPreview();
  });
  // Update preview in-place so Korean IME composition in textarea never breaks!
  inputEl?.addEventListener('input', e => {
    appState.customRaw = e.target.value;
    refreshCustomPreview();
  });

  $main.querySelector('#cust-play-easy')?.addEventListener('click', () => {
    if (!latestParsed.words.length) return;
    appState.activeCustomSet = { title: appState.customTitle.trim() || '내 단어 세트', words: latestParsed.words };
    navigate(`#/reverse?custom=1&diff=easy&r=${Date.now()}`);
  });
  $main.querySelector('#cust-play-hard')?.addEventListener('click', () => {
    if (!latestParsed.words.length) return;
    appState.activeCustomSet = { title: appState.customTitle.trim() || '내 단어 세트', words: latestParsed.words };
    navigate(`#/reverse?custom=1&diff=hard&r=${Date.now()}`);
  });
  $main.querySelector('#cust-copy-link')?.addEventListener('click', async () => {
    const res = encodeCustomWords(latestParsed.words, appState.customTitle.trim() || '내 단어 세트');
    if (res.error) {
      showToast(res.error);
      return;
    }
    const base = location.href.split('#')[0];
    const url = `${base}#custom=${res.encoded}`;
    const ok = await copyText(url);
    showToast(ok ? '공유 링크를 복사했어요! 친구나 학생에게 보내 보세요.' : '링크 복사에 실패했어요. 주소창에서 직접 복사해 주세요.');
  });
  $main.querySelector('#cust-print')?.addEventListener('click', () => {
    prepareAndPrintWorksheet({
      title: appState.customTitle.trim() || '내 영어 단어 학습지',
      words: latestParsed.words,
      knowledge: appState.knowledge,
    });
  });
}

/* ---------- Shared Link Landing (#custom=...) ---------- */
function renderSharedLanding(encoded) {
  const res = decodeCustomWords(encoded);
  if (res.error) {
    $main.innerHTML = `
      <div class="card pop-in">
        <h2>공유 링크를 열 수 없어요</h2>
        <p class="muted">${esc(res.error)}</p>
        <div class="row-btns">
          <button type="button" class="btn navy" id="sh-home">처음으로</button>
          <button type="button" class="btn" id="sh-custom">내 단어 직접 넣기</button>
        </div>
      </div>`;
    $main.querySelector('#sh-home')?.addEventListener('click', () => navigate('#/'));
    $main.querySelector('#sh-custom')?.addEventListener('click', () => navigate('#/custom'));
    return;
  }

  appState.sharedSet = res;
  $main.innerHTML = `
    <div class="pop-in">
      <section class="hero-stage">
        <div class="hero-char">${renderCharacterSvg('confident', { size: 156 })}</div>
        <div>
          <span class="pill gold">${iconSvg('share', 14)} 공유받은 단어 세트 · ${res.words.length}단어</span>
          <h1 style="margin-top:8px;">${esc(res.title)}</h1>
          <p>공유 링크로 받은 단어 세트가 준비되었어요. 바로 "내가 맞힐래" 게임을 시작하거나 A4 학습지를 인쇄할 수 있어요.</p>
          <div class="row-btns" style="margin-top:14px;">
            <button type="button" class="btn gold big" id="sh-play-easy">바로 시작 (쉬움)</button>
            <button type="button" class="btn big" id="sh-play-hard">직접 쓰기 (어려움)</button>
            <button type="button" class="btn" id="sh-print">${iconSvg('print', 16)} 학습지 인쇄</button>
            <button type="button" class="btn" id="sh-edit">단어 편집하기</button>
          </div>
        </div>
      </section>

      <div class="card">
        <h3>포함된 단어 (${res.words.length}개)</h3>
        <div class="tbl-wrap">
          <table>
            <thead><tr><th>#</th><th>영어 단어</th><th>한국어 뜻</th><th>영영풀이</th></tr></thead>
            <tbody>
              ${res.words.map((w, i) => `
                <tr>
                  <td>${i + 1}</td>
                  <td><strong>${esc(w.w)}</strong></td>
                  <td>${esc(w.ko || '-')}</td>
                  <td class="small muted">${esc(w.en ? formatDefinition(w.en) : '-')}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  $main.querySelector('#sh-play-easy')?.addEventListener('click', () => {
    appState.activeCustomSet = { title: res.title, words: res.words };
    navigate(`#/reverse?custom=1&diff=easy&r=${Date.now()}`);
  });
  $main.querySelector('#sh-play-hard')?.addEventListener('click', () => {
    appState.activeCustomSet = { title: res.title, words: res.words };
    navigate(`#/reverse?custom=1&diff=hard&r=${Date.now()}`);
  });
  $main.querySelector('#sh-print')?.addEventListener('click', () => {
    prepareAndPrintWorksheet({ title: res.title, words: res.words, knowledge: appState.knowledge });
  });
  $main.querySelector('#sh-edit')?.addEventListener('click', () => {
    appState.customTitle = res.title;
    appState.customRaw = res.words.map(w => [w.w, w.ko, w.en].filter(Boolean).join(', ')).join('\n');
    navigate('#/custom');
  });
}

/* ---------- Records (#/records — LocalStorage Only) ---------- */
function renderRecords() {
  const sessions = readSessions();
  const words = readMissedWords();
  const missed = words.filter(x => x.last === 'miss');
  const suggestions = readSuggestions();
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
          <div class="kpi-lbl">이 기기 누적 점수</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-val">${words.length}</div>
          <div class="kpi-lbl">만난 영어 단어</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-val">${missed.length}</div>
          <div class="kpi-lbl">다시 볼 단어</div>
        </div>
      </div>

      <div class="grid2" style="margin-top:14px;">
        <div class="card">
          <div class="row-btns between" style="margin-bottom:8px;">
            <h3 style="margin:0;">내 단어 기록 (${words.length})</h3>
            ${missed.length ? `<button type="button" class="btn gold sm" id="orec-retry-missed">틀린 단어만 다시 하기 (${missed.length})</button>` : ''}
          </div>
          ${words.length ? `
            <div class="tbl-wrap">
              <table>
                <thead><tr><th>단어</th><th>만난 횟수</th><th>성공</th><th>최근 결과</th></tr></thead>
                <tbody>
                  ${words.slice(0, 30).map(w => `
                    <tr>
                      <td><strong>${esc(w.w)}</strong></td>
                      <td>${w.seen}회</td>
                      <td>${w.ok}회</td>
                      <td><span class="pill ${w.last === 'ok' ? 'ok' : 'bad'}">${w.last === 'ok' ? '성공' : '다시 도전'}</span></td>
                    </tr>`).join('')}
                </tbody>
              </table>
            </div>` : '<p class="muted small">아직 기록된 단어가 없어요. 첫 게임을 시작해 보세요!</p>'}
        </div>

        <div class="card">
          <h3>내가 적어 둔 새 낱말 메모 (${suggestions.length})</h3>
          <p class="muted small">게임 중 루미가 못 맞혀서 적어 둔 새 단어들이 이 기기에 보관돼요.</p>
          ${suggestions.length ? `
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${suggestions.map(s => `
                <div class="row-btns between" style="padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--paper);">
                  <div>
                    <strong>${esc(s.text || '')}</strong>
                    <div class="small muted">${esc(kstAt(s.at).slice(0, 10))}${s.data?.category || s.data?.cat ? ` · 분야: ${esc(s.data.category || s.data.cat)}` : ''}</div>
                    ${s.data?.note ? `<div class="small" style="margin-top:2px;">메모: ${esc(s.data.note)}</div>` : ''}
                  </div>
                  <button type="button" class="btn sm red" data-del-osug="${esc(s.id)}">지우기</button>
                </div>`).join('')}
            </div>` : '<p class="muted small">아직 적어 둔 새 낱말이 없어요.</p>'}
        </div>
      </div>

      <div class="card">
        <div class="row-btns between">
          <h3 style="margin:0;">최근 플레이 기록</h3>
          ${sessions.length ? '<button type="button" class="btn sm red" id="orec-clear">이 기기 기록 비우기</button>' : ''}
        </div>
        ${sessions.length ? `
          <div class="tbl-wrap" style="margin-top:8px;">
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
          </div>` : '<p class="muted small" style="margin-top:8px;">아직 저장된 판이 없어요.</p>'}
      </div>
    </div>
  `;

  $main.querySelector('#orec-retry-missed')?.addEventListener('click', () => launchMissedWords(missed));
  $main.querySelectorAll('[data-del-osug]').forEach(btn => {
    btn.addEventListener('click', () => {
      try { deleteLocalSuggestion(btn.dataset.delOsug); } catch { return showToast('메모를 지우지 못했어요.'); }
      showToast('메모를 지웠어요.');
      renderRecords();
    });
  });
  $main.querySelector('#orec-clear')?.addEventListener('click', () => {
    try { localStorage.removeItem(SESSIONS_KEY); } catch { return showToast('기록을 지우지 못했어요.'); }
    showToast('이 기기의 기록을 비웠어요.');
    renderRecords();
  });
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
  };
  return map[mode] || mode || '게임';
}

/* ---------- Router ---------- */
function renderRoute() {
  if (appState.cleanup) { appState.cleanup(); appState.cleanup = null; }
  stopSpeak();

  const { path, encoded, params } = parseHash();
  highlightNav(path === '/shared' ? '/custom' : path);

  const urlParams = new URLSearchParams(location.search);
  const shot = isLocalhost() ? urlParams.get('shot') : null;

  if (path === '/shared' && encoded !== null) {
    renderSharedLanding(encoded);
    return;
  }

  if (path === '/play') {
    const cat = params.get('cat') || appState.selectedCat || 'all';
    appState.cleanup = mountMindReader($main, {
      appKey: 'mindreader_open',
      knowledge: appState.knowledge,
      categoryGroup: cat,
      clue: appState.selectedClue,
      shot,
      onSaveSession: saveLocalSession,
      onSuggest: saveLocalSuggestion,
      localSuggestions: true,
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
        const saved = JSON.parse(sessionStorage.getItem('mindreader_open_set'));
        if (saved?.hash === location.hash) appState.activeCustomSet = saved.set;
      } catch {}
      customSet = appState.activeCustomSet;
      if (!customSet?.words?.length) {
        showToast('단어 세트를 다시 선택해 주세요.');
        navigate('#/');
        return;
      }
    }

    appState.cleanup = mountReverse($main, {
      appKey: 'mindreader_open',
      knowledge: appState.knowledge,
      categoryGroup: cat,
      difficulty: diff,
      clue: appState.selectedClue,
      daily,
      dailyDone: daily && readSessions().some(s => s.mode === 'daily-reverse' && todayKstString(new Date(s.at)) === todayKstString()),
      customWords: customSet ? customSet.words : null,
      onSaveSession: saveLocalSession,
      onNavigate: navigate,
      showToast,
    });
    return;
  }

  if (path === '/custom') {
    renderCustomBuilder();
    return;
  }

  if (path === '/classroom') {
    const cat = params.get('cat') || appState.selectedCat || 'all';
    appState.cleanup = mountClassroom($main, {
      appKey: 'mindreader_open',
      knowledge: appState.knowledge,
      categoryGroup: cat,
      clue: appState.selectedClue,
      onSaveSession: saveLocalSession,
      onSuggest: saveLocalSuggestion,
      localSuggestions: true,
      onNavigate: navigate,
      showToast,
    });
    return;
  }

  if (path === '/records') {
    renderRecords();
    return;
  }

  renderHome();
}

async function boot() {
  $main.innerHTML = `<div class="card"><div class="loading-box"><span class="spinner"></span> MY Mind Reader를 준비하는 중이에요…</div></div>`;
  try {
    const [kbRes, openRes] = await Promise.all([
      fetch('core/knowledge.json'),
      fetch('data/open-words.json').catch(() => null),
    ]);
    appState.knowledge = await kbRes.json();
    if (openRes && openRes.ok) {
      appState.openWords = await openRes.json();
      appState.topics = [...new Set(appState.openWords.map(w => w.topic).filter(Boolean))].sort();
      const order = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
      appState.cefrs = [...new Set(appState.openWords.map(w => w.cefr).filter(Boolean))]
        .sort((a, b) => (order.indexOf(a) === -1 ? 99 : order.indexOf(a)) - (order.indexOf(b) === -1 ? 99 : order.indexOf(b)));
    }
    renderRoute();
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
