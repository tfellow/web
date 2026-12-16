// 문제 풀기: 실전 모의고사(타이머·답안지) / 바로 채점하는 연습
import * as api from './api.js?v=2'
import {art, bar, esc, $, $$, state, SUBJ, shuffle, unit, save, mark, unitStat, stem, scoreBar, say} from './ui.js?v=2'
export const views = {}
let S = null, tick, keyFn                                   // 지금 푸는 문제 묶음
const N = '①②③④', LIMIT = 40 * 60e3

export function leave() {                                   // 화면을 떠날 때: 실전은 남은 시간과 함께 저장, 연습은 푼 만큼 기록
  clearInterval(tick); if (keyFn) removeEventListener('keydown', keyFn); keyFn = null
  const s = S; S = null
  if (!s || s.over || !state.me || !state.p) return
  if (s.exam) keep(s); else if (s.log.length) finish(s)
}
const left = s => Math.max(0, s.end - Date.now())
const keep = s => { state.p.exam = {paper: s.paper, picks: s.picks, flags: s.flags, left: left(s), at: s.at, i: s.i}; save() }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && S?.exam && !S.over) keep(S) }, true)

/* ---------- 모의고사 목록 ---------- */
views.mock = async el => {
  const [mocks, all] = await Promise.all([api.loadMocks(), api.myAttempts()]), p = state.p
  bar('A1', '모의고사')
  const header = `<header class="mockhead">${art('mock')}<p class="lead">실전은 40문제를 40분 안에 풀고 한꺼번에 채점해요. 연습은 시간 제한 없이 한 문제씩 바로 해설을 봐요.</p></header>`
  const table = papers => `<table class="list mocks"><thead><tr><th>회차</th><th>최고 점수</th><th>푼 횟수</th><th></th></tr></thead><tbody>${papers.map(m => {
    const a = all.filter(x => x.paper === m.id && x.mode === 'exam'), best = a.length ? Math.max(...a.map(x => x.score)) : null, going = p.exam?.paper === m.id
    const passed = a.some(x => x.pass)
    return `<tr class="${going ? 'going' : passed ? 'passed' : a.length ? 'tried' : 'new'}"><th scope="row">${+m.id.slice(1)}회 <span>${going ? '푸는 중' : passed ? '합격선 넘음' : a.length ? '합격선 아래' : '안 푼 회차'}</span></th><td>${scoreBar(best)}</td><td>${a.length}번</td><td class="act"><a class="btn main" href="#/solve/mock/${m.id}">${going ? '이어서 풀기' : '실전'}</a> <a class="btn" href="#/solve/practice/${m.id}">연습</a></td></tr>`
  }).join('')}</tbody></table>`
  el.innerHTML = `<section>${header}<div class="mocklist">${table(mocks.slice(0, 5))}${table(mocks.slice(5))}</div></section>`
}

/* ---------- 문제 고르기 ---------- */
views.solve = async (el, kind, arg, alive) => {
  const Q = await api.loadQuestions(), p = state.p, pool = [...Q.values()].filter(q => !q.mock)
  let ids = [], title = '', back = '#/home'
  if (kind === 'mock' || kind === 'practice') {
    const m = (await api.loadMocks()).find(x => x.id === arg)
    if (!m) throw Error('없는 회차예요.')
    if (kind === 'mock' && p.exam && p.exam.paper !== arg && !await ask(`${+p.exam.paper.slice(1)}회를 풀던 중이에요. 새로 시작하면 풀던 답은 지워져요.`, '새로 시작')) { if (alive()) location.hash = '#/mock'; return }
    ids = m.q; title = `모의고사 ${+arg.slice(1)}회`; back = '#/mock'
  } else if (kind === 'unit') {
    if (!unit(arg)) throw Error('없는 단원이에요.')
    const mine = shuffle(pool.filter(q => q.unit === arg)), rank = q => p.done[q.id] == null ? 0 : p.done[q.id] ? 2 : 1
    ids = mine.sort((a, b) => rank(a) - rank(b)).map(q => q.id); title = unit(arg).title; back = '#/learn/' + arg
  } else if (kind === 'review') {
    ids = shuffle(Object.keys(p.wrong).filter(id => Q.has(id) && (!arg || id.startsWith(arg)))).slice(0, 20); title = '오답 다시 풀기'; back = '#/wrong'
  } else {
    const st = unitStat(), need = u => { const s = st[u]; return s ? 1 - s.c / s.n + 2 / (s.n + 2) : 1 }, cnt = {}
    const pick = pool.map(q => [q, need(q.unit) + (p.done[q.id] == null ? .6 : p.done[q.id] ? -1 : .4) + Math.random() * .4]).sort((a, b) => b[1] - a[1])
    for (const [q] of pick) { if (ids.length >= 10) break; if ((cnt[q.unit] || 0) < 2) { cnt[q.unit] = (cnt[q.unit] || 0) + 1; ids.push(q.id) } }
    title = '약한 단원 10문제'; kind = 'quick'
  }
  if (!alive()) return
  const list = ids.map(id => Q.get(id)).filter(Boolean)
  if (!list.length) { bar('A1', title); el.innerHTML = `<section class="empty"><h2>풀 문제가 없어요</h2><a class="btn main" href="${back}">돌아가기</a></section>`; return }
  const old = kind === 'mock' && p.exam?.paper === arg ? p.exam : null
  if (kind === 'mock' && !old && !await ask('40문제, 40분이에요. 중간에 나가도 푼 답과 남은 시간이 저장돼요.', '시작하기')) { if (alive()) location.hash = back; return }
  if (!alive()) return
  S = {kind, exam: kind === 'mock', paper: kind === 'mock' || kind === 'practice' ? arg : null, unit: kind === 'unit' ? arg : null, list, title, back, el, i: old?.i || 0,
    picks: old?.picks || {}, flags: old?.flags || {}, end: Date.now() + (old?.left ?? LIMIT), at: old?.at || new Date().toISOString(), t0: Date.now(), log: [], over: false}
  document.body.classList.add('solving')
  keyFn = e => {
    if (!S || S.over || e.ctrlKey || e.altKey || e.metaKey || $('dialog[open],.ce-login')) return
    if (/^[1-4]$/.test(e.key)) choose(+e.key)
    else if (e.key === 'ArrowRight') move(1)
    else if (e.key === 'ArrowLeft') move(-1)
  }
  addEventListener('keydown', keyFn)
  if (S.exam) {
    let n = 0; keep(S)
    tick = setInterval(() => { clock(); if (++n % 30 === 0) keep(S); if (left(S) <= 0) { $('dialog[open]')?.close(); say('시간이 다 되었어요'); grade() } }, 1000)
  }
  draw()
}
function ask(msg, yes) {
  return new Promise(ok => {
    const d = document.createElement('dialog'); d.className = 'ask'
    d.innerHTML = `<p>${esc(msg)}</p><form method="dialog"><button class="btn" value="">돌아가기</button><button class="btn main" value="1">${esc(yes)}</button></form>`
    document.body.append(d); d.onclose = () => { ok(d.returnValue === '1'); d.remove() }; d.showModal(); $('.main', d).focus()
  })
}
function clock() {
  const b = $('#clock'); if (!b || !S) return
  const s = Math.ceil(left(S) / 1000)
  b.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; b.classList.toggle('hurry', s <= 300)
}

/* ---------- 한 문제 ---------- */
function draw() {
  const s = S, q = s.list[s.i], pick = s.picks[s.i], open = !s.exam && pick, sj = q.unit < 'u16' ? 1 : 2
  bar(`${s.i + 1}/${s.list.length}`, s.title, s.exam ? '<b id="clock"></b>' : '')
  s.el.innerHTML = `<div class="solve ${s.exam ? 'exam' : ''}"><section class="paper">
    <p class="qmeta">${s.paper ? `${sj}과목 ${SUBJ[sj]}` : esc(unit(q.unit).title)}</p>
    <div class="q"><span class="qno">${s.i + 1}</span><div>${stem(q)}</div></div>
    <ol class="opts" id="opts">${q.opts.map((o, i) => `<li><button data-n="${i + 1}" ${open ? 'disabled' : ''} class="${pick === i + 1 ? 'on' : ''}${open ? (q.ans === i + 1 ? ' right' : pick === i + 1 ? ' miss' : '') : ''}"${s.exam ? ` aria-pressed="${pick === i + 1}"` : ''}><span>${N[i]}</span><span class="ot">${esc(o)}</span></button></li>`).join('')}</ol>
    ${open ? explain(q, pick) : ''}
  </section>
  ${s.exam ? `<aside class="omr"><h2>답안지</h2><div class="omrs">${s.list.map((_, i) => `<button data-i="${i}" class="${s.picks[i] ? 'f' : ''}${s.flags[i] ? ' g' : ''}"${i === s.i ? ' aria-current="true"' : ''} aria-label="${i + 1}번 ${s.picks[i] ? s.picks[i] + '번 답함' : '안 풂'}${s.flags[i] ? ', 표시함' : ''}">${i + 1}<b>${s.picks[i] ? N[s.picks[i] - 1] : ''}</b></button>`).join('')}</div><button class="btn main wide" id="submit">제출하고 채점하기</button></aside>` : ''}
  </div><div class="qbar"><button class="btn" id="prev" ${s.i ? '' : 'disabled'}>이전</button>${s.exam ? `<button class="btn flag" id="flag" aria-pressed="${!!s.flags[s.i]}">${s.flags[s.i] ? '표시 지우기' : '표시해 두기'}</button>` : `<a class="btn" href="${s.back}">그만하기</a>`}
  <button class="btn main" id="next" ${!s.exam && !pick ? 'disabled' : ''}>${s.i < s.list.length - 1 ? '다음' : s.exam ? '제출' : '결과 보기'}</button></div>`
  $$('#opts button').forEach(b => { b.onclick = () => choose(+b.dataset.n) })
  $('#prev').onclick = () => move(-1); $('#next').onclick = () => move(1)
  if (!s.exam) return
  clock(); $('#submit').onclick = submit
  $('#flag').onclick = () => { if (s.flags[s.i]) delete s.flags[s.i]; else s.flags[s.i] = 1; keep(s); draw() }
  $$('.omrs button').forEach(b => { b.onclick = () => { s.i = +b.dataset.i; draw(); scrollTo(0, 0) } })
}
const explain = (q, pick) => `<div class="why ${pick === q.ans ? 'ok' : 'no'}"><b>${pick === q.ans ? '맞았어요' : `${pick ? '' : '안 푼 문제예요. '}정답은 ${N[q.ans - 1]}번이에요`}</b><p>${esc(q.why)}</p><ol class="ow">${q.optWhy.map((w, i) => `<li class="${i + 1 === q.ans ? 'a' : ''}"><span>${N[i]}</span><span>${esc(w)}</span></li>`).join('')}</ol><p class="tip"><b>요령</b> ${esc(q.tip)}</p><p class="more"><a href="#/learn/${q.unit}">${esc(unit(q.unit).title)} 핵심 정리 보기</a></p></div>`
function choose(n) {
  const s = S, q = s.list[s.i]
  if (s.exam) { s.picks[s.i] = n; keep(s); draw(); $(`#opts [data-n="${n}"]`)?.focus({preventScroll: true}); return }
  if (s.picks[s.i]) return
  const ok = n === q.ans
  s.picks[s.i] = n; s.log.push([q.id, n, ok ? 1 : 0]); mark(q.id, ok); save(); draw()
  say(ok ? '맞았어요' : `틀렸어요. 정답은 ${q.ans}번`); $('#next').focus({preventScroll: true}); $('.why').scrollIntoView({block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'})
}
function move(d) {
  const s = S, j = s.i + d
  if (j < 0 || d > 0 && !s.exam && !s.picks[s.i]) return
  if (j >= s.list.length) return s.exam ? submit() : practiceEnd()
  s.i = j; if (s.exam) keep(s)
  draw(); scrollTo(0, 0)
}
async function submit() {
  const s = S, empty = s.list.length - Object.keys(s.picks).length
  if (await ask(empty ? `안 푼 문제가 ${empty}개 있어요. 제출할까요?` : '모두 풀었어요. 제출하고 채점할까요?', '제출하기') && S === s && !s.over) grade()
}

/* ---------- 채점 ---------- */
function finish(s) {                                        // 연습 기록 저장
  s.over = true
  const c = s.log.filter(x => x[2]).length
  api.saveAttempt({id: crypto.randomUUID(), mode: s.kind, paper: s.paper, unit: s.unit, total: s.log.length, correct: c, score: Math.round(c / s.log.length * 100), answers: s.log, ms: Date.now() - s.t0}).catch(console.warn)
  return c
}
function practiceEnd() {
  const s = S, c = finish(s), miss = s.log.filter(x => !x[2]), Q = new Map(s.list.map(q => [q.id, q]))
  document.body.classList.remove('solving')
  bar('A1', `${s.title} 결과`)
  s.el.innerHTML = `<section class="empty"><h2>${s.log.length}문제 가운데 ${c}문제 맞혔어요</h2><p>${miss.length ? '틀린 문제는 오답 노트에 넣어 두었어요.' : '모두 맞혔어요. 이 기세로 가요!'}</p><p><a class="btn main" href="${s.back}">돌아가기</a> ${miss.length ? '<a class="btn" href="#/wrong">오답 노트</a>' : ''}</p></section>${miss.length ? `<section><h2>틀린 문제</h2>${miss.map(([id, n]) => item(Q.get(id), n)).join('')}</section>` : ''}`
  scrollTo(0, 0)
}
const item = (q, n, no, cls = '') => `<details class="rev ${cls}"><summary>${no ? `<span class="qno">${no}</span>` : ''}<span>${esc(q.stem)}</span></summary>${stem(q, true)}<ol class="opts still">${q.opts.map((o, i) => `<li class="${q.ans === i + 1 ? 'right' : n === i + 1 ? 'miss' : ''}"><span>${N[i]}</span><span class="ot">${esc(o)}</span></li>`).join('')}</ol>${explain(q, n)}</details>`
function meter(name, value, cut, count = '') {
  return `<div class="meter"><div><b>${name}</b> ${count}<strong>${value}점</strong></div>
    <div class="track" style="--cut:${cut}%;--v:${value}%"><i class="${value < cut ? 'below' : ''}"></i><span>${cut}점</span></div></div>`
}
function grade() {
  const s = S; s.over = true; clearInterval(tick); document.body.classList.remove('solving')
  const ans = s.list.map((q, i) => [q.id, s.picks[i] || 0, s.picks[i] === q.ans ? 1 : 0]), sum = a => a.reduce((n, x) => n + x[2], 0)
  const c1 = sum(ans.slice(0, 20)), c2 = sum(ans.slice(20)), s1 = c1 * 5, s2 = c2 * 5, score = (s1 + s2) / 2, pass = s1 >= 40 && s2 >= 40 && score >= 60, ms = LIMIT - left(s)
  ans.forEach(([id, , ok]) => mark(id, !!ok)); state.p.exam = null; save()
  api.saveAttempt({id: crypto.randomUUID(), mode: 'exam', paper: s.paper, score: Math.floor(score), s1, s2, pass, total: 40, correct: c1 + c2, answers: ans, ms}).catch(console.warn)
  const low = [s1 < 40 && SUBJ[1], s2 < 40 && SUBJ[2]].filter(Boolean)
  const need = pass ? '이대로면 합격이에요. 다른 회차도 안정적으로 넘는지 확인해 봐요.' : low.length ? `${low.join(', ')} 점수가 40점보다 낮아요. 여기부터 다시 봐요.` : `평균 60점까지 ${24 - c1 - c2}문제 남았어요.`
  const us = {}; s.list.forEach((q, i) => { const u = us[q.unit] ||= {n: 0, c: 0}; u.n++; u.c += ans[i][2] })
  const weak = Object.entries(us).filter(([, x]) => x.c < x.n).sort((a, b) => (b[1].n - b[1].c) - (a[1].n - a[1].c)).slice(0, 6)
  bar('A1', `${s.title} 결과`)
  s.el.innerHTML = `<section class="result ${pass ? 'pass' : ''}"><div class="verdict">
    ${art(pass ? 'pass' : 'retry')}<div><p class="score"><b>${score}</b>점</p><span class="stamp big ${pass ? 'ok' : ''}">${pass ? '합격선 넘음' : '합격선 아래'}</span></div></div>
    <div class="breakdown"><p>${need}</p>
      ${meter(SUBJ[1], s1, 40, `${c1}/20`)}
      ${meter(SUBJ[2], s2, 40, `${c2}/20`)}
      ${meter('평균', score, 60)}
      <div class="elapsed">걸린 시간 <b>${Math.floor(ms / 6e4)}분 ${Math.floor(ms % 6e4 / 1000)}초</b></div>
    </div></section>
  ${weak.length ? `<section><h2>다시 볼 단원</h2><div class="chips">${weak.map(([u, x]) => `<a href="#/learn/${u}">${esc(unit(u).title)} ${x.c}/${x.n}</a>`).join('')}</div></section>` : ''}
  <section><h2>문항별 결과</h2><p class="muted">문제를 누르면 해설을 볼 수 있어요. <label class="ck"><input type="checkbox" id="miss" checked> 틀린 문제만</label></p><div id="items" class="only">${s.list.map((q, i) => item(q, s.picks[i], i + 1, ans[i][2] ? 'good' : 'bad')).join('')}</div><p><a class="btn" href="#/mock">모의고사 목록</a></p></section>`
  $('#miss').onchange = e => $('#items').classList.toggle('only', e.target.checked); scrollTo(0, 0)
}
