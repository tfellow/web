/* 화면 테마 고르기 (MY Reading Passport 의 app/design.js 와 같은 방식)
 *  - 테마는 겉모습만 바꿔요: themes.css. 화면 구조와 기능은 그대로예요.
 *  - 학생이 고른 테마는 이 기기에 저장해요 (localStorage wa_design).
 *  - 고르지 않았으면 선생님이 정한 기본 테마를 써요 (Supabase mv_layouts 'arcade-theme', wa_design_default 에 기억).
 *  - 목록을 바꾸면 index.html·guide.html 맨 위의 짧은 코드와 themes.css 도 같이 고쳐요.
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
  var MINE = "wa_design", DEF = "wa_design_default", ROW = "arcade-theme", ROWS = ["passport-theme", "knowledge-theme", "arcade-theme"]; // 기본 테마는 모든 앱에 함께 저장해요
  var me = document.currentScript, V = me ? (me.src.split("?v=")[1] || "") : "";
  var root = document.documentElement;

  function get(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function put(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  // 한 앱에서 고르면 같은 기기의 다른 MY 앱도 같은 테마가 되게, 모두의 열쇠에 저장해요 (assets/themes/mv-theme.js 와 같은 목록)
  function share(v) { ["mv_design", "myrp_design", "mkp_design", "wa_design"].forEach(function (k) { put(k, v); }); }
  function find(id) { return LIST.filter(function (d) { return d.id === id; })[0]; }
  function mine() { var d = find(get(MINE)); return d ? d.id : ""; }
  function def() { var d = find(get(DEF)); return d ? d.id : "base"; }
  function current() { return mine() || def(); }

  function apply() {
    var d = find(current());
    if (d.id === "base") root.removeAttribute("data-design"); else root.setAttribute("data-design", d.id);
    var m = document.querySelector('meta[name="theme-color"]');
    if (!m) { m = document.createElement("meta"); m.name = "theme-color"; document.head.appendChild(m); }
    m.content = d.bar;
    if (d.font && !document.querySelector('link[data-dzf="' + d.id + '"]')) {
      var l = document.createElement("link"); l.rel = "stylesheet"; l.href = d.font; l.setAttribute("data-dzf", d.id); document.head.appendChild(l);
    }
  }

  function openPicker() {
    if (document.querySelector(".dz-ov")) return;
    var ov = document.createElement("div"), before = document.activeElement;
    ov.className = "overlay dz-ov";
    ov.innerHTML = '<div class="card" role="dialog" aria-modal="true" aria-labelledby="dzt"><h2 id="dzt">🎨 화면 테마 고르기</h2>' +
      '<p class="muted small">누르면 바로 바뀌어요. 이 기기의 다른 MY 앱에도 같은 테마가 적용돼요. 점수와 기록은 그대로예요.</p><div class="dz-grid">' +
      LIST.map(function (d) {
        return '<button type="button" class="dz" data-dz="' + d.id + '"><img src="themes/' + d.id + '.webp' + (V ? "?v=" + V : "") + '" width="360" height="216" alt=""><b>' + d.name + "</b><small>" + d.note + '</small><i class="dz-tag"></i></button>';
      }).join("") + '</div><div class="row-btns"><button type="button" class="btn navy" id="dzclose">완료</button><button type="button" class="btn" id="dzreset">선생님 기본 테마 쓰기</button></div></div>';
    function mark() {
      [].forEach.call(ov.querySelectorAll(".dz"), function (b) {
        var on = b.getAttribute("data-dz") === current();
        b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false");
        b.querySelector(".dz-tag").textContent = on ? "✓ 사용 중" : "";
      });
      ov.querySelector("#dzreset").classList.toggle("hidden", !mine());
    }
    function pick(id) { share(id); apply(); mark(); }
    function close() { document.removeEventListener("keydown", key, true); ov.remove(); if (before && before.isConnected) before.focus(); }
    function key(e) {
      e.stopPropagation(); // 열려 있는 동안 게임이 키보드에 반응하지 않게 해요
      if (e.key === "Escape") return close();
      if (e.key !== "Tab") return;
      var f = [].filter.call(ov.querySelectorAll("button"), function (b) { return !b.classList.contains("hidden"); }), a = document.activeElement;
      if (e.shiftKey && a === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
    ov.onclick = function (e) {
      var b = e.target.closest(".dz");
      if (b) return pick(b.getAttribute("data-dz"));
      if (e.target === ov || e.target.id === "dzclose") return close();
      if (e.target.id === "dzreset") pick("");
    };
    document.addEventListener("keydown", key, true);
    document.body.appendChild(ov); mark();
    ov.querySelector(".dz.on").focus();
  }

  window.WA_DESIGN = {
    list: LIST, openPicker: openPicker, defaultId: def,
    // 선생님이 정한 기본 테마를 서버에서 확인해요. 실패하면 지난번에 기억해 둔 값을 써요.
    sync: function (sb) {
      return sb.from("mv_layouts").select("data").eq("id", ROW).then(function (r) {
        if (r.error) return;
        var x = r.data && r.data[0], d = find(x && x.data && x.data.design);
        put(DEF, d ? d.id : ""); apply();
      }).then(null, function () {});
    },
    saveDefault: function (sb, id) { // 누구나 읽는 표라서 바꾼 사람의 이메일은 남기지 않아요
      return sb.from("mv_layouts").upsert(ROWS.map(function (r) { return { id: r, data: { design: id }, updated_at: new Date().toISOString() }; }), { onConflict: "id" }).then(function (r) {
        if (r.error) throw r.error;
        put(DEF, id); apply();
      });
    }
  };
  apply();
  var b = document.getElementById("designbtn"); if (b) b.onclick = openPicker;
})();
