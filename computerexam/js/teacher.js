// 교사 화면 #/teacher : 학생 · 문제 · 설정
import * as api from './api.js?v=2'
import {bar, esc, $, $$, state, unit, unitStat, unitGrid, legend, scoreBar, MODE, when, streak} from './ui.js?v=2'
export const views = {}
const T = [['', '학생'], ['items', '많이 틀린 문제'], ['set', '설정']]
let sort = ['last', -1]
views.teacher = async (el, tab, arg) => {
  if (!state.me.isAdmin) { bar('A1', '교사 화면'); el.innerHTML = '<section class="empty"><h2>교사 계정으로 볼 수 있어요</h2><a class="btn main" href="#/home">홈으로</a></section>'; return }
  bar('T1', '교사 화면')
  const nav = `<p class="sub">${T.map(([k, t]) => `<a href="#/teacher${k ? '/' + k : ''}"${k === (tab === 's' ? '' : tab) ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</p>`
  if (tab === 'set') return settings(el, nav)
  const [att, prog] = await Promise.all([api.teacher.attempts(), api.teacher.progress()])
  if (tab === 'items') return items(el, nav, att)
  const rows = new Map()
  const row = x => { let r = rows.get(x.email); if (!r) rows.set(x.email, r = {email: x.email, name: x.name, cls: x.grade ? `${x.grade}-${x.classNo}` : '', no: x.studentNo, n: 0, best: null, s1: null, s2: null, pass: 0, solved: 0, acc: null, read: 0, days: 0, last: ''}); return r }
  const max = (a, b) => a == null ? b : Math.max(a, b ?? a)
  for (const x of prog) {
    const r = row(x), d = Object.values(x.data.done)
    r.solved = d.length; r.acc = d.length ? Math.round(d.filter(Boolean).length / d.length * 100) : null; r.read = Object.keys(x.data.read).length; r.days = streak(x.data.streak); r.last = x.data.streak.days.at(-1) || ''; r.p = x.data
  }
  for (const a of att) if (a.mode === 'exam') { const r = row(a); r.n++; r.best = max(r.best, a.score); r.s1 = max(r.s1, a.s1); r.s2 = max(r.s2, a.s2); r.pass += a.pass ? 1 : 0 }
  if (tab === 's') return one(el, nav, rows.get(decodeURIComponent(arg)), att.filter(a => a.email === decodeURIComponent(arg)))
  const H = [['cls', '반'], ['no', '번호'], ['name', '이름'], ['n', '모의고사'], ['best', '최고 평균'], ['s1', '컴퓨터 일반'], ['s2', '스프레드시트'], ['pass', '합격선 넘음'], ['solved', '푼 문제'], ['acc', '정답률'], ['read', '읽은 단원'], ['last', '마지막 공부']]
  const all = [...rows.values()], classes = [...new Set(all.map(r => r.cls).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ko', {numeric: true}))
  el.innerHTML = `${nav}<section><div class="tools"><select id="cls" aria-label="반"><option value="">모든 반</option>${classes.map(c => `<option>${c}</option>`).join('')}</select><input id="find" type="search" placeholder="이름 찾기" aria-label="이름 찾기"><button class="btn" id="csv">CSV 내려받기</button></div><div class="scroll"><table class="list" id="t"></table></div><p class="muted">최고 점수는 실전 모의고사만 세어요. 정답률은 문제마다 마지막에 푼 결과로 계산해요.</p></section>`
  const list = () => { const c = $('#cls').value, f = $('#find').value.trim(), [k, d] = sort
    return all.filter(r => (!c || r.cls === c) && (!f || r.name.includes(f))).sort((a, b) => { const x = a[k] ?? '', y = b[k] ?? ''; return (x === '') - (y === '') || (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'ko', {numeric: true})) * d }) }
  const draw = () => {
    const L = list()
    $('#t').innerHTML = `<thead><tr>${H.map(([k, t]) => `<th aria-sort="${sort[0] === k ? (sort[1] > 0 ? 'ascending' : 'descending') : 'none'}"><button data-k="${k}">${t}${sort[0] === k ? (sort[1] > 0 ? ' ▲' : ' ▼') : ''}</button></th>`).join('')}</tr></thead><tbody>${L.map(r => `<tr><td>${esc(r.cls)}</td><td>${esc(r.no)}</td><td><a href="#/teacher/s/${encodeURIComponent(r.email)}">${esc(r.name)}</a></td><td>${r.n}번</td><td>${scoreBar(r.best)}</td><td>${scoreBar(r.s1, 40)}</td><td>${scoreBar(r.s2, 40)}</td><td>${r.pass}번</td><td>${r.solved}</td><td>${r.acc == null ? '–' : r.acc + '%'}</td><td>${r.read}/28</td><td>${esc(r.last || '–')}</td></tr>`).join('') || `<tr><td colspan="${H.length}">아직 공부한 학생이 없어요.</td></tr>`}</tbody>`
    $$('#t button').forEach(b => { b.onclick = () => { sort = [b.dataset.k, sort[0] === b.dataset.k ? -sort[1] : ['cls', 'no', 'name'].includes(b.dataset.k) ? 1 : -1]; draw() } })
  }
  $('#cls').onchange = $('#find').oninput = draw; draw()
  $('#csv').onclick = () => {
    const q = v => { v = String(v ?? ''); if (/^[=+\-@]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"` }
    const text = '﻿' + [[...H.map(h => h[1]), '이메일'], ...list().map(r => [...H.map(h => r[h[0]]), r.email])].map(r => r.map(q).join(',')).join('\r\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], {type: 'text/csv'})); a.download = '컴활2급필기_학습기록.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000)
  }
}
function one(el, nav, r, att) {
  if (!r) { el.innerHTML = nav + '<section class="empty"><h2>기록이 없어요</h2></section>'; return }
  bar('T1', `${r.name} 학생`)
  el.innerHTML = `${nav}<section><p><a href="#/teacher">← 학생 목록</a></p><h2>단원별 실력표</h2>${legend}${unitGrid(r.p ? unitStat(r.p) : {}, r.p?.read || {})}</section>
  <section><h2>푼 기록</h2><div class="scroll"><table class="list"><thead><tr><th>날짜</th><th>종류</th><th>맞힌 수</th><th>컴퓨터 일반</th><th>스프레드시트</th><th>평균</th></tr></thead><tbody>${att.slice(0, 100).map(a => `<tr><td>${when(a.at)}</td><td>${MODE[a.mode] || ''}${a.paper ? ` ${+a.paper.slice(1)}회` : a.unit ? ` · ${esc(unit(a.unit)?.title)}` : ''}</td><td>${a.correct}/${a.total}</td><td>${a.mode === 'exam' ? scoreBar(a.s1, 40) : ''}</td><td>${a.mode === 'exam' ? scoreBar(a.s2, 40) : ''}</td><td>${a.mode === 'exam' ? scoreBar(a.score) : ''}</td></tr>`).join('') || '<tr><td colspan="6">아직 없어요.</td></tr>'}</tbody></table></div></section>`
}
async function items(el, nav, att) {
  const Q = await api.loadQuestions(), s = {}
  for (const a of att) for (const [id, n, ok] of a.answers || []) { const x = s[id] ||= {n: 0, c: 0, p: [0, 0, 0, 0, 0]}; x.n++; x.c += ok; x.p[n]++ }
  const L = Object.entries(s).filter(([id, x]) => x.n >= 3 && Q.has(id)).sort((a, b) => a[1].c / a[1].n - b[1].c / b[1].n).slice(0, 40)
  el.innerHTML = `${nav}<section><p class="lead">3번 이상 풀린 문제를 정답률이 낮은 차례로 보여 줘요. 한 보기에 답이 몰렸다면 그 내용을 수업에서 짚어 주면 좋아요.</p><div class="scroll"><table class="list"><thead><tr><th>문제</th><th>단원</th><th>정답률</th><th>푼 횟수</th><th>고른 답 ①②③④</th></tr></thead><tbody>${L.map(([id, x]) => { const q = Q.get(id); return `<tr><td class="wide">${esc(q.stem)}<br><small>정답: ${esc(q.opts[q.ans - 1])}</small></td><td>${esc(unit(q.unit).title)}</td><td>${scoreBar(Math.round(x.c / x.n * 100))}</td><td>${x.n}</td><td>${[1, 2, 3, 4].map(i => i === q.ans ? `<b>${x.p[i]}</b>` : x.p[i]).join(' · ')}</td></tr>` }).join('') || '<tr><td colspan="5">아직 기록이 모자라요.</td></tr>'}</tbody></table></div></section>`
}
async function settings(el, nav) {
  const s = await api.teacher.getSettings()
  el.innerHTML = `${nav}<section class="set"><label><input type="checkbox" id="open" ${s.appOpen ? 'checked' : ''}> <span><b>앱 열기</b><small>끄면 학생은 들어올 수 없고 선생님만 볼 수 있어요.</small></span></label><label><input type="checkbox" id="ext" ${s.allowExternalAccounts ? 'checked' : ''}> <span><b>학교 밖 계정 허용</b><small>켜면 @smy.ms.kr이 아닌 구글 계정도 쓸 수 있어요. 처음에는 꺼져 있어요.</small></span></label><p id="msg" role="status"></p></section>`
  $$('input', el).forEach(i => { i.onchange = async () => {
    try { await api.teacher.saveSettings({appOpen: $('#open').checked, allowExternalAccounts: $('#ext').checked}); $('#msg').textContent = '저장했어요.' } catch { i.checked = !i.checked; $('#msg').textContent = '저장하지 못했어요. 잠시 뒤 다시 해 주세요.' }
  } })
}
