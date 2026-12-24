import * as api from './api.js?v=1'
import {ID, ENDS, LV, esc, $$, $} from './app.js?v=1'
const ASK = [
  ['Bomi kept a secret, and Sora kept one, too. Were they being kind or unkind?', '보미도 소라도 비밀을 숨겼어요. 그것은 친절이었을까요, 아니었을까요?'],
  ['"A message has no voice and no face." When did a message of yours come out wrong?', '"메시지에는 목소리도 얼굴도 없다." 내 메시지가 잘못 전해진 적이 있나요?'],
  ['Would you take one more photo and lose an old one? Why?', '옛 사진 하나를 잃더라도 새 사진을 찍겠어요? 왜 그런가요?'],
  ['What would be in your fourth photo?', '여러분의 네 번째 사진에는 무엇이 있을까요?'],
  ['Which ending is the true ending for you? Give one reason from the story.', '여러분에게 진짜 결말은 무엇인가요? 이야기에서 까닭 하나를 찾아 말해 보세요.']]
const day = t => new Date(t).toLocaleDateString('ko-KR', {month: 'numeric', day: 'numeric'})
export async function teacher(root, D) {
  root.innerHTML = '<p>기록을 불러오는 중…</p>'
  const [runs, roster, set] = await Promise.all([api.teacher.runs(ID), api.teacher.roster(), api.teacher.settings()])
  const P = roster.filter(p => p.email && p.grade && p.class_no && p.student_no).map(p => ({...p, email: p.email.toLowerCase(), cls: `${p.grade}학년 ${p.class_no}반`})).sort((a, b) => a.grade - b.grade || a.class_no - b.class_no || a.student_no - b.student_no)
  const classes = [...new Set(P.map(p => p.cls))], ek = Object.keys(ENDS); let tab = 0, cls = ''
  const draw = () => {
    const who = P.filter(p => !cls || p.cls === cls), by = new Map(who.map(p => [p.email, p])), R = runs.filter(r => by.has(r.email.toLowerCase())), of = p => R.filter(r => r.email.toLowerCase() === p.email)
    const row = p => { const r = of(p), q = r.filter(x => x.q_total), e = new Set(r.map(x => x.ending)); return {p, r, e, acc: q.length ? Math.round(q.reduce((n, x) => n + x.q_correct, 0) * 100 / q.reduce((n, x) => n + x.q_total, 0)) : null, min: Math.round(r.reduce((n, x) => n + (x.secs || 0), 0) / 60)} }
    let h = ''
    if (tab === 0) h = `<button class="pill" id="csv">CSV 내려받기</button><div class="tw"><table><thead><tr><th>반</th><th>번호</th><th>이름</th><th>찾은 결말</th><th>끝까지 읽은 횟수</th><th>문제 정답률</th><th>읽은 시간</th><th>영어 수준</th><th>마지막</th></tr></thead><tbody>${who.map(row).map(({p, r, e, acc, min}) => `<tr><td>${esc(p.cls)}</td><td>${p.student_no}</td><td>${esc(p.name)}</td><td><span class="dots" title="${ek.filter(k => e.has(k)).map(k => ENDS[k]).join(', ')}">${ek.map(k => `<i class="${e.has(k) ? 'on' : ''}"></i>`).join('')}</span></td><td>${r.length || '—'}</td><td>${acc == null ? '—' : acc + '%'}</td><td>${r.length ? min + '분' : '—'}</td><td>${r[0] ? LV[r[0].level][1] : '—'}</td><td>${r[0] ? day(r[0].created_at) : '—'}</td></tr>`).join('')}</tbody></table></div>`
    if (tab === 1) {
      const first = new Map(); for (const r of [...R].reverse()) for (const [s, i] of r.picks || []) { const k = r.email + '|' + s; if (!first.has(k)) first.set(k, [s, i]) }
      const c = {}; for (const [s, i] of first.values()) (c[s] ||= {})[i] = (c[s][i] || 0) + 1
      const S = Object.keys(D.scenes).filter(s => c[s])
      h = `<p>학생마다 처음 고른 것만 셌어요. 이름이 나오지 않으니 수업 시간에 함께 보며 이야기해도 좋아요.</p><br><div class="cross">${S.map(s => { const v = D.scenes[s], n = Object.values(c[s]).reduce((a, b) => a + b, 0); return `<article><h3>${esc(v.t)}</h3><p class="koT">${esc(v.k)} · ${n}명</p>${v.opts.map((o, i) => { const x = c[s][i] || 0; return `<div class="vote"><p>${esc(o.e)}</p><div><i style="width:${x * 70 / n}%"></i><span>${Math.round(x * 100 / n)}% (${x}명)</span></div></div>` }).join('')}</article>` }).join('') || '<p>아직 기록이 없어요.</p>'}</div>`
    }
    if (tab === 2) { const N = R.filter(r => r.note); h = `<div class="notes">${N.map(r => { const p = by.get(r.email.toLowerCase()); return `<div><p class="en">${esc(r.note)}</p><small>${esc(p.cls)} ${p.student_no}번 ${esc(p.name)} · ${esc(ENDS[r.ending] || r.ending)} · ${day(r.created_at)}</small></div>` }).join('') || '<p>아직 받은 글이 없어요.</p>'}</div>` }
    if (tab === 3) h = `<ol class="talk">${ASK.map(([e, k]) => `<li><p class="en">${esc(e)}</p><p class="koT">${esc(k)}</p></li>`).join('')}</ol>`
    if (tab === 4) h = Object.entries({open: '학생에게 앱 열기', allow_external: '학교 밖 계정 허용'}).map(([k, t]) => `<label class="setting"><input type="checkbox" data-key="${k}" ${set[k] === true ? 'checked' : ''}>${t}</label>`).join('')
    root.innerHTML = `<h1>교사 화면</h1><div class="tabs" role="tablist">${['학생별', '갈림길', '학생이 쓴 한마디', '이야기 나눌 질문', '설정'].map((t, i) => `<button role="tab" aria-selected="${i === tab}" class="${i === tab ? 'on' : ''}" data-tab="${i}">${t}</button>`).join('')}${tab < 3 ? `<select class="pill" aria-label="반"><option value="">전체 반</option>${classes.map(c => `<option ${c === cls ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>` : ''}</div>${h}`
    $$('[data-tab]', root).forEach(b => b.onclick = () => { tab = +b.dataset.tab; draw() })
    const s = $('select', root); if (s) s.onchange = () => { cls = s.value; draw() }
    const csv = $('#csv', root); if (csv) csv.onclick = () => {
      const T = [['반', '번호', '이름', '찾은 결말 수', '찾은 결말', '읽은 횟수', '정답률', '읽은 시간(분)'], ...who.map(row).map(x => [x.p.cls, x.p.student_no, x.p.name, x.e.size, [...x.e].map(k => ENDS[k]).join(' / '), x.r.length, x.acc ?? '', x.min])]
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + T.map(r => r.map(v => '"' + String(v).replace(/^[=+@-]/, "'$&").replaceAll('"', '""') + '"').join(',')).join('\r\n')], {type: 'text/csv'})); a.download = 'story.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    }
    $$('[data-key]', root).forEach(b => b.onchange = async () => { b.disabled = true; try { await api.teacher.setSetting(b.dataset.key, b.checked); set[b.dataset.key] = b.checked } catch { b.checked = !b.checked; alert('저장하지 못했어요.') } b.disabled = false })
  }
  draw()
}
