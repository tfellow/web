// 홈 · 핵심 정리 · 외우기 · 오답 노트 · 나의 기록 · 시험 안내
import * as api from './api.js?v=2'
import {art, icon, bar, esc, $, $$, state, SUBJ, day, addDays, daysTo, shuffle, unit, save, touch, streak, unitStat, unitGrid, legend, scoreBar, MODE, ago, when, say} from './ui.js?v=2'
export const views = {}
const uno = id => +id.slice(1)
const dueCards = () => Object.entries(state.p.srs).filter(([, c]) => c.due <= day()).map(([k]) => k)

/* ---------- 홈 ---------- */
views.home = async el => {
  const p = state.p, me = state.me, left = p.date ? daysTo(p.date) : null
  bar('A1', '오늘의 공부', left != null && left >= 0 ? `<b class="dday">${left ? 'D-' + left : 'D-DAY'}</b>` : '')
  const unread = state.units.filter(u => !p.read[u.id]), wrong = Object.keys(p.wrong).length, due = dueCards().length
  const per = p.date && left > 0 ? Math.max(1, Math.ceil(unread.length / Math.max(1, left - 3))) : 2
  const mocks = me ? (await api.myAttempts()).filter(a => a.mode === 'exam') : []
  const jobs = []
  if (p.exam) jobs.push(['풀던 모의고사 이어서 풀기', `${+p.exam.paper.slice(1)}회 · ${Object.keys(p.exam.picks).length}/40문제 답함`, `#/solve/mock/${p.exam.paper}`])
  unread.slice(0, Math.min(per, 4)).forEach(u => jobs.push([`${uno(u.id)}. ${u.title}`, '핵심 정리 읽고 12문제 풀기', `#/learn/${u.id}`]))
  if (due) jobs.push([`외울 카드 ${due}장`, '오늘 다시 볼 차례예요', '#/memo/card'])
  if (wrong) jobs.push([`오답 ${wrong}문제`, '두 번 이어서 맞히면 졸업이에요', '#/wrong'])
  if (me) jobs.push(['약한 단원 10문제', '덜 풀었거나 많이 틀린 단원에서 골라요', '#/solve/quick'])
  if (me && (unread.length < 8 || left != null && left < 7)) jobs.push(['실전 모의고사', '40문제 · 40분', '#/mock'])
  const last = mocks[0]
  el.innerHTML = `
  <section class="today${me ? '' : ' guest'}">
    <h2>${me ? `${esc(me.name)} 님, 오늘 할 일이에요` : '2027년 새 출제기준으로 준비해요'}</h2>
    ${art('hero')}
    ${me ? '' : '<div class="intro"><p>Windows 11과 AI 기초까지, 바뀐 시험 범위를 28개 단원으로 나눠 공부해요. 로그인하면 문제를 풀고 기록을 남길 수 있어요.</p><div><button class="btn main" data-login>로그인하고 시작하기</button> <a class="btn" href="#/learn">핵심 정리 먼저 보기</a></div></div>'}
    <ol class="jobs">${jobs.slice(0, 6).map(([a, b, h]) => `<li><a href="${h}">${icon(h.startsWith('#/learn') ? 'learn' : h.startsWith('#/memo') ? 'memo' : h === '#/wrong' ? 'wrong' : 'mock')}<b>${esc(a)}</b><span>${esc(b)}</span></a></li>`).join('')}</ol>
    ${me ? `<dl class="metrics">
      <div><dt>${icon('date')}<label for="date">시험 보는 날</label></dt><dd><input type="date" id="date" value="${esc(p.date)}" min="${day()}"></dd></div>
      <div><dt>${icon('learn')}읽은 단원</dt><dd><b>${28 - unread.length}</b> / 28 <progress value="${28 - unread.length}" max="28" aria-label="읽은 단원"></progress></dd></div>
      <div><dt>${icon('days')}이어서 공부한 날</dt><dd><b>${streak()}</b>일</dd></div>
      <div><dt>${icon('me')}최근 모의고사</dt><dd>${last ? `<b>${last.score}</b>점 <span class="stamp ${last.pass ? 'ok' : ''}">${last.pass ? '합격선 넘음' : '합격선 아래'}</span>` : '아직 없어요'}</dd></div>
    </dl>` : ''}
  </section>
  <section><h2>단원별 실력표</h2>${legend}${unitGrid(unitStat(), p.read)}</section>`
  const d = $('#date', el)
  if (d) d.onchange = () => { p.date = d.value; save(); views.home(el) }
}

/* ---------- 핵심 정리 ---------- */
const kbd = k => esc(k).split(/(\s*(?:,|\/|또는|→)\s*)/).map((part, i) => i % 2 ? part : part.split('+').map(x => x.trim() ? `<kbd>${x.trim()}</kbd>` : '').join('+')).join('')
views.learn = async (el, id) => {
  const p = state.p
  if (!unit(id)) {
    bar('A1', '핵심 정리')
    el.innerHTML = `<section><p class="lead">시험에 나오는 28개 단원이에요. 단원을 누르면 핵심 내용과 함정을 볼 수 있어요.</p>${unitGrid(unitStat(), p.read)}</section>`
    return
  }
  const u = unit(id), i = state.units.indexOf(u), prev = state.units[i - 1], next = state.units[i + 1]
  bar(id.toUpperCase(), u.title)
  el.innerHTML = `<article class="unit">
    <header class="unithead">${art(u.id)}<div><p class="crumb"><a href="#/learn">핵심 정리</a> › ${u.subject}과목 ${SUBJ[u.subject]}</p>
    <p class="lead">${esc(u.oneLine)}</p></div></header>
    <div class="unitcols"><div>
      ${u.core.map(c => `<section class="core"><h2>${esc(c.h)}</h2><ul>${c.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>`).join('')}
      ${u.keys?.length ? `<section><h2>꼭 외울 키</h2><table class="keys"><tbody>${u.keys.map(k => `<tr><th scope="row">${kbd(k.k)}</th><td>${esc(k.d)}</td></tr>`).join('')}</tbody></table></section>` : ''}
      <section><h2>함정 조심</h2><p class="muted">틀린 문장을 누르면 바른 문장이 나와요.</p><div class="traps">${u.traps.map(t => `<button class="trap" aria-expanded="false"><span class="x">${esc(t.wrong)}</span><span class="o" hidden><b>${esc(t.right)}</b><small>${esc(t.why)}</small></span></button>`).join('')}</div></section>
    </div><div class="sidecol">
      <section><h2>시험에는 이렇게</h2><ul>${u.examFocus.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>
      <section><h2>외우는 방법</h2>${u.memory.map(m => `<p><b>${esc(m.title)}</b><br>${esc(m.text)}</p>`).join('')}</section>
      <section><h2>낱말</h2><dl class="words">${u.keywords.map(k => `<dt>${esc(k.w)}</dt><dd>${esc(k.d)}</dd>`).join('')}</dl></section>
    </div></div>
    <div class="endbar"><button class="btn" id="read" aria-pressed="${!!p.read[id]}">${p.read[id] ? '✓ 읽었어요' : '읽음으로 표시'}</button><a class="btn main" href="#/solve/unit/${id}">이 단원 문제 풀기</a></div>
    <p class="pn">${prev ? `<a href="#/learn/${prev.id}">← ${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a href="#/learn/${next.id}">${esc(next.title)} →</a>` : ''}</p></article>`
  $$('.trap', el).forEach(b => { b.onclick = () => { const o = $('.o', b); o.hidden = !o.hidden; b.setAttribute('aria-expanded', !o.hidden) } })
  $('#read', el).onclick = e => {
    if (p.read[id]) delete p.read[id]; else { p.read[id] = day(); touch() }
    save()
    e.target.textContent = p.read[id] ? '✓ 읽었어요' : '읽음으로 표시'; e.target.setAttribute('aria-pressed', !!p.read[id])
  }
}

/* ---------- 외우기 ---------- */
const GAP = [1, 3, 7, 14, 30]
views.memo = async (el, kind, arg) => {
  if (kind === 'card') return cards(el, unit(arg) ? arg : '')
  if (kind === 'ox') return ox(el)
  if (kind === 'key') return keys(el)
  const p = state.p, all = state.units.reduce((n, u) => n + u.keywords.length, 0), known = Object.values(p.srs).filter(c => c.box >= 3).length
  bar('A1', '외우기')
  el.innerHTML = `<section class="trio">
    <a href="#/memo/card">${art('card')}<h2>낱말 카드</h2><p>뜻을 떠올려 보고 확인해요. 아는 카드는 1·3·7·14·30일 뒤에 다시 나와요.</p><span class="val">오늘 다시 볼 카드 ${dueCards().length}장<br>오래 기억한 카드 ${known}/${all}</span></a>
    <a href="#/memo/ox">${art('ox', true)}<h2>함정 OX</h2><p>헷갈리기 쉬운 문장 10개예요. 맞는 말인지 골라요.</p><span class="val">최고 ${p.oxBest || 0}/10</span></a>
    <a href="#/memo/key">${art('key', true)}<h2>단축키 맞히기</h2><p>설명을 보고 알맞은 키를 10번 골라요.</p><span class="val">최고 ${p.keyBest || 0}/10</span></a></section>
  <section><h2>단원을 골라 카드 외우기</h2><div class="chips">${state.units.map(u => `<a href="#/memo/card/${u.id}">${uno(u.id)}. ${esc(u.title)}</a>`).join('')}</div></section>`
}
function cards(el, uid) {
  const p = state.p, pool = []
  for (const u of state.units) if (!uid || u.id === uid) u.keywords.forEach((k, i) => pool.push({key: `${u.id}.${i}`, ...k, u}))
  const due = pool.filter(c => p.srs[c.key] && p.srs[c.key].due <= day()), fresh = pool.filter(c => !p.srs[c.key])
  const list = [...shuffle(due), ...(uid ? shuffle(fresh) : fresh.sort((a, b) => !!p.read[b.u.id] - !!p.read[a.u.id]))].slice(0, 15)
  const n = list.length; let at = 0, good = 0
  bar('B1', uid ? `낱말 카드 · ${unit(uid).title}` : '낱말 카드')
  const draw = () => {
    if (at >= n) {
      el.innerHTML = `<section class="empty"><h2>${n ? `카드 ${n}장을 봤어요` : '오늘 볼 카드는 다 봤어요'}</h2><p>${n ? `${good}장은 바로 떠올렸어요.${good < n ? ' 나머지는 내일 다시 나와요.' : ''}` : '다른 단원을 고르거나 내일 다시 와요.'}</p><a class="btn main" href="#/memo">외우기 처음으로</a></section>`
      return
    }
    const c = list[at]
    el.innerHTML = `<section class="cardbox"><p class="muted">${at + 1} / ${n} · ${esc(c.u.title)}</p><button class="flash" id="flip">
      <span class="face"><b>${esc(c.w)}</b><span>눌러서 뜻 보기</span></span>
      <span class="face back" aria-hidden="true"><b>${esc(c.w)}</b><span class="mean">${esc(c.d)}</span></span>
    </button><div class="actions"><div class="pair" id="ans" hidden><button class="btn" data-k="0">몰랐어요</button><button class="btn main" data-k="1">알았어요</button></div></div></section>`
    $('#flip', el).onclick = () => {
      $('#flip', el).classList.add('flipped')
      $('.face', el).setAttribute('aria-hidden', 'true')
      $('.back', el).removeAttribute('aria-hidden')
      $('#ans', el).hidden = false; $('#ans .main', el).focus({preventScroll: true})
    }
    $$('#ans button', el).forEach(b => { b.onclick = () => {
      const ok = b.dataset.k === '1', box = ok ? Math.min((p.srs[c.key]?.box || 0) + 1, 5) : 0
      p.srs[c.key] = {box, due: addDays(day(), ok ? GAP[box - 1] : 1)}; good += ok; at++; touch(); save(); draw()
    } })
    $('#flip', el).focus({preventScroll: true})
  }
  draw()
}
function rounds(el, cell, title, items, best, again, show) {        // 10문제짜리 짧은 놀이
  let at = 0, good = 0
  const next = () => {
    if (at >= items.length) {
      bar(cell, title)
      state.p[best] = Math.max(state.p[best] || 0, good); touch(); save()
      el.innerHTML = `<section class="empty"><h2>${items.length}개 가운데 ${good}개 맞혔어요</h2><p>${good === items.length ? '완벽해요! 다음 단계로 가요.' : '틀린 것은 핵심 정리에서 다시 봐요.'}</p><button class="btn main" id="again">한 번 더</button> <a class="btn" href="#/memo">외우기 처음으로</a></section>`
      $('#again', el).onclick = () => again(el)
      return
    }
    bar(cell, title, `<b>${at + 1}/${items.length}</b>`)
    show(items[at], ok => { good += ok; at++; say(ok ? '맞았어요' : '틀렸어요'); const b = $('#next', el); b.hidden = false; b.onclick = next; b.focus() })
  }
  next()
}
function ox(el) {
  const items = shuffle(state.units.flatMap(u => u.traps.map(t => ({...t, u})))).slice(0, 10).map(t => ({...t, truth: Math.random() < .5}))
  rounds(el, 'C1', '함정 OX', items, 'oxBest', ox, (t, done) => {
    el.innerHTML = `<section class="cardbox"><p class="muted">${esc(t.u.title)}</p><p class="big">${esc(t.truth ? t.right : t.wrong)}</p><div class="pair ox"><button class="btn" data-v="1">O 맞아요</button><button class="btn" data-v="0">X 틀려요</button></div><div id="why"></div><button class="btn main" id="next" hidden>다음</button></section>`
    $$('.ox button', el).forEach(b => { b.onclick = () => {
      const ok = (b.dataset.v === '1') === t.truth
      $$('.ox button', el).forEach(x => { x.disabled = true; if ((x.dataset.v === '1') === t.truth) x.classList.add('right'); else if (x === b) x.classList.add('miss') })
      $('#why', el).innerHTML = `<div class="why ${ok ? 'ok' : 'no'}"><b>${ok ? '맞았어요' : '아쉬워요'}</b><p>${esc(t.right)}</p><p>${esc(t.why)}</p></div>`; done(ok)
    } })
  })
}
function keys(el) {
  const pool = state.units.flatMap(u => (u.keys || []).map(k => ({...k, s: u.subject, u})))
  const norm = k => k.replace(/\s/g, '').toLowerCase()
  rounds(el, 'D1', '단축키 맞히기', shuffle(pool).slice(0, 10), 'keyBest', keys, (t, done) => {
    const others = [...new Map(shuffle(pool.filter(x => x.s === t.s && norm(x.k) !== norm(t.k) && x.d !== t.d)).map(x => [norm(x.k), x.k])).values()].slice(0, 3)
    el.innerHTML = `<section class="cardbox"><p class="muted">${SUBJ[t.s]} · ${esc(t.u.title)}</p><p class="big">${esc(t.d)}</p><div class="keyopts">${shuffle([t.k, ...others]).map(k => `<button class="btn" data-k="${esc(k)}">${kbd(k)}</button>`).join('')}</div><button class="btn main" id="next" hidden>다음</button></section>`
    $$('.keyopts button', el).forEach(b => { b.onclick = () => {
      $$('.keyopts button', el).forEach(x => { x.disabled = true; if (x.dataset.k === t.k) x.classList.add('right'); else if (x === b) x.classList.add('miss') }); done(b.dataset.k === t.k)
    } })
  })
}

/* ---------- 오답 노트 ---------- */
const WHY = ['몰랐어요', '헷갈렸어요', '실수했어요']
views.wrong = async el => {
  const p = state.p, Q = await api.loadQuestions(), ids = Object.keys(p.wrong).filter(id => Q.has(id)).sort()
  bar('A1', '오답 노트', ids.length ? `<b>${ids.length}문제</b>` : '')
  if (!ids.length) { el.innerHTML = `<section class="empty">${art('empty')}<h2>남은 오답이 없어요</h2><p>문제를 풀다 틀리면 여기에 모여요. 두 번 이어서 맞히면 저절로 빠져요.</p><a class="btn main" href="#/solve/quick">약한 단원 10문제 풀기</a></section>`; return }
  const by = {}
  ids.forEach(id => (by[id.slice(0, 3)] ||= []).push(id))
  el.innerHTML = `<section><p class="lead">다시 풀어서 두 번 이어 맞히면 졸업이에요. 왜 틀렸는지 표시해 두면 복습하기 쉬워요.</p><p><a class="btn main" href="#/solve/review">오답 다시 풀기${ids.length > 20 ? ' (20문제)' : ''}</a></p>
  ${Object.entries(by).map(([u, list]) => `<h2 class="uh">${art(u, true)}${esc(unit(u).title)} <a href="#/solve/review/${u}">이 단원만 풀기</a></h2><ul class="wrongs">${list.map(id => {
    const q = Q.get(id), w = p.wrong[id]
    return `<li><span class="t">${esc(q.stem)}</span><span class="m">${w.n}번 틀림${w.ok ? ' · 한 번 더 맞히면 졸업' : ''} · ${ago(w.at)}</span><span class="r">${WHY.map((t, i) => `<button data-id="${id}" data-w="${i}" aria-pressed="${w.why === i}">${t}</button>`).join('')}</span></li>`
  }).join('')}</ul>`).join('')}</section>`
  $$('[data-w]', el).forEach(b => { b.onclick = () => {
    const w = p.wrong[b.dataset.id], v = +b.dataset.w; w.why = w.why === v ? '' : v; save()
    $$(`[data-id="${b.dataset.id}"]`, el).forEach(x => x.setAttribute('aria-pressed', w.why === +x.dataset.w))
  } })
}

/* ---------- 나의 기록 ---------- */
views.me = async el => {
  const p = state.p, me = state.me, all = await api.myAttempts(), ex = all.filter(a => a.mode === 'exam')
  bar('A1', '나의 기록')
  el.innerHTML = `<section class="two"><div><h2>${esc(me.name)}</h2><p class="muted">${esc(me.email)}</p>
    <dl class="nums"><div><dt>푼 문제</dt><dd>${Object.keys(p.done).length}</dd></div><div><dt>모의고사</dt><dd>${ex.length}번</dd></div><div><dt>합격선 넘은 횟수</dt><dd>${ex.filter(a => a.pass).length}번</dd></div><div><dt>이어서 공부한 날</dt><dd>${streak()}일 <small>최고 ${p.streak.best || 0}일</small></dd></div></dl></div>
    <p class="right"><button class="btn" id="out">로그아웃</button></p></section>
  <section><h2>모의고사 점수</h2>${ex.length ? `<div class="scroll"><table class="list"><thead><tr><th>날짜</th><th>회차</th><th>${SUBJ[1]}</th><th>${SUBJ[2]}</th><th>평균</th><th>결과</th></tr></thead><tbody>${ex.slice(0, 30).map(a => `<tr><td>${when(a.at)}</td><td>${+a.paper.slice(1)}회</td><td>${scoreBar(a.s1, 40)}</td><td>${scoreBar(a.s2, 40)}</td><td>${scoreBar(a.score)}</td><td><span class="stamp ${a.pass ? 'ok' : ''}">${a.pass ? '합격선 넘음' : '합격선 아래'}</span></td></tr>`).join('')}</tbody></table></div>` : '<p>아직 모의고사 기록이 없어요. <a href="#/mock">모의고사 풀러 가기</a></p>'}</section>
  <section><h2>단원별 실력표</h2>${legend}${unitGrid(unitStat(), p.read)}</section>
  <section><h2>최근에 푼 것</h2>${all.length ? `<ul class="recent">${all.slice(0, 15).map(a => `<li><span>${when(a.at)}</span><b>${MODE[a.mode] || ''}${a.paper ? ` ${+a.paper.slice(1)}회` : a.unit ? ` · ${esc(unit(a.unit)?.title)}` : ''}</b><span>${a.correct}/${a.total}</span></li>`).join('')}</ul>` : '<p class="muted">아직 없어요.</p>'}</section>`
  $('#out', el).onclick = () => api.signOut()
}

/* ---------- 시험 안내 ---------- */
views.info = async el => {
  bar('A1', '시험 안내')
  const plans = [[7, '7일', '하루 6~7단원씩 나흘 동안 읽고, 남은 날은 모의고사와 오답 노트'], [14, '14일', '하루 2~3단원씩 읽고, 마지막 사흘은 모의고사와 오답 노트'], [28, '28일', '하루 1~2단원씩 천천히 읽고, 마지막 주에 모의고사 10회']]
  el.innerHTML = `<section class="info"><p class="lead">컴퓨터활용능력은 대한상공회의소가 시행하는 국가기술자격이에요. 필기에 합격해야 실기를 볼 수 있어요.</p>
  <div class="scroll"><table class="list plain"><tbody>
    <tr><th scope="row">과목</th><td>1과목 컴퓨터 일반, 2과목 스프레드시트 일반</td></tr>
    <tr><th scope="row">문제</th><td>객관식 40문제 (이 앱의 모의고사는 과목마다 20문제)</td></tr>
    <tr><th scope="row">시간</th><td>40분</td></tr>
    <tr><th scope="row">합격</th><td>100점 만점에 과목마다 40점 이상, 두 과목 평균 60점 이상</td></tr>
    <tr><th scope="row">응시 자격</th><td>제한 없음</td></tr>
    <tr><th scope="row">기준 프로그램</th><td>Windows 11, Microsoft Office 2021</td></tr></tbody></table></div>
  <p class="muted">일정, 응시료, 준비물은 바뀔 수 있으니 접수하기 전에 <a href="https://license.korcham.net/co/examguide.do?cd=0103&amp;mm=21" target="_blank" rel="noopener">공식 시험 안내</a>에서 확인해요.</p>
  <h2>2027년부터 달라진 점</h2><ul>
    <li>운영체제 기준이 Windows 10에서 <b>Windows 11</b>로 바뀌었어요.</li>
    <li><b>인공지능(AI) 기초 활용</b>이 새로 들어왔어요. AI의 원리, 기계학습, 활용 사례, 한계와 주의할 점이 나와요.</li>
    <li>정보 보안 부분에 <b>AI 윤리</b>가 더해졌어요.</li>
    <li>따로 있던 ‘멀티미디어 활용’이 빠지고 멀티미디어 관련 용어만 남았어요.</li>
    <li>2과목 스프레드시트 일반의 항목은 그대로예요.</li></ul>
  <p class="muted">2026년까지의 교재로 공부할 때는 Windows 화면과 AI 부분이 다를 수 있어요. 근거: <a href="https://license.korcham.net/co/examguide04Sub.do?cd=0103&amp;mm=21&amp;no=320236&amp;pg=1" target="_blank" rel="noopener">2027-2029년 출제기준</a></p>
  <h2>합격 전략</h2><ul>
    <li>두 과목을 고르게 공부해요. 평균이 60점을 넘어도 한 과목이 40점보다 낮으면 불합격이에요.</li>
    <li>한 문제에 1분이에요. 모르는 문제는 넘어간 뒤, 남은 시간에 다시 봐요.</li>
    <li>‘옳은 것’과 ‘옳지 않은 것’을 바꿔 읽지 않도록 질문의 끝을 먼저 확인해요.</li>
    <li>함수 문제는 안쪽 괄호부터 차례로 계산해요. 엑셀이 있으면 직접 입력해 봐요.</li></ul>
  <h2>공부 계획 고르기</h2><p>고르면 시험 보는 날이 정해지고, 홈의 ‘오늘 할 일’이 그 날짜에 맞춰져요.</p>
  <div class="trio plans">${plans.map(([n, t, d]) => `<button data-n="${n}" aria-pressed="${state.p.date === addDays(day(), n)}"><h3>${t} 계획</h3><p>${d}</p></button>`).join('')}</div></section>`
  $$('.plans button', el).forEach(b => { b.onclick = () => { if (!state.me) return api.signIn(); state.p.date = addDays(day(), +b.dataset.n); save(); location.hash = '#/home' } })
}
