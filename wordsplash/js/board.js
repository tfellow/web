/* MY Word Splash · 전자칠판 (Claude, 2026-12-29)
 * 한 판을 함께 쓸 때: 큰 판에 물감이 칠해져요. 덤 시간 동안에는 자리를 숨겨요.
 * 팀 판·각자 판: 자리가 새어 나가지 않게 판 대신 달리기 막대를 보여 줘요. */
import {main, div, el, btn, put, time, display, ranked, place, sc, colorOf, teamName, teamColor, soft, clockwork, audioBtn, pico, motion, scenery, fireworks} from './ui.js?v=2'
import {faceEl} from './avatar.js?v=2'
import {makeGrid} from './grid.js?v=2'
import {host} from './api.js?v=2'
import {bigQR, here} from './bigqr.js?v=2'
import {sound, speak, music} from './sound.js?v=2'
import {KINDS, SHARES} from './rules.js?v=2'
export function pinChip(info, count) { const b = btn(el('span', '', 'PIN '), () => { b.big = bigQR(info, count()); }, 'pinchip'); b.append(info.pin); b.setAttribute('aria-label', '방 번호 ' + info.pin + ', 누르면 QR코드가 커져요'); return b }
/** 순위 목록. 자리가 바뀌면 미끄러져요 */
export function ranking(box, s, ps, {all = false, max = 8} = {}) {
  const team = s.teams.length > 0, old = new Map([...box.children].map(e => [e.dataset.id, e.offsetTop])), top = ranked(s, ps, all)
  const list = team ? s.teams.map((t, i) => ({...t, i, v: all ? t.total : t.pts})).sort((a, b) => b.v - a.v) : top.filter(p => p.online !== false || sc(s, p.uid)[0] > 0).slice(0, max)
  box.replaceChildren(...list.map(x => {
    const mvp = team && top.find(p => p.team === x.i), val = team ? x.v : sc(s, x.uid)[all ? 3 : 0], e = div('rank', el('i', '', team ? 1 + list.filter(y => y.v > x.v).length : place(s, ps, x.uid, all)), team ? el('span', 'ticon', teamName(s, x.i)) : faceEl(x, 38), team ? '' : el('span', 'who', display(x)), el('b', '', val), team ? el('small', '', mvp && sc(s, mvp.uid)[all ? 3 : 0] ? '으뜸 ' + display(mvp) : '') : '')
    e.dataset.id = team ? 't' + x.i : x.uid; e.style.setProperty('--c', team ? teamColor(x.i) : colorOf(s, x)); e.classList.toggle('team', team); return e
  }))
  if (motion()) for (const e of box.children) { const y = old.get(e.dataset.id); if (y != null && y !== e.offsetTop) e.animate([{transform: `translateY(${y - e.offsetTop}px)`}, {transform: 'none'}], {duration: 380, easing: 'ease-out'}) }
}
export function board(info) {
  const id = info.gameId; scenery('play')
  let R = null, grid = null, big, last = '', beep = 0, sig = '', tick = 0, clueAt = 0, clueI = -1
  const title = div('btitle'), clock = div('clock'), left = div('left'), field = div('bfield'), side = el('aside', 'bside'), ranks = div('ranks'), clue = div('bigclue'), feed = div('feed'), veil = div('veil'), painted = new Set(), wait = new Map()
  const pause = btn('Ⅱ 정지', () => R.s.paused ? host.unpause(id) : host.pause(id)), hint = btn('💡 힌트', () => host.hint(id)), more = btn('+1분', () => host.extend(id, 1)), end = btn('끝내기', () => { if (confirm('이 판을 끝낼까요?')) host.end(id) }), full = btn('⛶ 전체 화면', () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()), pin = pinChip(info, () => here(R?.ps || []).length)
  const root = div('board', div('bhead', title, left, pin, clock), field, side, div('btools', pause, hint, more, end, audioBtn(), audioBtn('music'), audioBtn('voice'), full), veil); const head = div('st', '실시간 순위'); side.append(head, ranks, clue, feed); veil.hidden = true; main.replaceChildren(root)
  const hot = e => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return; const b = {Space: pause, KeyH: hint, KeyF: full}[e.code]; if (b) { e.preventDefault(); b.click() } }
  addEventListener('keydown', hot)
  const who = uid => R.ps.find(p => p.uid === uid), now = () => R.s.paused ? R.s.pausedAt : Date.now(), all = () => R.s.share === 'all'
  const said = (p, ...t) => { const e = div('say1', p ? faceEl(p, 34) : '', div('', ...t)); if (p) e.style.setProperty('--c', colorOf(R.s, p)); feed.prepend(e); while (feed.children.length > 5) feed.lastChild.remove(); if (motion()) e.animate([{transform: 'translateX(40px)', opacity: 0}, {transform: 'none', opacity: 1}], 260); return e }
  const text = x => R.b.clue === 'en' ? x.w : x.clue.length > 34 ? x.ko || x.clue.slice(0, 33) + '…' : x.clue
  function paint(f, splash) {
    if (painted.has(f.i) || !grid) return; painted.add(f.i); wait.get(f.i)?.remove(); wait.delete(f.i)
    const x = R.b.items[f.i], p = who(f.uid), c = colorOf(R.s, p || {}), o = {splash, person: p, gold: x.gold}
    if (R.b.kind === 'search') grid.stroke(f.i, x.a, x.b, c, o); else grid.fill(x, x.w, c, o)
    if (splash) { sound(x.gold ? 'gold' : 'splash'); speak(x.w); said(p, el('b', '', x.w), ' ' + (x.ko || '')) }
  }
  function lanes() { // 팀 판·각자 판
    const s = R.s, team = s.share === 'team', n = R.b?.items.length || s.size, list = team ? s.teams.map((t, i) => ({t: 't' + i, i, n: t.n, pts: t.pts})) : ranked(s, R.ps).filter(p => p.online !== false || sc(s, p.uid)[1]).map(p => ({t: p.uid, p, n: sc(s, p.uid)[1], pts: sc(s, p.uid)[0]}))
    field.className = 'bfield lanes' + (team ? ' teams' : list.length > 12 ? ' two' : '')
    field.replaceChildren(...list.map(l => { const k = R.done.findIndex(d => d[0] === l.t), e = div('lane', team ? div('lname', teamName(s, l.i), div('faces2', ...R.ps.filter(p => p.team === l.i).slice(0, 9).map(p => faceEl(p, 46)))) : div('lname', faceEl(l.p, s.scores && list.length > 14 ? 30 : 38), display(l.p)), div('track', div('fill'), el('span', '', k >= 0 ? `🏁 ${k + 1}등 완주!` : `${l.n} / ${n}`)), el('b', '', l.pts)); e.style.setProperty('--c', team ? teamColor(l.i) : colorOf(s, l.p)); e.style.setProperty('--w', Math.max(2, l.n / n * 100) + '%'); return e }))
  }
  // 풀이 하나씩 크게: 아직 아무도 못 찾은 낱말
  function nextClue() {
    if (!R.b || !all() || R.b.clue === 'en' && R.b.kind === 'search') return clue.replaceChildren()
    const l = R.b.items.filter(x => !R.finds.has('all/' + x.i)); if (!l.length) return clue.replaceChildren()
    const x = l.find(x => x.i > clueI) || l[0]; clueI = x.i; clueAt = Date.now(); clue.replaceChildren(el('small', '', x.num ? `${x.num}번 ${x.d ? '세로 ↓' : '가로 →'}` : '이 낱말을 찾아요'), el('b', x.clue.length > 40 ? 'long' : '', x.clue), el('small', '', x.len + '글자' + (x.gold ? ' · ⭐ 황금 낱말' : ''))); if (motion()) clue.animate([{opacity: 0, transform: 'scale(.94)'}, {opacity: 1, transform: 'none'}], 250)
  }
  const fit = () => { if (grid && all()) grid.fit(field.clientWidth - 24, field.clientHeight - 24, 110) }, ro = new ResizeObserver(fit); ro.observe(field)
  const stop = clockwork(() => {
    if (!R) return
    const s = R.s, t = now(), w = s.startAt - t, rest = s.endAt ? s.endAt - t : null, n = Math.ceil(w / 1000), key = s.paused ? 'pause' : w > 0 ? 'go' + n : ''
    put(clock, '⏱ ' + time(w > 0 ? s.minutes ? s.minutes * 60000 : null : rest)); root.classList.toggle('urgent', rest != null && rest < 15000 && w <= 0)
    if (key !== last) {
      last = key; veil.hidden = !key
      if (key === 'pause') veil.replaceChildren(pico('think'), div('', '잠시 쉬어요'))
      else if (key) { veil.replaceChildren(pico(n > 3 ? 'idle' : 'wow'), div('count', n > 3 ? '준비!' : n), div('', KINDS[s.kind].icon + ' ' + KINDS[s.kind].name + ' · ' + SHARES[s.share].name)); sound('tick') } else sound('go')
    }
    if (rest != null && rest < 6000 && rest > 0 && Math.ceil(rest / 1000) !== beep) { beep = Math.ceil(rest / 1000); sound('tick') }
    if (w <= 0) music(s.paused ? 'off' : 'play', rest != null && rest < 30000)
    if (all() && grid) for (const f of R.finds.values()) if (!painted.has(f.i) && t >= f.at + s.echo * 1000) paint(f, t - f.at - s.echo * 1000 < 6000)
    for (const [i, e] of wait) { const f = R.finds.get('all/' + i); if (f) e.style.setProperty('--k', Math.max(0, 1 - (t - f.at) / (s.echo * 1000))) }
    if (w <= 0 && !s.paused && (Date.now() - clueAt > 9000 || R.finds.has('all/' + clueI) || clueI < 0)) nextClue()
  }, 120)
  return {
    update(r) {
      R = r; const s = R.s; put(title, KINDS[s.kind].icon + ' ' + s.title); put(pause, s.paused ? '▶ 계속' : 'Ⅱ 정지'); hint.disabled = s.hint >= 2 || s.paused; put(hint, '💡 힌트' + (s.hint ? ' ' + s.hint + '/2' : '')); more.disabled = !s.endAt; pin.big?.set(here(R.ps).length)
      put(left, all() ? `남은 낱말 ${s.size - R.finds.size}개` : `낱말 ${s.size}개 · ${SHARES[s.share].short}`); side.classList.toggle('race', !all())
      if (R.b?.no === s.no && all() && !grid) { grid = makeGrid(R.b, {upper: true}); field.className = 'bfield'; field.replaceChildren(grid.root); fit(); for (const f of R.finds.values()) if (now() >= f.at + s.echo * 1000) paint(f, false) }
      if (grid && R.b.kind === 'cross' && R.hints) R.hints.items.forEach((h, i) => { const x = R.b.items[i]; [...h].forEach((t, k) => { if (t !== '.') grid.hintLetter(x.a + k * (x.d ? R.b.cols : 1), t) }) })
      const k = JSON.stringify([s.scores, s.teams, R.ps.length, R.done]); if (k !== sig) { sig = k; ranking(ranks, s.share === 'team' ? {...s, teams: []} : s, R.ps, {max: all() ? 8 : 6}); put(head, s.share === 'team' ? '활약 중인 친구' : '실시간 순위'); if (!all()) lanes() }
    },
    find(f) {
      const s = R.s, x = R.b?.items[f.i], p = who(f.uid); if (!x) return
      if (!all()) return void said(p, el('b', '', p ? display(p) : ''), ` 낱말 하나! +${f.pts}`)
      if (s.echo) { const e = said(p, el('b', '', p ? display(p) : '친구'), ` 찾음! ${x.num ? x.num + '번' : '“' + text(x) + '”'}`, el('small', '', `${s.echo}초 안에 찾으면 덤 +2`)); e.classList.add('wait'); wait.set(f.i, e); sound('also') }
    },
    also(m) { const p = who(m.uid), e = wait.get(m.i); if (e && p) { const f = faceEl(p, 24); f.classList.add('alsoface'); e.append(f) } },
    done(d) { const s = R.s, k = R.done.findIndex(x => x[0] === d[0]) + 1, p = s.share === 'team' ? null : who(d[0]); said(p, el('b', '', p ? display(p) : teamName(s, +d[0].slice(1)) + ' 팀'), ` 🏁 ${k}등 완주! +${d[1]}`); fireworks(k === 1); sound('done') },
    dispose() { stop(); ro.disconnect(); removeEventListener('keydown', hot); pin.big?.close(); music('off') }
  }
}
