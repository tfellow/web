/* MYeVerse 머리글 규칙 (모든 앱이 함께 써요)
 * - 머리글의 로고를 누르면 MYeVerse 첫 페이지(/web/)로 가요.
 * - 앱 이름(제목)을 누르면 그 앱의 첫 화면으로 가요.
 * - 머리글에 로고가 없는 앱은 앞에 작은 MYeVerse 로고를 붙여요.
 * 각 앱 페이지의 </body> 앞에 한 줄:  <script src="../assets/myeverse-brand.js" defer></script>
 * 실명·학번이 든 닉네임이던 학생에게는 새 닉네임을 정하는 창도 띄워요 (teacher/supabase_nickname.sql 의 nick_ask).
 * 로고를 붙이고 싶지 않은 페이지는 script 태그에 data-no-inject 를 써요.
 */
(function () {
  "use strict";
  if (window.__myeverseBrand) return;
  window.__myeverseBrand = true;
  var script = document.currentScript;
  var base;
  try { base = new URL("..", script.src).href; } catch (e) { return; }
  var HOME = base;                       // /web/ → 지금 첫 페이지로 이어져요
  var LOGO = base + "assets/myeverse/logo.svg";
  var noInject = script.hasAttribute("data-no-inject");
  var appStart = location.pathname;      // 해시(#/...)를 뺀 앱 첫 화면

  var HEADER = "header, .topbar, .top-navbar, .top, .app-header, .hd, .brand-area, .brand-wrap, .brand";
  var MARK = 'img[src*="myeverse/logo.svg"], .brand-mark, .brand-logo, .brand-crown, .brand-icon, .brand-emblem, .brand > .logo, .logo > .dot';
  var TITLE = ".brand-text, .brand-title, .brand-titles, .brand-sub-title, .brand > b, .logo > .txt, h1";
  var SKIP = ".cert, .cert-in, .card, dialog, .modal, .login, .auth-card, .pz-top, #my-apps-drawer, footer";

  function go(url) { return function (e) { e.preventDefault(); e.stopPropagation(); location.href = url; }; }
  function clickable(el, url, label) {
    el.setAttribute("data-mvb", "1");
    el.style.cursor = "pointer";
    if (!el.closest("a")) { el.setAttribute("role", "link"); el.tabIndex = 0; }
    el.title = label;
    el.addEventListener("click", go(url), true);
    el.addEventListener("keydown", function (e) { if (e.key === "Enter") go(url)(e); }, true);
  }
  function headerOf(el) { var h = el.closest(HEADER); return h && !el.closest(SKIP) ? h : null; }

  function run() {
    var marks = Array.prototype.filter.call(document.querySelectorAll(MARK), function (m) { return headerOf(m) && !m.hasAttribute("data-mvb") && !m.closest("[data-mvb]"); });
    marks.forEach(function (m) { clickable(m, HOME, "MYeVerse 첫 페이지"); });

    var titles = Array.prototype.filter.call(document.querySelectorAll(TITLE), function (t) {
      return headerOf(t) && !t.hasAttribute("data-mvb") && !t.closest("[data-mvb]") && !t.querySelector("[data-mvb]");
    });
    titles.forEach(function (t) {
      // 이미 앱 첫 화면으로 가는 링크·버튼 안에 있으면 그대로 둬요
      var a = t.closest("a[href], [onclick]");
      if (a && !a.matches("[data-mvb]")) {
        var href = a.getAttribute("href");
        if (a.hasAttribute("onclick") || href === "#/" || href === "#home" || href === "./" || href === "#") return;
      }
      clickable(t, appStart, "앱 첫 화면");
    });

    if (!noInject && !document.querySelector("[data-mvb-logo], " + MARK.split(", ").map(function (s) { return "header " + s + ", .topbar " + s + ", .top-navbar " + s; }).join(", "))) {
      var h = document.querySelector("header, .topbar, .top-navbar");
      if (h && !h.closest(SKIP)) {
        var a2 = document.createElement("a");
        a2.href = HOME; a2.setAttribute("data-mvb-logo", "1"); a2.setAttribute("data-mvb", "1");
        a2.title = "MYeVerse 첫 페이지"; a2.setAttribute("aria-label", "MYeVerse 첫 페이지");
        a2.style.cssText = "display:inline-flex;align-items:center;flex:none;margin-right:10px;vertical-align:middle";
        a2.innerHTML = '<img src="' + LOGO + '" alt="" width="34" height="34" style="width:34px;height:34px;display:block">';
        var anchor = h.querySelector(TITLE);
        var holder = anchor ? anchor.parentNode : h;
        holder.insertBefore(a2, anchor && anchor.parentNode === holder ? anchor : holder.firstChild);
      }
    }
  }

  var t = null;
  function soon() { clearTimeout(t); t = setTimeout(run, 120); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
  try { new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); } catch (e) {}

  /* ---------- 새 닉네임 정하기 안내 (해당 학생에게만) ---------- */
  var SB = "https://jkxdhyvnrvsiokbbbjtu.supabase.co", KEY = "sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF";
  var LS_OK = "myeverse.nick.ok", LS_LATER = "myeverse.nick.later", DAY = 864e5;
  function session() {
    try {
      var s = JSON.parse(localStorage.getItem("sb-jkxdhyvnrvsiokbbbjtu-auth-token") || "null");
      return s && s.access_token && s.user && s.expires_at * 1000 > Date.now() + 5000 ? s : null;
    } catch (e) { return null; }
  }
  function call(fn, body) {
    var s = session();
    if (!s) return Promise.reject(new Error("다시 로그인한 뒤에 바꿔 주세요."));
    return fetch(SB + "/rest/v1/rpc/" + fn, { method: "POST", body: JSON.stringify(body || {}),
      headers: { apikey: KEY, Authorization: "Bearer " + s.access_token, "Content-Type": "application/json" } })
      .then(function (r) { return r.text().then(function (t) { var j = t ? JSON.parse(t) : null; if (!r.ok) throw new Error((j && j.message) || "저장하지 못했어요."); return j; }); });
  }
  function askNick(again) {
    var s = session();
    if (!s) { if (again) setTimeout(function () { askNick(false); }, 12000); return; }   // 로그인이 새로 고쳐질 때까지 한 번 더 기다려요
    try {
      var ok = (localStorage.getItem(LS_OK) || "").split("|");
      if (ok[0] === s.user.id && Date.now() - ok[1] < 7 * DAY) return;
      if (Date.now() - (localStorage.getItem(LS_LATER) || 0) < 36e5) return;
    } catch (e) { return; }
    call("nick_ask").then(function (nick) {
      if (nick) return nickDialog(nick);
      try { localStorage.setItem(LS_OK, s.user.id + "|" + Date.now()); } catch (e) {}
    }).catch(function () {});
  }
  function nickDialog(nick) {
    var host = document.createElement("div"), root = host.attachShadow({ mode: "open" });
    root.innerHTML = '<style>:host{all:initial}*{box-sizing:border-box;font-family:Pretendard,"Noto Sans KR",sans-serif}' +
      'dialog{border:0;border-radius:20px;padding:24px;width:min(420px,calc(100vw - 32px));color:#2b2350;background:#fff;box-shadow:0 20px 60px #0006}dialog::backdrop{background:#1b1240b0}' +
      'h2{margin:0 0 8px;font-size:21px}p{margin:0 0 14px;font-size:15.5px;line-height:1.6;word-break:keep-all}b{color:#6a3fd0}' +
      'input{width:100%;font-size:18px;padding:12px 14px;border:2px solid #c9bdf0;border-radius:12px;color:#2b2350;background:#fff}input:focus{outline:0;border-color:#6a3fd0}' +
      '.e{color:#c0264a;font-size:14.5px;min-height:22px;margin:6px 2px}.r{display:flex;gap:8px;flex-wrap:wrap}' +
      'button{font-size:16px;font-weight:700;min-height:46px;padding:0 16px;border-radius:12px;border:2px solid #c9bdf0;background:#fff;color:#4b33a0;cursor:pointer}.m{background:#6a3fd0;border-color:#6a3fd0;color:#fff;flex:1}</style>' +
      '<dialog aria-labelledby="t"><h2 id="t">새 닉네임을 정해 주세요</h2><p>이제 닉네임에 이름이나 학번을 넣을 수 없어요. 그래서 우선 <b id="n"></b>(으)로 바꿔 두었어요. 마음에 드는 닉네임을 정해 보세요. MY 앱에서 모두 함께 써요.</p>' +
      '<input id="i" maxlength="12" placeholder="2~12글자" aria-label="새 닉네임" autocomplete="off"><div class="e" id="e" role="alert"></div>' +
      '<div class="r"><button class="m" id="s">저장</button><button id="k">지금 닉네임 쓰기</button><button id="l">나중에</button></div></dialog>';
    function $(id) { return root.getElementById(id); }
    var dlg = root.querySelector("dialog"), busy = false;
    $("n").textContent = nick;
    function later() { try { localStorage.setItem(LS_LATER, Date.now()); } catch (e) {} host.remove(); }
    function end(msg) {
      root.querySelector("h2").textContent = "좋아요!"; root.querySelector("p").textContent = msg;
      $("i").remove(); $("e").remove(); root.querySelector(".r").innerHTML = '<button class="m">확인</button>';
      root.querySelector(".m").onclick = function () { host.remove(); }; dlg.oncancel = function () { host.remove(); };
    }
    function send(p, msg) {
      if (busy) return; busy = true; $("e").textContent = "";
      p().then(function (r) { end(msg(r)); }).catch(function (x) { $("e").textContent = x.message; }).then(function () { busy = false; });
    }
    $("s").onclick = function () {
      if ($("i").value.trim().length < 2) { $("e").textContent = "2글자 이상 써 주세요."; return; }
      send(function () { return call("set_nickname", { p_nick: $("i").value }); }, function (r) { return "이제 닉네임은 " + r + "예요. 화면을 새로 열면 바뀌어 보여요."; });
    };
    $("k").onclick = function () { send(function () { return call("nick_keep"); }, function () { return "닉네임은 " + nick + " 그대로 쓸게요. 나중에 언제든 바꿀 수 있어요."; }); };
    $("l").onclick = later; dlg.oncancel = later;
    $("i").onkeydown = function (e) { e.stopPropagation(); if (e.key === "Enter" && !e.isComposing) $("s").click(); };
    document.body.appendChild(host); dlg.showModal();
  }
  setTimeout(function () { askNick(true); }, 2500);
})();
