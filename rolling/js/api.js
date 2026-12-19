/* 서버 연결 (Claude, 2026-12-19) — Supabase 함수 rp_call 하나. 권한과 공개 범위는 모두 서버가 정한다. 고치지 않는다. */
import * as login from './auth.js'
const local = ['localhost', '127.0.0.1'].includes(location.hostname)
export class ApiError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code // offline | RP401 로그인 | RP403 권한 | RP409 시간이 지남 | RP400 입력
  }
}
const offline = () => new ApiError('offline', '인터넷 연결을 확인하고 다시 해 주세요.')
export async function call(fn, p = {}) {
  let jwt
  try {
    jwt = local && window.RP_JWT ? window.RP_JWT() : await login.token()
  } catch {
    throw offline()
  }
  if (!jwt) throw new ApiError('RP401', '다시 로그인해 주세요.')
  let r, out
  try {
    r = await fetch(local && window.RP_API ? window.RP_API : login.SB_URL + '/rest/v1/rpc/rp_call', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: login.SB_KEY, Authorization: 'Bearer ' + jwt },
      body: JSON.stringify({ p_fn: fn, p }),
      signal: AbortSignal.timeout(30000),
    })
    out = await r.json()
  } catch {
    throw offline()
  }
  if (r.ok) return out
  if (r.status === 401) throw new ApiError('RP401', '다시 로그인해 주세요.')
  throw /^RP\d/.test(out?.code || '') ? new ApiError(out.code, out.message) : new ApiError('server', '잠시 뒤 다시 해 주세요.')
}
// 로그인하지 않았으면 null
export async function me() {
  try {
    return await call('me')
  } catch (e) {
    if (e.code === 'RP401') return null
    throw e
  }
}
export const signInButton = (slot, onError) => login.button(slot, onError)
export const signOut = () => (local && window.RP_JWT ? (sessionStorage.removeItem('rp.as'), Promise.resolve()) : login.signOut())
