/* MY Computer Exam — 로그인 · 저장 (Claude, 2026-12-16)
 * 다른 MYeVerse 앱과 같은 Supabase 프로젝트·같은 Google 로그인(GIS → signInWithIdToken)·같은 교사(is_admin)·같은 명단(roster).
 * 표는 supabase_ce.sql: ce_settings · ce_progress · ce_attempts. 공부 글과 문제는 data/*.json
 */
const GOOGLE_CLIENT_ID = '359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com'
const SB_URL = 'https://jkxdhyvnrvsiokbbbjtu.supabase.co'
const SB_KEY = 'sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF'
const DATA_VER = 1

const get = (k, d) => { try { return JSON.parse(localStorage.getItem('ce_' + k)) ?? d } catch { return d } }
const put = (k, v) => { try { v == null ? localStorage.removeItem('ce_' + k) : localStorage.setItem('ce_' + k, JSON.stringify(v)) } catch {} }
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
  let el = document.getElementById('ce-notice')
  if (!el) { el = document.createElement('div'); el.id = 'ce-notice'; el.setAttribute('role', 'status'); document.body.appendChild(el) }
  el.textContent = msg; el.classList.add('show'); clearTimeout(notice.t)
  notice.t = setTimeout(() => el.classList.remove('show'), 6000)
}
{
  const st = document.createElement('style')
  st.textContent = `.ce-login{position:fixed;inset:0;z-index:900;display:grid;place-items:center;padding:20px;background:rgba(10,20,16,.6);backdrop-filter:blur(5px)}
.ce-login-card{width:min(100%,380px);padding:28px 24px;border-radius:16px;background:#fff;color:#1d2a28;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.35);word-break:keep-all}
.ce-login-card h2{margin:0 0 8px;font-size:1.3rem}.ce-login-card p{margin:0 0 18px;color:#4a5a57;line-height:1.6}
.ce-login-card .ce-err{color:#a3301f}#ce-gsi{display:flex;justify-content:center;min-height:44px;margin-bottom:14px}
.ce-cancel{min-height:44px;padding:0 22px;border-radius:999px;border:1px solid #b9c6c3;background:transparent;color:inherit;font:inherit;cursor:pointer}
#ce-notice{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));z-index:950;width:max-content;max-width:min(92vw,520px);padding:12px 18px;border-radius:12px;background:#12372a;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.35);transform:translate(-50%,220%);opacity:0;transition:.25s;word-break:keep-all;text-align:center}
#ce-notice.show{transform:translate(-50%,0);opacity:1}@media (prefers-reduced-motion:reduce){#ce-notice{transition:none}}`
  document.head.appendChild(st)
}

/* ---------- 로그인 ---------- */
let me = null, denied = ''
const changed = () => { progressMem = null; window.dispatchEvent(new CustomEvent('ce:auth', {detail: me})) }
export const getUser = () => me            // 화면은 이것만 봐요 (바로 답함)
export const deniedReason = () => denied
export async function restoreUser() {      // 앱을 열 때 한 번: 전에 한 로그인을 되살려요
  try { if (await loadUser()) changed() } catch (e) { console.warn(e) }
  return me
}
async function loadUser() {
  if (me) return me
  const c = await client()
  const {data: {session} = {}} = await c.auth.getSession()
  if (!session) return null
  const info = await c.rpc('ce_me')
  if (info.error) { console.warn(info.error); notice('정보를 불러오지 못했어요. 잠시 후 다시 열어 주세요.'); return null }
  const d = info.data || {}
  if (!d.can) {
    const school = /@smy\.ms\.kr$/i.test(d.email || '')
    denied = school ? '지금은 선생님이 앱을 닫아 두었어요.' : `학교 계정(@smy.ms.kr)으로 로그인해 주세요. 지금 계정: ${d.email || session.user.email}`
    if (!school) await c.auth.signOut({scope: 'local'}).catch(() => {})
    notice(denied)
    return null
  }
  denied = ''
  const meta = session.user.user_metadata || {}
  me = {email: String(d.email || session.user.email).toLowerCase(), name: d.name || meta.full_name || meta.name || '학생',
    grade: d.grade ?? null, classNo: d.class_no ?? null, studentNo: d.student_no ?? null, isAdmin: d.admin === true}
  flushAttempts()
  return me
}
export function signIn() {
  return new Promise(resolve => {
    document.querySelector('.ce-login')?.remove()
    const box = document.createElement('div')
    box.className = 'ce-login'
    box.innerHTML = `<div class="ce-login-card" role="dialog" aria-modal="true" aria-label="로그인">
      <h2>로그인</h2><p>학교 구글 계정(@smy.ms.kr)으로 로그인하세요.</p><p class="ce-err" hidden></p>
      <div id="ce-gsi"></div><button type="button" class="ce-cancel">닫기</button></div>`
    if (denied) { const e = box.querySelector('.ce-err'); e.textContent = denied; e.hidden = false }
    document.body.appendChild(box)
    const done = () => { box.remove(); removeEventListener('keydown', esc); resolve(me) }
    const esc = e => { if (e.key === 'Escape') done() }
    addEventListener('keydown', esc)
    box.querySelector('.ce-cancel').onclick = done
    ;(async () => {
      const spot = box.querySelector('#ce-gsi')
      if (!await wait(() => window.google?.accounts?.id)) { spot.textContent = '구글 로그인 버튼을 불러오지 못했어요. 새로고침해 주세요.'; return }
      google.accounts.id.initialize({client_id: GOOGLE_CLIENT_ID, callback: async res => {
        try {
          const r = await (await client()).auth.signInWithIdToken({provider: 'google', token: res.credential})
          if (r.error) throw r.error
          me = null
          if (await loadUser()) changed()
        } catch (e) { notice('로그인하지 못했어요. ' + (e.message || e)) }
        done()
      }})
      google.accounts.id.renderButton(spot, {theme: 'filled_black', size: 'large', text: 'signin_with', locale: 'ko', shape: 'pill'})
    })()
  })
}
export async function signOut() {
  await pushProgress().catch(() => {})
  await (await client()).auth.signOut({scope: 'local'}).catch(() => {})
  window.google?.accounts?.id?.disableAutoSelect?.()
  me = null
  changed()
}

/* ---------- 공부 글과 문제 (우리가 새로 쓴 것이라 공개 파일) ---------- */
const files = {}
const load = name => files[name] ||= fetch(new URL(`../data/${name}.json?v=${DATA_VER}`, import.meta.url)).then(r => {
  if (!r.ok) throw Error('공부 자료를 열 수 없어요. 새로고침해 주세요.')
  return r.json()
}).catch(e => { delete files[name]; throw e })
export const loadUnits = () => load('units')
export const loadMocks = () => load('mocks')          // [{id:'m01', q:[문항 id 40개]}]
let qmap
export async function loadQuestions() {               // Map(id → 문항)
  return qmap ||= new Map((await load('questions')).map(q => [q.id, q]))
}

/* ---------- 학습 상태: 이 기기에 먼저, 서버에는 잠시 뒤 → 다른 기기에서도 이어서 ---------- */
const pkey = () => 'progress_' + me.email
const BLANK = {date: '', plan: 0, read: {}, srs: {}, wrong: {}, stat: {}, done: {}, exam: null, streak: {best: 0, days: []}}
function full(p) {
  const out = structuredClone(BLANK)
  for (const [k, v] of Object.entries(p || {})) out[k] = v && out[k] && typeof v === 'object' && !Array.isArray(v) ? {...out[k], ...v} : v ?? out[k]
  return out
}
let progressMem, pushT, pushing            // 로그인 전에는 메모리에만 (함께 쓰는 기기에 남지 않게)
export async function saveProgress(p) {
  progressMem = structuredClone(p)
  if (!me) return
  put(pkey(), {p: progressMem, at: new Date().toISOString(), dirty: true})
  clearTimeout(pushT)
  pushT = setTimeout(() => pushProgress().catch(e => console.warn(e)), 1500)
}
async function pushProgress() {
  clearTimeout(pushT)
  while (pushing) await pushing
  const local = me && get(pkey(), null)
  if (!local?.dirty) return
  pushing = (async () => {
    const r = await (await client()).from('ce_progress').upsert({email: me.email, data: local.p, updated_at: local.at}, {onConflict: 'user_id'})
    if (r.error) throw r.error
    const cur = get(pkey(), null)
    if (cur?.at === local.at) put(pkey(), {...cur, dirty: false})
  })().finally(() => { pushing = null })
  await pushing
}
let loading
export async function loadProgress() {
  if (!progressMem) {
    if (me) await (loading ||= fetchProgress().finally(() => { loading = null }))
    progressMem ||= full(null)
  }
  return structuredClone(progressMem)
}
async function fetchProgress() {
  const who = me.email, local = get(pkey(), null)
  let p = local?.p
  try {
    const r = await (await client()).from('ce_progress').select('data,updated_at').eq('email', who).maybeSingle()
    if (r.error) throw r.error
    if (me?.email !== who) return
    if (r.data && (!local || Date.parse(r.data.updated_at) > Date.parse(local.at))) { p = r.data.data; put(pkey(), {p, at: r.data.updated_at}) }
    else if (local?.dirty) pushProgress().catch(e => console.warn(e))
  } catch (e) { console.warn(e) }
  if (me?.email === who) progressMem ||= full(p)
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') return pushProgress().catch(() => {})
  if (me && !get(pkey(), null)?.dirty) progressMem = null   // 다른 기기에서 공부했을 수 있으니 다음 화면에서 다시 읽어요
})
window.addEventListener('online', () => { pushProgress().catch(() => {}); flushAttempts() })

/* ---------- 응시 기록 (보내지 못하면 이 기기에 두었다가 다시 보내요) ---------- */
const akey = () => 'attempts_' + me.email
const okey = () => 'outbox_' + me.email
export async function saveAttempt(a) {
  if (!me) throw Error('로그인이 필요해요.')
  const row = {mode: 'practice', answers: [], ...a, id: String(a.id || crypto.randomUUID()), at: a.at || new Date().toISOString()}
  put(akey(), [row, ...get(akey(), []).filter(x => x.id !== row.id)].slice(0, 60))
  put(okey(), [...get(okey(), []).filter(x => x.id !== row.id), row])
  await flushAttempts()
  return row
}
let flushing
function flushAttempts() {
  if (!me || flushing || navigator.onLine === false) return flushing
  return flushing = (async () => {
    const c = await client(), int = v => Number.isFinite(+v) && v !== null && v !== '' ? Math.round(+v) : null
    for (const a of get(okey(), [])) {
      const {id, mode, paper, score, s1, s2, pass, total, correct, ...data} = a
      const r = await c.from('ce_attempts').insert({id, email: me.email, mode: mode || 'practice', paper: paper || null,
        score: int(score), s1: int(s1), s2: int(s2), pass: pass ?? null, total: int(total), correct: int(correct), data})
      if (r.error && r.error.code !== '23505') { console.warn(r.error); notice('기록은 이 기기에 저장했어요. 인터넷이 연결되면 서버로 다시 보낼게요.'); break }
      put(okey(), get(okey(), []).filter(x => x.id !== id))
    }
  })().catch(e => console.warn(e)).finally(() => { flushing = null })
}
const toAttempt = x => ({...x.data, id: x.id, mode: x.mode, paper: x.paper, score: x.score, s1: x.s1, s2: x.s2, pass: x.pass, total: x.total, correct: x.correct, at: x.data?.at || x.created_at})
export async function myAttempts() {
  if (!me) return []
  const local = get(akey(), [])
  try {
    const c = await client()
    const server = (await allRows(() => c.from('ce_attempts').select('*').eq('email', me.email).order('created_at', {ascending: false}))).map(toAttempt)
    const ids = new Set(server.map(x => x.id)), waiting = new Set(get(okey(), []).map(x => x.id))
    const merged = [...server, ...local.filter(x => !ids.has(x.id) && waiting.has(x.id))].sort((a, b) => String(b.at).localeCompare(String(a.at)))
    put(akey(), merged.slice(0, 60))
    return merged
  } catch (e) { console.warn(e); return local }
}

/* ---------- 교사 ---------- */
let rosterCache
async function roster() {
  if (rosterCache) return rosterCache
  const c = await client()
  const rows = await allRows(() => c.from('roster').select('email,name,grade,class_no,student_no').order('email')).catch(() => [])
  return rosterCache = new Map(rows.map(u => [String(u.email).toLowerCase(), u]))
}
const admin = () => { if (!me?.isAdmin) throw Error('교사 계정이 필요해요.') }
const who = (people, email) => {
  const e = String(email).toLowerCase(), u = people.get(e) || {}
  return {email: e, name: u.name || e, grade: u.grade ?? '', classNo: u.class_no ?? '', studentNo: u.student_no ?? ''}
}
export const teacher = {
  async people() { admin(); return [...(await roster()).values()].map(u => who(new Map([[String(u.email).toLowerCase(), u]]), u.email)) },
  async attempts() {
    admin()
    const c = await client()
    const [people, rows] = await Promise.all([roster(), allRows(() => c.from('ce_attempts').select('*').order('created_at', {ascending: false}))])
    return rows.map(x => ({...toAttempt(x), ...who(people, x.email)}))
  },
  async progress() {
    admin()
    const c = await client()
    const [people, rows] = await Promise.all([roster(), allRows(() => c.from('ce_progress').select('email,data,updated_at').order('email'))])
    return rows.map(x => ({...who(people, x.email), data: full(x.data), at: x.updated_at}))
  },
  async getSettings() {
    const r = await (await client()).from('ce_settings').select('key,value')
    if (r.error) throw r.error
    const s = Object.fromEntries(r.data.map(x => [x.key, x.value]))
    return {appOpen: s.open !== false, allowExternalAccounts: s.allow_external === true}
  },
  async saveSettings(s) {
    admin()
    const r = await (await client()).from('ce_settings').upsert([{key: 'open', value: !!s.appOpen}, {key: 'allow_external', value: !!s.allowExternalAccounts}])
    if (r.error) { notice('설정을 저장하지 못했어요.'); throw r.error }
    return {appOpen: !!s.appOpen, allowExternalAccounts: !!s.allowExternalAccounts}
  }
}
