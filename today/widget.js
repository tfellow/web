/* MY Today 첫 페이지 카드: <div id="mvToday"></div> 자리에 오늘의 명언·역사·단어를 짧게 보여 줘요.
 * 데이터는 today/data/MM.json (한국 시간 기준 오늘). 자세한 내용은 today/ 페이지에서 봐요. */
(function () {
  "use strict";
  var box = document.getElementById("mvToday");
  if (!box) return;
  var base = (document.currentScript && document.currentScript.src || "").replace(/widget\.js.*$/, "") || "../today/";
  var now = new Date(Date.now() + 9 * 3600e3), mm = String(now.getUTCMonth() + 1).padStart(2, "0"), dd = String(now.getUTCDate()).padStart(2, "0");
  var date = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var css = document.createElement("style");
  css.textContent = "#mvToday{margin-top:16px}.mvt{display:grid;grid-template-columns:auto 1fr auto;gap:10px 22px;align-items:center;background:#fff;border:1px solid #e3ddf7;border-radius:18px;padding:16px 22px;color:#1d1640;text-decoration:none;box-shadow:0 3px 12px rgba(86,68,203,.06)}" +
    ".mvt:hover{border-color:#5644cb}.mvt-date{display:grid;justify-items:start;gap:2px}.mvt-date b{font-size:12px;letter-spacing:1.5px;color:#5644cb}.mvt-date strong{font-size:19px;letter-spacing:-.4px}" +
    ".mvt-items{display:grid;gap:5px;font-size:15px;line-height:1.45;min-width:0}.mvt-items span{display:block;overflow:hidden;text-overflow:ellipsis}.mvt-items i{font-style:normal;margin-right:6px}.mvt-items em{color:#6b6590;font-style:normal;font-size:13px}" +
    ".mvt-word{font-weight:800;color:#5644cb}.mvt-go{font-weight:800;color:#5644cb;white-space:nowrap;font-size:14px}" +
    "@media(max-width:720px){.mvt{grid-template-columns:1fr;padding:14px 16px;gap:8px}.mvt-items{font-size:14px}}";
  document.head.appendChild(css);
  fetch(base + "data/" + mm + ".json?v=2").then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    var x = d && d[mm + "-" + dd];
    if (!x) return;
    var h = x.history && x.history[0], w = x.word;
    box.innerHTML = '<a class="mvt" href="' + base + '" aria-label="MY Today 오늘의 영어 열기">' +
      '<span class="mvt-date"><b>MY TODAY · 오늘의 영어</b><strong>' + esc(date) + '</strong></span>' +
      '<span class="mvt-items">' +
      (x.quote ? '<span><i>💬</i>“' + esc(x.quote.en) + '” <em>— ' + esc(x.quote.who) + '</em></span>' : "") +
      (h ? '<span><i>📜</i><b>' + esc(h.year) + '</b> ' + esc(h.en) + '</span>' : "") +
      (w ? '<span><i>🔤</i><span class="mvt-word" style="display:inline">' + esc(w.word) + '</span> — ' + esc(w.def) + '</span>' : "") +
      '</span><span class="mvt-go">더 보기 →</span></a>';
  }).catch(function () {});
})();
