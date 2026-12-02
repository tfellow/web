/* MY Sentence Gym · 로그인 · 서버 저장 (Supabase)
 * 로그인·관리자 확인 방식은 MY Basic Steps(steps/app.js) · MY Word Arcade 와 같아요 (같은 프로젝트, 같은 Google client ID).
 *   sg_plays    : 게임 한 판 = 1행 → 교사 화면 · Teacher Hub · MY English Journey
 *   sg_progress : 학생 1명 = 1행 (오답 노트 · 게임별 최고 기록) → 다른 기기에서도 이어서
 *   sg_sets     : 선생님이 올린 문장 세트 (공개한 것만 학생에게 보여요)
 *   sg_settings : allow_external (학교 밖 계정 허용, 기본 끔)
 * 표가 없으면 supabase_sentence.sql 을 실행하라고 안내해요.
 */
(function () {
"use strict";
const SG = window.SG, { $, esc, LS } = SG;
const GOOGLE_CLIENT_ID = "359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com";
const SB_URL = "https://jkxdhyvnrvsiokbbbjtu.supabase.co";
const SB_KEY = "sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF"; // 공개 키

let sb = null;
const client = SG.client = () => sb || (sb = window.SG_MOCK_CLIENT || window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } }));
SG.settings = { allow_external: false };
SG.isTrue = v => v === true || v === "true";

/* ---------- 로그인 화면 ---------- */
function showLogin(msg, done) {
  $("#nav").classList.add("hidden");
  $("#who").innerHTML = "";
  $("#main").innerHTML = `<section class="card center login">
    <div class="big-emoji">🏋️</div>
    <h2>교과서 문장으로 하는 문장 운동</h2>
    <p class="muted">본문 · In Context 대화 · 문법 예문으로 하는 게임 9가지.<br>틀린 문장은 끝에 다시 나오고 <b>오답 노트</b>에 모여요.</p>
    ${msg ? `<p class="err">${esc(msg)}</p>` : ""}
    <div id="gsi" style="display:flex;justify-content:center;margin-top:12px"></div>
    <p class="muted small" style="margin-top:14px">학교 구글 계정(@smy.ms.kr)으로 로그인하세요. 한 번 로그인하면 다른 MYeVerse 앱도 이어서 열려요.</p>
  </section>`;
  (function draw() {
    if (!window.google || !google.accounts || !google.accounts.id) return setTimeout(draw, 300);
    google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: r => {
      client().auth.signInWithIdToken({ provider: "google", token: r.credential }).then(res => {
        if (res.error) return showLogin("로그인하지 못했어요: " + res.error.message, done);
        start().then(done);
      });
    } });
    google.accounts.id.renderButton($("#gsi"), { theme: "filled_blue", size: "large", text: "signin_with", locale: "ko", shape: "pill" });
  })();
}

/* ---------- 로그인 확인 → 기록 불러오기 ---------- */
const MISSING = /sg_|schema cache|does not exist|42P01|PGRST20[25]|permission denied/i;
async function start() {
  const { data } = await client().auth.getSession();
  const s = data.session;
  if (!s) return new Promise(done => showLogin("", done));
  SG.user.email = String(s.user.email || "").toLowerCase();
  SG.user.uid = s.user.id;
  try {
    const a = await client().rpc("is_admin");
    SG.user.admin = !!a.data;
    const st = await client().from("sg_settings").select("key,value");
    if (st.error) throw st.error;
    (st.data || []).forEach(k => SG.settings[k.key] = k.value);
    const school = /@smy\.ms\.kr$/.test(SG.user.email);
    if (!school && !SG.user.admin && !SG.isTrue(SG.settings.allow_external)) {
      const email = SG.user.email;
      await client().auth.signOut(); SG.user.email = "";
      return new Promise(done => showLogin("학교 계정(@smy.ms.kr)으로 로그인해 주세요. 지금: " + email, done));
    }
    const [prog, sets] = await Promise.all([
      client().from("sg_progress").select("data,updated_at").eq("user_id", SG.user.uid).maybeSingle(),
      client().from("sg_sets").select("id,title,lines,groups,published,sort,updated_at").order("sort").order("updated_at", { ascending: false })
    ]);
    if (prog.error) throw prog.error;
    if (sets.error) throw sets.error;
    mergeProgress(prog.data && prog.data.data);
    loadServerSets(sets.data || []);
  } catch (e) {
    console.warn(e);
    const setup = MISSING.test((e.message || "") + (e.code || ""));
    $("#main").innerHTML = SG.user.admin && setup
      ? `<section class="card"><h2>처음 한 번만 설정해 주세요 🛠️</h2><p>Supabase에 문장 체육관 표가 아직 없어요. <b>SQL Editor</b>에서 <code>sentence/supabase_sentence.sql</code> 내용을 붙여 넣고 <b>Run</b>을 눌러 주세요.</p><p class="muted small">${esc(e.message || "")}</p></section>`
      : setup ? `<section class="card center"><div class="big-emoji">🛠️</div><h2>곧 열려요</h2><p class="muted">선생님이 문장 체육관을 준비하고 있어요.</p></section>`
      : `<section class="card center"><h2>불러오지 못했어요</h2><p class="err">${esc(e.message || e)}</p><p class="muted small">인터넷 연결을 확인하고 새로고침해 주세요.</p></section>`;
    return false;
  }
  drawWho();
  flushPending();
  return true;
}
SG.auth = start;

function drawWho() {
  $("#who").innerHTML = `<button class="btn sm" id="out" title="${esc(SG.user.email)}">로그아웃</button>`;
  $("#out").onclick = () => client().auth.signOut().then(() => { location.hash = ""; location.reload(); });
  const t = document.querySelector('#nav a[data-r="teacher"]');
  if (t) t.classList.toggle("hidden", !SG.user.admin);
}

/* ---------- 오답 노트 · 최고 기록 (sg_progress) ---------- */
// 이 기기 기록이 서버보다 새것이고 아직 못 올렸으면 이 기기 것을 써요.
function mergeProgress(srv) {
  const loc = { wrong: LS.get(SG.ukey("wrong"), null), stats: LS.get(SG.ukey("stats"), null), t: LS.get(SG.ukey("t"), 0), synced: LS.get(SG.ukey("synced"), 0) };
  const useLocal = loc.t && loc.t !== loc.synced && (!srv || loc.t > (srv.t || 0));
  if (srv && !useLocal) {
    LS.set(SG.ukey("wrong"), srv.wrong || {}); LS.set(SG.ukey("stats"), srv.stats || {});
    LS.set(SG.ukey("t"), srv.t || 0); LS.set(SG.ukey("synced"), srv.t || 0);
  } else if (!srv && !loc.t) {
    // 처음 로그인: 로그인 전(이 기기)에 쌓인 오답 노트·기록을 내 계정으로 가져와요
    const w = LS.get("wrong", null), st = LS.get("stats", null);
    if (w && Object.keys(w).length) LS.set(SG.ukey("wrong"), w);
    if (st && Object.keys(st).length) LS.set(SG.ukey("stats"), st);
    if ((w && Object.keys(w).length) || (st && Object.keys(st).length)) SG.saveProgress();
  } else if (useLocal) SG.saveProgress();
}
let saveT = null, saveFail = false;
SG.saveProgress = () => {
  if (!SG.user.email) return;
  LS.set(SG.ukey("t"), Date.now());
  clearTimeout(saveT);
  saveT = setTimeout(pushProgress, 800);
};
function pushProgress() {
  const t = LS.get(SG.ukey("t"), Date.now());
  const data = { wrong: LS.get(SG.ukey("wrong"), {}), stats: LS.get(SG.ukey("stats"), {}), t };
  return client().from("sg_progress").upsert({ email: SG.user.email, data }, { onConflict: "user_id" }).then(r => {
    if (r.error) throw r.error;
    if (saveFail) SG.toast("기록을 다시 저장했어요.");
    saveFail = false; LS.set(SG.ukey("synced"), t);
  }).catch(e => { console.warn(e); if (!saveFail) SG.toast("오답 노트를 서버에 저장하지 못했어요. 이 기기에 두었다가 다시 저장해요.", 2800); saveFail = true; });
}

/* ---------- 게임 한 판 기록 (sg_plays) ---------- */
// 못 보낸 기록은 이 기기에 모아 두었다가 다음에 함께 보내요.
SG.record = r => {
  if (!SG.user.email) return;
  const p = SG.pickState();
  const set = p.set && SG.sets().find(s => s.id === p.set);
  const row = {
    email: SG.user.email, game: r.game, review: !!r.review,
    scope: (r.review ? "📕 오답 노트" : SG.rangeLabel(p)).slice(0, 120),
    set_id: !r.review && set ? String(set.id).slice(0, 60) : null,
    n: Math.min(300, Math.max(0, r.n | 0)), ok: Math.min(300, Math.max(0, r.ok | 0)),
    ms: Math.min(7200000, Math.max(0, Math.round(r.ms || 0))),
    misses: (r.misses || []).slice(0, 40).map(m => ({ id: String(m.id).slice(0, 80), en: String(m.en || "").slice(0, 200) })),
    at: Date.now()
  };
  const q = LS.get(SG.ukey("pending"), []); q.push(row); LS.set(SG.ukey("pending"), q.slice(-100));
  flushPending();
};
let flushing = false;
function flushPending() {
  if (flushing || !SG.user.email) return;
  const q = LS.get(SG.ukey("pending"), []);
  if (!q.length) return;
  flushing = true;
  const rows = q.map(({ at, ...x }) => x);
  client().from("sg_plays").insert(rows).then(r => {
    flushing = false;
    if (r.error) throw r.error;
    const now = LS.get(SG.ukey("pending"), []);
    LS.set(SG.ukey("pending"), now.slice(q.length));
    if (now.length > q.length) flushPending();
  }).catch(e => { flushing = false; console.warn(e); SG.toast("게임 기록을 서버에 보내지 못했어요. 다음 판이 끝나면 함께 보내요.", 2800); });
}

/* ---------- 선생님 문장 세트 (sg_sets) ---------- */
function loadServerSets(rows) {
  SG.serverSets = rows.map(r => ({ id: "s-" + r.id, sid: r.id, title: r.title, lines: Array.isArray(r.lines) ? r.lines : [], groups: Array.isArray(r.groups) ? r.groups : [], published: !!r.published, server: true, sort: r.sort || 0 }));
  SG.serverSets.forEach(s => SG.registerSet(s));
}
SG.reloadSets = async () => {
  const r = await client().from("sg_sets").select("id,title,lines,groups,published,sort,updated_at").order("sort").order("updated_at", { ascending: false });
  if (r.error) throw r.error;
  loadServerSets(r.data || []);
};
SG.saveServerSet = async (set) => {
  const row = { id: set.sid || Date.now().toString(36), title: set.title.slice(0, 60), lines: set.lines.slice(0, 200), groups: (set.groups || []).slice(0, 20), published: !!set.published };
  const r = await client().from("sg_sets").upsert(row, { onConflict: "id" });
  if (r.error) throw r.error;
  await SG.reloadSets();
  return "s-" + row.id;
};
SG.deleteServerSet = async (sid) => {
  const r = await client().from("sg_sets").delete().eq("id", sid);
  if (r.error) throw r.error;
  await SG.reloadSets();
};
SG.saveSetting = async (key, value) => {
  const r = await client().from("sg_settings").upsert({ key, value });
  if (r.error) throw r.error;
  SG.settings[key] = value;
};
})();
