// 함께 쓰는 도구: 글자 안전 처리, 학습 상태, 단원 색, 표·문제 그리기
import * as api from './api.js'
export const $ = (s, el = document) => el.querySelector(s)
export const $$ = (s, el = document) => [...el.querySelectorAll(s)]
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]))
export const say = t => { $('#live').textContent = t }
export const state = {me: null, p: null, units: null}
export const SUBJ = {1: '컴퓨터 일반', 2: '스프레드시트 일반'}
export const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return day(new Date(y, m - 1, d + n)) }
export const daysTo = s => Math.round((new Date(s + 'T00:00') - new Date(day() + 'T00:00')) / 864e5)
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
export const unit = id => state.units.find(u => u.id === id)
export const MODE = {exam: '실전 모의고사', practice: '모의고사 연습', unit: '단원 문제', review: '오답 다시 풀기', quick: '약한 단원 10문제'}
export const scoreBar = (v, cut = 60) => v == null ? '–' : `<span class="db ${v >= cut ? '' : 'low'}" style="--v:${+v}%"><b>${+v}</b></span>`
export function bar(cell, title, side = '') {            // 이름 상자 · 제목 · 오른쪽 표시
  $('#namebox').textContent = cell; $('#title').textContent = title; $('#barside').innerHTML = side
  document.title = `${title} · MY Computer Exam`
}

export async function loadState() {
  state.units ||= await api.loadUnits()
  state.p = await api.loadProgress()
}
export const save = () => api.saveProgress(state.p)
export function touch() {                                // 오늘 공부했어요 → 연속 학습일
  const s = state.p.streak, d = day()
  if (s.days.at(-1) !== d) s.days = [...s.days, d].slice(-90)
  s.best = Math.max(s.best || 0, streak())
}
export function streak(s = state.p.streak) {
  const set = new Set(s.days); let d = day(), n = 0
  if (!set.has(d)) d = addDays(d, -1)
  while (set.has(d)) { n++; d = addDays(d, -1) }
  return n
}
// 문항 결과 기록: done[id] = 1 맞음 / 0 틀림, wrong[id] = {n 틀린 횟수, ok 연속 정답, at}
export function mark(id, ok) {
  const p = state.p, w = p.wrong[id]
  p.done[id] = ok ? 1 : 0
  if (!ok) p.wrong[id] = {n: (w?.n || 0) + 1, ok: 0, at: day(), why: w?.why || ''}
  else if (w) { w.ok++; if (w.ok >= 2) delete p.wrong[id] }
  touch()
}
export function unitStat(p = state.p) {                  // {u01:{n 푼 문항, c 맞은 문항}}
  const s = {}
  for (const [id, ok] of Object.entries(p.done || {})) { const x = s[id.slice(0, 3)] ||= {n: 0, c: 0}; x.n++; x.c += ok ? 1 : 0 }
  return s
}
export const heat = s => !s || s.n < 5 ? 0 : s.c / s.n >= .85 ? 4 : s.c / s.n >= .7 ? 3 : s.c / s.n >= .5 ? 2 : 1
export function unitGrid(stat, read = {}) {
  return [1, 2].map(s => `<div class="sheetrow"><h3>${s}과목 <span>${SUBJ[s]}</span></h3><div class="cells">${state.units.filter(u => u.subject === s).map(u => {
    const x = stat[u.id], pc = x ? Math.round(x.c / x.n * 100) : null
    return `<a class="cell h${heat(x)}" href="#/learn/${u.id}"><span class="no">${+u.id.slice(1)}</span><b>${esc(u.title)}</b><span class="val">${x ? `${pc}%<small> ${x.c}/${x.n}</small>` : read[u.id] ? '읽음' : ''}</span></a>`
  }).join('')}</div></div>`).join('')
}
export const legend = `<p class="legend" aria-label="색의 뜻"><span class="h1">50% 미만</span><span class="h2">50%~</span><span class="h3">70%~</span><span class="h4">85%~</span> 정답률이에요. 5문제 이상 풀면 색이 채워져요.</p>`

const col = i => String.fromCharCode(65 + i)
export function sheet(rows) {                            // 엑셀처럼 열 이름·행 번호가 있는 표
  if (!rows?.length) return ''
  const cell = v => typeof v === 'number' ? `<td class="num">${v.toLocaleString('ko-KR', {maximumFractionDigits: 10, useGrouping: false})}</td>` : `<td>${v === true ? 'TRUE' : v === false ? 'FALSE' : esc(v ?? '')}</td>`
  return `<div class="grid" tabindex="0" role="region" aria-label="표"><table><thead><tr><th></th>${rows[0].map((_, i) => `<th scope="col">${col(i)}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr><th scope="row">${i + 1}</th>${r.map(cell).join('')}</tr>`).join('')}</tbody></table></div>`
}
export const stem = (q, noText) => `${noText ? '' : `<p class="stem">${q.neg ? esc(q.stem).replace(/(옳지 않은|않은|아닌|않는|틀린|없는|잘못된|거리가 먼)(?!.*(?:않은|아닌|않는|틀린|없는|잘못된|거리가 먼))/, '<u>$1</u>') : esc(q.stem)}</p>`}${sheet(q.sheet)}${q.code ? `<pre class="code">${esc(q.code)}</pre>` : ''}`
export const ago = s => { const n = -daysTo(String(s).slice(0, 10)); return n <= 0 ? '오늘' : n === 1 ? '어제' : `${n}일 전` }
export const when = s => { const d = new Date(s); return `${d.getMonth() + 1}월 ${d.getDate()}일` }
