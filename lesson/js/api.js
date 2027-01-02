/* MY Lesson Path (오늘의 수업) · 로그인과 서버 (Claude)
 * 다른 MYeVerse 앱과 같은 로그인: 같은 Supabase 프로젝트 + 같은 Google client ID.
 * 수업과 표시는 모두 서버 함수(tl_*, supabase_tl.sql)로만 읽고 써요. 화면은 window.TL_API 만 써요.
 */
(function () {
"use strict";
const GOOGLE_CLIENT_ID = "359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com";
const SB_URL = "https://jkxdhyvnrvsiokbbbjtu.supabase.co";
const SB_KEY = "sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF"; // 공개 키
let sb = null;
const client = () => sb || (sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } }));
const SAY = {
  TL_CLOSED: "아직 열리지 않았어요. 선생님께 물어봐 주세요.",
  TL_NONE: "이 수업을 찾을 수 없어요. 첫 화면에서 다시 들어와 주세요.",
  TL_BAD: "저장할 수 없는 내용이 있어요. 수업 이름과 활동을 확인해 주세요.",
  TL_FIRST: "먼저 활동을 열어 주세요.",
  TL_SOON: "활동을 연 지 3분이 지나야 직접 표시할 수 있어요.",
  TL_BUSY: "이 반에는 이미 열린 수업이 있어요.",
  TL_OLD: "지난 날의 수업은 다시 열 수 없어요. 복사해서 새로 열어 주세요.",
  TL_ADMIN: "교사만 볼 수 있어요."
};
async function rpc(name, args) {
  const r = await client().rpc(name, args);
  if (r.error) {
    const code = (String(r.error.message).match(/TL_[A-Z]+/) || [])[0];
    throw Object.assign(new Error(SAY[code] || "연결하지 못했어요. 인터넷을 확인하고 다시 해 주세요."), { code: code || "NET", cause: r.error });
  }
  return r.data;
}
window.TL_API = {
  /* 로그인되어 있으면 tl_home 결과, 아니면 null */
  async home() {
    if (!window.supabase) throw new Error("로그인 도구를 불러오지 못했어요. 새로고침해 주세요.");
    const s = await client().auth.getSession();
    if (!s.data || !s.data.session) return null;
    return rpc("tl_home", {});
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
  check: id => rpc("tl_check", { p_lesson: id }),
  open: (id, step) => rpc("tl_open", { p_lesson: id, p_step: step }),
  self: (id, step) => rpc("tl_self", { p_lesson: id, p_step: step }),
  teacher: {
    home: all => rpc("tl_t_home", { p_all: !!all }),
    old: () => rpc("tl_t_old", {}),
    lab: () => rpc("tl_t_lab", {}),
    save: p => rpc("tl_t_save", { p }),
    state: (id, to, force) => rpc("tl_t_state", { p_lesson: id, p_to: to, p_force: !!force }),
    remove: id => rpc("tl_t_remove", { p_lesson: id }),
    board: id => rpc("tl_t_board", { p_lesson: id }),
    wall: id => rpc("tl_t_wall", { p_lesson: id }),
    mark: (id, step, email, done) => rpc("tl_t_mark", { p_lesson: id, p_step: step, p_email: email, p_done: done }),
    show: on => rpc("tl_t_show", { p_open: on })
  }
};
})();
