import { picture as themedImage } from './looks.js'
import { student } from './api.js'
import { label } from './engine.js'
import { h, box, small, btn, modal, toast, today, time } from './ui.js'

export const levels = [5, 4, 3, 2, 1]
const weather = [
  null,
  ['천둥번개', '많이 힘들어요'],
  ['비', '안 좋아요'],
  ['흐림', '보통이에요'],
  ['구름 조금', '좋아요'],
  ['맑음', '아주 좋아요'],
]
export const moodName = k => weather[k]?.[0] || ''
const bird = (file, alt = '') => themedImage(h('img', 'tori'), file, alt)
export const picture = (k, alt = '') => bird('mood-' + k, alt)

export function checkinCard(id) {
  const root = box('checkin')
  root.hidden = true
  let data, day, editing = false, saving = false, version = 0, historyDialog

  function hide() {
    root.hidden = true
    root.replaceChildren()
    historyDialog?.close()
    data = null
    editing = false
  }
  async function load() {
    if (saving) return
    const v = ++version
    if (day !== today()) hide()
    try {
      const next = await student.checkin(id)
      if (v !== version) return
      if (!next?.on) return hide()
      // 같은 상태면 1분 갱신 중에도 열린 선택과 키보드 초점을 유지해요.
      if (JSON.stringify(data) === JSON.stringify(next)) return
      if (data?.today.mood !== next.today.mood) editing = false
      data = next
      day = today()
      draw()
    } catch {
      if (v === version && !data) hide()   // 잠깐 끊긴 동안에는 보이던 카드를 그대로 둬요.
    }
  }
  async function save(arriving, value, keyboard) {
    if (saving) return
    saving = true
    version++
    if (!arriving) root.querySelector('.moodGrid').hidden = true
    try {
      data = await (arriving ? student.arrive(id) : student.mood(id, value))
      if (!data?.on) return hide()
      editing = !data.today.mood
      draw(arriving, keyboard)
    } catch (e) {
      // 저장하지 못한 것을 알리고, 다시 누를 수 있게 돌려놓아요.
      saving = false
      toast(e.message)
      draw(false, keyboard)
      await load()
    } finally {
      saving = false
    }
  }
  async function history() {
    const list = await student.checkins(id)
    if (!data || root.hidden || historyDialog?.open) return
    historyDialog = modal('내 기록', box('myDays', list.length ? list.map(r =>
      box('myDay',
        box('', h('b', '', label(r.date)), r.at && box('', r.at + ' 등교'),
          r.fixed && r.at && small('선생님이 고친 시각')),
        r.mood && box('myWeather', picture(r.mood), moodName(r.mood)),
      )) : '아직 기록이 없어요.'))
  }
  function draw(hop = false, focus = false) {
    const { open, today: t } = data
    const show = editing || (!t.mood && (t.at || !open.arrive))
    const mine = btn('내 기록', history, 'ciLink', 'calendar')
    const top = t.at
      ? box('arrivalDone', box(hop ? 'hop' : '', bird('arrival')),
          box('', h('b', '', t.at + ' 등교 완료'), t.fixed && box('', small('선생님이 고친 시각'))))
      : open.arrive ? btn('등교 완료', e => save(true, null, !e.detail), 'primary arrive', 'check')
      // 버튼이 없는 때에는 언제 누를 수 있는지 알려요.
      : box('arriveNote', !open.mood ? '등교 완료는 등교하는 날 아침 6시부터 누를 수 있어요.'
        : time() < '06:00' ? '등교 완료는 아침 6시부터 누를 수 있어요.'
        : '등교 완료는 아침 6시부터 종례 전까지 누를 수 있어요.')
    const change = btn(t.mood ? '고치기' : '마음 날씨만 남기기', e => {
      editing = true
      draw(false, !e.detail)
    }, 'ciLink', t.mood ? 'exam' : 'heart')
    const question = h('b', 'question', '오늘 마음 날씨는?')
    const privacy = small('담임 선생님만 봐요')
    const card = box('panel morningCard')
    if (!open.mood) {
      card.append(box('between', top, mine))
    } else if (show) {
      const choices = levels.map(k => {
        const b = btn('', e => save(false, k === t.mood ? null : k, !e.detail), 'moodPick')
        b.append(picture(k), h('b', '', moodName(k)), small(weather[k][1]))
        b.setAttribute('aria-pressed', String(k === t.mood))
        return b
      })
      card.append(box('between', top, mine), box('between', question, privacy))
      card.append(box('moodGrid', choices))
      if (t.mood) card.append(box('between', small('같은 그림을 다시 누르면 지워져요'),
        btn('접기', e => { editing = false; draw(false, !e.detail) }, 'ciLink')))
    } else if (t.mood) {
      card.append(box('between folded', top, box('row', small('오늘 마음 날씨를 남겼어요'), change), mine))
    } else {
      card.append(box('greeting', box('welcome', bird(3), h('b', '', '좋은 아침이에요!')),
        top, box('between', change, mine)))
    }
    root.hidden = false
    root.replaceChildren(card)
    if (focus) (card.querySelector('.moodPick[aria-pressed=true]') || card.querySelector('.moodPick') || card.querySelector('button')).focus()
  }
  return { root, load, show(on) {
    root.classList.toggle('off', !on)
    if (!on && editing && data) { editing = false; draw() }
  } }
}
