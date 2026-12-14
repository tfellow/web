/* MY Vocab Test — 로그인 · 저장 · 교사 조회 (Claude, 2026-12-14)
 * 다른 MYeVerse 앱과 같은 Supabase 프로젝트·같은 Google 로그인(GIS → signInWithIdToken)·같은 교사(is_admin)·같은 명단(roster).
 * 화면 코드(Codex)는 이 파일의 내보내기만 써요: getUser signIn signOut loadBank getSettings saveSettings canStart
 *   saveProgress loadProgress saveResult myResults teacher.{results,itemStats,remove,unlock}
 * 표(supabase_vt.sql): vt_settings(교사 설정) · vt_progress(푸는 중인 시험, 학생 1명 = 1행) · vt_results(끝낸 시험 1번 = 1행)
 */
import {pool} from './engine.js'

const GOOGLE_CLIENT_ID = '359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com'
const SB_URL = 'https://jkxdhyvnrvsiokbbbjtu.supabase.co'
const SB_KEY = 'sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF'

const get = (k, d) => { try { return JSON.parse(localStorage.getItem('vt_' + k)) ?? d } catch { return d } }
const put = (k, v) => { try { v == null ? localStorage.removeItem('vt_' + k) : localStorage.setItem('vt_' + k, JSON.stringify(v)) } catch {} }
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
  let el = document.getElementById('vt-notice')
  if (!el) { el = document.createElement('div'); el.id = 'vt-notice'; el.setAttribute('role', 'status'); document.body.appendChild(el) }
  el.textContent = msg; el.classList.add('show'); clearTimeout(notice.t)
  notice.t = setTimeout(() => el.classList.remove('show'), 6000)
}
if (typeof document !== 'undefined') {
  const st = document.createElement('style')
  st.textContent = `.vt-login{position:fixed;inset:0;z-index:50;display:grid;place-items:center;padding:20px;background:rgba(6,8,25,.72);backdrop-filter:blur(6px)}
.vt-login-card{width:min(100%,380px);padding:28px 24px;border-radius:22px;background:#171c3d;border:1px solid rgba(255,255,255,.14);color:#f4f1ff;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.45);word-break:keep-all}
.vt-login-card h2{margin:0 0 8px;font-size:1.35rem}.vt-login-card p{margin:0 0 18px;color:#c9c5e8;line-height:1.55}
.vt-login-card .vt-err{color:#ffb4a8}#vt-gsi{display:flex;justify-content:center;min-height:44px;margin-bottom:14px}
.vt-cancel{min-height:44px;padding:0 22px;border-radius:999px;border:1px solid rgba(255,255,255,.25);background:transparent;color:inherit;font:inherit;cursor:pointer}
#vt-notice{position:fixed;left:50%;bottom:22px;z-index:60;max-width:min(92vw,520px);padding:12px 18px;border-radius:14px;background:#2a2457;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.4);transform:translate(-50%,140%);opacity:0;transition:.25s;word-break:keep-all;text-align:center}
#vt-notice.show{transform:translate(-50%,0);opacity:1}`
  document.head.appendChild(st)
}

/* ---------- 로그인 ---------- */
let me = null, denied = ''
export async function getUser() {
  if (me) return me
  const c = await client()
  const r = await c.auth.getSession()
  const session = r.data && r.data.session
  if (!session) return null
  const info = await c.rpc('vt_me')
  if (info.error) { console.warn(info.error); notice('정보를 불러오지 못했어요. 잠시 후 다시 열어 주세요.'); return null }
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
  flushResults()
  return me
}
export function signIn() {
  return new Promise(resolve => {
    document.querySelector('.vt-login')?.remove()
    const box = document.createElement('div')
    box.className = 'vt-login'
    box.innerHTML = `<div class="vt-login-card" role="dialog" aria-modal="true" aria-label="로그인">
      <h2>로그인</h2><p>학교 구글 계정(@smy.ms.kr)으로 로그인하세요.</p>
      ${denied ? '<p class="vt-err"></p>' : ''}
      <div id="vt-gsi"></div><button type="button" class="vt-cancel">닫기</button></div>`
    if (denied) box.querySelector('.vt-err').textContent = denied
    document.body.appendChild(box)
    const done = () => { box.remove(); resolve(me) }
    box.querySelector('.vt-cancel').onclick = done
    ;(async () => {
      if (!await wait(() => window.google?.accounts?.id)) { box.querySelector('#vt-gsi').textContent = '구글 로그인 버튼을 불러오지 못했어요. 새로고침해 주세요.'; return }
      google.accounts.id.initialize({client_id: GOOGLE_CLIENT_ID, callback: async res => {
        try {
          const r = await (await client()).auth.signInWithIdToken({provider: 'google', token: res.credential})
          if (r.error) throw r.error
          me = null
          await getUser()
        } catch (e) { notice('로그인하지 못했어요. ' + (e.message || e)) }
        done()
      }})
      google.accounts.id.renderButton(box.querySelector('#vt-gsi'), {theme: 'filled_blue', size: 'large', text: 'signin_with', locale: 'ko', shape: 'pill'})
    })()
  })
}
export async function signOut() {
  await pushProgress().catch(() => {})
  await (await client()).auth.signOut({scope: 'local'}).catch(() => {})
  me = null
}

/* ---------- 교사 설정 (vt_settings: open, retake_days, allow_external, disabled_items, unlock[교사만 읽음]) ---------- */
export async function getSettings() {
  const r = await (await client()).from('vt_settings').select('key,value')
  if (r.error) throw r.error
  const s = Object.fromEntries(r.data.map(x => [x.key, x.value]))
  return {open: s.open !== false, retakeDays: Number(s.retake_days ?? 14), allowExternal: s.allow_external === true,
    disabledItems: Array.isArray(s.disabled_items) ? s.disabled_items : [], unlock: s.unlock && typeof s.unlock === 'object' ? s.unlock : {}}
}
export async function saveSettings(s) {
  const rows = [['open', !!s.open], ['retake_days', Number(s.retakeDays) || 0], ['allow_external', !!s.allowExternal],
    ['disabled_items', s.disabledItems || []], ['unlock', s.unlock || {}]].map(([key, value]) => ({key, value}))
  const r = await (await client()).from('vt_settings').upsert(rows)
  if (r.error) { notice('설정을 서버에 저장하지 못했어요.'); throw r.error }
}

/* ---------- 문항 ---------- */
let source
async function raw() {
  if (!source) {
    const res = await fetch(new URL('../data/bank.json?v=2', import.meta.url))
    if (!res.ok) throw Error('문항 파일을 열 수 없어요. 새로고침해 주세요.')
    source = await res.json()
  }
  return source
}
export async function loadBank() {
  const bank = structuredClone(await raw())
  let off = []
  try { off = (await getSettings()).disabledItems } catch (e) { console.warn(e) }
  for (const x of bank.words) for (const t of ['m', 'c']) {
    if (off.includes(x.id + '-' + t)) { if (t === 'm') x.reviewExample = x.m.ex; delete x[t] }
  }
  return bank
}

/* ---------- 응시 가능 여부 (재응시 간격·교사 허용은 서버가 판단) ---------- */
export async function canStart() {
  if (!me || me.isAdmin) return {ok: false, nextAt: null}
  const r = await (await client()).rpc('vt_can_start')
  if (r.error) { console.warn(r.error); return {ok: false, nextAt: null} }
  return {ok: r.data?.ok === true, nextAt: r.data?.next_at || null}
}

/* ---------- 푸는 중인 시험 (이 기기에 먼저, 서버에는 잠시 뒤 → 다른 기기에서도 이어 풀기) ---------- */
const pkey = () => 'progress_' + me.email
let pushT, pushing
export async function saveProgress(p) {
  if (!me) return
  put(pkey(), p == null ? null : {p, at: new Date().toISOString()})
  clearTimeout(pushT)
  if (p == null) {
    const r = await (await client()).from('vt_progress').delete().eq('email', me.email)
    if (r.error) console.warn(r.error)
    return
  }
  pushT = setTimeout(() => pushProgress().catch(e => console.warn(e)), 1200)
}
async function pushProgress() {
  clearTimeout(pushT)
  while (pushing) await pushing
  const local = me && get(pkey(), null)
  if (!local) return
  pushing = (async () => {
    const r = await (await client()).from('vt_progress').upsert({email: me.email, data: local.p, updated_at: local.at}, {onConflict: 'user_id'})
    if (r.error) throw r.error
  })().finally(() => { pushing = null })
  await pushing
}
export async function loadProgress() {
  if (!me) return null
  const local = get(pkey(), null)
  try {
    const r = await (await client()).from('vt_progress').select('data,updated_at').eq('email', me.email).maybeSingle()
    if (r.error) throw r.error
    if (r.data && (!local || Date.parse(r.data.updated_at) > Date.parse(local.at))) { put(pkey(), {p: r.data.data, at: r.data.updated_at}); return r.data.data }
  } catch (e) { console.warn(e) }
  return local?.p ?? null
}
if (typeof window !== 'undefined') {
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') pushProgress().catch(() => {}) })
  window.addEventListener('online', () => { pushProgress().catch(() => {}); flushResults() })
}

/* ---------- 결과 (vt_results). 보내지 못하면 이 기기에 두었다가 다시 보내요 ---------- */
const rkey = () => 'results_' + me.email
const okey = () => 'outbox_' + me.email
const mine = r => ({...r, email: me.email, name: me.name, grade: me.grade ?? r.grade, classNo: me.classNo, studentNo: me.studentNo, isAdmin: false})
export async function saveResult(r) {
  if (!me || me.isAdmin) throw Error('학생 계정으로만 응시할 수 있어요.')
  put(rkey(), [r, ...get(rkey(), []).filter(x => x.id !== r.id)])
  put(okey(), [...get(okey(), []).filter(x => x.id !== r.id), r])
  await flushResults()
  await saveProgress(null).catch(e => console.warn(e))
}
let flushing
async function flushResults() {
  if (!me || me.isAdmin || flushing || navigator.onLine === false) return flushing
  flushing = (async () => {
    const c = await client()
    for (const r of get(okey(), [])) {
      const res = await c.from('vt_results').insert({id: String(r.id), email: me.email, size: Math.round(r.size || 0), cefr: r.cefr || null, data: r})
      if (res.error && res.error.code !== '23505') {
        console.warn(res.error)
        if (/VT_(CLOSED|COOLDOWN)/.test(res.error.message || '')) notice('결과는 이 기기에 저장했어요. 서버 저장은 선생님 설정 때문에 되지 않았어요.')
        else notice('결과를 서버에 보내지 못했어요. 인터넷이 연결되면 다시 보낼게요.')
        break
      }
      put(okey(), get(okey(), []).filter(x => x.id !== r.id))
    }
  })().catch(e => console.warn(e)).finally(() => { flushing = null })
  return flushing
}
export async function myResults() {
  if (!me) return []
  const local = get(rkey(), [])
  try {
    const rows = await allRows(async () => (await client()).from('vt_results').select('id,data,created_at').eq('email', me.email).order('created_at', {ascending: false}))
    const server = rows.map(x => ({...x.data, id: x.id}))
    const ids = new Set(server.map(x => x.id))
    const merged = [...server, ...local.filter(x => !ids.has(x.id))]
    put(rkey(), merged.slice(0, 30))
    return merged.map(mine).sort((a, b) => String(b.finishedAt).localeCompare(String(a.finishedAt)))
  } catch (e) { console.warn(e); return local.map(mine) }
}

/* ---------- 교사 ---------- */
let rosterCache
async function roster() {
  if (rosterCache) return rosterCache
  const c = await client()
  const rows = await allRows(() => c.from('roster').select('email,name,grade,class_no,student_no').order('email')).catch(() => [])
  return rosterCache = new Map(rows.map(u => [String(u.email).toLowerCase(), u]))
}
const kst = s => new Date(s).toLocaleDateString('sv-SE', {timeZone: 'Asia/Seoul'})
async function results({grade, classNo, from, to} = {}) {
  if (!me?.isAdmin) throw Error('교사 계정이 필요해요.')
  const c = await client()
  const [people, rows] = await Promise.all([roster(), allRows(() => c.from('vt_results').select('id,email,data,created_at').order('created_at'))])
  return rows.map(x => {
    const u = people.get(x.email.toLowerCase()) || {}
    return {...x.data, id: x.id, email: x.email.toLowerCase(), name: u.name || x.email, grade: u.grade ?? x.data?.grade ?? '', classNo: u.class_no ?? '',
      studentNo: u.student_no ?? '', isAdmin: false}
  }).filter(r => (!grade || r.grade == grade) && (!classNo || r.classNo == classNo)
    && (!from || kst(r.finishedAt || 0) >= from) && (!to || kst(r.finishedAt || 0) <= to))
}
export const teacher = {
  results,
  async itemStats() {
    const map = new Map(pool(await raw()).map(({id, word, type}) => [id, {id, word, type, n: 0, ok: 0, idk: 0, theta: 0, ms: 0, groups: [[0, 0], [0, 0]]}]))
    for (const r of await results()) for (const a of r.answers || []) {
      const s = map.get(a.id)
      if (!s) continue
      s.n++; s.ok += +a.ok; s.idk += +a.idk; s.theta += r.theta; s.ms += a.ms
      const g = s.groups[+(r.theta >= -.5)]
      g[0]++; g[1] += +a.ok
    }
    return [...map.values()].map(s => {
      const [lo, hi] = s.groups
      return {...s, rate: s.ok / (s.n || 1), idkRate: s.idk / (s.n || 1), meanTheta: s.theta / (s.n || 1), meanMs: s.ms / (s.n || 1),
        flag: !!(lo[0] >= 10 && hi[0] >= 10 && hi[1] / hi[0] < lo[1] / lo[0])}
    })
  },
  // 응시 기록 1건 지우기 (관리자만, RLS vt_res_delete). 마지막 기록을 지우면 재응시 대기도 그만큼 풀려요
  async remove(id) {
    if (!me?.isAdmin) throw Error('교사 계정이 필요해요.')
    const r = await (await client()).from('vt_results').delete().eq('id', id).select('id')
    if (r.error) throw r.error
    if (!r.data?.length) throw Error('기록을 지우지 못했어요. 이미 지워졌는지 확인해 주세요.')
  },
  // 학생 이메일 또는 '학년-반' (예: 1-2) → 그 학생(들)이 지금 한 번 더 응시할 수 있어요
  async unlock(who) {
    if (!me?.isAdmin) throw Error('교사 계정이 필요해요.')
    const s = await getSettings(), now = new Date().toISOString(), people = await roster()
    const emails = who.includes('@') ? [who.toLowerCase()]
      : [...people.values()].filter(u => u.grade + '-' + u.class_no === who).map(u => String(u.email).toLowerCase())
    for (const e of emails) s.unlock[e] = now
    await saveSettings(s)
  }
}
