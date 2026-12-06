/* Original MY Basic Boost learning material. */
(function (root) {
  "use strict";
  const forms = ["진단G", "진단H", "A01", "A02", "A03"];
  const map = [
    [[1],[1],[2,16],[2,16],[2,16]],
    [[3],[3],[3],[3],[3]],
    [[4,6],[4,6],[1,6],[1,6],[1,6]],
    [[14],[14],[4],[4],[4]],
    [[5],[5],[5],[5],[5]],
    [[],[],[],[],[]],
    [[],[],[7],[7],[7]],
    [[],[],[8],[],[15]],
    [[11],[11],[15],[8],[8]],
    [[10,16],[10,16],[9,10],[9,10],[9,10]],
    [[15,17],[15,17],[17],[17],[17]],
    [[13],[13],[14],[14],[14,17]],
    [[7,8],[7,8],[11],[11],[11]],
    [[9],[9],[12],[12],[12]],
    [[12],[12],[13],[13],[13]],
    [[],[],[],[],[]],
    [[2],[2],[18],[18],[18]],
    [[18],[18],[19,24],[19,24],[19,24]],
    [[23,24,25],[23,24,25],[27,28,29,30],[15,27,28,29,30],[27,28,29,30]],
    [[26,27,28,29,30],[26,27,28,29,30],[22,23,24],[22,23,24],[22,23,24]],
    [[19,20,21,22],[19,20,21,22],[20,25,26],[20,25,26],[20,25,26]],
    [[],[],[21],[21],[21]]
  ].map(row => Object.fromEntries(forms.map((form, i) => [form, row[i]])));
  const units = [];
  const lines = s => s.trim().split("\n").map(line => line.split("|").map(part => part.replaceAll("↵", "\n")));
  const mc = (k, q, ko, o, ex) => ({t:"mc", k, q, ko, o, ex});
  const order = (a, ko) => ({t:"order", k:"낱말을 눌러 문장을 완성해요.", a, ko});
  const words = "Mina|Jisu|Tom|Emma|Ben|Sora|Amy|Leo|Yuna|Sam|Nora|Max".split("|");

  // Each group of four prompts uses the same four answer choices in rotation.
  function buildItems(group) {
    const [instruction, data] = group;
    const rows = lines(data);
    return rows.map(([q, ko, answer, explanation], i) => {
      const peers = rows.slice(i - i % 4, i - i % 4 + 4);
      const options = [answer, ...peers.filter(row => row[0] !== q).map(row => row[2])];
      return mc(instruction, q, ko, options, explanation);
    });
  }

  function add(title, cards, groups, practiceOrder, listen, orderQuiz = []) {
    const points = lines(cards).map(([ex, en, ko, word, meaning]) => ({ex, en, ko, word, meaning}));
    const items = groups.flatMap(group => buildItems(group));
    const [say, ko, answer, ...wrong] = listen.split("|");
    const practice = [{...items[4]}, null, order(...practiceOrder), {
      ...mc("듣고 알맞은 답을 골라요.", "", ko, [answer, ...wrong], ko), t:"listen", say
    }, {...items[8]}];
    const quiz = items.slice(0, 12);
    orderQuiz.forEach(([i, en, meaning]) => { quiz[i] = order(en, meaning); });
    units.push({id:String(units.length + 1), title, points, practice, quiz});
  }

  add("대상(외모·성격·행동) 묘사하기", `
외모를 물을 때 What does … look like?를 써요.|What does Mia look like?|미아는 어떻게 생겼나요?|long hair|긴 머리
성격은 be동사 뒤에 kind처럼 성격을 나타내는 말을 붙여요.|Leo is kind.|레오는 친절해요.|kind|친절한
지금 하는 행동은 is 뒤에 -ing 형태를 붙여 말해요.|Amy is painting.|에이미는 그림을 그리고 있어요.|paint|그림을 그리다`, [
["머리 모양을 골라요.", `
Nora has short hair.|노라는 머리가 짧아요.|짧은 머리|short는 짧다는 뜻이에요.
Sam has curly hair.|샘은 곱슬머리예요.|곱슬머리|curly는 곱슬곱슬하다는 뜻이에요.
Amy has long hair.|에이미는 머리가 길어요.|긴 머리|long은 길다는 뜻이에요.
Leo has straight hair.|레오는 생머리예요.|곧은 머리|straight는 곧다는 뜻이에요.`],
["성격에 맞는 말을 골라요.", `
Mina helps her friends. She is kind.|미나는 친구들을 도와줘요. 친절해요.|친절해요|kind는 친절하다는 뜻이에요.
Tom makes us laugh. He is funny.|톰은 우리를 웃게 해요. 재미있어요.|재미있어요|funny는 재미있다는 뜻이에요.
Jisu does not talk much. She is quiet.|지수는 말을 많이 하지 않아요. 조용해요.|조용해요|quiet는 조용하다는 뜻이에요.
Ben is not afraid. He is brave.|벤은 겁내지 않아요. 용감해요.|용감해요|brave는 용감하다는 뜻이에요.`],
["지금 하는 행동을 골라요.", `
Emma is singing.|엠마는 노래하고 있어요.|노래하기|singing은 노래하는 행동이에요.
Yuna is swimming.|유나는 수영하고 있어요.|수영하기|swimming은 수영하는 행동이에요.
Max is drawing.|맥스는 그림을 그리고 있어요.|그림 그리기|drawing은 그림을 그리는 행동이에요.
Sam is dancing.|샘은 춤추고 있어요.|춤추기|dancing은 춤추는 행동이에요.`]
], ["She has brown eyes.","그녀는 갈색 눈이에요."], "Ben is tall.|벤은 키가 커요.|키가 커요|키가 작아요|머리가 길어요|눈이 작아요", [[11,"Tom is reading now.","톰은 지금 책을 읽고 있어요."]]);

  add("날짜·요일·특정일 묻고 답하기", `
What day로 요일을 물어요.|What day is it today?|오늘은 무슨 요일인가요?|Tuesday|화요일
What's the date?로 날짜를 물어요.|It's May tenth.|5월 10일이에요.|tenth|열 번째
특정한 날이 언제인지 묻는 말은 When이에요.|When is the class party?|반 파티는 언제인가요?|when|언제`, [
["오늘의 요일을 골라요.", `
Today is Monday. We have art.|오늘은 월요일이에요. 미술 수업이 있어요.|월요일|Monday가 월요일이에요.
Today is Friday. We play soccer.|오늘은 금요일이에요. 축구를 해요.|금요일|Friday가 금요일이에요.
Today is Sunday. I am at home.|오늘은 일요일이에요. 저는 집에 있어요.|일요일|Sunday가 일요일이에요.
Today is Tuesday. We read books.|오늘은 화요일이에요. 우리는 책을 읽어요.|화요일|Tuesday가 화요일이에요.`],
["행사가 있는 날짜를 골라요.", `
When is the picnic? It's on June second.|소풍은 언제인가요? 6월 2일이에요.|6월 2일|June은 6월, second는 2일이에요.
When is the show? It's on July fourth.|공연은 언제인가요? 7월 4일이에요.|7월 4일|July는 7월, fourth는 4일이에요.
When is the game? It's on May first.|경기는 언제인가요? 5월 1일이에요.|5월 1일|May는 5월, first는 1일이에요.
When is the party? It's on March fifth.|파티는 언제인가요? 3월 5일이에요.|3월 5일|March는 3월, fifth는 5일이에요.`],
["빈칸에 들어갈 요일을 골라요.", `
Today is Monday. Tomorrow is ___.|오늘은 월요일이에요. 내일은 ___이에요.|Tuesday|월요일 다음은 화요일이에요.
Today is Tuesday. Tomorrow is ___.|오늘은 화요일이에요. 내일은 ___이에요.|Wednesday|화요일 다음은 수요일이에요.
Today is Wednesday. Tomorrow is ___.|오늘은 수요일이에요. 내일은 ___이에요.|Thursday|수요일 다음은 목요일이에요.
Today is Thursday. Tomorrow is ___.|오늘은 목요일이에요. 내일은 ___이에요.|Friday|목요일 다음은 금요일이에요.`]
], ["When is your birthday?","네 생일은 언제니?"], "The game is on Saturday.|경기는 토요일이에요.|토요일|수요일|목요일|일요일");

  function context(k, data) { return [k, data]; }

  add("미래 계획·할 일 묻고 답하기", `
계획을 말할 때 am/is/are going to 뒤에 동사 원형을 붙여요.|I'm going to make lunch.|나는 점심을 만들 거예요.|make|만들다
will 뒤에도 동사 원형을 써요.|I'll feed the cat.|내가 고양이에게 밥을 줄게요.|feed|밥을 주다`, [
context("할 일을 골라요.", `
What will you do? I'll wash my bike.|뭘 할 거니? 자전거를 씻을 거야.|자전거 씻기|wash my bike가 자전거를 씻는다는 뜻이에요.
What will you do? I'll read a book.|뭘 할 거니? 책을 읽을 거야.|책 읽기|read a book이 책을 읽는다는 뜻이에요.
What will you do? I'll draw a map.|뭘 할 거니? 지도를 그릴 거야.|지도 그리기|draw a map이 지도를 그린다는 뜻이에요.
What will you do? I'll cook some rice.|뭘 할 거니? 밥을 지을 거야.|밥 짓기|cook some rice가 밥을 짓는다는 뜻이에요.`),
context("계획을 골라요.", `
I'm going to see my aunt.|나는 이모를 만날 거예요.|이모 만나기|see my aunt가 이모를 만난다는 뜻이에요.
I'm going to fly a kite.|나는 연을 날릴 거예요.|연 날리기|fly a kite가 연을 날린다는 뜻이에요.
I'm going to make a card.|나는 카드를 만들 거예요.|카드 만들기|make a card가 카드를 만든다는 뜻이에요.
I'm going to clean my desk.|나는 책상을 닦을 거예요.|책상 닦기|clean my desk가 책상을 닦는다는 뜻이에요.`),
context("언제 할 일인지 골라요.", `
I'll call you tonight.|오늘 밤에 전화할게요.|오늘 밤|tonight는 오늘 밤이에요.
I'll call you tomorrow.|내일 전화할게요.|내일|tomorrow는 내일이에요.
I'll call you next week.|다음 주에 전화할게요.|다음 주|next week는 다음 주예요.
I'll call you on Sunday.|일요일에 전화할게요.|일요일|on Sunday는 일요일에라는 뜻이에요.`)
], ["I will open the door.","내가 문을 열게요."], "I'll bring two cups.|컵 두 개를 가져올게요.|컵 두 개|컵 세 개|접시 두 개|접시 세 개");

  // A vocabulary pattern pairs a short English sentence with a Korean translation.
  function korean(text) {
    const particles = {"을":"를","이":"가","은":"는"};
    return text.replace(/([가-힣])\(([을이은])\)([를가는예])/g, (whole, last, particle, next) => {
      const final = (last.charCodeAt(0) - 44032) % 28 !== 0;
      return last + (final ? particle : next === "예" ? "" : particles[particle]) + (next === "예" ? (final ? "에" : "예") : "");
    });
  }

  function pattern(k, en, ko, data) {
    return context(k, lines(data).map(([word, meaning, answer = meaning], i) => [
      en.replace("@", words[i]).replace("%", word),
      korean(ko.replace("@는", i === 2 ? "톰은" : ["미나는","지수는","","엠마는"][i]).replace("@", ["미나","지수","톰","엠마"][i]).replace("%", meaning)),
      answer, word + " → " + answer
    ].join("|")).join("\n"));
  }

  add("감정·상태 파악하기", `
I'm 뒤에 기분을 나타내는 말을 붙여요.|I'm happy today.|나는 오늘 기뻐요.|happy|기쁜
Are you …?로 상대의 상태를 확인해요.|Are you cold?|너 춥니?|cold|추운`, [
pattern("어떤 기분인지 골라요.","@ feels % today.","@는 오늘 %.",`
happy|기뻐요
sad|슬퍼요
angry|화나요
scared|무서워요`),
pattern("어떤 상태인지 골라요.","@ is % now.","@는 지금 %.",`
tired|피곤해요
hungry|배고파요
thirsty|목말라요
cold|추워요`),
context("대화에서 알 수 있는 상태를 골라요.",`
Do you want water? Yes, I'm thirsty.|물 마실래요? 네, 목말라요.|목말라요|thirsty는 목마르다는 뜻이에요.
Do you want bread? Yes, I'm hungry.|빵 먹을래요? 네, 배고파요.|배고파요|hungry는 배고프다는 뜻이에요.
Do you want my coat? Yes, I'm cold.|내 외투 입을래요? 네, 추워요.|추워요|cold는 춥다는 뜻이에요.
Do you want to sit? Yes, I'm tired.|앉을래요? 네, 피곤해요.|피곤해요|tired는 피곤하다는 뜻이에요.`)
], ["I am very tired.","나는 아주 피곤해요."], "I feel sick.|몸이 안 좋아요.|아파요|기뻐요|화나요|추워요");

  add("과거 경험 묻고 답하기", `
Did로 시작하면 그때 한 일을 물을 수 있어요.|Did you see the moon?|달을 봤니?|did|했니?
지난 일을 말할 때 동사의 과거형을 써요.|I found a shell.|나는 조개껍데기를 찾았어요.|found|찾았다`, [
pattern("어제 한 일을 골라요.","@ % yesterday.","@는 어제 %.",`
made a hat|모자를 만들었어요|모자 만들기
read a book|책을 읽었어요|책 읽기
drew a star|별을 그렸어요|별 그리기
washed a cup|컵을 씻었어요|컵 씻기`),
pattern("어디에 갔는지 골라요.","@ went to the %.","@는 %에 갔어요.",`
zoo|동물원
park|공원
shop|가게
beach|해변`),
pattern("언제 한 일인지 골라요.","@ played tennis %.","@는 % 테니스를 쳤어요.",`
yesterday|어제
last week|지난주
on Monday|월요일에|월요일
last May|지난 5월에|지난 5월`)
], ["Did you make this cake?","이 케이크를 네가 만들었니?"], "I saw a duck yesterday.|어제 오리 한 마리를 봤어요.|오리|고양이|강아지|토끼");

  add("명령·금지하는 표현", `
시키거나 안내할 때 동사 원형으로 시작해요.|Put your bag here.|가방을 여기에 놓으세요.|put|놓다
하지 말라고 할 때 Don't 뒤에 동사 원형을 써요.|Don't touch the paint.|페인트를 만지지 마세요.|touch|만지다`, [
pattern("하라고 한 행동을 골라요.","%, please.","%.",`
Sit here|여기 앉으세요|앉기
Stand up|일어서세요|일어서기
Look up|위를 보세요|위를 보기
Come in|들어오세요|들어오기`),
pattern("하지 말라고 한 행동을 골라요.","Don't %.","% 마세요.",`
run|뛰지|뛰기
shout|소리 지르지|소리 지르기
jump|점프하지|점프하기
push|밀지|밀기`),
pattern("금지하는 행동을 골라요.","Please don't %.","% 마세요.",`
eat here|여기서 먹지|음식 먹기
take photos|사진을 찍지|사진 찍기
open the door|문을 열지|문 열기
feed the birds|새에게 먹이를 주지|새에게 먹이 주기`)
], ["Please close the window.","창문을 닫아 주세요."], "Don't swim here.|여기서 수영하지 마세요.|수영|달리기|사진 찍기|음식 먹기");

  add("장래 희망·직업 묻고 답하기", `
되고 싶은 직업 앞에 want to be를 써요.|I want to be a cook.|나는 요리사가 되고 싶어요.|cook|요리사
What do you do?는 직업을 묻는 말이에요.|I'm a bus driver.|나는 버스 기사예요.|driver|운전기사`, [
pattern("되고 싶은 직업을 골라요.","@ wants to be a %.","@는 %(이)가 되고 싶어요.",`
pilot|조종사
singer|가수
writer|작가
dancer|무용수`),
pattern("직업을 골라요.","@ is a %.","@는 %(이)예요.",`
nurse|간호사
teacher|교사
farmer|농부
doctor|의사`),
pattern("어떤 일을 하고 싶은지 골라요.","@ wants to %.","@는 % 싶어요.",`
fix cars|차를 고치고|자동차 고치기
bake bread|빵을 굽고|빵 굽기
teach kids|아이들을 가르치고|아이들 가르치기
draw pictures|그림을 그리고|그림 그리기`)
], ["I want to be a vet.","나는 수의사가 되고 싶어요."], "My dad is a cook.|아빠는 요리사예요.|요리사|간호사|운전기사|경찰관");

  add("음식 주문하기", `
I'd like …로 원하는 음식을 말해요.|I'd like some noodles.|국수를 주세요.|noodles|국수
주문을 마칠 때 That's all이라고 할 수 있어요.|That's all, thank you.|그게 전부예요. 감사합니다.|all|전부`, [
pattern("주문한 음식을 골라요.","I'd like %, please.","% 주세요.",`
soup|수프
rice|밥
salad|샐러드
pizza|피자`),
pattern("주문한 음료를 골라요.","Can I have some %?","% 좀 주실래요?",`
water|물
milk|우유
tea|차
juice|주스`),
pattern("주문한 것을 골라요.","I'll have %, please.","% 주세요.",`
two eggs|달걀 두 개
one sandwich|샌드위치 한 개
three cookies|쿠키 세 개
four apples|사과 네 개`)
], ["I would like some water.","물을 좀 주세요."], "Can I have a banana?|바나나 하나 주실래요?|바나나|오렌지|블루베리|복숭아");

  add("물건 사고팔기", `
How much is …?는 물건 하나의 값을 묻는 말이에요.|How much is this cap?|이 모자는 얼마예요?|cap|챙이 달린 모자
I'll take it.은 물건을 사겠다는 말이에요.|I'll take this bag.|이 가방을 살게요.|take|사다, 가져가다`, [
pattern("가격을 골라요.","This pen is % dollars.","이 펜은 %달러예요.",`
two|2|2달러
four|4|4달러
five|5|5달러
nine|9|9달러`),
pattern("사려는 물건을 골라요.","I'll take this %.","이 %(을)를 살게요.",`
hat|모자|모자
bag|가방
notebook|공책
ruler|자`),
pattern("찾는 물건의 색을 골라요.","Do you have a % cap?","% 모자가 있나요?",`
blue|파란|파란색
red|빨간|빨간색
green|초록|초록색
white|하얀|하얀색`)
], ["How much is this pencil?","이 연필은 얼마예요?"], "The cup is six dollars.|그 컵은 6달러예요.|6달러|7달러|8달러|9달러");

  add("관계·장소 파악하기", `
사람을 부르는 말은 관계를 알려 줘요.|Good night, Mom.|잘 자요, 엄마.|mom|엄마
장소를 알려 주는 말을 찾아요.|Please put the books here.|책을 여기에 놓아 주세요.|book|책`, [
pattern("어떤 곳에 있는지 골라요.","We are at the %.","우리는 %에 있어요.",`
bank|은행
park|공원
library|도서관
shop|가게`),
pattern("누구의 목소리인지 골라요.","Hi, @. It's me, your %.","안녕, @. 나야, 네 %.",`
mom|엄마
dad|아빠
sister|여자 형제
brother|남자 형제`),
context("대화에 나온 장소를 골라요.",`
Are you at the pool? Yes, I am.|수영장에 있니? 응, 그래.|수영장|pool이 수영장을 뜻해요.
Are you at the bus stop? Yes, I am.|버스 정류장에 있니? 응, 그래.|버스 정류장|bus stop이 버스 정류장을 뜻해요.
Are you at the zoo? Yes, I am.|동물원에 있니? 응, 그래.|동물원|zoo가 동물원을 뜻해요.
Are you at the bakery? Yes, I am.|빵집에 있니? 응, 그래.|빵집|bakery가 빵집을 뜻해요.`)
], ["She is my English teacher.","그분은 우리 영어 선생님이에요."], "Meet me at the station.|역에서 만나자.|역|시장|식당|수영장");

  add("이어질 응답 고르기", `
Can you …?에 할 수 있다고 답할 때 I can을 써요.|Yes, I can.|네, 할 수 있어요.|can|할 수 있다
고마움을 들으면 You're welcome.이라고 답할 수 있어요.|You're welcome.|천만에요.|welcome|환영받는`, [
context("이어질 응답을 골라요.",`
A: Thank you!↵B: ___|A: 고마워! B: ___|You're welcome.|고맙다는 말에 You're welcome.으로 답해요.
A: Good night!↵B: ___|A: 잘 자! B: ___|Sleep well.|잠자기 전 인사에는 Sleep well.이 어울려요.
A: How old are you?↵B: ___|A: 몇 살이니? B: ___|I'm twelve.|How old는 나이를 묻는 표현이에요.
A: What's your name?↵B: ___|A: 이름이 뭐니? B: ___|I'm Tom.|이름을 묻는 말에 이름을 알려 줘요.`),
context("이어질 응답을 골라요.",`
Can you skate?↵(+) ___|스케이트 탈 수 있니? (긍정) ___|Yes, I can.|Can you로 물었으니 I can으로 답해요.
Do you like rain?↵(−) ___|비가 오는 게 좋니? (부정) ___|No, I don't.|Do you로 물었으니 I don't로 답해요.
Is Amy here?↵(+) ___|에이미가 여기 있나요? (긍정) ___|Yes, she is.|Amy를 she로 받아요.
Are they friends?↵(−) ___|그들은 친구인가요? (부정) ___|No, they aren't.|Are they로 물었으니 they aren't로 답해요.`),
context("질문에 맞는 답을 골라요.",`
Where is the dog?↵___|개는 어디 있니? ___|It's outside.|Where에는 장소를 말해요.
When is lunch?↵___|점심은 언제예요? ___|At noon.|When에는 때를 말해요.
Who is that boy?↵___|저 남자아이는 누구니? ___|He's my cousin.|Who에는 누구인지 말해요.
What color is it?↵___|그것은 무슨 색이에요? ___|It's pink.|What color에는 색을 말해요.`)
], ["Yes, I can swim.","네, 저는 수영할 수 있어요."], "What color is your bag?|가방은 무슨 색이니?|It's red.|It's seven.|It's my bag.|It's on my desk.");

  add("조언·제안하기", `
You should 뒤에 권하는 행동을 붙여요.|You should get some rest.|좀 쉬는 게 좋겠어요.|rest|쉬다
함께 하자고 할 때 Let's를 써요.|Let's play a game.|같이 게임을 하자.|let's|함께 ~하자`, [
pattern("해 보라고 권하는 일을 골라요.","You should %.","% 좋겠어요.",`
drink water|물을 마시면|물 마시기
go to bed|잠자리에 들면|자러 가기
ask Mom|엄마에게 물으면|엄마에게 묻기
wear boots|장화를 신으면|장화 신기`),
pattern("함께 하자고 제안한 일을 골라요.","Let's %.","같이 %.",`
make a cake|케이크를 만들자|케이크 만들기
sing a song|노래를 부르자|노래 부르기
take a walk|산책하자|산책하기
play cards|카드놀이를 하자|카드놀이`),
pattern("제안한 장소를 골라요.","How about the %?","%에 가면 어때요?",`
zoo|동물원
museum|박물관
pool|수영장
park|공원`)
], ["Let's take a short break.","잠깐 쉬자."], "You should wash your hands.|손을 씻는 게 좋아요.|손 씻기|양치하기|음식 먹기|운동하기");

  add("교통수단 파악하기 / 길 묻고 답하기", `
How do you get to …?로 가는 방법을 물어요.|I go by bus.|나는 버스로 가요.|by bus|버스로
길을 알려 줄 때 turn으로 방향을 말해요.|Turn right at the bank.|은행에서 오른쪽으로 도세요.|turn right|오른쪽으로 돌다`, [
pattern("어떻게 가는지 골라요.","I get there %.","저는 그곳에 % 가요.",`
by bus|버스로|버스
by train|기차로|기차
by bike|자전거로|자전거
on foot|걸어서|걷기`),
pattern("어디에서 도는지 골라요.","Turn left at the %.","%에서 왼쪽으로 도세요.",`
bank|은행
park|공원
shop|가게
school|학교`),
context("첫 번째로 할 행동을 골라요.",`
Turn left. Then stop at the park.|왼쪽으로 도세요. 그다음 공원에서 멈추세요.|왼쪽 돌기|Turn left가 먼저 나와요.
Turn right. Then walk to the shop.|오른쪽으로 도세요. 그다음 가게로 걸어가세요.|오른쪽 돌기|Turn right가 먼저 나와요.
Go straight. Then turn left.|곧장 가세요. 그다음 왼쪽으로 도세요.|곧장 가기|Go straight가 먼저 나와요.
Cross the street. Then turn right.|길을 건너세요. 그다음 오른쪽으로 도세요.|길 건너기|Cross the street가 먼저 나와요.`)
], ["Go straight to the bank.","은행까지 곧장 가세요."], "We go there by taxi.|우리는 거기에 택시로 가요.|택시|버스|기차|자전거");

  add("전화를 건 목적 파악하기", `
May I speak to …?로 통화하고 싶은 사람을 말해요.|May I speak to Ben?|벤과 통화할 수 있을까요?|speak to|~와 이야기하다
I'm calling to 뒤에 전화한 목적을 말해요.|I'm calling to say thanks.|고맙다고 말하려고 전화했어요.|call|전화하다`, [
pattern("통화하고 싶은 사람을 골라요.","Hello. May I speak to @?","여보세요. @와 통화할 수 있을까요?",`
Mina|미나
Jisu|지수
Tom|톰
Emma|엠마`),
pattern("전화한 목적을 골라요.","I'm calling to %.","% 전화했어요.",`
ask about lunch|점심을 물어보려고|점심 문의
say sorry|미안하다고 하려고|사과하기
get help|도움을 받으려고|도움 구하기
order pizza|피자를 주문하려고|피자 주문`),
pattern("전화한 사람이 알고 싶은 것을 골라요.","Hi. What time is %?","안녕하세요. %(은)는 몇 시예요?",`
the game|경기|경기 시간
the show|공연|공연 시간
dinner|저녁|저녁 시간
the meeting|모임|모임 시간`)
], ["May I speak to Emma?","엠마와 통화할 수 있을까요?"], "I'm calling to invite you.|너를 초대하려고 전화했어.|초대하기|사과하기|감사하기|시간 묻기");

  add("이유 묻고 답하기", `
Why로 이유를 물어요.|Why are you here?|왜 여기 있나요?|why|왜
Because 뒤에 까닭을 말해요.|Because I need my bag.|가방이 필요해서요.|because|~ 때문에`, [
pattern("이유를 골라요.","Why are you here? Because I need %.","왜 여기 있니? %(이)가 필요해서요.",`
help|도움
water|물
a pencil|연필
my book|내 책|책`),
pattern("집에 있는 이유를 골라요.","Why are you at home? Because I'm %.","왜 집에 있니? %.",`
sick|몸이 아파서요|몸이 아파서
tired|피곤해서요|피곤해서
cold|추워서요|추워서
busy|바빠서요|바빠서`),
pattern("좋아하는 이유를 골라요.","I like this hat because it's %.","이 모자는 % 좋아해요.",`
cheap|값이 싸서|값이 싸서
soft|부드러워서
warm|따뜻해서
pink|분홍색이라서`)
], ["Why are you so happy?","왜 그렇게 기쁘니?"], "Because it's fun.|재미있어서요.|재미있어서|맛이 좋아서|몸이 따뜻해져서|값이 아주 싸서");

  add("좋아하는 것 묻고 답하기", `
Do you like …?로 좋아하는지 물어요.|Do you like cats?|너는 고양이를 좋아하니?|like|좋아하다
가장 좋아하는 것에는 favorite를 써요.|My favorite fruit is an apple.|내가 가장 좋아하는 과일은 사과예요.|favorite|가장 좋아하는`, [
pattern("좋아하는 운동을 골라요.","@ likes %.","@는 %(을)를 좋아해요.",`
soccer|축구
tennis|테니스
baseball|야구
basketball|농구`),
pattern("가장 좋아하는 색을 골라요.","My favorite color is %.","내가 가장 좋아하는 색은 %(이)예요.",`
pink|분홍색
blue|파란색
red|빨간색
green|초록색`),
pattern("좋아하지 않는 것을 골라요.","I don't like %.","나는 %(을)를 좋아하지 않아요.",`
carrots|당근
bananas|바나나
grapes|포도
onions|양파`)
], ["Do you like this song?","이 노래를 좋아하니?"], "I like apples best.|나는 사과를 가장 좋아해요.|사과|바나나|오렌지|복숭아");

  add("전치사 활용하기(위치·시간)", `
in은 안에, on은 표면 위에, under는 아래에 있다는 말이에요.|The key is under the chair.|열쇠는 의자 아래에 있어요.|under|~ 아래에
시각 앞에는 at, 요일 앞에는 on을 써요.|We meet at nine.|우리는 아홉 시에 만나요.|at|~ 시에`, [
pattern("위치를 골라요.","The ball is % the box.","공은 상자 % 있어요.",`
in|안에
on|위에
under|아래에
behind|뒤에`),
pattern("몇 시인지 골라요.","We eat at %.","우리는 % 시에 먹어요.",`
two|두|2시
six|여섯|6시
eight|여덟|8시
nine|아홉|9시`),
context("문장과 뜻이 맞는 말을 골라요.",`
We play on Friday.|우리는 금요일에 놀아요.|금요일에|on Friday는 금요일에라는 뜻이에요.
We play in June.|우리는 6월에 놀아요.|6월에|달 앞에는 in을 써요.
We play after lunch.|우리는 점심 식사 후에 놀아요.|점심 후에|after는 뒤에라는 뜻이에요.
We play before dinner.|우리는 저녁 식사 전에 놀아요.|저녁 전에|before는 전에라는 뜻이에요.`)
], ["The pen is on the book.","펜은 책 위에 있어요."], "My bag is under the bed.|내 가방은 침대 아래에 있어요.|침대 아래|책상 위쪽|침대 옆쪽|침대 뒤쪽");


  add("비교하기", `
두 대상을 견줄 때 비교급 뒤에 than을 붙여요.|Ben is taller than Leo.|벤은 레오보다 키가 커요.|taller|키가 더 큰
여럿 중 가장 크다고 할 때 the biggest라고 해요.|This box is the biggest.|이 상자가 가장 커요.|biggest|가장 큰`, [
context("더 큰 대상을 골라요.",`
The dog is bigger than the cat.|개는 고양이보다 커요.|개|bigger than 앞의 개가 더 커요.
The apple is bigger than the grape.|사과는 포도 알보다 커요.|사과|bigger than 앞의 사과가 더 커요.
The bus is bigger than the car.|버스는 자동차보다 커요.|버스|bigger than 앞의 버스가 더 커요.
The tree is bigger than the bush.|나무는 작은 관목보다 커요.|나무|bigger than 앞의 나무가 더 커요.`),
context("키가 더 작은 사람을 골라요.",`
Tom is shorter than Mina.|톰은 미나보다 키가 작아요.|톰|shorter than 앞의 톰이 더 작아요.
Jisu is shorter than Tom.|지수는 톰보다 키가 작아요.|지수|shorter than 앞의 지수가 더 작아요.
Mina is shorter than Emma.|미나는 엠마보다 키가 작아요.|미나|shorter than 앞의 미나가 더 작아요.
Emma is shorter than Jisu.|엠마는 지수보다 키가 작아요.|엠마|shorter than 앞의 엠마가 더 작아요.`),
context("빈칸에 알맞은 말을 골라요.",`
This cat is ___ than that cat. (나이가 더 어린)|이 고양이는 저 고양이보다 나이가 더 어려요.|younger|young의 비교급은 younger예요.
This bed is ___ than that bed. (더 긴)|이 침대는 저 침대보다 더 길어요.|longer|long의 비교급은 longer예요.
This bike is ___ than that bike. (더 빠른)|이 자전거는 저 자전거보다 더 빨라요.|faster|fast의 비교급은 faster예요.
This box is ___ than that box. (더 작은)|이 상자는 저 상자보다 더 작아요.|smaller|small의 비교급은 smaller예요.`)
], ["My bag is heavier than yours.","내 가방은 네 가방보다 무거워요."], "The red ball is the smallest.|빨간 공이 가장 작아요.|빨간 공|파란 공|노란 공|초록 공", [[11,"This cup is bigger than that one.","이 컵은 저 컵보다 커요."]]);

  // Reading items each have a four-sentence passage and a full Korean translation.
  function reading(title, cards, items) {
    units.push({
      id:String(units.length + 1), title,
      points:lines(cards).map(([ex,en,ko,word,meaning]) => ({ex,en,ko,word,meaning})),
      practice:items.slice(0,5), quiz:items.slice(5)
    });
  }

  const flow = lines(`
I make a kite.|나는 연을 만들어요.|I cut some paper.|종이를 잘라요.|My shoes are new.|내 신발은 새것이에요.|I put a tail on it.|연에 꼬리를 달아요.
I wash my bike.|나는 자전거를 씻어요.|I use water.|물을 써요.|I like soup.|나는 수프를 좋아해요.|Now my bike is clean.|이제 자전거가 깨끗해요.
I feed my cat.|나는 고양이에게 밥을 줘요.|I get its bowl.|고양이 밥그릇을 가져와요.|My desk is big.|내 책상은 커요.|I put food in it.|그릇에 먹이를 넣어요.
I make a card.|나는 카드를 만들어요.|I draw a flower.|꽃을 그려요.|I can swim.|나는 수영할 수 있어요.|I write my name on it.|카드에 이름을 써요.
I plant a seed.|나는 씨앗을 심어요.|I put it in a pot.|화분에 씨앗을 넣어요.|My socks are red.|내 양말은 빨간색이에요.|I give it water.|씨앗에 물을 줘요.
I go to the pool.|나는 수영장에 가요.|I get in the water.|물에 들어가요.|The moon is round.|달은 둥글어요.|I swim with Dad.|아빠와 수영해요.
I clean my room.|나는 방을 청소해요.|I pick up my toys.|장난감을 주워요.|I like fish.|나는 생선을 좋아해요.|I put them in a box.|장난감을 상자에 넣어요.
I make lunch.|나는 점심을 만들어요.|I cut an apple.|사과를 잘라요.|I see a bus.|버스가 보여요.|I put it on a plate.|사과를 접시에 올려요.
I paint a box.|나는 상자에 색을 칠해요.|I paint it blue.|상자를 파란색으로 칠해요.|My dog is asleep.|내 개가 자고 있어요.|I let it dry.|상자를 말려요.
I walk my dog.|나는 개를 산책시켜요.|We go to the park.|우리는 공원에 가요.|My cup is empty.|내 컵은 비어 있어요.|My dog runs on the grass.|개가 잔디에서 달려요.
I go to the library.|나는 도서관에 가요.|I find a book.|책을 찾아요.|I sit at a table.|탁자에 앉아요.|I read the book.|책을 읽어요.
I make tea.|나는 차를 끓여요.|I heat some water.|물을 데워요.|I pour it into a cup.|물을 컵에 부어요.|I drink the tea.|차를 마셔요.
I get ready for bed.|나는 잘 준비를 해요.|I brush my teeth.|이를 닦아요.|I get into bed.|침대에 들어가요.|I fall asleep.|잠들어요.
I make a paper hat.|나는 종이 모자를 만들어요.|I find some paper.|종이를 찾아요.|I fold the paper.|종이를 접어요.|I put the hat on.|모자를 써요.
I make a snowman.|나는 눈사람을 만들어요.|I make a big snowball.|큰 눈덩이를 만들어요.|I add a small snowball.|작은 눈덩이를 얹어요.|I put a hat on it.|눈사람에 모자를 씌워요.
I write a letter.|나는 편지를 써요.|I get some paper.|종이를 가져와요.|I write to my aunt.|이모에게 편지를 써요.|I put the letter in an envelope.|편지를 봉투에 넣어요.
I make a sandwich.|나는 샌드위치를 만들어요.|I get some bread.|빵을 가져와요.|I put cheese on the bread.|빵 위에 치즈를 올려요.|I eat the sandwich.|샌드위치를 먹어요.`);
  const flowItems = flow.map((row,i) => {
    const en = row.filter((_,j) => !(j%2)), ko = row.filter((_,j) => j%2);
    const seq = i < 10 ? [0,1,2,3] : [[0,2,3,1],[0,3,1,2],[0,1,3,2]][i%3];
    if (i < 10) {
      const moved = [0,1,3]; moved.splice(1 + i%3, 0, 2);
      return mc("글의 흐름과 어울리지 않는 문장 번호를 골라요.",
        moved.map((n,j) => (j+1)+". "+en[n]).join("\n"),
        moved.map((n,j) => (j+1)+". "+ko[n]).join("\n"),
        [moved.indexOf(2)+1,...moved.map((_,j)=>j+1).filter(j=>j!==moved.indexOf(2)+1)].map(String),
        "‘"+ko[2]+"’는 1번 문장에서 소개한 일과 관계없어요.");
    }
    const cues = ["","First, ","Next, ","Last, "];
    const cueKo = ["","먼저 ","그다음 ","마지막으로 "];
    const correct = [1,2,3].map(n => seq.indexOf(n)+1).join(" → ");
    return mc("1번 다음에 이어질 순서를 골라요.",
      seq.map((n,j) => (j+1)+". "+cues[n]+(n && !en[n].startsWith("I ") ? en[n][0].toLowerCase()+en[n].slice(1) : en[n])).join("\n"),
      seq.map((n,j) => (j+1)+". "+cueKo[n]+ko[n]).join("\n"),
      [correct,...["2 → 3 → 4","2 → 4 → 3","3 → 2 → 4","3 → 4 → 2","4 → 2 → 3","4 → 3 → 2"].filter(s=>s!==correct).slice(0,3)],
      ko.slice(1).join(" → "));
  });
  reading("글의 흐름 파악하기", `
먼저 첫 문장을 읽고 무슨 일을 하는 글인지 찾아요.|I make a kite.|나는 연을 만들어요.|make|만들다
행동이 나온 순서를 생각해요.|First, I get some paper.|먼저 종이를 가져와요.|first|먼저`, flowItems);

  const detail = lines(`
I have an art class. It is on Monday. I bring a pen. We draw a tree.|나는 미술 수업이 있어요. 월요일에 해요. 펜을 가져가요. 우리는 나무를 그려요.|수업은 무슨 요일인가요?|월요일|화요일|수요일|목요일
I go to the park. I take my red bag. I play with Mina. We see two birds.|나는 공원에 가요. 빨간 가방을 가져가요. 미나와 놀아요. 우리는 새 두 마리를 봐요.|가방은 무슨 색인가요?|빨간색|파란색|초록색|노란색
Tom has a cat. Its name is Pip. It sleeps on a chair. Tom gives it water.|톰은 고양이를 키워요. 이름은 핍이에요. 의자 위에서 자요. 톰은 물을 줘요.|고양이가 자는 곳은 어디인가요?|의자 위|침대 위|상자 안|책상 밑
We go to the beach. We get there by bus. We eat lunch there. Then we swim.|우리는 바닷가에 가요. 버스로 가요. 거기서 점심을 먹어요. 그다음 수영해요.|무엇을 타고 가나요?|버스|기차|택시|보트
Jisu makes lunch. She puts rice in a bowl. She adds an egg. She drinks tea.|지수가 점심을 만들어요. 그릇에 밥을 넣어요. 달걀을 넣어요. 차를 마셔요.|지수가 마시는 것은 무엇인가요?|차|물|우유|주스
I find a box. It is under my bed. It has three pens. I give one to Leo.|나는 상자를 찾아요. 침대 아래에 있어요. 펜이 세 자루 들어 있어요. 한 자루를 레오에게 줘요.|상자에 처음 들어 있던 펜은 몇 자루인가요?|3자루|1자루|2자루|4자루
Nora has a bike. It is green. She rides it on Sunday. She goes to the lake.|노라는 자전거가 있어요. 초록색이에요. 일요일에 타요. 호수에 가요.|노라는 어디로 가나요?|호수|학교|시장|바다
I go to a shop. I need a cap. I see a blue cap. It is five dollars.|나는 가게에 가요. 모자가 필요해요. 파란 모자가 보여요. 5달러예요.|파란 모자는 얼마인가요?|5달러|4달러|6달러|7달러
Ben visits his aunt. He goes on Friday. He brings some bread. They eat it together.|벤은 이모를 찾아가요. 금요일에 가요. 빵을 가져가요. 두 사람은 함께 먹어요.|벤이 가져가는 것은 무엇인가요?|빵|밥|과자|달걀
Emma likes music. She has a piano. It is in her room. She plays it after dinner.|엠마는 음악을 좋아해요. 피아노가 있어요. 방에 있어요. 저녁 식사 후에 쳐요.|피아노를 언제 치나요?|저녁 후|아침 후|점심 후|저녁 전
We have a game. It starts at ten. I wear a white shirt. Dad comes to see me.|우리는 경기를 해요. 10시에 시작해요. 나는 흰 셔츠를 입어요. 아빠가 나를 보러 와요.|경기는 몇 시에 시작하나요?|10시|11시|12시|9시
I have two dogs. One is black. One is white. They sleep in the kitchen.|나는 개 두 마리를 키워요. 한 마리는 검은색이에요. 한 마리는 흰색이에요. 부엌에서 자요.|개들은 어디에서 자나요?|부엌|거실|침실|현관
Max goes to the library. He has one book. It is about fish. He reads it there.|맥스는 도서관에 가요. 책 한 권이 있어요. 물고기에 관한 책이에요. 거기서 읽어요.|책에 나오는 동물은 무엇인가요?|물고기|고양이|강아지|거북이
We make a cake. We use two eggs. We put it on a plate. Mom cuts it.|우리는 케이크를 만들어요. 달걀 두 개를 써요. 접시에 놓아요. 엄마가 잘라요.|누가 케이크를 자르나요?|엄마|아빠|이모|누나
I get a gift. It comes from my brother. I open the bag. There are socks inside.|나는 선물을 받아요. 오빠가 준 거예요. 봉투를 열어요. 안에 양말이 있어요.|선물은 무엇인가요?|양말|모자|장갑|신발
Sam plays tennis. His friend Leo plays too. They play at the park. They go home at six.|샘은 테니스를 쳐요. 친구 레오도 쳐요. 공원에서 쳐요. 6시에 집에 가요.|샘과 함께 테니스를 치는 사람은 누구인가요?|레오|미나|지수|노라
Amy has a seed. She puts it in a cup. She adds water. A leaf grows.|에이미에게 씨앗이 있어요. 컵에 씨앗을 넣어요. 물을 줘요. 잎이 자라요.|씨앗을 어디에 넣나요?|컵 안|병 안|상자 안|가방 안`);
  reading("글의 세부 내용 파악하기", `
시간을 물으면 시각이나 요일을 찾아요.|We meet at five.|우리는 다섯 시에 만나요.|five|다섯
장소를 물으면 어디를 가리키는지 찾아요.|The dog is under the table.|개는 탁자 아래에 있어요.|table|탁자`,
    detail.map(([q,ko,k,...o],i) => {
      const evidence = [1,1,2,1,3,2,3,3,2,3,1,3,2,3,3,1,1][i];
      return mc(k,q,ko,o,"근거 문장 · "+ko.split(/(?<=\.) /)[evidence]);
    }));

  const titles = lines(`
I have a small dog. It has white feet. It likes balls. We play every day.|나는 작은 개를 키워요. 발이 흰색이에요. 공을 좋아해요. 우리는 날마다 놀아요.|My Dog|My Cat|My Ball|My Home
I make soup. I cut a carrot. I add water. I cook it in a pot.|나는 수프를 만들어요. 당근을 잘라요. 물을 넣어요. 냄비에서 끓여요.|Making Soup|Making Cake|Making Juice|Making Rice
I go to the lake. I take my fishing rod. I sit by the water. I catch a fish.|나는 호수에 가요. 낚싯대를 가져가요. 물가에 앉아요. 물고기를 잡아요.|A Fishing Trip|A Camping Trip|A Shopping Trip|A Day at the Zoo
We have a new room. It has many books. We read there at lunch. We take books home, too.|우리에게 새 방이 생겼어요. 책이 많이 있어요. 점심시간에 거기서 책을 읽어요. 책을 집에 가져가기도 해요.|Our Library|Our Kitchen|Our Art Room|Our Music Room
It is my birthday. My friends come to my home. They sing for me. We eat cake together.|내 생일이에요. 친구들이 집에 와요. 친구들이 나에게 노래를 불러 줘요. 같이 케이크를 먹어요.|My Birthday|My First Class|My Tennis Game|My School Trip
I have a small plant. It sits by the window. I give it water. It has new leaves.|나는 작은 식물을 키워요. 창가에 있어요. 물을 줘요. 새 잎이 났어요.|My Plant|My Window|My Water Bottle|My Garden Tools
I get up at seven. I wash my face. I eat some toast. Then I go to school.|나는 일곱 시에 일어나요. 세수해요. 토스트를 먹어요. 그리고 학교에 가요.|My Morning|My Lunch Break|My Night at Home|My Birthday
I help Dad make a birdhouse. We use small boards. Dad paints the roof. We put it in a tree.|나는 아빠와 새집을 만들어요. 작은 판자를 써요. 아빠는 지붕을 칠해요. 나무에 새집을 달아요.|A Birdhouse|A Paper Boat|A New Bench|A Red Fence
I like rain. I put on my boots. I jump in the water. I hear rain on my hat.|나는 비를 좋아해요. 장화를 신어요. 고인 물에 뛰어들어요. 모자에 비 떨어지는 소리를 들어요.|A Rainy Day|A Sunny Day|A Snowy Day|A Windy Day
I have a drum. I play it after school. I can play fast. My friend plays along.|나는 북이 있어요. 학교가 끝나면 북을 쳐요. 빠르게 칠 수 있어요. 친구도 같이 연주해요.|My Drum|My Guitar|My Piano|My Violin
Tom and I sell old books. We put them on a table. Each book is one dollar. People stop and buy them.|톰과 나는 헌책을 팔아요. 책을 탁자 위에 놓아요. 한 권에 1달러예요. 사람들이 멈춰서 책을 사요.|A Book Sale|A Doll Sale|A Food Sale|A Shoe Sale
We go to the pool. I put on my cap. I jump in the water. I swim with my sister.|우리는 수영장에 가요. 수영모를 써요. 물에 뛰어들어요. 언니와 함께 수영해요.|At the Pool|At the Beach|At the Lake|At the River
My aunt has a farm. She keeps ducks. She gives them food. We see their eggs.|이모는 농장이 있어요. 오리를 키워요. 오리에게 먹이를 줘요. 우리는 오리알을 봐요.|My Aunt's Ducks|My Aunt's Rabbits|My Aunt's Horses|My Aunt's Goats
I have a little brother. He is five. He likes toy cars. We play with them together.|나는 남동생이 있어요. 다섯 살이에요. 장난감 자동차를 좋아해요. 함께 가지고 놀아요.|My Brother|My Big Sister|My Old Friend|My Grandmother
We go camping. We put up a tent. We eat by the fire. We sleep in the tent.|우리는 캠핑을 가요. 텐트를 쳐요. 불 옆에서 밥을 먹어요. 텐트에서 자요.|Camping|Cooking Class|Swimming Lessons|Playing Soccer
I make a paper boat. I fold some paper. I put the boat in water. It floats.|나는 종이배를 만들어요. 종이를 접어요. 종이배를 물에 넣어요. 물에 떠요.|A Paper Boat|A Paper Plane|A New Toy Train|A New Toy Car
I go to the market. I buy two apples. Dad buys some bread. We take the food home.|나는 시장에 가요. 사과 두 개를 사요. 아빠는 빵을 사요. 음식을 집으로 가져가요.|At the Market|At the Library|At the Hospital|At the Station`);
  reading("글의 핵심 내용 파악하기", `
여러 문장이 공통으로 설명하는 대상을 찾아요.|I have a small dog.|나는 작은 개를 키워요.|dog|개
제목을 고를 때 글 전체와 어울리는지 살펴요.|We eat lunch at the lake.|우리는 호수에서 점심을 먹어요.|lake|호수`,
    titles.map(([q,ko,...o]) => mc("글 전체에 가장 잘 어울리는 제목을 골라요.",q,ko,o,
      "첫 문장 ‘"+ko.split(/(?<=\.) /)[0]+"’에 이어, 뒤의 문장들이 같은 내용을 더 자세히 말해 줘요.")));

  const refs = lines(`
I have a blue hat. I wear ~it~ on sunny days. My sister has a bag. We walk to the park.|나는 파란 모자가 있어요. 햇볕이 나는 날에 모자를 써요. 언니는 가방이 있어요. 우리는 공원에 걸어가요.|모자|가방|공원|언니
Ben has two fish. ~They~ live in a tank. His dad feeds them. Ben watches them.|벤은 물고기 두 마리를 키워요. 물고기들은 수조에 살아요. 아빠가 먹이를 줘요. 벤은 물고기를 지켜봐요.|물고기|벤의 아빠|물고기 집|벤 자신
I see a key. ~It~ is under the desk. My bag is on the desk. I put the key inside.|열쇠가 보여요. 열쇠는 책상 아래에 있어요. 가방은 책상 위에 있어요. 가방 안에 열쇠를 넣어요.|열쇠|책상|가방|말한 사람
Mina makes a card. She gives ~it~ to Nora. Nora puts it on the wall. They look at it.|미나는 카드를 만들어요. 카드를 노라에게 줘요. 노라는 벽에 카드를 붙여요. 둘은 카드를 봐요.|카드|미나|노라|방 벽
Tom has red boots. ~They~ are by the door. His coat is on a chair. He goes out.|톰은 빨간 장화를 가지고 있어요. 장화는 문 옆에 있어요. 외투는 의자 위에 있어요. 톰은 나가요.|장화|외투|의자|출입문
Emma sees a tiny bird. ~It~ sits on a tree. A boy stands by the tree. Emma calls him.|엠마는 아주 작은 새를 봐요. 새는 나무에 앉아 있어요. 한 남자아이가 나무 옆에 서 있어요. 엠마는 아이를 불러요.|새|나무|엠마|남자아이
I buy three apples. ~They~ are in my bag. The bag is on the chair. I take it home.|나는 사과 세 개를 사요. 사과는 가방 안에 있어요. 가방은 의자 위에 있어요. 가방을 집에 가져가요.|사과|가방|의자|우리 집
This is my new cup. ~It~ has a star on it. My plate has a flower. I use both at lunch.|이건 내 새 컵이에요. 컵에 별이 있어요. 접시에는 꽃이 있어요. 점심에 둘 다 써요.|컵|별|접시|꽃
Nora has a new bike. ~It~ is next to a tree. She puts on her helmet. She rides home.|노라는 새 자전거가 있어요. 자전거는 나무 옆에 있어요. 노라는 헬멧을 써요. 자전거를 타고 집에 가요.|자전거|옆의 나무|노라의 헬멧|노라 자신
The boys find a ball. ~They~ kick it. Amy opens a door. The ball rolls inside.|남자아이들이 공을 찾아요. 아이들이 공을 차요. 에이미가 문을 열어요. 공이 안으로 굴러가요.|남자아이들|아이들이 찾은 공|문을 연 에이미|열려 있는 문
I see a pencil and a ruler. I use the ruler. ~It~ is long. I draw a line.|나는 연필과 자를 봐요. 자를 써요. 자는 길어요. 선을 그어요.|자|연필|눈금|선
We bake cookies. ~They~ smell good. Dad gets a plate. We put the cookies on the plate.|우리는 쿠키를 구워요. 쿠키는 좋은 냄새가 나요. 아빠는 접시를 가져와요. 쿠키를 접시에 올려요.|쿠키|접시|아빠|우리
Leo reads a book about cats. ~It~ has ten pages. The cats are funny. Leo likes it.|레오는 고양이에 관한 책을 읽어요. 책은 열 쪽이에요. 고양이들은 재미있어요. 레오는 책을 좋아해요.|책|쪽|고양이|레오
Mina gives Jisu some flowers. ~They~ are yellow. Jisu gets a glass. She puts them in it.|미나는 지수에게 꽃을 줘요. 꽃은 노란색이에요. 지수는 유리잔을 가져와요. 잔에 꽃을 넣어요.|꽃|미나|지수|유리잔
Max shows me a photo. ~It~ is from his trip. I see his sister in it. She is at the beach.|맥스는 사진을 보여 줘요. 그 사진은 여행에서 찍었어요. 사진에 맥스의 누나가 보여요. 누나는 바닷가에 있어요.|사진|여행|누나|바닷가
Emma has a pet rabbit. She puts a carrot down. ~It~ eats the carrot. Emma smiles.|엠마는 토끼를 키워요. 당근을 내려놓아요. 토끼가 당근을 먹어요. 엠마가 웃어요.|토끼|당근|엠마|먹이
I make a small paper boat. I put ~it~ in the water. My friend holds a cup. We watch the boat.|나는 작은 종이배를 만들어요. 배를 물에 띄워요. 친구는 컵을 들고 있어요. 우리는 배를 지켜봐요.|종이배|배를 띄운 물|같이 놀던 친구|친구가 든 컵`);
  reading("지칭 추론", `
it은 앞에서 말한 물건이나 동물 하나를 가리킬 수 있어요.|I have a pen. It is blue.|펜이 있어요. 그 펜은 파란색이에요.|it|그것
they가 나오면 앞에서 나온 여럿을 찾아요.|I see two ducks. They swim.|오리 두 마리가 보여요. 오리들이 헤엄쳐요.|they|그들, 그것들`,
    refs.map(([q,ko,...o]) => mc("밑줄 친 말이 가리키는 것을 골라요.",q,ko,o,"앞뒤 문장을 이어서 읽어 보면 밑줄 친 말이 가리키는 것 · ‘"+o[0]+"’")));

  // Cloze practice uses new examples with a single grammatical or contextual fit.
  const cloze = lines(`
She ___ blue eyes.|그녀는 파란 눈이에요.|has|have|having|will|지금 모습은 She has로 말해요.
Today is Friday. Tomorrow is ___.|오늘은 금요일이에요. 내일은 ___이에요.|Saturday|Thursday|Wednesday|next Monday|금요일 다음은 토요일이에요.
I'll ___ my bag after lunch.|점심 식사 후에 가방을 챙길 거예요.|pack|packs|packed|packing|will 뒤에는 동사 원형 pack을 써요.
I need water. I'm ___.|물이 필요해요. 나는 ___ 상태예요.|thirsty|very sad|very angry|very sleepy|물을 마시고 싶을 때 thirsty라고 해요.
Did you ___ the door yesterday?|어제 문을 열었니?|open|opens|opened|opening|Did로 물을 때 동사 원형 open을 써요.
Don't ___ on the ice.|얼음 위에서 뛰지 마세요.|run|runs|running|to run|Don't 뒤에 동사 원형 run을 써요.
I want to ___ a dancer.|나는 무용수가 되고 싶어요.|be|been|being|is|want to be 뒤에 직업을 말해요.
I'd ___ some soup, please.|수프를 좀 주세요.|like|likes|liked|liking|I'd like로 공손하게 주문해요.
How ___ is this bag?|이 가방은 얼마인가요?|much|many|long|often|값은 How much로 물어요.
We can borrow books here. This is a ___.|여기서 책을 빌릴 수 있어요. 이곳은 ___예요.|library|shoe shop|bus station|swimming pool|책을 빌리는 곳은 library예요.
A: Can you help me?↵B: Yes, I ___.|A: 나 좀 도와줄 수 있니? B: 응, 할 수 있어.|can|couldn't|can't|cannot|Can you에 긍정으로 답할 때 I can을 써요.
Let's ___ to the park.|공원에 가자.|go|goes|going|to go|Let's 뒤에는 동사 원형 go를 써요.
I go to the lake ___ train.|나는 기차를 타고 호수에 가요.|by|with|from|into|교통수단은 by train처럼 말해요.
Hello. May I ___ to Amy?|여보세요. 에이미와 통화할 수 있나요?|speak|speaks|speaking|to speak|May I 뒤에는 동사 원형 speak를 써요.
___ are you late? I missed the bus.|___ 늦었니? 버스를 놓쳤어.|Why|Where|Which|Whose|버스를 놓쳤다는 말이 이유를 알려 줘요.
What's your ___ color? Blue.|가장 좋아하는 색은 뭐니? 파란색이야.|favorite|favorites|favorited|favorites list|가장 좋아하는 색은 favorite color예요.
We meet ___ seven.|우리는 일곱 시에 만나요.|at|in|on|by then|정확한 시각 앞에는 at을 써요.
My box is ___ than yours.|내 상자가 네 상자보다 더 작아요.|smaller|smallest|very small|the smallest|than이 뒤에 오므로 비교급 smaller를 써요.`);
  cloze.forEach(([q,ko,correct,d1,d2,d3,ex],i) => {
    units[i].practice[1] = mc("빈칸에 알맞은 말을 골라요.",q,ko,[correct,d1,d2,d3],ex);
  });


  // Extra distractors are drawn from the same meaning category when a
  // shorter peer answer would give away the answer by its length.
  const extra = [
    ["검은색 머리","갈색 곱슬머리","어깨까지 오는 머리"],
    ["화를 잘 내요","부끄러움이 많아요","매우 부지런해요"],
    ["피아노 치기","자전거 타기","줄넘기 하기"],
    [],[],["Saturday evening","Monday morning","Sunday morning"],
    ["숙제 끝내기","친구 만나기","간식 준비하기"],
    ["동생 도와주기","우유 사 오기","창문 열어 두기"],
    ["어제 아침","오늘 오후","다음 달 초"],
    ["신이 나요","기분이 좋아요","졸려요"],
    ["머리가 아파요","몸이 더워요","잠이 와요"],
    ["머리가 아파요","몸이 더워요","잠이 와요"],
    ["운동화 닦기","숙제 끝내기","색종이 접기"],
    ["우체국","수영장","박물관"],
    ["지난 금요일","이번 주말","어제 아침"],
    ["문을 열기","손을 들기","앞을 보기"],
    ["문을 두드리기","자리에 앉기","앞으로 걷기"],
    ["차가운 물을 마시기","동물에게 손을 뻗기","창문 밖을 내다보기"],
    ["요리사","수의사","운전기사"],
    ["버스 기사","미술 교사","경찰관"],
    ["시내버스 운전하기","피아노를 연주하기","옷을 만들어 팔기"],
    ["토마토","샌드위치","스파게티"],
    ["레몬차","탄산수","콜라"],
    ["방울토마토 두 개","오렌지 주스 한 잔","감자튀김 한 접시"],
    [],["연필","색종이","물감"],[],
    ["미술관","수영장","박물관"],
    ["나이 많은 사촌","같은 반 친구","영어 선생님"],
    ["기차역","지하철역","공원 분수대"],
    ["Have a nice day.","I'm thirteen years old.","I'm from Canada."],
    ["Yes, they are here.","No, she cannot.","I like these shoes."],
    ["It's in the kitchen.","It's at seven o'clock.","He's my math teacher."],
    ["아침 식사 하기","가족에게 전화하기","큰 가방 준비하기"],
    ["친구 집에 가기","공원에서 뛰기","음식 함께 먹기"],
    ["도서관","미술관","우체국"],
    ["시내버스","고속열차","자동차"],[],
    ["오르막길 걷기","이쪽에 서기","앞으로 달리기"],
    ["유나","노라","레오"],
    ["책 반납하기","표 예매하기","친구 만나기"],[],
    ["손전등","우산","공책"],
    ["배가 불러서","신이 나서","비가 와서"],
    ["크기가 작아서","모양이 둥글어서","줄무늬가 있어서"],
    ["배드민턴","탁구 경기","수영 경기"],[],
    ["브로콜리","오이무침","감자 요리"],
    ["옆쪽에","앞쪽에","안쪽에"],[],
    ["새벽 시간에","일요일 밤에","아침 식사 전에"],
    ["연필","고양이","나뭇잎"],["유나","레오","노라"],
    ["youngest","as young","too young"]
  ];
  // Explicit alternatives avoid overlapping meanings in response questions.
  const responseExtras = {
    "You're welcome.":["I'm from Canada.","I am twelve years old.","My name is Tom."],
    "Sleep well.":["You're welcome.","I am twelve years old.","My name is Tom."],
    "I'm twelve.":["You're welcome.","My name is Tom.","I live in a small town."],
    "No, they aren't.":["Yes, they are friends.","No, she isn't here.","Yes, I can skate."],
    "Yes, she is.":["No, Amy isn't here.","Yes, they are friends.","No, I don't like rain."],
    "No, I don't.":["Yes, I like rain.","No, they aren't friends.","Yes, I can skate."],
    "It's outside.":["It's at seven o'clock.","He's my math teacher.","It's a light brown color."],
    "He's my cousin.":["It's in the kitchen.","It's at seven o'clock.","It's a light brown color."],
    "It's pink.":["It's in the kitchen.","It's at seven o'clock.","He's my math teacher."]
  };

  function fitOptions(item, alternatives) {
    const correct = item.o[0];
    const choices = [...new Set([...item.o.slice(1), ...alternatives])]
      .filter(o => o !== correct && o.length >= correct.length);
    if (choices.length >= 3) item.o = [correct,...choices.slice(0,3)];
  }
  units.slice(0,18).forEach((unit,i) => {
    // Practice 1 and 5 use the same expressions as the corresponding quiz groups.
    unit.quiz.forEach((q,j) => {
      if (!q.o) return;
      const additions = responseExtras[q.o[0]] || extra[i*3+Math.floor(j/4)];
      fitOptions(q, additions);
    });
    fitOptions(unit.practice[0],responseExtras[unit.practice[0].o[0]] || extra[i*3+1]);
    fitOptions(unit.practice[4],responseExtras[unit.practice[4].o[0]] || extra[i*3+2]);
  });


  const optionGloss = new Map(lines(`
You're welcome.|천만에요.
Sleep well.|잘 자요.
I'm twelve.|나는 열두 살이에요.
I'm Tom.|나는 톰이에요.
Yes, I can.|네, 할 수 있어요.
No, I don't.|아니요, 그렇지 않아요.
Yes, she is.|네, 그래요.
No, they aren't.|아니요, 그렇지 않아요.
It's outside.|밖에 있어요.
At noon.|정오에요.
He's my cousin.|그는 내 사촌이에요.
It's pink.|분홍색이에요.
It's red.|빨간색이에요.
It's seven.|일곱이에요.
It's my bag.|내 가방이에요.
It's on my desk.|내 책상 위에 있어요.
I'm from Canada.|나는 캐나다에서 왔어요.
I am twelve years old.|나는 열두 살이에요.
My name is Tom.|내 이름은 톰이에요.
I live in a small town.|작은 마을에 살아요.
Yes, they are here.|네, 그들이 여기 있어요.
No, she cannot.|아니요, 그녀는 할 수 없어요.
I like these shoes.|나는 이 신발이 좋아요.
Yes, they are friends.|네, 그들은 친구예요.
No, she isn't here.|아니요, 그녀는 여기 없어요.
Yes, I can skate.|네, 나는 스케이트를 탈 수 있어요.
No, Amy isn't here.|아니요, 에이미는 여기 없어요.
No, I don't like rain.|아니요, 나는 비를 좋아하지 않아요.
Yes, I like rain.|네, 나는 비를 좋아해요.
No, they aren't friends.|아니요, 그들은 친구가 아니에요.
It's in the kitchen.|부엌에 있어요.
It's at seven o'clock.|일곱 시예요.
He's my math teacher.|그분은 우리 수학 선생님이에요.
It's a light brown color.|연한 갈색이에요.
Have a nice day.|좋은 하루 보내요.
I'm thirteen years old.|나는 열세 살이에요.`));

  const content = {forms, map, units, optionGloss};
  if (typeof module !== "undefined" && module.exports) module.exports = content;
  else root.BB_CONTENT = content;
})(globalThis);
