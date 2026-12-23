// MY Word Arcade — 단어와 퍼즐 게임
(function () {
  "use strict";
  var WA = window.WA, $ = WA.$, $$ = WA.$$, esc = WA.esc, shuffle = WA.shuffle;
  function reg(id, g) { g.id = id; WA.games[id] = g; WA.order.push(id); }
  function valid(x) { return !!(WA.norm(WA.main(x)) && meanings(x).length); }
  function single(x) { return valid(x) && /^[a-z]{3,14}$/i.test(WA.main(x)) && !/^(.)\1+$/i.test(WA.main(x)); }
  function puzzle(x) { return valid(x) && /^[a-z]{4,7}$/i.test(WA.main(x)); }
  function distinct(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function uniqueWords(list) {
    var seen = Object.create(null);
    return list.filter(function (item) {
      var key = WA.norm(WA.main(item.x || item));
      if (seen[key]) return false;
      seen[key] = true;
      return true;
    });
  }
  var meanings = WA.meanings;
  function names(x) { return WA.answers(x).map(WA.norm); }
  function overlap(a, b) { return a.some(function (s) { return b.indexOf(s) >= 0; }); }
  function accepts(ctx, x, input) {
    var s = WA.norm(input);
    return !!s && ctx.all.some(function (y) {
      return names(y).indexOf(s) >= 0 && (x === y || overlap(meanings(x), meanings(y)));
    });
  }
  function definition(x) {
    var d = WA.def(x).replace(/[’‘]/g, "'");
    WA.answers(x).forEach(function (s) {
      var pattern = s.replace(/[’‘]/g, "'").replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
      d = d.replace(new RegExp("(^|[^a-z])" + pattern + "(?=[^a-z]|$)", "ig"), "$1____");
    });
    return d.trim();
  }
  function defined(x) { return valid(x) && /[a-z]/i.test(definition(x)); }
  function unavailable(ctx, reason) {
    ctx.el.innerHTML = '<div class="card center"><p>' + esc(reason) +
      '</p><a class="btn navy" href="#/' + (ctx.review ? "review" : "") + '">돌아가기</a></div>';
  }
  function supplement() { WA.toast("부족한 단어는 단어장 전체에서 채웠어요."); }
  function ordered(ctx, filter) {
    return shuffle(ctx.pool.filter(filter)).concat(shuffle(ctx.all.filter(function (x) {
      return ctx.pool.indexOf(x) < 0 && filter(x);
    })));
  }

  // 첫 제출만 기록해요. 화면이 바뀌면 이전 입력과 예약 작업을 함께 해제해요.
  function session(ctx, g) {
    var start = Date.now(), closed = false, timer, handler, streak = 0, best = 0, points = 0, hints = 0;
    var words = [], seen = Object.create(null);
    function cleanup() {
      clearTimeout(timer);
      if (handler) document.removeEventListener("keydown", handler);
      handler = null;
    }
    WA.onLeave(function () { closed = true; cleanup(); });
    function end() {
      if (closed) return;
      closed = true;
      cleanup();
      var okN = words.filter(function (w) { return w.ok; }).length;
      ctx.done({ score: score(), ms: Date.now() - start, hints: hints, n: words.length, ok: okN,
        words: g.id === "connect" ? words.filter(function (w) { return w.ok; }) : words,
        extra: { bestStreak: best }, kpis: [["최고 연속 정답", best + "번"], ["힌트", hints + "번"]] });
    }
    function score() { return Math.max(0, points - 3 * hints); }
    function refresh() { $("#g2score").textContent = score(); }
    function record(x, ok) {
      if (closed) return;
      if (seen[x.w]) return;
      if (!ok) streak = 0;
      seen[x.w] = true;
      words.push({ w: x.w, ok: !!ok });
      if (ok) { points += 10 + Math.min(5, streak++); best = Math.max(best, streak); }
      refresh();
    }
    function render(label, html) {
      if (closed) return;
      cleanup();
      ctx.el.innerHTML = WA.bar(ctx, g, '<span class="s">⭐ <b id="g2score">' + score() + '</b></span>') +
        '<div class="stage g2"><p class="center muted small">' + esc(label) + '</p>' + html +
        '<div class="fb" role="status" id="g2msg"></div></div>';
      WA.bindQuit(ctx, end);
    }
    function keys(fn) {
      handler = function (e) {
        if (closed || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
        if (fn(e.key.toLowerCase())) e.preventDefault();
      };
      document.addEventListener("keydown", handler);
    }
    function after(fn, ms) {
      cleanup();
      timer = setTimeout(function () { if (!closed) fn(); }, ms);
    }
    function hint() { hints++; refresh(); }
    function message(s, ok) {
      var el = $("#g2msg");
      el.className = "fb " + (ok ? "ok" : "bad");
      el.textContent = s;
    }
    return { end: end, record: record, render: render, keys: keys, after: after, hint: hint, message: message };
  }
  function prompt(s) { return '<div class="prompt"><div class="ko">' + esc(s) + '</div></div>'; }
  function button(id, s, style) { return '<button class="btn ' + (style || "") + '" id="' + id + '">' + esc(s) + '</button>'; }
  function row(html) { return '<div class="row-btns c">' + html + '</div>'; }
  function sound() { return WA.canSpeak() ? button("g2sound", "🔊 듣기 −3점") : ""; }
  function bindSound(r, x) {
    if ($("#g2sound")) $("#g2sound").onclick = function () { r.hint(); WA.say(WA.main(x)); };
  }
  function form(label) {
    return '<form class="ans" autocomplete="off"><input aria-label="' + esc(label) + '" placeholder="' + esc(label) +
      '" autocapitalize="off" autocorrect="off" spellcheck="false" lang="en"><button class="btn navy">확인</button></form>';
  }

  // 단어장에 같은 표제어가 여러 뜻으로 실린 경우도 보기에서 제외해요.
  function candidates(ctx, filter, useDef) {
    var byName = Object.create(null), byMeaning = Object.create(null);
    var list = ordered(ctx, filter).map(function (x) {
      var a = names(x), b = meanings(x);
      if (useDef) b.push("def:" + WA.low(definition(x)));
      a.forEach(function (s) { byName[s] = (byName[s] || []).concat(b); });
      b.forEach(function (s) { byMeaning[s] = (byMeaning[s] || []).concat(a); });
      return { x: x, a: a, b: b };
    });
    list.forEach(function (v) {
      v.allB = v.a.reduce(function (a, s) { return a.concat(byName[s]); }, []);
      v.allA = v.b.reduce(function (a, s) { return a.concat(byMeaning[s]); }, []);
    });
    return list;
  }
  function compatible(v, w) {
    return !WA.near(v.x, w.x) && !overlap(v.allA, w.a) && !overlap(v.allB, w.b) &&
      !overlap(w.allA, v.a) && !overlap(w.allB, v.b);
  }
  function build(list, n, chosen, from) {
    if (chosen.length === n) return chosen;
    for (var i = from; i <= list.length - (n - chosen.length); i++) {
      var v = list[i];
      if (chosen.every(function (w) { return compatible(v, w); })) {
        var found = build(list, n, chosen.concat(v), i + 1);
        if (found) return found;
      }
    }
    return null;
  }
  function quiz(ctx) {
    var g = this, ox = g.id === "ox", def = g.id === "define";
    var reverse = g.id === "wordpick" || (def && ctx.mode === "word");
    var key = reverse ? WA.main : def ? definition : WA.ko;
    var pool = candidates(ctx, g.filter, def), questions = [], filled = false;
    var local = pool.filter(function (o) { return ctx.pool.indexOf(o.x) >= 0; });
    var extra = pool.slice(local.length);
    uniqueWords(local).some(function (v) {
      var options = build(shuffle(local).concat(extra), ox ? 2 : 4, [v], 0);
      if (options) {
        if (options.some(function (o) { return ctx.pool.indexOf(o.x) < 0; })) filled = true;
        questions.push({ x: v.x, options: options.map(function (o) { return o.x; }) });
      }
      return questions.length >= ctx.count;
    });
    if (!questions.length) return unavailable(ctx, "뜻과 단어가 겹치지 않는 보기가 부족해요.");
    if (filled) supplement();
    var r = session(ctx, g), i = 0;
    var parity = Math.random() < 0.5 ? 0 : 1;
    var truths = shuffle(questions.map(function (_, j) { return j % 2 === parity; }));
    function show() {
      if (i === questions.length) return r.end();
      var q = questions[i], x = q.x, locked = false;
      var choices = ox ? ["O", "X"] : shuffle(q.options);
      var correct = ox ? (truths[i] ? 0 : 1) : choices.indexOf(x);
      var title = reverse ? (def ? definition(x) : WA.ko(x)) : WA.main(x);
      r.render((i + 1) + " / " + questions.length + " · " + (ox ? "뜻이 맞으면 O를 눌러요" : "보기 번호 1~4로도 골라요"),
        prompt(title) + (ox ? prompt(WA.ko(q.options[correct])) : "") +
        '<div class="choices">' + choices.map(function (o, j) {
          return '<button class="choice">' + (ox ? o : '<small>' + (j + 1) + '</small> ' + esc(key(o))) + '</button>';
        }).join("") + '</div>' + (reverse ? row(sound()) : ""));
      bindSound(r, x);
      var buttons = $$(".g2 .choice");
      function answer(j) {
        if (locked) return;
        locked = true;
        buttons[correct].classList.add("ok");
        if (j !== correct) buttons[j].classList.add("bad");
        $$(".g2 button").forEach(function (b) { b.disabled = true; });
        r.record(x, j === correct);
        r.message(WA.main(x) + " · " + WA.ko(x), j === correct);
        WA.say(WA.main(x));
        i++;
        r.after(show, j === correct ? 950 : 1900);
      }
      buttons.forEach(function (b, j) { b.onclick = function () { answer(j); }; });
      r.keys(function (s) {
        var j = (ox ? ["o", "x"] : ["1", "2", "3", "4"]).indexOf(s);
        if (j >= 0) { answer(j); return true; }
      });
    }
    show();
  }
  reg("meaning", { icon: "💡", name: "뜻 고르기", desc: "영어 단어에 맞는 뜻을 골라요", min: 1, filter: valid, start: quiz });
  reg("wordpick", { icon: "🔎", name: "단어 찾기", desc: "뜻을 보고 영어 단어를 찾아요", min: 1, filter: valid, start: quiz });
  reg("define", { icon: "📖", name: "영영풀이 퀴즈", desc: "단어와 영어 풀이를 연결해요", min: 1, filter: defined,
    modes: [["word", "풀이 보고 단어"], ["def", "단어 보고 풀이"]], start: quiz });
  reg("ox", { icon: "⭕", name: "O/X 퀴즈", desc: "단어와 뜻이 맞는지 판단해요", min: 1, filter: valid, start: quiz });

  function typing(ctx) {
    var g = this, tiles = g.id === "anagram", r = session(ctx, g);
    var queue = uniqueWords(shuffle(ctx.pool.filter(g.filter))).slice(0, ctx.count).map(function (x) { return { x: x }; });
    var i = 0;
    function show() {
      if (i === queue.length) return r.end();
      var q = queue[i], x = q.x, locked = false, letters = WA.letters(x), used = [];
      var mixed = shuffle(letters.split(""));
      if (mixed.join("") === letters) mixed.push(mixed.shift());
      r.render((i + 1) + " / " + queue.length + (q.retry ? " · 한 번 더 도전해요" : ""),
        prompt(WA.ko(x)) + (tiles ? '<div class="g2entry"></div>' +
          row(mixed.map(function (c) { return '<button class="btn tile">' + esc(c) + '</button>'; }).join("")) +
          row(button("undo", "한 글자 지우기") + button("check", "확인", "navy")) : form("영어 단어를 써요")) +
        row(button("first", "첫 글자 −3점") + sound() + button("skip", "모르겠어요")));
      bindSound(r, x);
      $("#first").onclick = function () { r.hint(); this.disabled = true; this.textContent = "첫 글자 · " + WA.main(x)[0]; };
      $("#skip").onclick = function () { submit(""); };
      function submit(s) {
        if (locked) return;
        locked = true;
        var ok = accepts(ctx, x, s);
        r.record(x, ok);
        if (!ok && !tiles && !q.retry) queue.push({ x: x, retry: true });
        r.message((ok ? "맞았어요! " : "정답: ") + x.w, ok);
        WA.say(WA.main(x));
        $$(".g2 button, .g2 input").forEach(function (b) { b.disabled = true; });
        i++;
        r.after(show, ok ? 950 : 1900);
      }
      if (!tiles) {
        var input = $(".g2 input");
        input.focus();
        $(".g2 form").onsubmit = function (e) { e.preventDefault(); if (input.value.trim()) submit(input.value); };
        return;
      }
      var buttons = $$(".tile");
      function value() { return used.map(function (j) { return mixed[j]; }).join(""); }
      function update() {
        $(".g2entry").textContent = value() + new Array(letters.length - used.length + 1).join("_");
        $("#undo").disabled = !used.length;
        $("#check").disabled = used.length !== letters.length;
      }
      buttons.forEach(function (b, j) { b.onclick = function () { used.push(j); b.disabled = true; update(); }; });
      $("#undo").onclick = function () { buttons[used.pop()].disabled = false; update(); };
      $("#check").onclick = function () { submit(value()); };
      r.keys(function (s) {
        if (s === "backspace") $("#undo").click();
        else if (s === "enter") $("#check").click();
        else if (/^[a-z]$/.test(s)) buttons.some(function (b, j) {
          if (!b.disabled && mixed[j] === s) { b.click(); return true; }
        });
        else return false;
        return true;
      });
      update();
    }
    show();
  }
  reg("write", { icon: "📝", name: "철자 쓰기", desc: "뜻을 보고 단어를 직접 써요", min: 1, filter: valid, start: typing });
  reg("anagram", { icon: "🔠", name: "철자 조립", desc: "글자 타일이나 키보드로 단어를 만들어요", min: 1, filter: single, start: typing });

  reg("memory", { icon: "🧠", name: "메모리 카드", desc: "카드를 뒤집어 여섯 쌍을 찾아요", min: 1, filter: valid,
    start: function (ctx) {
      var pairs = build(candidates(ctx, valid), 6, [], 0);
      if (!pairs) return unavailable(ctx, "서로 다른 단어와 뜻이 여섯 쌍 필요해요.");
      var cards = [], open = [], opened = {}, left = 6, r = session(ctx, this);
      if (pairs.some(function (v) { return ctx.pool.indexOf(v.x) < 0; })) supplement();
      pairs.forEach(function (v) {
        cards.push({ x: v.x, label: WA.main(v.x) }, { x: v.x, label: WA.ko(v.x) });
      });
      cards = shuffle(cards);
      r.render("단어와 뜻을 짝지어요 · 6쌍", '<div class="g2grid memory">' +
        cards.map(function (_, i) { return '<button class="choice" aria-label="' + (i + 1) + '번 카드">✦</button>'; }).join("") + '</div>');
      var buttons = $$(".g2grid button");
      function mate(i) { for (var j = 0; j < cards.length; j++) if (j !== i && cards[j].x === cards[i].x) return j; }
      buttons.forEach(function (b, i) {
        b.onclick = function () {
          if (open.length === 2 || b.disabled) return;
          b.disabled = true;
          b.textContent = cards[i].label;
          b.removeAttribute("aria-label");
          b.classList.add("up");
          open.push(i);
          if (open.length < 2) return;
          var x = cards[i].x, y = cards[open[0]].x;
          if (x === y) {
            r.record(x, true);
            WA.say(WA.main(x));
            open.forEach(function (j) { buttons[j].classList.add("ok"); });
            open = [];
            left--;
            r.message((6 - left) + " / 6쌍을 찾았어요!", true);
            if (!left) r.after(r.end, 800);
          } else {
            if (opened[mate(open[0])]) r.record(y, false);
            opened[open[0]] = opened[i] = true;
            r.after(function () {
              open.forEach(function (j) {
                var el = buttons[j];
                el.disabled = false;
                el.textContent = "✦";
                el.setAttribute("aria-label", (j + 1) + "번 카드");
                el.classList.remove("up");
              });
              open = [];
            }, 1050);
          }
        };
      });
    }
  });

  // 여러 단원이나 품사에 걸친 표제어는 한 묶음에만 배정해요.
  function category(x, pos) {
    if (!pos) return x.l == null ? "" : String(x.l) + "과";
    var tags = distinct((String(x.ko || "").match(/(^|[\s/,(])(n|v|a|ad|adj|adv|prep|conj)\.(?=\s|\/|$)/g) || []).map(function (t) { return t.replace(/[^a-z]/g, ""); }));
    if (tags.length > 1) return "";
    var p = WA.pos(x);
    return p === "a" ? "adj" : p === "ad" ? "adv" : p;
  }
  function groupsFor(list, pos, all) {
    var bins = Object.create(null), home = Object.create(null);
    all.forEach(function (x) {
      var k = category(x, pos), s = WA.norm(WA.main(x));
      home[s] = home[s] == null || home[s] === k ? k : false;
    });
    list.forEach(function (x) {
      var k = category(x, pos);
      if (k && home[WA.norm(WA.main(x))] === k) (bins[k] || (bins[k] = [])).push(x);
    });
    var keys = Object.keys(bins).filter(function (k) {
      return distinct(bins[k].map(function (x) { return WA.norm(WA.main(x)); })).length >= 4;
    });
    function allocate(keys) {
      var slots = [], owner = Object.create(null);
      // 빈 자리를 먼저 쓰고, 겹칠 때만 기존 단어를 다른 후보로 옮겨요.
      function fill(i, tried) {
        var bin = bins[keys[Math.floor(i / 4)]];
        for (var pass = 0; pass < 2; pass++) {
          for (var j = 0; j < bin.length; j++) {
            var x = bin[j], s = WA.norm(WA.main(x));
            if (tried[s] || (!pass && owner[s] != null)) continue;
            tried[s] = true;
            if (owner[s] == null || fill(owner[s], tried)) {
              slots[i] = x; owner[s] = i; return true;
            }
          }
        }
        return false;
      }
      for (var i = 0; i < 16; i++) if (!fill(i, Object.create(null))) return null;
      return slots;
    }
    function choose(a, from) {
      if (a.length === 4) return allocate(a);
      for (var j = from; j <= keys.length - (4 - a.length); j++) {
        var result = choose(a.concat(keys[j]), j + 1);
        if (result) return result;
      }
      return null;
    }
    return choose([], 0);
  }
  reg("connect", { icon: "🔗", name: "커넥션즈", desc: "단어 16개를 네 묶음으로 나눠요", min: 1,
    filter: function (x) { return !!(WA.main(x) && (category(x, false) || WA.pos(x))); },
    modes: [["lesson", "단원별"], ["pos", "품사별"]],
    start: function (ctx) {
      var g = this, pos = ctx.mode === "pos", items = groupsFor(shuffle(ctx.pool), pos, ctx.all);
      if (!items) {
        items = groupsFor(ordered(ctx, g.filter), pos, ctx.all);
        if (!items) return unavailable(ctx, (pos ? "품사" : "단원") + " 네 가지에 서로 다른 단어가 네 개씩 필요해요.");
        supplement();
      }
      var r = session(ctx, g), solved = [], selected = [], board = shuffle(items);
      var lives = 4;
      function label(x) { return pos ? WA.posKo(x) : category(x, false); }
      function draw() {
        if (!board.length) return r.end();
        r.render((pos ? "품사가" : "단원이") + " 같은 단어 네 개를 골라요 · " + solved.length + " / 4 · 남은 기회 " + lives,
          solved.map(function (s) { return '<p class="g2solved">' + esc(s) + '</p>'; }).join("") +
          '<div class="g2grid">' + board.map(function (x) { return '<button class="choice">' + esc(WA.main(x)) + (pos ? "<small>" + esc(WA.ko(x)) + "</small>" : "") + '</button>'; }).join("") +
          '</div>' + row(button("clear", "선택 취소") + button("check", "묶기", "navy")));
        var buttons = $$(".g2grid button");
        $("#check").disabled = true;
        buttons.forEach(function (b, i) {
          b.onclick = function () {
            var j = selected.indexOf(board[i]);
            if (j >= 0) selected.splice(j, 1);
            else if (selected.length < 4) selected.push(board[i]);
            else return;
            b.setAttribute("aria-pressed", j < 0 ? "true" : "false");
            $("#check").disabled = selected.length !== 4;
          };
        });
        $("#clear").onclick = function () {
          selected = [];
          buttons.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
          $("#check").disabled = true;
        };
        $("#check").onclick = function () {
          var ok = selected.every(function (x) { return label(x) === label(selected[0]); });
          selected.forEach(function (x) { r.record(x, ok); });
          if (!ok) {
            var most = Math.max.apply(null, selected.map(function (x) { return selected.filter(function (y) { return label(x) === label(y); }).length; }));
            lives--;
            $("#clear").click();
            if (lives) {
              $(".g2 > .small").textContent = (pos ? "품사가" : "단원이") + " 같은 단어 네 개를 골라요 · " + solved.length + " / 4 · 남은 기회 " + lives;
              return r.message(most === 3 ? "아까워요! 하나만 달라요." : "다른 묶음의 단어가 섞였어요.", false);
            }
            var rest = {};
            board.forEach(function (x) { r.record(x, false); (rest[label(x)] || (rest[label(x)] = [])).push(WA.main(x)); });
            $$(".g2 button").forEach(function (b) { b.disabled = true; });
            r.message("기회를 다 썼어요. " + Object.keys(rest).map(function (k) { return k + ": " + rest[k].join(", "); }).join(" / "), false);
            return r.after(r.end, 5000);
          }
          solved.push(label(selected[0]) + " · " + selected.map(WA.main).join(", "));
          WA.say(WA.main(selected[0]));
          board = board.filter(function (x) { return selected.indexOf(x) < 0; });
          selected = [];
          draw();
        };
      }
      draw();
    }
  });

  // 같은 글자가 여러 번 나오면 정확한 위치를 먼저 빼고 남은 개수만 노란색으로 표시해요.
  function guessRow(answer, guess) {
    var remaining = answer.split(""), marks = [], chars = guess.split("");
    chars.forEach(function (c, i) {
      if (answer[i] === c) { remaining[i] = ""; marks[i] = "exact"; }
    });
    return '<div class="guess">' + chars.map(function (c, i) {
      var j = remaining.indexOf(c);
      if (!marks[i] && j >= 0) { marks[i] = "near"; remaining[j] = ""; }
      return '<b class="' + (marks[i] || "miss") + '">' + esc(c) + '</b>';
    }).join("") + '</div>';
  }
  function wordle(ctx, g) {
    var list = uniqueWords(shuffle(ctx.pool.filter(puzzle))).slice(0, 3), round = 0, r = session(ctx, g);
    function show() {
      if (round === list.length) return r.end();
      var x = list[round], answer = WA.letters(x), tries = 0, locked = false;
      r.render((round + 1) + " / " + list.length + " · " + answer.length + "글자 단어를 여섯 번 안에 맞혀요",
        '<p class="center small">🟩 위치도 맞아요　🟨 위치가 달라요　⬜ 없는 글자예요</p>' +
        '<div id="guesses"></div><div class="guess" id="currentGuess" aria-hidden="true">' +
        answer.split("").map(function () { return "<b></b>"; }).join("") + '</div>' +
        form(answer.length + "글자") + row(button("clue", "뜻 보기 −3점") + button("skip", "정답 보기")));
      var input = $(".g2 input");
      input.maxLength = answer.length;
      input.oninput = function () {
        $$("#currentGuess b").forEach(function (cell, i) { cell.textContent = input.value.charAt(i); });
      };
      input.focus();
      $("#clue").onclick = function () { r.hint(); this.disabled = true; this.textContent = WA.ko(x); };
      function submit(s) {
        if (locked) return;
        if (s) $("#guesses").insertAdjacentHTML("beforeend", guessRow(answer, s));
        tries++;
        var ok = s === answer;
        if (ok || !s || tries >= 6) r.record(x, ok);
        if (s && !ok && tries < 6) {
          input.value = ""; input.oninput(); input.focus();
          return r.message((6 - tries) + "번 더 도전할 수 있어요.", false);
        }
        locked = true;
        $("#currentGuess").classList.add("hidden");
        $$(".g2 button, .g2 input").forEach(function (b) { b.disabled = true; });
        r.message(WA.main(x) + " · " + WA.ko(x), ok);
        WA.say(WA.main(x));
        round++;
        r.after(show, 1900);
      }
      $("#skip").onclick = function () { submit(""); };
      $(".g2 form").onsubmit = function (e) {
        e.preventDefault();
        var s = WA.low(input.value);
        if (s.length !== answer.length || !/^[a-z]+$/.test(s)) return r.message("영어로 " + answer.length + "글자를 써요.", false);
        submit(s);
      };
    }
    show();
  }
  function bee(ctx, g) {
    var pool = shuffle(ctx.pool.filter(puzzle)), best = [], letters, center;
    // 고른 단어에서 출발해 공통 글자가 있는 단어를 가능한 만큼 더해요.
    pool.slice(0, 50).forEach(function (x) {
      var base = distinct(WA.letters(x).split(""));
      base.forEach(function (c) {
        var set = base.slice(), matches = [], seen = Object.create(null);
        pool.forEach(function (y) {
          var s = WA.letters(y);
          if (seen[s] || s.indexOf(c) < 0) return;
          var union = distinct(set.concat(s.split("")));
          if (union.length <= 7) { matches.push(y); seen[s] = true; set = union; }
        });
        if (matches.length > best.length) { best = matches; letters = set; center = c; }
      });
    });
    letters = distinct(letters.concat(shuffle("abcdefghijklmnopqrstuvwxyz".split("")))).slice(0, 7);
    letters = shuffle(letters.filter(function (s) { return s !== center; }));
    letters.splice(3, 0, center);
    // 빈자리에 더한 글자로 만들 수 있는 단어도 모두 인정해요.
    var included = Object.create(null);
    best = pool.filter(function (x) {
      var s = WA.letters(x);
      if (included[s] || s.indexOf(center) < 0 || !s.split("").every(function (c) { return letters.indexOf(c) >= 0; })) return false;
      included[s] = true;
      return true;
    });
    var r = session(ctx, g), found = [], input = "", told = {};
    r.render("금색 글자를 넣어 4~7글자 단어를 만들어요 · 글자는 다시 써도 돼요",
      '<div class="g2entry"></div><div class="hive">' + letters.map(function (c) {
        return '<button class="btn tile ' + (c === center ? "gold" : "") + '">' + esc(c) + '</button>';
      }).join("") + '</div>' + row(button("undo", "지우기") + button("clue", "뜻 힌트 −3점") + button("check", "확인", "navy")) +
      '<p id="found" class="center"></p>');
    function update() {
      $(".g2entry").textContent = input || "· · · ·";
      $("#found").textContent = found.length + " / " + best.length + "개 · " + found.join(", ");
      $("#undo").disabled = !input;
    }
    function add(c) { if (input.length < 7) input += c; update(); }
    $$(".hive button").forEach(function (b, j) { b.onclick = function () { add(letters[j]); }; });
    $("#undo").onclick = function () { input = input.slice(0, -1); update(); };
    $("#clue").onclick = function () {
      var x = best.filter(function (y) { return found.indexOf(WA.letters(y)) < 0; })[0];
      if (x) { if (!told[x.w]) { told[x.w] = true; r.hint(); } r.message(WA.ko(x) + " · " + WA.letters(x).length + "글자", true); }
    };
    $("#check").onclick = function () {
      if (input.length < 4 || input.indexOf(center) < 0) return r.message("금색 글자를 포함해 네 글자 이상 써요.", false);
      var s = input, x = best.filter(function (y) { return WA.letters(y) === s; })[0];
      input = ""; update();
      if (found.indexOf(s) >= 0) return r.message("이미 찾은 단어예요.", false);
      if (!x) return r.message("고른 범위에 없는 단어예요.", false);
      found.push(s);
      r.record(x, true);
      WA.say(WA.main(x));
      r.message(s + " · " + WA.ko(x), true);
      update();
      if (found.length === best.length) {
        $$(".g2 button").forEach(function (b) { b.disabled = true; });
        r.after(r.end, 1300);
      }
    };
    r.keys(function (s) {
      if (s === "enter") $("#check").click();
      else if (s === "backspace") $("#undo").click();
      else if (letters.indexOf(s) >= 0) add(s);
      else return false;
      return true;
    });
    update();
  }
  reg("wordle", { icon: "🐝", name: "워들·스펠링 비", desc: "색깔 단서로 맞히거나 일곱 글자로 만들어요",
    min: 1, filter: puzzle, modes: [["wordle", "워들"], ["bee", "스펠링 비"]],
    start: function (ctx) { if (ctx.mode === "bee") bee(ctx, this); else wordle(ctx, this); }
  });
})();
