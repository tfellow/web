/* MYeVerse 화면 테마 (여러 앱이 함께 써요)
 *  - 겉모습만 바꿔요: mv-theme.css. 화면 구조와 기능, 기록은 그대로예요.
 *  - 쓰는 앱: sentence · speaking · listening · steps · brainup. 테마가 먼저 있던 app · reading2/app · wordarcade 는 자기 design.js 를 쓰고, 고른 값만 서로 나눠요.
 *  - 한 앱에서 고르면 같은 기기의 다른 앱도 바뀌어요: 고른 값을 아래 KEYS 모두에 저장해요.
 *  - 고르지 않았으면 선생님이 정한 기본 테마를 써요 (mv_layouts 'passport-theme', 여권·Word Arcade 교사 설정에서 바꿔요).
 *  - 첫 페이지(myeverse)는 <html data-mvt-hub>: 첫 페이지 모습은 그대로 두고 앱 테마만 골라요. 지금 테마 이름은 [data-mvt-now]에 보여요.
 *  - 앱에 넣는 법: <head>에 mv-theme.css 와 짧은 코드, 단추에 data-mvtheme, 끝에 이 파일(defer).
 *  - 목록을 바꾸면 각 앱 index.html·guide.html 의 짧은 코드와 세 앱의 design.js 도 같이 고쳐요.
 */
(function () {
  "use strict";
  var F = "https://fonts.googleapis.com/css2?family=";
  var LIST = [
    { id: "base", name: "기본", note: "남색과 크림색", bar: "#f5f0e6" },
    { id: "glass", name: "글라스", note: "맑은 아침 하늘", bar: "#8ccbf2" },
    { id: "bento", name: "벤토 미니멀", note: "깔끔한 네모 칸", bar: "#f7f7f2" },
    { id: "pop", name: "팝 스티커", note: "굵은 선, 쨍한 색", bar: "#fff8e7", font: F + "Archivo+Black&display=swap" },
    { id: "clay", name: "말랑 클레이", note: "폭신한 파스텔", bar: "#fffefb", font: F + "Jua&display=swap" },
    { id: "journal", name: "여행 다이어리", note: "종이와 우표", bar: "#f8efd9", font: F + "Gowun+Batang:wght@700&display=swap" },
    { id: "midnight", name: "미드나이트", note: "눈이 편한 어두운 화면", bar: "#0b1424" }
  ];
  var KEYS = ["mv_design", "myrp_design", "mkp_design", "wa_design"], DEF = "mv_design_default";
  var REST = "https://jkxdhyvnrvsiokbbbjtu.supabase.co/rest/v1/mv_layouts?select=data&id=eq.passport-theme";
  var KEY = "sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF"; // 공개 키
  var me = document.currentScript, BASE = me ? me.src.replace(/[^\/]*$/, "") : "../assets/themes/", V = me ? (me.src.split("?v=")[1] || "") : "";
  var root = document.documentElement, HUB = root.hasAttribute("data-mvt-hub");

  function get(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function put(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  function find(id) { return LIST.filter(function (d) { return d.id === id; })[0]; }
  function mine() { for (var i = 0; i < KEYS.length; i++) { var d = find(get(KEYS[i])); if (d) return d.id; } return ""; }
  function def() { var d = find(get(DEF)); return d ? d.id : "base"; }
  function current() { return mine() || def(); }

  function apply() {
    var d = find(current());
    if (HUB) { [].forEach.call(document.querySelectorAll("[data-mvt-now]"), function (n) { n.textContent = d.name; }); return; }
    if (d.id === "base") root.removeAttribute("data-design"); else root.setAttribute("data-design", d.id);
    var m = document.querySelector('meta[name="theme-color"]');
    if (!m) { m = document.createElement("meta"); m.name = "theme-color"; document.head.appendChild(m); }
    m.content = d.bar;
    if (d.font && !document.querySelector('link[data-mvtf="' + d.id + '"]')) {
      var l = document.createElement("link"); l.rel = "stylesheet"; l.href = d.font; l.setAttribute("data-mvtf", d.id); document.head.appendChild(l);
    }
  }

  function openPicker() {
    if (document.querySelector(".mvt-ov")) return;
    var ov = document.createElement("div"), before = document.activeElement;
    ov.className = "mvt-ov";
    ov.innerHTML = '<div class="mvt-box" role="dialog" aria-modal="true" aria-labelledby="mvtT"><h2 id="mvtT">🎨 ' + (HUB ? "앱" : "화면") + ' 테마 고르기</h2>' +
      '<p>' + (HUB ? "첫 페이지는 그대로이고, 테마가 있는 앱을 열면 고른 모습으로 보여요. 점수와 기록은 그대로예요.<br><b>테마가 있는 앱</b> " + (root.getAttribute("data-mvt-hub") || "") : "누르면 바로 바뀌어요. 이 기기의 다른 MY 앱에도 같은 테마가 적용돼요. 점수와 기록은 그대로예요.") + '</p><div class="mvt-grid">' +
      LIST.map(function (d) {
        return '<button type="button" class="mvt" data-t="' + d.id + '"><img src="' + BASE + d.id + ".webp" + (V ? "?v=" + V : "") + '" width="360" height="216" alt=""><b>' + d.name + "</b><small>" + d.note + "</small><i></i></button>";
      }).join("") + '</div><div class="mvt-foot"><button type="button" class="btn navy" data-x="close">완료</button><button type="button" class="btn" data-x="reset">선생님 기본 테마 쓰기</button></div></div>';
    var reset = ov.querySelector('[data-x="reset"]');
    function mark() {
      [].forEach.call(ov.querySelectorAll(".mvt"), function (b) {
        var on = b.getAttribute("data-t") === current();
        b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false");
        b.querySelector("i").textContent = on ? "✓ 사용 중" : "";
      });
      reset.hidden = !mine();
    }
    function pick(id) { KEYS.forEach(function (k) { put(k, id); }); apply(); mark(); }
    function close() { document.removeEventListener("keydown", key, true); ov.remove(); if (before && before.isConnected) before.focus(); }
    function key(e) {
      e.stopPropagation(); // 열려 있는 동안 앱이 키보드에 반응하지 않게 해요
      if (e.key === "Escape") return close();
      if (e.key !== "Tab") return;
      var f = [].filter.call(ov.querySelectorAll("button"), function (b) { return !b.hidden; }), a = document.activeElement;
      if (e.shiftKey && a === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
    ov.onclick = function (e) {
      var b = e.target.closest(".mvt"), x = e.target.closest("[data-x]");
      if (b) return pick(b.getAttribute("data-t"));
      if (x && x === reset) { pick(""); return ov.querySelector(".mvt.on").focus(); }
      if (x || e.target === ov) close();
    };
    document.addEventListener("keydown", key, true);
    document.body.appendChild(ov); mark();
    ov.querySelector(".mvt.on").focus();
  }

  window.MV_THEME = { list: LIST, openPicker: openPicker, current: current };
  apply();
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("[data-mvtheme]")) openPicker(); });
  // 다른 탭의 앱에서 테마를 바꾸면 여기도 따라 바꿔요
  window.addEventListener("storage", function (e) { if (KEYS.indexOf(e.key) >= 0) apply(); });
  // 선생님이 정한 기본 테마 확인 (누구나 읽는 값). 실패하면 지난번에 기억한 값을 그대로 써요.
  if (window.fetch) fetch(REST, { headers: { apikey: KEY } }).then(function (r) { return r.ok ? r.json() : null; }).then(function (a) {
    if (!a) return;
    var d = find(a[0] && a[0].data && a[0].data.design);
    put(DEF, d ? d.id : ""); apply();
  }).catch(function () {});
})();
