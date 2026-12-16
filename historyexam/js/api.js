/* MY History Exam — 로그인 · 문제 · 저장 (Claude, 2026-12-15)
 * 다른 MYeVerse 앱과 같은 Supabase 프로젝트·같은 Google 로그인(GIS → signInWithIdToken)·같은 교사(is_admin)·같은 명단(roster).
 * 화면 코드(Antigravity)는 이 파일의 내보내기만 써요. 표는 supabase_kh.sql:
 *   kh_settings · kh_papers · kh_questions(기출 글) · 저장소 kh-exam(기출 이미지, 비공개) · kh_progress · kh_attempts
 */
const GOOGLE_CLIENT_ID = '359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com'
const SB_URL = 'https://jkxdhyvnrvsiokbbbjtu.supabase.co'
const SB_KEY = 'sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF'
const DATA_VER = 2

const get = (k, d) => { try { return JSON.parse(localStorage.getItem('kh_' + k)) ?? d } catch { return d } }
const put = (k, v) => { try { v == null ? localStorage.removeItem('kh_' + k) : localStorage.setItem('kh_' + k, JSON.stringify(v)) } catch {} }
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
  let el = document.getElementById('kh-notice')
  if (!el) { el = document.createElement('div'); el.id = 'kh-notice'; el.setAttribute('role', 'status'); document.body.appendChild(el) }
  el.textContent = msg; el.classList.add('show'); clearTimeout(notice.t)
  notice.t = setTimeout(() => el.classList.remove('show'), 6000)
}
{
  const st = document.createElement('style')
  st.textContent = `.kh-login{position:fixed;inset:0;z-index:900;display:grid;place-items:center;padding:20px;background:rgba(12,24,22,.66);backdrop-filter:blur(5px)}
.kh-login-card{width:min(100%,380px);padding:28px 24px;border-radius:16px;background:#fff;color:#1d2a28;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.35);word-break:keep-all}
.kh-login-card h2{margin:0 0 8px;font-size:1.3rem}.kh-login-card p{margin:0 0 18px;color:#4a5a57;line-height:1.6}
.kh-login-card .kh-err{color:#a3301f}#kh-gsi{display:flex;justify-content:center;min-height:44px;margin-bottom:14px}
.kh-cancel{min-height:44px;padding:0 22px;border-radius:999px;border:1px solid #b9c6c3;background:transparent;color:inherit;font:inherit;cursor:pointer}
#kh-notice{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));z-index:950;width:max-content;max-width:min(92vw,520px);padding:12px 18px;border-radius:12px;background:#17302c;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.35);transform:translate(-50%,220%);opacity:0;transition:.25s;word-break:keep-all;text-align:center}
#kh-notice.show{transform:translate(-50%,0);opacity:1}@media (prefers-reduced-motion:reduce){#kh-notice{transition:none}}`
  document.head.appendChild(st)
}

/* ---------- 로그인 ---------- */
let me = null, denied = ''
const changed = () => { progressMem = null; papers = null; index = null; paperCache.clear(); window.dispatchEvent(new CustomEvent('khx:auth-change', {detail: me})) }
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
  const info = await c.rpc('kh_me')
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
    document.querySelector('.kh-login')?.remove()
    const box = document.createElement('div')
    box.className = 'kh-login'
    box.innerHTML = `<div class="kh-login-card" role="dialog" aria-modal="true" aria-label="로그인">
      <h2>로그인</h2><p>학교 구글 계정(@smy.ms.kr)으로 로그인하세요.</p><p class="kh-err" hidden></p>
      <div id="kh-gsi"></div><button type="button" class="kh-cancel">닫기</button></div>`
    if (denied) { const e = box.querySelector('.kh-err'); e.textContent = denied; e.hidden = false }
    document.body.appendChild(box)
    const done = () => { box.remove(); removeEventListener('keydown', esc); resolve(me) }
    const esc = e => { if (e.key === 'Escape') done() }
    addEventListener('keydown', esc)
    box.querySelector('.kh-cancel').onclick = done
    ;(async () => {
      const spot = box.querySelector('#kh-gsi')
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
  put('imgs', null)
  window.google?.accounts?.id?.disableAutoSelect?.()
  me = null
  changed()
}

/* ---------- 공부 자료 (우리가 쓴 글이라 공개 파일) ---------- */
let content
export function loadContent() {
  return content ||= Promise.all(['units', 'kings', 'heritage', 'compare', 'guide', 'schedule', 'stats'].map(async k => {
    const r = await fetch(new URL(`../data/${k}.json?v=${DATA_VER}`, import.meta.url))
    if (!r.ok) throw Error('공부 자료를 열 수 없어요. 새로고침해 주세요.')
    return [k, await r.json()]
  })).then(Object.fromEntries).catch(e => { content = null; throw e })
}

/* ---------- 기출문제 (로그인한 사람만) ---------- */
let papers
export async function loadPapers() {
  if (!me) return []
  if (papers) return papers
  const r = await (await client()).from('kh_papers').select('id,round,level,date,ready').order('date', {ascending: false})
  if (r.error) throw r.error
  return papers = r.data.map(p => ({...p, available: p.ready, hasCommentary: p.ready})).sort((a, b) => b.round - a.round || a.level.localeCompare(b.level))
}
// 비공개 이미지 주소: 6일짜리 주소를 이 기기에 두고 다시 써요 (같은 그림을 또 내려받지 않게)
const LIFE = 6 * 864e5
async function sign(rows) {
  const now = Date.now(), map = Object.fromEntries(Object.entries(get('imgs', {})).filter(([, v]) => v[1] > now + 36e5))
  const need = rows.filter(q => !map[q.id])
  const c = need.length && await client()
  for (let i = 0; i < need.length; i += 100) {
    const part = need.slice(i, i + 100), path = q => `${q.paper}/${String(q.n).padStart(2, '0')}.webp`
    const r = await c.storage.from('kh-exam').createSignedUrls(part.map(path), LIFE / 1000)
    if (r.error) throw r.error
    r.data.forEach((x, k) => { if (x.signedUrl) map[part[k].id] = [x.signedUrl, now + LIFE] })
  }
  if (need.length) put('imgs', map)
  return rows.map(q => ({...q.data, id: q.id, paper: q.paper, n: q.n, ans: q.ans, pts: q.pts, unit: q.unit, era: q.era, kind: q.kind, topic: q.topic,
    img: map[q.id]?.[0] || '', clues: q.data?.clues || [], opts: q.data?.opts || []}))
}
const cols = 'id,paper,n,ans,pts,unit,era,kind,topic,data'
const paperCache = new Map()
export async function loadPaper(id) {
  if (!paperCache.has(id)) {
    const [list, r] = await Promise.all([loadPapers(), (await client()).from('kh_questions').select(cols).eq('paper', id).order('n')])
    if (r.error) throw r.error
    const p = list.find(x => x.id === id)
    if (!p || !r.data.length) throw Error('이 회차는 아직 준비 중이에요.')
    paperCache.set(id, {...p, questions: await sign(r.data)})
  }
  return paperCache.get(id)
}
let index   // 문항 목록(가벼운 칸만) → 고른 뒤에 글과 그림을 가져와요
async function questionIndex() {
  const c = await client()
  return index ||= allRows(() => c.from('kh_questions').select('id,paper,n,unit,era,kind').order('id')).catch(e => { index = null; throw e })
}
export async function loadQuestions({unit, kind, era, level, ids, limit, shuffle} = {}) {
  const c = await client()
  const hit = (f, v) => !f || f.length === 0 || [].concat(f).includes(v)
  let want
  if (ids) want = ids.map(id => String(id).replace(/-0+(?=\d)/, '-'))
  else want = (await questionIndex()).filter(q => hit(unit, q.unit) && hit(kind, q.kind) && hit(era, q.era) && (!level || q.paper.endsWith(level)))
    .sort((a, b) => parseInt(b.paper) - parseInt(a.paper) || a.n - b.n).map(q => q.id)
  if (shuffle) for (let i = want.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [want[i], want[j]] = [want[j], want[i]] }
  want = want.slice(0, limit || (ids ? 200 : 50))   // 고르기 연습은 최근 문제부터 50개
  const rows = []
  for (let i = 0; i < want.length; i += 100) {
    const r = await c.from('kh_questions').select(cols).in('id', want.slice(i, i + 100))
    if (r.error) throw r.error
    rows.push(...r.data)
  }
  const by = new Map((await sign(rows)).map(q => [q.id, q]))
  return want.map(id => by.get(id)).filter(Boolean)
}

/* ---------- 학습 상태: 이 기기에 먼저, 서버에는 잠시 뒤 → 다른 기기에서도 이어서 ---------- */
const pkey = () => 'progress_' + me.email
const BLANK = {goal: {level: 'a', grade: 1}, plan: null, readUnits: {}, lastUnit: null, srs: {}, wrongNotes: {}, inProgressExam: null,
  streak: {count: 0, best: 0, lastDate: '', days: []}, daily: {date: '', memoDone: 0, unitDone: 0, quizDone: 0}, badges: {},
  memoStats: {oxBest: 0, timelineBest: 0, whoBest: 0, pairBest: 0}}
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
    const r = await (await client()).from('kh_progress').upsert({email: me.email, data: local.p, updated_at: local.at}, {onConflict: 'user_id'})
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
    const r = await (await client()).from('kh_progress').select('data,updated_at').eq('email', who).maybeSingle()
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
      const {id, mode, paper, level, score, grade, total, correct, ...data} = a
      const r = await c.from('kh_attempts').insert({id, email: me.email, mode: mode || 'practice', paper: paper || null, level: level || null,
        score: int(score), grade: int(grade) || null, total: int(total), correct: int(correct), data})
      if (r.error && r.error.code !== '23505') { console.warn(r.error); notice('기록은 이 기기에 저장했어요. 인터넷이 연결되면 서버로 다시 보낼게요.'); break }
      put(okey(), get(okey(), []).filter(x => x.id !== id))
    }
  })().catch(e => console.warn(e)).finally(() => { flushing = null })
}
const toAttempt = x => ({...x.data, id: x.id, mode: x.mode, paper: x.paper, level: x.level, score: x.score, grade: x.grade || 0, total: x.total, correct: x.correct, at: x.data?.at || x.created_at})
export async function myAttempts() {
  if (!me) return []
  const local = get(akey(), [])
  try {
    const c = await client()
    const server = (await allRows(() => c.from('kh_attempts').select('*').eq('email', me.email).order('created_at', {ascending: false}))).map(toAttempt)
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
// 교사 계정은 학생 현황·통계에서 빼요
let adminCache
async function notTeacher() {
  if (!adminCache) {
    const r = await (await client()).from('mg_admins').select('email')
    adminCache = new Set([me.email, ...(r.data || []).map(x => String(x.email).toLowerCase())])
  }
  return x => !adminCache.has(String(x.email).toLowerCase())
}
const admin = () => { if (!me?.isAdmin) throw Error('교사 계정이 필요해요.') }
const who = (people, email) => {
  const e = String(email).toLowerCase(), u = people.get(e) || {}
  return {email: e, studentEmail: e, name: u.name || e, studentName: u.name || e, gradeNo: u.grade ?? '', classNo: u.class_no ?? '', studentNo: u.student_no ?? ''}
}
export const teacher = {
  async attempts() {
    admin()
    const c = await client()
    const [people, ok, rows] = await Promise.all([roster(), notTeacher(), allRows(() => c.from('kh_attempts').select('*').order('created_at', {ascending: false}))])
    return rows.filter(ok).map(x => ({...toAttempt(x), ...who(people, x.email)}))
  },
  async progress() {
    admin()
    const c = await client()
    const [people, ok, rows] = await Promise.all([roster(), notTeacher(), allRows(() => c.from('kh_progress').select('email,data,updated_at').order('email'))])
    return rows.filter(ok).map(x => { const p = full(x.data)
      return {...who(people, x.email), data: p, readCount: Object.values(p.readUnits).filter(Boolean).length, streak: p.streak.count || 0, lastActive: p.streak.lastDate || ''} })
  },
  async getSettings() {
    const r = await (await client()).from('kh_settings').select('key,value')
    if (r.error) throw r.error
    const s = Object.fromEntries(r.data.map(x => [x.key, x.value]))
    return {appOpen: s.open !== false, allowExternalAccounts: s.allow_external === true}
  },
  async saveSettings(s) {
    admin()
    const r = await (await client()).from('kh_settings').upsert([{key: 'open', value: !!s.appOpen}, {key: 'allow_external', value: !!s.allowExternalAccounts}])
    if (r.error) { notice('설정을 저장하지 못했어요.'); throw r.error }
    return {appOpen: !!s.appOpen, allowExternalAccounts: !!s.allowExternalAccounts}
  },
  // 문제 올리기 (tools/upload.html 에서 씀): 회차·문항 글과 이미지
  async putPaper(p, questions) {
    admin()
    const c = await client()
    let r = await c.from('kh_papers').upsert({id: p.id, round: p.round, level: p.level, date: p.date, ready: !!p.ready})
    if (r.error) throw r.error
    r = await c.from('kh_questions').upsert(questions)
    if (r.error) throw r.error
  },
  async putImage(path, blob) {
    admin()
    const r = await (await client()).storage.from('kh-exam').upload(path, blob, {upsert: true, contentType: 'image/webp', cacheControl: '31536000'})
    if (r.error) throw r.error
  }
}
