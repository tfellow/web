import { calendar } from './api.js'
import { week, add, diff, label, overlaps, covers } from './engine.js'
import { h, box, row, txt, small, title, btn, input, check, today, post, event } from './ui.js'
export async function calendarView(id, create) {
  const root = box('panel'),
    all = check('다른 학년도 보기')
  let d = today(),
    month = true,
    serial = 0
  function move(i) {
    if (!month) d = add(d, i * 7)
    else d = add(d.slice(0, 8) + '01', i > 0 ? 32 : -1).slice(0, 8) + '01'
    draw()
  }
  all.i.onchange = draw
  async function draw() {
    const v = ++serial,
      from = week(month ? d.slice(0, 8) + '01' : d),
      to = add(from, month ? 41 : 6)
    const { events, posts, asOf, errors } = await calendar.range(id, from, to, {
      all: all.i.checked,
      staff: !!create,
    })
    if (v !== serial) return
    const grid = box(
      'month',
      Array.from('월화수목금토일').map((x) => h('b', '', x)),
    )
    const date = input('date', d)
    date.onchange = () => {
      if (date.value) {
        d = date.value
        draw()
      }
    }
    for (let i = 0; i <= diff(to, from); i++) {
      const x = add(from, i),
        ev = events.filter((e) => covers(e, x)),
        ps = posts.filter((p) => p.date === x && p.kind !== 'notice' && p.kind !== 'supply')
      const cell = btn(
        '',
        () => {
          d = x
          draw()
        },
        x === d ? 'active' : x === today() ? 'current' : '',
      )
      cell.append(txt(Number(x.slice(8)), x.slice(5, 7) === d.slice(5, 7) ? '' : 'muted'))
      if (overlaps(ps, x)) cell.append(txt('겹침', 'clash hot'))
      ev.forEach((e) =>
        cell.append(
          txt(
            e.start === x || !(i % 7) ? e.title : '　',
            'band' + (x === e.start ? ' start' : '') + (x === e.end ? ' end' : ''),
          ),
        ),
      )
      ps.forEach((p) => cell.append(txt(p.title, 'band ' + p.kind)))
      grid.append(cell)
    }
    const ev = events.filter((e) => covers(e, d)),
      ps = posts.filter((p) => p.date === d)
    root.replaceChildren(
      box(
        'between',
        title(d.slice(0, 4) + '년 ' + Number(d.slice(5, 7)) + '월', 'calendar'),
        row(
          btn('이전', () => move(-1), '', 'left'),
          btn(month ? '한 주' : '한 달', () => {
            month = !month
            draw()
          }),
          btn('다음', () => move(1), '', 'right'),
        ),
      ),
      row(date, all.el),
      grid,
      row(title(label(d)), ...(create ? [btn('수행평가 추가', () => create(d), '', 'plus')] : [])),
      ...errors.map((k) => small(k + ' · ' + asOf.slice(11, 16) + '에 받은 정보예요')),
      ...ev.map(event),
      ...ps.map((p) => post(p)),
      ...(!ev.length && !ps.length ? ['일정이 없어요.'] : []),
      ...(ev.some((e) => e.source === 'gcal') ? [small('Google 캘린더에서 고쳐요')] : []),
    )
  }
  await draw()
  return root
}
