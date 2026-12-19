/* MY Class Vote — 서버 연결 (Claude, 2026-12-19 간단하게 바꿈)
 * 코드·비밀번호 없이 학교 Google 로그인만 쓴다. 누구인지, 명단에 있는지, 이미 투표했는지는 모두 서버(Edge Function classvote, mode 'class')가 확인한다.
 */
import {ApiError} from './engine.js'
import {token, email, signIn, signOut} from './auth.js'
export {ApiError, email, signIn, signOut}
export const loggedIn = async () => !!await token()

const FN = 'https://jkxdhyvnrvsiokbbbjtu.supabase.co/functions/v1/classvote'
const SB_KEY = 'sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF'

async function call(ns, fn, ...args) {
  const jwt = await token()
  if (!jwt) throw new ApiError('expired', '학교 Google 계정으로 로그인해 주세요.')
  let data
  try {
    const res = await fetch(FN, {
      method: 'POST', cache: 'no-store', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(20000),
      headers: {apikey: SB_KEY, 'Content-Type': 'application/json'}, body: JSON.stringify({mode: 'class', ns, fn, args, jwt})
    })
    data = await res.json()
    if (!data.error && !('result' in data)) throw 0
  } catch { throw new ApiError('offline', '인터넷 연결을 확인하고 다시 해 주세요.') }
  if (data.error) throw new ApiError(data.error.code, data.error.message)
  return data.result
}

let current = null                                     // 지금 연 선거 id
export const teacher = {
  use(id) { current = id },
  list: () => call('teacher', 'list'),
  create: p => call('teacher', 'create', p)
}
for (const fn of ['state', 'update', 'addVoters', 'removeVoter', 'addRound', 'updateRound', 'removeRound', 'openRound', 'closeRound', 'ballots',
  'finishCount', 'makeRunoff', 'lottery', 'voidRound', 'finish', 'deleteElection']) teacher[fn] = (...a) => call('teacher', fn, current, ...a)

export const student = {
  state: () => call('student', 'state'),
  vote: (election, round, choice) => call('student', 'vote', election, round, choice)
}
