/* MY Korean Vocab Test · 말숲 — 로그인 · 저장 (Claude)
 * - 구글 로그인(학교 계정 @smy.ms.kr) → Supabase. 다른 MYeVerse 앱과 같은 프로젝트·같은 교사(is_admin)·같은 명단(roster).
 * - 검사 1번 = kv_attempts 1행. 재응시 간격·응시 열림은 kv_settings, 서버 트리거도 같은 규칙을 지켜요.
 * - 풀던 검사는 이 기기에 두었다가(kv.run.이메일) 이어서 풀고, 저장 못 한 결과는 kv.pending.이메일에 두고 다시 보내요.
 */
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const KV = (() => {
  "use strict";
  const GOOGLE_CLIENT_ID = "359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com";
  const SB_URL = "https://jkxdhyvnrvsiokbbbjtu.supabase.co";
  const SB_KEY = "sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF";
  const PRESETS = [[0, "제한 없음"], [7, "1주"], [14, "2주"], [30, "1달"], [60, "2달"], [90, "3달"], [120, "한 학기"], [180, "6달"]];
  const low = s => String(s || "").trim().toLowerCase();
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const set = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* 저장 공간을 못 쓰면 이어 풀기만 안 돼요 */ } };
  const fmt = t => { const d = new Date(t); return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`; };
  const daysText = d => { d = +d || 0; const p = PRESETS.find(x => x[0] === d); return d && p ? `${p[1]}(${d}일)` : d ? `${d}일` : "제한 없음"; };

  let sb;
  const client = () => sb ||= window.supabase.createClient(SB_URL, SB_KEY, {auth: {persistSession: true, autoRefreshToken: true}});
  const runKey = () => "kv.run." + api.email, pendKey = () => "kv.pending." + api.email;
  const off = v => v === false || v === "false", on = v => v === true || v === "true";

  // 서버 행 → 화면에서 쓰는 기록. 레벨은 응시할 때 저장한 값을 써요
  const toRecord = r => ({id: r.id, date: Date.parse(r.finished_at), level: r.level, count: r.n_right, answers: r.answers});

  async function loadSettings() {
    const r = await client().from("kv_settings").select("key,value");
    if (r.error) throw r.error;
    const s = {open: true, retake_days: 14, allow_external: false, unlock: {}};
    for (const x of r.data || []) s[x.key] = x.value;
    if (!api.admin) {   // 재응시 허용 명단은 관리자만 읽어요. 학생은 자기 허용 시각만 받아요
      s.unlock = {};
      const u = await client().rpc("kv_my_unlock");
      if (!u.error && u.data) s.unlock[api.email] = u.data;
    }
    api.settings = s;
  }
  async function loadMine() {
    const r = await client().from("kv_attempts").select("id,finished_at,level,n_right,answers")
      .eq("email", api.email).order("finished_at", {ascending: false}).limit(50);
    if (r.error) throw r.error;
    api.records = (r.data || []).filter(x => Array.isArray(x.answers) && x.answers.every(a => byId.has(a.id))).map(toRecord);
  }
  function nextAllowed(email, lastAt) {
    const d = +api.settings.retake_days || 0;
    if (!lastAt || d <= 0) return null;
    const last = new Date(lastAt).getTime(), un = (api.settings.unlock || {})[low(email)];
    if (un && Date.parse(un) > last) return null;
    const n = new Date(last + d * 864e5);
    return n > new Date() ? n : null;
  }
  function canStart() {
    if (!api.email) return {ok: false, msg: "", short: ""};
    if (api.admin) return {ok: true, msg: ""};
    if (off(api.settings.open)) return {ok: false, msg: "지금은 선생님이 테스트를 닫아 두었어요.", short: "지금은 닫혀 있어요"};
    const n = api.records[0] && nextAllowed(api.email, api.records[0].date);
    return n ? {ok: false, msg: `다음 테스트는 ${fmt(n)}부터 볼 수 있어요. 재응시 간격: ${daysText(api.settings.retake_days)}`, short: `${fmt(n)}부터 다시`} : {ok: true, msg: ""};
  }
  async function send(row) {
    set(pendKey(), row);
    const r = await client().from("kv_attempts").insert({email: api.email, ...row}).select("id,finished_at").single();
    if (r.error) throw r.error;
    set(pendKey(), null);
    return r.data;
  }
  const refused = e => /KV_COOLDOWN|KV_CLOSED/.test(e.message || "");

  const api = {
    email: "", admin: false, records: [], note: "", settings: {open: true, retake_days: 14, allow_external: false, unlock: {}},
    PRESETS, client, low, fmt, daysText, nextAllowed, canStart, loadSettings, on, off,

    /* 풀던 검사 */
    run() {
      const r = get(runKey(), null);
      const ok = r && Array.isArray(r.list) && r.list.length % 10 === 0 && r.list.length <= 30 && r.list[r.pos]
        && r.list.every(a => byId.has(a.id) && Array.isArray(a.order) && a.order.length === 4);
      return ok ? r : null;
    },
    keepRun: r => set(runKey(), r),

    /* 검사 끝: 화면은 바로 보여 주고 저장은 뒤에서 해요 */
    finish(answers) {
      const m = measure(answers);
      const row = {level: m.level, lo: m.lo, hi: m.hi, n_right: m.count, n_items: answers.length, bank_ver: BANK_VER,
        duration_sec: Math.round(answers.reduce((t, a) => t + (a.ms || 0), 0) / 1000),
        areas: areaStats(answers).map(s => s.score), answers};
      const rec = {id: 0, date: Date.now(), level: m.level, count: m.count, answers};
      api.records = [rec, ...api.records];
      api.keepRun(null);
      api.note = "결과를 저장하는 중이에요…";
      send(row).then(d => { rec.id = d.id; rec.date = Date.parse(d.finished_at); api.note = "결과를 저장했어요."; })
        .catch(e => {
          console.warn(e);
          if (refused(e)) { set(pendKey(), null); api.records = api.records.filter(r => r !== rec); }
          api.note = /KV_COOLDOWN/.test(e.message || "") ? "재응시 간격이 지나지 않아 이 결과는 저장하지 않았어요."
            : /KV_CLOSED/.test(e.message || "") ? "선생님이 테스트를 닫아 두어서 이 결과는 저장하지 않았어요."
            : "결과를 서버에 저장하지 못했어요. 이 기기에 두었다가 다음에 열 때 다시 저장해요.";
        }).then(saveNote);
      return rec;
    },

    loginButton(target) {
      const start = Date.now();
      (function draw() {
        if (!target || !target.isConnected) return;
        const gis = window.google?.accounts?.id;
        if (!gis) {
          if (Date.now() - start < 12000) return setTimeout(draw, 300);
          target.textContent = "구글 로그인 버튼을 불러오지 못했어요. 새로고침해 주세요.";
          return;
        }
        gis.initialize({client_id: GOOGLE_CLIENT_ID, callback: async response => {
          try {
            const r = await client().auth.signInWithIdToken({provider: "google", token: response.credential});
            if (r.error) throw r.error;
            api.boot();
          } catch (e) { home("로그인하지 못했어요. " + (e.message || e)); }
        }});
        gis.renderButton(target, {theme: "filled_blue", size: "large", text: "signin_with", locale: "ko", shape: "pill"});
      })();
    },
    async logout() {
      await client().auth.signOut();
      location.hash = "";
      location.reload();
    },

    async boot() {
      try {
        if (!window.supabase) throw new Error("supabase 라이브러리를 불러오지 못했어요.");
        const r = await client().auth.getSession();
        if (r.error) throw r.error;
        if (!r.data.session) return home();
        const email = low(r.data.session.user.email);
        const adm = await client().rpc("is_admin");
        if (adm.error) throw adm.error;
        api.admin = adm.data === true;
        api.email = email;
        await loadSettings();
        if (!/@smy\.ms\.kr$/.test(email) && !api.admin && !on(api.settings.allow_external)) {
          await client().auth.signOut();
          api.email = "";
          return home("학교 계정(@smy.ms.kr)으로 로그인해 주세요. 지금: " + email);
        }
        const pend = get(pendKey(), null);   // 지난번에 저장하지 못한 결과
        if (pend) { try { await send(pend); } catch (e) { if (refused(e)) set(pendKey(), null); } }
        await loadMine();
        route();
      } catch (e) {
        console.warn(e);
        api.email = "";
        render("error", `<section class="narrow"><div class="panel center"><h1>화면을 불러오지 못했어요</h1><p>잠시 뒤에 다시 시도해 주세요.</p><p class="muted">${esc(e.message || e)}</p><div class="actions">${btn("reload", "다시 시도", "primary")}</div></div></section>`);
      }
    }
  };
  return api;
})();
