/* MY Grammar 2.0 — 소단원 화면 (Claude). 데이터: window.MG2_UNITS */
{
const FLOORS = {1: "1층 중1", 2: "2층 중2", 3: "3층 중3", 4: "4층 고등"};
const LV = {basic: "기본 확인", apply: "응용 · 내신", challenge: "도전 · 서술형/수능"};
const KIND = {mnemonic: "기억 고리", chant: "입으로 외우기", contrast: "짝 비교", story: "이야기로", picture: "그림으로"};
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/&lt;(\/?)u&gt;/g, "<$1u>").replace(/\n/g, "<br>");
const mk = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<mark>$1</mark>").replace(/&lt;(\/?)u&gt;/g, "<$1u>");
const plain = s => String(s ?? "").replace(/\*\*/g, "").replace(/<\/?u>/g, "");
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* 보기 순서: ①~⑤, 0개~5개, ⓐⓑ 조합, (A)(B)(C) 조합은 시험지처럼 정해진 순서로, 나머지는 섞어요(정답은 늘 o[0]이라 그대로 두면 안 돼요) */
const ordered = o => {
  const p = o.map((t, i) => [String(t).trim(), i]), all = re => p.every(([t]) => re.test(t));
  if (all(/^[①-⑳]$/) || all(/^[ⓐ-ⓩ][ⓐ-ⓩ,\s·]*$/)) return p.sort((x, y) => x[0] < y[0] ? -1 : 1);
  if (all(/^\d+\s*개$/)) return p.sort((x, y) => parseInt(x[0]) - parseInt(y[0]));
  if (all(/ [-–] /) || all(/^\(A\)/)) return p.sort((x, y) => x[0].localeCompare(y[0], "en"));
  return shuffle(p);
};
/* 기록: 웹에서는 auth.js가 로그인한 학생의 기록(MG2_STORE)을 주고, 미리보기에서는 이 기기에만 저장해요 */
const store = window.MG2_STORE || {
  get(k, d) { try { return JSON.parse(localStorage.getItem("mg2." + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("mg2." + k, JSON.stringify(v)); } catch {} },
  log() {}
};
const LIVE = !!window.MG2_LIVE;
/* 웹에서는 문법 레벨 테스트가 따로 된 앱(MY Grammar Test)으로 옮겨 갔어요 (2026-12-14). 미리보기는 #test 그대로 */
const TEST_URL = LIVE ? "../grammartest/" : "#test";
/* 채점용 정규화: 대소문자·끝 문장부호·쉼표·공백·축약형 */
const CONTR = [[/\bcan't\b/g, "cannot"], [/\bcan not\b/g, "cannot"], [/\bwon't\b/g, "will not"], [/\bshan't\b/g, "shall not"], [/n't\b/g, " not"], [/'m\b/g, " am"], [/'re\b/g, " are"], [/'ve\b/g, " have"], [/'ll\b/g, " will"]];
function norm(s) {
  s = plain(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/[“”]/g, '"');
  for (const [r, v] of CONTR) s = s.replace(r, v);
  return s.replace(/[.,!?;:"]/g, " ").replace(/\s+/g, " ").trim();
}
/* 's / 'd 는 뜻이 둘이라 두 가지로 풀어서 비교 (it's = it is / it has) */
const forms = s => { const b = plain(s).toLowerCase().replace(/[’‘`]/g, "'"); return [b, b.replace(/'s\b/g, " is"), b.replace(/'s\b/g, " has"), b.replace(/'d\b/g, " would"), b.replace(/'d\b/g, " had")].map(norm); };
const same = (a, list) => { const A = forms(a); return [].concat(list).some(x => forms(x).some(k => A.includes(k))); };
function say(t) {
  try { const u = new SpeechSynthesisUtterance(plain(t)); u.lang = "en-US"; u.rate = .9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {}
}

/* 1분 정리: [[핵심]] (없으면 **굵게**) 부분만 빈칸으로 가려요 */
function sumLine(s) {
  const re = /\[\[(.+?)\]\]/.test(s) ? /\[\[(.+?)\]\]/g : /\*\*(.+?)\*\*/g;
  let out = "", i = 0, m;
  while ((m = re.exec(s))) { out += md(s.slice(i, m.index)) + `<button class="gap" aria-label="가린 말 보기"><span>${md(m[1])}</span></button>`; i = re.lastIndex; }
  return out + md(s.slice(i));
}
/* ---------- 도식 ---------- */
const BLK = ["#dbe8ff", "#ffe1e1", "#dff5e1", "#efe2ff", "#fff0cc", "#e0f6fb"];
function diagram(d) {
  if (!d) return "";
  const cap = d.title ? `<div class="dcap">${md(d.title)}</div>` : "";
  if (d.type === "table") return `<div class="diag">${cap}<div class="dt"><table><thead><tr>${d.head.map(h => `<th>${md(h)}</th>`).join("")}</tr></thead><tbody>${d.rows.map(r => `<tr>${r.map(c => `<td class="f">${md(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div>`;
  if (d.type === "flow") return `<div class="diag">${cap}<div class="flow">${d.steps.map((s, i) => `<div class="st en">${mk(s)}</div>${i < d.steps.length - 1 ? `<div class="ar">${md((d.notes || [])[i] || "")}</div>` : ""}`).join("")}</div></div>`;
  if (d.type === "blocks") return `<div class="diag">${cap}<div class="blk">${d.parts.map((p, i) => `<div style="background:${BLK[i % BLK.length]};color:#1d1640"><span class="en">${esc(p[0])}</span><small>${esc(p[1])}</small></div>`).join("")}</div></div>`;
  if (d.type === "timeline") {
    const id = "tl" + Math.random().toString(36).slice(2, 8);
    TL.push([id, d]);
    return `<div class="diag">${cap}<div class="tl" id="${id}"><svg role="img" aria-label="시간선"></svg></div>${d.ex ? `<div class="en" style="margin-top:6px">${mk(d.ex)}</div>` : ""}</div>`;
  }
  return "";
}
let TL = [];
const POS = {past2: .1, past: .32, now: .68, future: .9};
function drawTL() {
  for (const [id, d] of TL) {
    const box = document.getElementById(id); if (!box) continue;
    const s = box.querySelector("svg");
    const draw = () => {
      const W = box.clientWidth, H = box.clientHeight, y = H * .58, x = k => 14 + (W - 28) * (POS[k] ?? .5);
      let h = `<line x1="8" y1="${y}" x2="${W - 8}" y2="${y}" stroke="currentColor" stroke-width="2" opacity=".5"/><polygon points="${W - 8},${y} ${W - 18},${y - 6} ${W - 18},${y + 6}" fill="currentColor" opacity=".5"/>`;
      h += `<text x="${x("past")}" y="${H - 6}" text-anchor="middle" opacity=".7">과거</text><text x="${x("now")}" y="${H - 6}" text-anchor="middle" font-weight="700">지금</text><text x="${x("future")}" y="${H - 6}" text-anchor="middle" opacity=".7">미래</text><line x1="${x("now")}" y1="${y - 10}" x2="${x("now")}" y2="${y + 10}" style="stroke:var(--navy,#5644cb)" stroke-width="3"/>`;
      (d.spans || []).forEach((p, i) => {
        const a = x(p.from), b = x(p.to), yy = y - 18 - i * 22;
        h += `<rect x="${Math.min(a, b)}" y="${yy - 5}" width="${Math.abs(b - a)}" height="10" rx="5" style="fill:var(--navy,#5644cb)" opacity=".85"/><text x="${(a + b) / 2}" y="${yy - 10}" text-anchor="middle" font-weight="700">${esc(p.label)}</text>`;
      });
      (d.marks || []).forEach((m, i) => {
        const xx = x(m.at);
        h += `<circle cx="${xx}" cy="${y}" r="7" style="fill:var(--gold-2,#c2ec91);stroke:#1d1640" stroke-width="2"/><text x="${Math.max(50, Math.min(W - 50, xx))}" y="${y + 28 + (i % 2) * 18 * (d.marks.length > 2)}" text-anchor="middle">${esc(m.label)}</text>`;
      });
      s.style.color = getComputedStyle(box).color; s.innerHTML = h;
    };
    draw(); new ResizeObserver(draw).observe(box);
  }
  TL = [];
}

/* ---------- 상호작용 ---------- */
function interact(it, host) {
  const el = document.createElement("div"); el.className = "stage"; host.appendChild(el);
  if (it.type === "transform") {
    let si = 0, st = 0;
    const show = () => {
      const set = it.sets[si];
      if (st >= set.steps.length) {
        el.innerHTML = `<h3>${md(it.title)} <span class="note">(${si + 1}/${it.sets.length})</span></h3><div class="en now">${mk(set.from)}</div><div class="ar note">↓ 완성!</div><div class="en now" style="border:2px solid var(--ok)">${mk(set.to)}</div><div class="row">${si < it.sets.length - 1 ? `<button class="btn" data-a="next">다음 문장</button>` : `<button class="btn ghost" data-a="again">처음부터</button>`}</div>`;
      } else {
        const p = set.steps[st], o = shuffle(p.o.map((t, i) => [t, i]));
        el.innerHTML = `<h3>${md(it.title)} <span class="note">(${si + 1}/${it.sets.length} · 단계 ${st + 1}/${set.steps.length})</span></h3><div class="en now">${mk(st === 0 ? set.from : set.steps[st - 1].now)}</div><div class="qq">${md(p.q)}</div><div class="opts">${o.map(([t, i]) => `<button class="opt" data-i="${i}">${md(t)}</button>`).join("")}</div><div class="fbx"></div>`;
      }
    };
    el.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.a === "next") { si++; st = 0; return show(); }
      if (b.dataset.a === "again") { si = 0; st = 0; return show(); }
      if (b.dataset.a === "go") { st++; return show(); }
      const p = it.sets[si].steps[st];
      if (b.dataset.i === "0") { b.classList.add("ok"); el.querySelectorAll(".opt").forEach(x => x.disabled = true); $(".fbx", el).innerHTML = `<div class="fb ok">✓ ${md(p.ex)}<div class="en now" style="margin-bottom:0">${mk(p.now)}</div></div><div class="row"><button class="btn" data-a="go">다음 단계</button></div>`; }
      else { b.classList.add("no"); $(".fbx", el).innerHTML = `<div class="fb no">다시 생각해 봐요. ${md(p.ex)}</div>`; }
    });
    show();
  } else if (it.type === "switch" || it.type === "timeline") {
    let k = 0, right = 0;
    const keys = it.type === "switch" ? [["a", it.a], ["b", it.b]] : Object.entries(it.shapes);
    const show = () => {
      if (k >= it.items.length) { el.innerHTML = `<h3>${md(it.title)}</h3><p class="qq">${it.items.length}개 중 <b>${right}개</b> 맞혔어요.</p><button class="btn ghost" data-a="again">다시 하기</button>`; return; }
      const q = it.items[k];
      el.innerHTML = `<h3>${md(it.title)} <span class="note">(${k + 1}/${it.items.length})</span></h3>${q.ctx ? `<p>${md(q.ctx)}</p>` : ""}<div class="en now">${mk(q.s)}</div>${q.ko ? `<p class="note">${esc(q.ko)}</p>` : ""}<div class="opts">${keys.map(([c, t]) => `<button class="opt" data-c="${esc(c)}">${it.type === "timeline" ? `<b>${esc(c)}</b> ` : ""}<span class="${it.type === "switch" ? "en" : ""}">${md(t)}</span></button>`).join("")}</div><div class="fbx"></div>`;
    };
    el.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.a === "again") { k = 0; right = 0; return show(); }
      if (b.dataset.a === "go") { k++; return show(); }
      const q = it.items[k], ok = b.dataset.c === q.ans; if (ok) right++;
      el.querySelectorAll(".opt").forEach(x => { x.disabled = true; if (x.dataset.c === q.ans) x.classList.add("ok"); });
      if (!ok) b.classList.add("no");
      $(".fbx", el).innerHTML = `<div class="fb ${ok ? "ok" : "no"}">${ok ? "✓ 맞아요!" : "✗ 아쉬워요."} ${md(q.ex)}</div><div class="row"><button class="btn" data-a="go">다음</button></div>`;
    });
    show();
  }
}

/* ---------- 문제 ---------- */
function quiz(u, host) {
  let lv = "basic", qs = [], k = 0, res = [];
  const start = l => { lv = l; qs = u.questions[l] || []; k = 0; res = []; show(); };
  const head = () => `<div class="lv">${Object.keys(LV).map(l => { const b = store.get(`best.${u.id}.${l}`, null); return `<button data-lv="${l}" class="${l === lv ? "on" : ""}">${LV[l]} <span class="note">${(u.questions[l] || []).length}문항${b != null ? ` · 최고 ${b}점` : ""}</span></button>`; }).join("")}</div><div class="dots">${qs.map((_, i) => `<i class="${res[i] == null ? (i === k ? "cur" : "") : res[i] ? "ok" : "no"}"></i>`).join("")}</div>`;
  function show() {
    if (k >= qs.length) return finish();
    const q = qs[k]; let body = "";
    const kk = {mc: "알맞은 것을 고르세요.", ox: "어법상 맞으면 O, 틀리면 X", blank: "빈칸에 알맞은 말을 쓰세요.", order: "낱말을 눌러 문장을 완성하세요.", error: q.q || "틀린 부분을 눌러 고르고, 바르게 고쳐 쓰세요.", rewrite: q.q || "같은 뜻이 되도록 바꿔 쓰세요.", write: "조건에 맞게 영작하세요."}[q.t];
    if (q.t === "mc") body = `<div class="qq">${md(q.q)}</div><div class="opts" style="flex-direction:column">${ordered(q.o).map(([t, i]) => `<button class="opt en" data-i="${i}">${md(t)}</button>`).join("")}</div>`;
    if (q.t === "ox") body = `<div class="qq en">${md(q.q)}</div><div class="opts"><button class="opt" data-ox="1" style="min-width:90px;font-size:20px">O</button><button class="opt" data-ox="0" style="min-width:90px;font-size:20px">X</button></div>`;
    if (q.t === "blank") body = `<div class="qq en">${md(q.q).replace("___", "<b>______</b>")}</div>${q.ko ? `<p class="note">${esc(q.ko)}</p>` : ""}<input class="inp en" id="qin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="빈칸에 들어갈 말"><div class="row"><button class="btn" data-a="chk">확인</button></div>`;
    if (q.t === "rewrite") body = `<div class="qq en">${md(q.s)}</div><textarea class="inp en" id="qin" rows="2" autocapitalize="sentences" spellcheck="false" placeholder="바꾼 문장을 쓰세요"></textarea><div class="row"><button class="btn" data-a="chk">확인</button></div>`;
    if (q.t === "write") body = `<div class="qq">${md(q.ko)}</div><ul>${(q.cond || []).map(c => `<li>${md(c)}</li>`).join("")}</ul><textarea class="inp en" id="qin" rows="2" spellcheck="false" placeholder="영어 문장"></textarea><div class="row"><button class="btn" data-a="chk">확인</button></div>`;
    if (q.t === "order") { const chips = shuffle(q.a.split(" ").concat(q.extra || [])); body = `<div class="qq">${md(q.ko)}</div><div class="ans" id="oa"></div><div class="toks" id="ot">${chips.map((c, i) => `<button class="tok en" data-t="${i}">${esc(c)}</button>`).join("")}</div><div class="row"><button class="btn ghost" data-a="undo">한 칸 지우기</button><button class="btn" data-a="chk">확인</button></div>`; }
    if (q.t === "error") body = `<div class="toks">${q.s.split(" ").map((w, i) => `<button class="tok en" data-w="${i}">${esc(w)}</button>`).join("")}</div><p class="note">한 낱말이면 한 번, 여러 낱말이면 첫 낱말과 끝 낱말을 눌러요.${[q.fix].concat((q.alt || []).map(k => k.fix)).some(f => [].concat(f)[0] === "") ? " 지워야 할 낱말이면 고친 말을 비워 두고 확인을 눌러요." : ""}</p><input class="inp en" id="qin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="고친 말"><div class="row"><button class="btn" data-a="chk">확인</button></div>`;
    host.innerHTML = head() + `<div class="stage"><div class="qk">${k + 1}번 · ${esc(kk)}</div>${body}<div class="fbx"></div></div>`;
    host._q = q; host._sel = []; host._ord = [];
  }
  function mark(ok, extra) {
    const q = qs[k]; res[k] = ok;
    host.querySelectorAll(".stage button:not([data-a=next]), .stage input, .stage textarea").forEach(x => x.disabled = true);
    const tag = q.tag && u.mistakes ? u.mistakes.find(m => m.id === q.tag) : null;
    $(".fbx", host).innerHTML = `<div class="fb ${ok ? "ok" : "no"}">${ok ? "✓ 정답!" : "✗ 오답"} ${extra || ""}<div style="margin-top:6px">${md(q.ex)}</div>${!ok && tag ? `<div class="note" style="margin-top:6px">자주 틀리는 것: <span class="en">${md(tag.right)}</span></div>` : ""}</div><div class="row"><button class="btn" data-a="next">${k < qs.length - 1 ? "다음 문제" : "결과 보기"}</button></div>`;
    $(".dots", host).outerHTML = `<div class="dots">${qs.map((_, i) => `<i class="${res[i] == null ? "" : res[i] ? "ok" : "no"}"></i>`).join("")}</div>`;
  }
  function finish() {
    const n = res.filter(Boolean).length, sc = Math.round(n / qs.length * 100);
    const best = store.get(`best.${u.id}.${lv}`, null); if (best == null || sc > best) store.set(`best.${u.id}.${lv}`, sc);
    store.log({u: u.id, lv, s: sc, n: qs.length});
    const miss = {}; qs.forEach((q, i) => { if (!res[i] && q.tag) miss[q.tag] = (miss[q.tag] || 0) + 1; });
    const ms = Object.keys(miss).map(id => u.mistakes.find(m => m.id === id)).filter(Boolean);
    const nx = lv === "basic" ? "apply" : lv === "apply" ? "challenge" : null;
    host.innerHTML = head() + `<div class="stage res"><div class="big">${sc}점</div><div>${qs.length}문제 중 ${n}개 맞혔어요.</div>${ms.length ? `<div><b>다시 볼 것</b>${ms.map(m => `<div class="fb no en">${md(m.wrong)} → ${md(m.right)}<div class="note">${md(m.why)}</div></div>`).join("")}</div>` : ""}<div class="row"><button class="btn ghost" data-lv="${lv}">다시 풀기</button>${nx && sc >= 70 ? `<button class="btn" data-lv="${nx}">${LV[nx]}로 올라가기</button>` : ""}</div></div>`;
  }
  host.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return; const q = qs[k];
    if (b.dataset.lv) return start(b.dataset.lv);
    if (b.dataset.a === "next") { k++; return show(); }
    if (b.disabled) return;
    if (b.dataset.i != null && q.t === "mc") { const i = +b.dataset.i, ok = i === 0; b.classList.add(ok ? "ok" : "no"); host.querySelectorAll(".opt").forEach(x => { if (x.dataset.i === "0") x.classList.add("ok"); }); return mark(ok, !ok && q.fb && q.fb[i] ? md(q.fb[i]) : ""); }
    if (b.dataset.ox != null) { const ok = (b.dataset.ox === "1") === !!q.a; b.classList.add(ok ? "ok" : "no"); return mark(ok, q.fix ? `<div class="en" style="margin-top:6px">바른 문장: ${md(q.fix)}</div>` : ""); }
    if (b.dataset.t != null) { host._ord.push(b); b.classList.add("used"); const t = document.createElement("span"); t.className = "tok en"; t.textContent = b.textContent; $("#oa", host).appendChild(t); return; }
    if (b.dataset.a === "undo") { const x = host._ord.pop(); if (x) { x.classList.remove("used"); $("#oa", host).lastChild.remove(); } return; }
    if (b.dataset.w != null) { const s = host._sel; if (s.length >= 2) s.length = 0; s.push(+b.dataset.w); host.querySelectorAll("[data-w]").forEach(x => { const i = +x.dataset.w, lo = Math.min(...s), hi = Math.max(...s); x.classList.toggle("sel", i >= lo && i <= hi); }); return; }
    if (b.dataset.a === "chk") {
      const v = ($("#qin", host) || {}).value || "";
      if (q.t === "blank") return mark(same(v, q.a), `<div class="en">정답: ${q.a.map(esc).join(" / ")}</div>`);
      if (q.t === "rewrite" || q.t === "write") { const ok = same(v, q.a); return mark(ok, `<div class="en" style="margin-top:6px">모범 답: ${md(q.a[0])}</div>${ok ? "" : `<div class="note">띄어쓰기·대소문자·축약형은 상관없어요. 다른 표현도 맞을 수 있으니 헷갈리면 선생님께 물어보세요.</div>`}`); }
      if (q.t === "order") { const got = host._ord.map(x => x.textContent).join(" "); return mark(same(got, q.a), `<div class="en">정답: ${esc(q.a)}</div>`); }
      if (q.t === "error") {
        const s = host._sel, lo = Math.min(...s), hi = Math.max(...s);
        const keys = [{w: q.w, fix: q.fix}].concat(q.alt || []);  /* alt: 다른 곳을 고쳐도 맞는 경우 */
        const hits = s.length > 0 ? keys.filter(k => lo === k.w[0] && hi === k.w[1]) : [];  /* 같은 자리에 정답이 여럿일 수 있어요 */
        const hitR = hits.find(k => same(v, k.fix)) || hits[0];
        const okF = hits.some(k => same(v, k.fix));
        const right = q.s.split(" ").slice(q.w[0], q.w[1] + 1).join(" ");
        const fx = f => [].concat(f)[0] === "" ? "(지워요)" : esc([].concat(f)[0]);
        const others = (q.alt || []).map(k => `${esc(q.s.split(" ").slice(k.w[0], k.w[1] + 1).join(" "))} → ${fx(k.fix)}`).join(", ");
        return mark(okF, `<div class="en" style="margin-top:6px">틀린 곳: <span style="color:var(--no)">${esc(right)}</span> → <b>${fx(q.fix)}</b>${others ? ` <span class="note">(이렇게 고쳐도 맞아요: ${others})</span>` : ""}</div>${hitR && !okF ? `<div class="note">틀린 곳은 잘 찾았어요!</div>` : ""}`);
      }
    }
  });
  start("basic");
}

/* ---------- 화면 ---------- */
function render(u) {
  CUR = u.id;
  const cur = u.floor;
  const tower = [4, 3, 2, 1].map(f => `<div class="fl ${f === cur ? "on" : f < cur ? "done" : ""}">${FLOORS[f]}</div>`).join("");
  const checks = store.get("chk." + u.id, {});
  document.title = `${plain(u.title)} · MY Grammar`;
  $("#app").innerHTML = `
  <div class="hero"><div class="wrap">
    <div>
      <div class="crumb"><span class="chip">${esc(u.topicName)}</span><span class="chip lime">${esc(FLOORS[u.floor])}</span><span class="chip">${esc(u.id)}</span></div>
      <h1 class="en">${md(u.title)}</h1>
      <p class="sub">${md(u.subtitle)}</p>
      <div class="goal">🎯 ${md(u.goal)}</div>
      <div class="one">${md(u.core.one)}</div>
    </div>
    <div class="side">
      <div class="tower" aria-label="${esc(u.topicName)} 단계"><div class="roof"></div>${tower}</div>
      <div class="fcard"><h3>핵심 공식</h3>${u.core.formulas.map(f => `<div class="fr"><div class="f">${md(f.f)}</div><div>${md(f.ko)}</div></div>`).join("")}</div>
    </div>
  </div></div>
  <nav class="nav"><div class="wrap">${[["s-ex", "개념 설명"], ["s-mis", "자주 틀려요"], ["s-exam", "시험엔 이렇게"], ["s-mem", "암기법"], ["s-play", "직접 해 보기"], ["s-sum", "1분 정리"], ["s-q", "문제 풀기"]].map(([a, t]) => `<a href="#${a}" data-go="${a}">${t}</a>`).join("")}</div></nav>
  <section id="s-ex"><div class="wrap"><h2>개념 설명</h2><p class="lead">예문의 🔊를 누르면 소리로 들을 수 있어요.</p>
    ${u.diagram ? `<div class="box" style="margin-bottom:14px">${diagram(u.diagram)}</div>` : ""}
    <div class="cols">${u.explain.map(x => `<div class="box"><h3>${md(x.h)}</h3>${x.body.map(p => `<p>${md(p)}</p>`).join("")}${(x.ex || []).map(e => `<div class="ex"><button class="say" data-say="${esc(plain(e.en))}" aria-label="듣기">🔊</button><div><div class="en">${mk(e.en)}</div><div class="ko">${esc(e.ko)}</div></div></div>`).join("")}${diagram(x.diagram)}${x.tip ? `<div class="tip">💡 ${md(x.tip)}</div>` : ""}</div>`).join("")}</div>
  </div></section>
  <section id="s-mis"><div class="wrap"><h2>학생들이 가장 많이 틀리는 것</h2><p class="lead">빨간 칸처럼 쓰면 감점! 초록 칸이 바른 문장이에요.</p>
    <div class="mis">${u.mistakes.map(m => `<div class="mi"><div class="w"><span class="lab">✗ 틀린 문장</span><span class="en">${md(m.wrong)}</span></div><div class="r"><span class="lab">✓ 바른 문장</span><span class="en">${md(m.right)}</span></div><div class="why">${md(m.why)}</div></div>`).join("")}</div>
  </div></section>
  <section id="s-exam"><div class="wrap"><h2>시험에는 이렇게 나와요</h2><p class="lead">내신·수능에서 자주 나오는 유형과 확인할 점이에요.</p>
    <div class="pt">${u.exam.patterns.map(p => `<div class="box"><span class="chip">${esc(p.type)}</span><p style="margin-top:8px">${md(p.how)}</p><div class="smp en">${md(p.sample)}</div><div class="pnt">✔ ${md(p.point)}</div></div>`).join("")}</div>
    <h3 style="margin:22px 0 0">시험 직전 체크리스트</h3>
    <ul class="chk">${u.exam.checklist.map((c, i) => `<li><label><input type="checkbox" id="chk-${i}" data-chk="${i}" ${checks[i] ? "checked" : ""}><span>${md(c)}</span></label></li>`).join("")}</ul>
  </div></section>
  <section id="s-mem"><div class="wrap"><h2>이렇게 외워요</h2><p class="lead">외우는 방법과 학습 팁이에요.</p>
    <div class="grid2 mem">${u.memory.map(m => `<div class="box"><div class="kind">${esc(KIND[m.kind] || m.kind)}</div><h3>${md(m.title)}</h3><p>${md(m.body)}</p></div>`).join("")}</div>
  </div></section>
  <section id="s-play"><div class="wrap"><h2>직접 해 보기</h2><p class="lead">하나씩 눌러 보며 익혀요.</p><div class="play" id="play"></div></div></section>
  <section id="s-sum"><div class="wrap"><h2>1분 정리</h2><p class="lead">빈칸에 들어갈 말을 먼저 소리 내어 말해 보고, 빈칸을 눌러 확인해요.</p>
    <div class="sum">${u.summary.map(s => `<div class="sl">${sumLine(s)}</div>`).join("")}</div><div class="row"><button class="btn ghost" data-sumall>빈칸 모두 보기 / 가리기</button></div>
  </div></section>
  <section id="s-q"><div class="wrap"><h2>문제 풀기</h2><p class="lead">기본 → 응용 → 도전 순서로 올라가요. 70점이 넘으면 다음 단계가 열려요.</p><div id="quiz"></div></div></section>
  <footer><div class="wrap">${pager(u)}<p>MY Grammar 2.0${LIVE ? "" : " 미리보기"} · 예문과 문제는 모두 새로 쓴 것이에요.</p></div></footer>`;
  drawTL();
  (u.interact || []).forEach(it => interact(it, $("#play")));
  quiz(u, $("#quiz"));
}
/* ---------- 목록: 학년 코스 · 문법 지도 ---------- */
const TOPICS = [["BE","be동사"],["VRB","일반동사"],["NOU","명사와 관사"],["PRN","대명사"],["TNS","시제"],["MOD","조동사"],["SEN","문장의 종류"],["STR","문장의 형식"],["INF","to부정사"],["GER","동명사"],["PTC","분사"],["PAS","수동태"],["ADJ","형용사와 부사"],["CMP","비교"],["PRP","전치사"],["CNJ","접속사"],["REL","관계사"],["SUB","가정법"],["AGR","일치와 화법"],["SPC","특수 구문"]];
const units = window.MG2_UNITS || [];
const tIdx = t => { const i = TOPICS.findIndex(x => x[0] === t); return i < 0 ? 99 : i; };
const nOf = u => +String(u.id).split("-").pop() || 0;
units.sort((a, b) => a.floor - b.floor || tIdx(a.topic) - tIdx(b.topic) || nOf(a) - nOf(b));
let CUR = null;
const best = (id, l) => store.get(`best.${id}.${l}`, null);
const bars = u => `<span class="bars">${["basic", "apply", "challenge"].map(l => { const b = best(u.id, l); return `<i title="${LV[l]}" class="${b == null ? "" : b >= 70 ? "ok" : "mid"}"></i>`; }).join("")}</span>`;
function pager(u) {
  const list = units.filter(x => x.floor === u.floor), i = list.indexOf(u), p = list[i - 1], n = list[i + 1];
  return `<div class="pager">${p ? `<a class="btn ghost" href="#${esc(p.id)}">← ${esc(plain(p.title))}</a>` : "<span></span>"}<a class="btn ghost" href="#course-${u.floor}">${esc(FLOORS[u.floor])} 목록</a>${n ? `<a class="btn" href="#${esc(n.id)}">${esc(plain(n.title))} →</a>` : "<span></span>"}</div>`;
}
function home(view, fl) {
  CUR = null; document.title = "MY Grammar 2.0";
  const tabs = `<div class="vt"><a href="#course-${fl || 1}" class="${view === "course" ? "on" : ""}">학년 코스</a><a href="#map" class="${view === "map" ? "on" : ""}">문법 지도</a><a href="${TEST_URL}">레벨 테스트</a></div>`;
  let body = "";
  if (view === "course") {
    const list = units.filter(u => u.floor === fl);
    body = `<div class="lv">${[1, 2, 3, 4].map(f => `<a href="#course-${f}" class="fbtn ${f === fl ? "on" : ""}">${FLOORS[f]} <span class="note">${units.filter(u => u.floor === f).length}단원</span></a>`).join("")}</div>` +
      (list.length ? `<ol class="clist">${list.map(u => `<li><a href="#${esc(u.id)}"><span class="chip2">${esc(u.topicName)}</span><b>${md(u.title)}</b><span class="note">${md(u.subtitle)}</span>${bars(u)}</a></li>`).join("")}</ol>` : `<p class="box">이 층의 단원은 만들고 있어요.</p>`);
  } else {
    body = `<p class="lead">문법 하나가 집 한 채예요. 왼쪽에서 오른쪽으로 갈수록 높은 층(학년)이에요.</p><div class="dt"><table class="map"><thead><tr><th>주제</th>${[1, 2, 3, 4].map(f => `<th>${FLOORS[f]}</th>`).join("")}</tr></thead><tbody>${TOPICS.map(([t, nm]) => `<tr><th>${esc(nm)}</th>${[1, 2, 3, 4].map(f => { const us = units.filter(u => u.topic === t && u.floor === f); return `<td>${us.map(u => `<a class="mchip" href="#${esc(u.id)}">${md(u.title)}</a>`).join("") || '<span class="note">준비 중</span>'}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  $("#app").innerHTML = `<div class="hero"><div class="wrap" style="display:block"><h1>MY Grammar 2.0</h1><p class="sub">문법 하나를 한 집처럼, 학년은 층처럼. 설명 · 자주 틀리는 것 · 시험 포인트 · 암기법 · 3단계 문제</p>${tabs}</div></div><section><div class="wrap">${body}</div></section><footer><div class="wrap">MY Grammar 2.0${LIVE ? "" : " 미리보기"} · 단원 ${units.length}개</div></footer>`;
}
/* 웹에서는 단원 내용을 그 단원을 열 때 내려받아요 (data/u/단원.json) */
let SEQ = 0;
const full = u => Array.isArray(u.explain);
const load = u => full(u) ? Promise.resolve(u) : fetch(`data/u/${encodeURIComponent(u.id)}.json?v=${window.MG2_VER || 1}`)
  .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }).then(d => Object.assign(u, d));
function route() {
  const h = decodeURIComponent(location.hash.slice(1)), tok = ++SEQ;
  const u = units.find(x => x.id === h);
  if (u) {
    if (CUR === u.id) return;
    if (full(u)) { render(u); return window.scrollTo(0, 0); }
    CUR = null; $("#app").innerHTML = `<p class="wrap" style="padding:40px 16px">${esc(plain(u.title))} 단원을 불러오는 중…</p>`;
    load(u).then(() => { if (tok === SEQ) { render(u); window.scrollTo(0, 0); } })
      .catch(() => { if (tok === SEQ) $("#app").innerHTML = `<div class="wrap" style="padding:40px 16px"><p>단원을 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.</p><p><button class="btn" onclick="location.reload()">새로고침</button></p></div>`; });
    return;
  }
  if (h === "teacher" && window.MG2_TEACHER) { CUR = null; document.title = "교사 · MY Grammar 2.0"; window.MG2_TEACHER($("#app")); return window.scrollTo(0, 0); }
  if (h === "map") return home("map"), window.scrollTo(0, 0);
  if (h === "test" && LIVE) { location.replace(TEST_URL); return; }
  if (h === "test" && window.MG2_TEST) { CUR = null; document.title = "문법 레벨 테스트 · MY Grammar 2.0"; window.MG2_TEST.render($("#app")); return window.scrollTo(0, 0); }
  const m = h.match(/^course-([1-4])$/);
  home("course", m ? +m[1] : 1); window.scrollTo(0, 0);
}
document.addEventListener("click", e => {
  const g = e.target.closest("[data-go]"); if (g) { e.preventDefault(); document.getElementById(g.dataset.go)?.scrollIntoView({behavior: "smooth"}); return; }
  const s = e.target.closest("[data-say]"); if (s) say(s.dataset.say);
  const gp = e.target.closest(".gap"); if (gp) gp.classList.toggle("open");
  if (e.target.closest("[data-sumall]")) { const gs = [...document.querySelectorAll(".gap")], all = gs.every(x => x.classList.contains("open")); gs.forEach(x => x.classList.toggle("open", !all)); }
});
document.addEventListener("change", e => {
  const c = e.target.closest("[data-chk]"); if (!c || !CUR) return;
  const v = store.get("chk." + CUR, {}); v[c.dataset.chk] = c.checked; store.set("chk." + CUR, v);
});
window.MG2 = {units, TOPICS, FLOORS, ordered, shuffle, store, esc, md, $};  /* 레벨 테스트(test.js)가 함께 써요 */
const go = () => { window.addEventListener("hashchange", route); route(); };
if (window.MG2_READY) window.MG2_READY.then(go); else go();
}
