(function () {
  "use strict";

  const GOOGLE_CLIENT_ID = "359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com";
  const SB_URL = "https://jkxdhyvnrvsiokbbbjtu.supabase.co";
  const SB_KEY = "sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF";
  const PASS = 8, QN = 10;
  const floors = [
    {n: 1, name: "낱말의 종류", detail: "품사", short: "낱말의 종류"},
    {n: 2, name: "문장의 역할", detail: "문장성분", short: "문장의 역할"},
    {n: 3, name: "낱말 덩어리", detail: "구", short: "낱말 덩어리"},
    {n: 4, name: "문장 속 문장", detail: "절", short: "문장 속 문장"},
    {n: 5, name: "고등 준비", detail: "", short: "고등 준비"}
  ];

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const array = value => Array.isArray(value) ? value : [];
  const words = s => String(s ?? "").split(" ");
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[c]));
  const markedText = s => esc(s).replace(/&lt;u&gt;([^]*?)&lt;\/u&gt;/gi, "<u>$1</u>");
  const inline = s => /^[\s]*[A-Za-z]/.test(s ?? "") && !/[가-힣]/.test(s) ? ` lang="en"` : "";
  function lget(k, fallback) {
    try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch (e) { return fallback; }
  }
  function lset(k, value) {
    try { localStorage.setItem(k, JSON.stringify(value)); } catch (e) {}
  }
  function shuffle(list) {
    const result = list.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  let toastT;
  function toast(message) {
    const el = $("#toast");
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toastT);
    toastT = setTimeout(() => { el.hidden = true; }, 2600);
  }
  function jump(el) {
    el.scrollIntoView({block:"start"});
    el.focus({preventScroll:true});
  }
  const button = (label, id, cls = "btn") => `<button type="button" class="${cls}" id="${id}">${label}</button>`;
  const link = (label, path, cls = "btn") => `<a class="${cls}" href="${path}">${label}</a>`;
  const heading = (title, desc = "", extra = "") => `<section class="card page-head"><h2>${title}</h2>${desc ? `<p>${desc}</p>` : ""}${extra}</section>`;
  const unitName = u => `${u.id} ${esc(u.title)}`;
  const floorName = f => `${f.n}층 ${f.name}${f.detail ? `(${f.detail})` : ""}`;
  const unitPath = u => `#/u/${u.id}`;
  const starCount = score => Math.max(0, Math.min(3, (Number(score) || 0) - 7));
  function stars(score) {
    const n = starCount(score);
    return `<span class="stars" aria-label="별 ${n}개"><span aria-hidden="true">${"★".repeat(n)}<span class="empty-star">${"☆".repeat(3 - n)}</span></span></span>`;
  }

  // Script load order gives real content precedence over the temporary fixtures.
  const byUnit = new Map();
  for (const unit of array(window.SX_UNITS)) {
    if (!unit || !/^[1-5]-\d+$/.test(unit.id) || byUnit.has(unit.id)) continue;
    byUnit.set(unit.id, unit);
  }
  const itemByKey = new Map();
  const types = new Set(["mc", "tag", "span", "sort", "order", "ox"]);
  const units = Array.from(byUnit.values()).sort((a, b) => a.id.localeCompare(b.id, "en", {numeric:true})).map(raw => {
    const unit = {...raw, stage:Number(raw.id.split("-")[0]), cards:array(raw.cards).filter(Boolean)};
    for (const mode of ["practice", "quiz"]) {
      unit[mode] = array(raw[mode]).flatMap((item, i) => {
        if (!item || !types.has(item.t)) return [];
        const key = `${unit.id}-${mode[0]}${i + 1}`;
        const entry = {...item, key, unit:unit.id, stage:unit.stage};
        itemByKey.set(key, entry);
        return [entry];
      });
    }
    byUnit.set(unit.id, unit);
    return unit;
  });

  // Browser speech synthesis, using the same preference as Basic Boost.
  let voice = null;
  const TTS = typeof window.speechSynthesis !== "undefined" && typeof window.SpeechSynthesisUtterance !== "undefined";
  function pickVoice() {
    try {
      const voices = window.speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang));
      voice = voices.find(v => /en[-_]US/i.test(v.lang) && /Google|Samantha|Jenny|Aria|Zira/i.test(v.name)) ||
        voices.find(v => /en[-_]US/i.test(v.lang)) || null;
    } catch (e) { voice = null; }
  }
  if (TTS) {
    pickVoice();
    window.speechSynthesis.addEventListener("voiceschanged", pickVoice);
  }
  function stopSpeech() { if (TTS) window.speechSynthesis.cancel(); }
  function speak(text) {
    if (!TTS || !text) return false;
    try {
      stopSpeech();
      const utterance = new window.SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = 0.8;
      if (voice) utterance.voice = voice;
      window.speechSynthesis.speak(utterance);
      return true;
    } catch (e) { return false; }
  }

  // Google Identity Services and the Basic Boost local/server save protocol.
  const state = {email:"", admin:false, ready:false, settings:{allow_external:false}};
  const blank = () => ({units:{}, wrong:{}, log:[], place:null, last:""});
  const norm = value => ({...blank(), ...value, units:value?.units || {}, wrong:value?.wrong || {}, log:array(value?.log)});
  const localKey = () => "sx.p." + state.email;
  const external = () => [true, "true"].includes(state.settings.allow_external);
  let P = blank(), at = "", synced = "", saveT, inFlight, saveFail = false, view = 0, sb;
  const client = () => sb || (sb = window.supabase.createClient(SB_URL, SB_KEY, {auth:{persistSession:true, autoRefreshToken:true}}));
  function showLogin(message) {
    state.ready = false;
    $("#nav").innerHTML = link("학생 설명서", "guide.html", "btn quiet");
    $("#main").innerHTML = `<section class="card login">
      <div class="login-copy"><h2>문장을 열어 봐요</h2><p>낱말의 종류와 문장 속 역할을<br>색과 블록으로 익혀요.</p>
      ${message ? `<p class="err">${esc(message)}</p>` : ""}
      <div id="gsi" aria-label="구글 로그인"></div><p class="note">학교 구글 계정(@smy.ms.kr)으로 로그인하세요.</p></div>
      <div class="login-figure">${building(false)}</div></section>`;
    const target = $("#gsi");
    const start = Date.now();
    function draw() {
      if (!target.isConnected) return;
      const gis = window.google?.accounts?.id;
      if (!gis) {
        if (Date.now() - start < 12000) return setTimeout(draw, 300);
        target.textContent = "구글 로그인 버튼을 불러오지 못했어요. 페이지를 새로고침해 주세요.";
        return;
      }
      gis.initialize({client_id:GOOGLE_CLIENT_ID, callback:async response => {
        try {
          const result = await client().auth.signInWithIdToken({provider:"google", token:response.credential});
          if (result.error) throw result.error;
          boot();
        } catch (e) { showLogin("로그인하지 못했어요. " + (e.message || e)); }
      }});
      gis.renderButton(target, {theme:"filled_blue", size:"large", text:"signin_with", locale:"ko", shape:"pill"});
    }
    draw();
  }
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
        const result = await client().from("sx_progress").upsert({email:state.email, data:snapshot, updated_at:sent}, {onConflict:"user_id"});
        if (result.error) throw result.error;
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
      const result = await client().auth.getSession();
      if (result.error) throw result.error;
      const session = result.data.session;
      if (!session) return showLogin();
      state.email = String(session.user.email || "").toLowerCase();
      const [admin, settings] = await Promise.all([client().rpc("is_admin"), client().from("sx_settings").select("key,value")]);
      state.admin = admin.data === true && !admin.error;
      if (settings.error) throw settings.error;
      state.settings = {allow_external:false};
      for (const setting of settings.data || []) state.settings[setting.key] = setting.value;
      if (!/@smy\.ms\.kr$/.test(state.email) && !state.admin && !external()) {
        await client().auth.signOut();
        return showLogin("학교 계정(@smy.ms.kr)으로 로그인해 주세요. 지금: " + state.email);
      }
      const remote = await client().from("sx_progress").select("data,updated_at").eq("email", state.email).maybeSingle();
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
      if (!location.hash.startsWith("#/u/") && !state.admin && !lget(localKey() + ".colors", false) && !P.last && !P.place && !P.log.length) {
        history.replaceState(null, "", "#/colors");
      }
      state.ready = true;
      route();
    } catch (e) {
      console.warn(e);
      $("#main").innerHTML = `<section class="card center"><h2>학습 화면을 불러오지 못했어요.</h2><p>잠시 후 다시 시도해 주세요.</p>${button("다시 시도", "retry")}</section>`;
      $("#retry").onclick = boot;
    }
  }

  function header() {
    const count = noteEntries().length;
    $("#nav").innerHTML = link("학습 지도", "#/", "btn quiet") +
      link(`오답노트${count ? ` <span class="count">${count}</span>` : ""}`, "#/note", "btn quiet") +
      link("설명서", "guide.html", "btn quiet") + (state.admin ? link("교사", "#/teacher", "btn quiet") : "") +
      button("로그아웃", "out", "btn quiet logout");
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
    window.scrollTo(0, 0);
    if (view > 1) $("#main").focus({preventScroll:true});
  }
  $("#main").addEventListener("click", event => {
    const audio = event.target.closest("[data-say]");
    if (audio && !speak(audio.dataset.say)) toast("이 기기에서 음성을 재생할 수 없어요.");
    const floor = event.target.closest("[data-floor-link]");
    if (floor) {
      event.preventDefault();
      const section = $("#floor-" + floor.dataset.floorLink);
      if (section) jump(section);
    }
  });
  window.addEventListener("hashchange", () => { if (state.ready) route(); });
  function route() {
    view++;
    stopSpeech();
    const hash = location.hash;
    if (hash === "#/colors") return colors();
    if (hash === "#/place") return place();
    if (hash === "#/mix") return mix();
    if (hash === "#/note") return note();
    if (hash === "#/teacher" && state.admin) return viewTeacher();
    if (hash.startsWith("#/u/")) {
      const unit = byUnit.get(hash.slice(4));
      if (unit) return unitView(unit);
      return main(heading("단원을 찾을 수 없어요", "학습 지도에서 열 수 있는 단원을 골라요.", link("학습 지도", "#/")));
    }
    home();
  }

  function building(interactive) {
    const rows = floors.slice().reverse().map((f, i) => {
      const y = 43 + i * 69;
      const group = units.filter(u => u.stage === f.n);
      const passed = group.filter(u => P.units[u.id]?.passed).length;
      const status = `${group.length}개 단원 · ${passed}개 통과`;
      const start = interactive ? `<a href="#floor-${f.n}" data-floor-link="${f.n}" aria-label="${f.n}층 ${f.short}, ${status}">` : "<g>";
      return `${start}<g class="building-floor floor-${f.n}">
        <path class="slab-side" d="M312 ${y}l35 -15v56l-35 15z"/>
        <path class="slab-top" d="M25 ${y}l35 -15h287l-35 15z"/>
        <rect class="slab-front" x="24" y="${y}" width="290" height="64" rx="8"/>
        <rect class="slab-number" x="38" y="${y + 10}" width="43" height="43" rx="11"/>
        <text class="svg-number" x="59.5" y="${y + 39}" text-anchor="middle">${f.n}</text>
        <text class="svg-label" x="95" y="${y + (interactive ? 27 : 39)}">${f.short}</text>
        ${interactive ? `<text class="svg-count" x="95" y="${y + 48}">${status}</text>
        <path class="slab-meter" d="M239 ${y + 45}h43"/><path class="slab-fill" d="M239 ${y + 45}h${group.length ? 43 * passed / group.length : 0}"/>
        <path class="slab-arrow" d="M282 ${y + 21}h12m-5 -5 5 5-5 5"/>` : ""}
        <rect class="slab-hit" x="23" y="${y - 2}" width="326" height="68" rx="9"/>
      </g>${interactive ? "</a>" : "</g>"}`;
    }).join("");
    return `<svg class="building" viewBox="0 0 370 413" ${interactive ? 'aria-label="문장 건물 층별 이동"' : 'aria-hidden="true"'} xmlns="http://www.w3.org/2000/svg">
      <path class="building-ground" d="M9 391h303l48 -22M32 400h292l31 -14"/>
      <path class="building-rule" d="M351 42v319M348 42h6m-6 69h6m-6 69h6m-6 69h6m-6 69h6m-6 43h6"/>
      ${rows}</svg>`;
  }
  function home() {
    const recommended = floors.find(f => f.n === P.place?.stage);
    const resume = byUnit.get(P.last) || units.find(u => u.stage === recommended?.n && !P.units[u.id]?.passed) ||
      units.find(u => !P.units[u.id]?.passed) || units[0];
    const passed = units.filter(u => P.units[u.id]?.passed).length;
    main(`<section class="card hero"><div class="hero-copy">
        <p class="overline">학습 지도</p><h2>문장 건물</h2>
        <p class="hero-desc">낱말에서 절까지, 문장 속 구조를<br class="wide-only"> 한 층씩 살펴봐요.</p>
        <div class="hero-actions">
          ${resume ? link(`<span>이어서 하기<span class="resume-title">${esc(resume.title)}</span></span><span aria-hidden="true">→</span>`, unitPath(resume), "btn navy resume") : ""}
          ${link(`레벨 찾기${recommended ? ` <span class="recommend">${recommended.n}층 추천</span>` : ""}`, "#/place", "btn")}
          ${link("섞어 풀기", "#/mix")}${link("오답노트", "#/note")}${link("색 약속", "#/colors")}
        </div>
      </div><div class="hero-figure">${building(true)}</div></section>
      <div class="map-heading"><h2>층별 단원</h2><span class="pill">${passed} / ${units.length} 단원 통과</span></div>
      ${floors.map(f => {
        const list = units.filter(u => u.stage === f.n);
        return `<section class="floor-section floor-${f.n}" id="floor-${f.n}" tabindex="-1">
          <header class="floor-head"><div class="floor-number">${f.n}층</div><h3>${f.name}${f.detail ? ` <span>${f.detail}</span>` : ""}</h3>
          <span class="floor-total">${list.length}개 단원</span></header>
          ${list.length ? `<div class="tiles-u">${list.map(u => {
            const best = P.units[u.id]?.best;
            return `<a class="tile-u" href="${unitPath(u)}">
              <span class="tile-top"><span class="unit-icon" aria-hidden="true">${esc(u.icon || "▤")}</span><span class="pill">${esc(u.level)}</span></span>
              <span class="tile-title"><span class="unit-id">${u.id}</span> ${esc(u.title)}</span>
              <span class="tile-score">${stars(best)}<span>최고 ${best == null ? "—" : `${esc(best)}/10`}</span></span></a>`;
          }).join("")}</div>` : '<p class="floor-empty muted">이 층의 단원을 준비하고 있어요.</p>'}
        </section>`;
      }).join("")}`);
  }

  // A label is carried by text, color, and (for modifiers) a dashed outline.
  const grammar = {
    명사:["blue"], 대명사:["cyan"], 동사:["red","V"], 형용사:["green"], 부사:["amber"], 전치사:["violet"],
    접속사:["pink"], 감탄사:["orange"], 관사:["gray"], 주어:["blue","S"], 목적어:["green","O"],
    간접목적어:["green","IO"], 직접목적어:["green","DO"], 보어:["violet","C"], 목적격보어:["violet","OC"],
    수식어:["gray","M"], 명사구:["blue"], 형용사구:["green"], 부사구:["amber"],
    명사절:["blue"], 형용사절:["green"], 부사절:["amber"], 주절:["gray"], 등위절:["gray"]
  };
  const kinds = [["명사","명사구","명사절"],["형용사","형용사구","형용사절"],["부사","부사구","부사절"]];
  const colorClass = label => `tone-${grammar[label]?.[0] || "neutral"}${label === "수식어" ? " modifier" : ""}`;
  function labelText(label, role = false) {
    const code = role ? grammar[label]?.[1] : "";
    return `${code ? `<span class="role-code" aria-hidden="true">${code}</span> ` : ""}${esc(label)}`;
  }
  const labelPill = (label, role = false) => `<span class="grammar-label ${colorClass(label)}">${labelText(label, role)}</span>`;
  const table = (headers, rows, label = "") => `<div class="tbl-wrap" tabindex="0" role="region" aria-label="${esc(label || "표")}"><table class="tt"><thead><tr>${headers.map(h => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  function colors() {
    lset(localKey() + ".colors", true);
    const definitions = [
      ["명사", "사람·물건·장소 등의 이름"], ["대명사", "명사를 대신하는 말"], ["동사", "움직임이나 상태를 나타내는 말"],
      ["형용사", "명사의 특징을 알려 주는 말"], ["부사", "동사·형용사·다른 부사나 문장을 꾸미는 말"], ["전치사", "명사 앞에서 시간·장소 등의 관계를 나타내는 말"],
      ["접속사", "낱말이나 문장을 이어 주는 말"], ["감탄사", "느낌을 바로 나타내는 말"], ["관사", "명사 앞의 a, an, the"]
    ];
    const roles = [
      ["주어", "누가 또는 무엇이"], ["동사", "무엇을 하거나 어떤 상태인지"], ["목적어", "동작의 대상"],
      ["간접목적어", "누구에게"], ["직접목적어", "무엇을"], ["보어", "주어를 보충해 설명하는 말"],
      ["목적격보어", "목적어를 보충해 설명하는 말"], ["수식어", "덧붙이는 말 · 빼도 문장이 돼요"]
    ];
    main(heading("색 약속", "품사는 낱말의 이름표예요. 문장성분은 문장 안에서 맡은 역할이에요.", link("학습 지도로", "#/", "btn navy")) +
      `<section class="card ladder-card"><h2>색 사다리</h2><p>구와 절도 큰 낱말 하나처럼 명사·형용사·부사의 일을 할 수 있어요.</p>
      <div class="ladder"><div class="ladder-head"><span>낱말</span><span>구</span><span>절</span></div>
      ${kinds.map(row => `<div class="ladder-row ${colorClass(row[0])}">${row.map((label, i) =>
        `<div class="ladder-step">${i ? '<span class="ladder-arrow" aria-hidden="true">→</span>' : ""}${labelPill(label)}</div>`).join("")}</div>`).join("")}</div>
      <h3>세 가지 시험</h3><div class="tests">${[
        ["명사절", '덩어리를 <span lang="en">it / something</span>으로 바꾸어 봐요.'],
        ["형용사절", "바로 앞 명사를 꾸미는지 살펴봐요."],
        ["부사절", "빼도 문장이 되고 때·이유·조건·양보를 더하는지 살펴봐요."]
      ].map(([label, text]) => `<div class="test">${labelPill(label)}<p>${text}</p></div>`).join("")}</div></section>
      <div class="color-tables"><section class="card"><h2>품사</h2>${table(["이름표","뜻"], definitions.map(([label, text]) => [labelPill(label), text]), "품사 색 약속")}</section>
      <section class="card"><h2>문장성분</h2>${table(["역할","뜻"], roles.map(([label, text]) => [labelPill(label, true), text]), "문장성분 색 약속")}</section></div>`);
  }

  function segment(sentence, ranges) {
    const tokens = words(sentence);
    const starts = new Map(array(ranges).map(([first, last, label], i) => [first, {last, label, i}]));
    const chunks = [];
    for (let n = 0; n < tokens.length;) {
      const part = starts.get(n);
      if (part && part.last >= n && part.last < tokens.length) {
        chunks.push({...part, text:tokens.slice(n, part.last + 1).join(" ")});
        n = part.last + 1;
      } else {
        chunks.push({text:tokens[n]});
        n++;
      }
    }
    return chunks;
  }
  function block(text, label, role = true) {
    return `<span class="block ${colorClass(label)}"><span class="block-word" lang="en">${esc(text)}</span>${label ? `<span class="block-label">${labelText(label, role)}</span>` : ""}</span>`;
  }
  const blockLine = (parts, role = true) => `<div class="block-line">${array(parts).map(([text, label]) => block(text, label, role)).join(" ")}</div>`;
  function bracketParts(sentence) {
    const frames = [{parts:[], text:""}];
    for (const char of String(sentence ?? "")) {
      const frame = frames[frames.length - 1];
      if (char === "[") {
        if (frame.text) frame.parts.push(frame.text);
        frame.text = "";
        const parts = [];
        frame.parts.push(parts);
        frames.push({parts, text:""});
      } else if (char === "]" && frames.length > 1) {
        if (frame.text) frame.parts.push(frame.text);
        frames.pop();
      } else frame.text += char;
    }
    for (const frame of frames) if (frame.text) frame.parts.push(frame.text);
    return frames[0].parts;
  }
  function nest(sentence, label, role) {
    const render = (parts, depth = 0) => parts.map(part => {
      if (typeof part === "string") return esc(part);
      const caption = depth === 0 ? `${labelPill(label)}${role ? labelPill(role, true) : ""}` : "";
      return `<span class="nest-block ${colorClass(label)}"><span class="nest-body"><b aria-hidden="true">[</b>${render(part, depth + 1)}<b aria-hidden="true">]</b></span>${caption ? `<span class="nest-label" lang="ko">${caption}</span>` : ""}</span>`;
    }).join("");
    return `<div class="nest-line" lang="en">${render(bracketParts(sentence))}</div>`;
  }
  function diagram(d) {
    if (!d) return "";
    let content = "";
    if (d.type === "blocks") content = blockLine(d.parts);
    if (d.type === "pos") content = blockLine(d.words, false);
    if (d.type === "nest") content = nest(d.s, d.label, d.role);
    if (d.type === "table") content = table(array(d.head).map(markedText), array(d.rows).map(row => array(row).map(markedText)), "개념 비교표");
    return content ? `<div class="diagram diagram-${d.type}">${content}</div>` : "";
  }
  function examples(list) {
    if (!array(list).length) return "";
    return `<ul class="examples">${list.map(ex => `<li><div>
      ${array(ex.mark).length ? `<div class="marked-example">${segment(ex.en, ex.mark).map(p => p.label ? block(p.text, p.label, false) : `<span class="plain-word" lang="en">${esc(p.text)}</span>`).join(" ")}</div>` : `<p class="eng" lang="en">${esc(ex.en)}</p>`}
      <p class="translation">${esc(ex.ko)}</p></div><button class="spk" type="button" data-say="${esc(ex.en)}" aria-label="예문 영어 듣기">🔊</button></li>`).join("")}</ul>`;
  }

  function unitView(unit) {
    if (P.last !== unit.id) {
      P.last = unit.id;
      save();
    }
    const index = units.indexOf(unit);
    const previous = units[index - 1], next = units[index + 1];
    main(`<section class="card page-head unit-head"><div class="unit-intro">
      <span class="unit-icon" aria-hidden="true">${esc(unit.icon || "▤")}</span><div>
      <p class="overline">${unit.stage}층 · ${esc(unit.level)} · ${unit.id}</p><h2>${esc(unit.title)}</h2>
      <p class="unit-english" lang="en">${esc(unit.en)}</p></div></div><p>${esc(unit.goal)}</p>
      <div class="tabs" aria-label="학습 순서">
      ${["개념", "연습", "퀴즈"].map((label, i) => `<button class="btn" type="button" id="step-${i}" aria-controls="step-body" aria-pressed="false"><span>${i + 1}</span> ${label}</button>`).join("")}</div></section>
      <div id="step-body"></div><nav class="unit-nav" aria-label="단원 이동">
      ${previous ? link(`← 이전<span>${esc(previous.title)}</span>`, unitPath(previous)) : "<span></span>"}
      ${next ? link(`다음 →<span>${esc(next.title)}</span>`, unitPath(next)) : ""}</nav>`);
    const target = $("#step-body");
    let cardIndex = 0;
    function concept(focus = false) {
      const card = unit.cards[cardIndex];
      if (!card) {
        target.innerHTML = `<section class="card"><p>개념 카드를 준비하고 있어요.</p>${button("연습으로 가기", "start-practice", "btn navy")}</section>`;
      } else {
        target.innerHTML = `<section class="card concept"><div class="concept-meter" role="status">
          <span>개념 카드</span><span>${cardIndex + 1} / ${unit.cards.length}</span></div>
          <progress value="${cardIndex + 1}" max="${unit.cards.length}" aria-label="개념 카드 진행"></progress>
          <h3 tabindex="-1" id="concept-title">${esc(card.title)}</h3>
          <div class="concept-desc">${array(card.desc).map(line => `<p>${esc(line)}</p>`).join("")}</div>
          ${diagram(card.diagram)}${examples(card.ex)}${card.tip ? `<p class="tip">${esc(card.tip)}</p>` : ""}
          <div class="concept-nav">
            <button class="btn" type="button" id="prev-card" ${cardIndex === 0 ? "disabled" : ""}>← 이전 카드</button>
            ${cardIndex + 1 < unit.cards.length ? button("다음 카드 →", "next-card", "btn navy") : button("연습으로 가기 →", "start-practice", "btn navy")}
          </div></section>`;
        const move = delta => { stopSpeech(); cardIndex += delta; concept(true); };
        $("#prev-card").onclick = () => move(-1);
        if ($("#next-card")) $("#next-card").onclick = () => move(1);
        if (focus) {
          $(".concept", target).scrollIntoView({block:"start"});
          $("#concept-title", target).focus({preventScroll:true});
        }
      }
      if ($("#start-practice")) $("#start-practice").onclick = () => step(1, true);
    }
    function step(i, focus = false) {
      stopSpeech();
      $$(".tabs button").forEach((tab, j) => tab.setAttribute("aria-pressed", i === j));
      if (i === 0) return concept(focus);
      const mode = i === 1 ? "practice" : "quiz";
      const pool = i === 1 ? unit.practice : shuffle(unit.quiz).slice(0, QN);
      run(mode, pool, target, {unit, again:() => step(i, true), quiz:i === 1 ? () => step(2, true) : null, focus});
    }
    $$(".tabs button").forEach((tab, i) => { tab.onclick = () => step(i, true); });
    step(0);
  }

  const questionNames = {mc:"골라 보기", tag:"꼬리표 붙이기", span:"괄호 치기", sort:"분류하기", order:"문장 만들기", ox:"맞다 / 틀리다"};
  const modes = {practice:"연습", quiz:"퀴즈", place:"레벨 찾기", mix:"섞어 풀기", review:"오답 복습"};
  const instructions = {
    tag:"밑줄 친 덩어리를 누른 뒤 꼬리표를 골라요. 모든 덩어리에 붙이면 확인할 수 있어요.",
    span:"첫 낱말, 끝 낱말 순서로 눌러요. 한 낱말이면 같은 낱말을 두 번 눌러요.",
    sort:"낱말을 누른 뒤 상자를 눌러요. 상자 속 낱말을 누르면 다시 뺄 수 있어요.",
    order:"낱말을 문장 순서대로 눌러요. 위에 놓인 낱말을 다시 누르면 빠져요."
  };
  function newQuestion(raw) {
    const tokens = raw.t === "order" ? words(raw.a) : words(raw.s);
    const options = raw.t === "mc" ? shuffle(array(raw.o).map((text, i) => ({text, right:i === 0}))) :
      raw.t === "ox" ? [{text:"O", right:raw.a === true}, {text:"X", right:raw.a === false}] : [];
    const indexes = shuffle((raw.t === "sort" ? raw.items : tokens).map((_, i) => i));
    if (raw.t === "order" && indexes.every((i, j) => tokens[i] === tokens[j])) {
      const other = indexes.findIndex(i => tokens[i] !== tokens[indexes[0]]);
      if (other > 0) [indexes[0], indexes[other]] = [indexes[other], indexes[0]];
    }
    return {tokens, options, indexes, active:null, tags:[], span:[], assigned:[], picked:[], choice:null, locked:false};
  }
  const attrDisabled = value => value ? " disabled" : "";
  const toggle = selected => ` aria-pressed="${selected}"`;
  function control(content, action, i, cls, attrs = "") {
    return `<button type="button" class="${cls}" data-action="${action}" data-i="${i}"${attrs}>${content}</button>`;
  }
  function questionPrompt(raw) {
    const prompt = raw.q || raw.ko;
    return prompt ? `<p class="eng passage"${inline(prompt)}>${markedText(prompt)}</p>` : "";
  }
  function readyToCheck(raw, q) {
    if (raw.t === "tag") return raw.ask.every((_, i) => q.tags[i] != null);
    if (raw.t === "span") return q.span.length === 2;
    if (raw.t === "sort") return raw.items.every((_, i) => q.assigned[i] != null);
    if (raw.t === "order") return q.picked.length === q.tokens.length;
    return false;
  }
  function inputs(raw, q, reveal) {
    const locked = attrDisabled(q.locked);
    if (q.options.length) {
      return `<div class="opts ${raw.t === "ox" ? "ox-opts" : ""}">${q.options.map(({text,right}, i) => {
        const feedback = reveal && q.locked ? (right ? " correct" : q.choice === i ? " incorrect" : "") : "";
        const content = raw.t === "ox" ? `<span class="ox-symbol" aria-hidden="true">${text}</span><span>${i === 0 ? "맞아요" : "틀려요"}</span>` :
          `<span class="opt-no" aria-hidden="true">${i + 1}</span><span${inline(text)}>${markedText(text)}</span>`;
        return control(content, "choice", i, `opt${q.choice === i ? " selected" : ""}${feedback}`, toggle(q.choice === i) + locked);
      }).join("")}</div>`;
    }
    let body = "";
    if (raw.t === "tag") {
      body = `<div class="sentence-chips" aria-label="꼬리표를 붙일 문장">${segment(raw.s, raw.ask).map(({text,i,label}) => {
        if (i == null) return `<span class="tag-context" lang="en">${esc(text)}</span>`;
        const tag = q.tags[i];
        const wrong = q.locked && reveal && tag !== label;
        const content = `<span class="target-word" lang="en">${esc(text)}</span>${tag ? `<span class="chip-label">${esc(tag)}</span>` : ""}${wrong ? `<span class="chip-fix ${colorClass(label)}">정답 ${esc(label)}</span>` : ""}`;
        return control(content, "target", i, `btn chip tag-chip ${colorClass(tag)}${q.active === i ? " selected" : ""}${wrong ? " incorrect" : ""}`, toggle(q.active === i) + locked);
      }).join(" ")}</div><div class="choices chips" aria-label="붙일 꼬리표">${raw.opts.map((label, i) =>
        control(esc(label), "tag", i, `btn grammar-label ${colorClass(label)}`, attrDisabled(q.locked || q.active == null))).join("")}</div>`;
    } else if (raw.t === "span") {
      const [start, end = start] = q.span;
      body = `<div class="sentence-chips span-chips" aria-label="괄호를 칠 문장">${q.tokens.map((word, i) => {
        const within = i >= start && i <= end;
        const pending = q.span.length === 1;
        const content = `${i === start ? '<span class="bracket" aria-hidden="true">[</span>' : ""}${esc(word)}${i === end && !pending ? '<span class="bracket" aria-hidden="true">]</span>' : ""}`;
        return control(content, "word", i, `btn chip span-chip${within ? " in-span" : ""}`, ` lang="en"${toggle(within)}${locked}`);
      }).join(" ")}</div>`;
    } else if (raw.t === "sort") {
      const chip = i => {
        const assigned = q.assigned[i] != null;
        const [text, answer] = raw.items[i];
        const wrong = reveal && q.locked && raw.bins[q.assigned[i]] !== answer;
        return control(`<span${inline(text)}>${markedText(text)}</span>`, assigned ? "unsort" : "pick", i,
          `btn chip${q.active === i ? " selected" : ""}${wrong ? " incorrect" : ""}`, (assigned ? "" : toggle(q.active === i)) + locked);
      };
      body = `<div class="placed sort-pool chips" aria-label="분류할 낱말">${q.indexes.filter(i => q.assigned[i] == null).map(chip).join("") || '<span class="muted">모든 낱말을 옮겼어요.</span>'}</div>
        <div class="bins">${raw.bins.map((label, i) => `<section class="bin ${colorClass(label)}" data-bin="${i}">
          ${control(`${esc(label)} <span class="bin-count">${q.assigned.filter(j => j === i).length}</span>`, "bin", i, "btn bin-head", attrDisabled(q.locked || q.active == null))}
          <div class="chips bin-contents" aria-label="${esc(label)} 상자">${q.indexes.filter(j => q.assigned[j] === i).map(chip).join("")}</div></section>`).join("")}</div>`;
    } else if (raw.t === "order") {
      const chip = (i, action) => control(esc(q.tokens[i]), action, i, "btn chip", ` lang="en"${locked}`);
      body = `<div class="placed order-answer chips" aria-label="만든 문장">${q.picked.map(i => chip(i,"unordered")).join("") || '<span class="muted">만든 문장이 여기에 보여요.</span>'}</div>
        <div class="chips order-pool" aria-label="고를 낱말">${q.indexes.filter(i => !q.picked.includes(i)).map(i => chip(i,"order")).join("")}</div>`;
    }
    return `${body}<div class="check-row">${control("확인", "check", 0, "btn navy", attrDisabled(q.locked || !readyToCheck(raw,q)))}</div>`;
  }
  function evaluate(raw, q) {
    if (raw.t === "mc" || raw.t === "ox") return {ok:q.options[q.choice].right, mine:q.options[q.choice].text};
    if (raw.t === "tag") {
      return {ok:raw.ask.every(([, , label], i) => q.tags[i] === label),
        mine:segment(raw.s, raw.ask).filter(p => p.i != null).map(p => `${p.text} → ${q.tags[p.i]}`).join(" · ")};
    }
    if (raw.t === "span") {
      const [first,last] = q.span;
      return {ok:first === raw.a[0] && last === raw.a[1], mine:`[${q.tokens.slice(first,last + 1).join(" ")}]`};
    }
    if (raw.t === "sort") return {ok:raw.items.every(([, bin], i) => raw.bins[q.assigned[i]] === bin),
      mine:raw.items.map(([text], i) => `${text} → ${raw.bins[q.assigned[i]]}`).join(" · ")};
    const mine = q.picked.map(i => q.tokens[i]).join(" ");
    return {ok:mine === raw.a, mine};
  }
  function rightAnswer(raw) {
    if (raw.t === "tag") return `<div class="block-line">${segment(raw.s, raw.ask).map(p =>
      p.label ? block(p.text, p.label, !/품사/.test(raw.k)) : `<span class="plain-word" lang="en">${esc(p.text)}</span>`).join(" ")}</div>`;
    if (raw.t === "span") {
      const tokens = words(raw.s), [start,end] = raw.a;
      const label = ["명사절","형용사절","부사절","명사구","형용사구","부사구","주절","등위절"].find(type => raw.k.includes(type));
      return `<div class="span-answer eng" lang="en">${esc(tokens.slice(0,start).join(" "))} <span class="answer-range ${colorClass(label)}">[${esc(tokens.slice(start,end + 1).join(" "))}]</span> ${esc(tokens.slice(end + 1).join(" "))}</div>`;
    }
    if (raw.t === "sort") return `<div class="answer-bins">${raw.bins.map(label =>
      `<div class="answer-bin ${colorClass(label)}">${labelPill(label)}<ul>${raw.items.filter(([, bin]) => bin === label).map(([word]) =>
        `<li${inline(word)}>${markedText(word)}</li>`).join("")}</ul></div>`).join("")}</div>`;
    if (raw.t === "order") return `<p class="eng" lang="en">${esc(raw.a)}</p>`;
    if (raw.t === "ox") return `<p>${raw.a ? "O · 맞아요" : "X · 틀려요"}</p>`;
    return Object.hasOwn(grammar, raw.o[0]) ? labelPill(raw.o[0]) : `<p${inline(raw.o[0])}>${markedText(raw.o[0])}</p>`;
  }
  function record(raw, correct) {
    const prev = P.wrong[raw.key];
    if (correct) {
      if (!prev) return false;
      delete P.wrong[raw.key];
    } else {
      P.wrong[raw.key] = {unit:raw.unit, n:(prev?.n || 0) + 1, at:new Date().toISOString()};
    }
    return true;
  }

  function run(mode, pool, target, {unit, again, quiz, focus = false} = {}) {
    const title = modes[mode];
    const reveal = mode !== "quiz" && mode !== "place";
    const results = [];
    let current = 0;
    if (!pool.length) {
      target.innerHTML = `<section class="card"><h3 tabindex="-1" id="question-title">${title}</h3><p>풀 수 있는 문항을 준비하고 있어요.</p>${link("학습 지도로", "#/", "btn navy")}</section>`;
      if (focus) jump($("#question-title", target));
      return;
    }
    function draw(moveFocus) {
      const raw = pool[current];
      const q = newQuestion(raw);
      target.innerHTML = `<section class="card qcard"><div class="q-top"><span>${title} · ${current + 1} / ${pool.length}</span>
        <span class="pill">${mode === "place" ? `${raw.stage}층 · ` : ""}${questionNames[raw.t]}</span></div>
        <progress value="${current}" max="${pool.length}" aria-label="문항 진행"></progress>
        <h3 id="question-title" tabindex="-1">${esc(raw.k)}</h3>${questionPrompt(raw)}
        ${instructions[raw.t] ? `<p class="note instruction">${instructions[raw.t]}</p>` : ""}
        <div id="inputs"></div><div id="feedback" aria-live="polite"></div><div id="advance"></div></section>`;
      const box = $("#inputs", target);
      const paint = () => { box.innerHTML = inputs(raw, q, reveal); };
      const feedback = $("#feedback", target);
      function answer() {
        const result = evaluate(raw,q);
        results.push({raw, ...result});
        q.locked = true;
        if (reveal && record(raw,result.ok)) { save(); header(); }
        paint();
        $("progress", target).value = current + 1;
        feedback.innerHTML = reveal ? `<div class="feedback ${result.ok ? "correct" : "incorrect"}"><strong>${result.ok ? "✓ 잘했어요!" : "다시 살펴봐요"}</strong>
          ${result.ok ? "" : `<div class="right-answer"><b>정답</b>${rightAnswer(raw)}</div>`}<p>${esc(raw.ex)}</p></div>` : '<p class="note">답을 선택했어요.</p>';
        $("#advance", target).innerHTML = button(current + 1 === pool.length ? "결과 보기 →" : "다음 문항 →", "next-question", "btn navy");
        const next = $("#next-question", target);
        next.focus({preventScroll:true});
        next.onclick = () => {
          stopSpeech();
          current++;
          if (current < pool.length) draw(true);
          else finish();
        };
      }
      box.onclick = event => {
        const btn = event.target.closest("[data-action]") || event.target.closest("[data-bin]")?.querySelector("[data-action=bin]");
        if (!btn || btn.disabled || q.locked) return;
        const {action} = btn.dataset;
        const i = Number(btn.dataset.i);
        if (action === "choice") { q.choice = i; return answer(); }
        if (action === "check") return answer();
        let focusSelector = `[data-action="${action}"][data-i="${i}"]`;
        if (action === "target" || action === "pick") q.active = q.active === i ? null : i;
        if (action === "tag") {
          q.tags[q.active] = raw.opts[i];
          q.active = null;
          const empty = raw.ask.findIndex((_, j) => q.tags[j] == null);
          focusSelector = empty < 0 ? '[data-action="check"]' : `[data-action="target"][data-i="${empty}"]`;
        }
        if (action === "word") q.span = q.span.length === 1 && i >= q.span[0] ? [q.span[0], i] : [i];
        if (action === "bin") {
          q.assigned[q.active] = i;
          q.active = null;
          focusSelector = readyToCheck(raw,q) ? '[data-action="check"]' : '[data-action="pick"]';
        }
        if (action === "unsort") { q.assigned[i] = null; focusSelector = `[data-action="pick"][data-i="${i}"]`; }
        if (action === "order") {
          q.picked.push(i);
          focusSelector = readyToCheck(raw,q) ? '[data-action="check"]' : '[data-action="order"]';
        }
        if (action === "unordered") {
          q.picked = q.picked.filter(j => j !== i);
          focusSelector = `[data-action="order"][data-i="${i}"]`;
        }
        paint();
        $(focusSelector, box)?.focus({preventScroll:true});
      };
      paint();
      if (moveFocus) {
        $(".qcard", target).scrollIntoView({block:"start"});
        $("#question-title", target).focus({preventScroll:true});
      }
    }

    function finish() {
      const correct = results.filter(r => r.ok).length;
      const misses = results.filter(r => !r.ok);
      let status = "";
      let displayScore = `${correct} / ${pool.length}`;
      if (mode === "quiz") {
        const now = new Date().toISOString();
        const previous = P.units[unit.id] || {};
        const score = Math.floor(QN * correct / pool.length);
        const best = Math.max(score, previous.best || 0);
        P.units[unit.id] = {best, last:score, tries:(previous.tries || 0) + 1, passed:best >= PASS, at:now, prac:!!previous.prac};
        P.log = [...P.log, {u:unit.id, s:score, t:now}].slice(-400);
        results.forEach(r => record(r.raw, r.ok));
        save();
        if (pool.length !== QN) displayScore = `${score} / ${QN}`;
        status = `<div class="result-stars">${stars(score)}</div><p>${score >= PASS ? "통과했어요!" : "10점 중 8점부터 통과해요."} · 최고 ${best}/10점</p>
          ${pool.length !== QN ? `<p class="note">${pool.length}문항 중 ${correct}개를 맞혔어요. 점수는 10점 만점으로 바꿨어요.</p>` : ""}`;
      } else if (mode === "practice") {
        P.units[unit.id] = {...{best:null, last:null, tries:0, passed:false}, ...P.units[unit.id], at:new Date().toISOString(), prac:true};
        save();
        status = "<p>연습을 마쳤어요. 퀴즈에 도전해 봐요.</p>";
      } else if (mode === "place") {
        status = placeResult(results);
      }
      target.innerHTML = `<section class="card result center"><h3 id="result-title" tabindex="-1">${title} 결과</h3><div class="result-score">${displayScore}</div>${status}
        <div class="row-btns center-b">${quiz ? button("퀴즈 풀기 →", "go-quiz", "btn navy") : ""}${again ? button(mode === "review" ? "오답노트로" : "다시 하기", "again") : ""}
        ${link("학습 지도", "#/", mode === "place" ? "btn navy" : "btn")}${mode !== "review" && mode !== "place" ? link("오답노트", "#/note") : ""}</div></section>
        ${misses.length && mode !== "place" ? `<section class="card corrections"><h3>틀린 문항 해설</h3>${misses.map(({raw,mine}) =>
          `<article><h4>${esc(raw.k)}</h4>${questionPrompt(raw)}${raw.s ? `<p class="eng" lang="en">${esc(raw.s)}</p>` : ""}
          <p class="note">내 답 · ${markedText(mine)}</p><div class="right-answer"><b>정답</b>${rightAnswer(raw)}</div><p>${esc(raw.ex)}</p></article>`).join("")}</section>` : ""}`;
      header();
      if (again) $("#again", target).onclick = again;
      if (quiz) $("#go-quiz", target).onclick = quiz;
      jump($("#result-title", target));
    }
    draw(focus);
  }

  function placeResult(results) {
    const scores = {}, possible = {};
    for (const f of floors) {
      const level = results.filter(r => r.raw.stage === f.n);
      scores[f.n] = level.filter(r => r.ok).length;
      possible[f.n] = level.length;
    }
    const tested = floors.filter(f => possible[f.n]);
    const recommended = tested.find(f => scores[f.n] < Math.min(2, possible[f.n])) || tested[tested.length - 1];
    P.place = {at:new Date().toISOString(), stage:recommended.n, scores};
    save();
    return `<p><strong>${floorName(recommended)}</strong>부터 시작해 봐요.</p>
      <div class="place-scores">${floors.map(f => `<div><b>${f.n}층</b><span>${possible[f.n] ? `${scores[f.n]} / ${possible[f.n]}` : "문항 준비 중"}</span></div>`).join("")}</div>`;
  }
  function place() {
    const pool = floors.flatMap(f => shuffle(units.filter(u => u.stage === f.n).flatMap(u => u.quiz)).slice(0,3));
    const past = floors.find(f => f.n === P.place?.stage);
    main(heading("레벨 찾기", `층마다 최대 3문항을 풀고 어디서 시작하면 좋을지 알아봐요.${past ? ` 지난 추천은 ${floorName(past)}이에요.` : ""}`,
      pool.length ? button(`${pool.length}문항 시작 →`, "start-place", "btn navy") : '<p class="note">문항을 준비하고 있어요.</p>') + '<div id="place-body"></div>');
    if (!pool.length) return;
    $("#start-place").onclick = event => {
      event.currentTarget.hidden = true;
      run("place", pool, $("#place-body"), {again:place, focus:true});
    };
  }
  function mix() {
    const studied = units.filter(u => P.units[u.id]?.tries > 0);
    const eligible = (studied.length ? studied : units.filter(u => u.stage === 1)).flatMap(u => u.quiz);
    const priority = shuffle(eligible.filter(item => P.wrong[item.key]));
    const pool = [...priority, ...shuffle(eligible.filter(item => !P.wrong[item.key]))].slice(0,QN);
    main(heading("섞어 풀기", studied.length ? "공부한 단원의 문항을 섞어요. 오답이 있으면 먼저 풀어요." : "1층 문항부터 풀어 봐요.") + '<div id="mix-body"></div>');
    run("mix", pool, $("#mix-body"), {again:mix});
  }
  function noteEntries() {
    return Object.entries(P.wrong).filter(([key]) => itemByKey.has(key)).sort((a,b) => Date.parse(a[1].at) - Date.parse(b[1].at));
  }
  function note() {
    const entries = noteEntries();
    main(heading(`오답노트 <span class="pill">${entries.length}문항</span>`, entries.length ? "다시 풀어서 맞히면 오답노트에서 빠져요." : "틀린 문항이 여기에 모여요.",
      entries.length ? button(`${Math.min(QN,entries.length)}문항 다시 풀기 →`, "review-all", "btn navy") : link("학습 지도", "#/")) +
      `<div id="review-body">${units.map(unit => {
        const list = entries.filter(([, w]) => w.unit === unit.id);
        if (!list.length) return "";
        return `<section class="card note-group"><div class="between"><h3>${unitName(unit)}</h3>
          <button type="button" class="btn" data-review="${unit.id}">이 단원 다시 풀기</button></div><ul>${list.map(([key, w]) => {
            const raw = itemByKey.get(key);
            return `<li><span>${markedText(raw.q || raw.s || raw.ko || raw.k)}</span><span class="pill">${esc(w.n)}번 틀림</span></li>`;
          }).join("")}</ul></section>`;
      }).join("")}</div>`);
    if (!entries.length) return;
    const retry = selected => {
      $("#review-all").hidden = true;
      run("review", selected.slice(0,QN).map(([key]) => itemByKey.get(key)), $("#review-body"), {again:note, focus:true});
    };
    $("#review-all").onclick = () => retry(entries);
    $$("[data-review]").forEach(btn => { btn.onclick = () => retry(entries.filter(([, w]) => w.unit === btn.dataset.review)); });
  }

  function allRows(make) {
    const all = [];
    async function page(from) {
      const result = await make().range(from, from + 999);
      if (result.error) throw result.error;
      const rows = array(result.data);
      all.push(...rows);
      return rows.length < 1000 ? all : page(from + 1000);
    }
    return page(0);
  }
  const formatDate = iso => iso ? new Date(iso).toLocaleString("ko-KR", {timeZone:"Asia/Seoul"}) : "—";
  async function viewTeacher() {
    if (!state.admin) return home();
    const token = view;
    main('<section class="card center muted" role="status">학생 기록을 불러오는 중…</section>');
    try {
      const [rows, roster] = await Promise.all([
        allRows(() => client().from("sx_progress").select("email,data,updated_at").order("email")),
        allRows(() => client().from("roster").select("email,name").order("email")).catch(() => [])
      ]);
      if (view !== token) return;
      const names = new Map(roster.map(r => [String(r.email).toLowerCase(),r.name]));
      const students = rows.map(row => {
        const data = norm(row.data), email = String(row.email).toLowerCase();
        const recent = [row.updated_at, data.place?.at, ...data.log.map(x => x.t),
          ...Object.values(data.units).map(x => x.at), ...Object.values(data.wrong).map(x => x.at)].filter(Boolean).sort().at(-1);
        return {data,email,recent,name:names.get(email) || ""};
      });
      drawTeacher(students);
    } catch (e) {
      if (view !== token) return;
      main(heading("학생 기록을 불러오지 못했어요", "잠시 후 다시 시도해 주세요.", button("다시 시도", "teacher-retry")));
      $("#teacher-retry").onclick = viewTeacher;
    }
  }
  function drawTeacher(students) {
    const columns = ["이메일","이름","추천 층","통과 단원","평균 점수","오답 수","최근 학습일"];
    const values = students.map(({email,name,data,recent}) => {
      const scores = data.log.map(entry => entry.s).filter(Number.isFinite);
      const passed = Object.values(data.units).filter(p => p.passed).length;
      return [email,name,data.place?.stage ? `${data.place.stage}층` : "—",`${passed}/${units.length}`,
        scores.length ? (scores.reduce((sum, score) => sum + score, 0) / scores.length).toFixed(1) : "—",
        Object.keys(data.wrong).length,formatDate(recent)];
    });
    main(`<section class="card teacher"><div class="between"><h2>학생 학습 현황 · ${students.length}명</h2>${button("CSV 내려받기", "csv")}</div>
      <p class="note">평균 점수는 저장된 최근 퀴즈 기록 최대 400회의 10점 만점 평균이에요.</p>
      ${table(columns, values.map((row,i) => [control(esc(row[0]), "student", i, "btn student"), ...row.slice(1).map(esc)]), "학생 학습 현황")}
      ${students.length ? "" : '<p class="note">아직 학생 기록이 없어요.</p>'}</section><div id="student-detail"></div>
      <section class="card teacher"><h2>단원별 통과율</h2><p class="note">전체 기록 학생 중 각 단원을 통과한 비율이에요.</p>
      ${table(["단원","응시","통과","통과율"], units.map(u => {
        const tried = students.filter(x => x.data.units[u.id]?.tries).length;
        const passed = students.filter(x => x.data.units[u.id]?.passed).length;
        return [unitName(u),tried,passed,students.length ? `${Math.round(100 * passed / students.length)}%` : "—"];
      }), "단원별 통과율")}</section><section class="card"><h2>설정</h2>
      <label class="form-row"><input type="checkbox" id="ext"${external() ? " checked" : ""}>학교 밖 구글 계정도 로그인 허용 (기본은 꺼짐)</label></section>`);
    $$(".student").forEach(btn => {
      btn.onclick = () => {
        const {email,name,data} = students[Number(btn.dataset.i)];
        const detail = $("#student-detail");
        detail.innerHTML = `<section class="card teacher"><h2 tabindex="-1">${esc(name || email)}</h2><p>오답 ${Object.keys(data.wrong).length}문항</p>
          ${table(["단원","연습","퀴즈 최고","최근 점수","시도","통과","학습일"], units.map(u => {
            const p = data.units[u.id] || {};
            return [unitName(u),p.prac ? "완료" : "—",esc(p.best ?? "—"),esc(p.last ?? "—"),esc(p.tries || 0),p.passed ? "통과" : "—",esc(formatDate(p.at))];
          }), "학생의 단원별 기록")}</section>`;
        jump($("h2", detail));
      };
    });
    $("#csv").onclick = () => {
      function csvCell(value) {
        let text = String(value);
        if (/^[=+\-@\t\r\n]/.test(text)) text = "'" + text;
        return '"' + text.replaceAll('"','""') + '"';
      }
      const csv = [columns,...values].map(row => row.map(csvCell).join(",")).join("\r\n");
      const url = URL.createObjectURL(new Blob(["\uFEFF",csv], {type:"text/csv;charset=utf-8"}));
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "my-sentence-xray.csv";
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    $("#ext").onchange = async function () {
      const value = this.checked;
      this.disabled = true;
      try {
        const result = await client().from("sx_settings").upsert({key:"allow_external",value});
        if (result.error) throw result.error;
        state.settings.allow_external = value;
        toast(value ? "학교 밖 계정도 로그인할 수 있어요." : "학교 계정만 로그인할 수 있어요.");
      } catch (e) {
        this.checked = external();
        toast("설정을 저장하지 못했어요.");
      } finally { this.disabled = false; }
    };
  }

  boot();
})();
