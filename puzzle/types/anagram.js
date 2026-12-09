(() => {
"use strict";

const levels = [
  [3, 4, ["A1"]],
  [4, 5, ["A1", "A2"]],
  [5, 6, ["A2"]],
  [6, 8, ["B1", "A2"]],
  [7, 10, ["B1", "B2"]]
];
const fallback = [
  ["dog", "A1", "개", "A pet that barks"],
  ["egg", "A1", "달걀", "An oval food laid by a hen"],
  ["milk", "A1", "우유", "A white drink that comes from cows"],
  ["fish", "A1", "물고기", "An animal that lives in water and has fins"],
  ["bread", "A1", "빵", "A baked food made from flour"],
  ["cloud", "A2", "구름", "A white or grey shape made of drops of water in the sky"],
  ["pocket", "A2", "주머니", "A small bag sewn into clothes"],
  ["puzzle", "A2", "퍼즐", "A game that you solve by thinking carefully"],
  ["harvest", "B1", "수확", "The time when farmers gather their crops"],
  ["balance", "B1", "균형", "The ability to stay steady without falling"],
  ["boundary", "B2", "경계", "A line showing where one area ends and another begins"],
  ["curiosity", "B2", "호기심", "A strong wish to learn about something"]
].map(([w, lv, ko, clue]) => ({ w, lv, ko, clue }));

// Other common words are competitors, even when they have no clue in the dictionary.
const commonWords = `
  ace act add age aid aim air ale ant any ape apt arc are ark arm art ash ask ate awe
  bad bag bar bat bay bed bee bet bid big bin bit bow box boy bud bug bun bus buy
  cab can cap car cat cod cog cop cot cow coy cry cub cue cup cut
  dab dad dam day den dew did die dig dim dip doe dog dot dry due dug duo dye
  ear eat eel egg elf elk elm end era eye fan far fat fed fee few fig fin fir fit fix
  fly fog for fox fry fun fur gap gas gel gem get gig god got gum gut guy gym
  had ham hat hay hem hen her hid him hip his hit hog hop hot how hub hue hug hum hut
  ice ink inn ion its jam jar jaw jay jet jig job jog jot joy jug key kid kin kit
  lab lad lag lap law lay led leg let lid lie lip lit log lot low mad man map mar mat
  may men met mew mix mob moo mop mow mud mug nap nay net new nib nip nod nor not now
  nun nut oak oar oat odd ode off oil old one orb ore our out owe owl own
  pad pal pan par pat paw pay pea peg pen pet pew pie pig pin pit pod pop pot pro pry pun pup put
  rag ram ran rap rat raw ray red rep rib rid rig rim rip rob rod roe rot row rub rug run
  sad sag sap sat saw say sea see set sew she shy sip sir sit six ski sky sly sob son soy spa spy
  sub sue sum sun tab tag tan tap tar tax tea tee ten the tie tin tip toe ton too top tow toy try tub tug two
  urn use van vat vet via vow wag was wax way web wed wee wet who why wig win wit won wow yak yam yay yes yet you zip zoo

  able bale bath stab tabs bats bare bear beat beta bead bade bowl blow brag grab
  card care race acre coal cola coat taco calm clam cold clod cots cost
  dare dear read date debt dial laid diet edit tide tied dome demo done node
  doer redo rode dole lode doted dote toed dupe duet
  earn near east seat eats teas easy emit time item mite face fade
  fare fear feat fate feel flee file life fire rife fist sift fits
  flaw flea leaf flow fowl wolf foal loaf form from gash
  glow glue gulp golf flog gore ogre grin ring grit girt
  hail hair halt lath hams mash hare hear heap heat hate help helm
  herb hero hose shoe shop hops posh host shot huts shut thus
  idle deli lied irks risk isle lies joke jolt
  kale lake leak keen knee kiln link knit knot
  lace lacy lair liar rail lamb balm lamp palm
  lane lean laps pals slap last salt slat late tale teal
  lead deal dale leap pale peal plea leer reel lets lest
  lime mile line lien lion loin lips slip lisp list silt slit live evil veil vile
  load lobe lobs logs slog lore role lose sole sloe lost lots slot
  loop pool polo loot tool loud love lure rule
  made dame maid mail main mane mean name amen mare ream
  mark mart tram mate meat tame team melt meld mend menu mint mist mitt
  mode moon mono mope poem mops more mold mood doom
  nail lain nape pane neck nest nets tens sent noon none neon
  note tone oars soar oats oast once cone ones nose eons only
  open nope oral oval pace cape page gape pail paid
  pans span snap pare pear reap part trap rapt tarp past pats spat taps
  paws swap wasp peas apes peat tape pate pets pest step pews spew
  pier ripe pies pose peso pins spin snip pits spit tips plod plow plot
  pole lope pore rope port prop post pots spot stop tops opts
  pray prey prod drop pugs puma pump pure purse
  rage gear rags tags stag rank rants
  rare rear rate tear tare rats arts star real earl
  reed deer rent tern rest rift rips rise sire rite tier tire
  road rove romp rose sore ores roes
  rota taro rout tour rows sows rubs runs urns rues sure user ruse
  safe sage ages sail ails sale seal ales leas scar cars arcs
  same seam save vase sear ears eras
  sewn news skew week side dies sign sing silk sill
  silo oils soil sink skin inks site ties skis skit slab labs
  slam alms slaw laws slid lids slim
  slob slow lows owls smug gums snag nags sang
  snow owns sown snub buns soak oaks sobs boss sort rots
  soup opus sour ours spar rasp raps
  stem stew west wets stow twos tows stub tubs stud dust stun nuts
  swan sawn sway ways tack tact tail take teak
  tend dent tent text thaw what them then thin hint this hits
  toad toes tofu toil told dolt toll tomb tore rote torn trot tort
  tuna aunt turn runt tusk used dues sued
  vale veal vane nave vest vets veto vote vine vein
  wade awed wags swag wake weak wane anew wean wand dawn ward draw
  ware wear warp wrap when hewn wire weir with whit woes wore
  wren yard dray yarn yawn year yell yelp yeti yoke yolk

  alert alter later alerts alters staler angel angle glean angels angles signal aligns
  arise raise asleep elapse please baste beast beats below bowel beard bread board broad
  brake break caster caters crates reacts recast traces cheap peach cheat teach cheats chaste
  cheater teacher chase aches chaser arches chapter patcher coins sonic
  created reacted catered direct credit article recital danger garden ranged anger range earned neared
  dearth thread hatred death hated dates stead sated detail tailed dilate
  drawer reward warder drawers redraws rewards earth heart hater heater reheat theater theatre
  enlist inlets listen silent tinsel files flies false fleas stale steal slate least tales
  finder friend fried fired freed forest foster softer former reform general enlarge
  greet egret groan organ groans organs hears share shear hares
  insect incest insert inters lemon melon lemons melons lighting lightly nightly
  mainly namely meanly menial marine remain seminar remains marines master stream tamers
  smarten smartest trainers restrain retrains merit timer remit miter minister terminus
  models seldom night thing noise snore senior notes stone tones onset
  ocean canoe other throe those ethos paint inapt point input
  panel plane planet platen plate pleat petal leapt parent partner planter rental learnt antler
  pearly player replay barely barley bleary poster presto poets pesto praise pairs sepia
  practise practice spices prices quiet quite quilt raced cared cedar cadre scared sacred cedars
  rescue secure reused reversed reserved observer route outer
  shale leash heals hales heaps shape phase shelf flesh
  short shorts sport ports sorts singer signer resign design smile slime miles limes
  spare spear pears reaps parse pares state taste teats
  steer terse trees reset stout truest trust strut stray trays suite suits sites sties
  table bleat tamed mated aimed media maiden median tender rented
  thrown north worth throw trail trial trials trails treated retread retreat
  ultimate mutilate united untied unties unites universe inverse vines veins
  waist waste sweat warned wander wardens wanders weird wired wider drier
  winter writer write writes yeast years
`.trim().split(/\s+/);
const signature = word => [...word].sort().join("");

PZ.register({
  id: "anagram", zone: "word", en: "Anagram", ko: "철자 바꾸기",
  icon: "🔀", desc: "글자 타일의 순서를 바꿔 영어 단어를 만들어요", levels: 5,

  generate(rng, level, ctx) {
    const [min, max, preferred] = levels[level - 1];
    const entries = ctx.words || [];
    const bySignature = new Map();
    for (const word of [...commonWords, ...fallback.map(e => e.w), ...entries.map(e => e.w)]) {
      if (word.length < min || word.length > max) continue;
      const key = signature(word);
      if (!bySignature.has(key)) bySignature.set(key, word);
      else if (bySignature.get(key) !== word) bySignature.set(key, null);
    }
    const suitable = ({ w }) => bySignature.get(signature(w)) === w && new Set(w).size > 1;
    const eligible = entries.filter(suitable);
    const primary = eligible.filter(e => preferred.includes(e.lv));
    const reserve = fallback.filter(suitable);
    const nearby = eligible.filter(e => levels.some(([, , bands], i) =>
      Math.abs(i + 1 - level) === 1 && bands.includes(e.lv)));
    const entry = rng.pick(primary.length ? primary : nearby.length ? nearby : eligible.length ? eligible : reserve);
    let tiles = [...entry.w];
    for (let attempt = 0; attempt < 8 && tiles.join("") === entry.w; attempt++) {
      tiles = rng.shuffle(tiles);
    }
    if (tiles.join("") === entry.w) tiles.push(tiles.shift());
    return {
      prompt: "글자를 순서대로 누르거나 입력해 영어 단어를 만들어요.",
      answer: entry.w, tiles, clue: entry.clue, meaning: level <= 2 ? entry.ko : "",
      explain: `글자를 바르게 배열한 단어: ${entry.w} (뜻: ${entry.ko})`,
      hints: level <= 2 ? [`첫 글자는 ${PZ.josa(entry.w[0], "이에요/예요")}.`] :
        [`${PZ.josa("‘" + entry.ko + "’", "이라는/라는")} 뜻이에요.`, `첫 글자는 ${PZ.josa(entry.w[0], "이에요/예요")}.`]
    };
  },

  render(el, p, ui) {
    const h = PZ.h;
    el.append(h("p", { class: "pz-anagram-clue", lang: "en", text: p.clue }));
    if (p.meaning) el.append(h("p", { class: "pz-anagram-meaning", text: p.meaning }));
    const placed = h("div", { class: "pz-anagram-tiles", role: "group", "aria-label": "고른 글자" });
    const rack = h("div", { class: "pz-anagram-tiles", role: "group", "aria-label": "섞인 글자" });
    ui.area.append(placed, rack);
    const input = ui.input({ type: "text", placeholder: "영어 단어", maxlength: p.tiles.length });
    input.setAttribute("aria-label", "만든 영어 단어");
    input.setAttribute("lang", "en");
    const selected = [];

    const slots = p.tiles.map((_, i) => h("button", {
      type: "button", class: "pz-anagram-slot", lang: "en", onclick: () => {
        if (!ui.locked) {
          selected.splice(i, 1);
          updateInput();
        }
      }
    }));
    const tiles = p.tiles.map((letter, i) => h("button", {
      type: "button", class: "pz-anagram-tile", lang: "en", text: letter, onclick: () => {
        if (!ui.locked && !selected.includes(i)) {
          selected.push(i);
          updateInput();
        }
      }
    }));
    placed.append(...slots);
    rack.append(...tiles);

    function updateTiles() {
      slots.forEach((slot, i) => {
        const letter = p.tiles[selected[i]];
        slot.textContent = letter || "_";
        slot.disabled = ui.locked || !letter;
        slot.setAttribute("aria-label", letter ? `${letter} 빼기` : `${i + 1}번째 빈칸`);
      });
      tiles.forEach((tile, i) => { tile.disabled = ui.locked || selected.includes(i); });
    }
    function updateInput() {
      input.value = selected.map(i => p.tiles[i]).join("");
      updateTiles();
    }
    function readInput() {
      if (ui.locked) return;
      const caret = input.selectionStart;
      let nextCaret = 0;
      selected.length = 0;
      [...PZ.norm(input.value)].forEach((letter, position) => {
        const index = p.tiles.findIndex((tile, i) => tile === letter && !selected.includes(i));
        if (index < 0) return;
        selected.push(index);
        if (position < caret) nextCaret++;
      });
      updateInput();
      input.setSelectionRange(nextCaret, nextCaret);
    }
    input.addEventListener("input", event => { if (!event.isComposing) readInput(); });
    input.addEventListener("compositionend", readInput);
    updateTiles();
    ui.onReveal(answer => {
      const available = p.tiles.slice();
      selected.length = 0;
      for (const letter of answer) {
        const i = available.indexOf(letter);
        selected.push(i);
        available[i] = "";
      }
      updateInput();
      placed.classList.add("pz-anagram-revealed");
    });
  },

  check(p, response) { return typeof response === "string" && PZ.norm(response) === p.answer; },
  wrong(p) { return p.tiles.join(""); }
});
})();
