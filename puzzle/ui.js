/* MY Puzzle Lab · 퍼즐 한 문제 화면 (Claude)
 * PZ.mount(host, puzzle, { onResult({correct, response, ms, hints}) }) 로 한 문제를 띄워요.
 * 유형의 render(el, p, ui) 가 받는 ui 도구는 여기서 만들어요. 계약은 SPEC.md "ui".
 */
(function () {
"use strict";
const PZ = window.PZ, h = PZ.h;

PZ.mount = function (host, p, opt) {
  opt = opt || {};
  const t = PZ.types[p.type];
  host.innerHTML = "";
  const t0 = Date.now();
  let hintsUsed = 0, extra = 0, done = false;
  const used = () => Math.min(3, hintsUsed + extra);   // 서버 기록(pz_plays.hints)은 0~3
  const revealers = [], hintFns = [];
  const hintLabel = left => left > 0 ? `💡 힌트 (${left}) · −${PZ.HINT_COST}점` : "💡 힌트 없음";

  const head = h("div", { class: "pz-q" }, [
    h("span", { class: "pz-q-tag", text: `${t.icon} ${t.ko} · ${"★".repeat(p.level)}` }),
    h("p", { class: "pz-prompt", text: p.prompt })
  ]);
  const board = h("div", { class: "pz-board", "data-type": p.type });
  const area = h("div", { class: "pz-area" });
  const actions = h("div", { class: "pz-actions" });
  const hintBox = h("ol", { class: "pz-hints" });
  const result = h("div", { class: "pz-result", role: "status", "aria-live": "polite" });
  const hintBtn = h("button", { type: "button", class: "pz-btn pz-hint-btn", text: hintLabel(p.hints.length), onclick: () => {
    if (done || hintsUsed >= p.hints.length) return;
    const k = hintsUsed++;
    hintBox.appendChild(h("li", { text: p.hints[k] }));
    hintBtn.textContent = hintLabel(p.hints.length - hintsUsed);
    hintBtn.disabled = hintsUsed >= p.hints.length;
    hintFns.forEach(fn => { try { fn(k); } catch (e) { console.warn(e); } });
  } });
  actions.appendChild(hintBtn);
  host.append(head, board, area, actions, hintBox, result);

  const ui = {
    area, actions, lang: "ko",
    get locked() { return done; },
    submit(response) {
      if (done) return;
      let correct = false;
      try { correct = !!t.check(p, response); } catch (e) { console.warn(e); }
      done = true;
      host.classList.add("pz-locked");
      area.querySelectorAll("button,input,select").forEach(b => { if (!b.classList.contains("pz-keep")) b.disabled = true; });
      hintBtn.disabled = true;
      const ms = Date.now() - t0;
      result.className = "pz-result " + (correct ? "ok" : "no");
      result.innerHTML = "";
      const pts = PZ.points(correct, used());
      result.append(
        h("strong", { text: correct ? `정답이에요! 🎉 +${pts}점` + (pts < 10 ? ` (${[extra ? "단서" : "", hintsUsed ? `힌트 ${hintsUsed}개` : ""].filter(Boolean).join("·")} −${10 - pts}점)` : "") : "아쉬워요. 다시 생각해 봐요." }),
        h("p", { class: "pz-explain", text: p.explain })
      );
      if (!correct) revealers.forEach(fn => { try { fn(p.answer); } catch (e) { console.warn(e); } });
      area.querySelectorAll("[data-pz-opt]").forEach(b => {
        if (PZ.eq(JSON.parse(b.dataset.pzOpt), p.answer)) b.classList.add("is-answer");
      });
      if (opt.onResult) opt.onResult({ correct, response, ms, hints: used(), asked: hintsUsed });
    },
    choices(options, o) {
      o = o || {};
      const wrap = h("div", { class: "pz-choices" + (o.cols ? " cols-" + o.cols : "") });
      options.forEach((op, i) => {
        const b = h("button", { type: "button", class: "pz-choice", "data-pz-opt": JSON.stringify(op), onclick: () => {
          b.classList.add("is-picked"); ui.submit(op);
        } }, [h("span", { class: "pz-choice-no", text: "ABCDEF"[i] })]);
        const c = o.render ? o.render(op, i) : String(op);
        b.appendChild(typeof c === "string" ? h("span", { class: "pz-choice-txt", text: c }) : c);
        wrap.appendChild(b);
      });
      area.appendChild(wrap);
      return wrap;
    },
    input(o) {
      o = o || {};
      const inp = h("input", { class: "pz-input", type: o.type === "number" ? "text" : "text", inputmode: o.type === "number" ? "numeric" : "text",
        placeholder: o.placeholder || "답을 쓰세요", maxlength: o.maxlength || 40, autocomplete: "off", autocapitalize: "off", spellcheck: "false" });
      const go = () => {
        const v = inp.value.trim(); if (!v) return inp.focus();
        ui.submit(o.type === "number" ? Number(v.replace(/[^\d.-]/g, "")) : v);
      };
      inp.addEventListener("keydown", e => { if (e.key === "Enter") go(); });
      const row = h("div", { class: "pz-input-row" }, [inp, h("button", { type: "button", class: "pz-btn pz-go", text: "확인", onclick: go })]);
      area.appendChild(row);
      setTimeout(() => { if (!done && matchMedia("(pointer:fine)").matches) inp.focus(); }, 50);
      return inp;
    },
    button(label, fn, cls) {
      const b = h("button", { type: "button", class: "pz-btn " + (cls || ""), text: label, onclick: fn });
      actions.insertBefore(b, hintBtn);
      return b;
    },
    onReveal(fn) { revealers.push(fn); },
    // 힌트 버튼 말고 다른 도움(단서 더 열기)으로 점수가 깎이는 유형용: n = 힌트 몇 개와 같은 값인지
    setCost(n) { extra = n; },
    get worth() { return PZ.points(true, used()); },   // 지금 맞히면 받는 점수
    onHint(fn) { hintFns.push(fn); },   // fn(k): 힌트 k(0부터)를 연 직후
    // 영어 문제의 우리말 풀이를 접었다 폈다 하는 버튼 (Quiz·Wit 연구소). 답을 낸 뒤에도 눌러 볼 수 있어요.
    koHelp(text) {
      if (!text) return null;
      const box = h("p", { class: "pz-ko-help", lang: "ko", text }); box.hidden = true;
      const label = () => box.hidden ? "🇰🇷 우리말 보기" : "🇰🇷 우리말 숨기기";
      const b = h("button", { type: "button", class: "pz-btn pz-ko-btn pz-keep", text: "🇰🇷 우리말 보기", onclick: () => { box.hidden = !box.hidden; b.textContent = label(); } });
      board.insertAdjacentElement("afterend", box);
      actions.insertBefore(b, hintBtn);
      return b;
    }
  };

  try { t.render(board, p, ui); }
  catch (e) { console.error(e); board.textContent = "이 문제를 그리지 못했어요."; }
  return ui;
};
})();
