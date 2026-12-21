// 영어 어휘 챌린지 — 교사 화면: 목록, 만들기·고치기, 결과
import { S } from '../lib/state.js';
import { allBooks, getBook } from '../data/books.js';
import { CH_TYPES, makeBuilder } from '../lib/challenge.js';
import { secText, when, whenSec, localInput, target, stateOf, STATE } from '../lib/chtime.js';
import { esc, modal, toast, downloadCSV, pct } from '../lib/util.js';
import { APP } from '../config.js';

const WHY = { HAS_ENTRIES: '이미 응시한 학생이 있어서 문제·대상·시작 시각은 바꿀 수 없어요.', ENDED: '끝난 챌린지의 종료 시각은 바꿀 수 없어요. 정답이 공개됐기 때문이에요.' };
const fail = e => {
  console.error(e);
  const m = e?.message || '', k = Object.keys(WHY).find(k => m.includes(k));
  toast(k ? WHY[k] : /ds_ch|schema cache|does not exist/.test(m) ? '챌린지 표가 아직 준비되지 않았어요. (supabase_ds_challenge.sql 실행 필요)' : '처리하지 못했어요: ' + esc(m), 'bad');
};
const sid = u => `${u.grade}${String(u.class_no ?? u.classNo ?? 0).padStart(2, '0')}${String(u.number ?? 0).padStart(2, '0')}`;
// 되돌릴 수 없는 버튼: 한 번 더 눌러야 실행
const sure = (b, text) => {
  if (b.dataset.sure) return true;
  const t = b.textContent; b.dataset.sure = '1'; b.textContent = text;
  setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = t; } }, 4000);
  return false;
};
const countText = cs => Object.entries(cs || {}).filter(([, n]) => n).map(([t, n]) => `${CH_TYPES[t]?.group === 's' ? '✍️ ' : ''}${CH_TYPES[t]?.name || t} ${n}`).join(' · ');
const promptText = q => q.p.before != null ? `${esc(q.p.before)}____${esc(q.p.after)}` : esc(q.p.text);

export async function challenges(main, params, go) {
  if (!S.store.chAll) { main.innerHTML = '<div class="empty">챌린지는 서버에 연결됐을 때만 쓸 수 있어요.</div>'; return; }
  if (params.edit !== undefined) return editor(main, params.edit, params.copy, go);
  if (params.result) return result(main, params.result, go);
  main.innerHTML = '<div class="sec-h"><h1>🏆 영어 어휘 챌린지</h1><button class="btn primary" id="nw">+ 새 챌린지</button></div><div id="cl"><div class="empty">불러오는 중…</div></div>';
  main.querySelector('#nw').onclick = () => go('t_challenge', { edit: '' });
  const box = main.querySelector('#cl');
  let list;
  try { list = await S.store.chAll(); } catch (e) { fail(e); box.innerHTML = '<div class="empty">목록을 불러오지 못했어요.</div>'; return; }
  box.className = 'ch-list';
  box.innerHTML = list.map(c => {
    const st = stateOf(c), [label, cls] = STATE[st];
    return `<section class="panel ch-card ${st}"><div class="row-inline wrap"><span class="tag ${cls}">${label}</span><b>${esc(target(c))}</b></div><h2>${esc(c.title)}</h2>
      <p class="muted">${when(c.start_at)} ~ ${when(c.end_at)}</p><p class="small">📚 ${(c.config.books || []).map(esc).join(', ')}</p><p class="small muted">${esc(countText(c.config.counts))}</p>
      <p class="small">제출 <b>${c.done}</b>명${c.entries > c.done ? ` · 푸는 중 ${c.entries - c.done}명` : ''}</p>
      <div class="row-inline wrap"><button class="btn sm primary" data-a="result" data-id="${c.id}">결과</button><button class="btn sm" data-a="edit" data-id="${c.id}">${c.entries ? '제목·종료 시각' : '고치기'}</button><button class="btn sm" data-a="copy" data-id="${c.id}">복사해서 새로</button>
      ${st === 'open' ? `<button class="btn sm" data-a="stop" data-id="${c.id}">지금 종료</button>` : ''}<button class="btn sm danger ghost" data-a="del" data-id="${c.id}">삭제</button></div></section>`;
  }).join('') || '<div class="empty">아직 만든 챌린지가 없어요.<br><small>단어장을 고르고 문제 수와 시간을 정하면 문제가 자동으로 만들어져요.</small></div>';
  box.onclick = async e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const id = b.dataset.id, a = b.dataset.a;
    if (a === 'result') return go('t_challenge', { result: id });
    if (a === 'edit') return go('t_challenge', { edit: id });
    if (a === 'copy') return go('t_challenge', { edit: id, copy: true });
    try {
      if (a === 'stop' && sure(b, '정말 종료')) { await S.store.chPut(id, { end_at: new Date().toISOString() }); toast('챌린지를 종료했어요.', 'good'); go('t_challenge'); }
      if (a === 'del' && sure(b, '학생 기록까지 삭제')) { await S.store.chRemove(id); toast('삭제했어요.'); go('t_challenge'); }
    } catch (err) { fail(err); }
  };
}

// ================= 만들기 / 고치기 =================
async function editor(main, id, copy, go) {
  main.innerHTML = '<div class="empty">불러오는 중…</div>';
  let row = null, entries = 0;
  if (id) {
    try { row = await S.store.chGet(id); entries = copy ? 0 : (await S.store.chAll()).find(c => c.id === id)?.entries || 0; }
    catch (e) { fail(e); return go('t_challenge'); }
  }
  const soon = new Date(Math.ceil(Date.now() / 600000) * 600000), fresh = copy || !row;
  const D = {
    title: row ? (copy ? `${row.title} (복사)`.slice(0, 80) : row.title) : '', grade: row?.grade || 2, classes: new Set(row?.classes || []),
    books: new Map(), counts: { ...(row?.config?.counts || { m_kw: 10, m_wk: 10, s_kw: 5 }) }, hint: row?.config?.hint ?? true,
    start: fresh ? soon : row.start_at, end: fresh ? new Date(+soon + 3600000) : row.end_at,
    questions: copy ? [] : row?.questions || [],
  };
  // 고른 단어장 → 단원 (config.scope: {단어장 id: [단원 번호]})
  for (const [b, ls] of Object.entries(row?.config?.scope || {})) if (getBook(b)) D.books.set(b, new Set(ls));
  const locked = entries > 0, open = row && !copy && row.status === 'open';
  let builder = null, stale = false;

  const num = ([t, T]) => `<div class="ch-num" data-t="${t}"><div><b>${T.name}</b><small class="muted">${T.desc}</small></div><span class="ch-step"><button type="button" data-d="-1" aria-label="줄이기">−</button><input type="number" min="0" max="100" inputmode="numeric" value="${D.counts[t] || 0}" aria-label="${T.name} 문제 수"><button type="button" data-d="1" aria-label="늘리기">+</button></span><small class="ch-max muted"></small></div>`;
  const types = g => Object.entries(CH_TYPES).filter(([, T]) => T.group === g).map(num).join('');
  const hide = locked ? 'hidden' : '';
  main.innerHTML = `<div class="sec-h"><h1>${row && !copy ? '챌린지 고치기' : '새 챌린지'}</h1><button class="btn sm" id="bk">목록</button></div>
    ${locked ? `<section class="panel"><p class="warn">이미 ${entries}명이 응시해서 제목과 종료 시각만 바꿀 수 있어요.</p></section>` : ''}
    <form id="f" class="form ch-form">
    <section class="panel"><h2>1. 이름과 대상</h2><label>챌린지 이름<input id="ti" required maxlength="80" placeholder="예: 2학기 영어 어휘 챌린지 1회" value="${esc(D.title)}"></label>
      <div ${hide}><p class="lbl2">학년</p><div class="chips wrap">${APP.grades.map(g => `<button type="button" class="chip-btn ${g === D.grade ? 'on' : ''}" data-g="${g}">${g}학년</button>`).join('')}</div>
      <p class="lbl2">반 <small class="muted">(고르지 않으면 학년 전체)</small></p><div class="chips wrap">${Array.from({ length: APP.classesPerGrade }, (_, k) => k + 1).map(c => `<button type="button" class="chip-btn ${D.classes.has(c) ? 'on' : ''}" data-c="${c}">${c}반</button>`).join('')}</div></div></section>
    <section class="panel" ${hide}><h2>2. 단어장 <small class="muted" id="wc"></small></h2><p class="muted small">여러 권을 함께 고를 수 있어요. 체크하면 아래에서 단원도 고를 수 있어요.</p>
      <div id="bks">${allBooks().map(b => `<div class="ch-book" data-b="${b.id}"><label class="ch-check"><input type="checkbox" ${D.books.has(b.id) ? 'checked' : ''}><span><b>${esc(b.title)}</b> <small class="muted">${b.grade}학년 · ${b.words.length}단어</small></span></label><div class="ch-les"></div></div>`).join('')}</div></section>
    <section class="panel" ${hide}><h2>3. 문제 유형과 수 <small class="muted" id="tot"></small></h2>
      <p class="lbl2">객관식 (4지선다)</p>${types('m')}<p class="lbl2">주관식 (영어로 쓰기)</p>${types('s')}
      <label class="ch-check"><input type="checkbox" id="hint" ${D.hint ? 'checked' : ''}><span><b>주관식에 첫 글자와 글자 수 보여 주기</b> <small class="muted">예: i _ _ _ _ _ · 끄면 뜻이 비슷한 다른 단어가 있는 문제는 빠져서, 낼 수 있는 문제가 줄어요.</small></span></label></section>
    <section class="panel"><h2>4. 시간</h2><div class="row2"><label>시작<input type="datetime-local" id="st" required value="${localInput(D.start)}" ${locked ? 'disabled' : ''}></label><label>종료<input type="datetime-local" id="en" required value="${localInput(D.end)}"></label></div>
      <p class="muted small">종료 시각이 되면 풀던 학생도 자동으로 제출되고, 순위와 정답이 학생에게 공개돼요.</p></section>
    <section class="panel" ${hide}><div class="sec-h"><h2>5. 문제 확인</h2><button type="button" class="btn" id="mk">문제 만들기</button></div><div id="pv"></div></section>
    <div class="row-inline wrap ch-save">${locked ? '<button class="btn primary" data-s="open">저장</button>' : `<button class="btn" data-s="draft">${open ? '비공개로 저장' : '임시 저장'}</button><button class="btn primary" data-s="open">${open ? '저장' : '저장하고 공개'}</button>`}</div></form>`;
  const $ = s => main.querySelector(s), $$ = s => main.querySelectorAll(s);
  $('#bk').onclick = () => go('t_challenge');

  const scope = () => [...D.books].flatMap(([b, ls]) => getBook(b).words.filter(w => ls.has(w.lesson)));
  const total = () => Object.values(D.counts).reduce((a, b) => a + (b || 0), 0);
  const newBuilder = words => makeBuilder({ scope: words, books: [...D.books.keys()].map(getBook), all: allBooks(), hint: D.hint });
  let calcT;
  // 고른 단어로 유형마다 몇 문제까지 낼 수 있는지
  function recalc() {
    clearTimeout(calcT);
    const words = scope();
    $('#wc').textContent = words.length ? `${words.length}단어 선택` : '';
    $('#tot').textContent = `모두 ${total()}문제`;
    calcT = setTimeout(() => {
      if (!main.isConnected || !$('#f')) return;
      builder = words.length ? newBuilder(words) : null;
      $$('.ch-num').forEach(n => {
        const mx = builder ? builder.max(n.dataset.t) : 0;
        n.querySelector('.ch-max').textContent = builder ? `최대 ${mx}` : '';
        n.classList.toggle('over', !!builder && (D.counts[n.dataset.t] || 0) > mx);
      });
    }, 250);
  }
  function changed() { recalc(); if (D.questions.length && !stale) { stale = true; preview(); } }
  function lessons(div) {
    const sel = D.books.get(div.dataset.b), b = getBook(div.dataset.b);
    div.querySelector('.ch-les').innerHTML = sel ? `<button type="button" class="chip-btn sm" data-all>${sel.size === b.lessons.length ? '모두 해제' : '모두 선택'}</button>${b.lessons.map(l => `<button type="button" class="chip-btn sm ${sel.has(l.n) ? 'on' : ''}" data-l="${l.n}" aria-label="${esc(l.title)}">${l.n}</button>`).join('')}` : '';
  }
  function preview() {
    const qs = D.questions;
    $('#mk').textContent = qs.length ? '다시 만들기' : '문제 만들기';
    if (!qs.length) { $('#pv').innerHTML = '<p class="muted">단어장과 문제 수를 정한 뒤 [문제 만들기]를 눌러 주세요.</p>'; return; }
    $('#pv').innerHTML = `${stale ? '<p class="warn">조건이 바뀌었어요. [다시 만들기]를 누르면 새 조건으로 문제를 만들어요.</p>' : ''}
      <p class="muted small">모두 ${qs.length}문제예요. 어색한 문제는 [바꾸기]를 누르면 다른 단어로 바뀌어요. 학생마다 문제와 보기의 순서가 달라요.</p>
      <ol class="ch-prev">${qs.map((q, i) => `<li><div><span class="tag">${esc(CH_TYPES[q.t].name)}</span> <b>${promptText(q)}</b>${q.p.ko ? ` <small class="muted">${esc(q.p.ko)}</small>` : ''}${q.p.hint ? ` <code>${esc(q.p.hint)}</code>` : ''}
        <p class="small">${q.opts ? q.opts.map(o => o === q.a ? `<b class="good">✓ ${esc(o)}</b>` : esc(o)).join(' &nbsp;/&nbsp; ') : `정답: <b class="good">${q.acc.map(esc).join(' 또는 ')}</b>`}</p></div><button type="button" class="btn sm" data-sw="${i}">바꾸기</button></li>`).join('')}</ol>`;
  }
  $$('[data-g]').forEach(b => b.onclick = () => { D.grade = +b.dataset.g; $$('[data-g]').forEach(x => x.classList.toggle('on', x === b)); });
  $$('[data-c]').forEach(b => b.onclick = () => { const c = +b.dataset.c; D.classes.has(c) ? D.classes.delete(c) : D.classes.add(c); b.classList.toggle('on', D.classes.has(c)); });
  $$('.ch-book').forEach(div => {
    const bid = div.dataset.b, L = getBook(bid).lessons; lessons(div);
    div.querySelector('input').onchange = e => { e.target.checked ? D.books.set(bid, new Set(L.map(l => l.n))) : D.books.delete(bid); lessons(div); changed(); };
    div.querySelector('.ch-les').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      const sel = D.books.get(bid);
      if (b.hasAttribute('data-all')) D.books.set(bid, new Set(sel.size === L.length ? [] : L.map(l => l.n)));
      else { const n = +b.dataset.l; sel.has(n) ? sel.delete(n) : sel.add(n); }
      lessons(div); changed();
    };
  });
  $$('.ch-num').forEach(n => {
    const t = n.dataset.t, inp = n.querySelector('input');
    const set = v => { D.counts[t] = Math.max(0, Math.min(100, Math.round(+v) || 0)); changed(); };
    inp.oninput = () => set(inp.value); inp.onblur = () => { inp.value = D.counts[t] || 0; };
    n.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { set((D.counts[t] || 0) + +b.dataset.d); inp.value = D.counts[t]; });
  });
  $('#hint').onchange = e => { D.hint = e.target.checked; changed(); };
  $('#mk').onclick = () => {
    const words = scope();
    if (!words.length) return toast('단어장과 단원을 골라 주세요.', 'bad');
    if (!total()) return toast('문제 수를 정해 주세요.', 'bad');
    builder = newBuilder(words);
    const r = builder.build(D.counts), miss = Object.entries(r.short);
    D.questions = r.questions; stale = false; preview();
    if (miss.length) toast(`단어가 모자라서 ${miss.map(([t, n]) => `${CH_TYPES[t].name} ${n}문제`).join(', ')}를 만들지 못했어요. 한 단어는 한 번만 나와요. 단원을 더 고르거나 문제 수를 줄여 주세요.`, 'bad');
  };
  $('#pv').onclick = e => {
    const b = e.target.closest('[data-sw]'); if (!b) return;
    if (stale) return toast('조건이 바뀌었어요. 먼저 [다시 만들기]를 눌러 주세요.', 'bad');
    if (!builder) builder = newBuilder(scope());
    const r = builder.swap(D.questions, +b.dataset.sw);
    if (!r) return toast('바꿀 수 있는 다른 단어가 없어요.', 'bad');
    D.questions[+b.dataset.sw] = r; preview();
  };
  $('#f').onsubmit = async e => {
    e.preventDefault();
    const btn = e.submitter || $('.ch-save .btn'), status = btn.dataset.s;
    const title = $('#ti').value.trim(), start = new Date($('#st').value), end = new Date($('#en').value);
    if (!title) return toast('챌린지 이름을 써 주세요.', 'bad');
    if (!(end > start)) return toast('종료 시각은 시작 시각보다 늦어야 해요.', 'bad');
    const data = { title };
    // 분 단위 입력칸이라, 바꾸지 않았으면 원래 시각(초 포함)을 그대로 둬요
    if (fresh || $('#en').value !== localInput(row.end_at)) data.end_at = end.toISOString();
    if (!locked) {
      if (stale) return toast('조건이 바뀌었어요. [다시 만들기]로 문제를 새로 만든 뒤 저장해 주세요.', 'bad');
      if (status === 'open' && !D.questions.length) return toast('먼저 [문제 만들기]를 눌러 문제를 확인해 주세요.', 'bad');
      if (status === 'open' && end <= Date.now()) return toast('종료 시각이 이미 지났어요.', 'bad');
      const counts = D.questions.length ? {} : { ...D.counts };
      D.questions.forEach(q => { counts[q.t] = (counts[q.t] || 0) + 1; });
      const picked = [...D.books].map(([b, l]) => [b, [...l].sort((x, y) => x - y)]);
      Object.assign(data, {
        grade: D.grade, classes: [...D.classes].sort((a, b) => a - b), start_at: start.toISOString(), status, questions: D.questions,
        config: { counts, hint: D.hint, scope: Object.fromEntries(picked),
          books: picked.filter(([, l]) => l.length).map(([b, l]) => { const B = getBook(b); return B.title + (l.length < B.lessons.length ? ` (${l.join(', ')}단원)` : ''); }) },
      });
    }
    btn.disabled = true;
    try {
      await S.store.chPut(copy ? null : id || null, data);
      toast(locked ? '저장했어요.' : status === 'open' ? '공개했어요. 시작 시각이 되면 학생이 응시할 수 있어요.' : '임시 저장했어요. 학생에게는 보이지 않아요.', 'good'); go('t_challenge');
    } catch (err) { btn.disabled = false; fail(err); }
  };
  preview(); if (!locked) recalc();
}

// ================= 결과 =================
const norm = s => String(s || '').toLowerCase().replace(/[’‘`´]/g, "'").replace(/[-‐–]/g, ' ').replace(/\s+/g, ' ').trim();
const right = (q, v) => q.opts ? v === q.a : !!v && q.acc.some(a => norm(a) === norm(v));
async function result(main, id, go) {
  main.innerHTML = '<div class="empty">결과를 불러오는 중…</div>';
  let c, r, students;
  try {
    [c, r] = await Promise.all([S.store.chGet(id), S.store.chAdminResult(id)]);
    students = (await S.store.listStudents({ grade: c.grade })).filter(u => !c.classes.length || c.classes.includes(+u.classNo));
  } catch (e) { fail(e); return go('t_challenge'); }
  const took = new Set([...r.rows, ...r.doing].map(x => x.email)), absent = students.filter(u => !took.has(u.uid)).sort((a, b) => +sid(a) - +sid(b));
  const st = stateOf(c, Date.parse(r.now)), n = c.questions.length, sub = r.rows.length, classes = [...new Set(r.rows.map(x => x.class_no))].sort((a, b) => a - b);
  const avg = sub ? r.rows.reduce((s, x) => s + x.score, 0) / sub : 0;
  const items = c.questions.map(q => ({ q, p: sub ? pct(r.items[q.id] || 0, sub) : null })).sort((a, b) => a.p - b.p);
  let cls = '';
  main.innerHTML = `<div class="sec-h"><h1>${esc(c.title)} <small class="muted">${esc(target(c))}</small></h1><span class="row-inline"><button class="icon-btn" id="rf" aria-label="새로고침">↻</button><button class="btn sm" id="csv">CSV</button><button class="btn sm" id="bk">목록</button></span></div>
    <p class="muted"><span class="tag ${STATE[st][1]}">${STATE[st][0]}</span> ${when(c.start_at)} ~ ${when(c.end_at)} · ${n}문제</p>
    <section class="tiles"><div class="tile"><b>${sub}</b><span>제출</span></div><div class="tile"><b>${r.doing.length}</b><span>푸는 중</span></div><div class="tile"><b>${absent.length}</b><span>미응시</span></div><div class="tile"><b>${sub ? `${pct(avg, n)}%` : '-'}</b><span>평균 정답률</span></div></section>
    <section class="panel"><div class="sec-h"><h2>순위</h2>${classes.length > 1 ? `<select id="cf" aria-label="반" style="width:auto"><option value="">전체 반</option>${classes.map(k => `<option value="${k}">${k}반</option>`).join('')}</select>` : ''}</div>
    <p class="muted small">정답률이 높은 순서, 같으면 걸린 시간이 짧은 순서예요(0.1초 단위). 둘 다 같으면 공동 순위예요.</p>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>순위</th><th>학번</th><th>이름</th><th>닉네임</th><th>맞은 수</th><th>정답률</th><th>걸린 시간</th><th>제출한 시각</th><th></th></tr></thead><tbody id="tb"></tbody></table></div></section>
    ${r.doing.length ? `<section class="panel"><h2>푸는 중</h2><p>${r.doing.map(x => `${sid(x)} ${esc(x.name)} <small class="muted">${esc(x.nickname || '')} ${x.done}/${n}</small>`).join(' · ')}</p></section>` : ''}
    ${absent.length ? `<section class="panel"><h2>미응시 <small class="muted">${absent.length}명</small></h2><p>${absent.map(u => `${sid(u)} ${esc(u.name)}`).join(' · ')}</p><p class="muted small">단어숲에 한 번이라도 로그인한 학생만 나와요.</p></section>` : ''}
    <section class="panel"><h2>문제별 정답률</h2><div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>유형</th><th>문제</th><th>정답</th><th>정답률</th></tr></thead><tbody>${items.map(({ q, p }) => `<tr><td>${esc(CH_TYPES[q.t]?.name || q.t)}</td><td class="small">${promptText(q)}</td><td><b>${esc(q.a)}</b></td><td class="${p == null ? '' : p >= 80 ? 'good' : p >= 60 ? 'warn' : 'crit'}">${p == null ? '-' : p + '%'}</td></tr>`).join('')}</tbody></table></div></section>`;
  const $ = s => main.querySelector(s);
  const draw = () => {
    $('#tb').innerHTML = r.rows.filter(x => !cls || String(x.class_no) === cls).map(x => `<tr><td><b>${['🥇', '🥈', '🥉'][x.rk - 1] || ''} ${x.rk}</b></td><td>${sid(x)}</td><td>${esc(x.name)}</td><td>${esc(x.nickname || '')}</td><td>${x.score} / ${x.total}</td><td><b>${pct(x.score, x.total)}%</b></td><td>${secText(x.elapsed_ms)}</td><td>${whenSec(x.submitted_at)}${x.auto ? ' <small class="muted">자동</small>' : ''}</td><td><button class="btn sm ghost" data-v="${x.entry_id}">답안</button></td></tr>`).join('') || '<tr><td colspan="8" class="muted">아직 제출한 학생이 없어요.</td></tr>';
  };
  draw();
  $('#cf')?.addEventListener('change', e => { cls = e.target.value; draw(); });
  $('#bk').onclick = () => go('t_challenge');
  $('#rf').onclick = () => go('t_challenge', { result: id });
  $('#tb').onclick = e => {
    const b = e.target.closest('[data-v]'); if (!b) return;
    const x = r.rows.find(y => y.entry_id === b.dataset.v);
    const m = modal(`<h2>${sid(x)} ${esc(x.name)} <small class="muted">${esc(x.nickname || '')}</small></h2><p class="muted">${x.rk}위 · ${x.score} / ${x.total} · ${secText(x.elapsed_ms)}</p>
      <ol class="ch-review">${c.questions.map(q => { const v = x.answers[q.id], ok = right(q, v); return `<li class="${ok ? 'good' : 'bad'}"><p>${ok ? '⭕' : '❌'} ${promptText(q)}</p><p class="small">답: ${esc(v || '안 씀')}${ok ? '' : ` · 정답: <b>${esc(q.a)}</b>`}</p></li>`; }).join('')}</ol>
      ${st === 'open' ? '<button class="btn danger ghost" id="re">기록을 지우고 다시 응시하게 하기</button>' : ''}`, { wide: true });
    m.el.querySelector('#re')?.addEventListener('click', async ev => {
      if (!sure(ev.target, '정말 지울까요?')) return;
      try { await S.store.chResetEntry(x.entry_id); m.close(); toast('기록을 지웠어요. 종료 전까지 다시 응시할 수 있어요.', 'good'); go('t_challenge', { result: id }); } catch (err) { fail(err); }
    });
  };
  $('#csv').onclick = () => downloadCSV(`${c.title}_결과.csv`, [
    ['순위', '학번', '학년', '반', '번호', '이름', '닉네임', '맞은 수', '문항 수', '정답률(%)', '걸린 시간(초)', '시작한 시각', '제출한 시각', '자동 제출'],
    ...r.rows.map(x => [x.rk, sid(x), x.grade, x.class_no, x.number, x.name, x.nickname || '', x.score, x.total, pct(x.score, x.total), (Math.floor(x.elapsed_ms / 100) / 10).toFixed(1), new Date(x.started_at).toLocaleString('ko-KR'), new Date(x.submitted_at).toLocaleString('ko-KR'), x.auto ? '예' : '']),
    ...absent.map(u => ['미응시', sid(u), u.grade, u.classNo, u.number, u.name, u.nickname || '', '', n, '', '', '', '', '']),
  ]);
}
