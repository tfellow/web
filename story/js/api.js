/* MY Story Choice: 로그인 · 이야기 파일 · 저장 (Claude, 2026-12-24). 표는 supabase_sy.sql */
const GOOGLE_CLIENT_ID = '359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com'
const SB_URL = 'https://jkxdhyvnrvsiokbbbjtu.supabase.co'
const SB_KEY = 'sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF' // 공개 키
const VER = new URL(import.meta.url).searchParams.get('v') || '1'

const get = (k, d) => { try { return JSON.parse(localStorage.getItem('sy_' + k)) ?? d } catch { return d } }
const put = (k, v) => { try { v == null ? localStorage.removeItem('sy_' + k) : localStorage.setItem('sy_' + k, JSON.stringify(v)) } catch {} }
export const pref = {get: (k, d) => get('pref_' + k, d), set: (k, v) => put('pref_' + k, v)}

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
export const user = () => me
export const deniedReason = () => why
export async function restore() {
  const c = await client(), {data: {session} = {}} = await c.auth.getSession()
  if (!session) return me = null
  const d = must(await c.rpc('sy_me')) || {}
  if (!d.can) {
    const school = /@smy\.ms\.kr$/i.test(d.email || '')
    why = school ? '지금은 선생님이 앱을 닫아 두었어요.' : `학교 계정(@smy.ms.kr)으로 로그인해 주세요. 지금 계정: ${d.email}`
    if (!school) await c.auth.signOut({scope: 'local'}).catch(() => {})
    return me = null
  }
  why = ''
  me = {id: session.user.id, email: d.email, name: d.name || '', grade: d.grade ?? null, classNo: d.class_no ?? null, studentNo: d.student_no ?? null, isAdmin: d.admin === true}
  flush().catch(() => {})
  return me
}
export async function loginButton(slot, done) {
  if (!await wait(() => window.google?.accounts?.id)) { slot.textContent = '구글 로그인 버튼을 불러오지 못했어요. 새로고침해 주세요.'; return }
  google.accounts.id.initialize({client_id: GOOGLE_CLIENT_ID, callback: async res => {
    try { must(await (await client()).auth.signInWithIdToken({provider: 'google', token: res.credential})); await restore() }
    catch (e) { why = '로그인하지 못했어요. ' + (e.message || e) }
    done(me)
  }})
  google.accounts.id.renderButton(slot, {theme: 'filled_black', size: 'large', text: 'signin_with', locale: 'ko', shape: 'pill'})
}
export async function logout() {
  await flush().catch(() => {})
  await (await client()).auth.signOut({scope: 'local'}).catch(() => {})
  window.google?.accounts?.id?.disableAutoSelect?.()
  me = null
}

/* ---------- 이야기 ---------- */
export const story = id => fetch(`data/${id}.json?v=${VER}`).then(r => { if (!r.ok) throw Error('이야기를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.'); return r.json() })

/* ---------- 읽던 자리 (기기에 바로, 서버에는 잠시 모아서) ---------- */
const skey = id => `save_${me.email}_${id}`
export async function loadSave(id) {
  const here = get(skey(id), null)
  try {
    const there = must(await (await client()).from('sy_saves').select('data').eq('story', id).eq('user_id', me.id).maybeSingle())?.data
    if (!here || !there) return here || there || null
    const [a, b] = (there.at || 0) > (here.at || 0) ? [there, here] : [here, there]      // 새것이 바탕, 모은 것은 합쳐요
    for (const k of ['ends', 'read', 'solved']) a[k] = [...new Set([...(a[k] || []), ...(b[k] || [])])]
    return a
  } catch (e) { if (!here) throw e }
  return here
}
let dirty = {}, timer
export function putSave(id, data) {
  data.at = Date.now(); put(skey(id), data)
  dirty[id] = data; clearTimeout(timer); timer = setTimeout(() => flush().catch(() => {}), 2500)
}

/* ---------- 결말 기록 ---------- */
const qkey = () => 'queue_' + (me?.email || '')
export function saveRun(run) { put(qkey(), [...get(qkey(), []), {op: 'insert', row: {...run, email: me.email, created_at: new Date().toISOString()}}]); return flush().then(() => true, () => false) }
export function updateRun(id, part) { put(qkey(), [...get(qkey(), []), {op: 'update', id, part}]); return flush().then(() => true, () => false) }
let sending
function flush() {
  if (sending) return sending
  return sending = (async () => {
    if (!me) return
    const c = await client()
    for (const id of Object.keys(dirty)) {
      const d = dirty[id]
      must(await c.from('sy_saves').upsert({user_id: me.id, story: id, data: d, updated_at: new Date().toISOString()}, {onConflict: 'user_id,story'}))
      if (dirty[id] === d) delete dirty[id]
    }
    for (let q; (q = get(qkey(), [])).length;) {
      const j = q[0]
      const r = j.op === 'insert' ? await c.from('sy_runs').insert(j.row) : await c.from('sy_runs').update(j.part).eq('id', j.id).eq('user_id', me.id)
      if (r.error && r.error.code !== '23505') throw r.error
      put(qkey(), get(qkey(), []).slice(1))
    }
  })().finally(() => { sending = null })
}
addEventListener('online', () => flush().catch(() => {}))
document.addEventListener('visibilitychange', () => { if (document.hidden) flush().catch(() => {}) })
export const stats = async id => must(await (await client()).rpc('sy_stats', {p_story: id}))

/* ---------- 교사 ---------- */
async function all(make) { const out = []; for (let i = 0; ; i += 1000) { const d = must(await make().range(i, i + 999)); out.push(...d); if (d.length < 1000) return out } }
export const teacher = {
  async runs(id) { const c = await client(); return all(() => c.from('sy_runs').select('id,email,level,ending,picks,words,secs,q_total,q_correct,q_detail,note,created_at').eq('story', id).order('created_at', {ascending: false}).order('id')) },
  async roster() { const c = await client(); return all(() => c.from('roster').select('email,name,grade,class_no,student_no').order('email')) },
  async settings() { return Object.fromEntries(must(await (await client()).from('sy_settings').select('key,value')).map(x => [x.key, x.value])) },
  async setSetting(key, value) { must(await (await client()).from('sy_settings').upsert({key, value})) }
}
