(function () {
  "use strict";
  var GOOGLE_CLIENT_ID = "359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com";
  var SB_URL = "https://jkxdhyvnrvsiokbbbjtu.supabase.co";
  var SB_KEY = "sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF"; // 공개 키
  const C = window.BB_CONTENT;
  var PASS = 8, QN = 10;

  // ---------------------------------------------------------------- 도우미
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function lget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function lset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var toastT;
  function toast(m) { var el = $("#toast"); el.textContent = m; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { el.hidden = true; }, 2600); }
  function top() { try { window.scrollTo(0, 0); } catch (e) {} }

  // ---------------------------------------------------------------- 소리 (브라우저 음성 합성)
  var voice = null;
  function pickVoice() {
    try {
      var vs = speechSynthesis.getVoices().filter(function (v) { return /^en[-_]/i.test(v.lang); });
      voice = vs.filter(function (v) { return /en[-_]US/i.test(v.lang) && /Google|Samantha|Jenny|Aria|Zira/i.test(v.name); })[0] ||
        vs.filter(function (v) { return /en[-_]US/i.test(v.lang); })[0] || vs[0] || null;
    } catch (e) { voice = null; }
  }
  var TTS = typeof window.speechSynthesis !== "undefined" && typeof window.SpeechSynthesisUtterance !== "undefined";
  if (TTS) { pickVoice(); try { speechSynthesis.onvoiceschanged = pickVoice; } catch (e) {} }
  function speak(t) {
    if (!TTS || !t) return false;
    try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = "en-US"; u.rate = 0.8; if (voice) u.voice = voice; speechSynthesis.speak(u); return true; } catch (e) { return false; }
  }

  var sb = null;
  function client() { return sb || (sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } })); }
  function showLogin(msg) {
    $("#nav").innerHTML = "";
    $("#main").innerHTML = '<section class="card center login"><h2>MY Basic Boost</h2><p class="muted">중학교 1~3학년 주제별로 기초 영어를 다져요.</p>' +
      (msg ? '<p class="err">' + esc(msg) + "</p>" : "") +
      '<div id="gsi" style="display:flex;justify-content:center;margin-top:12px"></div>' +
      '<p class="note" style="margin-top:14px">학교 구글 계정(@smy.ms.kr)으로 로그인하세요.' + "</p></section>";
    (function draw() {
      if (!window.google || !google.accounts || !google.accounts.id) return setTimeout(draw, 300);
      google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: function (r) {
        client().auth.signInWithIdToken({ provider: "google", token: r.credential }).then(function (res) {
          if (res.error) return showLogin("로그인하지 못했어요: " + res.error.message);
          boot();
        });
      } });
      google.accounts.id.renderButton($("#gsi"), { theme: "filled_blue", size: "large", text: "signin_with", locale: "ko", shape: "pill" });
    })();
  }
  function positions(n) { var out = []; while (out.length < n) out = out.concat(shuffle([0, 1, 2, 3])); return out.slice(0, n); }
  function allRows(make) {
    var out = [];
    function page(from) { return make().range(from, from + 999).then(function (r) { if (r.error) throw r.error; out = out.concat(r.data || []); return (r.data || []).length < 1000 ? out : page(from + 1000); }); }
    return page(0);
  }

  // 학년별 주제. 1학년은 예전 파일(content/points/skill.js)을 그대로 쓰고 주제 번호("1"~"22")도 그대로 둬요(학생 기록 유지).
  // 2·3학년은 grade2.js·grade3.js, 주제 번호는 "2-1"처럼 써요.
  const SKILL = window.BB_SKILL || {};
  C.units.forEach((unit,i) => Object.assign(unit, {grade:1, no:i+1, linked:[6,16].includes(i+1), map:C.map[i] || {},
    cards:(window.BB_POINTS || {})[unit.id], skill:SKILL[unit.id] || []}));
  const GRADES = {1:{units:C.units, forms:C.forms,
    groups:[["의사소통 표현 · 1~8",0,8],["의사소통 표현 · 9~16",8,16],["문법",16,18],["읽기",18,22]]}};
  const EXTRA = window.BB_GRADES || {};
  const GROUPS = {2:[["의사소통 표현 · 1~11",0,11],["의사소통 표현 · 12~22",11,22],["읽기",22,28]],
    3:[["의사소통 표현 · 1~8",0,8],["읽기",8,16]]};
  [2,3].forEach(g => {
    if (!EXTRA[g]) return;
    EXTRA[g].units.forEach(unit => Object.assign(unit, {grade:g, points:[], skill:unit.skill || []}));
    GRADES[g] = {units:EXTRA[g].units, forms:C.forms, groups:GROUPS[g]};
  });
  const allUnits = Object.values(GRADES).flatMap(g => g.units);
  const gradeOf = id => /^\d+-/.test(String(id)) ? Number(String(id).split("-")[0]) : 1;
  const items = new Map();
  allUnits.forEach(unit => ["practice","skill","quiz"].forEach(mode => {
    unit[mode].forEach((item, i) => {
      item.key = unit.id + "-" + mode[0] + (i + 1);
      item.unit = unit.id;
      items.set(item.key, item);
    });
  }));
  const state = {email:"", admin:false, ready:false, settings:{allow_external:false}};
  const blank = () => ({grade:1, diag:null, units:{}, skill:{}, wrong:{}, log:[]});
  const norm = value => Object.assign(blank(), value || {});
  const localKey = () => "bb.p." + state.email;
  const external = () => [true,"true"].includes(state.settings.allow_external);
  let P = blank(), at = "", synced = "", saveT, inFlight, saveFail = false, view = 0, tGrade = 1;
  const curGrade = () => GRADES[P.grade] ? Number(P.grade) : 1;
  const units = () => GRADES[curGrade()].units;
  const diagKey = g => g === 1 ? "diag" : "diag"+g;

  function keepLocal() { lset(localKey(), {data:P, at, synced}); }
  function save() {
    at = new Date(Math.max(Date.now(), (Date.parse(at) || 0) + 1)).toISOString();
    keepLocal();
    clearTimeout(saveT);
    saveT = setTimeout(push, 600);
  }
  async function push() {
    clearTimeout(saveT);
    while (inFlight) await inFlight;
    if (synced === at) return;
    const sent = at;
    const snapshot = JSON.parse(JSON.stringify(P));
    inFlight = (async () => {
      try {
        const r = await client().from("bb_progress")
          .upsert({email:state.email, data:snapshot, updated_at:sent}, {onConflict:"user_id"});
        if (r.error) throw r.error;
        if (saveFail) toast("기록을 다시 저장했어요.");
        saveFail = false;
        synced = sent;
        keepLocal();
      } catch (e) {
        console.warn(e);
        if (!saveFail) toast("기록을 서버에 저장하지 못했어요. 이 기기에 두었다가 다음에 다시 저장해요.");
        saveFail = true;
      }
    })();
    try { await inFlight; } finally { inFlight = null; }
  }

  async function boot() {
    try {
      const r = await client().auth.getSession();
      if (r.error) throw r.error;
      const session = r.data.session;
      if (!session) return showLogin();
      state.email = String(session.user.email || "").toLowerCase();
      const [admin, settings] = await Promise.all([
        client().rpc("is_admin"), client().from("bb_settings").select("key,value")
      ]);
      state.admin = admin.data === true && !admin.error;
      if (settings.error) throw settings.error;
      for (const setting of settings.data || []) state.settings[setting.key] = setting.value;
      if (!/@smy\.ms\.kr$/.test(state.email) && !state.admin && !external()) {
        await client().auth.signOut();
        return showLogin("학교 계정(@smy.ms.kr)으로 로그인해 주세요. 지금: " + state.email);
      }
      const remote = await client().from("bb_progress").select("data,updated_at").eq("email", state.email).maybeSingle();
      if (remote.error) throw remote.error;
      const local = lget(localKey(), null);
      const serverAt = Date.parse(remote.data?.updated_at) || 0;
      if (local?.data && Date.parse(local.at) >= serverAt) {
        P = norm(local.data);
        at = local.at;
        synced = local.synced;
        if (synced !== at) save();
      } else {
        P = norm(remote.data?.data);
        at = synced = remote.data?.updated_at || "";
        if (at) keepLocal();
      }
      state.ready = true;
      route();
    } catch (e) {
      console.warn(e);
      $("#main").innerHTML = '<section class="card center"><h2>학습 화면을 불러오지 못했어요.</h2><p>잠시 후 다시 시도해 주세요.</p><button class="btn" id="retry">다시 시도</button></section>';
      $("#retry").onclick = boot;
    }
  }

  const label = (u, withGrade) => (withGrade ? u.grade+'학년 ' : '')+u.no+'. '+esc(u.title);
  const unitLink = (u, cls = "btn") => '<a class="'+cls+'" href="#/u/'+u.id+'">'+label(u)+'</a>';
  const button = (label,id,cls = "btn") => '<button type="button" class="'+cls+'" id="'+id+'">'+label+'</button>';
  const audio = (en, label = "영어 듣기") => '<button type="button" class="spk" data-say="'+esc(en)+'" aria-label="'+esc(label)+'">🔊</button>';
  const meaning = ko => '<details class="trans"><summary>뜻 보기</summary><div>'+esc(ko)+'</div></details>';
  const stars = best => Math.max(0, (best || 0) - 7);
  const rec = (diag, g = curGrade()) => diag && GRADES[g] ? GRADES[g].units.filter(u => (u.map[diag.form] || []).some(n => diag.wrong.includes(n))) : [];
  const findUnit = id => allUnits.find(u => u.id === id);
  function header() {
    const count = Object.keys(P.wrong).length;
    $("#nav").innerHTML = '<a class="btn sm" href="#/">학습 지도</a><a class="btn sm" href="#/note">오답노트'+
      (count ? ' <span class="cnt">'+count+'</span>' : "")+'</a><a class="btn sm" href="guide.html">설명서</a>'+
      (state.admin ? '<a class="btn sm" href="#/teacher">교사</a>' : "")+button("로그아웃","out","btn sm");
    $("#out").onclick = async function () {
      this.disabled = true;
      if (at !== synced) await push();
      const result = await client().auth.signOut();
      if (result.error) { this.disabled = false; return toast("로그아웃하지 못했어요."); }
      location.reload();
    };
  }
  function main(html) {
    $("#main").innerHTML = html;
    header();
    top();
  }
  $("#main").addEventListener("click", e => {
    const target = e.target.closest("[data-say]");
    if (target && !speak(target.dataset.say)) toast("이 기기에서 음성을 재생할 수 없어요.");
  });
  window.addEventListener("hashchange", () => { if (state.ready) route(); });
  function route() {
    view++;
    if (TTS) speechSynthesis.cancel();
    const hash = location.hash;
    if (hash === "#/teacher" && state.admin) return viewTeacher();
    if (hash === "#/diag") return diagView();
    if (hash === "#/note") return noteView();
    const unit = findUnit(hash.replace(/^#\/u\//,""));
    if (hash.startsWith("#/u/") && unit) return unitView(unit);
    home();
  }

  const gradeTabs = (cur, id) => '<div class="tabs grade-tabs" id="'+id+'" aria-label="학년 고르기">'+Object.keys(GRADES).map(g =>
    '<button type="button" class="btn" data-grade="'+g+'" aria-pressed="'+(Number(g) === cur)+'">'+g+'학년</button>').join("")+'</div>';
  function home() {
    const g = curGrade(), list = units(), diag = P[diagKey(g)];
    const recommended = rec(diag);
    const last = [findUnit(lget(localKey()+".resume","")), findUnit(P.log.at(-1)?.u)].find(u => u && u.grade === g);
    const next = last || recommended.find(u => !P.units[u.id]?.passed) || list.find(u => !P.units[u.id]?.passed) || list[0];
    main('<section class="card hero"><h2>학습 지도</h2>'+gradeTabs(g,"gradeTabs")+
      '<div class="row-btns"><a class="btn navy" href="#/diag">'+g+'학년 진단 결과로 추천 받기</a>'+
      '<a class="btn gold" href="#/u/'+next.id+'">이어서 하기 · '+next.no+'번</a></div><h3>추천 주제</h3>'+
      (recommended.length ? '<div class="row-btns">'+recommended.map(u => unitLink(u)).join("")+'</div>'
        : '<p class="muted">'+(diag ? '선택한 번호에 해당하는 추천 주제가 없어요.' : '진단 결과를 입력하면 추천 주제가 여기에 나와요.')+'</p>')+
      '</section>'+GRADES[g].groups.map(([name,from,to]) => '<section class="card"><h2>'+name+'</h2><div class="tiles-u">'+
        list.slice(from,to).map(u => {
          const best = P.units[u.id]?.best;
          return '<a class="tile-u" href="#/u/'+u.id+'"><b>'+label(u)+'</b><span>'+
            '<span class="stars">★ '+stars(best)+'</span> · 최고 '+(best == null ? '—' : best+'/10')+'</span><span>'+
            (u.linked ? '<span class="pill">연계 학습</span> ' : '')+
            (recommended.includes(u) ? '<span class="pill gold">추천</span>' : '')+
            (P.skill?.[u.id] ? ' <span class="pill">실력 '+P.skill[u.id].best+'/'+P.skill[u.id].n+'</span>' : '')+'</span></a>';
        }).join("")+'</div></section>').join(""));
    $("#gradeTabs").onclick = e => {
      const b = e.target.closest("[data-grade]");
      if (!b || Number(b.dataset.grade) === g) return;
      P.grade = Number(b.dataset.grade);
      save();
      home();
    };
  }

  function diagView() {
    const g = curGrade(), key = diagKey(g), saved = P[key];
    let form = saved?.form || "";
    let wrong = new Set(saved?.wrong || []);
    main('<section class="card hero"><h2>'+g+'학년 진단 결과 입력</h2><p>'+g+'학년 결과통지표에서 틀린 문항 번호를 확인해서 눌러요. 다른 학년은 학습 지도에서 학년을 바꿔요.</p>'+
      '<label for="form">검사지</label> <select id="form"><option value="">검사지 고르기</option>'+
      C.forms.map(s => '<option'+(form === s ? ' selected' : '')+'>'+s+'</option>').join("")+'</select>'+
      '<div class="numbers" id="numbers" aria-label="틀린 문항 번호"></div><div id="recommend" aria-live="polite"></div>'+
      button("저장하고 학습 지도로","diagSave","btn navy")+'</section>');
    function update() {
      $("#numbers").innerHTML = Array.from({length:30},(_,i) => '<button class="btn" type="button" data-number="'+(i+1)+
        '" aria-pressed="'+wrong.has(i+1)+'"'+(form ? '' : ' disabled')+'>'+(i+1)+'</button>').join("");
      $("#diagSave").disabled = !form;
      preview();
    }
    function preview() {
      const list = rec({form,wrong:[...wrong]});
      $("#recommend").innerHTML = '<p>틀린 번호 '+wrong.size+'개 · 추천 주제 '+list.length+'개</p>'+
        (list.length ? '<ul>'+list.map(u => '<li>'+label(u)+'</li>').join("")+'</ul>' : '');
    }
    $("#form").onchange = function () {
      form = this.value;
      wrong = new Set(form === saved?.form ? saved.wrong : []);
      update();
    };
    $("#numbers").onclick = e => {
      const btn = e.target.closest("[data-number]");
      if (!btn || !form) return;
      const n = Number(btn.dataset.number);
      if (wrong.has(n)) wrong.delete(n); else wrong.add(n);
      btn.setAttribute("aria-pressed",wrong.has(n));
      preview();
    };
    $("#diagSave").onclick = () => {
      if (!form) return;
      P[key] = {form,wrong:[...wrong].sort((a,b)=>a-b),at:new Date().toISOString()};
      save();
      location.hash = "#/";
    };
    update();
  }

  function unitView(unit) {
    lset(localKey()+".resume",unit.id);
    if (unit.grade !== curGrade()) { P.grade = unit.grade; save(); }
    const hasSkill = unit.skill.length > 0;
    const labels = hasSkill ? ["① 핵심 콕콕","② 연습 5문항","③ 실력 다지기","④ 퀴즈 10문항"] : ["① 핵심 콕콕","② 연습 5문항","③ 퀴즈 10문항"];
    const QUIZ = labels.length - 1;
    main('<section class="card unit-h"><h2>'+label(unit, unit.grade !== 1)+'</h2><div class="tabs" aria-label="학습 순서">'+
      labels.map((l,i)=>button(l,"tab"+i)).join("")+'</div></section><div id="step"></div>');
    const el = $("#step");
    function step(i) {
      if (TTS) speechSynthesis.cancel();
      labels.forEach((_,j)=>$("#tab"+j).setAttribute("aria-pressed", i===j));
      if (i === 0) {
        const rich = unit.cards;
        const wcard = (w,m) => '<button class="btn wcard" type="button" aria-pressed="false"><span lang="en">'+esc(w)+'</span><span hidden>'+esc(m)+'</span></button>';
        el.innerHTML = (rich ? '<p class="note kk-guide">카드를 차례로 읽고 🔊를 눌러 들어 보세요. 낱말 카드는 누르면 뜻이 나와요.</p>'+
          rich.map((p,n) => '<section class="card learn kk"><h3><span class="kk-n">'+(n+1)+'</span> '+esc(p.title)+'</h3>'+
            '<div class="kk-desc">'+(p.desc || []).map(d => '<p>'+esc(d)+'</p>').join("")+'</div>'+
            (p.pattern ? '<p class="kk-pattern">'+esc(p.pattern)+'</p>' : '')+
            ((p.ex || []).length ? '<ul class="kk-ex">'+p.ex.map(([en,ko]) => '<li><div><span class="eng" lang="en">'+esc(en)+'</span><span class="kk-ko">'+esc(ko)+'</span></div>'+audio(en)+'</li>').join("")+'</ul>' : '')+
            ((p.words || []).length ? '<div class="kk-words">'+p.words.map(([w,m]) => wcard(w,m)).join("")+'</div>' : '')+
            (p.tip ? '<p class="kk-tip">💡 '+esc(p.tip)+'</p>' : '')+'</section>').join("")
          : unit.points.map(p => '<section class="card learn"><h3>'+esc(p.ex)+'</h3><p class="eng" lang="en">'+
          esc(p.en)+' '+audio(p.en)+'</p>'+meaning(p.ko)+wcard(p.word,p.meaning)+'</section>').join(""))+
          button("연습 시작","startPractice","btn navy");
        $$(".wcard",el).forEach(b => b.onclick = () => {
          const flipped = b.getAttribute("aria-pressed") !== "true";
          b.setAttribute("aria-pressed",flipped);
          b.children[0].hidden = flipped;
          b.children[1].hidden = !flipped;
        });
        $("#startPractice").onclick = () => { step(1); top(); };
        return;
      }
      const mode = i === 1 ? "practice" : i === QUIZ ? "quiz" : "skill";
      const pool = mode === "practice" ? unit.practice : mode === "skill" ? unit.skill : shuffle(unit.quiz).slice(0, QN);
      run(mode, unit, pool, el, () => step(i), i < QUIZ ? () => { step(i + 1); top(); } : null);
    }
    labels.forEach((_,i)=>$("#tab"+i).onclick = () => step(i));
    step(0);
  }

  const english = s => esc(s).replace(/~([^~]+)~/g,"<u>$1</u>");
  const normAns = v => String(v).toLowerCase().replace(/[’‘`]/g,"'").replace(/[.!?,]+$/,"").replace(/\s+/g," ").trim();
  const writeOk = (raw, mine) => raw.a.some(a => normAns(a) === normAns(mine));
  function answerHtml(raw) {
    if (raw.o) return esc(raw.o[0]);
    if (raw.t === "write") return esc(raw.a[0]);
    if (raw.t === "match") return raw.pairs.map(pr => esc(pr[0])+" → "+esc(pr[1])).join("<br>");
    if (raw.t === "sort") return (raw.q ? "1. "+esc(raw.q)+"<br>" : "")+raw.lines.map((l,i) => (i+(raw.q ? 2 : 1))+". "+esc(l)).join("<br>");
    return esc(raw.a);
  }
  function optionMeanings(options) {
    const glosses = options.map((o,i) => C.optionGloss.has(o) ? (i+1)+". "+C.optionGloss.get(o) : "").filter(Boolean);
    return glosses.length ? "\n\n"+glosses.join("\n") : "";
  }

  function record(item, correct, mode) {
    const prev = P.wrong[item.key];
    if (correct) {
      if (!prev) return;
      delete P.wrong[item.key];
    } else {
      P.wrong[item.key] = {unit:item.unit, n:(prev?.n || 0)+1, at:new Date().toISOString()};
    }
    if (mode !== "quiz") save();
  }

  function run(mode, unit, pool, el, again, quiz) {
    const labels = {practice:"연습",skill:"실력 다지기",quiz:"퀴즈",review:"오답 복습"};
    const ps = positions(pool.filter(item => item.o).length);
    const questions = pool.map(raw => {
      if (!raw.o) return {raw};
      // 번호·순서(1, 2 → 3 → 4) 보기는 섞지 않고 작은 수부터 보여 줘요.
      if (raw.o.every(o => /^[\d →]+$/.test(o)) || raw.o.every(o => /^[①②③④⑤⑥⑦⑧⑨]/.test(o))) {
        ps.shift();
        const options = raw.o.slice().sort();
        return {raw,options,right:options.indexOf(raw.o[0])};
      }
      const right = ps.shift(), options = shuffle(raw.o.slice(1));
      options.splice(right,0,raw.o[0]);
      return {raw,options,right};
    });
    let current = 0, result = [];
    function draw() {
      const {raw,options,right} = questions[current];
      let picked = [];
      const sorting = raw.t === "sort";
      const tokens = sorting ? raw.lines.slice() : raw.t === "order" ? raw.a.split(" ") : [];
      let shuffled = shuffle(tokens.map((_,i)=>i));
      if (tokens.length > 1 && shuffled.every((v,i)=>v===i)) shuffled = shuffled.slice(1).concat(shuffled[0]);
      const listening = raw.t === "listen";
      el.innerHTML = '<section class="card qcard"><div class="q-top">'+labels[mode]+' · '+(current+1)+' / '+pool.length+'</div>'+
        '<progress aria-label="문항 진행" value="'+current+'" max="'+pool.length+'"></progress><h3>'+esc(raw.k)+'</h3>'+
        (raw.q ? '<p class="eng passage" lang="en">'+(sorting ? '<span class="sort-first">1. </span>' : '')+english(raw.q)+'</p>' : '')+
        (listening ? audio(raw.say) + '<span class="listen-label"> 눌러서 들어요.</span>'+(!TTS ? '<p lang="en">'+esc(raw.say)+'</p>' : '') : '')+
        // 퀴즈에서는 뜻 보기를 숨겨요(뜻이 곧 정답인 문항이 많아요). 연습·오답 복습에서는 보여 줘요.
        (raw.ko && !listening && mode !== "quiz" ? (options ? meaning(raw.ko + optionMeanings(options)) : '<p>'+esc(raw.ko)+'</p>') : '')+
        (mode === "quiz" && !options ? '<p class="muted">뜻: '+esc(raw.ko)+'</p>' : '')+
        (options ? '<div class="opts">'+options.map((o,i) => '<button class="opt" type="button" '+(/^[A-Za-z]/.test(o) ? 'lang="en" ' : '')+
          'data-opt="'+i+'"><span>'+(i+1)+'</span> '+esc(o)+'</button>').join("")+'</div>'
          : raw.t === "write" ? '<div class="write-row"><input id="wr" type="text" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="영어로 써요" aria-label="답 쓰기">'+
            button("답 확인","check","btn navy")+'</div>'+(raw.hint ? '<p class="note">힌트: '+esc(raw.hint)+'</p>' : '')
          : raw.t === "match" ? '<p class="note">왼쪽을 누른 다음, 짝이 되는 오른쪽을 눌러요. 다시 누르면 짝이 풀려요.</p><div class="match"><div id="mL" class="mcol"></div><div id="mR" class="mcol"></div></div>'+
            button("답 확인","check","btn navy")
          : '<div id="placed" class="chips placed'+(sorting ? ' lines' : '')+'" aria-label="'+(sorting ? '정한 순서' : '만든 문장')+'"></div><div id="chips" class="chips'+(sorting ? ' lines' : '')+'" aria-label="'+(sorting ? '문장' : '낱말')+'"></div>'+
            button("답 확인","check","btn navy"))+
        '<div id="feedback" aria-live="polite"></div></section>';

      function answer(mine, ok) {
        if (result.length > current) return;
        if (TTS) speechSynthesis.cancel();
        result.push({raw,mine,ok});
        if (mode !== "quiz") record(raw,ok,mode);
        $$(".opt, .chips button, .mcol button, #check, #wr",el).forEach(btn => btn.disabled = true);
        if (mode === "quiz") {
          const selected = $(".opt[data-opt='"+options?.indexOf(mine)+"']",el);
          if (selected) selected.classList.add("selected");
        } else if (options) {
          $$(".opt",el)[right].classList.add("correct");
          if (!ok) $$(".opt",el)[options.indexOf(mine)].classList.add("incorrect");
        }
        const feedback = $("#feedback",el);
        feedback.innerHTML = (mode === "quiz" ? '' : '<div class="feedback '+(ok ? 'correct' : 'incorrect')+'"><b>'+
          (ok ? '잘했어요!' : '다음에 다시 도전해요.')+'</b>'+(!ok && !options ? '<p class="ans">정답 · '+answerHtml(raw)+'</p>' : '')+'<p>'+esc(raw.ex || raw.a)+'</p>'+
          (listening ? '<p lang="en">'+esc(raw.say)+'</p>'+meaning(raw.ko) : '')+'</div>')+
          button(current+1 === pool.length ? "결과 보기" : "다음 문제","next","btn navy");
        $("#next",el).focus({preventScroll:true});
        $("#next",el).onclick = () => {
          current++;
          if (current < pool.length) { draw(); el.scrollIntoView({block:"nearest"}); }
          else finish();
        };
      }
      if (options) {
        $$(".opt",el).forEach((btn,i) => btn.onclick = () => answer(options[i], i===right));
        return;
      }
      if (raw.t === "write") {
        const input = $("#wr",el);
        $("#check",el).onclick = () => { const mine = input.value.trim(); if (!mine) return input.focus(); answer(mine, writeOk(raw, mine)); };
        input.onkeydown = e => { if (e.key === "Enter") $("#check",el).click(); };
        return;
      }
      if (raw.t === "match") {
        const n = raw.pairs.length, rightOrder = shuffle(raw.pairs.map((_,i)=>i));
        const link = {}; let sel = null;
        const color = i => 'm'+(Object.keys(link).map(Number).sort((a,b)=>a-b).indexOf(i) % 5);
        function paint() {
          $("#mL",el).innerHTML = raw.pairs.map((pr,i) => '<button type="button" class="btn ml'+(link[i] != null ? ' paired '+color(i) : '')+(sel === i ? ' sel' : '')+'" data-l="'+i+'"'+(/^[A-Za-z]/.test(pr[0]) ? ' lang="en"' : '')+'>'+esc(pr[0])+'</button>').join("");
          const owner = {}; Object.keys(link).forEach(l => owner[link[l]] = Number(l));
          $("#mR",el).innerHTML = rightOrder.map(j => '<button type="button" class="btn mr'+(owner[j] != null ? ' paired '+color(owner[j]) : '')+'" data-r="'+j+'"'+(/^[A-Za-z]/.test(raw.pairs[j][1]) ? ' lang="en"' : '')+'>'+esc(raw.pairs[j][1])+'</button>').join("");
          $("#check",el).disabled = Object.keys(link).length !== n;
        }
        $("#mL",el).onclick = e => { const b = e.target.closest("[data-l]"); if (!b || b.disabled) return; const i = Number(b.dataset.l);
          if (link[i] != null) { delete link[i]; sel = null; } else sel = sel === i ? null : i; paint(); };
        $("#mR",el).onclick = e => { const b = e.target.closest("[data-r]"); if (!b || b.disabled) return; const j = Number(b.dataset.r);
          const l = Object.keys(link).find(k => link[k] === j);
          if (l != null) { delete link[l]; paint(); return; }
          if (sel == null) return toast("왼쪽을 먼저 눌러요."); link[sel] = j; sel = null; paint(); };
        $("#check",el).onclick = () => {
          const ok = raw.pairs.every((_,i) => link[i] === i);
          answer(raw.pairs.map((pr,i) => pr[0]+" → "+raw.pairs[link[i]][1]).join(" / "), ok);
          $$("#mL button",el).forEach(b => { const i = Number(b.dataset.l); b.classList.add(link[i] === i ? "correct" : "incorrect"); });
        };
        paint();
        return;
      }
      function place() {
        const chip = i => '<button class="btn" type="button" lang="en" data-word="'+i+'">'+esc(tokens[i])+'</button>';
        $("#placed",el).innerHTML = picked.map(chip).join("") || '<span class="muted">아래 낱말을 순서대로 눌러요.</span>';
        $("#chips",el).innerHTML = shuffled.filter(i=>!picked.includes(i)).map(chip).join("");
        $("#check",el).disabled = picked.length !== tokens.length;
      }
      $("#placed",el).onclick = e => {
        if (e.target.dataset.word == null) return;
        picked = picked.filter(i => i !== Number(e.target.dataset.word));
        place();
      };
      $("#chips",el).onclick = e => {
        if (e.target.dataset.word == null) return;
        picked.push(Number(e.target.dataset.word));
        place();
      };
      $("#check",el).onclick = () => {
        const mine = picked.map(i=>tokens[i]).join(sorting ? " → " : " ");
        answer(mine, sorting ? picked.every((v,i)=>v===i) : mine===raw.a);
      };
      place();
    }
    function finish() {
      const score = result.filter(r=>r.ok).length;
      let status = "";
      if (mode === "quiz") {
        const prev = P.units[unit.id];
        const now = new Date().toISOString();
        const best = Math.max(score,prev?.best || 0);
        P.units[unit.id] = {best,last:score,tries:(prev?.tries || 0)+1,passed:best>=PASS,at:now};
        P.log = [...P.log,{u:unit.id,s:score,t:now}].slice(-400);
        result.forEach(r => record(r.raw,r.ok,mode));
        save();
        status = '<p class="stars">'+('★'.repeat(stars(score))+'☆'.repeat(3-stars(score)))+'</p><p>'+
          (score>=PASS ? '통과했어요!' : '8개 이상 맞히면 통과해요.')+' · 최고 '+best+'/10</p>';
      } else if (mode === "skill") {
        const prev = P.skill[unit.id];
        P.skill[unit.id] = {best:Math.max(score, prev?.best || 0), last:score, n:pool.length, tries:(prev?.tries || 0)+1, at:new Date().toISOString()};
        save();
        status = '<p>'+(score === pool.length ? '모두 맞혔어요! 퀴즈에 도전해요.' : '틀린 문제는 오답노트에서 다시 풀 수 있어요.')+'</p>';
      }
      const misses = result.filter(r=>!r.ok);
      el.innerHTML = '<section class="card center"><h2>'+labels[mode]+' 결과 · '+score+' / '+pool.length+'</h2>'+status+
        '<div class="row-btns center-b">'+(quiz ? button(mode === "practice" && unit.skill.length ? "실력 다지기" : "퀴즈 풀기","toQuiz","btn navy") : '')+
        (again ? button("다시 풀기","again") : '')+
        '<a class="btn" href="#/">학습 지도</a><a class="btn" href="#/note">오답노트</a></div></section>'+
        (misses.length ? '<section class="card"><h2>틀린 문항 해설</h2>'+misses.map(({raw,mine}) =>
          '<article class="correction"><h3>'+esc(raw.k)+'</h3><p class="eng">'+english(raw.q || raw.say || raw.ko || "")+'</p>'+
          (raw.ko && (raw.q || raw.say) ? meaning(raw.ko) : '')+'<p>내 답 · '+esc(mine)+'</p><p><b>정답 · '+answerHtml(raw)+
          '</b></p><p>'+esc(raw.ex || raw.a)+'</p></article>').join("")+'</section>' : "");
      header();
      if (again) $("#again",el).onclick = again;
      if (quiz) $("#toQuiz",el).onclick = quiz;
      el.scrollIntoView({block:"start"});
    }
    draw();
  }

  function noteView() {
    const entries = Object.entries(P.wrong).filter(([key]) => items.has(key))
      .sort((a,b) => Date.parse(a[1].at)-Date.parse(b[1].at));
    main('<section class="card"><h2>오답노트 · '+entries.length+'문항</h2><p>'+
      (entries.length ? '다시 풀어서 맞히면 오답노트에서 빠져요.' : '연습이나 퀴즈에서 틀린 문항이 여기에 모여요.')+'</p>'+
      (entries.length ? button(Math.min(QN,entries.length)+'문항 다시 풀기',"review","btn navy") : '')+
      '</section><div id="reviewBody">'+allUnits.map(u => {
        const list = entries.filter(([,w])=>w.unit===u.id);
        return list.length ? '<section class="card"><h3>'+label(u, true)+'</h3><ul>'+list.map(([key,w])=>{
          const raw = items.get(key);
          return '<li>'+esc(raw.q?.split("\n")[0]?.replaceAll("~","") || raw.ko || raw.k)+' · '+w.n+'번 틀림</li>';
        }).join("")+'</ul></section>' : '';
      }).join("")+'</div>');
    if ($("#review")) $("#review").onclick = () => {
      $("#review").hidden = true;
      run("review",null,entries.slice(0,QN).map(([key])=>items.get(key)),$("#reviewBody"),noteView);
    };
  }

  const formatDate = iso => iso ? new Date(iso).toLocaleString("ko-KR",{timeZone:"Asia/Seoul"}) : "—";
  const table = (headers, rows, id = "") => '<div class="tbl-wrap"><table class="tt" '+(id ? 'id="'+id+'"' : '')+
    '><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+
    rows.map(row=>'<tr>'+row.map(cell=>'<td>'+cell+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
  async function viewTeacher() {
    if (!state.admin) return home();
    const token = view;
    main('<section class="card center muted">학생 기록을 불러오는 중…</section>');
    try {
      const [rows, roster] = await Promise.all([
        allRows(()=>client().from("bb_progress").select("email,data,updated_at").order("email")),
        allRows(()=>client().from("roster").select("email,name").order("email")).catch(()=>[])
      ]);
      if (view !== token) return;
      const names = new Map(roster.map(r=>[String(r.email).toLowerCase(),r.name]));
      const list = rows.map(row => {
        const d = norm(row.data), email = String(row.email).toLowerCase();
        const recent = [...Object.values(d.units).map(v=>v.at), ...Object.values(d.wrong).map(v=>v.at)]
          .filter(Boolean).sort().at(-1);
        return {email,name:names.get(email)||"",d,recent};
      });
      drawTeacher(list);
    } catch (e) {
      if (view === token) main('<section class="card"><h2>불러오지 못했어요</h2><p>'+esc(e.message || e)+'</p>'+
        button("다시 시도","teacherRetry")+'</section>');
      if ($("#teacherRetry")) $("#teacherRetry").onclick = viewTeacher;
    }
  }
  function drawTeacher(all) {
    const g = tGrade, gu = GRADES[g].units, key = diagKey(g);
    // 고른 학년에서 진단을 넣었거나 주제를 하나라도 푼 학생만 보여 줘요.
    const list = all.filter(x => x.d[key] || gu.some(u => x.d.units[u.id] || x.d.skill?.[u.id]));
    const columns = ["이메일","이름","검사지","틀린 번호 수","추천 주제 수","통과 주제","평균 점수","최근 학습일"];
    const values = list.map(({email,name,d,recent})=>{
      const logs = d.log.filter(e => gradeOf(e.u) === g);
      return [email,name,d[key]?.form||"—",d[key]?.wrong.length ?? "—",rec(d[key],g).length,
        gu.filter(u=>d.units[u.id]?.passed).length+"/"+gu.length,
        logs.length ? (logs.reduce((t,e)=>t+e.s,0)/logs.length).toFixed(1) : "—",formatDate(recent)];
    });
    main('<section class="card">'+gradeTabs(g,"tGradeTabs")+'<div class="t-head"><h2>'+g+'학년 학습 현황 · '+list.length+'명</h2>'+
      button("CSV 내려받기","csv")+'</div><p class="note">평균 점수는 저장된 최근 퀴즈 기록(최대 400회) 중 이 학년 주제의 10점 만점 평균이에요.</p>'+
      table(columns, values.map((row,i)=>['<button class="btn sm student" data-student="'+i+'">'+esc(row[0])+'</button>',
      ...row.slice(1).map(esc)]))+'</section><div id="studentDetail"></div>'+
      '<section class="card"><h2>주제별 통과율</h2><p class="note">전체 기록 학생 중 주제를 통과한 비율이에요.</p>'+
      table(["주제","응시","통과","통과율"],gu.map(u=>{
        const tried = list.filter(x=>x.d.units[u.id]?.tries).length;
        const pass = list.filter(x=>x.d.units[u.id]?.passed).length;
        return [label(u),tried,pass,list.length ? Math.round(100*pass/list.length)+'%' : "—"];
      }))+'</section><section class="card"><h2>설정</h2><label class="form-row"><input type="checkbox" id="ext"'+
      (external() ? ' checked' : '')+'> 학교 밖 구글 계정도 로그인 허용 (기본: 끔)</label></section>');
    $("#tGradeTabs").onclick = e => {
      const b = e.target.closest("[data-grade]");
      if (!b || Number(b.dataset.grade) === g) return;
      tGrade = Number(b.dataset.grade);
      drawTeacher(all);
    };
    $$(".student").forEach(b => b.onclick = () => {
      const {email,name,d} = list[Number(b.dataset.student)];
      const detail = $("#studentDetail");
      detail.innerHTML = '<section class="card"><h2>'+esc(name || email)+'</h2><p>오답 '+Object.keys(d.wrong).length+'문항</p>'+
        table(["주제","실력 다지기","퀴즈 최고","최근","시도","통과"],gu.map(u=>{
          const p = d.units[u.id] || {}, k = (d.skill || {})[u.id];
          return [label(u),k ? k.best+"/"+k.n : "—",p.best ?? "—",p.last ?? "—",p.tries || 0,p.passed ? "통과" : "—"];
        }))+'</section>';
      detail.scrollIntoView({block:"start"});
    });
    $("#csv").onclick = () => {
      const csvCell = value => {
        let text = String(value);
        if (/^[=+\-@\t\r\n]/.test(text)) text = "'"+text;
        return '"'+text.replaceAll('"','""')+'"';
      };
      const csv = [columns,...values].map(row=>row.map(csvCell).join(",")).join("\r\n");
      const url = URL.createObjectURL(new Blob(["\uFEFF",csv],{type:"text/csv;charset=utf-8"}));
      const a = document.createElement("a");
      a.href = url;
      a.download = "my-basic-boost-"+g+"grade.csv";
      a.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
    };
    $("#ext").onchange = async function () {
      const value = this.checked;
      this.disabled = true;
      try {
        const r = await client().from("bb_settings").upsert({key:"allow_external",value});
        if (r.error) throw r.error;
        state.settings.allow_external = value;
        toast(value ? "학교 밖 계정도 로그인할 수 있어요." : "학교 계정만 로그인할 수 있어요.");
      } catch (e) {
        this.checked = external();
        toast("설정을 저장하지 못했어요.");
      } finally {
        this.disabled = false;
      }
    };
  }

  boot();
})();
