// MY History Exam — 앱 진입점 및 해시 라우터

import { initPrefs, getTheme, setTheme, getFontScale, setFontScale } from './prefs.js?v=1';
import { getUser, signIn, signOut, loadContent, restoreUser, deniedReason } from './api.js?v=1';
import { esc, renderLoading, renderError, renderEmpty, initLightbox, toast } from './ui.js?v=1';

import { renderHome } from './views/home.js?v=1';
import { renderInfo } from './views/info.js?v=1';
import { renderLearn } from './views/learn.js?v=1';
import { renderFreq } from './views/freq.js?v=1';
import { renderMemo } from './views/memo.js?v=1';
import { renderExam } from './views/exam.js?v=1';
import { renderWrong } from './views/wrong.js?v=1';
import { renderMe } from './views/me.js?v=1';
import { renderTeacher } from './views/teacher.js?v=1';

let currentCleanup = null;
let renderSeq = 0;
const restored = restoreUser();

function parseHash() {
  const raw = (location.hash || '#/home').replace(/^#/, '');
  const [pathPart, queryPart] = raw.split('?');
  const cleanPath = (pathPart || '/home').replace(/\/+$/, '') || '/home';
  const segments = cleanPath.replace(/^\//, '').split('/');
  const route = segments[0] || 'home';
  const param = segments[1] || '';
  const query = new URLSearchParams(queryPart || '');
  return { route, param, query, full: raw };
}

function updateActiveNav(route) {
  document.querySelectorAll('[data-nav]').forEach(el => {
    const active = el.dataset.nav === route;
    el.classList.toggle('is-active', active);
    if (active) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  });
}

function updateUserUI() {
  const user = getUser();
  const avatar = document.getElementById('user-avatar');
  const label = document.getElementById('user-name-label');
  const teacherTop = document.getElementById('nav-teacher-top');
  const teacherDrawer = document.getElementById('nav-teacher-drawer');

  if (user) {
    avatar.textContent = (user.name || '나').slice(0, 1);
    label.textContent = user.isAdmin ? `${user.name} · 교사` : user.name;
    teacherTop.hidden = !user.isAdmin;
    teacherDrawer.hidden = !user.isAdmin;
  } else {
    avatar.textContent = '→';
    label.textContent = '로그인';
    teacherTop.hidden = true;
    teacherDrawer.hidden = true;
  }
}

function updatePrefButtons() {
  const theme = getTheme();
  const font = getFontScale();
  document.getElementById('theme-toggle-text').textContent = theme === 'dark' ? '어둡게' : '밝게';
  document.getElementById('font-toggle-text').textContent = font === 'large' ? '크게' : '보통';
  document.getElementById('btn-theme-toggle').setAttribute('aria-pressed', String(theme === 'dark'));
  document.getElementById('btn-font-toggle').setAttribute('aria-pressed', String(font === 'large'));
}

async function login() {
  closeAccountModal();
  const user = await signIn();
  if (user) toast(`${user.name} 님, 반가워요!`, 'success');
}

function renderAccountModal() {
  const body = document.getElementById('account-modal-body');
  const user = getUser();
  const no = [user?.grade, user?.classNo, user?.studentNo];
  body.innerHTML = `
    <div class="account-card">
      <div class="account-badge">${user.isAdmin ? '교사' : '학생'}</div>
      <p class="account-name">${esc(user.name)}</p>
      <p class="account-email">${no.every(Boolean) ? `${no[0]}학년 ${no[1]}반 ${no[2]}번 · ` : ''}${esc(user.email)}</p>
      <p class="muted-note">공부한 기록은 계정에 저장돼요. 다른 기기에서 로그인해도 이어서 할 수 있어요.</p>
    </div>
    <div class="account-actions">
      <a class="btn btn-secondary" href="#/me" id="act-me">나의 기록 보기</a>
      <button type="button" class="btn btn-outline-danger" id="act-signout">로그아웃</button>
    </div>`;
  body.querySelector('#act-me').addEventListener('click', closeAccountModal);
  body.querySelector('#act-signout').addEventListener('click', async (e) => {
    e.currentTarget.disabled = true;
    await signOut();
    closeAccountModal();
    toast('로그아웃했어요.');
  });
}

function openAccountModal() {
  if (!getUser()) return login();
  renderAccountModal();
  const modal = document.getElementById('account-modal');
  modal.hidden = false;
  document.getElementById('btn-account').setAttribute('aria-expanded', 'true');
  modal.querySelector('#btn-close-account').focus();
}

function closeAccountModal() {
  const modal = document.getElementById('account-modal');
  modal.hidden = true;
  document.getElementById('btn-account').setAttribute('aria-expanded', 'false');
}

function openMoreDrawer() {
  const drawer = document.getElementById('more-drawer');
  drawer.hidden = false;
  document.getElementById('btn-more-drawer').setAttribute('aria-expanded', 'true');
  drawer.querySelector('#btn-close-more').focus();
}

function closeMoreDrawer() {
  const drawer = document.getElementById('more-drawer');
  drawer.hidden = true;
  document.getElementById('btn-more-drawer').setAttribute('aria-expanded', 'false');
}

const ROUTES = {
  home: { title: '홈', render: renderHome },
  info: { title: '시험 안내', render: renderInfo },
  learn: { title: '핵심 정리', render: renderLearn },
  freq: { title: '자주 나오는 것', render: renderFreq },
  memo: { title: '외우기', render: renderMemo },
  exam: { title: '기출문제', login: true, render: renderExam },
  wrong: { title: '오답 노트', login: true, render: renderWrong },
  me: { title: '나의 기록', login: true, render: renderMe },
  teacher: { title: '교사 화면', login: true, render: renderTeacher },
};

async function navigateCurrent() {
  const seq = ++renderSeq;
  if (typeof currentCleanup === 'function') {
    try { currentCleanup(); } catch { /* ignore */ }
    currentCleanup = null;
  }

  closeMoreDrawer();
  const { route, param, query } = parseHash();
  const target = ROUTES[route] || ROUTES.home;
  const activeRoute = ROUTES[route] ? route : 'home';

  updateActiveNav(activeRoute);
  updateUserUI();
  document.title = `${target.title} · MY History Exam`;

  const main = document.getElementById('main-content');
  main.innerHTML = renderLoading();

  try {
    // 전에 한 로그인을 되살린 뒤에 그려요 (공개 화면은 오래 기다리지 않아요)
    await (target.login ? restored : Promise.race([restored, new Promise((r) => setTimeout(r, 2500))]));
    if (seq !== renderSeq) return;
    if (target.login && !getUser()) {
      main.innerHTML = `<div class="page-head"><div><h1 class="page-title">${target.title}</h1></div></div>${renderEmpty({
        title: '로그인하면 쓸 수 있어요',
        body: deniedReason() || '학교 구글 계정으로 로그인하면 기출문제를 풀고, 점수와 오답 노트를 저장할 수 있어요.',
        actionLabel: '로그인하기',
        actionAttr: 'id="btn-gate-login"',
      })}`;
      main.querySelector('#btn-gate-login').addEventListener('click', login);
      return;
    }
    const content = await loadContent();
    if (seq !== renderSeq) return;
    const cleanup = await target.render(main, { param, query, content, rerender: navigateCurrent });
    if (seq !== renderSeq) {
      if (typeof cleanup === 'function') cleanup();
      return;
    }
    currentCleanup = typeof cleanup === 'function' ? cleanup : null;
    window.scrollTo({ top: 0, behavior: 'instant' });
  } catch (err) {
    if (seq !== renderSeq) return;
    main.innerHTML = renderError({
      title: '화면을 불러오는 중에 문제가 생겼어요',
      body: err?.message || '잠시 후 다시 시도해 주세요.',
    });
    main.querySelector('#btn-retry-view')?.addEventListener('click', () => navigateCurrent());
  }
}

function bindShellControls() {
  document.getElementById('btn-theme-toggle').addEventListener('click', () => {
    setTheme(getTheme() === 'dark' ? 'light' : 'dark');
    updatePrefButtons();
  });

  document.getElementById('btn-font-toggle').addEventListener('click', () => {
    setFontScale(getFontScale() === 'large' ? 'normal' : 'large');
    updatePrefButtons();
  });

  document.getElementById('btn-account').addEventListener('click', openAccountModal);
  document.getElementById('btn-close-account').addEventListener('click', closeAccountModal);
  document.getElementById('account-modal').addEventListener('click', (e) => {
    if (e.target.id === 'account-modal') closeAccountModal();
  });

  document.getElementById('btn-more-drawer').addEventListener('click', openMoreDrawer);
  document.getElementById('btn-close-more').addEventListener('click', closeMoreDrawer);
  document.getElementById('more-drawer').addEventListener('click', (e) => {
    if (e.target.id === 'more-drawer') closeMoreDrawer();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAccountModal();
      closeMoreDrawer();
    }
  });

  window.addEventListener('khx:auth-change', navigateCurrent);
  window.addEventListener('hashchange', navigateCurrent);
}

// 앱 시작
initPrefs();
updatePrefButtons();
updateUserUI();
initLightbox();
bindShellControls();

if (!location.hash) {
  location.replace('#/home');
} else {
  navigateCurrent();
}
