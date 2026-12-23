/* 화면 디자인 고르기
 *  - 디자인은 모두 겉모습(CSS)만 바꿔요: app/designs/<id>/theme.css 를 MY Reading Passport 와 함께 써요. 화면 구조와 기능은 app.js · style.css 그대로예요.
 *  - 학생이 고른 디자인은 이 기기에 저장해요 (localStorage mkp_design, 독서 여권과 따로).
 *  - 고르지 않았으면 선생님이 정한 기본 디자인을 써요 (Supabase mv_layouts 'knowledge-theme', mkp_design_default 에 기억).
 *  - 첫 화면이 깜빡이지 않게 index.html 맨 위의 짧은 코드가 먼저 CSS를 불러와요. 디자인을 더하면 그쪽 목록도 같이 고쳐요.
 *  - app/designs/ 의 CSS를 고치면 두 앱의 버전 번호(?v=, ASSET_V)를 모두 올려요. 미리 보기 그림(thumb.webp)만 이 폴더 designs/ 에 있어요.
 */
(function () {
  "use strict";
  var F = "https://fonts.googleapis.com/css2?family=";
  var LIST = [
    { id: "base", name: "기본", note: "초록 여권", bar: "#17493d" },
    { id: "glass", name: "글라스", note: "맑은 아침 하늘", bar: "#8ccbf2" },
    { id: "bento", name: "벤토 미니멀", note: "깔끔한 네모 칸", bar: "#f7f7f2" },
    { id: "pop", name: "팝 스티커", note: "굵은 선, 쨍한 색", bar: "#fff8e7", font: F + "Archivo+Black&display=swap" },
    { id: "clay", name: "말랑 클레이", note: "폭신한 파스텔", bar: "#fffefb", font: F + "Jua&display=swap" },
    { id: "journal", name: "여행 다이어리", note: "종이와 우표", bar: "#f8efd9", font: F + "Gowun+Batang:wght@700&display=swap" },
    { id: "midnight", name: "미드나이트", note: "눈이 편한 어두운 화면", bar: "#0b1424", font: F + "Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&display=swap" }
  ];
  var MINE = "mkp_design", DEF = "mkp_design_default", CSS = "../../app/designs/";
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

  function extras(d) {
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.content = d.bar;
    if (d.font && !document.querySelector('link[data-dzfont="' + d.id + '"]')) {
      var l = document.createElement("link");
      l.rel = "stylesheet"; l.href = d.font; l.setAttribute("data-dzfont", d.id);
      document.head.appendChild(l);
    }
  }
  // 새 CSS를 다 받은 뒤에 바꿔서, 바뀌는 동안 꾸밈 없는 화면이 보이지 않게 해요. 못 받으면 지금 디자인을 그대로 둬요.
  var turn = 0;
  function apply(id) {
    var d = find(id) || LIST[0], t = ++turn;
    if ((root.getAttribute("data-design") || "base") === d.id) { extras(d); return Promise.resolve(true); }
    function swap(link) {
      var old = document.getElementById("designcss");
      if (d.id === "base") root.removeAttribute("data-design"); else root.setAttribute("data-design", d.id);
      if (old) old.remove();
      if (link) link.id = "designcss";
      extras(d);
    }
    if (d.id === "base") { swap(null); return Promise.resolve(true); }
    return new Promise(function (ok) {
      var l = document.createElement("link");
      l.rel = "stylesheet"; l.href = CSS + d.id + "/theme.css" + (V ? "?v=" + V : "");
      l.onload = function () { if (t === turn) swap(l); else l.remove(); ok(true); };
      l.onerror = function () { l.remove(); ok(false); };
      document.head.appendChild(l);
    });
  }

  function openPicker(say) {
    if (document.querySelector(".dz-ov")) return;
    var ov = document.createElement("div"), before = document.activeElement;
    ov.className = "overlay dz-ov";
    ov.innerHTML = '<div class="card wide" role="dialog" aria-modal="true" aria-labelledby="dzt"><h2 id="dzt">🎨 화면 디자인 고르기</h2>' +
      '<p class="muted">누르면 바로 바뀌어요. 이 기기의 다른 MY 앱에도 같은 디자인이 적용돼요. 메달과 기록은 그대로예요.</p><div class="dz-grid">' +
      LIST.map(function (d) {
        return '<button type="button" class="dz" data-dz="' + d.id + '"><img src="designs/' + d.id + '/thumb.webp' + (V ? "?v=" + V : "") + '" width="360" height="216" alt=""><b>' + d.name + "</b><small>" + d.note + '</small><i class="dz-tag"></i></button>';
      }).join("") + '</div><div class="dz-foot"><button type="button" class="btn" id="dzclose">완료</button><button type="button" class="btn ghost" id="dzreset">선생님 기본 디자인 쓰기</button></div></div>';
    function mark() {
      [].forEach.call(ov.querySelectorAll(".dz"), function (b) {
        var id = b.getAttribute("data-dz"), on = id === current();
        b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false");
        b.querySelector(".dz-tag").textContent = on ? "✓ 사용 중" : "";
      });
      ov.querySelector("#dzreset").hidden = !mine();
    }
    function pick(id) {
      var was = mine();
      share(id); mark();
      apply(current()).then(function (ok) {
        if (ok) return;
        share(was); mark(); apply(current());
        if (say) say("디자인을 불러오지 못했어요. 인터넷을 확인해 주세요.");
      });
    }
    function close() { document.removeEventListener("keydown", key); ov.remove(); if (before && before.isConnected) before.focus(); }
    function key(e) {
      if (e.key === "Escape") return close();
      if (e.key !== "Tab") return;
      var f = [].filter.call(ov.querySelectorAll("button"), function (b) { return !b.hidden; }), a = document.activeElement;
      if (e.shiftKey && a === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
    ov.onclick = function (e) {
      var b = e.target.closest && e.target.closest(".dz");
      if (b) return pick(b.getAttribute("data-dz"));
      if (e.target === ov || e.target.id === "dzclose") return close();
      if (e.target.id === "dzreset") pick("");
    };
    document.addEventListener("keydown", key);
    document.body.appendChild(ov); mark();
    ov.querySelector(".dz.on").focus();
  }

  window.MKP_DESIGN = {
    list: LIST, openPicker: openPicker, defaultId: def,
    // 선생님이 정한 기본 디자인을 서버에서 확인해요. 실패하면 지난번에 기억해 둔 값을 써요.
    sync: function (sb) {
      return sb.from("mv_layouts").select("data").eq("id", "knowledge-theme").maybeSingle().then(function (r) {
        if (r.error) return;
        var d = find(r.data && r.data.data && r.data.data.design);
        put(DEF, d ? d.id : "");
        return apply(current());
      }, function () {});
    },
    saveDefault: function (sb, id) { // 누구나 읽는 표라서 바꾼 사람의 이메일은 남기지 않아요
      return sb.from("mv_layouts").upsert(["passport-theme", "knowledge-theme", "arcade-theme"].map(function (r) { return { id: r, data: { design: id }, updated_at: new Date().toISOString() }; }), { onConflict: "id" }).then(function (r) {
        if (!r.error) { put(DEF, id); apply(current()); }
        return r;
      });
    }
  };
  extras(find(current()));
})();
