/* MY Manito · 비밀 친구 — 진짜 서버 연결 (Claude, 2026-12-17)
 * 기본은 로그인이 없어서 함수 mn_*만 fetch로 불러요. 학교 계정 입장(선택)을 쓸 때만 supabase-js와 Google 버튼을 불러와요.
 * 짝·쪽지의 비밀은 모두 서버(supabase_mn.sql)가 지켜요. 이 파일은 받은 것을 그대로 전해 줄 뿐이에요.
 * 세션: 선생님 = sessionStorage(창을 닫으면 끝), 학생도 sessionStorage(함께 쓰는 태블릿에서 앞 학생으로 열리지 않게). 30분 잠금은 화면이 맡아요.
 */
const SB_URL = 'https://jkxdhyvnrvsiokbbbjtu.supabase.co'
const SB_KEY = 'sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF'
const GOOGLE_CLIENT_ID = '359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com'
const SB_STORE = 'sb-jkxdhyvnrvsiokbbbjtu-auth-token'   // 다른 MYeVerse 앱과 함께 쓰는 로그인
const T_KEY = 'mn_teacher_token', S_KEY = 'mn_student_token'

export class ApiError extends Error {
  constructor(code, message, retryAt) { super(message); this.name = 'ApiError'; this.code = code; if (retryAt) this.retryAt = retryAt }
}

const box = (store, key) => ({
  get() { try { return store().getItem(key) } catch { return this.mem || null } },
  set(v) { this.mem = v; try { v ? store().setItem(key, v) : store().removeItem(key) } catch {} }
})
const tTok = box(() => sessionStorage, T_KEY), sTok = box(() => sessionStorage, S_KEY)

const scripts = {}
const load = src => scripts[src] ??= new Promise((ok, no) => {
  const s = document.createElement('script'); s.src = src; s.async = true
  s.onload = ok; s.onerror = () => { delete scripts[src]; no(new ApiError('offline', '로그인 화면을 불러오지 못했어요. 다시 해 주세요.')) }
  document.head.append(s)
})
let sb
async function client() {
  if (sb) return sb
  await load('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js')
  return sb ??= window.supabase.createClient(SB_URL, SB_KEY, {auth: {persistSession: true, autoRefreshToken: true}})
}
// 로그인 흔적이 없으면 supabase-js도 부르지 않아요
async function jwt() {
  if (!sb) { try { if (!localStorage.getItem(SB_STORE)) return null } catch { return null } }
  try { return (await (await client()).auth.getSession()).data.session } catch { return null }
}

async function rpc(name, args, signed) {
  let res
  const ses = signed ? await jwt() : null
  try {
    res = await fetch(`${SB_URL}/rest/v1/rpc/${name}`, {
      method: 'POST', cache: 'no-store', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(15000),
      headers: {apikey: SB_KEY, 'Content-Type': 'application/json', ...(ses && {Authorization: 'Bearer ' + ses.access_token})}, body: JSON.stringify(args)
    })
  } catch { throw new ApiError('offline', '인터넷 연결을 확인하고 다시 해 주세요.') }
  const data = await res.json().catch(() => null)
  if (!res.ok || data == null) throw new ApiError('offline', '서버가 잠깐 쉬고 있어요. 조금 뒤에 다시 해 주세요.')
  if (data.error) throw new ApiError(data.error, data.message, data.retryAt)
  return data
}
async function call(fn, tok, op, p = {}, signed) {
  const t = tok.get()
  if (!t) throw new ApiError('expired', '다시 들어와 주세요.')
  try { return await rpc(fn, {p_token: t, p_op: op, p}, signed) }
  catch (e) { if (e.code === 'expired' && tok.get() === t) tok.set(null); throw e }
}
const T = (op, p) => call('mn_teacher', tTok, op, p), S = (op, p) => call('mn_student', sTok, op, p)

const SC = (op, p = {}) => rpc('mn_school', {p_op: op, p}, true)

export const school = {
  available: true,
  async user() {
    const s = await jwt()
    return s ? {email: s.user.email, ...await SC('me')} : null
  },
  async renderButton(el, onDone, onError) {
    try {
      const [c] = await Promise.all([client(), load('https://accounts.google.com/gsi/client')])
      google.accounts.id.initialize({client_id: GOOGLE_CLIENT_ID, callback: async res => {
        const r = await c.auth.signInWithIdToken({provider: 'google', token: res.credential}).catch(error => ({error}))
        if (r.error) return onError?.(new ApiError('offline', '로그인하지 못했어요. 다시 해 주세요.'))
        onDone?.(await school.user().catch(() => null))
      }})
      google.accounts.id.renderButton(el, {theme: 'outline', size: 'large', text: 'signin_with', locale: 'ko', shape: 'pill', width: 260})
    } catch (e) { onError?.(e instanceof ApiError ? e : new ApiError('offline', '로그인 화면을 불러오지 못했어요.')) }
  },
  async signOut() { if (await jwt()) await sb.auth.signOut({scope: 'local'}).catch(() => {}) },
  rooms: async () => (await SC('rooms')).rooms,
  classes: async () => (await SC('classes')).classes,
  roster: async (grade, classNo) => (await SC('roster', {grade, classNo})).students,
  myRooms: async () => (await SC('myRooms')).rooms
}

export const teacher = {
  async create(o) { const r = await rpc('mn_create', {p: o}, true); tTok.set(r.token); return {adminCode: r.adminCode} },
  async login(code, password) { const r = await rpc('mn_admin_login', {p_code: code, p_password: password}); tTok.set(r.token) },
  async logout() { try { await T('logout') } catch {} tTok.set(null) },
  async hasSession() { return !!tTok.get() },
  state: () => T('state'),
  updateRoom: patch => T('updateRoom', patch),
  addMembers: names => T('addMembers', {names}),
  renameMember: (id, name) => T('renameMember', {id, name}),
  removeMember: id => T('removeMember', {id}),
  setAvoid: pairs => T('setAvoid', {pairs}),
  saveDraw: ring => T('saveDraw', {ring}),
  addLate: (name, afterId) => T('addLate', {name, afterId}),
  async enterSchool(room) { tTok.set((await SC('adminEnter', {room})).token) },
  unlinkSchool: id => T('unlinkSchool', {id}),
  resetPin: id => T('resetPin', {id}),
  newCode: id => T('newCode', {id}),
  moderate: (id, status) => T('moderate', {id, status}),
  resolveReport: id => T('resolveReport', {id}),
  reveal: () => T('reveal'),
  close: () => T('close'),
  async deleteRoom(title) { await T('deleteRoom', {title}); tTok.set(null) }
}

export const student = {
  check: (room, code) => rpc('mn_check', {p_room: room, p_code: code}),
  async enter(room, code, pin) { const r = await rpc('mn_enter', {p_room: room, p_code: code, p_pin: pin}); sTok.set(r.token) },
  async enterSchool(room, code) { sTok.set((await SC('enter', {room, code})).token) },
  linkSchool: () => call('mn_student', sTok, 'linkSchool', {}, true),
  async logout() { try { await S('logout') } catch {} sTok.set(null) },
  async hasSession() { return !!sTok.get() },
  agree: () => S('agree'),
  state: () => S('state'),
  openEnvelope: () => S('openEnvelope'),
  saveProfile: profile => S('saveProfile', profile),
  saveHints: hints => S('saveHints', {hints}),
  doMission: (day, done, memo) => S('doMission', {day, done, memo}),
  send: m => S('send', m),
  markRead: id => S('markRead', {id}),
  report: (id, reason) => S('report', {id, reason}),
  guess: id => S('guess', {id})
}
