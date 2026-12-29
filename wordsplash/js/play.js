/* 학생 게임 화면의 공통 부분: 위쪽 막대, 풀이 목록, 덤 시간, 멈춤, 출발 신호 (Claude, 2026-12-29) */
import {main, div, el, btn, put, time, sc, place, colorOf, teamName, note, clockwork, audioBtn, fireworks, pico, speakBtn, motion, scenery} from './ui.js?v=2'
import {faceEl} from './avatar.js?v=2'
import {connection} from './common.js?v=2'
import {sound, speak, music} from './sound.js?v=2'
import {player} from './api.js?v=2'
import {hash} from './rules.js?v=2'
import {searchPlay} from './searchplay.js?v=2'
import {crossPlay} from './crossplay.js?v=2'
export function play({id, me, leave}) {
  scenery('play'); document.body.classList.add('playing')
  const clock = div('clock'), score = div('myscore'), say = div('say'), tools = div('hudtools'), hud = div('hud', connection(), clock, score, tools), stage = div('stage'), veil = div('veil'), root = div('play', hud, say, stage, veil)
  veil.hidden = true; main.replaceChildren(root); say.setAttribute('role', 'status')
  let R = null, game = null, last = '', beep = 0, hot = new Map(), sayTimer, ended = false
  const upper = () => localStorage.getItem('ws.case') !== 'lower'
  const aa = btn(upper() ? 'ABC' : 'abc', () => { localStorage.setItem('ws.case', upper() ? 'lower' : 'upper'); put(aa, upper() ? 'ABC' : 'abc'); game?.grid.upper(upper()) }, 'small ghost'); aa.title = '대문자 · 소문자'
  tools.append(aa, audioBtn(), btn('나가기', () => { if (confirm('게임에서 나갈까요? 다시 들어오면 점수는 그대로 있어요.')) leave() }, 'small ghost'))
  const who = uid => R.ps.find(p => p.uid === uid)
  const P = {
    id, me, who, tell(t, cls = '', ms = 3200) { clearTimeout(sayTimer); say.className = 'say ' + cls; put(say, t); if (cls && motion()) say.animate([{transform: 'scale(1.12)'}, {transform: 'none'}], 200); sayTimer = setTimeout(() => { say.className = 'say'; put(say, game?.idle?.() || '') }, ms) },
    get R() { return R }, upper, tools,
    now: () => R?.s.paused ? R.s.pausedAt : Date.now(),
    open: () => R && R.s.status === 'play' && !R.s.paused && Date.now() >= R.s.startAt && !ended,
    myColor: () => colorOf(R.s, who(me.uid) || {}),
    /** 이 낱말의 상태: mine 내가 찾음 · found 남이 찾아 칠해짐 · hot 남이 찾았지만 아직 덤 시간 · open */
    status(i) {
      if (R.mine.has(i)) return 'mine'
      const f = P.findOf(i); if (!f) return 'open'
      return f.uid === me.uid ? 'mine' : R.s.share === 'all' && P.now() < f.at + R.s.echo * 1000 ? 'hot' : 'found'
    },
    findOf(i) { const o = R.s.share === 'all' ? 'all' : R.s.share === 'team' ? 't' + (who(me.uid)?.team ?? 0) : me.uid; return R.finds.get(o + '/' + i) },
    match: (x, w) => x.len === w.length && (x.h ? hash(R.b.salt, x.i, w) === x.h : x.w === w),
    /** 맞는 낱말을 찾았을 때: 먼저 칠하고(paint) 서버에 물어봐요. 늦었으면 지워요(undo) */
    async claim(x, w, a, b, paint, undo) {
      const no = R.s.no, st = P.status(x.i); if (st === 'mine') return P.tell('벌써 찾은 낱말이에요: ' + w)
      if (st === 'found') return P.tell(`${who(P.findOf(x.i)?.uid)?.nick || '친구'}가 먼저 찾은 낱말이에요.`)
      R.mine.set(x.i, 'wait'); x.w = w; paint(); sound(x.gold ? 'gold' : 'mine'); speak(w); P.refresh()
      try {
        const r = await player.find(id, no, {i: x.i, w, a, b}); if (R.s.no !== no) return
        if (r.r === 'first') P.tell(`⚡ ${w} +${r.pts}점!${x.gold ? ' 황금 낱말!' : ''}`, 'win')
        else if (r.r === 'also') { sound('also'); P.tell(`${w} 덤 +2점!`, 'win') }
        else if (r.r === 'taken') { undo(); P.tell(R.s.share === 'team' ? '팀원이 먼저 찾았어요!' : '간발의 차이로 늦었어요!') }
        else if (r.r !== 'mine') { R.mine.delete(x.i); undo(); P.tell(r.r === 'late' ? '시간이 끝났어요.' : '아직 접수할 수 없어요. 한 번 더 해 보세요.') }
      } catch (e) { R.mine.delete(x.i); undo(); P.tell('인터넷이 느려서 보내지 못했어요. 한 번 더 해 보세요.', 'bad') }
      P.refresh()
    },
    refresh() { draw() }
  }
  function draw() {
    if (!R) return
    const s = R.s, mine = sc(s, me.uid), t = who(me.uid)?.team
    score.replaceChildren(...s.teams.length && t != null ? [el('span', 'chipteam', teamName(s, t) + ' ' + (s.teams[t]?.pts ?? 0) + '점')] : [], el('b', '', mine[0] + '점'), el('small', '', (s.share === 'me' || s.share === 'team' ? R.rank || place(s, R.ps, me.uid) : place(s, R.ps, me.uid)) + '등')); score.style.setProperty('--c', P.myColor())
    if (!game && R.b && R.b.no === s.no) { game = (R.b.kind === 'search' ? searchPlay : crossPlay)(P, stage, tools); put(say, game.idle?.() || '') }
    game?.update()
  }
  const stop = clockwork(() => {
    if (!R) return
    const s = R.s, now = P.now(), wait = s.startAt - now, left = s.endAt ? s.endAt - now : null
    put(clock, time(wait > 0 ? s.minutes ? s.minutes * 60000 : null : left)); root.classList.toggle('urgent', left != null && left < 15000 && wait <= 0)
    const n = Math.ceil(wait / 1000), key = s.paused ? 'pause' : wait > 0 ? 'go' + n : ended ? 'done' : ''
    if (key !== last) {
      last = key; veil.hidden = !key
      if (key === 'pause') veil.replaceChildren(pico('think'), div('', '잠시 쉬어요'))
      else if (key.startsWith('go')) { veil.replaceChildren(div('count', n > 3 ? '준비!' : n), div('', s.kind === 'search' ? '낱말을 찾아 쭉 그어요!' : '풀이를 보고 칸을 채워요!')); if (n <= 3) sound('tick') }
      else if (key === '') { sound('go'); music('play') }
    }
    if (left != null && left < 5000 && left > 0 && Math.ceil(left / 1000) !== beep) { beep = Math.ceil(left / 1000); sound('tick') }
    // 덤 시간: 줄어드는 막대, 끝나면 모두의 판에 칠해져요
    if (s.share === 'all' && s.echo) { let change = false; for (const f of R.finds.values()) { const on = f.uid !== me.uid && !R.mine.has(f.i) && now < f.at + s.echo * 1000; if (on) { hot.set(f.i, f); game?.heat(f.i, 1 - (now - f.at) / (s.echo * 1000)) } else if (hot.delete(f.i)) change = true } if (change) game?.update() }
  }, 120)
  return {
    update(r) { R = r; draw() },
    find(f) { if (f.uid === me.uid) return; const p = who(f.uid), x = R.b?.items[f.i]; if (!x) return; if (R.s.share === 'all') P.tell(R.s.echo ? `${p?.nick || '친구'} 찾음! ${game?.label(x) || ''} · ${R.s.echo}초 안에 찾으면 덤 +2` : `${p?.nick || '친구'}: ${f.w}`, 'hot', R.s.echo * 1000 || 2500); else P.tell(`${p?.nick || '팀원'}: ${f.w} 찾음!`) },
    done(d) {
      const own = R.s.share === 'team' ? 't' + who(me.uid)?.team : me.uid, k = R.done.findIndex(x => x[0] === d[0]) + 1
      if (d[0] === own) { ended = true; last = 'done'; veil.hidden = false; veil.replaceChildren(pico('happy'), div('count small', k + '등으로 완주!'), div('', `보너스 +${d[1]}점 · 친구들을 기다려요`)); fireworks(true); sound('done') }
      else P.tell(`${R.s.share === 'team' ? teamName(R.s, +d[0].slice(1)) + ' 팀' : who(d[0])?.nick || '친구'} ${k}등으로 완주!`, 'hot')
    },
    dispose() { stop(); clearTimeout(sayTimer); game?.dispose(); document.body.classList.remove('playing'); music('off') }
  }
}
/** 풀이 목록 */
export function clueList(P, {onPick, groups}) {
  const R = P.R, box = div('clues'), rows = new Map(), left = el('b'), only = btn('남은 것만', () => { box.classList.toggle('only'); only.classList.toggle('on') }, 'small ghost')
  const head = div('cluehead', el('span', '', '남은 낱말 ', left), only), list = div('cluelist'); box.append(head, list)
  if (matchMedia('(max-width:760px)').matches) only.click()
  for (const [title, items] of groups) {
    if (title) list.append(div('cluetitle', title))
    for (const x of items) { const bar = div('heat'), t = div('t'), r = btn('', () => onPick?.(x), 'clue'); r.append(bar, x.num ? el('span', 'no', x.num) : '', t, el('span', 'len', x.len)); if (x.gold) r.classList.add('gold'); rows.set(x.i, {r, bar, t, key: ''}); list.append(r) }
  }
  return {box, row: i => rows.get(i)?.r, heat(i, k) { const o = rows.get(i); if (o) o.bar.style.transform = `scaleX(${k})` },
    update() {
      let n = 0
      for (const x of R.b.items) {
        const o = rows.get(x.i), st = P.status(x.i), f = P.findOf(x.i), h = R.hints?.items?.[x.i], key = st + (f?.uid || '') + JSON.stringify(h || '') + (R.mine.get(x.i) || ''); if (st === 'open' || st === 'hot') n++
        if (o.key === key) continue
        o.key = key; o.r.classList.toggle('mine', st === 'mine'); o.r.classList.toggle('found', st === 'found'); o.r.classList.toggle('hot', st === 'hot')
        const known = st === 'mine' ? x.w || f?.w : st === 'found' ? f.w : null, finder = st === 'mine' ? P.me.uid : f?.uid; if (known) x.w = known
        o.r.style.setProperty('--c', finder ? P.colorOf(finder) : 'transparent')
        o.t.replaceChildren(...known ? [el('b', '', known), R.b.clue === 'en' ? '' : el('span', '', ' ' + x.clue)] : [x.clue || '', h ? el('i', 'peek', typeof h === 'string' ? ' ' + h.replaceAll('.', '·') : R.b.clue === 'en' ? '' : ' ' + h[0] + '·'.repeat(x.len - 1)) : ''])
        o.r.querySelector('mv-face,.face-animal')?.remove(); if (finder && (st !== 'mine' || R.mine.get(x.i) !== 'also')) o.r.insertBefore(faceEl(P.who(finder), 24), o.t)
      }
      put(left, n)
    }}
}
