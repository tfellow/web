/* MY Word Splash · 학생 화면 (Claude, 2026-12-29) */
import {player, records, watchRoom} from './api.js?v=2'
import {main, div, el, btn, link, put, query, note, pop, sc, place, colorOf, teamName, audioBtn, fireworks, pico, scenery, blob, soft, motion, speakBtn} from './ui.js?v=2'
import {faceEl} from './avatar.js?v=2'
import {boot, brand, logo, logout, connection, about, rulesOf} from './common.js?v=2'
import {play} from './play.js?v=2'
import {speak, sound, music} from './sound.js?v=2'
import {KINDS} from './rules.js?v=2'
if (location.hash === '#/teacher') location.replace('teacher.html' + location.search)
else boot(false, me => {
  let stop = null, timer = 0, view = null, key = '', room = null
  const quiet = () => { clearInterval(timer); view?.dispose?.(); view = null; key = '' }
  function home() {
    stop?.(); stop = null; quiet(); scenery('title'); music('off')
    const rooms = div('rooms'), pin = el('input', 'pinin'); pin.inputMode = 'numeric'; pin.maxLength = 6; pin.placeholder = 'PIN 6자리'; pin.setAttribute('aria-label', '방 번호(PIN)'); pin.onkeydown = e => { if (e.key === 'Enter') join(pin.value) }
    main.replaceChildren(div('page splash', logo(), div('panel stack boarding', div('me', faceEl(me, 92), div('', me.nick), me.av ? null : link('MY Planet에서 내 캐릭터 만들기', '../planet/', 'small ghost')), rooms, div('row join', pin, btn('들어가기', () => pin.value.trim() ? join(pin.value) : pin.focus(), 'primary big')),
      div('wrap', btn('내 기록', mine, 'ghost'), link('혼자 워드서치', '../wordsearch/', 'ghost'), link('혼자 크로스워드', '../crossword/', 'ghost')), div('wrap', link('설명서', 'guide.html', 'small ghost'), audioBtn(), logout()))))
    let old = '-'
    const look = async () => { const l = await player.openGames().catch(() => null); if (!l) return; const k = JSON.stringify(l); if (k === old) return; old = k; rooms.replaceChildren(...l.length ? l.map(g => btn(div('', el('b', '', g.title), el('small', '', (g.mine ? '다시 들어가기 · ' : '') + g.count + '명')), () => join(g.gameId), 'primary room')) : [div('muted', '선생님이 방을 열면 여기에 떠요.')]) }
    look(); timer = setInterval(() => { if (!document.hidden) look() }, 5000 + Math.random() * 2500)
  }
  async function join(k) {
    try {
      const {gameId: id} = await player.join(k); quiet(); stop?.(); if (query.has('join')) history.replaceState(null, '', location.pathname)
      stop = await watchRoom(id, {onChange: r => { room = r; show(id) }, onFind: f => view?.find?.(f), onDone: d => view?.done?.(d), onGone: () => { note('방이 닫혔어요.'); home() }})
    } catch (e) { note(e.message) }
  }
  const leave = async () => { const id = room?.id; stop?.(); stop = null; if (id) await player.leave(id); home() }
  function show(id) {
    const s = room.s, k = s.status + s.no + (s.kind || ''); document.body.dataset.kind = s.kind || ''
    if (k !== key) { view?.dispose?.(); clearInterval(timer); key = k; view = s.status === 'play' ? play({id, me, leave}) : s.status === 'end' ? result() : s.status === 'final' ? final() : lobby() }
    view.update?.(room)
  }
  const mineOf = () => room.ps.find(p => p.uid === me.uid) || me
  /* 기다리는 화면: 규칙을 읽고, 화면을 눌러 내 물감을 튀겨 보며 놀아요 */
  function lobby() {
    scenery('lobby'); const face = div('', faceEl(me, 84)), who = el('h2'), info = div('chips'), rules = el('ol', 'rules'), next = div('nextgame'), pad = div('pad'), root = div('page wait', pad, div('row between', connection(), brand(), btn('나가기', leave, 'small ghost')), div('panel stack', face, who, next, info, rules, div('muted', '기다리는 동안 화면을 톡톡 눌러 물감을 튀겨 보세요!')))
    main.replaceChildren(root); let c = '#ff5a7a', n = 0
    root.onpointerdown = e => { if (e.target.closest('button,a')) return; const d = div('drop'), r = 46 + Math.random() * 90; d.innerHTML = `<svg viewBox="-1.7 -1.7 3.4 3.4"><path d="${blob()}" fill="${c}"/></svg>`; d.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;width:${r}px;height:${r}px`; pad.append(d); sound('splash'); if (motion()) d.animate([{transform: 'translate(-50%,-50%) scale(.1)'}, {transform: 'translate(-50%,-50%) scale(1.15)'}, {transform: 'translate(-50%,-50%) scale(1)'}], 260); if (++n > 36) pad.firstChild.remove() }
    return {update({s, ps}) {
      const p = mineOf(); c = colorOf(s, p); face.firstChild.style.boxShadow = `0 0 0 7px ${c}`; face.firstChild.style.borderRadius = '50%'
      put(who, me.nick + (s.teams.length && p.team != null ? ' · ' + teamName(s, p.team) + ' 팀' : '')); info.replaceChildren(...about(s).slice(1).map(t => el('span', 'chip', t)), el('span', 'chip', ps.filter(x => x.online !== false).length + '명'))
      put(next, s.kind ? (s.no > 1 ? s.no + '번째 게임 · ' : '이번 게임 · ') + KINDS[s.kind].icon + ' ' + KINDS[s.kind].name : '선생님이 게임을 고르고 있어요'); rules.replaceChildren(...s.kind ? rulesOf(s).map(t => el('li', '', t)) : [])
    }}
  }
  function wordRows(items, got) {
    const row = x => div('wrow' + (got.has(x.i) ? ' ok' : ''), el('b', '', x.w), speakBtn(x.w, speak), div('', el('span', '', x.ko || ''), x.en ? el('small', '', x.en.replaceAll('~', '____')) : ''))
    const no = items.filter(x => !got.has(x.i)), yes = items.filter(x => got.has(x.i))
    return div('words', no.length ? el('h3', '', `다시 볼 낱말 ${no.length}개`) : el('h3', '', '낱말을 모두 찾았어요!'), ...no.map(row), yes.length ? el('h3', '', `내가 찾은 낱말 ${yes.length}개`) : '', ...yes.map(row))
  }
  function result() {
    scenery('final'); const box = div('page narrow'); main.replaceChildren(box); let drawn = ''
    return {update(R) {
      const {s, ps, b} = R, k = [b?.open, s.v].join(); if (k === drawn) return; drawn = k
      const mine = sc(s, me.uid), n = place(s, ps, me.uid), t = mineOf().team, tk = s.teams.length && t != null ? 1 + s.teams.filter(x => x.pts > s.teams[t].pts).length : 0
      box.replaceChildren(div('row between', connection(), brand(), btn('나가기', leave, 'small ghost')), div('panel stack', faceEl(me, 92), el('h1', '', tk ? `${teamName(s, t)} 팀 ${tk}등!` : mine[0] ? `${n}등!` : '수고했어요!'), div('bigscore', mine[0] + '점'), div('chips', el('span', 'chip', `찾은 낱말 ${mine[1]}개`), mine[2] ? el('span', 'chip', `덤 ${mine[2]}번`) : '', tk && mine[0] ? el('span', 'chip', `개인 ${n}등`) : '', s.no > 1 ? el('span', 'chip', `오늘 총점 ${mine[3]}점`) : ''), div('muted', '다음 게임을 기다리며 낱말을 다시 봐요.')), b?.open ? div('panel', wordRows(b.items, new Set(R.mine.keys()))) : div('loading small', '낱말을 가져와요…'))
      if (!result.did) { result.did = s.no; fireworks(n <= 3); sound(n <= 3 ? 'award' : 'end') }
    }, dispose() { result.did = 0 }}
  }
  function final() {
    scenery('final'); const box = div('page narrow'); main.replaceChildren(box); fireworks(true); sound('award')
    return {update({s, ps}) { const n = place(s, ps, me.uid, true), t = mineOf().team; box.replaceChildren(brand(), div('panel stack', faceEl(me, 120), el('h1', '', sc(s, me.uid)[3] ? `오늘의 총점 ${n}등!` : '오늘도 수고했어요!'), div('bigscore', sc(s, me.uid)[3] + '점'), s.teams.length && t != null ? div('chips', el('span', 'chip', `${teamName(s, t)} 팀 ${s.teams[t].total}점`)) : '', div('muted', `게임 ${s.no}판을 함께 했어요. 수고했어요!`), btn('내 기록 보기', mine, 'ghost'), btn('처음으로', leave, 'primary'))) }}
  }
  async function mine() {
    const l = await records.mine(), box = pop(el('h2', '', '내 기록'), l.length ? div('stack', ...l.map(g => { const d = el('details', 'rec', el('summary', '', el('b', '', `${KINDS[g.kind].icon} ${KINDS[g.kind].name}`), ` ${new Date(g.at).toLocaleDateString('ko-KR', {month: 'long', day: 'numeric'})} · ${g.rank}등 / ${g.of}명 · ${g.pts}점 · 낱말 ${g.n + g.also}개`)); d.ontoggle = () => { if (d.open && d.childElementCount < 2) d.append(wordRows(g.words.map((x, i) => ({...x, i})), new Set(g.words.flatMap((x, i) => x.ok ? [i] : [])))) }; return d })) : div('muted', '함께 한 게임이 여기에 쌓여요.')); box.classList.add('wide')
  }
  home(); if (query.get('join')) join(query.get('join'))
})
