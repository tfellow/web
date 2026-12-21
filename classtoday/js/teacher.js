import { appearanceKey, findLook, preview as previewLook } from './looks.js'
import { teacher as api, admin } from './api.js'
import { add, week, label, seoul, parseRoster, parseBirthdays, monthDay, minutes, stamp } from './engine.js'
import {
  main,
  h,
  box,
  row,
  txt,
  small,
  title,
  btn,
  link,
  icon,
  input,
  area,
  select,
  field,
  check,
  art,
  modal,
  toast,
  enter,
  today,
  now,
  theme,
  lookCards,
  kinds,
  post,
  subject,
  table,
  status,
  tag,
  relative,
  dayMove,
} from './ui.js'
import { calendarView } from './calendar.js'
import { morning, idleCheck } from './morning.js'
let id,
  me,
  c,
  day,
  tab,
  view,
  nav,
  shown, // 지금 탭에 넘긴 값
  version = 0
const tabs = [
  ['빠른 올리기', 'send', quick],
  ['오늘 한눈에', 'grid', summary],
  ['시간표', 'clock', timetable],
  ['달력', 'calendar', calendarPage],
  ['제출물', 'submit', submits],
  ['칭찬', 'heart', praise],
  ['반 설정', 'settings', settings],
  ['인쇄', 'homework', printPage],
  ['아침', 'sun', (arg) => morning(c, arg, { go: (x) => go(8, x), owner: c.owner === me.email })],
]
const order = [0, 8, 1, 2, 3, 4, 5, 6, 7] // 메뉴에 보이는 차례
const panel = (...x) => box('panel', ...x)
const primary = (s, f, k) => btn(s, f, 'primary', k)
const openClass = (x) => (location.search = '?class=' + x.id)
const members = () => api.members(id)
function create(year = false) {
  const name = input('text', '', '새 반 이름')
  const d = modal(
    year ? '새 학년 시작' : '반 만들기',
    year
      ? '설정과 문구, 시정표를 가져와요. 글과 명단은 비워 두어요.'
      : '허락된 선생님만 만들 수 있어요.',
    field('반 이름', name),
    primary('만들기', async () => {
      try {
        openClass(
          await (year ? api.newYear(id, { name: name.value }) : api.createClass({ name: name.value })),
        )
      } catch (e) {
        d.close()
        toast(e.message)
      }
    }),
  )
}
async function load() {
  c = (await api.classes()).find((x) => x.id === id)
  day = await api.day(id, today())
  theme(c)
}
async function go(i = 0, arg) {
  const v = ++version
  tab = i
  shown = arg
  nav.replaceChildren(
    ...order.map((j) => btn(tabs[j][0], () => go(j), i === j ? 'active' : '', tabs[j][1])),
  )
  await load()
  const content = await tabs[i][2](arg)
  if (v !== version) return
  if (i === 8 && arg?.open && idleCheck(view)) return
  view.classList.remove('veiled')
  view.replaceChildren(content)
}
enter('teacher', async (cid, u) => {
  id = cid
  me = u
  if (!id) {
    main.append(
      box('login', art(1), box('loginBody', title('우리 반을 만들어 볼까요?'),
        '반 이름을 2학년 1반처럼 적으면 학교 시간표와 급식을 자동으로 찾아와요.', row(primary('반 만들기', () => create()), link('사용 안내', 'guide.html', 'book')))),
    )
    return
  }
  nav = h('nav', 'side')
  view = box('view')
  const screen = link('칠판 열기', 'board.html?class=' + id, 'board', 'primary')
  screen.target = '_blank'
  main.append(
    box(
      'between heading',
      box('', small(label(today())), h('h1', '', '선생님 교실')),
      row(btn('긴급 한 줄', urgent, 'danger', 'urgent'), screen),
    ),
    box('workspace', nav, view),
  )
  await go()
  let timer
  function sync() {
    if (tab === 8) {
      if (!shown?.open || idleCheck(view)) return
      if (!shown.tab && !document.querySelector('dialog') && !view.contains(document.activeElement)) go(8, shown)
      return
    }
    if (
      [1, 4].includes(tab) &&
      !document.querySelector('dialog') &&
      !view.contains(document.activeElement)
    )
      go(tab, view.querySelector(tab === 1 ? 'input[type=date]' : 'select')?.value)
  }
  addEventListener('storage', (e) => {
    if (appearanceKey(e.key)) return
    if (e.key?.startsWith('meteo')) return
    clearTimeout(timer)
    timer = setTimeout(sync, 150)
  })
  setInterval(sync, 45000)
})
function urgent() {
  const x = input('text', '', '예) 3교시 강당으로 이동')
  x.maxLength = 36
  const until = input('datetime-local', seoul(Date.parse(now()) + 3600000).slice(0, 16))
  const d = modal(
    '긴급 한 줄',
    field('칠판 위에 바로 보여요', x),
    field('끝나는 시각', until),
    row(
      primary('지금 보내기', async () => {
        await api.setUrgent(id, { text: x.value, until: until.value + ':00+09:00' })
        d.close()
        toast('칠판에 보냈어요')
      }),
      btn('띠 내리기', async () => {
        await api.setUrgent(id, null)
        d.close()
      }),
    ),
  )
  x.focus()
}
async function quick(old = {}) {
  const phrases = await api.phrases(id),
    text = area(
      [old.title, old.body].filter(Boolean).join('\n'),
      '오늘 전할 내용을 적어 주세요.\n여러 줄도 한 번에 올릴 수 있어요.',
    )
  const subject = input('text', old.subject, '예) 영어'),
    date = input('date', old.date || today()),
    until = input('date', old.until || ''),
    start = input('datetime-local', old.showFrom?.slice(0, 16) || '')
  const important = check('중요 · 확인 받기', old.important),
    split = check('한 줄씩 나눠 올리기', !old.id),
    self = check('학생이 직접 체크 · 학생 화면에 ‘했어요’ 버튼이 생겨요', old.self)
  const chips = box('row kinds'),
    dates = row(),
    dueHint = small('올린 때부터 내는 날까지 계속 보여요'),
    saved = row(),
    preview = box('preview'),
    modes = row(),
    options = h(
      'details',
      'options',
      h('summary', '', '예약 · 끝나는 날'),
      row(field('보이기 시작할 때', start), field('끝나는 날', until)),
    )
  let kind = old.kind || 'notice',
    target = 0
  if (old.showFrom || (old.until && old.until !== old.date)) options.open = true
  const lines = () =>
    text.value
      .trim()
      .split(/\n+/)
      .map((x) => x.trim())
      .filter(Boolean)
  function drafts() {
    const xs = lines()
    return (split.i.checked && !old.id ? xs : [xs[0]])
      .filter(Boolean)
      .map((title) => ({
        ...old,
        kind,
        title,
        body: split.i.checked && !old.id ? '' : xs.slice(1).join('\n'),
        subject: subject.value.trim(),
        date: date.value,
        until: until.value || date.value,
        important: important.i.checked,
        self: kind === 'submit' && self.i.checked,
        showFrom: start.value ? start.value + ':00+09:00' : '',
      }))
  }
  function refresh() {
    const items = drafts()
    split.el.hidden = lines().length < 2 || !!old.id
    send.textContent = old.id ? '수정 완료' : (items.length > 1 ? items.length + '개 ' : '') + '올리기'
    send.prepend(icon('send'))
    preview.replaceChildren(
      small(date.value ? label(date.value) : '날짜를 골라 주세요'),
      ...(!items.length
        ? [box('empty', '입력한 내용이 여기에 보여요.')]
        : items.map((p) =>
            target
              ? box('mockPost', tag(p), h('b', '', p.title), p.body)
              : post(p, p.important && txt('확인하기', 'tag'), p.self && txt('했어요', 'tag')),
          )),
    )
    preview.classList.toggle('onBoard', !!target)
  }
  function choices() {
    chips.replaceChildren(
      ...Object.entries(kinds).map(([v, s]) =>
        btn(
          s,
          () => {
            kind = v
            choices()
          },
          kind === v ? 'active' : '',
          v,
        ),
      ),
    )
    const names = { notice: '보이는 날', supply: '챙겨 오는 날', exam: '시험 보는 날' }
    dueHint.hidden = !!names[kind]
    self.el.hidden = kind !== 'submit'
    dates.replaceChildren(
      h('b', '', names[kind] || '내는 날'),
      ...[
        ['오늘', today()],
        ['내일', add(today(), 1)],
        ['다음 등교일', day.nextSchoolDay],
      ].map(([s, d]) =>
        btn(
          s,
          () => {
            date.value = d
            choices()
          },
          date.value === d ? 'active' : '',
        ),
      ),
      date,
    )
    modes.replaceChildren(
      ...['학생', '칠판'].map((s, i) =>
        btn(
          s,
          () => {
            target = i
            choices()
          },
          i === target ? 'active' : '',
        ),
      ),
    )
    saved.replaceChildren(
      ...phrases.map((s, i) =>
        btn(s, () => {
          text.value += (text.value ? '\n' : '') + s
          refresh()
        }),
      ),
      btn('문구 관리', () => {
        const a = area(phrases.join('\n')),
          d = modal(
            '한 줄에 한 문구',
            a,
            primary('저장', async () => {
              phrases.splice(0, phrases.length, ...a.value.split('\n').filter(Boolean))
              await api.savePhrases(id, phrases)
              choices()
              d.close()
            }),
          )
      }),
    )
    refresh()
  }
  const retry = h('small', 'hot')
  retry.setAttribute('role', 'alert')
  retry.hidden = true
  const send = primary('올리기', async () => {
    if (send.disabled || !send.isConnected) return
    const list = drafts()
    if (!list.length) {
      text.focus()
      return toast('내용을 적어 주세요')
    }
    if (
      !date.value ||
      (until.value && until.value < date.value) ||
      start.value.slice(0, 10) > (until.value || date.value)
    )
      return toast('날짜와 예약 시각을 확인해 주세요')
    if (list.some((p) => /[^\s@]+@[^\s@]+\.[^\s@]+/.test([p.title, p.body, p.subject].join(' '))))
      return toast('공개하는 글에서 이메일 주소를 빼 주세요.')
    retry.hidden = true
    send.disabled = true
    const compose = send.closest('.compose')
    compose.inert = true
    let savedCount = 0
    try {
      for (const p of list) {
        await api.savePost(id, p)
        savedCount++
      }
      text.value = ''
      refresh()
      toast(
        list.length + '개를 저장했어요',
        btn('한눈에 보기', () => go(1, date.value)),
      )
      await go(0)
    } catch (err) {
      if (savedCount && savedCount < list.length) {
        text.value = list.slice(savedCount).map((p) => p.title).join('\n')
        refresh()
        retry.textContent = savedCount + '개를 올렸어요. 남은 줄만 다시 올려 주세요. ' + err.message
        retry.hidden = false
        return
      }
      throw err
    } finally {
      compose.inert = false
      send.disabled = false
    }
  })
  text.onkeydown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault()
      send.click()
    }
  }
  text.setAttribute('aria-label', '내용')
  date.setAttribute('aria-label', '직접 날짜')
  for (const x of [text, subject, important.i, self.i, split.i, date]) x.oninput = refresh
  date.onchange = choices
  if (old.until === old.date) until.value = ''
  send.title = 'Ctrl + Enter'
  choices()
  return box(
    'compose',
    panel(
      box(
        'between',
        title(old.id ? '글 고치기' : '빠른 올리기', 'send'),
        btn(
          '문구로 저장',
          async () => {
            if (!lines().length) return toast('내용을 먼저 적어요')
            phrases.push(...lines())
            await api.savePhrases(id, phrases)
            choices()
            toast('문구에 담았어요')
          },
          '',
          'plus',
        ),
      ),
      text,
      split.el,
      chips,
      row(field('과목', subject), important.el),
      box('row dateChoices', dates, dueHint),
      self.el,
      options,
      box('publish', retry, send, small('반 전체에 보여요. 개인 정보는 적지 마세요.')),
    ),
    box(
      'stack',
      box('previewWrap', art(5), panel(box('between', title('미리보기'), modes), preview)),
      panel(title('자주 쓰는 문구', 'book'), saved),
      !c.checked && btn('우리 학교 시각으로 확인해 주세요', () => go(2), '', 'clock'),
    ),
  )
}
async function summary(d = today()) {
  const list = await api.posts(id, { from: d, to: d }),
    people = await members()
  const items = await Promise.all(
    list.map(async (p) => {
      const lines = []
      for (const [on, fn, s, pickOut] of [
        [p.important, 'confirms', '미확인', (x) => !x?.at],
        [p.kind === 'submit' && !p.self, 'submits', '미제출', (x) => !x?.done],
        [p.self, 'submits', '아직', (x) => !x?.done && !x?.did],
        [p.self, 'submits', '했어요만 누름', (x) => !x?.done && x?.did],
      ]) {
        if (on) {
          const a = await api[fn](p.id),
            left = people.filter((m) => pickOut(a.find((x) => x.memberId === m.id)))
          lines.push(
            box('stack tight',
              small(s + ' ' + left.length + '명'),
              row(left.map((m) => txt(m.number + '번 ' + m.name, 'tag memberChip'))),
            ),
          )
        }
      }
      return post(
        p,
        p.showFrom > now() && small('예약 ' + p.showFrom.slice(0, 16).replace('T', ' ')),
        lines,
        row(
          btn('고치기', () => go(0, p)),
          btn('복사', () =>
            go(0, { ...p, id: undefined, date: day.nextSchoolDay, until: '', showFrom: '' }),
          ),
          btn(
            '지우기',
            async () => {
              await api.deletePost(p.id)
              await go(1, d)
              toast(
                '지웠어요',
                btn('실행 취소', async () => {
                  await api.restorePost(p.id)
                  await go(1, d)
                  toast('되돌렸어요')
                }),
              )
            },
            'danger',
          ),
        ),
      )
    }),
  )
  return panel(
    title(d === today() ? '오늘 한눈에' : label(d) + ' · ' + relative(d), 'grid'),
    row(
      dayMove(d, (x) => go(1, x)),
      btn('오늘', () => go(1)),
      btn('내일', () => go(1, add(today(), 1))),
      btn('다음 등교일', () => go(1, day.nextSchoolDay)),
      btn('새로고침', () => go(1, d)),
    ),
    items.length ? items : '올라온 글이 없어요.',
  )
}
async function calendarPage() {
  return calendarView(id, (d) => go(0, { date: d, kind: 'exam' }))
}
let onlyDiff = false // 학생 체크와 받음이 다른 학생만 보기
async function submits(pid) {
  const list = (await api.posts(id, { from: '0001-01-01', to: '9999-12-31' })).filter(
    (p) => p.kind === 'submit',
  )
  if (!list.length)
    return panel(
      '제출물을 먼저 올려 주세요.',
      primary('제출물 올리기', () => go(0, { kind: 'submit' })),
    )
  const s = select(
    list.map((p) => [p.id, p.date + ' ' + p.title]),
    list.some((p) => p.id === pid) ? pid : list[0].id,
  )
  s.onchange = () => go(4, s.value)
  const people = await members(),
    states = await api.submits(s.value)
  const left = people.filter((m) => !states.find((x) => x.memberId === m.id)?.done)
  if (list.find((p) => p.id === s.value).self) return selfChecked(s, people, states)
  return panel(
    title('제출물 · ' + left.length + '명 남았어요', 'submit'),
    s,
    row(
      btn('전체 냄', async () => {
        await api.setAllSubmit(s.value, true)
        go(4, s.value)
      }),
      btn('안 낸 번호 복사', async () => {
        await navigator.clipboard.writeText(left.map((m) => m.number).join(', '))
        toast('번호를 복사했어요')
      }),
      btn('인쇄', () => window.print()),
    ),
    box(
      'numbers',
      people.map((m) => {
        const done = !left.includes(m)
        return btn(
          m.number + ' ' + m.name,
          async () => {
            await api.setSubmit(s.value, m.id, !done)
            go(4, s.value)
          },
          done ? 'primary' : '',
          done ? 'check' : '',
        )
      }),
    ),
  )
}
// 학생이 직접 체크하는 제출물: 학생이 누른 '했어요'와 선생님이 받은 것을 따로 보여 준다
function selfChecked(s, people, states) {
  const again = () => go(4, s.value),
    all = people.map((m) => ({ ...m, ...states.find((x) => x.memberId === m.id), id: m.id })),
    did = all.filter((m) => m.did),
    got = all.filter((m) => m.done),
    yet = all.filter((m) => !m.did && !m.done),
    differ = all.filter((m) => !!m.did !== !!m.done),
    only = check('했어요와 받음이 다른 학생만 보기 · ' + differ.length + '명', onlyDiff),
    shownList = onlyDiff ? differ : all
  only.i.onchange = () => {
    onlyDiff = only.i.checked
    return again()
  }
  return panel(
    title('제출물 · ' + yet.length + '명 아직이에요', 'submit'),
    s,
    box('selfCount', txt('했어요 ' + did.length + '명', 'tag'), txt('받음 ' + got.length + '명', 'tag')),
    txt(yet.length ? '아직인 번호 ' + yet.map((m) => m.number).join(', ') : '모두 했어요를 누르거나 냈어요.'),
    row(
      btn('아직인 번호 복사', async () => {
        if (!yet.length) return toast('아직인 학생이 없어요')
        await navigator.clipboard.writeText(yet.map((m) => m.number).join(', '))
        toast('번호를 복사했어요')
      }),
      btn('전체 받음', async () => {
        await api.setAllSubmit(s.value, true)
        await again()
      }),
      btn('인쇄', () => window.print()),
    ),
    only.el,
    small('이름을 누르면 선생님이 받은 것으로 표시해요. 학생이 누른 했어요는 바뀌지 않아요.'),
    box(
      'numbers',
      shownList.map((m) => {
        const b = btn(
          m.number + ' ' + m.name,
          async () => {
            await api.setSubmit(s.value, m.id, !m.done)
            await again()
          },
          m.done ? 'primary' : m.did ? 'didOnly' : '',
        )
        b.append(small(m.done ? (m.did ? '했어요 · 받음' : '받음') : m.did ? '했어요' : '아직'))
        b.setAttribute('aria-pressed', String(!!m.done))
        return b
      }),
    ),
    !shownList.length && '다른 학생이 없어요.',
  )
}
async function praise() {
  const people = await members(),
    s = select([['', '우리 반 전체'], ...people.map((m) => [m.id, m.name])]),
    x = area(),
    show = check('칠판에도 공개하기')
  return panel(
    title('오늘의 칭찬', 'heart'),
    s,
    x,
    show.el,
    primary('칭찬 보내기', async () => {
      await api.savePraise(id, {
        date: today(),
        memberId: s.value,
        text: x.value,
        board: show.i.checked,
      })
      go(5)
    }),
    (await api.praises(id)).map((p) =>
      row(
        p.date,
        people.find((m) => m.id === p.memberId)?.name || '우리 반',
        p.text,
        p.board && small('칠판 공개'),
        btn('지우기', async () => {
          await api.deletePraise(p.id)
          go(5)
        }),
      ),
    ),
  )
}
async function days(d) {
  return Promise.all(Array.from({ length: 5 }, (_, i) => api.day(id, add(week(d), i))))
}
const source = { neis: '나이스', base: '기본', teacher: '변경' }
function grid(ds, editable = false) {
  const el = box('weekGrid')
  for (const d of ds) {
    const head = box('stack tight', h('b', '', label(d.date).replace(/^.*월 /, '')))
    if (editable && d.schoolDay) {
      const s = select(
        c.bells.map((b) => b.name),
        d.bell.name,
      )
      s.onchange = async () => {
        await api.saveDay(id, d.date, { bell: s.value, changes: d.changes })
        go(2, d.date)
      }
      head.append(s)
    }
    el.append(head)
  }
  const count = Math.max(...ds.map((d) => d.bell.periods.length))
  for (let i = 1; i <= count; i++)
    for (const d of ds) {
      if (!d.schoolDay) {
        if (i === 1) {
          const holiday = box('holiday muted', d.holidayName)
          holiday.style.gridRow = 'span ' + count
          el.append(holiday)
        }
        continue
      }
      if (i > d.bell.periods.length) {
        el.append(box('unused'))
        continue
      }
      const p = d.timetable.find((x) => x.period === i)
      const elx = editable ? btn('', () => change(d, i, p)) : box('')
      elx.append(
        small(i + '교시'),
        h('b', '', p ? subject(p) : '–'),
        small(p ? (editable ? source[p.source] + ' ' : '') + p.note : ''),
      )
      el.append(elx)
    }
  return el
}
function change(d, i, p) {
  const s = input('text', p?.subject),
    note = input('text', p?.note),
    target = select(
      d.timetable.filter((x) => x.period !== i).map((x) => [x.period, x.period + '교시 ' + x.subject]),
    )
  async function save(changes) {
    const a = d.changes.filter((x) => x.period !== i && !changes.some((y) => x.period === y.period))
    await api.saveDay(id, d.date, { bell: d.bell.name, changes: [...a, ...changes] })
    dialog.close()
    go(2, d.date)
  }
  const dialog = modal(
    label(d.date) + ' ' + i + '교시',
    field('과목', s),
    field('메모', note),
    row(
      primary('바꾸기', () => save([{ period: i, subject: s.value || null, note: note.value }])),
      btn('빼기', () => save([{ period: i, subject: null, note: '' }])),
      btn('원래대로', () => save([])),
    ),
    p &&
      row(
        target,
        btn('맞바꾸기', () => {
          const q = d.timetable.find((x) => x.period === +target.value)
          if (q)
            return save([
              { period: i, subject: q.subject, note: q.note },
              { period: q.period, subject: p.subject, note: p.note },
            ])
        }),
      ),
  )
}
async function timetable(d = today()) {
  const ds = await days(d),
    date = input('date', d)
  date.onchange = () => date.value && go(2, date.value)
  const bells = structuredClone(c.bells)
  const edit = bells.map((b) => {
    function bind(o, k, name) {
      const x = input('time', o[k])
      x.oninput = () => (o[k] = x.value)
      return field(name, x)
    }
    const periods = box('stack tight')
    const closing = bind(b, 'closing', '종례')
    function resize(delta) {
      const last = b.periods.at(-1)
      if (delta > 0) {
        let start = minutes(last.end) + 10
        const length = minutes(last.end) - minutes(last.start)
        if (start < minutes(b.lunch.end) && start + length > minutes(b.lunch.start))
          start = minutes(b.lunch.end)
        if (!Number.isFinite(start + length) || length <= 0 || start + length >= 1440)
          return toast('마지막 교시 시각을 확인해 주세요')
        b.periods.push({ n: last.n + 1, start: stamp(start), end: stamp(start + length) })
      } else b.periods.pop()
      const end = b.periods.at(-1).end
      if (b.closing === last.end || b.closing < end) {
        b.closing = end
        closing.querySelector('input').value = end
      }
      drawPeriods()
    }
    function drawPeriods() {
      const more = btn('교시 추가', () => resize(1), '', 'plus')
      const less = btn('마지막 교시 빼기', () => resize(-1))
      more.disabled = b.periods.length >= 8
      less.disabled = b.periods.length <= 1
      periods.replaceChildren(
        ...b.periods.map((p) => row(p.n + '교시', bind(p, 'start', '시작'), bind(p, 'end', '끝'))),
        row(more, less),
      )
    }
    drawPeriods()
    return h(
      'details',
      'options',
      h('summary', '', b.name + ' 시정표'),
      box(
        'stack',
        row(bind(b, 'assembly', '조회'), closing),
        periods,
        row('점심', bind(b.lunch, 'start', '시작'), bind(b.lunch, 'end', '끝')),
        primary('시정 확인 · 저장', async () => {
          await api.saveBells(id, bells)
          go(2, d)
          toast('시정을 저장했어요')
        }),
      ),
    )
  })
  const base = structuredClone(c.base)
  const inputs = ds.map((x, i) => {
    const v = input('text', base[i + 1]?.join(',') ?? '', '국어,수학,영어,과학,체육,사회,음악')
    v.oninput = () => (base[i + 1] = v.value.split(',').map((t) => t.trim()))
    return field('월화수목금'[i] + '요일', v)
  })
  return panel(
    title('주간 시간표', 'clock'),
    !c.checked && txt('우리 학교 시각으로 확인해 주세요', 'hot'),
    row(
      btn('지난주', () => go(2, add(d, -7))),
      date,
      btn('다음 주', () => go(2, add(d, 7))),
    ),
    status(ds[0]),
    small('칸을 누르면 과목을 바꾸거나 뺄 수 있어요.'),
    grid(ds, true),
    edit,
    h(
      'details',
      'options',
      h('summary', '', '요일별 기본 시간표'),
      box(
        'stack',
        small('쉼표로 나눠요. 2교시가 비면 국어,,영어처럼 써요.'),
        inputs,
        primary('저장', async () => {
          await api.saveBaseTimetable(id, base)
          go(2, d)
        }),
      ),
    ),
  )
}
async function settings() {
  const fields = {
    name: '반 이름',
    grade: '학년',
    number: '반 번호',
    alias: '반 별칭',
    motto: '급훈',
    code: '시간표 학교 코드',
    mealCode: '급식 학교 코드',
    lat: '위도',
    lon: '경도',
  }
  const form = {},
    birthday = check('생일 켜기', c.birthday)
  const els = Object.entries(fields).map(([k, v]) => {
    const type = ['grade', 'number', 'lat', 'lon'].includes(k) ? 'number' : 'text'
    form[k] = input(type, c[k])
    return field(v, form[k])
  })
  let look = findLook(c.look).id
  form.theme = select(['햇살', '민트', '하늘', '라벤더', '밤'], c.theme)
  const colors = field('토리 색', form.theme)
  colors.hidden = look !== 'tori'
  form.theme.onchange = () => previewLook(look, form.theme.value)
  const designs = lookCards(look, id => {
    look = id
    colors.hidden = look !== 'tori'
    previewLook(look, form.theme.value)
  })
  form.alias.after(small('캘린더 설명에 적힌 우리 반 이름 (예: 1-정)'))
  const school = h('details', 'options', h('summary', '', '학교 정보 · 처음 한 번만'),
    box('settingsGrid', els.splice(5)))
  const people = await members(),
    a = area(people.map((m) => [m.number, m.name, m.email].join('\t')).join('\n'))
  a.setAttribute('aria-label', '학생 명단')
  function previewRoster() {
    const { rows, errors } = parseRoster(a.value)
    const removed = people.filter((m) => !rows.some((x) => x.email === m.email.toLowerCase()))
    const table = h('table', 'roster',
      h('thead', '', h('tr', '', ['번호', '이름', '이메일'].map((s) => h('th', '', s)))),
      h('tbody', '', rows.map((m) => h('tr', '',
        h('td', '', m.number), h('td', '', m.name), h('td', '', m.email)))),
    )
    const dialog = modal('명단 미리보기 · ' + rows.length + '명',
      errors.length > 0 && box('stack tight hot', errors.map((s) => txt(s))),
      rows.length ? table : small('입력한 학생이 없어요.'),
      errors.length === 0 && removed.length > 0 &&
        txt('명단에서 빠지는 학생 · ' + removed.map((m) => m.name).join(', '), 'hot'),
      errors.length
        ? primary('다시 입력하기', () => { dialog.close(); a.focus() })
        : primary('명단 저장', async () => {
            if (removed.length && !confirm(removed.map((m) => m.name).join(', ') +
              ' 학생을 명단에서 빼고 저장할까요? 이 학생의 등교·마음·상담 기록도 함께 지워지고 되돌릴 수 없어요.')) return
            await api.setMembers(id, rows)
            dialog.close()
            await go(6)
            toast('명단을 저장했어요')
          }),
    )
  }
  const birth = people.map((m) => {
    const v = input('text', m.birth.replace('-', ''), '0101')
    v.maxLength = 8
    v.oninput = () => (m.birth = v.value.trim())
    return field(m.name, v)
  })
  const births = area('', '무지개 0101\n토리 1225')
  births.setAttribute('aria-label', '생일 붙여넣기')
  function previewBirthdays() {
    const { rows, errors } = parseBirthdays(births.value, people)
    const day = (s) => s.replace('-', '월 ') + '일'
    const dialog = modal('생일 미리보기 · ' + rows.length + '명',
      errors.length > 0 && box('stack tight hot', errors.map((s) => txt(s))),
      rows.length ? h('table', 'roster',
        h('thead', '', h('tr', '', ['번호', '이름', '생일'].map((s) => h('th', '', s)))),
        h('tbody', '', rows.map((x) => h('tr', '',
          h('td', '', x.person.number), h('td', '', x.person.name), h('td', '', day(x.birth))))),
      ) : small('입력한 생일이 없어요.'),
      errors.length || !rows.length
        ? primary('다시 입력하기', () => { dialog.close(); births.focus() })
        : primary('생일 저장', async () => {
            const saved = await members()
            await api.setMembers(id, saved.map((m) => ({ ...m, birth: rows.find((x) => x.person.id === m.id)?.birth ?? m.birth })))
            dialog.close()
            await go(6)
            toast('생일 ' + rows.length + '명을 저장했어요')
          }),
    )
  }
  const url = input('password', '', 'https://…'),
    partners = area(c.partners.join('\n')),
    email = input('email')
  const connect = async (v) => {
    const r = await api.setCalendarUrl(id, v)
    url.value = ''
    toast(r.connected ? r.eventCount + '개 일정에 연결했어요' : '연결을 끊었어요')
    go(6)
  }
  return box(
    'stack',
    panel(
      title('반 설정', 'settings'),
      box('settingsGrid', els),
      h('h3', '', '디자인 테마'),
      designs,
      colors,
      small('학생은 자기 화면의 테마를 따로 고를 수 있어요.'),
      school,
      birthday.el,
      primary('반 설정 저장', async () => {
        const patch = Object.fromEntries(
          Object.entries(form).map(([k, x]) => [k, x.type === 'number' ? Number(x.value) : x.value]),
        )
        await api.updateClass(id, { ...patch, look, birthday: birthday.i.checked })
        go(6)
        toast('저장했어요')
      }),
    ),
    panel(
      title('학생 명단'),
      small('한 줄에 한 명씩 번호, 이름, 이메일을 붙여 넣어요. 순서는 자유예요. 저장하면 현재 명단 전체가 바뀌어요.'),
      a,
      row(
        primary('명단 미리보기', previewRoster),
        me.role === 'admin' &&
          btn('학교 명단 불러오기', async () => {
            const rows = await api.schoolRoster(id)
            if (!rows.length) return toast(c.grade + '학년 ' + c.number + '반 학생이 학교 명단에 없어요')
            a.value = rows.map((m) => [m.number, m.name, m.email].join('\t')).join('\n')
            previewRoster()
          }),
      ),
      c.birthday &&
        h(
          'details',
          '',
          h('summary', '', '생일 · 월과 일만 입력해요'),
          small('한 줄에 한 명씩 이름과 월일 네 자리를 붙여 넣어요. 태어난 해는 쓰지 않아요. 적지 않은 학생의 생일은 그대로예요.'),
          births,
          primary('생일 미리보기', previewBirthdays),
          small('한 명씩 고치거나 지울 때는 아래 칸을 써요.'),
          box('settingsGrid', birth),
          btn('고친 생일 저장', async () => {
            const wrong = people.find((m) => m.birth && !monthDay(m.birth))
            if (wrong) return toast(wrong.name + ' 학생의 생일을 0101처럼 네 자리로 써 주세요')
            await api.setMembers(id, people.map((m) => ({ ...m, birth: m.birth && monthDay(m.birth) })))
            toast('저장했어요')
          }),
        ),
    ),
    panel(
      title('Google 캘린더', 'calendar'),
      c.calendar.connected ? '연결됨' : '연결 안 됨',
      small('Google 캘린더 > 설정 > 해당 캘린더 > 캘린더 통합 > iCal 형식의 비공개 주소'),
      field('비공개 주소', url),
      row(
        primary('저장 · 연결 확인', () => connect(url.value)),
        btn('끊기', () => connect(null)),
        btn('자료 새로 받기', async () => {
          await api.refreshFeeds(id)
          toast('새로 받았어요')
        }),
      ),
    ),
    panel(
      title('반 관리'),
      c.owner === me.email && field('공동 담임 이메일 · 한 줄에 한 명', partners),
      c.owner === me.email &&
        btn('공동 담임 저장', async () => {
          await api.updateClass(id, {
            partners: partners.value
              .trim()
              .split(/[\s,]+/)
              .filter(Boolean),
          })
          toast('저장했어요')
        }),
      row(
        btn('반 만들기', () => create()),
        btn('새 학년 시작', () => create(true)),
        c.owner === me.email &&
          btn(
            '반 삭제',
            async () => {
              const s = prompt('반 이름을 그대로 입력하면 삭제해요')
              if (s) {
                await api.deleteClass(id, s)
                location.href = 'teacher.html'
              }
            },
            'danger',
          ),
      ),
    ),
    me.role === 'admin' &&
      panel(
        title('반 만들기 허용'),
        field('선생님 이메일', email),
        btn('허용', async () => {
          await admin.addTeacher(email.value)
          go(6)
        }),
        (await admin.teachers()).map((x) =>
          row(
            x,
            x !== me.email &&
              btn('허용 해제', async () => {
                await admin.removeTeacher(x)
                go(6)
              }),
          ),
        ),
      ),
  )
}
async function printPage(d = today()) {
  const posts = await api.posts(id, { from: d, to: d }),
    ds = await days(d),
    daily = await api.day(id, d)
  const sheet = box('printSheet')
  function show(w) {
    sheet.replaceChildren(
      title(c.name + ' · ' + (w ? week(d) + ' 주간표' : label(d) + ' 알림장')),
      w
        ? grid(ds)
        : box(
            'printDay',
            table(daily),
            box(
              '',
              posts.map((p) => post(p)),
            ),
          ),
    )
  }
  show(false)
  return panel(
    box(
      'row noPrint',
      dayMove(d, (x) => go(7, x)),
      btn('하루 알림장', () => show(false)),
      btn('주간표', () => show(true)),
      primary('인쇄', () => window.print()),
    ),
    sheet,
  )
}
