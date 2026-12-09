(function () {
"use strict";

const PEOPLE = ["민지", "서준", "하은", "도윤", "지우", "유나", "현우", "서아", "지호", "예린", "지민", "수빈"];
const ATTRIBUTES = [
  { label: "반려동물", values: ["고양이", "강아지", "토끼", "햄스터", "거북이", "금붕어"], verbs: ["키워요", "키우지 않아요", "키우는"] },
  { label: "좋아하는 과목", values: ["수학", "미술", "과학", "음악", "영어", "체육"] },
  { label: "동아리", values: ["방송부", "미술부", "합창부", "과학부", "독서부", "신문부"], verbs: ["속해요", "속하지 않아요", "속한"] },
  { label: "좋아하는 색", values: ["빨간색", "파란색", "초록색", "보라색", "노란색", "분홍색"] },
  { label: "좋아하는 간식", values: ["쿠키", "만두", "푸딩", "떡", "팝콘", "요구르트"] }
];
const LIKES = ["좋아해요", "좋아하지 않아요", "좋아하는"];

function phrase(group, value, mode) {
  const item = group.values[value];
  const object = group.label === "동아리" ? `${item}에` : PZ.josa(item, "을/를");
  return `${object} ${(group.verbs || LIKES)[mode]}`;
}

function permutations(values) {
  if (!values.length) return [[]];
  return values.flatMap((n, i) => permutations(values.filter((_, j) => j !== i)).map(rest => [n, ...rest]));
}

const SMALL = permutations([0, 1, 2]);
const LARGE = permutations([0, 1, 2, 3]);
const SINGLE = SMALL.map(owners => [owners]);
const pairs = all => all.flatMap(a => all.map(b => [a, b]));
const DOUBLE = pairs(SMALL);
const QUAD = pairs(LARGE);

const fact = (kind, attr, value, other, otherValue = 0) => ({ kind, attr, value, other, otherValue });

function matches(solution, clue) {
  const holder = solution[clue.attr][clue.value];
  if (clue.kind === "is") return holder === clue.other;
  if (clue.kind === "isnt") return holder !== clue.other;
  const same = holder === solution[clue.other][clue.otherValue];
  return clue.kind === "link" ? same : !same;
}

function pool(solution, level, count) {
  const clues = [];
  for (const [attr, owners] of solution.entries()) {
    for (const [value, person] of owners.entries()) {
      if (level !== 2) clues.push(fact("is", attr, value, person));
      if (level === 1) continue;
      for (let p = 0; p < count; p++) {
        if (p !== person) clues.push(fact("isnt", attr, value, p));
      }
      if (solution.length === 1 || attr !== 0) continue;
      for (const [otherValue, otherPerson] of solution[1].entries()) {
        if (person === otherPerson) clues.push(fact("link", 0, value, 1, otherValue));
        else if (level >= 4) clues.push(fact("no_link", 0, value, 1, otherValue));
      }
    }
  }
  return clues;
}

function narrow(all, ordered) {
  let remaining = all;
  const chosen = [];
  for (const clue of ordered) {
    const next = remaining.filter(solution => matches(solution, clue));
    if (next.length === remaining.length) continue;
    chosen.push(clue);
    remaining = next;
    if (remaining.length === 1) return chosen;
  }
  return null;
}

function minimal(all, chosen) {
  const clues = chosen.slice();
  for (let i = clues.length - 1; i >= 0; i--) {
    const rest = clues.filter((_, j) => j !== i);
    if (all.filter(solution => rest.every(clue => matches(solution, clue))).length === 1) clues.splice(i, 1);
  }
  return clues;
}

function fallback(solution, level) {
  const owners = solution[0];
  const count = owners.length;
  const clues = [];
  if (level === 2 || level === 5) {
    for (let a = 0; a < count - 1; a++) {
      for (let b = a + 1; b < count; b++) clues.push(fact("isnt", 0, b, owners[a]));
    }
  } else {
    for (let i = 0; i < count - 1; i++) clues.push(fact("is", 0, i, owners[i]));
  }
  if (solution.length === 2) {
    for (let i = 0; i < count - 1; i++) {
      const negative = level === 5 && i === count - 2;
      const owner = owners[negative ? count - 1 : i];
      clues.push(fact(negative ? "no_link" : "link", 0, i, 1, solution[1].indexOf(owner)));
    }
  }
  return clues;
}

function clueText(clue, people, groups) {
  const { kind, attr, value, other, otherValue } = clue;
  if (kind === "is" || kind === "isnt") return `${PZ.josa(people[other], "은/는")} ${phrase(groups[attr], value, kind === "is" ? 0 : 1)}.`;
  return `${phrase(groups[attr], value, 2)} 친구는 ${phrase(groups[other], otherValue, kind === "link" ? 0 : 1)}.`;
}

PZ.register({
  id: "logic_grid", zone: "logic", en: "Logic Grid", ko: "논리 추리", icon: "🧩",
  desc: "단서를 맞춰 친구마다 알맞은 항목을 찾아요", levels: 5,
  generate(rng, level) {
    const count = level <= 3 ? 3 : 4;
    const all = level <= 2 ? SINGLE : level === 3 ? DOUBLE : QUAD;
    const people = rng.sample(PEOPLE, count);
    const groups = rng.sample(ATTRIBUTES, level <= 2 ? 1 : 2).map(group => ({ ...group, values: rng.sample(group.values, count) }));
    const solution = rng.pick(all);
    const candidates = pool(solution, level, count);
    let clues;
    for (let i = 0; i < 35; i++) {
      const ordered = rng.shuffle(candidates);
      if (level >= 3) {
        const firstLink = ordered.findIndex(clue => clue.kind === "link");
        ordered.unshift(ordered.splice(firstLink, 1)[0]);
      }
      const chosen = narrow(all, ordered);
      if (!chosen) continue;
      const reduced = minimal(all, chosen);
      if (level >= 3 && !reduced.some(clue => clue.kind === "link")) continue;
      if (level === 4 && (reduced.length < 5 || reduced.length > 8)) continue;
      if (level === 5 && (reduced.length < 7 || reduced.length > 9 || !reduced.some(clue => clue.kind === "no_link"))) continue;
      clues = reduced;
      break;
    }
    if (!clues) clues = minimal(all, fallback(solution, level));

    const attr = groups.length - 1;
    const indirect = groups[attr].values.map((_, i) => i)
      .filter(value => !clues.some(clue => clue.kind === "is" && clue.attr === attr && clue.value === value));
    const value = rng.pick(indirect.length ? indirect : groups[attr].values.map((_, i) => i));
    const answer = people[solution[attr][value]];
    const assignments = groups.map((group, i) => `${group.label}(${group.values.map((item, j) => `${people[solution[i][j]]}–${item}`).join(", ")})`).join(" / ");
    return {
      people, groups: groups.map(({ label, values }) => ({ label, values })),
      clues: rng.shuffle(clues).map(clue => clueText(clue, people, groups)), answer,
      options: rng.shuffle(people),
      prompt: `친구들은 각 항목에서 서로 다른 것을 하나씩 골랐어요. ${phrase(groups[attr], value, 2)} 친구는 누구일까요?`,
      explain: `단서를 맞춰 보면 ${PZ.josa(assignments, "으로/로")} 짝이 정해져요. ${phrase(groups[attr], value, 2)} 친구는 ${PZ.josa(answer, "이에요/예요")}.`,
      hints: level <= 2
        ? [level === 1 ? "단서에 나온 짝부터 표시해 봐요." : "단서에서 각 친구가 고르지 않은 것부터 지워 봐요.",
          "한 친구의 짝이 정해지면 다른 친구는 그 항목에서 같은 것을 고를 수 없어요."]
        : ["친구와 항목을 표로 정리하고, 짝이 될 수 없는 칸부터 표시해 봐요.", "두 항목을 이어 주는 단서에서 같은 친구가 고른 것인지 확인해 봐요."]
    };
  },
  render(el, p, ui) {
    const groups = PZ.h("dl", { class: "pz-logic_grid-groups" }, [
      PZ.h("div", {}, [PZ.h("dt", { text: "친구" }), PZ.h("dd", { text: p.people.join(" · ") })]),
      ...p.groups.map(group => PZ.h("div", {}, [PZ.h("dt", { text: group.label }), PZ.h("dd", { text: group.values.join(" · ") })]))
    ]);
    const clues = PZ.h("ol", { class: "pz-logic_grid-clues", "aria-label": "단서" }, p.clues.map(clue => PZ.h("li", { text: clue })));
    el.append(groups, clues);
    ui.choices(p.options, { cols: p.people.length === 4 ? 2 : 3 });
  },
  check(p, response) { return response === p.answer; }
});
})();
