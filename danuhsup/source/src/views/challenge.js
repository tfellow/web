// 영어 어휘 챌린지 — 학생 화면: 목록, 응시, 종료 후 결과
import { S } from '../lib/state.js';
import { fullscreen, go } from '../main.js';
import { CH_TYPES } from '../lib/challenge.js';
import { secText, clock, when, whenSec, STATE } from '../lib/chtime.js';
import { mascot } from '../lib/mascot.js';
import { esc, el, ls, modal, toast, sfx, confetti } from '../lib/util.js';

const ready = () => !!S.store.chList;
const MSG = { NOT_YET: '아직 시작 시각이 되지 않았어요.', ENDED: '이미 끝난 챌린지예요.', NOT_TARGET: '응시 대상이 아니에요. 내 기록에서 학년·반이 맞는지 확인해 주세요.', DONE: '이미 제출했어요.', NOT_FOUND: '챌린지를 찾을 수 없어요.', CLOSED: '이미 마감됐어요.' };
const why = e => { const k = Object.keys(MSG).find(k => (e?.message || '').includes(k)); return k ? MSG[k] : '서버에 연결하지 못했어요. 인터넷을 확인하고 다시 시도해 주세요.'; };
const isRule = e => Object.keys(MSG).some(k => (e?.message || '').includes(k));
const total = c => Object.values(c.config?.counts || {}).reduce((a, b) => a + b, 0) || c.n;

// 홈 화면: 지금 응시할 수 있는 챌린지가 있으면 알림 카드
export async function homeBanner(box) {
  if (!ready()) return;
  let r; try { r = await S.store.chList(); } catch { return; }
  const c = r.list.find(x => x.state === 'open' && !x.me?.submitted);
  if (!c || !box.isConnected) return;
  box.innerHTML = `<button class="cta ch-cta"><span class="cta-ic">🏆</span><span><b>${esc(c.title)}</b><small>${c.me ? '풀던 문제가 있어요. 시간이 계속 흐르고 있어요!' : `${total(c)}문제 · ${when(c.end_at)}까지`}</small></span><span class="arr">›</span></button>`;
  box.querySelector('button').onclick = () => go('challenge');
}

export async function challenge(main, _, go) {
  main.innerHTML = `<div class="sec-h"><h1>🏆 영어 어휘 챌린지</h1><button class="icon-btn" id="rf" aria-label="새로고침">↻</button></div><div id="chl"><div class="empty">불러오는 중…</div></div>`;
  main.querySelector('#rf').onclick = () => go('challenge');
  const box = main.querySelector('#chl');
  let r;
  try { if (!ready()) throw new Error('offline'); r = await S.store.chList(); }
  catch (e) { console.warn('challenge', e); box.innerHTML = `<div class="empty">${mascot('sad', 90)}${why(e)}</div>`; return; }
  const skew = Date.parse(r.now) - Date.now();
  const card = c => {
    const [label, cls] = STATE[c.state], me = c.me, types = Object.entries(c.config?.counts || {}).filter(([, n]) => n);
    const act = c.state === 'open' ? (me?.submitted ? `<p class="muted">제출했어요. 순위와 정답은 ${when(c.end_at)} 이후에 볼 수 있어요.</p>` : `<button class="btn primary big" data-start="${c.id}">${me ? '이어서 풀기' : '도전하기'}</button>`)
      : c.state === 'ended' ? `<button class="btn" data-result="${c.id}">순위·정답 보기</button>` : `<p class="muted">${when(c.start_at)}에 시작해요.</p>`;
    return `<section class="panel ch-card ${c.state}"><div class="row-inline wrap"><span class="tag ${cls}">${label}</span>${me?.submitted ? '<span class="tag good">제출 완료</span>' : ''}</div>
      <h2>${esc(c.title)}</h2>
      <p class="muted">${when(c.start_at)} ~ ${when(c.end_at)} · ${total(c)}문제</p>
      ${c.config?.books?.length ? `<p class="small">📚 ${c.config.books.map(esc).join(', ')}</p>` : ''}
      <p class="small muted">${types.map(([t, n]) => `${esc(CH_TYPES[t]?.name || t)} ${n}`).join(' · ')}</p>
      ${me?.submitted ? `<div class="ch-mine"><b>${me.score} / ${me.total}</b><span>${secText(me.elapsed_ms)}</span><small class="muted">제출 ${whenSec(me.submitted_at)}${me.auto ? ' (자동 제출)' : ''}</small></div>` : ''}${act}</section>`;
  };
  const now = r.list.filter(c => c.state !== 'ended'), old = r.list.filter(c => c.state === 'ended');
  box.className = 'ch-list';
  box.innerHTML = `${now.length ? now.map(card).join('') : `<div class="empty">${mascot('happy', 90)}지금 열린 챌린지가 없어요.<br><small>선생님이 챌린지를 열면 여기에 나와요.</small></div>`}
    ${old.length ? `<h3 class="h3">지난 챌린지</h3>${old.map(card).join('')}` : ''}`;
  box.querySelectorAll('[data-result]').forEach(b => b.onclick = () => showResult(main, b.dataset.result));
  box.querySelectorAll('[data-start]').forEach(b => b.onclick = () => {
    const c = r.list.find(x => x.id === b.dataset.start);
    if (c.me) return begin(c, skew);
    const m = modal(`<h2>${esc(c.title)}</h2><ul class="ch-rules">
      <li><b>한 번만</b> 응시할 수 있어요.</li><li>시작을 누르면 시간이 흘러요. 나갔다 들어와도 <b>멈추지 않아요.</b></li>
      <li>순위는 <b>맞은 수</b>로 정하고, 같으면 <b>걸린 시간이 짧은</b> 사람이 앞서요.</li>
      <li>${when(c.end_at)}이 되면 그때까지 쓴 답으로 자동 제출돼요.</li></ul>
      <button class="btn primary big" id="chgo">시작!</button>`);
    m.el.querySelector('#chgo').onclick = e => { e.target.disabled = true; begin(c).then(m.close, m.close); };
  });
}

async function begin(c) {
  let p;
  const sent = Date.now();
  try { p = await S.store.chStart(c.id); } catch (e) { toast(why(e), 'bad'); if (isRule(e)) go('challenge'); return; }
  // 서버 시계와 이 기기 시계의 차이 (화면 표시용. 순위에 쓰는 시간은 서버가 따로 재요)
  const skew = Date.parse(p.now) - (sent + Date.now()) / 2;
  fullscreen(stage => run(stage, p, skew));
}

const ROWS = ['qwertyuiop', 'asdfghjkl', "'zxcvbnm-"];
function run(stage, p, skew) {
  const qs = p.questions, key = `ds.ch.${S.user.uid}.${p.id}.${p.started_at}`;
  const answers = { ...p.answers, ...ls.get(key, {}) };
  const t0 = Date.parse(p.started_at) - skew, tEnd = Date.parse(p.end_at) - skew;
  let i = Math.max(0, qs.findIndex(q => !answers[q.id])), saveT, dirty = false, over = false, shift = false;

  stage.innerHTML = `<div class="sess ch-run">
    <div class="sess-top"><button class="icon-btn" id="quit" aria-label="나가기">✕</button><div class="bar"><i id="prog"></i></div><span class="count" id="cnt"></span><span class="timer" id="timer">0:00.0</span></div>
    <div class="sess-title">${esc(p.title)} <span id="left"></span></div>
    <div class="q" id="q"></div>
    <div class="ch-nav"><button class="btn" id="prev">‹ 이전</button><button class="btn" id="map">문제 목록</button><button class="btn primary" id="next">다음 ›</button></div>
  </div>`;
  const $ = s => stage.querySelector(s), done = () => qs.filter(q => (answers[q.id] || '').trim()).length;

  async function save() {
    clearTimeout(saveT); if (!dirty || over) return; dirty = false;
    try { await S.store.chSave(p.id, answers); } catch (e) { if (!isRule(e)) { dirty = true; saveT = setTimeout(save, 3000); } }
  }
  function put(id, v) { answers[id] = v; ls.set(key, answers); dirty = true; clearTimeout(saveT); saveT = setTimeout(save, 700); head(); }
  function head() { $('#prog').style.width = `${done() / qs.length * 100}%`; $('#cnt').textContent = `${i + 1} / ${qs.length}`; }

  function show(n) {
    i = Math.max(0, Math.min(qs.length - 1, n)); shift = false;
    const q = qs[i], d = q.p, T = CH_TYPES[q.t] || {}, v = answers[q.id] || '';
    const pos = d.pos ? `<span class="pos">${esc(d.pos)}</span> ` : '';
    const body = d.before != null ? `<div class="cloze">${esc(d.before)}<span class="blank">______</span>${esc(d.after)}</div><p class="muted">${esc(d.ko)}</p>`
      : q.t === 'm_wk' ? `<div class="big-word">${esc(d.text)}</div>` : /_d/.test(q.t) ? `<div class="def">${pos}${esc(d.text)}</div>` : `<div class="big-ko">${pos}${esc(d.text)}</div>`;
    const write = !q.opts;
    $('#q').innerHTML = `<div class="qcard qt-${q.t}"><p class="ask">${i + 1}. ${esc(T.ask || '')}</p>${body}${d.hint ? `<p class="hintline ch-hint">${esc([...d.hint].map(c => c === ' ' ? '\u00a0\u00a0' : c).join(' '))}</p>` : ''}</div>
      ${write ? `<form class="spell" id="sp" autocomplete="off"><input id="spi" inputmode="none" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" maxlength="60" placeholder="영어로 쓰세요" aria-label="답" value="${esc(v)}"></form>
        <div class="ch-kb" aria-label="화면 자판">${ROWS.map((r, k) => `<div>${k === 2 ? '<button type="button" data-k="shift" class="wide" aria-label="대문자">⇧</button>' : ''}${[...r].map(c => `<button type="button" data-k="${esc(c)}">${esc(c)}</button>`).join('')}${k === 2 ? '<button type="button" data-k="del" class="wide" aria-label="지우기">⌫</button>' : ''}</div>`).join('')}<div><button type="button" data-k=" " class="space">띄어쓰기</button></div></div>`
      : `<div class="opts ${q.opts.some(o => o.length > 18) ? 'long' : ''}">${q.opts.map((o, k) => `<button class="opt ${o === v ? 'picked' : ''}" data-i="${k}"><kbd>${k + 1}</kbd><span>${esc(o)}</span></button>`).join('')}</div>`}`;
    $('#prev').disabled = i === 0; $('#next').textContent = i === qs.length - 1 ? '제출하기' : '다음 ›';
    head();
    if (write) {
      const inp = $('#spi'); inp.focus({ preventScroll: true }); inp.setSelectionRange(v.length, v.length);
      inp.oninput = () => put(q.id, inp.value);
      $('#sp').onsubmit = e => { e.preventDefault(); next(); };
      // 휴대폰 자판의 추천 단어가 철자를 알려 주지 않도록 앱 자판을 써요. 컴퓨터 자판도 그대로 쓸 수 있어요.
      $('.ch-kb').onpointerdown = e => {
        const b = e.target.closest('[data-k]'); if (!b) return; e.preventDefault();
        const k = b.dataset.k; if (k === 'shift') { shift = !shift; $('.ch-kb').classList.toggle('up', shift); return; }
        const a = inp.selectionStart ?? inp.value.length, z = inp.selectionEnd ?? a;
        if (k === 'del') inp.setRangeText('', a === z ? Math.max(0, a - 1) : a, z, 'end'); else if (inp.value.length < 60) inp.setRangeText(shift ? k.toUpperCase() : k, a, z, 'end');
        if (shift) { shift = false; $('.ch-kb').classList.remove('up'); }
        put(q.id, inp.value);
      };
    } else stage.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      put(q.id, q.opts[+b.dataset.i]); sfx('tap');
      stage.querySelectorAll('.opt').forEach(x => x.classList.toggle('picked', x === b));
      const at = i; if (i < qs.length - 1) setTimeout(() => { if (i === at && !over && !stage.querySelector('.confirm')) show(i + 1); }, 180);
    });
  }
  function next() { i === qs.length - 1 ? ask() : show(i + 1); }
  function ask() {
    const left = qs.length - done();
    const m = el(`<div class="confirm"><p>${left ? `아직 안 푼 문제가 <b>${left}개</b> 있어요.<br>` : ''}제출하면 고칠 수 없어요. 제출할까요?</p><div class="row2"><button class="btn" data-k>더 풀기</button><button class="btn primary" data-q>제출</button></div></div>`);
    stage.appendChild(m);
    m.querySelector('[data-k]').onclick = () => { m.remove(); if (left) show(qs.findIndex(q => !(answers[q.id] || '').trim())); };
    m.querySelector('[data-q]').onclick = () => { m.remove(); submit(); };
  }
  async function submit() {
    if (over) return; over = true; clearTimeout(saveT); clearInterval(tick); document.removeEventListener('keydown', onKey);
    stage.innerHTML = `<div class="sess"><div class="result">${mascot('happy', 110, 'bob')}<h2>제출하는 중…</h2><p class="muted" id="sm"></p></div></div>`;
    for (let n = 1; ; n++) {
      try { const r = await S.store.chSubmit(p.id, answers); ls.del(key); return finished(r); }
      catch (e) {
        if (!stage.isConnected) return;
        if (isRule(e)) { toast(why(e), 'bad'); return go('challenge'); }
        stage.querySelector('#sm').textContent = `인터넷이 불안정해요. 화면을 닫지 마세요. 다시 보내는 중… (${n})`;
        await new Promise(r => setTimeout(r, 1500));
      }
    }
  }
  function finished(r) {
    stage.innerHTML = `<div class="sess"><div class="result">${mascot('happy', 120)}<h2>${r.auto ? '시간이 끝나 자동으로 제출됐어요' : '제출 완료!'}</h2>
      <div class="res-stats ch-res"><div><b>${r.score} / ${r.total}</b><span>맞은 문제</span></div><div><b>${secText(r.elapsed_ms)}</b><span>걸린 시간</span></div><div><b>${whenSec(r.submitted_at)}</b><span>제출한 시각</span></div></div>
      <p class="muted">순위와 정답은 ${when(r.end_at)} 이후에 볼 수 있어요.</p><button class="btn primary big" id="ok">확인</button></div></div>`;
    stage.querySelector('#ok').onclick = () => go('challenge');
    if (r.total && r.score === r.total) confetti();
  }
  function exit() { save(); go('challenge'); }
  $('#prev').onclick = () => show(i - 1); $('#next').onclick = next;
  $('#quit').onclick = () => {
    const m = el('<div class="confirm"><p>나가도 시간은 계속 흘러요. 쓴 답은 저장돼 있어서 종료 전에 이어서 풀 수 있어요.</p><div class="row2"><button class="btn primary" data-k>계속 풀기</button><button class="btn" data-q>나가기</button></div></div>');
    stage.appendChild(m); m.querySelector('[data-k]').onclick = () => m.remove(); m.querySelector('[data-q]').onclick = exit;
  };
  $('#map').onclick = () => {
    const m = modal(`<h2>문제 목록</h2><p class="muted">푼 문제 ${done()} / ${qs.length}</p><div class="ch-map">${qs.map((q, n) => `<button class="${(answers[q.id] || '').trim() ? 'on' : ''} ${n === i ? 'cur' : ''}" data-n="${n}">${n + 1}</button>`).join('')}</div><button class="btn primary big" id="sb">제출하기</button>`);
    m.el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { m.close(); show(+b.dataset.n); });
    m.el.querySelector('#sb').onclick = () => { m.close(); ask(); };
  };
  const onKey = e => {
    if (stage.querySelector('.confirm') || document.querySelector('.modal-back') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (qs[i].opts && /^[1-4]$/.test(e.key)) stage.querySelector(`.opt[data-i="${+e.key - 1}"]`)?.click();
    else if (qs[i].opts && e.key === 'ArrowLeft') show(i - 1);
    else if (qs[i].opts && e.key === 'ArrowRight' && i < qs.length - 1) show(i + 1);
  };
  document.addEventListener('keydown', onKey);
  const onHide = () => { if (document.visibilityState === 'hidden') save(); };
  document.addEventListener('visibilitychange', onHide);
  const tick = setInterval(() => {
    const now = Date.now(), t = $('#timer'); if (t) t.textContent = clock(now - t0);
    const rest = tEnd - now, l = $('#left');
    if (l) { l.textContent = rest < 600000 ? `· 종료까지 ${clock(rest).slice(0, -2)}` : ''; l.className = rest < 60000 ? 'crit' : ''; }
    if (rest <= 0) { document.querySelectorAll('.modal-back').forEach(x => x.remove()); submit(); }
  }, 100);
  show(i);
  return () => { over = true; clearInterval(tick); clearTimeout(saveT); document.removeEventListener('keydown', onKey); document.removeEventListener('visibilitychange', onHide); };
}

// ---------- 종료 후 결과 ----------
const promptText = q => q.p.before != null ? `${esc(q.p.before)}<u>&nbsp;&nbsp;&nbsp;&nbsp;</u>${esc(q.p.after)}` : esc(q.p.text);
export async function showResult(main, id) {
  main.innerHTML = '<div class="empty">순위를 불러오는 중…</div>';
  let r; try { r = await S.store.chResult(id); } catch (e) { toast(why(e), 'bad'); return go('challenge'); }
  const top3 = [0, 1, 2].map(k => r.top[k]), medal = x => ['🥇', '🥈', '🥉'][x.rank - 1] || x.rank;
  main.innerHTML = `<div class="sec-h"><h1>${esc(r.title)}</h1><button class="btn sm" id="bk">목록</button></div>
    ${r.me ? `<section class="panel me-rank"><b>${r.me.rank}위</b><span>/ ${r.count}명</span><span class="muted">${r.me.score} / ${r.me.total}문제 · ${secText(r.me.elapsed_ms)} · 제출 ${whenSec(r.me.submitted_at)}</span></section>` : '<section class="panel"><p class="muted">이 챌린지에는 응시하지 않았어요.</p></section>'}
    ${r.top.length ? `<section class="panel"><h2>순위</h2><div class="podium">${[1, 0, 2].map(k => top3[k] ? `<div class="pd p${k + 1} ${top3[k].me ? 'me' : ''}"><span class="medal">${medal(top3[k])}</span><mv-face nick="${esc(top3[k].name)}" size="52"></mv-face><b>${esc(top3[k].name)}</b><small>${top3[k].score}/${top3[k].total} · ${secText(top3[k].elapsed_ms)}</small><div class="pillar"></div></div>` : '<div></div>').join('')}</div>
    ${r.top.length > 3 ? `<ol class="rlist">${r.top.slice(3).map(x => `<li class="${x.me ? 'me' : ''}"><span class="rn">${x.rank}</span><mv-face nick="${esc(x.name)}" size="32"></mv-face><b>${esc(x.name)}</b><span class="rv">${x.score}/${x.total} · ${secText(x.elapsed_ms)}</span></li>`).join('')}</ol>` : ''}
    <p class="muted small center">맞은 수가 많은 순서, 같으면 걸린 시간이 짧은 순서예요. 10등까지 보여 줘요.</p></section>` : ''}
    ${r.review.length ? `<section class="panel"><h2>정답 확인</h2><ol class="ch-review">${r.review.map(q => `<li class="${q.ok ? 'good' : 'bad'}"><p>${q.ok ? '⭕' : '❌'} ${promptText(q)}</p><p class="small">${q.ok ? '' : `내 답: <s>${esc(q.mine || '안 씀')}</s> · `}정답: <b>${esc(q.a)}</b> <span class="muted">(${esc(q.w.word)} = ${esc(q.w.ko)})</span></p></li>`).join('')}</ol></section>` : ''}`;
  window.scrollTo(0, 0);
  main.querySelector('#bk').onclick = () => go('challenge');
  if (r.me?.rank <= 3) confetti();
}
