/* MY Planet · 로그인 문 (Claude)
 * 다른 MYeVerse 앱과 같은 로그인: 같은 Supabase 프로젝트 + 같은 Google client ID.
 * 학교 계정(@smy.ms.kr)과 관리자만 들어와요. 교사가 #/teacher 에서 "다른 계정 허용"을 켜면 다른 계정도 들어와요 (처음에는 꺼짐).
 * 꾸미기는 Supabase pl_avatars 표에 학생마다 1줄로 저장해요 (supabase_planet.sql).
 */
(function () {
"use strict";
const GOOGLE_CLIENT_ID = "359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com";
const SB_URL = "https://jkxdhyvnrvsiokbbbjtu.supabase.co";
const SB_KEY = "sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF"; // 공개 키
const ADMINS = ["tfellow@gmail.com", "tfellow@smy.ms.kr", "engwords@smy.ms.kr", "hist1026@gmail.com"];
const SCHOOL = /@smy\.ms\.kr$/;

const $ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let sb = null;
const client = () => sb || (sb = window.PL_MOCK_CLIENT || window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } }));

function gate(html) {
  $("#app").hidden = true;
  const g = $("#gate");
  g.hidden = false;
  g.innerHTML = `<div class="gate-card">
    <div class="gate-emoji" aria-hidden="true">🪐</div>
    <h2 lang="en">MY Planet</h2>
    <p>나만의 캐릭터를 골라 옷을 입히고 꾸며요.<br>로그인하면 꾸민 캐릭터가 저장돼요.</p>
    ${html}
  </div>`;
}

function showLogin(msg) {
  gate(`${msg ? `<p class="gate-msg" role="alert">${msg}</p>` : ""}
    <p>학교 Google 계정(@smy.ms.kr)으로 로그인해 주세요.</p>
    <div id="gsiBtn" class="gate-btn"></div>`);
  const el = $("#gsiBtn");
  (function draw() {
    if (!el.isConnected) return;
    if (!window.google || !google.accounts || !google.accounts.id) return setTimeout(draw, 300);
    google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: r => {
      client().auth.signInWithIdToken({ provider: "google", token: r.credential }).then(res => {
        if (res.error) return showLogin("로그인하지 못했어요: " + esc(res.error.message));
        check();
      });
    } });
    google.accounts.id.renderButton(el, { theme: "filled_blue", size: "large", text: "signin_with", locale: "ko", shape: "pill" });
  })();
}

async function signOut() {
  try { await client().auth.signOut(); } catch (e) { console.warn(e); }
  try { window.google && google.accounts && google.accounts.id.disableAutoSelect(); } catch (e) {}
  location.reload();
}

async function outsideAllowed() {
  try {
    const { data } = await client().from("pl_config").select("allow_outside").eq("id", 1).maybeSingle();
    return !!(data && data.allow_outside);
  } catch (e) { return false; }
}

async function check() {
  if (!window.supabase && !window.PL_MOCK_CLIENT) return gate(`<p class="gate-msg" role="alert">로그인 도구를 불러오지 못했어요. 새로고침해 주세요.</p>`);
  const { data } = await client().auth.getSession();
  const s = data && data.session;
  if (!s) return showLogin("");
  const email = String(s.user.email || "").toLowerCase();
  const meta = s.user.user_metadata || {};
  const name = meta.full_name || meta.name || email.split("@")[0];
  let admin = ADMINS.includes(email);
  if (!admin) {
    try { const a = await client().rpc("is_admin"); admin = !!a.data; } catch (e) { console.warn(e); }
  }
  if (!SCHOOL.test(email) && !admin && !(await outsideAllowed())) {
    gate(`<p class="gate-msg" role="alert">${esc(email)} 계정으로는 들어올 수 없어요.<br>학교 계정(@smy.ms.kr)으로 다시 로그인해 주세요.</p>
      <button type="button" class="gate-out">다른 계정으로 로그인</button>`);
    $(".gate-out").addEventListener("click", signOut);
    return;
  }
  $("#gate").hidden = true;
  $("#gate").innerHTML = "";
  const me = $("#me");
  me.innerHTML = `${admin ? `<a class="who-teacher" href="#/teacher">교사</a>` : ""}<span class="who-name">${esc(name)}</span> <button type="button" class="who-out">로그아웃</button>`;
  me.querySelector(".who-out").addEventListener("click", signOut);

  const call = async (f, a) => { const r = await client().rpc(f, a); if (r.error) throw r.error; return r.data; };
  const api = {
    async load() {
      const r = await client().from("pl_avatars").select("chr, wear").eq("user_id", s.user.id).maybeSingle();
      if (r.error) throw r.error;
      return r.data;
    },
    async save(look) {
      const r = await client().from("pl_avatars").upsert({ user_id: s.user.id, email, chr: look.chr, wear: look.wear }, { onConflict: "user_id" });
      if (r.error) throw r.error;
    },
    // 별과 상점 (supabase_stars.sql). home: 별·값·내 옷장, buy: 사기, bg: 행성 배경 고르기
    home: () => call("pl_home"),
    buy: (list, sum) => call("pl_buy", { p_list: list, p_sum: sum }),
    bg: id => call("pl_bg", { p_id: id }),
    light: (con, n) => call("pl_light", { p_con: con, p_n: n }), // 별자리의 다음 별 켜기 (n = 켜고 난 뒤의 수)
    sky: list => call("pl_sky", { p_list: list }) // 하늘에 띄울 별자리 고르기 (6개까지)
  };
  let started = false;
  const route = () => {
    const teacher = admin && location.hash === "#/teacher";
    $("#teacher").hidden = !teacher;
    if (teacher) { $("#app").hidden = true; return window.PL_TEACHER.render(client()); }
    $("#teacher").innerHTML = "";
    if (!started) { started = true; window.PL.start({ email, name, admin, api }); }
    else $("#app").hidden = false;
  };
  window.addEventListener("hashchange", route);
  route();
}

function boot() {
  if (!window.PL || !window.PL_TEACHER) return setTimeout(boot, 100);
  check().catch(e => { console.warn(e); showLogin("잠시 문제가 생겼어요. 다시 로그인해 주세요."); });
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
