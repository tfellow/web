/* 서버 연결 (Claude, 2026-12-29) — Supabase 함수 mm_call 하나만 부른다. 권한과 공개 범위는 모두 서버가 정한다. 고치지 않는다. */
import * as login from './auth.js'
import { MapStore } from './store.js'
const local = ['localhost', '127.0.0.1'].includes(location.hostname)
const practice = local && !!window.MM_JWT
export class ApiError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code // offline | MM401 로그인 | MM403 권한 | MM409 상태가 바뀜 | MM400 입력 | server
  }
}
const offline = () => new ApiError('offline', '인터넷 연결을 확인하고 다시 해 주세요.')
const jwt = async () => (practice ? window.MM_JWT() : login.token())
export async function call(fn, p = {}) {
  let t
  try {
    t = await jwt()
  } catch {
    throw offline()
  }
  if (!t) throw new ApiError('MM401', '다시 로그인해 주세요.')
  let r, out
  try {
    r = await fetch((practice ? '' : login.SB_URL) + '/rest/v1/rpc/mm_call', {
      method: 'POST',
      headers: { apikey: login.SB_KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_fn: fn, p }),
      signal: AbortSignal.timeout(20000),
    })
    out = await r.json()
  } catch {
    throw offline()
  }
  if (r.ok) return out
  if (r.status === 401) throw new ApiError('MM401', '다시 로그인해 주세요.')
  throw /^MM\d/.test(out?.code || '') ? new ApiError(out.code, out.message) : new ApiError('server', '잠시 뒤 다시 해 주세요.')
}
// 로그인하지 않았으면 null
export async function me() {
  try {
    return await call('me')
  } catch (e) {
    if (e.code === 'MM401') return null
    throw e
  }
}
export const signInButton = (slot, onError) => login.button(slot, onError)
export const signOut = () => (practice ? (sessionStorage.removeItem('mm.as'), Promise.resolve()) : login.signOut())
// 지도 한 장을 연다. 돌려받은 MapStore가 저장·함께 고치기·되돌리기를 모두 맡는다 (store.js 참고)
export async function openMap(id, handlers) {
  const t = await jwt().catch(() => null)
  let who = ''
  try {
    who = practice ? t : JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub
  } catch {}
  return new MapStore(id, { ...handlers, call, who }) // who: 같은 태블릿을 쓰는 다른 친구의 저장 대기 글과 섞이지 않게
}
