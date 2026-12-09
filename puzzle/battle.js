/* MY Puzzle Lab · 반 대항 배틀 (Claude)
 * 같은 학년의 반끼리 이번 주(월~일, 한국 시간) 퍼즐 점수로 겨뤄요.  서버 함수 pz_class_league(p_week) 가 반별 합계만 돌려줘요
 * (다른 학생의 이름·기록은 오지 않아요).
 *   점수: 맞힌 문제마다 PZ.points (10점, 힌트 하나에 −3점, 최소 4점) · 한 사람이 하루에 쌓을 수 있는 점수는 200점까지
 *   반 점수: 반 학생 모두의 점수 합 ÷ 반 학생 수 (인원이 많은 반이 유리하지 않아요)
 * 연습·오늘의 퍼즐·탈출 미션 모두 들어가요.
 */
(function () {
"use strict";
const PZ = window.PZ, h = PZ.h;
const DAY_CAP = 200;
let K = null, grade = null, cache = null;
const $app = () => document.getElementById("app");
const medal = r => ["🥇", "🥈", "🥉"][r - 1] || String(r);
const num = v => Number(v) || 0;
const fmt = v => (Math.round(num(v) * 10) / 10).toLocaleString("ko-KR");
const md = iso => { const d = new Date(iso + "T00:00:00Z"); return `${d.getUTCMonth() + 1}/${d.getUTCDate()}`; };

async function load(force) {
  if (cache && !force && Date.now() - cache.at < 60e3) return cache;
  const [now, last] = await Promise.all([window.PZ_SERVER.classLeague(0), window.PZ_SERVER.classLeague(1).catch(() => null)]);
  cache = { at: Date.now(), now, last };
  return cache;
}

function daysLeft(end) {
  const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  return Math.round((new Date(end + "T00:00:00Z") - new Date(today + "T00:00:00Z")) / 864e5) + 1;
}

async function page(force) {
  const el = $app(); el.innerHTML = "";
  el.append(K.crumb([["홈", "#/"], ["반 대항 배틀", ""]]),
    h("h2", { class: "pz-h2" }, ["⚔️ 반 대항 배틀 ", h("small", { lang: "en", class: "pz-en", text: "Class Battle" })]));
  const body = h("div", { class: "pz-bt" }, [h("p", { class: "pz-lead", text: "점수를 모으고 있어요… ⏳" })]);
  el.append(body);
  if (!window.PZ_SERVER || !window.PZ_SERVER.classLeague) { body.innerHTML = ""; body.append(h("p", { class: "pz-lead", text: "로그인하면 반 대항 배틀을 볼 수 있어요." })); return; }
  let d;
  try { d = await load(force); }
  catch (e) { console.warn(e); body.innerHTML = ""; body.append(h("p", { class: "pz-lead", text: "점수를 불러오지 못했어요. 잠시 뒤에 다시 해 봐요." }), refreshBtn()); return; }
  if (!body.isConnected) return;
  body.innerHTML = "";
  draw(body, d);
}

function refreshBtn() { return h("button", { type: "button", class: "pz-btn", text: "🔄 새로 보기", onclick: () => page(true) }); }

function draw(body, d) {
  const now = d.now || {}, classes = (now.classes || []).map(c => Object.assign({}, c, { avg: num(c.avg_pts) }));
  const me = now.me || null;
  const grades = PZ.uniq(classes.map(c => c.grade)).sort((a, b) => a - b);
  if (grade == null || !grades.includes(grade)) grade = me && grades.includes(me.grade) ? me.grade : grades[0];
  const left = now.end ? daysLeft(now.end) : 0;

  body.append(h("p", { class: "pz-bt-week", text: now.week ? `이번 주 ${md(now.week)}(월) ~ ${md(now.end)}(일) · ${left > 1 ? `${left}일 남았어요` : "오늘이 마지막 날이에요!"}` : "" }));
  if (!classes.length) { body.append(h("p", { class: "pz-lead", text: "아직 반 정보가 없어요. 선생님이 학생 명단을 올리면 시작돼요." }), rules()); return; }

  // 우리 반
  if (me && me.grade) {
    const mine = classes.find(c => c.grade === me.grade && c.class_no === me.class_no);
    const same = classes.filter(c => c.grade === me.grade).sort((a, b) => a.rank - b.rank);
    if (mine) {
      const above = same.filter(c => c.avg > mine.avg).pop();
      const below = same.find(c => c.avg < mine.avg);
      let rival = "";
      if (above) {
        const need = Math.max(1, Math.ceil(((above.avg - mine.avg) * mine.size + 0.01) / 10));
        rival = `${above.class_no}반을 따라잡으려면 우리 반이 문제를 ${need}개 더 맞히면 돼요! 힌트 없이 맞히면 10점씩이에요.`;
      } else if (below) rival = `학년 1위를 지키고 있어요! 2위 ${below.class_no}반과 ${fmt(mine.avg - below.avg)}점 차이예요.`;
      else if (mine.avg === 0) rival = "아직 아무 반도 점수가 없어요. 먼저 시작하는 반이 앞서요!";
      else rival = "공동 1위예요! 한 문제만 더 맞히면 단독 1위가 돼요.";
      body.append(h("section", { class: "pz-bt-mine" }, [
        h("div", { class: "pz-bt-mine-top" }, [
          h("span", { class: "pz-bt-medal", text: medal(mine.rank) }),
          h("div", {}, [
            h("strong", { text: `${mine.grade}학년 ${mine.class_no}반` }),
            h("small", { text: `${mine.grade}학년 ${same.length}개 반 중 ${mine.rank}위 · 반 점수 ${fmt(mine.avg)}점` })
          ])
        ]),
        h("p", { class: "pz-bt-rival", text: rival }),
        h("p", { class: "pz-bt-me", text: `내가 보탠 점수 ${num(me.pts).toLocaleString("ko-KR")}점 · 푼 문제 ${num(me.n)}개 · 우리 반 참여 ${mine.players}/${mine.size}명` })
      ]));
    }
  } else {
    body.append(h("p", { class: "pz-bt-note", text: "학생 명단에 있는 학교 계정으로 퍼즐을 풀면 그 반의 점수가 돼요." }));
  }

  // 학년 탭
  if (grades.length > 1) body.append(h("div", { class: "pz-bt-tabs", role: "tablist" }, grades.map(g =>
    h("button", { type: "button", role: "tab", "aria-selected": String(g === grade), class: "pz-bt-tab" + (g === grade ? " is-on" : ""), text: `${g}학년`,
      onclick: () => { grade = g; body.innerHTML = ""; draw(body, d); } }))));

  // 순위표
  const rows = classes.filter(c => c.grade === grade).sort((a, b) => a.rank - b.rank || a.class_no - b.class_no);
  const top = Math.max(1, ...rows.map(c => c.avg));
  body.append(h("ol", { class: "pz-bt-board", "aria-label": `${grade}학년 반 순위` }, rows.map(c => {
    const isMe = me && me.grade === c.grade && me.class_no === c.class_no;
    return h("li", { class: "pz-bt-row" + (isMe ? " is-me" : "") + (c.rank === 1 && c.avg > 0 ? " is-top" : "") }, [
      h("span", { class: "pz-bt-rank", text: c.avg > 0 ? medal(c.rank) : "–" }),
      h("span", { class: "pz-bt-cls", text: `${c.class_no}반` + (isMe ? " (우리 반)" : "") }),
      h("span", { class: "pz-bt-bar" }, [h("i", { style: `width:${Math.round(100 * c.avg / top)}%` })]),
      h("span", { class: "pz-bt-pts" }, [h("b", { text: fmt(c.avg) + "점" }), h("small", { text: `참여 ${c.players}/${c.size}명` })])
    ]);
  })));

  // 지난주 우승
  const last = d.last && d.last.classes ? d.last.classes.filter(c => c.rank === 1 && num(c.avg_pts) > 0) : [];
  if (last.length) body.append(h("section", { class: "pz-bt-last" }, [
    h("strong", { text: `🏆 지난주 우승 (${md(d.last.week)}~${md(d.last.end)})` }),
    h("p", {}, PZ.uniq(last.map(c => c.grade)).sort((a, b) => a - b).map(g =>
      h("span", { class: "pz-bt-champ", text: `${g}학년 ` + last.filter(c => c.grade === g).map(c => c.class_no + "반").join("·") })))
  ]));

  body.append(rules(), h("div", { class: "pz-finish-btns" }, [refreshBtn(), h("a", { class: "pz-btn pz-primary", href: "#/daily", text: "📅 오늘의 퍼즐로 점수 모으기" })]));
}

function rules() {
  return h("details", { class: "pz-bt-rules" }, [
    h("summary", { text: "점수는 이렇게 매겨요" }),
    h("ul", {}, [
      h("li", { text: "어떤 퍼즐이든 맞히면 10점이에요. 힌트를 하나 볼 때마다 3점씩 줄어요(최소 4점)." }),
      h("li", { text: "연구소 연습, 오늘의 퍼즐, 탈출 미션이 모두 들어가요." }),
      h("li", { text: `한 사람이 하루에 쌓을 수 있는 점수는 ${DAY_CAP}점까지예요. 여러 친구가 함께할수록 유리해요.` }),
      h("li", { text: "반 점수는 반 학생 모두의 점수를 더해서 반 학생 수로 나눈 값이에요. 그래서 인원이 많은 반이 유리하지 않아요." }),
      h("li", { text: "같은 학년의 반끼리 겨루고, 매주 월요일에 새로 시작해요. 다른 친구의 이름이나 점수는 보이지 않아요." })
    ])
  ]);
}

window.PZ_BATTLE = {
  init(kit) { K = kit; },
  route() { return page(false); }
};
})();
