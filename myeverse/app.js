'use strict';
const cards = [...document.querySelectorAll('.app-card')];
// 분야 버튼은 layout.js(선생님이 바꾼 배치)가 다시 만들 수 있어서 그때그때 찾아요
const filterButtons = () => [...document.querySelectorAll('[data-filter]')];
const audienceButtons = [...document.querySelectorAll('[data-audience]')];
const sections = [...document.querySelectorAll('[data-domain-section]')];
const search = document.getElementById('app-search');
let audience = 'student';
let category = 'all';
let switchedFrom = ''; // 번호 검색 때문에 학생용·교사용이 저절로 바뀌었으면 원래 값
// 번호 검색: '22'나 '22번'은 그 번호의 앱, 한 자리 '2'는 2번과 20번대를 함께 보여요. 그 번호가 없으면 보통 검색을 해요.
function numberMatch() {
  if (switchedFrom) { audience = switchedFrom; switchedFrom = ''; }
  const typed = search.value.trim().match(/^(\d{1,2})\s*번?$/);
  if (!typed) return null;
  const no = String(Number(typed[1]));
  const hit = card => card.dataset.no === no || (typed[1].length === 1 && card.dataset.no?.length === 2 && card.dataset.no[0] === no);
  const found = cards.filter(card => hit(card) && (typed[1].length === 2 || card.dataset.role === audience));
  if (!found.length) return null;
  // 교사용에만 있는 번호(91번부터)를 쓰면 교사용으로, 학생용에만 있으면 학생용으로 바꿔요
  if (!found.some(card => card.dataset.role === audience)) { switchedFrom = audience; audience = found[0].dataset.role; }
  return hit;
}
function filterApps() {
  const byNumber = numberMatch();
  if (category !== 'all' && !filterButtons().some(button => button.dataset.filter === category)) category = 'all';
  const words = search.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const inScope = card => card.dataset.role === audience;
  let count = 0;
  cards.forEach(card => {
    const content = `${card.textContent} ${card.dataset.search}`.toLocaleLowerCase();
    const matches = inScope(card) && (byNumber ? byNumber(card) : (category === 'all' || card.dataset.topic === category) && words.every(word => content.includes(word)));
    card.hidden = !matches;
    if(matches) count++;
  });
  sections.forEach(section => {
    section.querySelectorAll('.app-group').forEach(group => {
      const visible = group.querySelectorAll('.app-card:not([hidden])').length;
      group.hidden = visible === 0;
      group.querySelector('.group-count').textContent = visible;
    });
    section.hidden = !section.querySelector('.app-card:not([hidden])');
  });
  audienceButtons.forEach(button => {
    const active = button.dataset.audience === audience;
    button.classList.toggle('active',active); button.setAttribute('aria-pressed',String(active));
  });
  filterButtons().forEach(button => {
    const topic = button.dataset.filter;
    button.hidden = topic !== 'all' && !cards.some(card => inScope(card) && card.dataset.topic === topic);
    const active = topic === category;
    button.classList.toggle('active',active); button.setAttribute('aria-pressed',String(active));
  });
  document.getElementById('result-count').textContent = `${audience === 'student' ? '학생용' : '교사용'} 앱 ${count}개`;
  document.getElementById('sheet-link').href = `./numbers.html${audience === 'teacher' ? '#teacher' : ''}`;
  document.documentElement.classList.toggle('mv-teacher-list', audience === 'teacher');
  document.getElementById('scope-note').textContent = audience === 'teacher' ? '관리 기능은 각 앱에서 교사 인증 후 이용해요.' : '로그인은 각 앱에서도 할 수 있어요.';
  document.getElementById('empty-state').hidden = count !== 0;
  document.getElementById('reset-search').textContent = audience === 'student' ? '학생용 전체 앱 보기' : '교사용 전체 앱 보기';
}
audienceButtons.forEach(button => button.addEventListener('click',()=>{
  audience = button.dataset.audience; switchedFrom = '';
  category = 'all'; filterApps();
}));
document.querySelector('.filter-bar').addEventListener('click',event=>{const button = event.target.closest('[data-filter]'); if(!button) return; category = button.dataset.filter; filterApps();});
document.querySelectorAll('[data-jump-topic]').forEach(button => button.addEventListener('click',()=>{
  audience = 'student'; category = button.dataset.jumpTopic; search.value = ''; filterApps();
  document.getElementById('explore').scrollIntoView({block:'start',behavior:'instant'});
  const filter = filterButtons().find(button => button.dataset.filter === category);
  if (!filter) return;
  filter.focus({preventScroll:true});
  filter.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
}));
search.addEventListener('input',filterApps);
document.getElementById('reset-search').addEventListener('click',()=>{
  search.value = ''; category = 'all'; filterApps(); search.focus();
});
// 앱이 하나만 남았을 때 Enter를 누르면 바로 열어요
search.addEventListener('keydown', event => {
  if (event.key !== 'Enter' || event.isComposing || !search.value.trim()) return;
  const shown = cards.filter(card => !card.hidden);
  if (shown.length === 1) shown[0].querySelector('h5 a').click();
});
// 간단히 / 자세히 보기 (이 기기에 기억해요)
const viewKey = 'mv_view_v1';
const viewButtons = [...document.querySelectorAll('[data-view]')];
function setView(view) {
  document.getElementById('app-sections').classList.toggle('compact', view !== 'detail');
  viewButtons.forEach(button => {
    const active = button.dataset.view === view;
    button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active));
  });
}
viewButtons.forEach(button => button.addEventListener('click', () => {
  setView(button.dataset.view);
  try { localStorage.setItem(viewKey, button.dataset.view); } catch (_) {}
}));
try { if (localStorage.getItem(viewKey) === 'detail') setView('detail'); } catch (_) {}
window.mvFilterApps = filterApps;
filterApps();

const dialog = document.getElementById('account-dialog');
const accountButton = document.getElementById('account-button');
const accountStatus = document.getElementById('account-status');
const googleButton = document.getElementById('google-button');
const logoutButton = document.getElementById('logout-button');
let authClient = null;
let authReady = null;
let session = null;
let googleReady = null;
let googleDrawn = false;

// Public application configuration, shared with the existing MY apps. No staff email list.
const config = {
  supabaseUrl: 'https://jkxdhyvnrvsiokbbbjtu.supabase.co',
  supabaseKey: 'sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF',
  googleClientId: '359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com'
};
// 내 캐릭터(MY Planet)와 닉네임: 로그인하면 단추·로그인 창·행성 옆에 보여요 (../assets/mv-face.js)
const meKey = 'mv.me';
let mine = null; // { id, nick, look } look 이 ''이면 아직 캐릭터가 없어요
let mineLoading = '';
const makeFace = look => { const face = document.createElement('mv-face'); face.setAttribute('look', look); return face; };
async function loadMine() {
  const user = session?.user.id || '';
  if (!user) {
    // 다른 앱에서 로그아웃했을 때도 이 기기에 남은 닉네임과 캐릭터를 지워요
    mine = null; mineLoading = '';
    try { localStorage.removeItem(meKey); } catch (_) {}
    return;
  }
  if (mineLoading === user) return;
  mineLoading = user;
  try { const saved = JSON.parse(localStorage.getItem(meKey)); if (saved?.id === user) mine = saved; } catch (_) {}
  try {
    if (!window.mvFace) await loadScript('../assets/mv-face.js?v=13');
    renderMine();
    const [avatar, profile] = await Promise.all([
      authClient.from('pl_avatars').select('chr,wear').eq('user_id', user).maybeSingle(),
      authClient.from('profiles').select('nickname').eq('id', user).maybeSingle()
    ]);
    if (mineLoading !== user) return;
    if (avatar.error || profile.error) throw avatar.error || profile.error;
    mine = { id: user, nick: profile.data?.nickname || '', look: window.mvFace.code(avatar.data) };
    try { localStorage.setItem(meKey, JSON.stringify(mine)); } catch (_) {}
    renderMine();
  } catch (error) { if (mineLoading === user) mineLoading = ''; console.warn(error); }
}
function renderMine() {
  renderAccount();
  const ready = !!(session && mine?.id === session.user.id && window.mvFace);
  // 로그인 창: 큰 얼굴, 닉네임, 꾸미기 단추
  const card = document.getElementById('account-me');
  card.hidden = !ready;
  // 첫 화면 행성 옆: 누르면 꾸미기로 가요
  const universe = document.querySelector('.universe');
  let bubble = document.getElementById('my-face');
  if (!ready) { bubble?.remove(); return; }
  // 아직 만들지 않았으면 기본 교복 아바타
  const words = '내 캐릭터 꾸미기', look = mine.look || window.mvFace.basic;
  card.querySelector('.account-face').replaceChildren(makeFace(look));
  card.querySelector('strong').textContent = mine.nick || '반가워요!';
  card.querySelector('a').textContent = words;
  if (!bubble) {
    // 행성 그림은 꾸밈이라 화면 낭독기가 건너뛰게 두고, 캐릭터 링크만 읽게 해요
    [...universe.children].forEach(child => child.setAttribute('aria-hidden', 'true'));
    universe.removeAttribute('aria-hidden');
    bubble = Object.assign(document.createElement('a'), { id: 'my-face', className: 'my-face', href: '../planet/' });
    universe.append(bubble);
  }
  const tag = document.createElement('span');
  tag.textContent = mine.look ? mine.nick || '나' : '캐릭터 꾸미기';
  bubble.replaceChildren(makeFace(look), tag);
  bubble.setAttribute('aria-label', mine.nick ? `${mine.nick}, ${words}` : words);
}
function renderAccount() {
  // 로그인하면 얼굴과 닉네임이 보여요. 닉네임이 없으면 이메일의 앞부분(@ 앞). 전체 이메일은 단추를 누르면 나와요.
  const known = session && mine?.id === session.user.id ? mine : null;
  const accountName = session ? known?.nick || (session.user.email || '').split('@')[0] || '내 계정' : '';
  const label = document.createElement('span');
  label.textContent = accountName || '로그인';
  const face = known && window.mvFace ? [makeFace(known.look || window.mvFace.basic)] : [];
  accountButton.classList.toggle('has-face', face.length > 0);
  accountButton.replaceChildren(...face, label);
  if (accountName) accountButton.setAttribute('aria-label', `내 계정 ${accountName}`);
  else accountButton.removeAttribute('aria-label');
  googleButton.hidden = !!session;
  logoutButton.hidden = !session;
  accountStatus.textContent = session ? `${session.user.email || 'Google 계정'} 계정으로 로그인했어요.` : '';
}
function refreshMine() { loadMine(); if (!session) renderMine(); window.mvLesson?.(session?.user.id || '', authClient); } // 마지막 = '오늘의 수업' 카드 (lesson-card.js)
// 캐릭터를 꾸미고 '뒤로'로 돌아오면 새 모습으로 바꿔요
window.addEventListener('pageshow', event => { if (event.persisted && session) { mineLoading = ''; loadMine(); } });
// 선생님(관리자)이면 학생용 목록의 번호도 QR 단추가 돼요 (qr-popup.js)
let checkedUser = null;
async function checkTeacher() {
  const user = session?.user.id || '';
  if (user === checkedUser) return;
  checkedUser = user;
  if (!user) { window.mvSetTeacher?.(false); return; }
  const result = await authClient.rpc('is_admin');
  if (checkedUser !== user) return;
  if (result.error) { checkedUser = null; return; }
  window.mvSetTeacher?.(result.data === true);
}
function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const timeout = setTimeout(() => { script.remove(); reject(new Error('load timeout')); }, 12000);
    script.src = src; script.async = true;
    script.onload = () => { clearTimeout(timeout); resolve(); };
    script.onerror = () => { clearTimeout(timeout); script.remove(); reject(new Error('load failed')); };
    document.head.append(script);
  });
}
async function getAuth() {
  if (!authReady) {
    authReady = (async () => {
      await loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js');
      authClient = window.supabase.createClient(config.supabaseUrl, config.supabaseKey);
      authClient.auth.onAuthStateChange((_event, nextSession) => { session = nextSession; renderAccount(); setTimeout(checkTeacher); setTimeout(refreshMine); }); // 이 안에서 바로 서버를 부르면 멈출 수 있어요
      const result = await authClient.auth.getSession();
      if (result.error) throw result.error;
      session = result.data.session;
      renderAccount();
      return authClient;
    })().catch(error => { authReady = null; throw error; });
  }
  return authReady;
}
async function prepareGoogle() {
  if (googleDrawn) return;
  if (!googleReady) googleReady = loadScript('https://accounts.google.com/gsi/client').catch(error => { googleReady = null; throw error; });
  await googleReady;
  window.google.accounts.id.initialize({
    client_id: config.googleClientId,
    callback: async response => {
      accountStatus.textContent = '로그인하고 있어요…';
      try {
        const client = await getAuth();
        const result = await client.auth.signInWithIdToken({ provider: 'google', token: response.credential });
        if (result.error) throw result.error;
        session = result.data.session;
        renderAccount();
      } catch (_) {
        accountStatus.textContent = '로그인하지 못했어요. 잠시 후 다시 시도하거나 이용할 앱에서 로그인해 주세요.';
      }
    }
  });
  googleButton.replaceChildren();
  window.google.accounts.id.renderButton(googleButton, { theme: 'outline', size: 'large', text: 'signin_with', locale: 'ko', shape: 'pill', width: 260 });
  googleDrawn = true;
}
accountButton.addEventListener('click', async () => {
  if (!dialog.open) dialog.showModal();
  accountStatus.textContent = '로그인 정보를 확인하고 있어요…';
  try {
    await getAuth();
    renderAccount();
    if (!session) await prepareGoogle();
  } catch (_) {
    accountStatus.textContent = '로그인 연결을 불러오지 못했어요. 잠시 후 다시 열거나 이용할 앱에서 로그인해 주세요.';
  }
});
logoutButton.addEventListener('click', async () => {
  logoutButton.disabled = true;
  try {
    const client = await getAuth();
    const result = await client.auth.signOut({ scope: 'local' });
    if (result.error) throw result.error;
    if (window.google?.accounts?.id) window.google.accounts.id.disableAutoSelect();
    session = null; mine = null; renderMine();
    accountStatus.textContent = '이 브라우저의 공통 로그인에서 로그아웃했어요. 별도 로그인을 쓰는 앱은 해당 앱에서도 로그아웃해 주세요.';
    await prepareGoogle();
  } catch (_) {
    accountStatus.textContent = '로그아웃을 완료하지 못했어요. 다시 시도해 주세요.';
  } finally { logoutButton.disabled = false; }
});
document.getElementById('close-account').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog && (event.clientX < dialog.getBoundingClientRect().left || event.clientX > dialog.getBoundingClientRect().right || event.clientY < dialog.getBoundingClientRect().top || event.clientY > dialog.getBoundingClientRect().bottom)) dialog.close(); });

// On page load, restore an existing shared login so the button shows "내 계정" right away.
try {
  if (Object.keys(localStorage).some(k => /^sb-.*-auth-token$/.test(k))) getAuth().catch(() => {});
} catch (_) {}
