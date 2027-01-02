/* 단어 게임 다섯 앱의 로그인 · 저장 · 교사 통계 (Claude, 2026-12-28)
 * MY Word Search · MY Crossword · MY Hangman · MY Word Dice · MY Mind Reader 가 함께 써요. 각 앱의 js/api.js 가 이 파일을 다시 내보내요.
 * 다른 MYeVerse 앱과 같은 Supabase 프로젝트 · 같은 Google 로그인 · 같은 교사(is_admin) · 같은 명단(roster) · 같은 닉네임이에요.
 * 표: wg_sessions(한 판 = 1행, app 칸으로 앱을 구별) · wg_settings(교사 설정) · wg_suggestions(새 낱말 제안). SQL: supabase_wg.sql
 * 한 판 기록은 이 기기(localStorage)에 먼저 두고 서버로 보내요. 인터넷이 끊겨도 다음에 다시 보내요.
 */
import {oneSense} from './sense.js?v=1'
const APP = document.documentElement.dataset.app
const GOOGLE_CLIENT_ID = '359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com'
const SB_URL = 'https://jkxdhyvnrvsiokbbbjtu.supabase.co'
const SB_KEY = 'sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF'
const V = 2 // 단어장(books/)을 바꾸면 올려요

const get = (k, d) => { try { return JSON.parse(localStorage.getItem('wg_' + k)) ?? d } catch { return d } }
const put = (k, v) => { try { localStorage.setItem('wg_' + k, JSON.stringify(v)); return true } catch { return false } }
const wait = async (test, ms = 12000) => { const t = Date.now(); while (!test()) { if (Date.now() - t > ms) return false; await new Promise(r => setTimeout(r, 100)) } return true }
const fail = (msg, e) => { if (e) console.warn(e); return Error(msg) }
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

/* ---------- 로그인 ---------- */
let me = null, denied = '', asking
// 한 태블릿을 여러 학생이 쓰면, 앞 학생이 하던 판이 남지 않게 지워요 (소리·테마 같은 기기 설정과 독립 버전은 그대로)
const MINE = /^(worddice_active_v1$|worddice_prefs_v1$|mindreader_.*login)/
function switchOwner(email) {
  if (get('owner', '') === email) return
  Object.keys(localStorage).filter(k => MINE.test(k)).forEach(k => localStorage.removeItem(k))
  put('owner', email)
}
export function getUser() { return me ? Promise.resolve(me) : asking ||= ask().finally(() => { asking = null }) }
async function ask() {
  const c = await client()
  const session = (await c.auth.getSession()).data?.session
  if (!session) return null
  const info = await c.rpc('wg_me')
  if (info.error) throw fail('학습 정보를 불러오지 못했어요. 잠시 후 다시 열어 주세요.', info.error)
  const d = info.data || {}
  if (!d.can) {
    denied = `학교 계정(@smy.ms.kr)으로 로그인해 주세요. 지금 계정: ${d.email || session.user.email}`
    await c.auth.signOut({scope: 'local'}).catch(() => {})
    return null
  }
  denied = ''
  const email = String(d.email || session.user.email).toLowerCase()
  switchOwner(email)
  me = {email, name: d.name || (d.admin ? '선생님' : '학생'), nick: d.nick || '이름 없는 별', grade: d.grade ?? null, classNo: d.class_no ?? null, studentNo: d.student_no ?? null, isAdmin: d.admin === true}
  flush()
  return me
}
/** 로그인 창을 띄워요. 로그인이 끝나면 화면을 새로 고쳐서 설정과 단어장을 처음부터 다시 불러와요. 닫으면 null. */
export function signIn() {
  return new Promise(resolve => {
    document.querySelector('.wg-login')?.remove()
    const box = document.createElement('div')
    box.className = 'wg-login'
    box.innerHTML = `<style>
      .wg-login{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:16px;background:rgba(10,20,35,.62)}
      .wg-login>div{width:min(360px,100%);box-sizing:border-box;padding:26px 22px 20px;border-radius:18px;background:#fff;color:#1d2b3a;text-align:center;font:16px/1.6 Pretendard,"Malgun Gothic",sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.3)}
      .wg-login h2{margin:0 0 6px;font-size:22px;color:#1d2b3a}.wg-login p{margin:0 0 14px;color:#4a5a6b}.wg-login .wg-err{color:#a92c1e;font-weight:700}
      .wg-gsi{min-height:44px;display:flex;justify-content:center;color-scheme:light}
      .wg-login button.wg-x{margin-top:14px;min-height:44px;padding:0 22px;border:1px solid #c5cfda;border-radius:10px;background:#fff;color:#1d2b3a;font:inherit;cursor:pointer}</style>
      <div role="dialog" aria-modal="true" aria-label="로그인"><h2>로그인</h2><p>학교 구글 계정(@smy.ms.kr)으로 로그인해 주세요.</p>
      <p class="wg-err" role="alert" hidden></p><div class="wg-gsi"></div><button type="button" class="wg-x">닫기</button></div>`
    const err = msg => { const p = box.querySelector('.wg-err'); p.textContent = msg; p.hidden = !msg }
    err(denied)
    document.body.appendChild(box)
    const close = () => { removeEventListener('keydown', esc); box.remove(); resolve(me) }
    const esc = e => { if (e.key === 'Escape') close() }
    addEventListener('keydown', esc)
    box.querySelector('.wg-x').onclick = close
    ;(async () => {
      if (!await wait(() => window.google?.accounts?.id)) return err('구글 로그인 단추를 불러오지 못했어요. 새로고침해 주세요.')
      google.accounts.id.initialize({client_id: GOOGLE_CLIENT_ID, callback: async res => {
        try {
          const r = await (await client()).auth.signInWithIdToken({provider: 'google', token: res.credential})
          if (r.error) throw r.error
          me = null
          if (await getUser()) return location.reload()
          err(denied)
        } catch (e) { err('로그인하지 못했어요. ' + (e.message || e)) }
      }})
      google.accounts.id.renderButton(box.querySelector('.wg-gsi'), {theme: 'filled_blue', size: 'large', text: 'signin_with', locale: 'ko', shape: 'pill'})
    })().catch(e => err(e.message || String(e)))
  })
}
export async function signOut() {
  await flush()
  await (await client()).auth.signOut({scope: 'local'}).catch(() => {})
  me = null
}

/* ---------- 단어 (다섯 앱이 books/ 한 벌을 함께 써요) ---------- */
const file = async name => { const r = await fetch(new URL(`books/${name}.json?v=${V}`, import.meta.url)); if (!r.ok) throw Error('단어장을 불러오지 못했어요.'); return r.json() }
const books = {}
const cached = name => books[name] ||= file(name).catch(e => { delete books[name]; throw e })
/** 단어장 목록: [{id, title, grade, count, lessons:[{n, count}]}]. 학생에게는 자기 학년 교과서를 맨 앞에 줘요 */
export async function loadBooks() {
  const all = structuredClone(await cached('index')), own = b => !me?.isAdmin && b.id.endsWith('-park') && b.grade === Number(me?.grade)
  return [...all.filter(own), ...all.filter(b => !own(b))]
}
/** 한 권의 단어: [{id, w, pos, ko, en, ex, exKo, lesson}]. 뜻이 여러 개인 단어는 오늘의 뜻 하나로 줘요 */
export async function loadWords(bookId) { return oneSense(structuredClone(await cached(encodeURIComponent(bookId)))) }

/* ---------- 한 판 기록 (wg_sessions) ---------- */
const box = () => 'outbox_' + (me?.email || '')
const int = (v, max = 1e6) => Math.max(0, Math.min(max, Math.round(Number(v) || 0)))
const toRow = s => ({id: String(s.id), app: s.app || APP, email: me.email, mode: String(s.mode || 'play').slice(0, 40), book: s.bookId ? String(s.bookId).slice(0, 80) : null,
  lessons: Array.isArray(s.lessons) ? s.lessons.slice(0, 60) : [], clue: String(s.clue || '').slice(0, 12), level: int(s.level, 99), score: int(s.score), total: int(s.total, 500), ok: int(s.ok, 500),
  hints: int(s.hints, 999), sec: int(s.sec, 86400), items: (s.items || []).slice(0, 300).map(i => ({id: String(i.id).slice(0, 80), w: String(i.w ?? '').slice(0, 40), ok: !!i.ok, hint: int(i.hint, 9)})),
  extra: s.extra && typeof s.extra === 'object' ? s.extra : {}, created_at: s.at})
const fromRow = r => ({id: r.id, mode: r.mode, bookId: r.book, lessons: r.lessons || [], clue: r.clue, level: r.level, score: r.score, total: r.total, ok: r.ok, hints: r.hints, sec: r.sec,
  items: r.items || [], extra: r.extra || {}, at: r.created_at, ...(r.email ? {email: String(r.email).toLowerCase()} : {})})
const COLS = 'id,mode,book,lessons,clue,level,score,total,ok,hints,sec,items,extra,created_at'
let mineCache
async function send(s) {
  const r = await (await client()).from('wg_sessions').upsert(toRow(s), {onConflict: 'user_id,id'})
  if (r.error) throw r.error
  const key = box(); put(key, get(key, []).filter(x => x.id !== s.id))
}
/** 한 판이 끝나면 한 번 저장. 같은 id 로 다시 보내면 덮어써요. 실패하면 Error 를 던지지만, 이 기기에 남겨 두고 다음에 다시 보내요. */
export async function saveSession(s) {
  if (!me) throw Error('로그인한 뒤에 저장할 수 있어요.')
  const row = {...s, app: APP, at: s.at || get(box(), []).find(x => x.id === s.id)?.at || new Date().toISOString()}
  put(box(), [...get(box(), []).filter(x => x.id !== s.id), row].slice(-60))
  mineCache = null
  try { await send(row) } catch (e) { throw fail('저장하지 못했어요. 인터넷 연결을 확인해 주세요.', e) }
}
let flushing
function flush() {
  if (!me || flushing || navigator.onLine === false) return flushing || Promise.resolve()
  return flushing = (async () => { for (const s of get(box(), [])) { await send(s); mineCache = null } })().catch(e => console.warn(e)).finally(() => { flushing = null })
}
addEventListener('online', flush)
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush() })

function mine() {
  if (mineCache) return mineCache
  const p = (async () => {
    const c = await client()
    const rows = (await allRows(() => c.from('wg_sessions').select(COLS).eq('app', APP).eq('email', me.email).order('created_at', {ascending: false}).order('id'))).map(fromRow)
    const known = new Set(rows.map(r => r.id))
    // 아직 못 보낸 판도 내 기록에 보여 줘요
    const waiting = get(box(), []).filter(s => s.app === APP && !known.has(s.id)).reverse()
    return [...waiting, ...rows]
  })()
  mineCache = p
  p.catch(() => { if (mineCache === p) mineCache = null })
  setTimeout(() => { if (mineCache === p) mineCache = null }, 20000)
  return p
}
/** 내 기록, 최신순 */
export async function mySessions() { return structuredClone(await mine()) }
/** 단어별 내 기록: { [단어 id]: {w, seen, ok, miss, last:'ok'|'miss'} } */
export async function myWords() {
  const m = {}
  for (const s of (await mine()).slice().reverse()) for (const i of s.items || []) {
    const r = m[i.id] ||= {w: i.w, seen: 0, ok: 0, miss: 0, last: ''}
    r.seen++; i.ok ? r.ok++ : r.miss++; r.last = i.ok ? 'ok' : 'miss'
  }
  return m
}
/** 이번 주(월요일부터) 순위: [{rank, nick, score, me}]. 학생에게는 별명만 와요. 선생님은 순위에 없어요. */
export async function leaderboard() {
  const r = await (await client()).rpc('wg_rank', {p_app: APP})
  if (r.error) throw fail('순위를 불러오지 못했어요.', r.error)
  return r.data || []
}

/* ---------- 교사 설정 (앱마다 따로) ---------- */
/** {offBooks:[bookId], assign:null|{bookId, lessons, title, until}, …} */
export async function getSettings() {
  const out = {offBooks: [], assign: null}
  if (!me) return out
  const r = await (await client()).from('wg_settings').select('key,value').eq('app', APP)
  if (r.error) throw fail('설정을 불러오지 못했어요.', r.error)
  for (const x of r.data) out[x.key] = x.value
  if (!Array.isArray(out.offBooks)) out.offBooks = []
  return out
}
export async function saveSettings(patch) {
  if (!me?.isAdmin) throw Error('교사만 바꿀 수 있어요.')
  const r = await (await client()).from('wg_settings').upsert(Object.entries(patch).map(([key, value]) => ({app: APP, key, value: value ?? null})))
  if (r.error) throw fail('설정을 저장하지 못했어요.', r.error)
}
/** 학생이 보낸 제안 (예: 새 낱말). x = {kind, text, data} */
export async function suggest(x) {
  const r = await (await client()).rpc('wg_suggest', {p_app: APP, p_kind: String(x.kind || '').slice(0, 40), p_text: String(x.text || '').slice(0, 300), p_data: x.data ?? {}})
  if (r.error) throw fail(/WG_LIMIT/.test(r.error.message) ? '오늘은 제안을 많이 보냈어요. 내일 다시 보내 주세요.' : '제안을 보내지 못했어요.', r.error)
}

/* ---------- 교사 통계 ---------- */
let roster
async function students() {
  if (roster) return roster
  const c = await client()
  const [list, admins] = await Promise.all([
    allRows(() => c.from('roster').select('email,name,grade,class_no,student_no').order('email')),
    c.rpc('wg_admin_emails').then(r => { if (r.error) throw r.error; return r.data || [] })
  ])
  const skip = new Set(admins.map(e => String(e).toLowerCase()))
  return roster = {skip, list: list.filter(u => !skip.has(String(u.email).toLowerCase())).map(u => ({email: String(u.email).toLowerCase(), name: u.name || u.email, grade: u.grade ?? '', classNo: u.class_no ?? '', studentNo: u.student_no ?? ''}))}
}
export const teacher = {
  /** 기간(YYYY-MM-DD, 한국 날짜)의 자료: {students:[{email, name, grade, classNo, studentNo}], sessions:[위 s + at + email]} */
  async stats({from, to} = {}) {
    if (!me?.isAdmin) throw Error('교사만 볼 수 있어요.')
    const c = await client()
    const [{list, skip}, rows] = await Promise.all([students(), allRows(() => {
      let q = c.from('wg_sessions').select(COLS + ',email').eq('app', APP).order('created_at').order('id')
      if (from) q = q.gte('day', from)
      if (to) q = q.lte('day', to)
      return q
    })])
    const sessions = rows.map(fromRow).filter(s => !skip.has(s.email)), known = new Set(list.map(u => u.email))
    // 명단에 없는 계정의 기록도 빠지지 않게
    const extra = [...new Set(sessions.map(s => s.email))].filter(e => !known.has(e)).map(email => ({email, name: email, grade: '', classNo: '', studentNo: ''}))
    return {students: [...structuredClone(list), ...extra], sessions}
  },
  async suggestions() {
    const r = await (await client()).rpc('wg_suggestion_list', {p_app: APP})
    if (r.error) throw fail('제안을 불러오지 못했어요.', r.error)
    return r.data || []
  },
  async removeSuggestion(id) {
    const r = await (await client()).from('wg_suggestions').delete().eq('id', id)
    if (r.error) throw fail('제안을 지우지 못했어요.', r.error)
  },
}
