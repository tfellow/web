/* MY Daily · 로그인과 서버 (Claude)
 * 다른 MYeVerse 앱과 같은 로그인: 같은 Supabase 프로젝트 + 같은 Google client ID.
 * 기록은 모두 서버 함수(md_*)로만 남겨요. 화면은 window.MD_API 만 써요.
 */
(function () {
"use strict";
const GOOGLE_CLIENT_ID = "359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com";
const SB_URL = "https://jkxdhyvnrvsiokbbbjtu.supabase.co";
const SB_KEY = "sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF"; // 공개 키
let sb = null;
const client = () => sb || (sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } }));
const SAY = {
  MD_CLOSED: "아직 열리지 않았어요. 선생님께 물어봐 주세요.", MD_TOO_SOON: "연 지 3분이 지나면 누를 수 있어요.", MD_OPEN_FIRST: "먼저 앱을 열어 주세요.",
  MD_STARS: "별이 조금 모자라요.", MD_OWNED: "이미 받은 물건이에요.", MD_ADMIN: "교사만 볼 수 있어요."
};
async function rpc(name, args) {
  const r = await client().rpc(name, args);
  if (r.error) {
    const code = (String(r.error.message).match(/MD_[A-Z_]+/) || [])[0];
    throw Object.assign(new Error(SAY[code] || "저장하지 못했어요. 인터넷을 확인하고 다시 해 주세요."), { code: code || "NET", cause: r.error });
  }
  return r.data;
}
async function put(table, row, key) {
  const r = await client().from(table).upsert(row, { onConflict: key });
  if (r.error) throw new Error("저장하지 못했어요. 다시 해 주세요.");
}
window.MD_API = {
  /* 로그인되어 있으면 md_home 결과, 아니면 null */
  async home() {
    if (!window.supabase) throw new Error("로그인 도구를 불러오지 못했어요. 새로고침해 주세요.");
    const s = await client().auth.getSession();
    if (!s.data || !s.data.session) return null;
    return rpc("md_home");
  },
  /* Google 로그인 단추를 el 안에 그려요. 성공하면 ok(), 실패하면 fail(글) */
  loginButton(el, ok, fail) {
    (function draw() {
      if (!el.isConnected) return;
      if (!window.google || !google.accounts || !google.accounts.id) return setTimeout(draw, 300);
      google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: r => {
        client().auth.signInWithIdToken({ provider: "google", token: r.credential })
          .then(x => x.error ? fail("로그인하지 못했어요. 다시 해 주세요.") : ok()).catch(() => fail("로그인하지 못했어요. 다시 해 주세요."));
      } });
      google.accounts.id.renderButton(el, { theme: "filled_blue", size: "large", text: "signin_with", locale: "ko", shape: "pill" });
    })();
  },
  async signOut() {
    try { await client().auth.signOut(); } catch (e) { console.warn(e); }
    try { google.accounts.id.disableAutoSelect(); } catch (e) {}
    location.reload();
  },
  start: (level, plan) => rpc("md_start", { p_level: level, p_plan: plan }),
  preview: level => rpc("md_preview", { p_level: level }), // 교사만: 수준별 화면 보기
  pick: key => rpc("md_pick", { p_key: key }),
  done: (key, again) => rpc("md_done", { p_key: key, p_again: again || null }),
  open: key => rpc("md_open", { p_key: key }),
  check: () => rpc("md_check"),
  self: key => rpc("md_self", { p_key: key }),
  recapQ: () => rpc("md_recap_q"),
  recapA: (key, no, choice) => rpc("md_recap_a", { p_key: key, p_no: no, p_choice: choice }),
  setMe: (goal, equip) => rpc("md_me_set", { p_goal: goal || null, p_equip: equip || null }),
  buy: item => rpc("md_buy", { p_item: item }),
  teacher: {
    list: (from, to) => rpc("md_teacher", { p_from: from, p_to: to }),
    async settings() {
      const r = await client().from("md_settings").select("key,value");
      if (r.error) throw new Error("설정을 불러오지 못했어요.");
      return Object.fromEntries(r.data.map(x => [x.key, x.value]));
    },
    saveSetting: (key, value) => put("md_settings", { key, value, updated_at: new Date().toISOString() }, "key"),
    async setLevel(email, level) {
      if (level) return put("md_levels", { email: email.toLowerCase(), level, updated_at: new Date().toISOString() }, "email");
      const r = await client().from("md_levels").delete().eq("email", email.toLowerCase());
      if (r.error) throw new Error("저장하지 못했어요. 다시 해 주세요.");
    }
  }
};
})();
