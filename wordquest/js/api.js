/* MY Word Quest — 로그인 · 저장 · 교사 통계 (Claude, 2026-12-13)
 * 다른 MYeVerse 앱과 같은 Supabase 프로젝트·같은 Google 로그인(GIS → signInWithIdToken)·같은 교사(is_admin)·같은 명단(roster).
 * 게임 코드(Codex)는 이 파일의 내보내기만 써요: getUser signIn signOut loadWords loadProgress saveAttempt saveSession
 *   getDaily leaderboard teacher uploadWords (+ saveSetting: 교사 설정을 서버에 저장)
 * 표: wq_progress(학생 1명 = 1행, 학습 상태) · wq_sessions(한 판 = 1행, 문제별 기록 items) · wq_books(교사가 올린 단어장) · wq_settings
 * 기록은 이 기기(localStorage)에 먼저 두었다가 서버로 보내요. 인터넷이 끊겨도 이어서 할 수 있어요.
 */
import {seeded,tier} from './questions.js'
import {day,today} from './score.js'

const GOOGLE_CLIENT_ID = '359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com'
const SB_URL = 'https://jkxdhyvnrvsiokbbbjtu.supabase.co'
const SB_KEY = 'sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF'

const get = (k, d) => { try { return JSON.parse(localStorage.getItem('wq_' + k)) ?? d } catch { return d } }
const put = (k, v) => { try { localStorage.setItem('wq_' + k, JSON.stringify(v)) } catch {} }
const drop = k => localStorage.removeItem('wq_' + k)
const wait = async (test, ms = 12000) => { const t = Date.now(); while (!test()) { if (Date.now() - t > ms) return false; await new Promise(r => setTimeout(r, 150)) } return true }
let sb
async function client() {
  if (sb) return sb
  if (!await wait(() => window.supabase)) throw Error('서버 프로그램을 불러오지 못했어요. 새로고침해 주세요.')
  return sb = window.supabase.createClient(SB_URL, SB_KEY, {auth: {persistSession: true, autoRefreshToken: true}})
}
async function allRows(make) {
  const out = []
  for (let from = 0; ; from += 1000) {
    const r = await make().range(from, from + 999)
    if (r.error) throw r.error
    out.push(...r.data)
    if (r.data.length < 1000) return out
  }
}
function notice(msg) {
  const el = document.getElementById('notice'); if (!el) return
  el.textContent = msg; el.classList.add('show'); clearTimeout(notice.t)
  notice.t = setTimeout(() => el.classList.remove('show'), 5000)
}

/* ---------- 로그인 ---------- */
let me = null, denied = ''
// 이 기기의 게임 기록 열쇠 (한 태블릿을 여러 학생이 쓰면 바꿔 끼워요). settings(소리·진동)는 기기 설정이라 그대로 둬요.
const KV = k => /^(played_|goal_|best$|memorized$|last$)/.test(k)
function switchOwner(email) {
  if (get('owner', '') === email) return
  for (const k of Object.keys(localStorage)) {
    if (!k.startsWith('wq_')) continue
    const key = k.slice(3)
    if (KV(key) || ['p', 'outbox', 'att'].includes(key)) localStorage.removeItem(k)
  }
  put('owner', email)
}
export async function getUser() {
  if (me) return me
  const c = await client()
  const r = await c.auth.getSession()
  const session = r.data && r.data.session
  if (!session) return null
  const info = await c.rpc('wq_me')
  if (info.error) { console.warn(info.error); notice('학습 정보를 불러오지 못했어요. 잠시 후 다시 열어 주세요.'); return null }
  const d = info.data || {}
  if (!d.can) {
    denied = `학교 계정(@smy.ms.kr)으로 로그인해 주세요. 지금 계정: ${d.email || session.user.email}`
    await c.auth.signOut({scope: 'local'}).catch(() => {})
    notice(denied)
    return null
  }
  denied = ''
  const meta = session.user.user_metadata || {}
  me = {email: String(d.email || session.user.email).toLowerCase(), name: d.name || meta.full_name || meta.name || '학생',
    grade: d.grade ?? null, classNo: d.class_no ?? null, studentNo: d.student_no ?? null, isAdmin: d.admin === true}
  switchOwner(me.email)
  await Promise.all([pullProgress().catch(e => console.warn(e)), pullSettings().catch(e => console.warn(e))])
  flush()
  return me
}
export function signIn() {
  return new Promise(resolve => {
    document.querySelector('.wq-login')?.remove()
    const box = document.createElement('div')
    box.className = 'wq-login'
    box.innerHTML = `<div class="wq-login-card" role="dialog" aria-modal="true" aria-label="로그인">
      <h2>로그인</h2><p>학교 구글 계정(@smy.ms.kr)으로 로그인하세요.</p>
      ${denied ? `<p class="wq-err"></p>` : ''}
      <div id="wq-gsi"></div><button type="button" class="wq-cancel">닫기</button></div>`
    if (denied) box.querySelector('.wq-err').textContent = denied
    document.body.appendChild(box)
    const done = () => { box.remove(); resolve(me) }
    box.querySelector('.wq-cancel').onclick = done
    ;(async () => {
      if (!await wait(() => window.google?.accounts?.id)) { box.querySelector('#wq-gsi').textContent = '구글 로그인 버튼을 불러오지 못했어요. 새로고침해 주세요.'; return }
      google.accounts.id.initialize({client_id: GOOGLE_CLIENT_ID, callback: async res => {
        try {
          const r = await (await client()).auth.signInWithIdToken({provider: 'google', token: res.credential})
          if (r.error) throw r.error
          me = null
          await getUser()
        } catch (e) { notice('로그인하지 못했어요. ' + (e.message || e)) }
        done()
      }})
      google.accounts.id.renderButton(box.querySelector('#wq-gsi'), {theme: 'filled_blue', size: 'large', text: 'signin_with', locale: 'ko', shape: 'pill'})
    })()
  })
}
export async function signOut() {
  await pushProgress().catch(() => {})
  await flush()
  await (await client()).auth.signOut({scope: 'local'}).catch(() => {})
  me = null
}

/* ---------- 교사 설정 (단어장 켜기/끄기, 오늘의 단어, 학교 밖 계정) ---------- */
let serverSettings = {}
async function pullSettings() {
  const r = await (await client()).from('wq_settings').select('key,value')
  if (r.error) throw r.error
  serverSettings = Object.fromEntries(r.data.map(x => [x.key, x.value]))
  put('disabled', Array.isArray(serverSettings.disabled) ? serverSettings.disabled : [])
  put('pick', serverSettings.pick && typeof serverSettings.pick === 'object' ? serverSettings.pick : {})
}
export const getSetting = key => serverSettings[key]
export async function saveSetting(key, value) {
  serverSettings[key] = value
  const r = await (await client()).from('wq_settings').upsert({key, value})
  if (r.error) { notice('설정을 서버에 저장하지 못했어요.'); throw r.error }
}

/* ---------- 단어 ---------- */
let source, custom
export async function loadWords() {
  if (!source) source = await fetch(new URL('../data/words.json?v=2', import.meta.url)).then(r => r.json())
  if (!custom) {
    try { custom = (await allRows(async () => (await client()).from('wq_books').select('id,data').order('id'))).flatMap(b => Array.isArray(b.data?.rows) ? b.data.rows : []) }
    catch (e) { console.warn(e); custom = get('books_cache', []) ; return [...source, ...custom] }
    put('books_cache', custom)
  }
  return [...source, ...custom]
}
// rows 형식 그대로 단어장별로 모아 저장해요 (단원·번호가 같으면 갱신)
export async function uploadWords(rows) {
  const c = await client(), byBook = new Map()
  for (const w of rows) { if (!byBook.has(w.bookId)) byBook.set(w.bookId, []); byBook.get(w.bookId).push(w) }
  for (const [id, list] of byBook) {
    const old = await c.from('wq_books').select('data').eq('id', id).maybeSingle()
    if (old.error) throw old.error
    const map = new Map((old.data?.data?.rows || []).map(w => [w.id, w]))
    list.forEach(w => map.set(w.id, w))
    const r = await c.from('wq_books').upsert({id, data: {title: id, grade: list[0].grade, rows: [...map.values()]}})
    if (r.error) throw r.error
  }
  custom = null
}
export async function getDaily() {
  const date = today(), questionSeed = 'quest-' + date
  const words = (await loadWords()).filter(w => !get('disabled', []).includes(w.bookId))
  return {date, questionSeed, wordId: get('pick', {})[date] || words[Math.floor(seeded(questionSeed)() * words.length)]?.id}
}

/* ---------- 학습 상태 (wq_progress) ---------- */
// P = {stars:{}, xp, streak, [wordId]:{box,seen,correct,wrong,lastAt}, kv:{played_daily,…}}
let P = null, at = '', synced = '', saveT, inFlight
const blank = () => ({stars: {}, xp: 0, streak: 0, kv: {}})
const norm = v => Object.assign(blank(), v && typeof v === 'object' ? v : {})
function restoreKv() {
  const date = today()
  for (const [k, v] of Object.entries(P.kv || {})) {
    if (k.startsWith('goal_') && k !== 'goal_' + date) continue
    if (localStorage.getItem('wq_' + k) == null || k === 'best' && v > get('best', 0)) put(k, v)
  }
}
function collectKv() {
  const date = today(), kv = {}
  for (const k of ['played_daily', 'played_quiz', 'memorized', 'best', 'last', 'goal_' + date]) { const v = get(k, null); if (v != null) kv[k] = v }
  P.kv = kv
}
async function pullProgress() {
  const r = await (await client()).from('wq_progress').select('data,updated_at').eq('email', me.email).maybeSingle()
  if (r.error) throw r.error
  const local = get('p', null), serverAt = Date.parse(r.data?.updated_at) || 0
  if (local?.data && Date.parse(local.at) >= serverAt) { P = norm(local.data); at = local.at; synced = local.synced || '' }
  else { P = norm(r.data?.data); at = synced = r.data?.updated_at || ''; keep() }
  restoreKv()
  if (synced !== at) schedule()
}
const keep = () => put('p', {data: P, at, synced})
function changed() { collectKv(); at = new Date(Math.max(Date.now(), (Date.parse(at) || 0) + 1)).toISOString(); keep(); schedule() }
function schedule() { clearTimeout(saveT); saveT = setTimeout(() => pushProgress().catch(() => {}), 1500) }
async function pushProgress() {
  clearTimeout(saveT)
  while (inFlight) await inFlight
  if (!me || !P || synced === at) return
  const sent = at, snapshot = JSON.parse(JSON.stringify(P))
  inFlight = (async () => {
    try {
      const r = await (await client()).from('wq_progress').upsert({email: me.email, data: snapshot, updated_at: sent}, {onConflict: 'user_id'})
      if (r.error) throw r.error
      synced = sent; keep()
    } catch (e) { console.warn(e) } finally { inFlight = null }
  })()
  await inFlight
}
export async function loadProgress() {
  if (!P) P = norm(get('p', null)?.data)
  if (get('last', '') < today(Date.now() - day)) P.streak = 0
  return P
}
function streak(date) {
  const prev = get('last', '')
  if (prev !== date) P.streak = prev === today(Date.parse(date) - day) ? P.streak + 1 : 1
  put('last', date)
}

/* ---------- 문제·판 기록 (wq_sessions) ---------- */
// 문제 기록은 판이 끝날 때 한 행으로 모아 보내요. 중간에 그만둔 판은 30분 뒤 'partial'로 보내요.
const pack = a => ({w: a.wordId, g: a.game, ok: a.correct ? 1 : 0, h: a.hints || 0, s: a.seconds || 0, p: a.points || 0, b: a.baseError ? 1 : 0, f: a.formPick ? 1 : 0, at: a.at})
export async function saveAttempt(a) {
  await loadProgress()
  const x = P[a.wordId] || {box: 0, seen: 0, correct: 0, wrong: 0}
  x.seen++
  x[a.correct ? 'correct' : 'wrong']++
  x.box = a.correct ? Math.min(5, x.box + 1) : 0
  x.lastAt = a.at
  P[a.wordId] = x
  streak(today(a.at))
  const att = get('att', {})
  ;(att[a.session] ||= {mode: a.mode, items: []}).items.push(pack(a))
  put('att', att)
  changed()
}
export async function saveSession(s) {
  await loadProgress()
  if (['daily', 'quiz'].includes(s.mode) && get('played_' + s.mode, '') === s.date) return
  P.xp += s.score
  if (s.stage && s.stars) P.stars[s.stage] = Math.max(P.stars[s.stage] || 0, s.stars)
  streak(today(s.at))
  const att = get('att', {}), items = att[s.id]?.items || []
  delete att[s.id]; put('att', att)
  queue({id: String(s.id), day: s.date, mode: s.mode, stage: s.stage || null, n: s.total || items.length, correct: s.correct || 0,
    hints: s.hints || 0, score: s.score || 0, sec: s.seconds || 0, stars: s.stars || 0, items})
  if (['daily', 'quiz'].includes(s.mode)) put('played_' + s.mode, s.date)
  changed()
}
function queue(row) { put('outbox', [...get('outbox', []), row]); flush() }
let flushing
async function flush() {
  if (!me || flushing || navigator.onLine === false) return
  flushing = (async () => {
    // 30분 넘게 끝나지 않은 판 → partial
    const att = get('att', {}), now = Date.now(); let moved = false
    for (const [id, v] of Object.entries(att)) {
      const last = Math.max(...v.items.map(i => i.at || 0))
      if (now - last > 30 * 60000) {
        const it = v.items
        put('outbox', [...get('outbox', []), {id: String(id), day: today(last), mode: 'partial', stage: null, n: it.length, correct: it.filter(i => i.ok).length,
          hints: it.reduce((n, i) => n + i.h, 0), score: it.reduce((n, i) => n + i.p, 0), sec: it.reduce((n, i) => n + i.s, 0), stars: 0, items: it}])
        delete att[id]; moved = true
      }
    }
    if (moved) put('att', att)
    const c = await client()
    for (const row of get('outbox', [])) {
      const r = await c.from('wq_sessions').upsert({...row, email: me.email}, {onConflict: 'user_id,id', ignoreDuplicates: true})
      if (r.error && r.error.code !== '23505') { console.warn(r.error); break }
      put('outbox', get('outbox', []).filter(x => x.id !== row.id))
    }
  })().catch(e => console.warn(e)).finally(() => { flushing = null })
  return flushing
}
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => { flush(); pushProgress() })
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { pushProgress(); flush() } })
}

/* ---------- 순위 (최근 7일 점수 합, 관리자 제외) ---------- */
export async function leaderboard(scope) {
  const r = await (await client()).rpc('wq_rank', {p_scope: scope || 'class'})
  if (r.error) { console.warn(r.error); return [] }
  return (r.data || []).map(x => ({name: x.name, grade: x.grade ?? '-', classNo: x.class_no ?? '-', score: x.score || 0, daily: x.daily ?? null, email: x.me ? me?.email : (x.email || '')}))
}

/* ---------- 교사 통계 ---------- */
let rosterCache, rangeCache = {}
async function students() {
  if (rosterCache) return rosterCache
  const c = await client()
  const [roster, admins] = await Promise.all([
    allRows(() => c.from('roster').select('email,name,grade,class_no,student_no').order('email')).catch(() => []),
    c.rpc('wq_admin_emails').then(r => r.data || []).catch(() => [])
  ])
  const skip = new Set(admins.map(e => String(e).toLowerCase()))
  rosterCache = roster.filter(u => !skip.has(String(u.email).toLowerCase())).map(u => ({email: String(u.email).toLowerCase(), name: u.name || u.email,
    grade: u.grade ?? '', classNo: u.class_no ?? '', studentNo: u.student_no ?? '', isAdmin: false}))
  return rosterCache
}
async function sessionsIn(from, to) {
  const key = from + '~' + to
  if (rangeCache[key] && Date.now() - rangeCache[key].t < 60000) return rangeCache[key].rows
  const c = await client()
  const rows = await allRows(() => {
    let q = c.from('wq_sessions').select('id,email,day,mode,stage,n,correct,hints,score,sec,stars,items,created_at').order('created_at')
    if (from) q = q.gte('day', from)
    if (to) q = q.lte('day', to)
    return q
  })
  rangeCache = {[key]: {t: Date.now(), rows}}
  return rows
}
async function stats(range = {}, filters = {}) {
  const [list, words, rows] = await Promise.all([students(), loadWords(), sessionsIn(range.from, range.to)])
  const byId = new Map(words.map(w => [w.id, w]))
  const known = new Set(list.map(u => u.email))
  // 명단에 없는 학생(학교 밖 계정 등)도 보이게
  const extra = [...new Set(rows.map(s => s.email.toLowerCase()))].filter(e => !known.has(e)).map(e => ({email: e, name: e, grade: '', classNo: '', studentNo: '', isAdmin: false}))
  const studentsSel = [...list, ...extra].filter(u => ['grade', 'classNo', 'email'].every(k => !filters[k] || u[k] == filters[k]))
  const ids = new Set(studentsSel.map(u => u.email))
  const sessions = [], attempts = []
  for (const s of rows) {
    const email = s.email.toLowerCase()
    if (!ids.has(email)) continue
    const sAt = Date.parse(s.created_at)
    let any = false
    for (const i of s.items || []) {
      const w = byId.get(i.w)
      if (!w) continue
      if (!(filters.game == null || filters.game === '' || i.g == filters.game)) continue
      if (!['bookId', 'lesson'].every(k => !filters[k] || filters[k] == w[k])) continue
      attempts.push({session: s.id, email, at: i.at || sAt, wordId: i.w, game: i.g, tier: tier(i.g), correct: !!i.ok, hints: i.h || 0, seconds: i.s || 0, points: i.p || 0, baseError: !!i.b, formPick: !!i.f})
      any = true
    }
    if (any) sessions.push({id: s.id, email, date: s.day, mode: s.mode, stage: s.stage, at: sAt, score: s.score, correct: s.correct, hints: s.hints, seconds: s.sec, total: s.n, stars: s.stars})
  }
  return {students: studentsSel, attempts, sessions}
}
function csv(rows) {
  return '﻿' + rows.map(row => row.map(c => '"' + String(c ?? '').replace(/^[=+@-]/, "'$&").replaceAll('"', '""') + '"').join(',')).join('\r\n')
}
export const teacher = {
  stats, students,
  async wordStats(range, filters) {
    const {attempts} = await stats(range, filters), map = new Map()
    for (const a of attempts) {
      const row = map.get(a.wordId) || {wordId: a.wordId, count: 0, wrong: 0, byGame: {}, writes: 0, errors: 0}
      row.count++
      if (!a.correct) { row.wrong++; row.byGame[a.game] = (row.byGame[a.game] || 0) + 1 }
      if (a.game === 11 && !a.formPick) { row.writes++; row.errors += Number(!!a.baseError) }
      map.set(a.wordId, row)
    }
    return [...map.values()].sort((a, b) => b.wrong / b.count - a.wrong / a.count || b.count - a.count)
  },
  async exportCsv(range, filters) {
    const {attempts, students: list} = await stats(range, filters)
    return csv([['학년', '반', '번호', '이름', '날짜', '단어 ID', '게임 번호', '정답', '힌트', '초', '점수'], ...attempts.map(a => {
      const u = list.find(u => u.email === a.email) || {}
      return [u.grade, u.classNo, u.studentNo, u.name, today(a.at), a.wordId, a.game + 1, +a.correct, a.hints, a.seconds, a.points]
    })])
  }
}
