(function () {
"use strict";

const NAMES = ["민지", "서준", "하은", "도윤", "지우", "유나", "현우", "서아", "지호", "예린", "지민", "수빈"];
const STORIES = [
  { intro: "접시에 있던 마지막 쿠키를 친구 한 명이 가져갔어요.", act: "마지막 쿠키를 가져간", present: "마지막 쿠키를 가져갔어요", past: "마지막 쿠키를 가져가지 않았어요" },
  { intro: "친구 한 명이 교실에 깜짝 선물을 숨겼어요.", act: "선물을 숨긴", present: "선물을 숨겼어요", past: "선물을 숨기지 않았어요" },
  { intro: "친구 한 명이 창가에 있던 작은 화분을 옮겼어요.", act: "화분을 옮긴", present: "화분을 옮겼어요", past: "화분을 옮기지 않았어요" }
];
const subject = name => PZ.josa(name, "이/가");
const together = (a, b) => `${PZ.josa(a, "과/와")} ${b}`;

const FALLBACK = [null,
  [["actor", 0], ["actor", 0], ["actor", 2]],
  [["not_actor", 0], ["actor", 0], ["actor", 0]],
  [["pair", 0, 1], ["actor", 0], ["actor", 2], ["actor", 3]],
  [["pair", 0, 1], ["actor", 0], ["actor", 0], ["liar", 2]],
  [["pair", 0, 1], ["actor", 0], ["not_actor", 2], ["honest", 1], ["honest", 0]]
];

function statementHolds([kind, a, b], actor, truth) {
  switch (kind) {
    case "actor": return a === actor;
    case "not_actor": return a !== actor;
    case "pair": return a === actor || b === actor;
    case "honest": return truth[a];
    case "liar": return !truth[a];
    case "different": return truth[a] !== truth[b];
  }
}

function cases(statements, rule) {
  const size = statements.length;
  const results = [];
  for (let actor = 0; actor < size; actor++) {
    for (let mask = 0; mask < 1 << size; mask++) {
      const truth = statements.map((_, i) => Boolean(mask & (1 << i)));
      const liars = truth.filter(value => !value).length;
      if (rule === "actor" ? liars !== 1 || truth[actor] : liars !== rule) continue;
      if (statements.every((statement, i) => statementHolds(statement, actor, truth) === truth[i])) results.push({ actor, truth });
      if (results.length > 1) return results;
    }
  }
  return results;
}

function randomStatements(rng, level, size) {
  const people = Array.from({ length: size }, (_, i) => i);
  const honesty = level === 4 ? 1 : level === 5 ? rng.int(2, 3) : 0;
  const pairs = level >= 3 ? 1 : 0;
  const kinds = rng.shuffle([...Array(honesty).fill("truth"), ...Array(pairs).fill("pair"), ...Array(size - honesty - pairs).fill("action")]);
  return kinds.map((kind, i) => {
    if (kind === "truth") {
      const others = people.filter(p => p !== i);
      if (level === 5 && rng.chance(0.3)) return ["different", ...rng.sample(others, 2).sort((a, b) => a - b)];
      return [rng.pick(["honest", "liar"]), rng.pick(others)];
    }
    if (kind === "pair") return ["pair", ...rng.sample(people, 2).sort((a, b) => a - b)];
    return [rng.pick(["actor", "not_actor"]), rng.pick(people)];
  });
}

function describe([kind, a, b], speaker, names, story) {
  const who = speaker === a ? "제가" : subject(names[a]);
  switch (kind) {
    case "actor": return `${who} ${story.present}.`;
    case "not_actor": return `${who} ${story.past}.`;
    case "pair": {
      const pair = a === speaker || b === speaker ? `저와 ${names[a === speaker ? b : a]}` : together(names[a], names[b]);
      return `${pair} 중 한 명이 ${story.present}.`;
    }
    case "honest": return `${who} 참말을 해요.`;
    case "liar": return `${who} 거짓말을 해요.`;
    case "different": return `${together(names[a], names[b])} 중 한 명만 거짓말을 해요.`;
  }
}

PZ.register({
  id: "truth_liar", zone: "logic", en: "Truth and Lies", ko: "참말·거짓말", icon: "💬",
  desc: "친구들의 말과 주어진 조건을 맞춰 봐요", levels: 5,
  generate(rng, level) {
    const size = level <= 2 ? 3 : level <= 4 ? 4 : 5;
    const names = rng.sample(NAMES, size);
    const story = rng.pick(STORIES);
    let rule = level === 1 ? 1 : level === 2 ? "actor" : level >= 4 && rng.chance(0.4) ? "actor" : 2;
    let statements;
    let outcome;
    for (let i = 0; i < 120; i++) {
      const candidate = randomStatements(rng, level, size);
      if (level >= 3 && new Set(candidate.map(s => s.join(","))).size !== size) continue;
      const valid = cases(candidate, rule);
      if (valid.length !== 1) continue;
      statements = candidate;
      outcome = valid[0];
      break;
    }
    if (!outcome) {
      rule = level === 1 ? 1 : level === 2 ? "actor" : 2;
      statements = FALLBACK[level];
      [outcome] = cases(statements, rule);
    }

    const liars = names.filter((_, i) => !outcome.truth[i]);
    const actor = names[outcome.actor];
    const askLiar = liars.length === 1 && rng.chance(0.5);
    const question = askLiar ? "거짓말을 한 친구는 누구일까요?" : `${story.act} 친구는 누구일까요?`;
    const condition = rule === "actor" ? `${story.act} 친구만 거짓말을 해요.` : `${rule === 1 ? "한" : "두"} 명만 거짓말을 해요.`;
    const hints = ["한 친구가 그 일을 했다고 가정하고, 친구들의 말이 맞는지 하나씩 확인해 봐요.",
      level >= 4 ? "다른 친구가 참말이나 거짓말을 한다는 말도 그 친구의 실제 말과 맞아야 해요." : `거짓말이 몇 개인지 센 뒤 조건과 비교해 봐요. ${condition}`];
    return {
      speakers: names.map((name, i) => ({ name, text: describe(statements[i], i, names, story) })),
      answer: askLiar ? liars[0] : actor, options: rng.shuffle(names),
      prompt: `${story.intro} ${condition} ${question}`,
      explain: `${subject(actor)} 그 일을 했다고 보면 ${subject(liars.length === 1 ? liars[0] : together(...liars))} 한 말이 거짓이에요. 이 경우에만 주어진 조건에 맞아요.`,
      hints
    };
  },
  render(el, p, ui) {
    const bubbles = p.speakers.map(({ name, text }) => PZ.h("li", { class: "pz-truth_liar-speaker" }, [
      PZ.h("span", { class: "pz-truth_liar-name", text: name }),
      PZ.h("p", { class: "pz-truth_liar-bubble", text })
    ]));
    el.appendChild(PZ.h("ul", { class: "pz-truth_liar-board", "aria-label": "친구들의 말" }, bubbles));
    ui.choices(p.options, { cols: p.options.length === 3 ? 3 : 2 });
  },
  check(p, response) { return response === p.answer; }
});
})();
