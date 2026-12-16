// 화면 뼈대: 주소(#/…) → 화면, 시트 탭, 이름 상자·수식 입력줄
import * as api from './api.js?v=2'
import {art, icon, bar, esc, $, state, loadState} from './ui.js?v=2'
import * as study from './study.js?v=2'
import * as quiz from './quiz.js?v=2'
import * as teacher from './teacher.js?v=2'

const TABS = [['home', '홈'], ['learn', '핵심 정리'], ['memo', '외우기'], ['mock', '모의고사'], ['wrong', '오답 노트'], ['me', '나의 기록'], ['info', '시험 안내'], ['teacher', '교사 화면']]
const OPEN = new Set(['home', 'info', 'learn'])     // 로그인 없이 볼 수 있는 화면
const views = {...study.views, ...quiz.views, ...teacher.views}

let turn = 0
async function route() {
  const my = ++turn
  const [name = 'home', arg = '', sub = ''] = location.hash.replace(/^#\/?/, '').split('/')
  const key = views[name] ? name : 'home', main = $('#main')
  quiz.leave()
  document.body.classList.remove('solving')
  $('#tabs').innerHTML = TABS.filter(([k]) => k !== 'teacher' || state.me?.isAdmin).map(([k, t]) =>
    `<a href="#/${k}"${k === key || (key === 'solve' && k === (arg === 'mock' ? 'mock' : '')) ? ' aria-current="page"' : ''}>${icon(k)}${t}</a>`).join('')
  $('#tabs [aria-current]')?.scrollIntoView({block: 'nearest', inline: 'center'})
  if (!OPEN.has(key) && !state.me) {
    bar('A1', TABS.find(t => t[0] === key)?.[1] || '로그인')
    main.innerHTML = `<section class="empty">${art('login')}<h2>로그인하고 시작해요</h2><p>${esc(api.deniedReason() || '문제를 풀고 기록을 남기려면 학교 구글 계정으로 로그인해 주세요. 핵심 정리와 시험 안내는 로그인 없이도 볼 수 있어요.')}</p><button class="btn main" data-login>로그인</button></section>`
    return
  }
  main.innerHTML = '<p class="loading">불러오는 중이에요…</p>'
  try {
    await loadState()
    if (my !== turn) return
    await views[key](main, arg, sub, () => my === turn)
  } catch (e) {
    console.error(e)
    if (my === turn) main.innerHTML = `<section class="empty"><h2>화면을 열지 못했어요</h2><p>${esc(e.message || '')}</p><button class="btn main" data-reload>다시 열기</button></section>`
  }
  if (my === turn) scrollTo(0, 0)
}
function account() {
  $('#who').textContent = state.me ? state.me.name : '로그인'
  $('#who').title = state.me ? '나의 기록 보기' : ''
}
addEventListener('hashchange', route)
addEventListener('ce:auth', () => { state.me = api.getUser(); state.p = null; account(); route() })
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-login],[data-reload],#who,#theme,#big')
  if (!t) return
  if (t.id === 'theme') {
    const d = document.documentElement, dark = d.dataset.theme ? d.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches
    d.dataset.theme = dark ? 'light' : 'dark'; try { localStorage.ce_theme = d.dataset.theme } catch {}
  } else if (t.id === 'big') {
    const d = document.documentElement, on = !d.dataset.big
    on ? d.dataset.big = 1 : delete d.dataset.big; t.setAttribute('aria-pressed', on); try { on ? localStorage.ce_big = 1 : localStorage.removeItem('ce_big') } catch {}
  } else if (t.hasAttribute('data-reload')) route()
  else if (t.id === 'who' && state.me) location.hash = '#/me'
  else await api.signIn()
})
$('#big').setAttribute('aria-pressed', !!document.documentElement.dataset.big)
;(async () => {
  $('#main').innerHTML = '<p class="loading">불러오는 중이에요…</p>'
  await api.restoreUser(); state.me = api.getUser(); account(); if (!state.p) route()
})()
