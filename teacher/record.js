// 생활기록부 근거 모음 · 화면과 인쇄 (자료는 record-data.js 가 만들어요)
const mounted = new WeakMap()
const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c])
const join = (list, render) => list.map(render).join('')
const room = s => s.room || s.grade + '-' + s.cls
const bookName = b => (b.titleKo || b.title) + (b.authorKo || b.author ? '(' + (b.authorKo || b.author) + ')' : '')
const span = (a,b) => [...new Set([a,b].filter(Boolean))].join(' ~ ')
// 같은 해면 뒤 날짜의 해를 빼서 한 줄에 들어가게 해요
const when = (a,b) => a && b && a !== b && a.slice(0,4) === b.slice(0,4) ? a + ' ~ ' + b.slice(5) : span(a,b)
const icon = name => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`
const sections = { areas:'한 일', books:'읽은 책', works:'쓴 글과 작품', tests:'테스트 결과', memo:'메모 칸' }

export function mountRecord(root, api) {
  mounted.get(root)?.destroy()
  const {students, start = {}} = api
  const year = {...api.range, preset:'year'}
  let range = {...api.range}
  let student = students.find(s => s.email === start.email) ||
    students.find(s => room(s) === room(start)) || students[0]
  let group = [], matches = [], data, revision = 0, batch, dead = false
  const omitted = new Set(), expanded = new Set()
  const show = {areas:true, books:true, works:true, tests:false, memo:false, guide:true}
  try {
    const saved = JSON.parse(localStorage.getItem('hub.record'))
    for (const key of Object.keys(show)) if (typeof saved?.[key] === 'boolean') show[key] = saved[key]
  } catch {}
  function save() {
    try { localStorage.setItem('hub.record', JSON.stringify(show)) } catch {}
  }

  root.innerHTML = `<div class="rec-view">
    <div class="page-head"><div><h2>생활기록부 근거 모음</h2>
      <p>앱에 남은 기록과 작품을 사실만 모았어요. 문장은 선생님이 직접 써 주세요.</p></div>
      <div class="rec-row rec-actions">
        <button class="btn main" id="rec-one">${icon('print')}이 학생 인쇄</button>
        <button class="btn" id="rec-all">반 전체 인쇄</button>
        <button class="btn" id="rec-csv">${icon('down')}엑셀(CSV)</button>
        <button class="btn" id="rec-copy">${icon('copy')}글로 복사</button>
      </div>
    </div>
    <p id="rec-warn" role="status"></p>
    <div class="card rec-tools">
      <div class="rec-row">
        <label>반 <select id="rec-room" class="in">${join([...new Set(students.map(room))], r => '<option>'+esc(r)+'</option>')}</select></label>
        <label class="find">${icon('search')}<input id="rec-query" type="search" aria-label="이름 찾기" placeholder="이름 찾기"></label>
        <div class="seg"><button id="rec-year">이번 학년</button><button id="rec-custom">날짜 고르기</button></div>
        <div class="rec-row" id="rec-dates">
          <label>시작 <input type="date" class="in" id="rec-from"></label>
          <label>끝 <input type="date" class="in" id="rec-to"></label>
          <span id="rec-error" role="alert"></span>
        </div>
      </div>
      <div class="rec-row rec-options"><strong>보여 줄 것</strong>
        ${join(Object.entries(sections), ([key,name]) => `<label><input type="checkbox" data-rec-option="${key}" ${show[key]?'checked':''}>${name}</label>`)}
      </div>
    </div>
    <details class="card rec-guide" ${show.guide?'open':''}>
      <summary>적기 전에 확인해 주세요 <small>2026학년도 중학교 학교생활기록부 기재요령에서 골랐어요.</small></summary>
      <ul>
        <li>인증시험 참여 사실과 성적은 어느 항목에도 쓸 수 없어요. 앱의 레벨과 점수도 참고만 하세요. (18쪽)</li>
        <li>상호명은 쓸 수 없어요. 앱 이름 대신 ‘영어로 쓴 세계문학 읽기’처럼 활동으로 적으면 안전해요. (19쪽)</li>
        <li>선생님이 평소에 직접 보고 평가한 내용을 바탕으로 써요. AI가 만든 문장을 그대로 넣을 수 없어요. (19쪽)</li>
        <li>세부능력 및 특기사항은 수업과 수행평가에서 본 모습이 중심이고, 과목별로 한글 500자까지예요. (102쪽, 162쪽)</li>
        <li>독서활동상황은 ‘도서명(저자)’만 적고, 독서기록장 같은 증빙이 있어야 해요. (113~114쪽)</li>
      </ul>
    </details>
    <div class="rec-layout">
      <aside class="card rec-list"><div class="rec-row"><strong>학생 명단</strong><span class="chip" id="rec-count"></span></div>
        <div id="rec-roster"></div></aside>
      <div class="rec-mobile">
        <button class="btn" id="rec-prev" aria-label="이전 학생">${icon('prev')}</button>
        <select class="in" id="rec-select" aria-label="학생 고르기"></select>
        <button class="btn" id="rec-next" aria-label="다음 학생">${icon('next')}</button>
      </div>
      <div id="rec-preview"></div>
    </div>
    <dialog id="rec-progress"><p role="status"></p><button class="btn">취소</button></dialog>
    <div id="rec-batch"></div>
  </div>`
  const view = root.firstElementChild
  const el = id => view.querySelector('#rec-'+id)
  const guide = view.querySelector('details')
  guide.ontoggle = () => { if (!dead) { show.guide = guide.open; save() } }
  const preview = el('preview'), dialog = el('progress'), stack = el('batch')
  document.body.classList.add('rec-print')

  function paper(s, record) {
    const {active:a, areas, books, works, tests} = record
    const key = (...parts) => JSON.stringify([s.email,...parts])
    const empty = !(a.days || areas.some(x => x.facts.length) || books.length || works.length || tests.length)
    function fact(f, id) {
      const details = f.items?.length > 0
      const open = details && expanded.has(id)
      const tag = details ? 'button' : 'div'
      return `<div class="rec-fact">
        <${tag} class="rec-line" ${details ? `data-rec-fact="${esc(id)}" aria-expanded="${open}"` : ''}>
          <span>${esc(f.what)}<small>${esc(f.app)}</small></span>
          <b>${esc(f.value)}</b><span>${esc(f.note)}</span><small>${esc(when(f.first,f.last))}</small>
        </${tag}>
        ${details ? `<div class="rec-items" ${open?'':'hidden'}>${join(f.items, i =>
          `<p><small>${esc(i.d)}</small> ${esc(i.t)} <b>${esc(i.v)}</b></p>`)}</div>` : ''}
      </div>`
    }
    function work(w) {
      const id = key(w.id), off = omitted.has(id)
      const line = (label,v) => v ? `<p class="rec-extra"><b>${label}</b> ${esc(v)}</p>` : ''
      return `<article class="rec-work ${off?'rec-off':''}">
        <div class="rec-intro"><div class="rec-row">
          <h4><small>${esc(w.kind)}</small> ${esc(w.title)}</h4>
          <label class="rec-ui"><input type="checkbox" data-rec-work="${esc(id)}" ${off?'':'checked'}>종이에 넣기</label>
        </div><small>${esc([w.d,w.app,w.meta].filter(Boolean).join(' · '))}</small>
        ${line('과제',w.prompt)}</div>
        <div class="rec-body ${w.kind==='시'?'rec-poem':''}" lang="en">${esc(w.text)}</div>
        ${line('시인의 말',w.note)}${line('선생님 한마디',w.teacher)}
      </article>`
    }
    const section = (name,content) => `<section><h3>${name}</h3>${content}</section>`
    return `<table class="rec-paper" role="presentation">
      <thead><tr><td><div class="rec-heading">
        <strong>${s.room ? esc(s.room) : `${esc(s.grade)}학년 ${esc(s.cls)}반 ${esc(s.no)}번`}　${esc(s.name)}</strong>
        <small>${esc(span(range.from,range.to))}</small>
      </div></td></tr></thead>
      <tbody><tr><td>
        <div class="rec-stats">활동한 날 <b>${esc(a.days)}일</b>　가장 길게 이어서 한 날 <b>${esc(a.streak)}일</b>
        ${a.note?`<small>${esc(a.note)}</small>`:''}</div>
        <div class="rec-months">${join(a.months,m=>`<span>${esc(m.ym)}　<b>${esc(m.days)}일</b></span>`)}</div>
        ${empty?'<p class="rec-empty">이 기간에 남은 기록이 없어요.</p>':''}
        ${show.areas && areas.some(x=>x.facts.length) ? section('한 일',join(areas, area =>
          area.facts.length ? `<h4 data-rec-area="${esc(area.id)}">${esc(area.name)}</h4>${join(area.facts,(f,i)=>fact(f,key(area.id,i,f.what)))}` : '')):''}
        ${show.books && books.length ? section('읽은 책',`
          <button class="lnk rec-ui" data-rec-books>${icon('copy')}제목(저자)만 복사</button>
          <div class="rec-books">${join(books,b=>`<p class="rec-entry">${esc(bookName(b))} <small>${esc(b.d)}　${esc(b.score)}</small></p>`)}</div>
          <small class="rec-caution rec-ui">앱의 글은 책을 짧고 쉽게 다시 쓴 것이에요. 독서활동상황에는 학생이 책을 읽은 증빙(독서기록장 등)이 있을 때만 적어 주세요.</small>`):''}
        ${show.works && works.length ? section('쓴 글과 작품',join(works,work)):''}
        ${show.tests && tests.length ? section('테스트 결과 <small>참고만 하세요</small>',join(tests,t=>
          `<p class="rec-entry">${esc(t.name)}　<b>${esc(t.value)}</b> <small>${esc(t.d)}</small></p>`)):''}
        ${show.memo?section('메모 칸','<div class="rec-rule"></div>'.repeat(6)):''}
      </td></tr></tbody></table>`
  }

  function warnings() {
    el('warn').textContent = api.warns.length ? '아직 못 읽은 기록이 있어요: '+api.warns.join(', ') : ''
  }
  function render() {
    if (data) preview.innerHTML = paper(student,data)
    el('one').disabled = el('copy').disabled = !data
    el('all').disabled = el('csv').disabled = !group.length || !!el('error').textContent
  }
  function roster() {
    const pos = matches.indexOf(student)
    el('count').textContent = matches.length+'명'
    el('roster').innerHTML = join(matches,(s,i)=>`<button data-rec-index="${i}" aria-current="${i===pos}" tabindex="${i===pos?0:-1}"><small>${s.room ? '' : esc(s.no)}</small> ${esc(s.name)}</button>`)
    el('select').innerHTML = join(matches,s=>`<option>${s.room ? '' : esc(s.no)+'번 '}${esc(s.name)}</option>`)
    el('select').selectedIndex = pos
    el('prev').disabled = pos <= 0
    el('next').disabled = pos < 0 || pos >= matches.length-1
  }
  async function refresh() {
    if (dead) return
    cancel()
    const ticket = ++revision
    warnings()
    data = null
    render()
    if (!student || el('error').textContent) {
      preview.textContent = student ? '' : '조건에 맞는 학생이 없어요.'
      return
    }
    preview.textContent = student.name+' 학생의 기록을 읽고 있어요.'
    try {
      const result = await api.get(student.email,{...range})
      if (ticket !== revision) return
      data = result
      render()
    } catch {
      if (ticket !== revision) return
      data = null
      preview.innerHTML = '기록을 읽지 못했어요. <button class="btn" data-rec-retry>다시 읽기</button>'
    }
    warnings()
  }
  function choose(s,focus=false) {
    student = s
    if (s) api.onPick?.(s)
    roster()
    if (focus) el('roster').querySelector('[aria-current="true"]')?.focus()
    return refresh()
  }
  function filter() {
    group = students.filter(s => room(s) === el('room').value)
    matches = group.filter(s => s.name.includes(el('query').value.trim()))
    return choose(matches.includes(student) ? student : matches[0])
  }
  el('room').value = student ? room(student) : ''
  el('room').onchange = () => { el('query').value = ''; filter() }
  el('query').oninput = filter
  el('roster').onclick = e => {
    const row = e.target.closest('button')
    if (row) choose(matches[row.dataset.recIndex],true)
  }
  el('roster').onkeydown = e => {
    if (!['ArrowUp','ArrowDown'].includes(e.key)) return
    e.preventDefault()
    const next = matches[matches.indexOf(student)+(e.key==='ArrowUp'?-1:1)]
    if (next) choose(next,true)
  }
  el('select').onchange = () => choose(matches[el('select').selectedIndex])
  el('prev').onclick = () => choose(matches[matches.indexOf(student)-1])
  el('next').onclick = () => choose(matches[matches.indexOf(student)+1])

  function period(custom) {
    el('dates').hidden = !custom
    for (const id of ['custom','year']) {
      const on = (id==='custom') === custom
      el(id).classList.toggle('on',on)
      el(id).setAttribute('aria-pressed',on)
    }
    const from = el('from').value, to = el('to').value
    el('error').textContent = custom && (!from || !to || from>to) ? '시작 날짜와 끝 날짜를 확인해 주세요.' : ''
    range = custom ? {from,to,preset:'custom'} : year
  }
  for (const id of ['from','to']) {
    el(id).value = range[id]
    el(id).onchange = () => { period(true); refresh() }
  }
  for (const id of ['custom','year']) el(id).onclick = () => { period(id==='custom'); refresh() }
  period(range.preset==='custom')
  view.querySelector('.rec-options').onchange = e => {
    show[e.target.dataset.recOption] = e.target.checked
    save()
    render()
  }
  preview.onchange = e => {
    const box = e.target
    omitted[box.checked?'delete':'add'](box.dataset.recWork)
    box.closest('article').classList.toggle('rec-off',!box.checked)
  }
  preview.onclick = e => {
    const row = e.target.closest('[data-rec-fact]')
    if (row) {
      const id = row.dataset.recFact, open = !expanded.has(id)
      expanded[open?'add':'delete'](id)
      row.setAttribute('aria-expanded',open)
      row.nextElementSibling.hidden = !open
    }
    if (e.target.closest('[data-rec-books]')) copy(data.books.map(bookName).join(', '))
    if (e.target.closest('[data-rec-retry]')) refresh()
  }
  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text)
      api.toast('복사했어요.')
    } catch { api.toast('복사하지 못했어요. 클립보드 권한을 확인해 주세요.') }
  }
  el('copy').onclick = () => {
    // 종이의 사본에서 조작 부분을 빼고 표의 각 행을 한 줄로 옮겨요.
    const page = preview.cloneNode(true)
    page.querySelectorAll('.rec-ui, [hidden], .rec-off').forEach(n => n.remove())
    for (const section of page.querySelectorAll('section')) {
      if (section.childElementCount === 1) section.remove()
    }
    for (const row of page.querySelectorAll('.rec-line,.rec-heading,.rec-months')) {
      const cells = [...row.children].map(n => {
        const app = n.querySelector('small')
        if (app) app.prepend(' · ')
        return n.textContent.trim()
      })
      row.textContent = cells.filter(Boolean).join(' | ')
    }
    for (const rule of page.querySelectorAll('.rec-rule')) rule.textContent = '_'.repeat(44)
    const lines = page.querySelectorAll('.rec-heading,.rec-stats,.rec-months,.rec-empty,h3,h4,.rec-line,p:not(.rec-empty),.rec-intro > small,.rec-body,.rec-rule')
    copy([...lines].map(n => (n.matches('h3,article h4') ? '\n' : '') + n.textContent.trimEnd()).filter(Boolean).join('\n'))
  }
  el('csv').onclick = async () => {
    el('csv').disabled = true
    try { await api.csv([...group],{...range}) } catch { api.toast('엑셀 파일을 만들지 못했어요. 다시 시도해 주세요.') }
    if (!dead) render()
  }
  el('one').onclick = () => window.print()

  function cleanup() {
    view.classList.remove('rec-bulk')
    stack.replaceChildren()
  }
  function cancel() {
    batch = null
    if (dialog.open) dialog.close()
    cleanup()
  }
  dialog.oncancel = cancel
  dialog.querySelector('button').onclick = cancel
  window.addEventListener('afterprint',cleanup)
  el('all').onclick = async () => {
    const job = batch = {}
    const progress = n => dialog.querySelector('p').textContent = n+'/'+group.length+'명 준비했어요'
    progress(0)
    dialog.showModal()
    try {
      for (const [i,s] of group.entries()) {
        const result = await api.get(s.email,{...range})
        if (batch !== job) return
        stack.insertAdjacentHTML('beforeend',paper(s,result))
        warnings()
        progress(i+1)
        await new Promise(resolve => setTimeout(resolve,0))
        if (batch !== job) return
      }
      dialog.close()
      view.classList.add('rec-bulk')
      window.print()
    } catch {
      if (batch === job) {
        cancel()
        api.toast('반 전체 인쇄를 준비하지 못했어요. 다시 시도해 주세요.')
      }
    }
  }
  function destroy() {
    if (dead) return
    dead = true
    revision++
    cancel()
    window.removeEventListener('afterprint',cleanup)
    document.body.classList.remove('rec-print')
    view.remove()
    mounted.delete(root)
  }
  const handle = {destroy,refresh}
  mounted.set(root,handle)
  filter()
  return handle
}
