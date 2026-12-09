(() => {
"use strict";

const commonWords = `
  ace act add age ago aid aim air all and ant any ape are arm art ash ask ate awe
  bad bag ban bar bat bay bed bee beg bet bid big bin bit bow box boy bud bug bun bus buy
  cab can cap car cat cop cot cow cry cub cue cup cut
  dad dam day den dew did die dig dim dip dog dot dry due dug dye
  ear eat eel egg elf end eye
  fan far fat fed fee few fig fin fit fix fly fog for fox fry fun fur
  gap gas gel gem get gig got gum gut guy gym
  had ham has hat hay hem hen her hey hid him hip his hit hop hot how hub hug hum hut
  ice icy ill ink its jam jar jaw jet job jog joy jug
  key kid kit lab lag lap law lay led leg let lid lie lip lit log lot low
  mad man map mat max may men met mid mix mop mow mud mug
  nag nap net new nip nod nor not now nun nut oak oar oat odd
  off oil old one ore our out owe owl own
  pad pal pan pat paw pay pea peg pen per pet pie pig pin pit pop pot pup put
  ran rat raw ray red rib rid rim rip rob rod rot row rub rug run
  sad sat saw say sea see set sew she shy sip sir sit six ski sky son soy
  spy sub sum sun tab tag tan tap tar tax tea tee ten the tie tin tip toe ton too top tow toy try tub tug two
  urn use van vet wag was wax way web wed wet who why wig win wit won woo wow
  yak yam yap yay yes yet you zap zip zoo

  able ache acid acre acts aged ages aide airy alas also arch area
  army arts atom aunt auto avid away axes baby back bags bait bake bald ball
  band bang bank bare bark barn base bath bats bays bead beak
  beam bean bear beat beds bees beet bell belt bend bent best bike bill bind bird
  bite bits blob blot blow blue blur boat body boil bold bolt bond bone book
  boom boot bore born boss both bowl bows brag bran bred brew brow buds bulb
  bulk bull bump bunk burn burp bury bush busy buzz
  cafe cage cake calf call calm came camp cane cape caps card care carp cars cart case
  cash cast cats cave cell chat chef chew chin chip chop city clam clap
  claw clay clip clog club clue coal coat code coil coin cola cold comb
  come cone cook cool coop cope copy cord core cork corn cost cosy cows cozy crab
  crew crop crow cube cubs cups cure curl cute cuts
  damp dare dark dart dash data date dawn days deaf deal dear debt deck deed
  deep deer dens dent deny desk dial dice diet dill dime dine ding dips
  dirt dish disk dive dock does dogs doll done door dose
  dots dove down drag draw drew drip drop drum duck dude
  dull dump dune dunk dusk dust duty dyes each earn ease east easy echo
  edge edit eels eggs elms else even ever exam exit eyes face fact
  fade fail fair fake fall fame fare farm fast fate fear feed feel feet fell
  felt figs file fill find fine fire firm fish fits five fizz
  flag flap flat flaw flea fled flee flew flex flip flop flow foam
  fold font food foot fork form fort four free frog from
  fuel full fund fuse
  gain game gaps gate gave gaze gear geek gems gene germ gets gift
  girl give glad glee glow glue goal goat goes gold golf gone good gown
  grab gram gray grew grey grid grin grip grow gums
  hail hair half hall hand hang hard hare hash have hawk
  head heal heap hear heat heel held helm help hems hens herb herd here hero hide
  high hike hill hint hips hire hits hive hold hole holy home hood
  hook hoop hope horn hose host hour howl huge hump hung hush
  idea idle inch info inks into iron
  jade jams jars jaws jazz jets jobs jogs join joke jolt joys jugs
  jump junk jury just kale keen keep keys kick kids kind king kiss kite
  kits kiwi knee knew knit knob knot know lace lack lads lady lake lamb lame
  lamp land lane lash last late lawn laws lays lazy lead leaf leak lean
  leap left lend lens lent less lets liar lice lick lied lies life lift like
  lily limb lime line link lion list live load loaf loan lock logo
  logs lone long look loom loop lord lose loss lost lots loud love lows
  luck lump
  made maid mail main make male mall mane many maps mare mark mash mask
  mass mast mate math mats maze meal mean meat meet melt memo mend
  mesh mess mice mild mile milk mill mind mine mini mint miss
  mist moan mock mode mold mole monk mood moon moos mops more
  moss most moth move mows much mule must
  nags nail name naps near neat neck need nest nets news next
  nice nine nods none noon nope nose note noun
  nuns nuts oaks oars oats obey odds oils oily okay
  once ones only onto open opts oral
  outs oval oven over owed owes owls owns pace pack pads page paid pail pain pair
  pale palm pals pans pant papa park part pass past path pats pave
  paws pays peak pear peas peck peek peel peer pegs pens
  pest pets pews pick pier pies pile pill pine pink pins pint pipe
  pits pity plan play plot plow plug plum plus pods poem poet
  poke pole poll polo pond pong pony pool poor pops pork port pose post
  pots pour pray prep prey pull pump
  puns pups pure push puts quit quiz
  race rack raft rail rain rams rare
  rash rate rats rays read real redo
  rely rent rest ribs rice rich ride rims ring ripe
  rips rise risk road roam roar robe rock rode rods role roll roof
  room root rope rots rows rubs ruby rude rugs ruin rule
  runs rush rust sack safe sage said sail sale salt same sand
  sang sank save says scan scar seal seam seas seat seed seek
  seem seen sees self sell send sent sets sewn sews shed shin ship shoe
  shop show shut sick side sigh sign silk sing sink site sits
  size skim skin skip skis slam slap slid slim slip
  slot slow snap snow soak soap
  sock soda sofa soft soil sold sole solo some song sons sore sort soul soup
  sour span spat spin spit spot star
  stay stem step stew stir stop subs such suit sums sung
  sunk suns sure swam swan swap sway swim tabs taco tags
  tail take tale talk tall tame tank tape taps tart task taxi team
  tear teas tech teen tees tell tend tens tent term test text than that them
  then they thin this thus tide tidy tied ties tile till tilt time
  tins tint tiny tips tire toad toes tofu told toll tone tons took
  tool tops tore torn toss tour town toys trap tray tree
  trim trip trot true tube tubs tuck tuna tune turn
  twig twin type typo undo unit upon urge used user uses vain
  vans vary vase vast verb very vest vets vice
  view vine visa vote wage wait wake
  walk wall want warm warn wash wave
  weak wear webs weed week weep weld well went were west wets what when
  wide wife wigs wild will
  wind wing wink wins wipe wire wise wish woke wolf wood
  wool word wore work worm worn wrap yaks yank yard yarn yawn yeah
  year yell yoga your yuck zero
  zips zone zoom
`.trim().split(/\s+/);

const levels = [
  [3, [2], ["A1"]],
  [3, [3], ["A1", "A2"]],
  [4, [3], ["A2"]],
  [4, [4], ["B1", "A2"]],
  [4, [4, 5], ["B1", "B2"]]
];
const meanings = {
  act: "행동하다", age: "나이", aim: "목표", ape: "유인원", arc: "호",
  ban: "금지하다", bat: "박쥐", bay: "만", bid: "값을 제시하다", bin: "통",
  bit: "조금", bow: "활", bud: "싹", bug: "벌레", bun: "작은 둥근 빵",
  cap: "모자", cub: "어린 동물", den: "동물의 굴", dip: "담그다",
  dot: "점", dye: "염료", eel: "장어", elf: "요정", fan: "부채",
  gel: "젤", gem: "보석", gym: "체육관", ham: "햄", hay: "건초",
  hen: "암탉", hop: "깡충 뛰다", hug: "껴안다", ink: "잉크",
  jam: "잼", jar: "병", jet: "제트기", lab: "실험실", lap: "무릎",
  lid: "뚜껑", lip: "입술", log: "통나무", mat: "매트", mud: "진흙",
  mug: "머그잔", nap: "낮잠", net: "그물", nut: "견과류", oak: "참나무",
  oar: "노", oat: "귀리", pan: "냄비", paw: "동물의 발", pea: "완두콩",
  pet: "반려동물", pin: "핀", pit: "구덩이", pod: "콩깍지", pot: "냄비",
  pup: "강아지", rag: "헝겊", rat: "쥐", ray: "빛줄기", rib: "갈비뼈",
  rod: "막대기", rub: "문지르다", rug: "깔개", sap: "수액", sip: "한 모금 마시다",
  sob: "흐느껴 울다", soy: "콩", sum: "합계", tag: "꼬리표", tap: "가볍게 두드리다",
  tax: "세금", tip: "끝부분", toe: "발가락", ton: "톤", tub: "통",
  wag: "흔들다", wax: "밀랍", web: "거미줄", wig: "가발", wit: "재치", zip: "지퍼",
  bare: "덮인 것이 없는", beam: "빛줄기", bend: "구부리다", bind: "묶다",
  bold: "대담한", bond: "유대", bore: "지루하게 하다", calf: "송아지", cart: "수레",
  clan: "씨족", clue: "단서", coil: "감다", colt: "어린 말", cone: "원뿔",
  core: "핵심", cove: "작은 만", dart: "작은 화살", dash: "황급히 달리다",
  deck: "갑판", dime: "10센트 동전", dive: "물속으로 뛰어들다", dove: "비둘기",
  drip: "물방울이 떨어지다", dusk: "해 질 무렵", echo: "메아리", emit: "내뿜다",
  fang: "송곳니", fare: "요금", fern: "고사리", flap: "펄럭이다", flaw: "결점",
  flea: "벼룩", foam: "거품", foil: "금속박", font: "글꼴", fuel: "연료",
  fuse: "퓨즈", gale: "강풍", gate: "문", gear: "장비",
  glue: "풀", gown: "드레스", grow: "자라다", gulf: "큰 만", hail: "우박",
  hare: "산토끼", harp: "하프", haze: "연무", heap: "더미", heel: "발꿈치",
  herb: "허브", herd: "동물 떼", hive: "벌집", hood: "두건", hoof: "발굽",
  horn: "뿔", hose: "호스", howl: "울부짖다", iris: "홍채", isle: "섬",
  kiln: "가마", knit: "뜨개질하다", knot: "매듭", lace: "끈", lane: "차선",
  lava: "용암", lawn: "잔디밭", leak: "새다", leap: "뛰어오르다", lens: "렌즈",
  lime: "라임", limp: "절뚝거리다", lint: "보풀", load: "짐", loaf: "빵 한 덩이",
  loan: "대출", loom: "베틀", loop: "고리", lure: "유인하다", lynx: "스라소니",
  mane: "갈기", mare: "암말", mast: "돛대", maze: "미로", meek: "온순한",
  mend: "수선하다", mesh: "그물망", mime: "몸짓으로 표현하다", mink: "밍크",
  mint: "박하", mist: "옅은 안개", moat: "성을 둘러싼 도랑", mold: "틀",
  mole: "두더지", moth: "나방", mule: "노새", mute: "소리를 끄다", myth: "신화",
  neon: "네온", newt: "영원", node: "마디", nook: "아늑한 구석", noun: "명사",
  ooze: "스며 나오다", opal: "오팔", orca: "범고래", oval: "타원형",
  pace: "속도", pail: "양동이", palm: "손바닥", pane: "창유리", pare: "껍질을 벗기다",
  pave: "포장하다", pawn: "체스의 졸", peak: "꼭대기", peck: "쪼다", peek: "슬쩍 보다",
  peel: "껍질을 벗기다", peep: "살짝 보다", peer: "또래", pest: "해충",
  pier: "부두", pike: "민물고기의 한 종류", pine: "소나무", pint: "파인트",
  pita: "납작한 빵의 한 종류", plea: "간청", plot: "줄거리", plow: "쟁기",
  plum: "자두", poem: "시", pole: "기둥", pond: "연못", pore: "모공",
  pork: "돼지고기", port: "항구", pout: "입을 삐죽 내밀다", prey: "먹이",
  puma: "퓨마", pupa: "번데기", purr: "가르랑거리다", raft: "뗏목",
  rake: "갈퀴", ramp: "경사로", rash: "발진", reap: "거두다", reed: "갈대",
  reef: "암초", reel: "감개", rein: "고삐", rind: "껍질", rink: "스케이트장",
  ripe: "익은", roam: "거닐다", roar: "으르렁거리다", robe: "긴 겉옷",
  rook: "체스의 룩", rosy: "장밋빛의", ruby: "루비", rune: "룬 문자",
  rust: "녹", sack: "자루", sage: "현자", sash: "띠", seam: "솔기",
  seep: "스며들다", shoo: "쫓아내다", sift: "체로 거르다", sigh: "한숨 쉬다",
  silk: "비단", sill: "창턱", silo: "곡물 저장고", site: "장소", skid: "미끄러지다",
  skim: "훑어보다", skit: "짧은 연극", slab: "두꺼운 판", sled: "썰매",
  slit: "길게 찢어진 틈", slug: "민달팽이", smug: "우쭐한", snag: "걸리다",
  snip: "싹둑 자르다", snug: "아늑한", soar: "높이 날다", sole: "발바닥",
  soot: "그을음", sow: "씨를 뿌리다", span: "길이", spun: "빙빙 돌았다",
  stag: "수사슴", stem: "줄기", stow: "챙겨 넣다", swan: "백조", swap: "맞바꾸다",
  sync: "동기화하다", tack: "압정", tact: "요령", tame: "길들이다",
  tarp: "방수포", taut: "팽팽한", teal: "청록색", tent: "텐트", thaw: "녹다",
  thud: "쿵 하는 소리", tick: "똑딱 소리", tier: "층", tilt: "기울이다",
  tine: "포크의 갈래", tint: "옅은 색조", toad: "두꺼비", toil: "힘들게 일하다",
  toll: "통행료", tone: "음색", toot: "빵 하는 소리를 내다", tote: "나르다",
  tram: "전차", trek: "긴 도보 여행을 하다", trim: "다듬다", trio: "세 명으로 이루어진 모임",
  trot: "빠른 걸음으로 가다", tuck: "밀어 넣다", tuft: "작은 다발", tuna: "참치",
  turf: "잔디", tusk: "엄니", twig: "작은 가지", undo: "되돌리다", urge: "권하다",
  vane: "바람개비 날개", veer: "방향을 바꾸다", veil: "베일", vent: "통풍구",
  vine: "덩굴", vole: "들쥐", wade: "물속을 걸어가다", waft: "공중에 떠다니다",
  wail: "큰 소리로 울다", wand: "지팡이", wane: "줄어들다", ware: "제품",
  warp: "휘다", wart: "사마귀", wary: "경계하는", wasp: "말벌", watt: "와트",
  weld: "용접하다", whey: "유청", whim: "변덕", whir: "윙윙거리다", wick: "심지",
  wilt: "시들다", wisp: "가느다란 한 줄기", wok: "웍", woof: "멍멍",
  wren: "굴뚝새", yam: "참마", yarn: "실", yawn: "하품하다", yelp: "날카롭게 소리치다",
  yoke: "멍에", yolk: "노른자", yurt: "천막집", zeal: "열의", zest: "열정", zinc: "아연"
};

function graph(words) {
  const patterns = new Map(), keys = new Map();
  for (const word of words) {
    const row = [];
    for (let i = 0; i < word.length; i++) {
      const key = word.slice(0, i) + "_" + word.slice(i + 1);
      row.push(key);
      if (!patterns.has(key)) patterns.set(key, []);
      patterns.get(key).push(word);
    }
    keys.set(word, row);
  }
  return { patterns, keys };
}

function shortestFrom(start, steps, { patterns, keys }) {
  const queue = [start];
  const visited = new Map([[start, { previous: null, depth: 0 }]]);
  const expanded = new Set();
  for (let i = 0; i < queue.length; i++) {
    const word = queue[i], depth = visited.get(word).depth;
    if (depth === steps) break;
    for (const key of keys.get(word)) {
      if (expanded.has(key)) continue;
      expanded.add(key);
      for (const next of patterns.get(key)) {
        if (visited.has(next)) continue;
        visited.set(next, { previous: word, depth: depth + 1 });
        queue.push(next);
      }
    }
  }
  return visited;
}

function pairsAtDistance(primary, nearby, steps, network) {
  const preferred = new Set(primary), reserve = new Set(nearby);
  const pairs = [], extended = [];
  for (const start of primary) {
    for (const [end, { depth }] of shortestFrom(start, steps, network)) {
      if (depth !== steps) continue;
      if (preferred.has(end)) pairs.push([start, end]);
      else if (reserve.has(end)) extended.push([start, end], [end, start]);
    }
  }
  // Sample pairs uniformly. Add neighboring levels when too few pairs are available,
  // retaining at least one word from the requested level.
  return pairs.length >= 600 ? pairs : pairs.concat(extended);
}

function backupPair(rng, words, steps, network) {
  for (const start of rng.shuffle(words)) {
    const targets = [...shortestFrom(start, steps, network)]
      .filter(([, { depth }]) => depth === steps).map(([word]) => word);
    if (targets.length) return [start, rng.pick(targets)];
  }
  return null;
}

function oneLetterApart(a, b) {
  if (a.length !== b.length) return false;
  let changes = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i] && ++changes > 1) return false;
  }
  return changes === 1;
}

PZ.register({
  id: "word_ladder", zone: "word", en: "Word Ladder", ko: "단어 사다리",
  icon: "🪜", desc: "한 번에 한 글자씩 바꿔 마지막 단어에 도착해요", levels: 5,

  generate(rng, level, ctx) {
    const [length, distances, bands] = levels[level - 1];
    const steps = rng.pick(distances);
    const entries = (ctx.words || []).filter(e => e.w.length === length);
    const validWords = PZ.uniq([...commonWords.filter(w => w.length === length), ...entries.map(e => e.w)]);
    const preferred = PZ.uniq(entries.filter(e => bands.includes(e.lv)).map(e => e.w));
    const nearBands = new Set(levels.flatMap(([, , group], i) =>
      Math.abs(i + 1 - level) === 1 ? group : []));
    const nearby = PZ.uniq(entries.filter(e => bands.includes(e.lv) || nearBands.has(e.lv)).map(e => e.w));
    const network = graph(rng.shuffle(validWords));
    const pairs = pairsAtDistance(preferred, nearby, steps, network);
    const [start, end] = pairs.length ? rng.pick(pairs) :
      backupPair(rng, nearby, steps, network) || backupPair(rng, validWords, steps, network);
    const visited = shortestFrom(start, steps, network);
    const path = [];
    for (let word = end; word !== null; word = visited.get(word).previous) path.push(word);
    path.reverse();
    const first = path[1];
    const meaning = entries.find(e => e.w === first)?.ko || meanings[first];
    const hint = meaning ? `첫 빈칸에 넣을 수 있는 단어는 ${PZ.josa("‘" + meaning + "’", "이라는/라는")} 뜻이에요.` :
      "각 줄을 바로 위 단어와 비교해요. 글자 하나만 바꿔야 해요.";
    return {
      prompt: "한 번에 한 글자만 바꿔 마지막 단어에 도착해요. 중간에도 영어 단어를 써요.",
      answer: path.slice(1, -1), start, end, steps, validWords,
      explain: `이렇게 이어 갈 수 있어요. ${path.join(" → ")}`,
      hints: [hint, `한 가지 방법으로 풀면 첫 빈칸 단어는 ${PZ.josa(first[0], "으로/로")} 시작해요.`]
    };
  },

  render(el, p, ui) {
    const h = PZ.h;
    const ladder = h("ol", { class: "pz-word_ladder-rungs", "aria-label": "단어 사다리" });
    function addRung(node) {
      ladder.appendChild(h("li", { class: "pz-word_ladder-rung" }, [node]));
    }
    function endpoint(word, label) {
      return h("span", { class: "pz-word_ladder-endpoint" }, [
        h("span", { class: "pz-word_ladder-label", text: label }),
        h("strong", { lang: "en", text: word })
      ]);
    }
    addRung(endpoint(p.start, "시작"));
    const inputs = p.answer.map((_, i) => {
      const input = h("input", {
        type: "text", class: "pz-word_ladder-input", lang: "en", inputmode: "text",
        enterkeyhint: i < p.answer.length - 1 ? "next" : "done",
        autocapitalize: "off", autocomplete: "off", spellcheck: "false",
        maxlength: p.start.length, placeholder: "_ ".repeat(p.start.length).trim(),
        "aria-label": `${i + 1}번째 빈칸 단어`
      });
      addRung(input);
      return input;
    });
    addRung(endpoint(p.end, "도착"));
    ui.area.appendChild(ladder);
    function submit() {
      if (ui.locked) return;
      ui.submit(inputs.map(input => PZ.norm(input.value)));
      confirm.disabled = true;
    }
    inputs.forEach((input, i) => input.addEventListener("keydown", event => {
      if (event.key !== "Enter" || event.isComposing || ui.locked) return;
      event.preventDefault();
      if (inputs[i + 1]) inputs[i + 1].focus();
      else submit();
    }));
    const confirm = ui.button("확인", submit);
    ui.onReveal(answer => {
      inputs.forEach((input, i) => {
        input.value = answer[i];
        input.classList.add("pz-word_ladder-revealed");
      });
    });
  },

  check(p, response) {
    if (!Array.isArray(response) || response.length !== p.steps - 1) return false;
    const valid = new Set(p.validWords);
    let previous = p.start;
    for (const entry of response) {
      const word = PZ.norm(entry);
      if (typeof entry !== "string" || !valid.has(word) || !oneLetterApart(previous, word)) return false;
      previous = word;
    }
    return oneLetterApart(previous, p.end);
  },
  wrong(p) { return p.answer.map(() => p.start); }
});
})();
