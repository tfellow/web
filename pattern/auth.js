/* MY Pattern Writing — 로그인 · 기록 저장 · AI 첨삭 연결 · 교사 화면 (Claude)
 * - 구글 로그인(학교 계정 @smy.ms.kr) → Supabase. 다른 MYeVerse 앱과 같은 프로젝트·같은 교사(is_admin)·같은 명단(roster)을 써요.
 * - 학생 1명 = pw_progress 1행. data = {kv:{"st.ID": [0|1|2 ×4], "sx.ID": [맞힌 문제 번호 비트 ×4], "w.ID": {t:{a,ok,fb,fix,at,n}, w:{...}}, "drill.h": [...]}, log:[{t,f,s,ok,n?,d?}]}
 * - app.js 는 window.PW_STORE 로 기록을 읽고 써요. 기록은 이 기기에도 두었다가 서버에 다시 저장해요.
 * - AI 첨삭: MY Writing Tutor 와 같은 Supabase Edge Function(writing1-grade)을 써요. Gemini 키는 서버에만 있어요.
 * - 교사 화면: #/teacher
 */
(function () {
  "use strict";
  const GOOGLE_CLIENT_ID = "359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com";
  const SB_URL = "https://jkxdhyvnrvsiokbbbjtu.supabase.co";
  const SB_KEY = "sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF";
  const AI_URL = SB_URL + "/functions/v1/writing1-grade";
  const LOG_MAX = 800;

  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  const lget = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const lset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const fmt = t => { const d = new Date(t); return isNaN(d) ? "—" : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

  const state = {email: "", admin: false, settings: {allow_external: false, ai_feedback: true}};
  const blank = () => ({kv: {}, log: []});
  const norm = v => ({kv: v && typeof v.kv === "object" && v.kv ? v.kv : {}, log: Array.isArray(v && v.log) ? v.log : []});
  const on = v => [true, "true"].includes(v);
  const external = () => on(state.settings.allow_external);
  const localKey = () => "pw.p." + state.email;
  let P = blank(), at = "", synced = "", saveT, inFlight, saveFail = false, sb, ready;
  window.PW_READY = new Promise(r => { ready = r; });
  const client = () => sb || (sb = window.supabase.createClient(SB_URL, SB_KEY, {auth: {persistSession: true, autoRefreshToken: true}}));

  /* app.js 가 쓰는 기록 창구 */
  window.PW_STORE = {
    get(k, d) { const v = P.kv[k]; return v === undefined || v === null ? d : JSON.parse(JSON.stringify(v)); },
    set(k, v) { P.kv[k] = v; save(); },
    log(e) { P.log.push(Object.assign({t: Date.now()}, e)); if (P.log.length > LOG_MAX) P.log = P.log.slice(-LOG_MAX); save(); }
  };

  /* AI 첨삭: 글을 보내고 JSON 을 돌려받아요. 실패하면 null */
  window.PW_AI = async function (prompt) {
    const s = (await client().auth.getSession()).data.session;
    if (!s) return null;
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 25000);
    try {
      const r = await fetch(AI_URL, {
        method: "POST", signal: ctl.signal,
        headers: {"Content-Type": "application/json", Authorization: `Bearer ${s.access_token}`},
        body: JSON.stringify({contents: [{parts: [{text: prompt}]}], generationConfig: {temperature: 0.1, responseMimeType: "application/json"}})
      });
      if (!r.ok) { console.warn("AI", r.status); return null; }
      const d = await r.json();
      const t = d && d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts && d.candidates[0].content.parts[0] && d.candidates[0].content.parts[0].text;
      return t ? JSON.parse(String(t).replace(/^\s*```(?:json)?|```\s*$/g, "")) : null;
    } catch (e) { console.warn(e); return null; } finally { clearTimeout(timer); }
  };

  /* ---------- 화면 조각 ---------- */
  const css = `
.pw-login{max-width:560px;margin:40px auto;padding:28px;border:1px solid var(--line);border-radius:22px;background:var(--card);text-align:center}
.pw-login h2{margin:.2em 0;font-size:28px}.pw-login p{color:var(--soft)}.pw-login .err{color:var(--no);font-weight:700}
.pw-login #gsi{display:flex;justify-content:center;min-height:44px;margin:18px 0 8px}
.pw-who{margin-left:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.pw-who a,.pw-who button{color:var(--navy,#fff);background:var(--navy-soft,rgba(255,255,255,.16));border:0;border-radius:99px;padding:6px 12px;font-size:14px;text-decoration:none;cursor:pointer;min-height:36px}
.pw-who a:hover,.pw-who button:hover{background:var(--gold-soft,rgba(255,255,255,.28))}
.pw-toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);background:var(--navy,#1d1640);color:var(--on-navy,#fff);padding:10px 16px;border-radius:12px;z-index:50;max-width:92vw;font-size:15px}
.pw-t{margin:18px 0}.pw-t h2{margin:0 0 6px}.pw-t h3{margin:14px 0 6px}.pw-t .between{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.pw-t table{border-collapse:collapse;width:100%;font-size:14px}.pw-t th,.pw-t td{border-bottom:1px solid var(--line);padding:7px 8px;text-align:left;vertical-align:top}
.pw-t th{background:var(--card);position:sticky;top:0;white-space:nowrap}.pw-t .num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.pw-t .scroll{overflow:auto;max-height:70vh;border:1px solid var(--line);border-radius:14px}
.pw-t button.link{background:none;border:0;color:var(--brand);font-weight:700;cursor:pointer;padding:0;text-align:left}
.pw-t label{display:flex;gap:8px;align-items:center;margin:6px 0}
.pw-t input[type=search]{min-height:40px;border:1px solid var(--line);border-radius:10px;padding:0 10px;background:var(--bg);width:min(320px,100%)}
.pw-t .wr{font-family:Outfit,"Noto Sans KR",sans-serif}.pw-t .fb{color:var(--soft);font-size:13px}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  function toast(msg) {
    let t = $(".pw-toast"); if (!t) { t = document.createElement("div"); t.className = "pw-toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 3200);
  }
  function who() {
    const nav = $(".top"); if (!nav) return;
    let w = $(".pw-who"); if (!w) { w = document.createElement("div"); w.className = "pw-who"; nav.appendChild(w); }
    if (!state.email) { w.innerHTML = `<a href="guide.html">설명서</a>`; return; }
    w.innerHTML = `<a href="guide.html">설명서</a>${state.admin ? `<a href="#/teacher">교사</a>` : ""}<button type="button" id="pw-out">로그아웃</button>`;
    $("#pw-out").onclick = async function () {
      this.disabled = true;
      if (at !== synced) await push();
      const r = await client().auth.signOut();
      if (r.error) { this.disabled = false; return toast("로그아웃하지 못했어요."); }
      location.reload();
    };
  }

  /* ---------- 로그인 ---------- */
  function showLogin(message) {
    state.email = ""; who();
    $("#app").innerHTML = `<div class="wrap"><section class="pw-login">
      <h2>MY Pattern Writing</h2><p>문장 틀로 쓰는 영작.<br>예문을 보고 배열 → 빈칸 → 한→영 → 조건 영작 4단계로 내 문장을 써 봐요.</p>
      ${message ? `<p class="err">${esc(message)}</p>` : ""}
      <div id="gsi" aria-label="구글 로그인"></div><p class="note">학교 구글 계정(@smy.ms.kr)으로 로그인하세요.</p></section></div>`;
    const target = $("#gsi"), start = Date.now();
    (function draw() {
      if (!target.isConnected) return;
      const gis = window.google && window.google.accounts && window.google.accounts.id;
      if (!gis) {
        if (Date.now() - start < 12000) return setTimeout(draw, 300);
        target.textContent = "구글 로그인 버튼을 불러오지 못했어요. 페이지를 새로고침해 주세요.";
        return;
      }
      gis.initialize({client_id: GOOGLE_CLIENT_ID, callback: async response => {
        try {
          const r = await client().auth.signInWithIdToken({provider: "google", token: response.credential});
          if (r.error) throw r.error;
          boot();
        } catch (e) { showLogin("로그인하지 못했어요. " + (e.message || e)); }
      }});
      gis.renderButton(target, {theme: "filled_blue", size: "large", text: "signin_with", locale: "ko", shape: "pill"});
    })();
  }

  /* ---------- 저장 ---------- */
  function keepLocal() { lset(localKey(), {data: P, at, synced}); }
  function save() {
    if (!state.email) return;
    at = new Date(Math.max(Date.now(), (Date.parse(at) || 0) + 1)).toISOString();
    keepLocal();
    clearTimeout(saveT);
    saveT = setTimeout(push, 800);
  }
  async function push() {
    clearTimeout(saveT);
    while (inFlight) await inFlight;
    if (synced === at) return;
    const sent = at, snapshot = JSON.parse(JSON.stringify(P));
    inFlight = (async () => {
      try {
        const r = await client().from("pw_progress").upsert({email: state.email, data: snapshot, updated_at: sent}, {onConflict: "user_id"});
        if (r.error) throw r.error;
        if (saveFail) toast("기록을 다시 저장했어요.");
        saveFail = false; synced = sent; keepLocal();
      } catch (e) {
        console.warn(e);
        if (!saveFail) toast("기록을 서버에 저장하지 못했어요. 이 기기에 두었다가 다음에 다시 저장해요.");
        saveFail = true;
      }
    })();
    try { await inFlight; } finally { inFlight = null; }
  }
  window.addEventListener("pagehide", () => { if (state.email && at !== synced) push(); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && state.email && at !== synced) push(); });

  async function boot() {
    try {
      if (!window.supabase) throw new Error("supabase 라이브러리를 불러오지 못했어요.");
      const r = await client().auth.getSession();
      if (r.error) throw r.error;
      const session = r.data.session;
      if (!session) return showLogin();
      state.email = String(session.user.email || "").toLowerCase();
      const [admin, settings] = await Promise.all([client().rpc("is_admin"), client().from("pw_settings").select("key,value")]);
      state.admin = admin.data === true && !admin.error;
      if (settings.error) throw settings.error;
      state.settings = {allow_external: false, ai_feedback: true};
      for (const s of settings.data || []) state.settings[s.key] = s.value;
      window.PW_AI_ON = on(state.settings.ai_feedback);
      if (!/@smy\.ms\.kr$/.test(state.email) && !state.admin && !external()) {
        await client().auth.signOut();
        return showLogin("학교 계정(@smy.ms.kr)으로 로그인해 주세요. 지금: " + state.email);
      }
      const remote = await client().from("pw_progress").select("data,updated_at").eq("email", state.email).maybeSingle();
      if (remote.error) throw remote.error;
      const local = lget(localKey(), null), serverAt = Date.parse(remote.data && remote.data.updated_at) || 0;
      if (local && local.data && Date.parse(local.at) >= serverAt) {
        P = norm(local.data); at = local.at; synced = local.synced;
        if (synced !== at) save();
      } else {
        P = norm(remote.data && remote.data.data);
        at = synced = (remote.data && remote.data.updated_at) || "";
        if (at) keepLocal();
      }
      who();
      ready();
    } catch (e) {
      console.warn(e);
      $("#app").innerHTML = `<div class="wrap"><section class="pw-login"><h2>학습 화면을 불러오지 못했어요.</h2><p>잠시 후 다시 시도해 주세요.</p><p class="note">${esc(e.message || e)}</p><button class="btn" id="pw-retry">다시 시도</button></section></div>`;
      $("#pw-retry").onclick = boot;
    }
  }

  /* ---------- 교사 화면 (#/teacher) ---------- */
  const MARK = ["—", "✓", "★"];
  function summary(data) {
    const d = norm(data), fr = {}, wr = {};
    let steps = 0, first = 0, writings = 0;
    for (const [k, v] of Object.entries(d.kv)) {
      let m = k.match(/^st\.(.+)$/);
      if (m && Array.isArray(v)) { fr[m[1]] = v; v.forEach(x => { if (x) steps++; if (x === 2) first++; }); }
      m = k.match(/^w\.(.+)$/);
      if (m && v && typeof v === "object") { wr[m[1]] = v; writings += Object.keys(v).length; }
    }
    const ids = Object.keys(fr), done = ids.filter(id => fr[id].every(x => x > 0)).length;
    const extra = d.log.filter(e => e && (e.n || e.d)).length, drills = Array.isArray(d.kv["drill.h"]) ? d.kv["drill.h"].length : 0;
    return {fr, wr, ids, done, steps, first, writings, extra, drills, rate: steps ? Math.round(first / steps * 100) : null};
  }
  async function allRows(make) {
    const all = [];
    for (let from = 0; ; from += 1000) {
      const r = await make().range(from, from + 999);
      if (r.error) throw r.error;
      all.push(...(r.data || []));
      if (!r.data || r.data.length < 1000) return all;
    }
  }
  const table = (cols, rows, cls = []) => `<div class="scroll"><table><thead><tr>${cols.map((c, i) => `<th class="${cls[i] || ""}">${c}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td class="${cls[i] || ""}">${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  window.PW_TEACHER = async function (host) {
    if (!state.admin) { location.hash = "#/g/1"; return; }
    host.innerHTML = `<div class="wrap"><p style="padding:30px 0">학생 기록을 불러오는 중…</p></div>`;
    let rows, roster;
    try {
      [rows, roster] = await Promise.all([
        allRows(() => client().from("pw_progress").select("email,data,updated_at").order("email")),
        allRows(() => client().from("roster").select("email,name").order("email")).catch(() => [])
      ]);
    } catch (e) {
      host.innerHTML = `<div class="wrap"><section class="pw-t"><h2>학생 기록을 불러오지 못했어요</h2><p class="note">${esc(e.message || e)}</p><button class="btn" onclick="location.reload()">다시 시도</button></section></div>`;
      return;
    }
    if (location.hash !== "#/teacher") return;
    const IDX = window.PW_INDEX, all = IDX.frames.concat(IDX.comm), meta = new Map(all.map(x => [x.id, x]));
    const names = new Map(roster.map(r => [String(r.email).toLowerCase(), r.name]));
    const S = rows.map(r => ({email: String(r.email).toLowerCase(), name: names.get(String(r.email).toLowerCase()) || "", at: r.updated_at, s: summary(r.data)}));
    const cols = ["이메일", "이름", "시작한 틀", "4단계 끝낸 틀", "푼 단계", "한 번에 맞힌 비율", "추가·연습 문제", "단계별 연습", "쓴 영작", "최근 학습일"];
    const vals = S.map(x => [x.email, x.name, x.s.ids.length, x.s.done, x.s.steps, x.s.rate == null ? "—" : x.s.rate + "%", x.s.extra, x.s.drills, x.s.writings, fmt(x.at)]);
    const groups = [["중1", "P1"], ["중2", "P2"], ["중3", "P3"], ["고등", "P4"], ["의사소통 중1", "C1"], ["의사소통 중2", "C2"], ["의사소통 중3", "C3"], ["의사소통 고등", "C4"]];
    const gRows = groups.map(([label, pre]) => {
      const ids = all.filter(x => x.id.startsWith(pre)).map(x => x.id);
      const started = S.filter(x => ids.some(id => x.s.fr[id])).length;
      const doneSum = S.reduce((t, x) => t + ids.filter(id => x.s.fr[id] && x.s.fr[id].every(v => v > 0)).length, 0);
      return [label, ids.length, started, S.length ? (doneSum / S.length).toFixed(1) : "—"];
    });
    const fStat = all.map(x => {
      let n = 0, steps = 0, first = 0, done = 0;
      for (const s of S) { const v = s.s.fr[x.id]; if (!v) continue; n++; if (v.every(a => a > 0)) done++; v.forEach(a => { if (a) steps++; if (a === 2) first++; }); }
      return {x, n, done, steps, rate: steps ? first / steps : null};
    }).filter(f => f.n >= 2 && f.steps >= 4).sort((a, b) => a.rate - b.rate).slice(0, 15);
    host.innerHTML = `<div class="wrap">
      <section class="pw-t"><div class="between"><h2>학생 학습 현황 · ${S.length}명</h2><span><input type="search" id="pw-q" placeholder="이메일·이름 찾기" aria-label="학생 찾기"> <button class="btn ghost" id="pw-csv">CSV 내려받기</button></span></div>
      <p class="note">틀 하나 = 4단계(배열·빈칸·한→영·조건 영작). '한 번에 맞힌 비율'은 푼 단계 가운데 처음 시도에 맞힌 비율이에요. '추가·연습 문제'는 단계마다 더 푼 추가 문제와 단계별 연습에서 푼 문제 수예요. 이름을 누르면 단계별 기록과 학생이 쓴 영작·AI 첨삭을 볼 수 있어요.</p>
      ${table(cols, vals.map((v, i) => [`<button class="link" data-st="${i}">${esc(v[0])}</button>`, ...v.slice(1).map(esc)]), ["", "", "num", "num", "num", "num", "num", "num", "num", ""])}
      ${S.length ? "" : `<p class="note">아직 학생 기록이 없어요.</p>`}</section>
      <div id="pw-detail"></div>
      <section class="pw-t"><h2>학년별 현황</h2>${table(["묶음", "틀 수", "시작한 학생", "학생 1명당 끝낸 틀"], gRows.map(r => r.map(esc)), ["", "num", "num", "num"])}</section>
      <section class="pw-t"><h2>학생들이 어려워한 틀</h2><p class="note">학생 2명 이상이 푼 틀 가운데 한 번에 맞힌 비율이 낮은 순서예요.</p>
      ${fStat.length ? table(["번호", "틀", "푼 학생", "끝낸 학생", "한 번에 맞힌 비율"], fStat.map(f => [`<a href="#/f/${f.x.id}">${f.x.id}</a>`, esc(f.x.frame), f.n, f.done, Math.round(f.rate * 100) + "%"]), ["", "", "num", "num", "num"]) : `<p class="note">아직 자료가 모자라요.</p>`}</section>
      <section class="pw-t"><h2>설정</h2>
      <label><input type="checkbox" id="pw-ai"${on(state.settings.ai_feedback) ? " checked" : ""}> 한→영·조건 영작에서 AI 첨삭 쓰기 (끄면 학생이 답안과 비교해 스스로 확인해요)</label>
      <label><input type="checkbox" id="pw-ext"${external() ? " checked" : ""}> 학교 밖 구글 계정도 로그인 허용 (기본은 꺼짐)</label></section></div>`;
    $("#pw-q").oninput = e => { const q = e.target.value.trim().toLowerCase(); host.querySelectorAll("[data-st]").forEach(b => { const x = S[+b.dataset.st]; b.closest("tr").hidden = !!q && !(x.email + " " + x.name).toLowerCase().includes(q); }); };
    host.querySelectorAll("[data-st]").forEach(b => b.onclick = () => {
      const x = S[+b.dataset.st], d = $("#pw-detail");
      const order = all.map(a => a.id).filter(id => x.s.fr[id] || x.s.wr[id]);
      const wcell = w => w ? `${w.n ? `<small class="note">추가 문제 ${w.n + 1}</small>` : ""}<div class="wr">${esc(w.a)}</div><div class="fb">${w.ok === true ? "✓ " : w.ok === false ? "✗ " : ""}${esc(w.fb || "")}${w.fix && w.ok === false ? ` → <span class="wr">${esc(w.fix)}</span>` : ""}</div>` : "—";
      const rr = order.map(id => { const m = meta.get(id) || {frame: ""}, v = x.s.fr[id] || [0, 0, 0, 0], w = x.s.wr[id] || {};
        return [`<a href="#/f/${id}">${id}</a>`, esc(m.frame), v.map(a => MARK[a] || "—").join(" "), wcell(w.t), wcell(w.w)]; });
      d.innerHTML = `<section class="pw-t"><h2 tabindex="-1">${esc(x.name || x.email)}</h2><p class="note">단계 표시: ★ 한 번에 맞힘 · ✓ 완료 · — 안 함 (배열 빈칸 한→영 조건영작 순서)</p>
        ${rr.length ? table(["번호", "틀", "단계", "한→영 (마지막 답)", "조건 영작 (마지막 답)"], rr) : `<p class="note">아직 푼 틀이 없어요.</p>`}</section>`;
      $("h2", d).focus(); d.scrollIntoView({behavior: "smooth"});
    });
    $("#pw-csv").onclick = () => {
      const cell = v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
      const blob = new Blob(["﻿" + [cols, ...vals].map(r => r.map(cell).join(",")).join("\n")], {type: "text/csv"});
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `pattern_${fmt(Date.now())}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    const setting = (el, key, msgOn, msgOff, after) => { el.onchange = async e => {
      const v = e.target.checked;
      const r = await client().from("pw_settings").upsert({key, value: v});
      if (r.error) { e.target.checked = !v; return toast("설정을 저장하지 못했어요."); }
      state.settings[key] = v; if (after) after(v); toast(v ? msgOn : msgOff);
    }; };
    setting($("#pw-ai"), "ai_feedback", "AI 첨삭을 켰어요.", "AI 첨삭을 껐어요. 학생은 답안과 비교해 스스로 확인해요.", v => { window.PW_AI_ON = v; });
    setting($("#pw-ext"), "allow_external", "학교 밖 계정도 로그인할 수 있어요.", "학교 계정만 로그인할 수 있어요.");
  };

  /* 시작: 스크립트가 모두 실행된 뒤 */
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
