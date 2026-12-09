(() => {
"use strict";

const levels = [
  { bands: ["A1"], lengths: [3, 6], blanks: [1, 1] },
  { bands: ["A1", "A2"], lengths: [4, 6], blanks: [2, 2] },
  { bands: ["A2"], lengths: [5, 7], blanks: [2, 3] },
  { bands: ["B1", "A2"], lengths: [6, 9], blanks: [3, 4] },
  { bands: ["B1", "B2"], lengths: [7, 10], blanks: null }
];
const fallback = [
  ["apple", "A1", "사과", "A crunchy round fruit that can be red or green"],
  ["milk", "A1", "우유", "A white drink that comes from cows"],
  ["duck", "A1", "오리", "A bird that swims and goes quack"],
  ["flower", "A1", "꽃", "The colorful part of a plant that makes seeds"],
  ["cloud", "A2", "구름", "A white or gray shape high in the sky"],
  ["pocket", "A2", "주머니", "A small bag sewn into clothes"],
  ["puzzle", "A2", "퍼즐", "A game that you solve by thinking carefully"],
  ["harvest", "B1", "수확", "The time when farmers gather their crops"],
  ["balance", "B1", "균형", "The ability to stay steady without falling"],
  ["boundary", "B2", "경계", "A line showing where one area ends and another begins"],
  ["curiosity", "B2", "호기심", "A strong wish to learn about something"]
].map(([w, lv, ko, clue]) => ({ w, lv, ko, clue }));

// Include familiar words and inflections that may not have dictionary clues.
const commonWords = `
  ace act add age ago aid aim air all and ant any ape are arm art ash ask ate awe
  bad bag bar bat bay bed bee beg bet bid big bin bit bow box boy bud bug bun bus buy
  cab cam can cap car cat cob cod cog coo cop cot cow coy cry cub cue cup cut
  dad day den dew did die dig dim dip doe dog dot dry due dug duo dye
  ear eat ebb eel egg ego elf elk elm end era err eve eye
  fan far fat fax fed fee few fig fin fir fit fix fly fog for fox fry fun fur
  gap gas gel gem get gig god goo got gum gut guy gym
  had ham has hat hay hem hen her hey hid him hip his hit hog hop hot how hub hue hug hum hut
  ice icy ill ink inn ion its jam jar jaw jay jet job jog jot joy jug
  key kid kin kit lab lad lag lap law lay led leg let lid lie lip lit log lop lot low
  mad man map mat max may men met mew mid mix mob moo mop mow mud mug
  nag nap nay net new nib nip nit nix nod nor not now nun nut oak oar oat odd
  ode off oil old one orb ore our out owe owl own pad pal pan pap par pat paw pay pea peg
  pen pep per pet pew pie pig pin pip pit ply pod pop pot pro pry pug pun pup put
  rag ram ran rap rat raw ray red rep rib rid rig rim rip rob rod roe rot row rub rug run
  sad sag sap sat saw say sea see set sew she shy sip sir sis sit six ski sky sly sob son soy
  spa spy sub sue sum sun tab tad tag tan tap tar tax tea tee ten the tie tin tip toe ton
  too top tot tow toy try tub tug two use van vat vet via vow wag was wax way web wed wee
  wet who why wig win wit won woo wow wry yak yam yap yay yes yet you zap zip zoo

  able acid acre acts aged ages ends aide airy alas aloe also alum amid anew arch area
  army arts atom aunt aura auto avid away axle axes babe baby back bags bait bake bald
  bale ball balm band bank bare bark barn base bash bask bass bath bats bays bead beak
  beam bean bear beat beds bees beet bell belt bend bent best bias bike bill bind bird
  bite bits blob blot blow blue blur boar boat body boil bold bolt bond bone bonk book
  boom boot bore born boss both bowl bows brag bran bred brew brim brow buck buds bulb
  bulk bull bump bunk buoy burn burp bury bush busk bust busy buzz byte
  cafe cage cake calf call calm came camp cane cape caps card care carp cars cart case
  cash cast cats cave cell cent chat chef chew chin chip chop chow city clam clan clap
  claw clay clip clog clot club clue coal coat coax code coil coin cola cold colt comb
  come cone cook cool coop cope copy cord core cork corn cost cosy cove cows cozy crab
  cram crew crib crop crow cube cubs cuff cups curb cure curl cute cuts cyan
  damp dare dark darn dart dash data date dawn days daze deaf deal dear debt deck deed deem
  deep deer deli dell demo dens dent deny desk dial dice diet dill dime dine ding dips
  dirt disc dish disk diva dive dock dodo does dogs dole doll dome done door dorm dose
  doted dots dove down drag draw drew drip drop drum dual duck duct dude duel dues duke
  dull duly dump dune dunk dusk dust duty dyed dyes each earn ease east easy eave echo
  edge edit eels eggs elms else emit envy epic even ever exam exit expo eyes face fact
  fade fail fair fake fall fame fang fare farm fast fate fawn fear feat feed feel feet fell
  felt fend fern figs file fill film find fine fins fire firm fish fist fits five fizz
  flag flap flat flaw flax flea fled flee flew flex flip flit flop flow foal foam foil
  fold folk fond font food foot ford fore fork form fort four fowl fray free frog from
  fuel full fume fund fuse fuss
  gain gait gala gale game gang gaps gate gave gaze gear geek gems gene germ gets gift
  gill girl give glad glee glow glue gnat gnaw goal goat goes gold golf gone good gown
  grab grad gram gray grew grey grid grin grip grit grow grub gulf gull gulp gums guru
  gush gust hail hair half hall halo halt hand hang hard hare harp hash haul have hawk haze
  head heal heap hear heat heel heir held helm help hems hens herb herd here hero hide
  high hike hill hint hips hire hiss hits hive hold hole holy home hone honk hood hoof
  hook hoop hoot hope horn hose host hour howl huff huge hull hump hung hunk hush husk hymn
  idea idle idol inch info inks inky inns into ions iris iron isle item
  jack jade jams jars jaws jazz jeer jest jets jobs jogs join joke jolt joys judo jugs
  jump junk jury just kale keen keep kegs kelp keys kick kids kiln kilo kind king kiss kite
  kits kiwi knee knew knit knob knot know lace lack lacy lads lady lair lake lamb lame
  lamp land lane lard lark lash last late lava lawn laws lays lazy lead leaf leak lean
  leap left lend lens lent less lets levy liar lice lick lied lies lieu life lift like
  lily limb lime limp line link lint lion list live load loaf loan lobe lock loft logo
  logs loin lone long look loom loop loot lord lore lose loss lost lots loud love lows
  luck lull lump lure lurk lush lynx
  made maid mail main make male mall malt mane many maps mare mark marsh mart mash mask
  mass mast mate math mats maul maze meal mean meat meek meet meld melt meme memo mend
  menu mere mesh mess mice mild mile milk mill mime mind mine mini mink mint mire miss
  mist mite mitt moan moat mock mode mold mole molt monk mood moon moor moos mops more
  moss most moth move mows much muck muff mule mull mums muse mush must mute myth
  nags nail name nape naps near neat neck need neon nerd nest nets news newt next nibs
  nice nick nine nips nits node nods none nook noon nope norm nose nosy note noun nova
  numb nuns nuts oaks oars oath oats obey oboe odds odes ogre ohms oils oily oink okay
  okra omen omit once ones only onto onyx ooze opal open opts oral orbs orca ores oust
  outs oval oven over owed owes owls owns pace pack pact pads page paid pail pain pair
  pale palm pals pane pang pans pant papa pare park part pass past path pats pave pawn
  paws pays peak pear peas peat peck peek peel peep peer pegs pelt pens pent perk perm
  peso pest pets pews pick pier pies pike pile pill pine ping pink pins pint pips pipe
  pita pits pity plan play plea plod plop plot plow ploy plug plum plus pods poem poet
  poke pole poll polo pomp pond pong pony pool poor pops pore pork port pose posh post
  pots pour pout pray prep prey prim prod prom prop prow puck pugs pull puma pump punk
  puns punt puny pupa pups pure purr push puts putt quip quit quiz
  race rack raft rage rags raid rail rain rake ramp rams rang rank rant raps rapt rare
  rash rasp rate rats rave rays read real ream reap rear redo reed reef reek reel rein
  rely rent rest ribs rice rich ride rids riff rift rigs rile rims rind ring rink ripe
  rips rise risk rite road roam roar robe robs rock rode rods role roll romp roof rook
  room root rope rosy rote rots rout rove rows rubs ruby rude rugs ruin rule rump rune
  rung runs runt ruse rush rust sack safe sage said sail sake sale salt same sand sane
  sang sank sari sash save sawn says scab scan scar seal seam sear seas seat seed seek
  seem seen seep sees self sell send sent sets sewn sews shed shin ship shod shoe shoo
  shop show shut sick side sift sigh sign silk sill silo silt sine sing sink site sits
  size skew skid skim skin skip skis skit slab slam slap slat sled slew slid slim slip slit
  slog slop slot slow slug slum smog smug snag snap snip snob snow snug soak soap soar
  sobs sock soda sofa soft soil sold sole solo some song sons soot sore sort soul soup
  sour sown sows span spar spat sped spew spin spit spot spry spud spun spur stag star
  stay stem step stew stir stop stow stub stud stun subs such suds suit sulk sums sung
  sunk suns sure surf swam swan swap swat sway swim swum sync tabs tack taco tact tags
  tail take tale talk tall tame tank tape taps tarp tart task taut taxi teak teal team
  tear teas tech teen tees tell temp tend tens tent term test text than that thaw them
  then they thin this thud thus tick tide tidy tied tier ties tile till tilt time tine
  tins tint tiny tips tire toad toes tofu toga toil told toll tomb tone tongs tons took
  tool toot tops tore torn toss tote tots tour tout town tows toys tram trap tray tree
  trek trim trio trip trot true tuba tube tubs tuck tuft tugs tuna tune turf turn tusk
  twig twin twos type typo undo unit unto upon urge urns used user uses vain vale vane
  vans vary vase vast vats veer veil vein vent verb very vest veto vets vial vibe vice
  vied vies view vine visa void vole volt vote vows wade waft wage wags wail wait wake
  walk wall wand wane want ward ware warm warn warp wart wary wash wasp watt wave wavy
  waxy ways weak wear webs weed week weep weld well went wept were west wets what when
  whet whey whim whip whir whiz whoa whom wick wide wife wigs wild will wilt wily wimp
  wind wing wink wins wipe wire wiry wise wish wisp wits woes woke woks wolf wood woof
  wool word wore work worm worn wove wrap wren yaks yams yank yaps yard yarn yawn yeah
  year yell yelp yeti yews yoga yoke yolk yore your yuck yurt zeal zero zest zinc zing
  zips zone zoom

  apples apply ample baker beach beady beaks bears beast beats beets bench belly bends berry
  bikes bills birds black blade blame blank bland blast blaze blend bless blind blink bliss
  blocks blond blood bloom blown blues blunt blush boats bodes bogey boils bolts bonds bones
  books boost booth boots bored borne borrows bowls boxes braid brain brake brand brass bread
  break brief bring brisk broad broke brown brush builds bulbs bumps bunch bunny burly
  burns burst buyer cabin cable cakes calls calmly camel camps candy canes canoe cards cares
  cargo carry carts carve cases catch cause caves cease cedar cells cents chain chair chalk chant
  charm chart chase cheat cheek cheer chess chest chews chick chief child chill chime chips
  choir chose chows churn cider cited civil claim clamp clang claps clash clasp class clean
  clear clerk click cliff climb cling cloak clock clogs close cloth cloud clout clown clubs
  coach coals coast coats cobble cocoa codes coils coins color comes comet comfy comic comma
  cones cooks coral cords cores corks corny costs couch cough could count court cover coves
  crack craft cramp crane crash crawl crazy cream creek creep crest crews cried cries crisp
  croak crops cross crowd crown crude cruel crumb crush cubes cuffs curls curly curry cycle
  daily dairy daisy dance dared darts dated dates dawns deals dealt dears debut decaf decay
  decks decor deeds deems delay delta dents depth derby desks deuce devil diary diced dices
  diets digit diners dines dingy dirty discs ditch ditto diver dives dizzy docks dodgy dodge
  doing dolls doner donor doors dotes doubt dough doves dozen draft drain drama drank drape
  drawl drawn draws dream dress dried drier dries drift drill drink drive drops drove drown
  drums dryer ducks ducts dusty dwarf dwell eager eagle early earthy eaten eater ebony
  edges edits eight elder elect elite email ember empty enact ended enemy enjoys entry equal
  erase error essay event every exact exams excel exert exile exist exits extra fable facet
  facts fades fails faint fairs fairy faith falls false fancy fangs fares farms fatal faults
  favors feast feeds feels feign fence feral ferny ferry fetch fever fewer fiber field fiend
  fiery fifth fifty fight files fills films final finds fined finer fines fires firms first
  fishy fists fixed fixer fixes flack flags flail flair flake flaky flame flank flare flash
  flask flats flaws fleas fleet flesh flick flies fling flint flips flirt float flock flood
  floor flora flour flown flows fluid flush flute foals foamy focal focus foggy folds folks
  folly fonts foods foots force forge forks forms forth forty forum found foxes frame frank
  fraud frays freak freed freer fresh fried fries frill frisk frogs front frost froze fruit
  fully fumes funds fused fuses fuzzy gable gains gamer games gamma gangs gases gates gauge
  gauze gears gecko genes genie genre germs ghost giant gifts gills given giver gives gland
  glare glass glaze gleam glide globe glory gloss glove glows glued glues goals goats going
  golfs golly goods goofy goose gorse gouge grabs grace grade graft grain grand grant grape
  graph grasp grass grate grave gravy graze great greed green greet grief grill grime grimy
  grind grips groan groom group grown grows grubs guard guess guest guide guild guilt gulfs
  gummy gutsy habit hairs hairy halos halts hands handy hangs happy hardy hares harms harps
  harsh haste hasty hatch hauls haven hawks hazel heads heaps heard hears heart heath heats
  heavy hedge heeds heels hefty heist hello helps hence herbs herds heron hides highs hikes
  hills hinge hints hippy hives hobby holds holes homes honey honks hoods hooks hopes horns
  horse hosts hotel hound hours house hover hulks human humid humor hunch hurls hurry
  husky icing icons ideal ideas idiom idols igloo image imply inbox index indie inner input
  intro ionic irons irony issue ivory jacks jaded jelly jewel joins joint jokes joker jolly
  joust judge juice juicy jumps jumbo keeps ketch khaki kicks kinds kings kiosk kites kitty
  knead knees kneel knelt knife knits knobs knock knots known knows label labor laces lacks
  ladle lager lairs lakes lambs lamps lance lands lanes lanky lapel lapse large larks laser
  latch later latex laugh layer leads leafy leaks leaky leans leaps learn lease leash least
  leave ledge leech leeks lefty legal lemon lemur lends level lever light liked liken likes
  lilac limbs limes limit linen lined liner lines links lions lists liter lived liver lives
  thick loads loamy loans lobby local locks lodge lofts lofty logic loner longs
  looks looms loops loose lopes lorry loser loses lotus louse loved lover loves lower loyal
  lucky lunar lunch lunge lungs lured lures lurks lyric
  baked baking balled balloon bananas basket battles beaches beating became become bedroom
  before behind belong beside bigger biggest blanket blossom bottles breeze bridge
  bright brighter brought bubbles bucket butter button calling candle candles cannot canopy
  carbon carpet carrot castle catching catsup ceiling center chairs chapter
  cheaper cheetah chicken children circle circus clearer clever clouds cloudy colder collect
  college colors comedy coming common cookie copper corner cotton country cousin covered
  crayon creature cricket dancer dancing degree dental desert dinner doctor dollar
  drawer dreams driver driving duckling during easier easily eating eclipse eighth either
  eleven emerge emblem empire engine enough escape evening events exited expect expert
  export fabric fairly fallen family famous farmer faster father fellow female
  figure filling finest finish finger flavor flight flower foggier folder follow forest
  forget forgot formal format former fossil Friday friend frozen fruits future garden
  gentle gifted ginger giving glasses golden goodly gossip grapes grassy greedy
  ground growth guitar handle harder having health heater helping hidden higher
  hiking holder hollow honest hooked horses hotels hotter hungry hunter hurtful
  indoor insect inside island jacket jersey joined junior kettle kitten knives ladder
  larger latest layers leader league leaves legend lesson letter lighter lights little
  lizard longer lonely louder lovely lowers making market marker
  master matter mature meadow member memory metal middle mining mirror mixing modern
  moment monkey mother mountain moving muscle museum music narrow native nature needle
  neither nickel nights ninety nobody noodle normal notice novel number object office
  opener orange orchid orphan others outlet oxygen packet palace panda paper parent
  parrot party pastry people pepper pencil person photos pieces pillow planet player
  please plenty pocket poetry police polite porter poster potato powder prance
  pretty prince printed proper public purple puzzle rabbit racing raised ranger rather
  reader realize really reason recall recent recipe redder refill region relief remote
  remove repeat report rescue restock return reward ribbon riding river rocket
  rotten rubber runner saddle safety salmon school screen secret seeing select shadow
  shaper shelter shining shorter shoulder silent silver simply singer single sister
  skiing sleepy slower small smaller smiling social softer socket soccer solid solve
  speaker spider spiral spirit spoon spring spruce square stable stairs staple starry
  starts statue steady sticky stitch stolen storage stored stormy street string strong
  studio study sudden summer Sunday supper taking target taught teacher teapot teeth
  tennis theory thirty though thread through ticket tiger timber toaster today together
  tomato tongue toward towers travel triangle trophy tunnel turkey turtle twelve twenty
  umbrella under uneven unique unlike untied update useful value valley velvet
  verify violet vision volume waited waiter waking wallets walnut wanted warmer water
  wealth weekly weight whale wheeled where whole wicker widely willow window winner
  winter wisdom wooden workers working writer yellow younger zipper
`.toLowerCase().trim().split(/\s+/);

function masks(indices, count, start = 0, mask = 0, result = []) {
  if (count === 0) result.push(mask);
  else {
    for (let i = start; i <= indices.length - count; i++) {
      masks(indices, count - 1, i + 1, mask | (1 << indices[i]), result);
    }
  }
  return result;
}

function uniquePattern(rng, word, pool, indices, count) {
  const differences = [];
  for (const other of pool) {
    if (other === word) continue;
    let diff = 0;
    for (const i of indices) {
      if (word[i] !== other[i]) diff |= 1 << i;
    }
    // All positions outside indices are visible in every possible pattern.
    if (indices[0] === 1 && word[0] !== other[0]) continue;
    differences.push(diff);
  }
  return rng.shuffle(masks(indices, count)).find(mask =>
    differences.every(diff => (mask & diff) !== diff));
}

function singleBlankPatterns(pool) {
  const patterns = new Map();
  for (const words of pool) {
    for (const word of words) {
      for (let i = 1; i < word.length; i++) {
        const pattern = word.slice(0, i) + "_" + word.slice(i + 1);
        patterns.set(pattern, patterns.has(pattern) ? null : word);
      }
    }
  }
  return patterns;
}

function puzzle({ w, ko, clue }, pattern) {
  return {
    prompt: "빈칸에 들어갈 글자를 생각하고 영어 단어 전체를 써요.",
    answer: w, pattern, clue,
    explain: `빈칸을 채운 단어: ${w} (뜻: ${ko})`,
    hints: [`${PZ.josa("‘" + ko + "’", "이라는/라는")} 뜻이에요.`, `맨 왼쪽 빈칸에 들어갈 글자는 ${PZ.josa(w[pattern.indexOf("_")], "이에요/예요")}.`]
  };
}

PZ.register({
  id: "missing_letters", zone: "word", en: "Missing Letters", ko: "빠진 글자",
  icon: "✏️", desc: "빈칸을 채워 영어 단어를 완성해요", levels: 5,

  generate(rng, level, ctx) {
    const config = levels[level - 1];
    const [min, max] = config.lengths;
    const entries = ctx.words || [];
    const pool = Array.from({ length: max + 1 }, () => new Set());
    for (const word of [...commonWords, ...fallback.map(e => e.w), ...entries.map(e => e.w)]) {
      if (word.length >= min && word.length <= max) pool[word.length].add(word);
    }

    const primary = [], nearby = [], wider = [];
    const nearBands = new Set(levels.flatMap((other, i) =>
      Math.abs(i + 1 - level) === 1 ? other.bands : []));
    for (const entry of entries) {
      if (entry.w.length < min || entry.w.length > max) continue;
      (config.bands.includes(entry.lv) ? primary : nearBands.has(entry.lv) ? nearby : wider).push(entry);
    }
    const reserve = fallback.filter(e => e.w.length >= min && e.w.length <= max);
    const groups = [primary, nearby, wider, reserve];
    if (level === 1) {
      const patterns = singleBlankPatterns(pool);
      for (const group of groups) {
        const entriesByWord = new Map(group.map(entry => [entry.w, entry]));
        const choices = [...patterns].filter(([, word]) => entriesByWord.has(word));
        if (choices.length) {
          const [pattern, word] = rng.pick(choices);
          return puzzle(entriesByWord.get(word), pattern);
        }
      }
    }
    for (const group of groups) {
      for (const { w, ko, clue } of rng.shuffle(group)) {
        const indices = Array.from(w, (_, i) => i).slice(level === 5 ? 0 : 1);
        const [lo, hi] = config.blanks || [Math.floor(w.length / 2), Math.floor(w.length / 2)];
        const preferred = rng.int(lo, hi);
        const counts = [preferred, ...[lo, hi].filter(n => n !== preferred)];
        for (const count of counts) {
          const hidden = uniquePattern(rng, w, pool[w.length], indices, count);
          if (hidden === undefined) continue;
          const pattern = Array.from(w, (letter, i) => hidden & (1 << i) ? "_" : letter).join("");
          return puzzle({ w, ko, clue }, pattern);
        }
      }
    }
    throw new Error("No unique missing-letter pattern in the dictionary");
  },

  render(el, p, ui) {
    const h = PZ.h;
    const pattern = h("p", {
      class: "pz-missing_letters-pattern", lang: "en", "aria-label": [...p.pattern].join(" ")
    }, [...p.pattern].map(letter => h("span", {
      class: letter === "_" ? "pz-missing_letters-blank" : "pz-missing_letters-letter",
      text: letter
    })));
    el.append(pattern, h("p", { class: "pz-missing_letters-clue", lang: "en", text: p.clue }));
    const input = ui.input({ type: "text", placeholder: "영어 단어 전체", maxlength: p.answer.length });
    input.setAttribute("lang", "en");
    input.setAttribute("aria-label", "영어 단어 전체");
    ui.onReveal(answer => {
      [...pattern.children].forEach((cell, i) => { cell.textContent = answer[i]; });
      pattern.setAttribute("aria-label", [...answer].join(" "));
      pattern.classList.add("pz-missing_letters-revealed");
      input.value = answer;
    });
  },

  check(p, response) { return typeof response === "string" && PZ.norm(response) === p.answer; },
  wrong(p) { return p.pattern; }
});
})();
