/* MY Word Splash — 서버 연결 (Claude, 2026-12-29)
 * 다른 MYeVerse 앱과 같은 Supabase 프로젝트·같은 Google 로그인·같은 교사(is_admin). 표와 규칙은 supabase_ws.sql.
 * 렉을 줄이는 방법: 판은 한 번만 받고, 그 뒤에는 작은 알림(find)만 받아요. 번호(v)가 건너뛰거나 알림이 한동안 없을 때만 전체를 다시 받아요.
 * 시각: 서버 시각(ms)을 이 기기 시각으로 바꿔서 화면에 넘겨요 (기기 시계가 틀려도 타이머가 맞게).
 */
const GOOGLE_CLIENT_ID = '359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com'
const SB_URL = 'https://jkxdhyvnrvsiokbbbjtu.supabase.co'
const SB_KEY = 'sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF' // 공개 키
const SB_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.min.js'
const GSI_JS = 'https://accounts.google.com/gsi/client'

const loaded = {}
const script = src => loaded[src] ||= new Promise((ok, no) => {
  const s = document.createElement('script'); s.src = src; s.async = true
  s.onload = ok; s.onerror = () => { delete loaded[src]; no(Error('프로그램을 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.')) }
  document.head.append(s)
})
let sb
async function client() {
  if (sb) return sb
  if (!window.supabase) await script(SB_JS)
  return sb ||= window.supabase.createClient(SB_URL, SB_KEY, {auth: {persistSession: true, autoRefreshToken: true}})
}
const MSG = [
  [/WS_DENIED|permission|row-level/i, '이 계정으로는 할 수 없어요. 다시 로그인해 주세요.'], [/WS_NO_GAME/, '열린 방을 찾지 못했어요. 번호를 확인해 주세요.'], [/WS_KICKED/, '이 방에는 다시 들어갈 수 없어요. 선생님께 말씀드리세요.'],
  [/WS_FULL/, '방이 가득 찼어요.'], [/WS_BUSY/, '지금 게임이 진행 중이에요. 끝낸 뒤에 다시 해 주세요.'], [/WS_BAD/, '낱말판을 올리지 못했어요. 낱말을 확인해 주세요.'],
  [/Failed to fetch|NetworkError|network|timeout/i, '인터넷 연결이 끊겼어요. 다시 연결하고 있어요.']]
const nice = e => { const m = String(e?.message || e || ''); return MSG.find(([re]) => re.test(m))?.[1] || '잠시 문제가 생겼어요. 다시 시도해 주세요.' }
async function rpc(fn, args) {
  const r = await (await client()).rpc(fn, args)
  if (r.error) { console.warn(fn, r.error); throw Object.assign(Error(nice(r.error)), {code: String(r.error.message || '').match(/WS_\w+/)?.[0] || 'net'}) }
  return r.data
}

/* ---------- 연결 상태 ---------- */
const conn = new Set(); let net = navigator.onLine ? 'online' : 'offline'
function setNet(s) { if (s !== net) { net = s; conn.forEach(cb => { try { cb(s) } catch (e) { console.warn(e) } }) } }
addEventListener('online', () => setNet('connecting')); addEventListener('offline', () => setNet('offline'))
export async function onConnection(cb) { conn.add(cb); cb(net); return () => conn.delete(cb) }

/* ---------- 로그인 ---------- */
let me = null, denied = '', offset = 0 // offset = 서버 시각 − 이 기기 시각
async function clock(fn, args) { // 오가는 시간이 짧은 답일수록 시각이 정확해요. 느린 답은 버리고, 오래된 값일수록 조금 느린 답도 받아들여요
  const t = Date.now(), d = await rpc(fn, args), trip = Date.now() - t
  if (d?.now && trip <= clock.trip + (Date.now() - clock.at) * .003) { offset = Number(d.now) - Math.round(t + trip / 2); clock.trip = trip; clock.at = Date.now() }
  return d
}
clock.trip = 1e9; clock.at = 0
async function loadMe() {
  const s = (await (await client()).auth.getSession()).data?.session
  if (!s) return me = null
  const d = await clock('ws_me')
  if (!d.can) { denied = `학교 계정(@smy.ms.kr)으로 로그인해 주세요. 지금 계정: ${d.email || s.user.email}`; await sb.auth.signOut({scope: 'local'}).catch(() => {}); return me = null }
  denied = ''
  return me = {uid: s.user.id, nick: d.nick || '학생', av: d.av || null, isTeacher: d.admin === true, name: d.name || (d.admin ? '선생님' : '학생')}
}
export async function init() { return {user: await loadMe()} }
export function signIn() {
  return new Promise(resolve => {
    document.querySelector('.ws-login')?.remove()
    const box = document.createElement('div'); box.className = 'ws-login'
    box.innerHTML = `<style>
      .ws-login{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:16px;background:rgba(43,35,80,.6)}
      .ws-login>div{width:min(370px,100%);box-sizing:border-box;padding:28px 22px 22px;border-radius:24px;background:#fffdf6;color:#2b2350;text-align:center;font:16px/1.6 Pretendard,"Malgun Gothic",sans-serif;border:3px solid #2b2350;box-shadow:0 10px 0 #2b2350;word-break:keep-all}
      .ws-login h2{margin:0 0 6px;font-size:23px}.ws-login p{margin:0 0 14px;color:#5d5680}.ws-login .err{color:#c8102e;font-weight:700}.ws-login .err:empty{display:none}
      .ws-login .gsi{min-height:44px;display:flex;justify-content:center;color-scheme:light}
      .ws-login button.x{margin-top:16px;min-height:44px;padding:0 24px;border:2px solid #2b2350;border-radius:999px;background:#fff;color:#2b2350;font:inherit;cursor:pointer}</style>
      <div role="dialog" aria-modal="true" aria-label="로그인"><h2>로그인</h2><p>학교 구글 계정(@smy.ms.kr)으로 로그인해 주세요.</p><p class="err" role="alert"></p><div class="gsi"></div><button type="button" class="x">닫기</button></div>`
    const err = m => { box.querySelector('.err').textContent = m || '' }
    const done = () => { removeEventListener('keydown', esc); box.remove(); resolve(me) }, esc = e => { if (e.key === 'Escape') done() }
    addEventListener('keydown', esc); box.querySelector('.x').onclick = done; err(denied); document.body.append(box)
    ;(async () => {
      if (!window.google?.accounts?.id) await script(GSI_JS)
      google.accounts.id.initialize({client_id: GOOGLE_CLIENT_ID, callback: async res => {
        try {
          const r = await (await client()).auth.signInWithIdToken({provider: 'google', token: res.credential}); if (r.error) throw r.error
          if (await loadMe()) done(); else err(denied)
        } catch (e) { console.warn(e); err('로그인하지 못했어요. 다시 시도해 주세요.') }
      }})
      google.accounts.id.renderButton(box.querySelector('.gsi'), {theme: 'filled_blue', size: 'large', text: 'signin_with', locale: 'ko', shape: 'pill'})
    })().catch(e => err(e.message))
  })
}
export async function signOut() { await (await client()).auth.signOut({scope: 'local'}).catch(() => {}); me = null }

/* ---------- 방 ---------- */
const TIMES = ['startAt', 'endAt', 'pausedAt'], here = t => typeof t === 'number' ? t - offset : t
const join = pin => new URL('index.html?join=' + pin, location.href).href
const live = {} // gameId → 지금 듣고 있는 방
const act = async (id, what, arg) => { const s = await rpc('ws_host', {p_game: id, p_do: what, p_arg: arg || {}}); if (s?.v) live[id]?.state(s); return s }
export const host = {
  async create(title) { const r = await rpc('ws_create', {p_title: title || null}); return {...r, joinUrl: join(r.pin)} },
  async resume() { const r = await rpc('ws_resume'); return r ? {...r, joinUrl: join(r.pin)} : null },
  board: (id, b) => act(id, 'board', b), start: id => act(id, 'start'), pause: id => act(id, 'pause'), unpause: id => act(id, 'unpause'), extend: (id, min) => act(id, 'extend', {min}), hint: id => act(id, 'hint'),
  end: id => act(id, 'end'), final: id => act(id, 'final'), close: id => act(id, 'close'), shuffleTeams: id => act(id, 'shuffle'), setTeam: (id, uid, team) => act(id, 'team', {uid, team}), kick: (id, uid) => act(id, 'kick', {uid})
}
/** 방 듣기. onChange(room)은 바뀔 때마다 하나로 모아서 불러요.
 *  room = {s: 상태, ps: 사람들, b: 판(없으면 null), finds: Map(주인/번호 → {i, owner, uid, at, pts, w, a, b}), mine: Map(번호 → 'first'|'also'), done: [[주인, 점수]], hints, rank}
 *  onFind(f, sc) 새로 찾은 낱말, onAlso(x) 덤 (전자칠판), onPlayer(p) 새로 들어온 사람, onGone() 방이 없어짐 */
export async function watchRoom(id, {onChange, onFind, onAlso, onDone, onGone}) {
  const c = await client(); if (!me) await loadMe()
  const teacher = me?.isTeacher === true, token = (await c.auth.getSession()).data?.session?.access_token; if (token) await c.realtime.setAuth(token)
  const R = {id, s: null, ps: [], b: null, finds: new Map(), mine: new Map(), done: [], hints: null, rank: null}
  let off = false, gone = false, busy = false, again = false, up = false, heard = 0, gap = 0, timer = 0, soon = 0, boardJob = null, hintJob = '', teamTopic = '', people = new Map()
  const chans = new Map(), bye = () => { if (!gone && !off) { gone = true; stop(); onGone?.() } }
  const paint = () => { if (!soon && !off) soon = setTimeout(() => { soon = 0; if (!off && R.s) { R.ps = [...people.values()]; onChange?.(R) } }, 16) }
  const row = a => ({i: a[0], owner: a[1], uid: a[2], at: here(a[3]), pts: a[4], w: a[5], a: a[6], b: a[7]})
  const put = f => { const k = f.owner + '/' + f.i, was = R.finds.has(k); R.finds.set(k, f); return !was }
  // 상태(모두에게 같은 것). 번호가 옛것이면 버려요
  const state = s => {
    if (off || !s || (R.s && s.v < R.s.v)) return
    const was = R.s; s = {...s}; for (const k of TIMES) s[k] = here(s[k]); heard = Date.now()
    if (was && was.no !== s.no) { R.finds.clear(); R.mine.clear(); R.done = []; R.hints = null; R.b = null; R.rank = null }
    R.s = s
    if (s.no && s.status !== 'lobby' && !(R.b?.no === s.no && (R.b.open || !['end', 'final'].includes(s.status)))) getBoard()
    if (teacher && s.no && s.status === 'lobby' && R.b?.no !== s.no) getBoard()
    if (s.status === 'play' && s.hint && R.hints?.level !== s.hint) getHints()
    if (!teacher) listenTeam()
    plan(); paint()
  }
  const getBoard = () => boardJob ||= (async () => {
    // 출발할 때 모두가 한꺼번에 받지 않게 조금씩 다른 때에
    if (!teacher) await sleep(Math.random() * 900)
    for (let n = 0; !off && n < 8 && (n === 0 || teacher || R.s.status !== 'lobby'); n++) try { const no = R.s.no, b = await rpc('ws_board', {p_game: id, p_no: no}); if (R.s.no === no) { R.b = b; paint() } break } catch (e) { if (e.code === 'WS_DENIED') break; await sleep(700 + n * 500) }
  })().finally(() => { boardJob = null; if (!off && R.s?.no && R.s.status !== 'lobby' && R.b?.no !== R.s.no) getBoard() })
  const getHints = async () => { const key = R.s.no + '/' + R.s.hint; if (hintJob === key) return; hintJob = key; if (!teacher) await sleep(Math.random() * 1500); try { const h = await rpc('ws_hints', {p_game: id}); if (h.no === R.s.no) { R.hints = h; paint() } } catch { hintJob = '' } }
  // 전체를 다시 받아요: 처음, 다시 연결됐을 때, 번호가 건너뛰었을 때
  const sync = async () => {
    if (off) return; if (busy) { again = true; return } busy = true
    try {
      const d = await clock('ws_room', {p_game: id}); if (off) return
      if (d.gone) return bye()
      people = new Map(d.players.map(p => [p.uid, p])); state(d.state)
      if (R.s.v <= d.state.v) { R.finds = new Map(); d.finds.map(row).forEach(put); R.mine = new Map([...R.mine].filter(([, k]) => k === 'wait')); d.mine.forEach(([i, k]) => R.mine.set(i, k)); R.done = d.done } else again = true
      heard = Date.now(); if (net !== 'offline') setNet('online'); paint()
    } catch (e) { if (e.code === 'net') setNet(navigator.onLine ? 'connecting' : 'offline'); else if (e.code === 'WS_DENIED') bye() } finally { busy = false; if (again && !off) { again = false; setTimeout(sync, 300) } }
  }
  const crowd = () => { const l = [...people.values()]; return l.length + '/' + l.filter(p => p.online !== false).length }
  // 가벼운 확인: 번호와 수만. 다를 때만 전체를 받아요
  const light = async () => {
    if (off || busy) return; busy = true; let d
    try { d = await clock('ws_ver', {p_game: id}); if (net !== 'offline') setNet('online') } catch (e) { if (e.code === 'net') setNet(navigator.onLine ? 'connecting' : 'offline') } finally { busy = false; heard = Date.now() }
    if (!d || off) return
    if (d.v === -1) return bye()
    const own = [...R.finds.values()].length
    if (d.v !== R.s.v || d.p !== crowd() || (R.s.status === 'play' && d.c > own)) return sync()
    for (const [u, ...x] of d.top || []) R.s.scores[u] = x
    if (d.me) { R.s.scores[me.uid] = d.me.slice(0, 4); R.rank = d.me[4] }
    if (d.teams) R.s.teams = d.teams
    paint()
  }
  // 기기마다 다른 때에. 알림이 잘 오면 드물게, 알림 길이 끊겼으면 자주. 팀 판·각자 판은 순위를 보려고 조금 더 자주
  const rest = () => { const p = R.s?.status === 'play'; gap = (p ? (up ? 4500 : 2300) : (up ? 15000 : 4000)) * (.8 + Math.random() * .7) }
  rest()
  const found = m => { // 누가 찾았다는 작은 알림
    heard = Date.now(); if (off || !R.s || m.no !== R.s.no || m.v < R.s.v) return
    const share = R.s.share, f = row(m.f), fresh = put(f)
    if (share === 'all') { if (m.v > R.s.v + 1) again = true; if (m.v > R.s.v) R.s.v = m.v }
    if (m.endAt) { R.s.endAt = here(m.endAt); plan() }
    if (m.sc) R.s.scores[f.uid] = m.sc
    if (m.done && !R.done.some(x => x[0] === m.done[0])) R.done.push(m.done)
    if (f.uid === me?.uid) R.mine.set(f.i, 'first')
    if (R.s.mode === 'team' && fresh) teamAdd(f.uid, f.pts)
    if (m.done && share === 'team') { const t = R.s.teams?.[+m.done[0].slice(1)]; if (t) { t.pts += m.done[1]; t.total += m.done[1] } }
    if (fresh) onFind?.(f); if (m.done) onDone?.(m.done)
    if (again && !busy) { again = false; setTimeout(sync, 200 + Math.random() * 600) }
    paint()
  }
  const teamAdd = (uid, pts) => { const t = R.s.teams?.[people.get(uid)?.team]; if (t) { t.pts += pts; t.total += pts; t.n++ } }
  // 시간이 되면 서버에 알려요 (자동 힌트, 끝). 교사 화면이 먼저, 학생 화면은 늦게 대신
  const tick = async () => {
    let wait = 900
    try { const s = await rpc('ws_tick', {p_game: id}); if (s) state(s) } catch (e) { wait = 4000; if (e.code === 'WS_DENIED') return sync() }
    if (!off) plan(wait)
  }
  const plan = (min = 0) => {
    clearTimeout(timer); const s = R.s; if (off || !s || s.status !== 'play' || s.paused || !s.endAt) return
    const len = s.minutes * 60000, at = Math.min(s.endAt, s.hint < 1 && len ? s.endAt - len * .5 : 9e15, s.hint < 2 && len ? s.endAt - len * .25 : 9e15)
    const next = at < Date.now() - 1500 ? s.endAt : at // 자동 힌트를 끈 판이면 끝날 때만
    timer = setTimeout(tick, Math.max(min, next - Date.now() + (teacher ? 40 : 2500 + Math.random() * 4000)))
  }
  const on = (topic, map) => new Promise(res => {
    let was = false; const ch = c.channel(topic, {config: {private: true}})
    for (const [ev, f] of Object.entries(map)) ch.on('broadcast', {event: ev}, m => { heard = Date.now(); f(m.payload) })
    ch.subscribe(s => { if (chans.get(topic) !== ch && chans.has(topic)) return; up = s === 'SUBSCRIBED'; rest(); if (up) { setNet('online'); if (was) sync(); was = true; res() } else if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') { if (!off) setNet(navigator.onLine ? 'connecting' : 'offline'); res() } })
    chans.set(topic, ch); setTimeout(res, 5000)
  })
  function listenTeam() { // 팀 판이면 우리 팀 알림도 들어요
    const t = R.s.share === 'team' ? people.get(me?.uid)?.team : null, want = t == null ? '' : `ws:${id}:t${t}`
    if (want === teamTopic) return
    if (teamTopic) { c.removeChannel(chans.get(teamTopic)).catch(() => {}); chans.delete(teamTopic) }
    teamTopic = want; if (want) on(want, {find: found})
  }
  const player = p => {
    const old = people.get(p.uid); people.set(p.uid, {...old, ...p})
    if (!old && teacher) { clearTimeout(player.t); player.t = setTimeout(sync, 1200) } // 이름·학번은 교사만 따로 받아요
    if (R.s && !R.s.scores[p.uid]) R.s.scores[p.uid] = [0, 0, 0, 0]
    paint()
  }
  const jobs = [on('ws:' + id, {state, player, find: found, gone: bye,
    done: m => { if (!R.s || m.no !== R.s.no) return; if (m.v > R.s.v) R.s.v = m.v; if (m.endAt) { R.s.endAt = here(m.endAt); plan() } if (m.done && !R.done.some(x => x[0] === m.done[0])) { R.done.push(m.done); onDone?.(m.done) } paint() },
    teams: m => { for (const [u, t] of Object.entries(m)) if (people.has(u)) people.set(u, {...people.get(u), team: t}); if (R.s) listenTeam(); paint() },
    kick: m => { if (m.uid === me?.uid && !teacher) return bye(); people.delete(m.uid); paint() }})]
  if (teacher) jobs.push(on(`ws:${id}:host`, {find: found, also: m => { if (R.s) { R.s.scores[m.uid] = m.sc; if (R.s.mode === 'team') { const t = R.s.teams?.[people.get(m.uid)?.team]; if (t) { t.pts += 2; t.total += 2 } } onAlso?.(m); paint() } }}))
  const poll = setInterval(() => { if (document.visibilityState === 'visible' && R.s?.status !== 'final' && Date.now() - heard > gap) { rest(); if (R.s) light(); else sync() } }, 700)
  // 팀 판·각자 판에서는 다른 사람의 알림이 오지 않으니 순위를 따로 물어봐요 (전자칠판은 모두 받아요)
  const rankPoll = setInterval(() => { if (!teacher && document.visibilityState === 'visible' && R.s?.status === 'play' && R.s.share !== 'all' && Math.random() < .5) light() }, 5000)
  const backNow = () => { if (document.visibilityState === 'visible') sync() }
  document.addEventListener('visibilitychange', backNow); addEventListener('online', backNow)
  function stop() { off = true; clearInterval(poll); clearInterval(rankPoll); clearTimeout(timer); clearTimeout(soon); clearTimeout(player.t); document.removeEventListener('visibilitychange', backNow); removeEventListener('online', backNow); chans.forEach(ch => c.removeChannel(ch).catch(() => {})); if (live[id]?.stop === stop) delete live[id] }
  live[id] = {state, sync, stop, found, R, paint}
  await Promise.all([sync(), ...jobs])
  return stop
}
const sleep = ms => new Promise(r => setTimeout(r, ms))

/* ---------- 학생 ---------- */
export const player = {
  async openGames() { if (!me) await loadMe(); return me ? rpc('ws_open_games') : [] },
  join: key => rpc('ws_join', {p_key: String(key).trim()}),
  leave: id => rpc('ws_leave', {p_game: id}).catch(() => {}),
  /** 찾은 낱말 보내기. 이 기기에서는 벌써 칠했고, 서버가 '먼저'인지 '덤'인지 알려 줘요. 인터넷이 끊기면 두 번 더 보내요 */
  async find(id, no, x) {
    const L = live[id]; let r
    for (let n = 0; ; n++) try { r = await rpc('ws_find', {p_game: id, p_no: no, p_i: x.i, p_w: x.w, p_a: x.a ?? null, p_b: x.b ?? null}); break } catch (e) { if (n >= 2 || !['net'].includes(e.code)) throw e; await sleep(600 + n * 900) }
    if (!L || L.R.s?.no !== no) return r
    if (r.r === 'first') L.found({v: r.v, no: r.no, f: r.f, sc: r.sc, endAt: r.endAt, done: r.done})
    else if (r.r === 'also') { L.R.mine.set(x.i, 'also'); L.R.s.scores[me.uid] = r.sc; L.paint() }
    else if (r.r === 'mine') { if (L.R.mine.get(x.i) === 'wait') L.sync() }
    else if (r.r === 'taken') { L.R.mine.delete(x.i); const f = r.f, k = f[1] + '/' + f[0]; if (!L.R.finds.has(k)) L.sync(); L.paint() }
    return r
  }
}
export const records = {mine: () => rpc('ws_mine'), list: () => rpc('ws_list'), result: (id, no) => rpc('ws_result', {p_game: id, p_no: no}), remove: (id, no) => rpc('ws_remove', {p_game: id, p_no: no})}
export const admin = {
  async allowOutside() { const r = await (await client()).from('ws_settings').select('value').eq('key', 'allow_external').maybeSingle(); if (r.error) throw Error(nice(r.error)); return r.data?.value === true },
  async setAllowOutside(on) { const r = await (await client()).from('ws_settings').update({value: !!on}).eq('key', 'allow_external'); if (r.error) throw Error(nice(r.error)) }
}
