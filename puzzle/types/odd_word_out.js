(() => {
"use strict";

const bands = [["A1"], ["A1", "A2"], ["A2"], ["B1", "A2"], ["B1", "B2"]];
const topics = {
  family: ["Family", "가족", "부모 조부모 형제 자매 친척"],
  body: ["Body", "몸", "신체 다리 팔꿈치"],
  food: ["Food", "음식", "식품 요리 고기 과일 채소"],
  home: ["Home", "집", "주택 가구 침실 거실 부엌"],
  school: ["School", "학교", "교실 수업 학급 교과"],
  jobs: ["Jobs", "직업", "직종"],
  transport: ["Transport", "교통", "차량 자동차 기차 운송"],
  animals: ["Animals", "동물", "짐승 가축 반려동물"],
  weather: ["Weather", "날씨", "기상 기후 강수"],
  clothes: ["Clothes", "옷", "의류 복장 의복"],
  sports: ["Sports", "운동", "스포츠 경기 체육"],
  music_art: ["Music & Art", "음악·미술", "음악 미술 악기 그림 조각상"],
  colors: ["Colors", "색깔", "색상 색채"],
  numbers: ["Numbers", "숫자", "수치 수량"],
  nature: ["Nature", "자연", "식물 나무 숲 산맥 해양"],
  technology: ["Technology", "기술", "전자 컴퓨터 기계 인터넷"]
};
// Common senses that can supply a competing category.
const ambiguous = new Set((
  "orange bat watch ring fly glass iron letter card fan cold chicken fish lamb turkey spring fall match bank " +
  "kid pet plant bass bark bear duck seal crane mole mouse jam date mint roll toast sole nail hand foot head " +
  "arm trunk drill coach pitcher club tie bow brush organ chip tablet board class table screen pool tank " +
  "plane train coach staff driver cap button boot sock track block race draft crop shell net cleat horn " +
  "cabinet monitor note scale drum bass clef mouse ram robin state switch pin collar fabric fleece " +
  "squash shuttle console server character root branch wave stream cloud star slide pupil shark turkey " +
  "ruler desk notebook book paper lab frame pen pencil printer fork dish yard cotton wool household " +
  "coach referee conductor sailor pilot cyclist athlete goalkeeper champ champion porter steward model " +
  "eight ball ice rock stone earth field grade goal score court stage picture film palette ivory amber " +
  "heart tongue bone shoulder cheek stomach spine tea egg water grain pepper honey menu recipe meal " +
  "ingredient flavor spice herb garnish poultry calorie uniform director captain officer career salary " +
  "occupation profession colleague patent faculty discipline concept criterion survey project report " +
  "research chapter summary diagram schedule formula geography habitat creature feather herd burrow prey " +
  "family weather music art sport sports color colour number food clothes job jobs school home animal nature technology body " +
  "heritage artifact upbringing generation motif hue interior offspring guardian textile attire seam median"
).split(/\s+/));
const closeTopics = [
  ["nature", "weather"], ["home", "school"], ["transport", "technology"], ["food", "animals"],
  ["music_art", "hobbies"], ["body", "animals"], ["nature", "animals"], ["school", "jobs"],
  ["sports", "jobs"], ["sports", "clothes"], ["sports", "transport"], ["school", "sports"],
  ["school", "technology"], ["school", "music_art"], ["music_art", "technology"], ["home", "technology"],
  ["family", "jobs"], ["food", "home"], ["food", "nature"], ["transport", "weather"],
  ["animals", "clothes"], ["animals", "family"], ["numbers", "school"], ["colors", "music_art"],
  ["jobs", "music_art"], ["jobs", "transport"], ["jobs", "food"], ["body", "clothes"], ["body", "food"]
];
const apart = (a, b) => a !== b && !closeTopics.some(pair => pair.includes(a) && pair.includes(b));
const topicWords = Object.entries(topics).map(([key, [, ko, more]]) => [key, [ko, ...more.split(" ")]]);
const fallback = [
  ["family", "mother:어머니 father:아버지 sister:언니 brother:형 cousin:사촌 uncle:삼촌 aunt:이모 nephew:조카"],
  ["food", "bread:빵 milk:우유 rice:쌀 soup:수프 lemon:레몬 tomato:토마토 potato:감자 yogurt:요구르트"],
  ["animals", "tiger:호랑이 zebra:얼룩말 rabbit:토끼 panda:판다 elephant:코끼리 giraffe:기린 penguin:펭귄 dolphin:돌고래"],
  ["clothes", "shirt:셔츠 skirt:치마 sweater:스웨터 jacket:재킷 scarf:목도리 glove:장갑 sandal:샌들 zipper:지퍼"],
  ["weather", "rain:비 snow:눈 wind:바람 thunder:천둥 fog:안개 storm:폭풍 lightning:번개 blizzard:눈보라"]
].flatMap(([topic, entries]) => entries.split(" ").map(entry => {
  const [w, ko] = entry.split(":");
  return { w, ko, topic, pos: "n" };
}));

function groupBy(entries, key) {
  const groups = new Map();
  for (const entry of entries) {
    if (!groups.has(entry[key])) groups.set(entry[key], []);
    groups.get(entry[key]).push(entry);
  }
  return groups;
}

function wordPools(entries, level) {
  const preferred = bands[level - 1];
  const near = bands.flatMap((group, index) => Math.abs(index + 1 - level) === 1 ? group : []);
  return [
    entries.filter(entry => preferred.includes(entry.lv)),
    entries.filter(entry => preferred.includes(entry.lv) || near.includes(entry.lv)),
    entries
  ];
}

function safeWords(entries) {
  const byWord = groupBy(entries.filter(entry => typeof entry?.w === "string" && /^[a-z]{3,10}$/.test(entry.w)), "w");
  return [...byWord.values()].flatMap(group => {
    const [entry] = group;
    const { w, pos, topic, ko } = entry;
    if (pos !== "n" || !Object.hasOwn(topics, topic) || ambiguous.has(w) || typeof ko !== "string" ||
        !ko.trim() || group.some(other => other.topic !== topic || other.pos !== pos) ||
        topicWords.some(([key, words]) => key !== topic && words.some(word => ko.includes(word)))) return [];
    return [entry];
  });
}

function topicGroups(rng, level, ctx, sizes) {
  const entries = safeWords(Array.isArray(ctx?.words) ? ctx.words : []);
  for (const pool of [...wordPools(entries, level), safeWords(fallback)]) {
    const byTopic = groupBy(pool, "topic");
    const keys = rng.shuffle([...byTopic.keys()]);
    const pick = (chosen) => {
      if (chosen.length === sizes.length) return chosen;
      for (const key of keys) {
        if (byTopic.get(key).length < sizes[chosen.length] || !chosen.every(other => apart(key, other))) continue;
        const group = pick([...chosen, key]);
        if (group) return group;
      }
      return null;
    };
    const selected = pick([]);
    if (!selected) continue;
    const groups = selected.map((topic, i) => ({
      topic, words: rng.sample(byTopic.get(topic), sizes[i]).map(({ w, ko }) => ({ w, ko }))
    }));
    const words = groups.flatMap(group => group.words.map(({ w }) => w));
    if (new Set(words).size === words.length) return groups;
  }
  return null;
}

// Both topic types use this filter, and all four procedural types use the same CEFR pools.
PZ.moreWord = { topics, topicGroups, wordPools };

PZ.register({
  id: "odd_word_out", zone: "word", ko: "다른 단어 찾기", en: "Odd One Out", icon: "🦩",
  desc: "다른 분류에 속하는 영어 낱말을 골라요",
  generate(rng, level, ctx) {
    const [common, other] = topicGroups(rng, level, ctx, [level >= 4 ? 4 : 3, 1]);
    const words = common.words.map(({ w }) => w);
    const answer = other.words[0].w;
    const topic = topics[common.topic][1], oddTopic = topics[other.topic][1];
    return {
      prompt: "나머지 낱말과 분류가 다른 낱말을 골라요.",
      answer, options: rng.shuffle([...words, answer]),
      meanings: Object.fromEntries([...common.words, ...other.words].map(({ w, ko }) => [w, ko])),
      explain: `‘${topic}’ 낱말: ${words.join(", ")} · ${answer}만 ‘${oddTopic}’ 낱말이에요.`,
      hints: ["낱말마다 우리말 뜻을 보고 공통점을 찾아봐요.", `나머지 낱말의 공통점은 ${PZ.josa(`‘${topic}’`, "이에요/예요")}.`]
    };
  },
  render(el, p, ui) {
    const h = PZ.h;
    const labels = [];
    const choices = ui.choices(p.options, { render(word) {
      const label = h("small", { class: "pz-odd_word_out-meaning", hidden: "", text: p.meanings[word], lang: "ko" });
      labels.push(label);
      return h("span", { class: "pz-odd_word_out-word" }, [h("span", { lang: "en", text: word }), label]);
    } });
    const show = () => labels.forEach(label => { label.hidden = false; });
    ui.onHint(k => { if (k === 0) show(); });
    ui.onReveal(show);
    choices.addEventListener("click", () => { if (ui.locked) show(); });
  },
  check(p, response) { return response === p.answer; }
});
})();
