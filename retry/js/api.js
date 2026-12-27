/* MY Second Try · 로그인과 서버 (Claude)
 * 다른 MYeVerse 앱과 같은 로그인: 같은 Supabase 프로젝트 + 같은 Google client ID.
 * 기록은 모두 서버 함수(rt_*)로만 남겨요. 화면은 window.RT_API 만 써요.
 */
(function () {
"use strict";
const GOOGLE_CLIENT_ID = "359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com";
const SB_URL = "https://jkxdhyvnrvsiokbbbjtu.supabase.co";
const SB_KEY = "sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF"; // 공개 키
let sb = null;
const client = () => sb || (sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } }));
const SAY = {
  RT_CLOSED: "아직 열리지 않았어요. 선생님께 물어봐 주세요.",
  RT_TODAY: "이 문제는 오늘 이미 풀었어요. 다음에 다시 만나요.",
  RT_GONE: "이 문제는 이제 오답이 아니에요. 다음 문제로 넘어가요.",
  RT_ADMIN: "교사만 볼 수 있어요."
};
async function rpc(name, args) {
  const r = await client().rpc(name, args);
  if (r.error) {
    const code = (String(r.error.message).match(/RT_[A-Z]+/) || [])[0];
    throw Object.assign(new Error(SAY[code] || "연결하지 못했어요. 인터넷을 확인하고 다시 해 주세요."), { code: code || "NET", cause: r.error });
  }
  return r.data;
}
window.RT_API = {
  /* 로그인되어 있으면 rt_home 결과, 아니면 null */
  async home() {
    if (!window.supabase) throw new Error("로그인 도구를 불러오지 못했어요. 새로고침해 주세요.");
    const s = await client().auth.getSession();
    if (!s.data || !s.data.session) return null;
    return rpc("rt_home");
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
  play: (src, n) => rpc("rt_play", { p_src: src || null, p_n: n || null }),
  answer: (key, given) => rpc("rt_answer", { p_key: key, p_given: given }),
  list: src => rpc("rt_list", { p_src: src || null }),
  teacher: {
    list: (from, to) => rpc("rt_teacher", { p_from: from, p_to: to }),
    student: email => rpc("rt_teacher_student", { p_email: email }),
    top: (src, grade, cls) => rpc("rt_teacher_top", { p_src: src, p_grade: grade || null, p_class: cls || null }),
    async settings() {
      const r = await client().from("rt_settings").select("key,value");
      if (r.error) throw new Error("설정을 불러오지 못했어요.");
      return Object.fromEntries(r.data.map(x => [x.key, x.value]));
    },
    async saveSetting(key, value) {
      const r = await client().from("rt_settings").upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: "key" });
      if (r.error) throw new Error("저장하지 못했어요. 다시 해 주세요.");
    }
  }
};
})();
