/* MY Type Finder · 로그인 문 (Claude)
 * 다른 MYeVerse 앱과 같은 로그인: 같은 Supabase 프로젝트 + 같은 Google client ID.
 * 로그인해야 검사를 볼 수 있어요. 학교 계정(@smy.ms.kr)과 관리자만 들어올 수 있어요.
 * 진행 상황은 기기 localStorage, 끝낸 결과는 Supabase mtf_results 표에 저장해요 (supabase_mbti.sql).
 * 로그인되면 app.js의 window.MTF.start({ email, name }) 를 불러요. 관리자는 #/teacher 에서 결과를 봐요.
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
const client = () => sb || (sb = window.MTF_MOCK_CLIENT || window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } }));

function gate(html) {
  const g = $("#gate"), app = $("#app");
  if (app) app.hidden = true;
  g.hidden = false;
  g.innerHTML = `<div class="gate-card">
    <div class="gate-emoji" aria-hidden="true">🧩</div>
    <h2>MY Type Finder</h2>
    <p lang="ko">나의 성격유형 탐험 · 로그인한 학생만 할 수 있어요.</p>
    ${html}
  </div>`;
}

function showLogin(msg) {
  gate(`${msg ? `<p class="gate-msg" role="alert">${msg}</p>` : ""}
    <p class="gate-hint" lang="ko">학교 Google 계정(@smy.ms.kr)으로 로그인해 주세요.</p>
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

function whoBar(email, name) {
  let w = $("#who");
  if (!w) return;
  w.innerHTML = `<span class="who-name">${esc(name || email)}</span> <button type="button" class="who-out">로그아웃</button>`;
  w.querySelector(".who-out").addEventListener("click", signOut);
}

async function check() {
  if (!window.supabase && !window.MTF_MOCK_CLIENT) return gate(`<p class="gate-msg" role="alert">로그인 도구를 불러오지 못했어요. 새로고침해 주세요.</p>`);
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
  if (!SCHOOL.test(email) && !admin) {
    gate(`<p class="gate-msg" role="alert">${esc(email)} 계정으로는 들어올 수 없어요.<br>학교 계정(@smy.ms.kr)으로 다시 로그인해 주세요.</p>
      <button type="button" class="gate-out">다른 계정으로 로그인</button>`);
    $(".gate-out").addEventListener("click", signOut);
    return;
  }
  $("#gate").hidden = true;
  $("#gate").innerHTML = "";
  whoBar(email, name);
  if (admin) {
    const a = document.createElement("a");
    a.href = "#/teacher"; a.className = "who-teacher"; a.textContent = "교사";
    $("#who").prepend(a);
  }
  // 결과 저장: app.js 가 검사를 끝낼 때 불러요
  window.MTF_SAVE = async r => {
    const res = await client().from("mtf_results").insert({
      email, name: String(name || "").slice(0, 80), lang: r.lang, type: r.type, counts: r.counts, answers: r.answers
    });
    if (res.error) throw res.error;
  };
  let started = false;
  const route = () => {
    const teacher = admin && location.hash === "#/teacher";
    $("#teacher").hidden = !teacher;
    $("#app").hidden = teacher;
    if (teacher) return window.MTF_TEACHER.render(client());
    $("#teacher").innerHTML = "";
    if (!started) { started = true; window.MTF.start({ email, name, admin }); }
  };
  window.addEventListener("hashchange", route);
  route();
}

function boot() {
  if (!window.MTF || !window.MTF.start) return setTimeout(boot, 100);
  check().catch(e => { console.warn(e); showLogin("잠시 문제가 생겼어요. 다시 로그인해 주세요."); });
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
