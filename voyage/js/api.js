/* MY Word Voyage · 로그인과 서버 (Claude)
 * 다른 MYeVerse 앱과 같은 로그인: 같은 Supabase 프로젝트 + 같은 Google client ID. 기록은 서버 함수(wv_*)로만 남겨요.
 * 인터넷이 잠깐 끊겨도 공부가 이어지도록, 저장할 것을 이 기기에 줄 세워 두고(wv_q_…) 차례로 보내요. 두 번 보내도 서버에는 한 번만 남아요. */
(function () {
"use strict";
const GOOGLE_CLIENT_ID = "359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com";
const SB_URL = "https://jkxdhyvnrvsiokbbbjtu.supabase.co", SB_KEY = "sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF"; // 공개 키
const WV = window.WV, M = window.WV_MOCK || null;   // WV_MOCK 은 시험용 서버에만 있어요
let sb = null, st = null, busy = null, timer = 0, wait = 3000, startDay = "", subs = [], status = "ok";
const client = () => sb || (sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } }));
const SAY = { WV_CLOSED: "아직 열리지 않았어요. 선생님께 물어봐 주세요.", WV_PLAN: "계획을 저장하지 못했어요. 다시 골라 주세요.", WV_ADMIN: "교사만 볼 수 있어요.", WV_DAY: "날짜가 바뀌었어요. 새로고침해 주세요." };
async function rpc(name, args) {
  let r; try { r = M ? await M.rpc(name, args || {}) : await client().rpc(name, args); } catch (e) { r = { error: e }; }
  if (r.error) { const code = (String(r.error.message).match(/WV_[A-Z]+/) || [])[0]; throw Object.assign(new Error(SAY[code] || "연결하지 못했어요. 인터넷을 확인하고 다시 해 주세요."), { code: code || "NET", cause: r.error }); }
  return r.data;
}
const kst = () => new Date(Date.now() + 324e5).toISOString().slice(0, 10);
const qKey = () => "wv_q_" + (st ? st.uid : "x");
const load = () => { try { return JSON.parse(localStorage.getItem(qKey()) || "[]"); } catch (e) { return []; } };
const store = q => { try { q.length ? localStorage.setItem(qKey(), JSON.stringify(q)) : localStorage.removeItem(qKey()); } catch (e) {} };
const tell = s => { if (s !== status) { status = s; subs.forEach(f => { try { f(s); } catch (e) {} }); } };
/* 지난날에 못 보낸 기록은 오늘 목록으로 옮겨 보내요 */
const fresh = (q, today) => q.flatMap(o => o.d === today ? [o] : o.op === "open" ? [] : [{ d: today, op: "open", ids: o.items.filter(x => x.k !== "rev").map(x => x.id) }, { ...o, d: today }]);
function flush() {
  if (busy) return busy;
  clearTimeout(timer);
  return busy = (async () => {
    let q = load(); if (q.length) tell("saving");
    while (q.length) {
      const o = q[0]; let r;
      try { r = o.op === "open" ? await rpc("wv_open_day", { p_words: o.ids }) : await rpc("wv_save", { p_items: o.items, p_sec: o.sec }); }
      catch (e) {
        if (e.code === "WV_DAY" && !o.again) { q = load(); q.splice(0, 1, { d: o.d, op: "open", ids: (o.items || []).filter(x => x.k !== "rev").map(x => x.id) }, { ...o, again: 1 }); store(q); continue; }
        if (e.code === "NET" || e.code === "WV_CLOSED") { tell("offline"); timer = setTimeout(flush, wait); wait = Math.min(60000, wait * 2); return false; }
        console.warn("보내지 못해 건너뜀", e, o); r = null;
      }
      wait = 3000; q = load(); q.shift(); store(q);
      if (r && !q.length && st) { const day = o.op === "open" ? r : r.day; if (day && day.day === st.today) st.day = day; }   // 다 보냈으면 서버의 값으로 맞춰요
    }
    tell("ok"); return true;
  })().finally(() => { busy = null; });
}
const push = o => { const q = load(); q.push({ d: st.today, ...o }); store(q); return flush(); };
addEventListener("online", () => { wait = 3000; if (st) flush(); });
document.addEventListener("visibilitychange", () => { if (!document.hidden && st && load().length) { wait = 3000; flush(); } });

window.WV_API = {
  isMock: !!M,
  /* 로그인되어 있으면 상태(WV.state), 아니면 null. {can:false} 면 아직 열리지 않은 것 */
  async home() {
    if (M) { if (!M.user()) return null; }
    else { if (!window.supabase) throw new Error("로그인 도구를 불러오지 못했어요. 새로고침해 주세요."); const s = await client().auth.getSession(); if (!s.data || !s.data.session) return null; }
    let h = await rpc("wv_home"); if (!h) return null; if (!h.can) return h;
    st = WV.state(h); startDay = kst(); let q = load();
    if (q.length) {
      const late = q.some(o => o.d !== st.today); q = fresh(q, st.today);
      /* 지난날 기록이 오늘로 넘어와도 오늘의 새 단어는 그대로 나오게, 오늘 목록을 함께 열어요 */
      if (late && st.plan && !st.day && !WV.today(st).rest) { const had = q.flatMap(o => o.op === "open" ? o.ids : []); q.unshift({ d: st.today, op: "open", ids: [...new Set([...had, ...WV.planIds(st.plan).filter(i => !st.words.has(i) && !had.includes(i)).slice(0, st.plan.n)])] }); }
      store(q); if (await flush()) st = WV.state(await rpc("wv_home")); else for (const o of load()) o.op === "open" ? localOpen(o.ids) : WV.apply(st, o.items, o.sec); }
    return st;
  },
  /* 계획 저장. 오늘 아직 아무것도 안 했으면 오늘 목록도 새로 정해져요 → 저장한 뒤 home() 을 다시 불러요 */
  async savePlan(plan) { await flush(); const p = await rpc("wv_plan_save", { p_plan: plan }); if (st) st.plan = WV.fill(p); return p; },
  /* 오늘 시작하기 (WV.today(st).list), 또는 단어 더하기 (WV.more(st, n)). 화면에는 바로 반영돼요 */
  open(state, ids) { st = state; localOpen(ids); push({ op: "open", ids }); return st; },
  /* 푼 결과 저장: items = [{id, k:'new', miss} | {id, k:'rev', ok} | {id, k:'known'}], sec = 지난 저장 뒤로 공부한 초. 화면에는 바로 반영돼요 */
  save(state, items, sec = 0) { st = state; sec = Math.round(sec); WV.apply(st, items, sec); push({ op: "save", items, sec }); return st; },
  /* 저장 상태 알림: 'ok' 다 저장됨 | 'saving' 보내는 중 | 'offline' 연결을 기다리는 중 */
  onSync(f) { subs.push(f); f(status); return () => { subs = subs.filter(x => x !== f); }; },
  pending: () => load().length,
  /* 화면을 켜 둔 채 날짜가 바뀌었으면 true → 새로고침 */
  stale: () => !!startDay && !M && kst() !== startDay,
  /* Google 로그인 단추를 el 안에 그려요. 성공하면 ok(), 실패하면 fail(글) */
  loginButton(el, ok, fail) {
    if (M) return M.loginButton(el, ok);
    const bad = () => fail("로그인하지 못했어요. 다시 해 주세요.");
    (function draw() {
      if (!el.isConnected) return;
      if (!window.google || !google.accounts || !google.accounts.id) return setTimeout(draw, 300);
      google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: r => { client().auth.signInWithIdToken({ provider: "google", token: r.credential }).then(x => x.error ? bad() : ok()).catch(bad); } });
      google.accounts.id.renderButton(el, { theme: "filled_blue", size: "large", text: "signin_with", locale: "ko", shape: "pill" });
    })();
  },
  async signOut() {
    if (M) return M.signOut();
    try { await flush(); await client().auth.signOut(); } catch (e) { console.warn(e); }
    try { google.accounts.id.disableAutoSelect(); } catch (e) {}
    location.reload();
  },
  teacher: {
    list: (from, to) => rpc("wv_teacher", { p_from: from, p_to: to }),
    /* {plan, days, words} → 학생 화면과 같은 모양으로 */
    async student(email) { const r = await rpc("wv_teacher_student", { p_email: email }); return WV.state({ ...r, today: st.today, day: null }); },
    /* [{id, students, times, learners}] 많이 틀린 단어 */
    top: async (grade, cls, from) => (await rpc("wv_teacher_top", { p_grade: grade || null, p_class: cls || null, p_from: from || null })).map(a => ({ id: a[0], students: a[1], times: a[2], learners: a[3] })),
    async settings() { if (M) return M.settings(); const r = await client().from("wv_settings").select("key,value"); if (r.error) throw new Error("설정을 불러오지 못했어요."); return Object.fromEntries(r.data.map(x => [x.key, x.value])); },
    async saveSetting(key, value) { if (M) return M.saveSetting(key, value); const r = await client().from("wv_settings").upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: "key" }); if (r.error) throw new Error("저장하지 못했어요. 다시 해 주세요."); }
  }
};
function localOpen(ids) {
  if (!st.day) st.day = { day: st.today, goal: st.plan.n, words: [], new_n: 0, new_ok: 0, known_n: 0, rev_goal: Math.min(st.plan.rev, [...st.words.values()].filter(w => w.due && w.due <= st.today).length), rev_n: 0, rev_ok: 0, sec: 0, done: false };
  for (const i of ids) if (st.day.words.length < 150 && !st.day.words.includes(i) && !st.words.has(i)) st.day.words.push(i);
}
})();
