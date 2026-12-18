/* MY Class Vote / MY Ballot Box 각자 기기 — 진짜 서버 연결 (Claude, 2026-12-18)
 * 화면은 그대로 두고 api.js만 이 파일로 바꾼다. 모든 판단(비밀 투표, 1인 1표, 개표 전 비공개)은 서버(Edge Function classvote)가 한다.
 * 세션은 sessionStorage(창을 닫으면 끝) — 함께 쓰는 태블릿에서 앞사람으로 열리지 않게.
 * 학교 계정은 다른 MYeVerse 앱과 같은 Supabase 로그인(Google)을 쓴다.
 */
import {ApiError} from './engine.js'
import {token as authToken, signIn} from './auth.js'
export {ApiError}
export const MOCK = false

const FN = 'https://jkxdhyvnrvsiokbbbjtu.supabase.co/functions/v1/classvote'
const SB_KEY = 'sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF'
// ballot/index.html(기기 한 대 첫 화면)도 각자 기기 목록을 읽으려고 이 파일을 부르므로, 페이지가 아니라 파일 위치로 정한다
const MODE = /\/online\/js\/[^/]*$/.test(new URL(import.meta.url).pathname) ? 'online' : 'vote'
const P = MODE === 'online' ? 'ballot.online.' : 'vote.'
const KEYS = ['admin', 'student', 'issuer', 'permit', 'claim']
const MINE = P + 'mine'

const ss = {
  get: k => { try { return JSON.parse(sessionStorage.getItem(P + k) || 'null') } catch { return null } },
  set: (k, v) => { try { sessionStorage.setItem(P + k, JSON.stringify(v ?? null)) } catch {} }
}
const mine = {
  get: () => { try { return JSON.parse(localStorage.getItem(MINE) || '[]') } catch { return [] } },
  put(adminCode, title) {
    const list = mine.get().filter(x => x.adminCode !== adminCode)
    if (title) list.push({adminCode, title})
    try { localStorage.setItem(MINE, JSON.stringify(list.slice(-20))) } catch {}
  }
}

async function call(ns, fn, args = [], signed = false) {
  const sess = Object.fromEntries(KEYS.map(k => [k, ss.get(k)]))
  const jwt = signed || sess.student?.email || sess.claim ? await authToken() : null
  let res, data
  try {
    res = await fetch(FN, {
      method: 'POST', cache: 'no-store', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(20000),
      headers: {apikey: SB_KEY, 'Content-Type': 'application/json'},
      body: JSON.stringify({mode: MODE, ns, fn, args, sess, ...(jwt && {jwt})})
    })
    data = await res.json()
  } catch { throw new ApiError('offline', '인터넷 연결을 확인하고 다시 해 주세요.') }
  if (data?.error) {
    const e = new ApiError(data.error.code, data.error.message)
    if (data.error.retryAt) e.retryAt = data.error.retryAt
    throw e
  }
  if (!res.ok || !data) throw new ApiError('offline', '서버가 잠깐 쉬고 있어요. 조금 뒤에 다시 해 주세요.')
  for (const k of KEYS) ss.set(k, data.sess?.[k] ?? null)
  return data.result
}
const T = (fn, ...a) => call('teacher', fn, a)

export const teacher = {
  async create(o) {
    const r = await call('teacher', 'create', [o], true)
    mine.put(r.adminCode, o.title)
    return r
  },
  async login(code, password) {
    await T('login', code, password)
    try { mine.put(code, (await T('state')).election.title) } catch {}
  },
  async logout() { ss.set('admin', null); ss.set('permit', null) },
  async hasSession() { return !!ss.get('admin') },
  async myElections() { return mine.get() },
  async lockBooth() { const a = ss.get('admin'); if (a) ss.set('issuer', a); ss.set('admin', null) },
  async deleteElection(title) {
    const id = ss.get('admin')?.id
    await T('deleteElection', title)
    if (id) mine.put(id, null)
  }
}
for (const fn of ['state', 'updateElection', 'addMembers', 'editMember', 'removeMember', 'newCode', 'addRound', 'updateRound', 'copyLosers',
  'approveEdit', 'approveClaim', 'openRound', 'closeRound', 'boothNext', 'ballots', 'finishCount', 'makeRunoff', 'lottery', 'voidRound', 'finish'])
  teacher[fn] = (...a) => T(fn, ...a)

export const booth = {
  ballot: id => call('booth', 'ballot', [id]),
  vote: (id, choice) => call('booth', 'vote', [id, choice])
}

export const student = {
  check: (e, c) => call('student', 'check', [e, c]),
  enter: (e, c) => call('student', 'enter', [e, c]),
  async enterSchool(ec) {
    if (MODE === 'online') throw new ApiError('bad_input', '코드 카드로 들어와 주세요.')
    if (!await authToken()) await signIn()
    return call('student', 'enterSchool', [ec], true)
  },
  claim: id => call('student', 'claim', [id], true),
  async logout() { ss.set('student', null); ss.set('claim', null) },
  async hasSession() { return !!ss.get('student') },
  state: () => call('student', 'state'),
  vote: (id, choice) => call('student', 'vote', [id, choice]),
  saveCandidate: p => call('student', 'saveCandidate', [p])
}
