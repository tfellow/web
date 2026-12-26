// MY Word Arcade — 랭킹 (#/rank). 이름은 서버(who_label)가 정해요: 학생에게는 닉네임만 와요.
(function () {
  "use strict";
  var WA = window.WA, $ = WA.$, $$ = WA.$$, esc = WA.esc, S = { game: "all", week: true }, seq = 0;
  WA.viewRank = function () {
    $("#main").innerHTML = '<div class="card"><h2>🏆 랭킹</h2><p class="muted small">게임마다 가장 높은 점수 하나만 세요. 전체는 게임별 최고 점수를 모두 더한 점수예요.</p>' +
      '<div class="chips" style="margin:10px 0"><button class="chip' + (S.week ? " on" : "") + '" data-w="1">최근 7일</button><button class="chip' + (S.week ? "" : " on") + '" data-w="">지금까지</button></div>' +
      '<label class="k" for="rg">게임</label> <select id="rg" class="rank-sel"><option value="all">전체 게임</option>' +
      WA.order.map(function (id) { return '<option value="' + id + '"' + (S.game === id ? " selected" : "") + ">" + esc(WA.games[id].name) + "</option>"; }).join("") +
      '</select><div id="rk" class="muted" style="margin-top:12px">불러오는 중…</div></div>';
    $$("[data-w]").forEach(function (b) { b.onclick = function () { S.week = !!b.dataset.w; WA.viewRank(); }; });
    $("#rg").onchange = function () { S.game = this.value; WA.viewRank(); };
    var my = ++seq;
    WA.rpc("wa_rank", { p_game: S.game, p_week: S.week }).then(function (d) {
      var el = $("#rk"); if (my !== seq || !el) return;
      var medal = ["", "🥇", "🥈", "🥉"];
      el.className = "";
      el.innerHTML = (d.me ? "<p>내 순위 <b>" + d.me.rank + "위</b> · " + WA.num(d.me.score) + '점 <span class="muted small">(' + d.n + "명 중)</span></p>" : "") +
        (d.top.length ? '<div class="tbl-wrap"><table class="tbl"><tr><th>순위</th><th>이름</th><th>점수</th><th>판</th></tr>' + d.top.map(function (r) {
          return "<tr" + (r.me ? ' class="rank-me"' : "") + "><td>" + (medal[r.rank] || r.rank) + "</td><td>" + '<mv-face nick="' + esc(r.name) + '" size="28"></mv-face>' + esc(r.name) + (r.me ? " (나)" : "") + "</td><td><b>" + WA.num(r.score) + "</b></td><td>" + r.plays + "</td></tr>";
        }).join("") + "</table></div>" : '<p class="center muted">아직 기록이 없어요. 첫 주인공이 되어 보세요!</p>');
    }).catch(function (e) { var el = $("#rk"); if (my === seq && el) { el.className = "err"; el.textContent = WA.errMsg(e); } });
  };
})();
