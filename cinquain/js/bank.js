const split=s=>s.split(' ').map(x=>x.split('/'))
const sets={
sky:['clear/맑은 cold/차가운 soft/부드러운 quiet/조용한 dark/어두운 bright/밝은 gray/회색의 fresh/상쾌한 wild/거친 gentle/온화한 still/고요한 beautiful/아름다운','coming/다가오는 going/가는 changing/변하는 shining/빛나는 dancing/춤추는 moving/움직이는 hiding/숨는 returning/돌아오는 waiting/기다리는 fading/희미해지는 passing/지나가는 sleeping/잠자는'],
people:['kind/친절한 funny/웃긴 sweet/다정한 warm/따뜻한 happy/행복한 noisy/시끄러운 quiet/조용한 brave/용감한 special/특별한 gentle/온순한 smart/똑똑한 playful/장난기_많은','smiling/미소_짓는 laughing/웃는 playing/노는 running/달리는 sleeping/자는 eating/먹는 helping/돕는 listening/듣는 walking/걷는 jumping/뛰어오르는 waiting/기다리는 growing/자라는'],
food:['hot/뜨거운 sweet/달콤한 spicy/매운 warm/따뜻한 soft/부드러운 filling/든든한 tasty/맛있는 delicious/맛있는 salty/짭짤한 fresh/신선한 colorful/알록달록한 special/특별한 simple/간단한','cooking/요리하는 eating/먹는 sharing/나누는 tasting/맛보는 smelling/냄새_맡는 mixing/섞는 waiting/기다리는 enjoying/즐기는 choosing/고르는 making/만드는 serving/차려_주는 filling/채우는'],
action:['fast/빠른 slow/느린 exciting/신나는 fun/재미있는 hard/어려운 easy/쉬운 wild/거친 loud/시끄러운 amazing/놀라운 special/특별한 long/긴 new/새로운','starting/시작하는 stopping/멈추는 trying/시도하는 learning/배우는 practicing/연습하는 watching/지켜보는 moving/움직이는 playing/경기하는 cheering/응원하는 winning/이기는 losing/지는 finishing/끝내는'],
study:['hard/어려운 easy/쉬운 long/긴 short/짧은 important/중요한 new/새로운 simple/간단한 difficult/어려운 strange/낯선 boring/지루한 interesting/흥미로운 scary/무서운','thinking/생각하는 reading/읽는 writing/쓰는 learning/배우는 checking/확인하는 studying/공부하는 trying/노력하는 starting/시작하는 finishing/끝내는 remembering/기억하는 forgetting/잊는 worrying/걱정하는'],
nature:['green/푸른 bright/밝은 colorful/색색의 fresh/싱그러운 peaceful/평화로운 quiet/조용한 warm/따뜻한 soft/부드러운 wild/야생의 lovely/사랑스러운 beautiful/아름다운 dark/어두운','growing/자라는 changing/변하는 shining/빛나는 dancing/춤추는 sleeping/잠자는 waking/깨어나는 moving/움직이는 resting/쉬는 hiding/숨는 breathing/숨_쉬는 living/살아가는 shaking/흔들리는'],
sound:['loud/큰 quiet/조용한 soft/부드러운 sweet/감미로운 sad/슬픈 happy/행복한 fast/빠른 slow/느린 gentle/잔잔한 beautiful/아름다운 lovely/사랑스러운 light/경쾌한','playing/연주하는 singing/노래하는 dancing/춤추는 listening/듣는 flowing/흐르는 moving/움직이는 changing/변하는 ringing/울리는 starting/시작하는 stopping/멈추는 rising/높아지는 fading/잦아드는 humming/흥얼거리는']}
export const topics=[
['Winter','겨울',0,'sky'],
['Friend','친구',15,'people'],
['Rain','비',1,'sky'],
['My Pet','반려동물',12,'people'],
['Exam','시험',7,'study'],
['Tteokbokki','떡볶이',13,'food'],
['Moon','달',3,'sky'],
['Family','가족',13,'people'],
['Soccer','축구',10,'action'],
['Music','음악',11,'sound'],
['Sea','바다',2,'sky'],
['School Lunch','급식',13,'food'],
['Forest','숲',4,'nature'],
['Flowers','꽃',5,'nature'],
['Leaves','잎사귀',6,'nature'],
['Stars','별',14,'sky'],
['Books','책',7,'study'],
['Cake','케이크',8,'food'],
['Night','밤',9,'sky'],
['Basketball','농구',10,'action']]
export const feelings=split('happy/행복한 safe/안전한 free/자유로운 lonely/외로운 proud/자랑스러운 excited/신이_난 calm/차분한 nervous/긴장한 sad/슬픈 warm/따뜻한 alive/살아_있는')
export const senses=split('see/보다 hear/듣다 feel/느끼다 smell/냄새_맡다 taste/맛보다 touch/만지다')
export function bank(t,i){
 const row=topics[t]||topics[0],j=i===4?2:i-1
 const first=choices[row[0]][j]
 if(j===2)return first
 const extras=shared[row[0]]?.[j]||sets[row[3]][j]
 const merged=[...first,...split(extras)]
 return merged.filter(([w],i)=>merged.findIndex(a=>a[0]===w)===i).slice(0,14)
}
const choices={
 'Winter':'snowy/눈_내리는 icy/얼음처럼_찬 frosty/서리가_내린 white/하얀 chilly/쌀쌀한 cold/추운 windy/바람_부는 slippery/미끄러운|falling/떨어지는 freezing/얼어붙는 sliding/미끄러지는 skating/스케이트를_타는 shivering/떠는 melting/녹는 snowing/눈이_오는 blowing/부는|blanket/담요 wonderland/동화_나라 ice/얼음 cloud/구름 crystal/수정 season/계절'.split('|').map(split),
 'Friend':'honest/솔직한 helpful/도움이_되는 funny/재미있는 kind/친절한 true/진실한 close/가까운 dear/소중한 caring/잘_챙겨_주는|talking/이야기하는 laughing/웃는 sharing/나누는 helping/돕는 listening/듣는 smiling/미소_짓는 joking/농담하는 trusting/믿는|partner/짝 sunshine/햇살 treasure/보물 sister/자매 gift/선물 mirror/거울'.split('|').map(split),
 'Rain':'wet/축축한 heavy/세차게_내리는 light/약하게_내리는 gentle/부드러운 cool/시원한 sudden/갑작스러운 steady/꾸준한 cold/차가운|falling/떨어지는 pouring/쏟아지는 tapping/톡톡_두드리는 washing/씻어_내는 dripping/뚝뚝_떨어지는 splashing/튀는 stopping/그치는 dancing/춤추는|song/노래 shower/소나기 tears/눈물 music/음악 curtain/커튼 drum/북'.split('|').map(split),
 'My Pet':'cute/귀여운 furry/털이_많은 playful/장난기_많은 soft/부드러운 tiny/아주_작은 sleepy/졸린 hungry/배고픈 friendly/다정한|rolling/구르는 jumping/뛰어오르는 chasing/쫓는 licking/핥는 running/달리는 sleeping/잠자는 digging/파는 hiding/숨는|family/가족 baby/아기 buddy/친구 pillow/베개 angel/천사 ball/공'.split('|').map(split),
 'Exam':'stressful/스트레스를_주는 tricky/까다로운 hard/어려운 easy/쉬운 final/마지막의 important/중요한 long/긴 scary/무서운|solving/푸는 studying/공부하는 checking/확인하는 guessing/추측하는 answering/답하는 worrying/걱정하는 writing/쓰는 thinking/생각하는|test/시험 puzzle/퍼즐 race/경주 mountain/산 challenge/도전 storm/폭풍'.split('|').map(split),
 'Tteokbokki':'red/빨간 spicy/매운 hot/뜨거운 chewy/쫄깃한 sweet/달콤한 sticky/끈적한 soft/부드러운 salty/짭짤한|boiling/끓는 bubbling/보글거리는 stirring/젓는 chewing/씹는 burning/타는 dipping/찍어_먹는 sharing/나누는 tasting/맛보는|snack/간식 fire/불 dragon/용 treat/별미 reward/보상 volcano/화산'.split('|').map(split),
 'Moon':'round/둥근 bright/밝은 pale/창백한 silver/은빛의 full/가득_찬 thin/가느다란 golden/금빛의 distant/멀리_있는|glowing/은은히_빛나는 shining/빛나는 hiding/숨는 rising/떠오르는 setting/지는 floating/떠다니는 watching/지켜보는 following/따라오는|lamp/등불 coin/동전 smile/미소 mirror/거울 pearl/진주 lantern/등'.split('|').map(split),
 'Family':'close/가까운 loving/사랑이_많은 warm/따뜻한 happy/행복한 busy/바쁜 noisy/시끌벅적한 big/큰 small/작은|hugging/안아_주는 cooking/요리하는 eating/먹는 sharing/나누는 caring/돌보는 talking/이야기하는 laughing/웃는 growing/자라는|home/집 team/팀 tree/나무 heart/마음 shelter/안식처 love/사랑'.split('|').map(split),
 'Soccer':'tiring/힘든 fast/빠른 exciting/신나는 outdoor/야외의 popular/인기_있는 fun/재미있는 hard/어려운 muddy/진흙투성이의|kicking/차는 passing/패스하는 scoring/득점하는 running/달리는 saving/골을_막는 chasing/쫓는 jumping/뛰어오르는 cheering/응원하는|sport/운동 game/경기 teamwork/협동 dream/꿈 race/경주 dance/춤'.split('|').map(split),
 'Music':'calm/차분한 loud/소리가_큰 soft/부드러운 slow/느린 fast/빠른 sweet/감미로운 sad/슬픈 lively/활기찬|beating/박자를_치는 singing/노래하는 dancing/춤추는 playing/연주하는 listening/듣는 ringing/울리는 flowing/흐르는 rising/높아지는|rhythm/리듬 song/노래 voice/목소리 wave/파도 magic/마법 language/언어'.split('|').map(split),
 'Sea':'blue/파란 deep/깊은 salty/짠 wide/넓은 rough/거친 calm/잔잔한 clear/맑은 endless/끝없는|rolling/넘실거리는 crashing/부서지는 rising/차오르는 shining/빛나는 swimming/수영하는 sailing/항해하는 flowing/흐르는 dancing/춤추는|mirror/거울 ocean/대양 world/세계 giant/거인 blanket/담요 playground/놀이터'.split('|').map(split),
 'School Lunch':'healthy/건강에_좋은 fresh/신선한 warm/따뜻한 tasty/맛있는 colorful/알록달록한 hot/뜨거운 sweet/달콤한 spicy/매운|chatting/수다_떠는 serving/차려_주는 sharing/나누는 eating/먹는 waiting/기다리는 choosing/고르는 tasting/맛보는 laughing/웃는|break/휴식 meal/식사 picnic/소풍 party/파티 gift/선물 energy/에너지'.split('|').map(split),
 'Forest':'deep/깊은 green/푸른 dark/어두운 quiet/조용한 cool/서늘한 thick/울창한 wild/야생의 peaceful/평화로운|whispering/속삭이는 growing/자라는 breathing/숨_쉬는 hiding/숨는 walking/걷는 exploring/탐험하는 resting/쉬는 singing/노래하는|shelter/쉼터 home/집 garden/정원 maze/미로 castle/성 roof/지붕'.split('|').map(split),
 'Flowers':'pink/분홍색의 colorful/색색의 pretty/예쁜 sweet/향긋한 fresh/싱싱한 soft/부드러운 tiny/작은 yellow/노란|blooming/피어나는 opening/열리는 growing/자라는 dancing/춤추는 smiling/미소_짓는 falling/떨어지는 fading/시드는 waving/손을_흔드는|rainbow/무지개 stars/별들 smiles/미소들 gifts/선물들 bells/종들 jewels/보석들'.split('|').map(split),
 'Leaves':'golden/금빛의 red/빨간 dry/마른 green/푸른 yellow/노란 thin/얇은 brown/갈색의 light/가벼운|falling/떨어지는 turning/변하는 flying/날아가는 dancing/춤추는 floating/떠다니는 spinning/빙글도는 shaking/흔들리는 covering/덮는|carpet/양탄자 hands/손들 butterflies/나비들 rain/비 blanket/담요 letters/편지들'.split('|').map(split),
 'Stars':'tiny/아주_작은 bright/밝은 distant/먼 silver/은빛의 golden/금빛의 clear/선명한 white/하얀 beautiful/아름다운|twinkling/반짝이는 shining/빛나는 falling/떨어지는 glowing/은은히_빛나는 guiding/길을_안내하는 hiding/숨는 appearing/나타나는 fading/희미해지는|diamonds/다이아몬드들 wishes/소원들 lights/불빛들 eyes/눈들 candles/촛불들 flowers/꽃들'.split('|').map(split),
 'Books':'thick/두꺼운 thin/얇은 interesting/흥미로운 funny/웃긴 old/오래된 new/새로운 exciting/신나는 colorful/알록달록한|imagining/상상하는 reading/읽는 opening/여는 turning/넘기는 learning/배우는 dreaming/꿈꾸는 telling/이야기하는 traveling/여행하는|window/창문 doors/문들 friends/친구들 worlds/세계들 journeys/여행들 teachers/선생님들'.split('|').map(split),
 'Cake':'creamy/크림처럼_부드러운 sweet/달콤한 soft/부드러운 round/둥근 rich/맛이_진한 smooth/매끄러운 pretty/예쁜 fluffy/폭신한|baking/굽는 mixing/섞는 cutting/자르는 sharing/나누는 decorating/꾸미는 melting/녹는 tasting/맛보는 celebrating/축하하는|surprise/깜짝_선물 cloud/구름 dessert/후식 tower/탑 present/선물 happiness/행복'.split('|').map(split),
 'Night':'silent/고요한 dark/어두운 starry/별이_가득한 sleepy/졸린 peaceful/평화로운 late/늦은 black/검은 cool/서늘한|covering/덮는 sleeping/잠자는 dreaming/꿈꾸는 falling/내려앉는 resting/쉬는 hiding/숨는 coming/다가오는 ending/끝나는|curtain/커튼 blanket/담요 dream/꿈 shadow/그림자 secret/비밀 ocean/대양'.split('|').map(split),
 'Basketball':'quick/재빠른 fast/빠른 exciting/신나는 indoor/실내의 tiring/힘든 fun/재미있는 noisy/시끄러운 popular/인기_있는|throwing/던지는 bouncing/튀기는 jumping/뛰어오르는 shooting/슛하는 passing/패스하는 catching/잡는 scoring/득점하는 running/달리는|sport/운동 game/경기 teamwork/협동 flight/비행 dance/춤 dream/꿈'.split('|').map(split),
}

const shared={
 Cake:['warm/따뜻한 tasty/맛있는 delicious/맛있는 fresh/신선한 colorful/알록달록한 special/특별한'],
 Rain:['soft/부드러운 quiet/조용한 dark/어두운 fresh/상쾌한 wild/거친 gray/회색의'],
 Stars:['quiet/조용한 bright/밝은 pale/희미한 little/작은 lovely/사랑스러운 cold/차가운 faraway/멀리_있는'],
 'My Pet':[null,'playing/노는 eating/먹는 waiting/기다리는 walking/걷는 growing/자라는 listening/듣는'],
 Sea:[null,'changing/변하는 moving/움직이는 dancing/춤추는 sleeping/잠자는 calling/부르는 singing/노래하는 returning/돌아오는'],
}
