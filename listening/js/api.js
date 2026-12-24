/* MY Listening: 로그인 · 문제 파일 · 기록 저장 (Claude, 2026-12-24)
 * 화면 코드(app.js 등)는 이 파일의 내보내기만 써요. 표는 supabase_ln.sql */
const GOOGLE_CLIENT_ID = '359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com'
const SB_URL = 'https://jkxdhyvnrvsiokbbbjtu.supabase.co'
const SB_KEY = 'sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF' // 공개 키
const VER = new URL(import.meta.url).searchParams.get('v') || '1'

const get = (k, d) => { try { return JSON.parse(localStorage.getItem('ln_' + k)) ?? d } catch { return d } }
const put = (k, v) => { try { v == null ? localStorage.removeItem('ln_' + k) : localStorage.setItem('ln_' + k, JSON.stringify(v)) } catch {} }
export const pref = {get: k => get('pref_' + k, null), set: (k, v) => put('pref_' + k, v)}

const wait = async (test, ms = 12000) => { const t = Date.now(); while (!test()) { if (Date.now() - t > ms) return false; await new Promise(r => setTimeout(r, 120)) } return true }
let sb
async function client() {
  if (sb) return sb
  if (!await wait(() => window.supabase)) throw Error('서버 프로그램을 불러오지 못했어요. 새로고침해 주세요.')
  return sb = window.supabase.createClient(SB_URL, SB_KEY, {auth: {persistSession: true, autoRefreshToken: true}})
}
const must = r => { if (r.error) throw r.error; return r.data }

/* ---------- 로그인 ---------- */
let me = null, why = ''
export const user = () => me          // {email, name, grade, classNo, studentNo, isAdmin, past} 또는 null
export const deniedReason = () => why
export async function restore() {
  const c = await client(), {data: {session} = {}} = await c.auth.getSession()
  if (!session) return me = null
  const d = must(await c.rpc('ln_me')) || {}
  if (!d.can) {
    const school = /@smy\.ms\.kr$/i.test(d.email || '')
    why = school ? '지금은 선생님이 앱을 닫아 두었어요.' : `학교 계정(@smy.ms.kr)으로 로그인해 주세요. 지금 계정: ${d.email}`
    if (!school) await c.auth.signOut({scope: 'local'}).catch(() => {})
    return me = null
  }
  why = ''
  me = {email: d.email, name: d.name || '', grade: d.grade ?? null, classNo: d.class_no ?? null, studentNo: d.student_no ?? null, isAdmin: d.admin === true, past: d.past === true}
  flush()
  return me
}
export async function loginButton(slot, done) {
  if (!await wait(() => window.google?.accounts?.id)) { slot.textContent = '구글 로그인 버튼을 불러오지 못했어요. 새로고침해 주세요.'; return }
  google.accounts.id.initialize({client_id: GOOGLE_CLIENT_ID, callback: async res => {
    try { must(await (await client()).auth.signInWithIdToken({provider: 'google', token: res.credential})); await restore() }
    catch (e) { why = '로그인하지 못했어요. ' + (e.message || e) }
    done(me)
  }})
  google.accounts.id.renderButton(slot, {theme: 'filled_blue', size: 'large', text: 'signin_with', locale: 'ko', shape: 'pill'})
}
export async function logout() {
  await flush().catch(() => {})
  await (await client()).auth.signOut({scope: 'local'}).catch(() => {})
  window.google?.accounts?.id?.disableAutoSelect?.()
  me = null; mine = null
}

/* ---------- 문제 ---------- */
const files = {}
const load = f => files[f] ||= fetch(`data/${f}.json?v=${VER}`).then(r => { if (!r.ok) throw Error('문제를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.'); return r.json() }).catch(e => { delete files[f]; throw e })
export const types = () => load('types')              // 유형 정리
export const items = lv => load(lv)                    // 한 단계의 모든 문항
export const audioUrl = item => item.au ? `audio/${item.lv}/${item.id}.mp3?v=${item.au}` : null

/* ---------- 기록 ---------- */
let mine = null
const qkey = () => 'queue_' + (me?.email || '')
export async function saveResult({lv, kind, key, total, correct, secs, detail}) {
  if (!me) return false
  const row = {id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), email: me.email, lv, kind, key, total, correct, secs: Math.round(secs || 0), detail, created_at: new Date().toISOString()}
  put(qkey(), [...get(qkey(), []), row])
  mine?.unshift(row)
  return flush().then(() => true, () => false)         // false: 이 기기에 두었다가 다음에 보내요
}
let sending
async function flush() {
  if (sending) return sending
  return sending = (async () => {
    const k = qkey(), q = get(k, [])
    if (!me || !q.length) return
    const c = await client()
    for (const row of q) {
      const r = await c.from('ln_results').insert(row)
      if (r.error && r.error.code !== '23505') throw r.error
      put(k, get(k, []).filter(x => x.id !== row.id))
    }
  })().finally(() => { sending = null })
}
addEventListener('online', () => flush().catch(() => {}))
export async function myResults() {                    // 최근 것부터 300개
  if (!me) return []
  if (mine) return mine
  const wait4 = get(qkey(), [])
  const got = must(await (await client()).from('ln_results').select('id,lv,kind,key,total,correct,secs,detail,created_at').eq('email', me.email).order('created_at', {ascending: false}).limit(300))
  return mine = [...wait4.filter(w => !got.some(g => g.id === w.id)).reverse(), ...got]
}

/* ---------- 기출 ---------- */
let papers
export async function pastPapers(lv) {
  papers ||= must(await (await client()).from('ln_papers').select('*').order('sort', {ascending: false}))
  return papers.filter(p => p.lv === lv || (p.lv === 'h' && lv[0] === 'h'))   // 'h' = 고등 모두
}
export async function pageUrls(paper) {                 // 문제지 그림 주소 (1시간)
  if (!paper.data.pages?.length) return []
  return must(await (await client()).storage.from('ln-exam').createSignedUrls(paper.data.pages, 3600)).map(x => x.signedUrl)
}
export const gradePast = async (id, answers) => must(await (await client()).rpc('ln_grade', {p_id: id, p_ans: answers.map(x => x || 0)}))

/* ---------- 교사 ---------- */
async function all(make) { const out = []; for (let i = 0; ; i += 1000) { const d = must(await make().range(i, i + 999)); out.push(...d); if (d.length < 1000) return out } }
export const teacher = {
  async results(days = 30) {
    const c = await client(), since = new Date(Date.now() - days * 864e5).toISOString()
    return all(() => c.from('ln_results').select('id,email,lv,kind,key,total,correct,secs,detail,created_at').gte('created_at', since).order('created_at', {ascending: false}).order('id'))
  },
  async roster() { const c = await client(); return all(() => c.from('roster').select('email,name,grade,class_no,student_no').order('email')) },
  async settings() { return Object.fromEntries(must(await (await client()).from('ln_settings').select('key,value')).map(x => [x.key, x.value])) },
  async setSetting(key, value) { must(await (await client()).from('ln_settings').upsert({key, value})) }
}
