(function (root) {
  "use strict";

  const P = {
    "1": [
      {
        title: "어떻게 생겼어요?",
        desc: ["한 사람의 겉모습을 물을 때 What does로 시작해요.", "키처럼 겉모습을 나타내는 말은 is 뒤에 써요.", "머리나 눈의 특징은 has 뒤에, 입고 있는 옷은 is wearing 뒤에 붙여요."],
        pattern: "What does + 사람 + look like?",
        ex: [["What does Mina look like?", "미나는 어떻게 생겼어요?"], ["Mina is tall.", "미나는 키가 커요."], ["She has short black hair.", "미나는 짧은 검은 머리예요."], ["She is wearing a green coat.", "미나는 초록색 외투를 입고 있어요."]],
        words: [["tall", "키가 큰"], ["short", "키가 작은, 짧은"], ["long hair", "긴 머리"], ["curly hair", "곱슬머리"], ["straight hair", "생머리"], ["glasses", "안경"], ["a cap", "모자"], ["a jacket", "재킷"]]
      },
      {
        title: "성격 말하기",
        desc: ["성격은 평소에 어떤 사람인지 알려 줘요.", "한 사람의 이름이나 he, she 뒤에 is를 쓰고 성격을 나타내는 말을 붙여요."],
        pattern: "사람 이름 / He / She + is + 성격 형용사",
        ex: [["Ben is shy.", "벤은 수줍음이 많아요."], ["Emma is honest.", "엠마는 정직해요."], ["Leo is funny.", "레오는 재미있어요."], ["Jisu is very active.", "지수는 아주 활발해요."]],
        words: [["shy", "수줍음이 많은"], ["honest", "정직한"], ["funny", "재미있는"], ["active", "활발한"], ["kind", "친절한"], ["quiet", "조용한"], ["lazy", "게으른"], ["hard-working", "부지런한"]]
      },
      {
        title: "지금 하는 행동",
        desc: ["지금 하는 행동은 be동사와 동사에 -ing를 붙인 꼴로 말해요.", "보통 -ing를 바로 붙이고, make처럼 끝의 소리 나지 않는 e는 빼요.", "run처럼 한 음절이고 끝이 짧은 모음 하나와 자음 하나면 보통 끝 자음을 한 번 더 써요.", "lie처럼 ie로 끝나면 ie를 y로 바꾼 뒤 -ing를 붙여요."],
        pattern: "I am / He is / They are + 동사-ing",
        ex: [["I am washing a cup.", "나는 컵을 씻고 있어요."], ["Amy is making a kite.", "에이미는 연을 만들고 있어요."], ["They are running home.", "그들은 집으로 뛰어가고 있어요."], ["Tom is lying on the sofa.", "톰은 소파에 누워 있어요."]],
        words: [["read → reading", "읽다"], ["eat → eating", "먹다"], ["make → making", "만들다"], ["write → writing", "쓰다"], ["run → running", "달리다"], ["swim → swimming", "수영하다"], ["lie → lying", "눕다"], ["tie → tying", "묶다"]],
        tip: "fix → fixing처럼 끝이 w, x, y이면 그 글자를 한 번만 써요."
      },
      {
        title: "물건의 모양과 색",
        desc: ["물건 하나가 어떻게 생겼는지 물을 때는 it을 써요.", "크기, 모양, 색은 It is 뒤에 넣어요.", "무늬나 손잡이처럼 물건에 달린 특징은 It has 뒤에 말해요."],
        ex: [["What does it look like?", "그건 어떻게 생겼어요?"], ["It is small and round.", "작고 둥글어요."], ["It is light blue.", "하늘색이에요."], ["It has two white stripes.", "흰 줄무늬가 두 개 있어요."]],
        words: [["round", "둥근"], ["square", "정사각형 모양의"], ["purple", "보라색의"], ["stripe", "줄무늬"], ["handle", "손잡이"]]
      }
    ],
    "2": [
      {
        title: "오늘은 무슨 요일?",
        desc: ["요일을 알고 싶으면 What day로 물어요.", "It's 뒤에 요일을 붙여 답해요.", "달력에 요일 이름을 쓸 때 첫 글자는 대문자예요."],
        ex: [["What day is it today?", "오늘은 무슨 요일이에요?"], ["It's Wednesday.", "수요일이에요."], ["It's Thursday today.", "오늘은 목요일이에요."]],
        words: [["Monday", "월요일"], ["Tuesday", "화요일"], ["Wednesday", "수요일"], ["Thursday", "목요일"], ["Friday", "금요일"], ["Saturday", "토요일"], ["Sunday", "일요일"]]
      },
      {
        title: "오늘은 몇 월 며칠?",
        desc: ["날짜는 What's the date?로 물어요.", "답할 때는 월을 먼저 말하고 일을 뒤에 붙여요.", "January, February, March, April, May, June은 1월부터 6월까지예요.", "July, August, September, October, November, December는 7월부터 12월까지예요."],
        pattern: "It's + 월 + 일(서수).",
        ex: [["What's the date today?", "오늘은 몇 월 며칠이에요?"], ["It's February sixth.", "2월 6일이에요."], ["It's August twenty-third.", "8월 23일이에요."], ["It's November ninth.", "11월 9일이에요."]],
        words: [["January", "1월"], ["February", "2월"], ["March", "3월"], ["April", "4월"], ["May", "5월"], ["June", "6월"], ["July", "7월"], ["August", "8월"], ["September", "9월"], ["October", "10월"], ["November", "11월"], ["December", "12월"]],
        tip: "달 이름의 첫 글자는 대문자로 써요."
      },
      {
        title: "1일부터 31일까지",
        desc: ["날짜의 일은 순서를 뜻하는 서수로 읽어요. 예를 들어 1일은 first예요.", "숫자로 쓸 때 끝자리가 1, 2, 3이면 보통 st, nd, rd를 붙이고, 나머지는 th를 붙여요.", "11, 12, 13은 예외라서 11th, 12th, 13th로 써요.", "21일부터 29일까지와 31일은 twenty-first, thirty-first처럼 끝부분만 서수로 읽어요."],
        ex: [["It's March 2nd.", "3월 2일이에요."], ["It's June 12th.", "6월 12일이에요."], ["It's September 23rd.", "9월 23일이에요."], ["It's October 31st.", "10월 31일이에요."]],
        words: [["1st · first", "첫째"], ["2nd · second", "둘째"], ["3rd · third", "셋째"], ["5th · fifth", "다섯째"], ["8th · eighth", "여덟째"], ["9th · ninth", "아홉째"], ["12th · twelfth", "열두째"], ["20th · twentieth", "스무째"], ["30th · thirtieth", "서른째"]]
      },
      {
        title: "그날은 언제예요?",
        desc: ["행사나 생일이 언제인지 물을 때 When is 뒤에 행사 이름이나 생일을 넣어요.", "행사가 열리는 날짜나 요일을 말할 때는 It's on으로 시작해요."],
        pattern: "When is + 행사? → It's on + 날짜 / 요일.",
        ex: [["When is the dance show?", "댄스 공연은 언제예요?"], ["It's on April 22nd.", "4월 22일이에요."], ["When is the book sale?", "책 판매 행사는 언제예요?"], ["It's on Tuesday.", "화요일이에요."]],
        words: [["birthday", "생일"], ["concert", "연주회"], ["school festival", "학교 축제"], ["field trip", "현장 체험 학습"], ["sports day", "운동회"], ["vacation", "방학"]]
      }
    ],
    "3": [
      {
        title: "미리 세운 계획",
        desc: ["앞으로 할 계획을 말할 때 be going to를 써요.", "I에는 am, 한 사람에는 is, you나 they에는 are를 써요.", "going to 뒤에 할 일을 동사의 기본 모양으로 붙여요."],
        pattern: "What are you going to do + 시간?",
        ex: [["What are you going to do this afternoon?", "오늘 오후에 뭐 할 거예요?"], ["I'm going to bake cookies.", "쿠키를 구울 거예요."], ["Ben is going to wash his shoes.", "벤은 신발을 씻을 거예요."]]
      },
      {
        title: "앞으로 할 일과 시간",
        desc: ["미래에 무엇을 할지 What will you do?로 물을 수도 있어요.", "will 뒤에 동사 원형을 써요. I will은 I'll로 줄여요.", "언제 할지 알려 주려면 문장 끝에 tomorrow나 next week 같은 말을 붙여요."],
        ex: [["What will you do tonight?", "오늘 밤에 뭐 할 거예요?"], ["I'll fix my bike tomorrow.", "내일 자전거를 고칠 거예요."], ["Emma will visit us next month.", "엠마는 다음 달에 우리를 방문할 거예요."]],
        words: [["tonight", "오늘 밤"], ["tomorrow", "내일"], ["this weekend", "이번 주말"], ["next week", "다음 주"], ["next month", "다음 달"]]
      },
      {
        title: "계획이 있는지 묻기",
        desc: ["상대에게 계획이 있는지 Do you have any plans?로 물어요.", "어느 때의 계획인지 말하려면 for 뒤에 시간을 붙여요.", "계획이 있으면 Yes로 답한 뒤 무엇을 할지 말해요."],
        ex: [["Do you have any plans for this Sunday?", "이번 일요일에 계획이 있어요?"], ["Yes, I'm going to make pancakes.", "네, 팬케이크를 만들 거예요."], ["No, I don't have any plans.", "아니요, 아무 계획도 없어요."]]
      },
      {
        title: "같이 하자고 말하기",
        desc: ["내 계획을 말한 뒤 Will you join me?로 상대를 초대해요.", "함께 할 일을 바로 제안하려면 Let's 뒤에 동사 원형을 붙여요.", "좋으면 Sounds great!, 어렵다면 Sorry, I can't.라고 답할 수 있어요."],
        ex: [["I'm going to feed the ducks.", "오리에게 먹이를 줄 거예요."], ["Will you join me?", "같이 할래요?"], ["Let's take some photos.", "사진 좀 찍어요."], ["Sounds great!", "좋아요!"]]
      }
    ],
    "4": [
      {
        title: "무슨 일이 있어요?",
        desc: ["상대의 상태가 걱정되면 Are you okay?로 괜찮은지 물어요.", "어떤 일이 있었는지 알고 싶으면 What's wrong?이나 What happened?를 써요.", "What's up?은 무슨 일이냐고 가볍게 물을 때도 써요."],
        ex: [["Are you okay, Ben?", "벤, 괜찮아요?"], ["What's wrong, Yuna?", "유나, 무슨 일이에요?"], ["What happened, Amy?", "에이미, 무슨 일이 있었어요?"]]
      },
      {
        title: "내 기분과 몸 상태",
        desc: ["내가 느끼는 기분이나 몸 상태를 I'm 또는 I feel 뒤에 붙여요.", "Are you okay?에는 Yes, I am. 또는 No, I'm not.이라고 답하고 상태를 더 말할 수 있어요."],
        ex: [["I feel worried today.", "나는 오늘 걱정돼요."], ["No, I'm not. I feel sick.", "아니요, 몸이 안 좋아요."], ["I'm excited about the trip.", "여행 생각에 신이 나요."]],
        words: [["happy", "기쁜"], ["sad", "슬픈"], ["sick", "아픈"], ["upset", "속상한"], ["tired", "피곤한"], ["worried", "걱정하는"], ["bored", "지루한"], ["excited", "신이 난"]]
      },
      {
        title: "기분을 알려 주는 단서",
        desc: ["You look 뒤에 기분을 나타내는 말을 붙이면 상대가 어떻게 보이는지 말할 수 있어요.", "기분을 고르는 문제에서는 어떤 일이 일어났는지 먼저 봐요.", "기분이 바뀌는 글이라면 처음과 나중의 단서를 각각 찾아요."],
        ex: [["You look sleepy, Tom.", "톰, 졸려 보여요."], ["Mina lost her favorite pen.", "미나는 가장 좋아하는 펜을 잃어버렸어요."], ["She found it, so she feels better.", "펜을 찾아서 미나는 기분이 한결 나아요."]],
        words: [["sleepy", "졸린"], ["nervous", "긴장한"], ["scared", "무서운"], ["angry", "화난"], ["proud", "자랑스러운"], ["lonely", "외로운"]]
      }
    ],
    "5": [
      {
        title: "지난 일 물어보기",
        desc: ["지난번에 어떤 행동을 했는지 확인하려면 Did you로 시작해요.", "did가 이미 과거를 나타내므로 뒤에는 동사 원형을 써요.", "무엇을 했는지 궁금하면 What did you do?로 물어요. 어디서, 언제, 어떻게, 왜를 알고 싶으면 그에 맞는 의문사를 맨 앞에 써요."],
        pattern: "Did you + 동사 원형? → Yes, I did. / No, I didn't.",
        ex: [["Did you wash your bike yesterday?", "어제 자전거를 씻었어요?"], ["Yes, I did.", "네, 씻었어요."], ["No, I didn't.", "아니요, 씻지 않았어요."], ["Where did you ride it?", "어디에서 자전거를 탔어요?"]],
        words: [["what", "무엇"], ["where", "어디"], ["when", "언제"], ["how", "어떻게"], ["why", "왜"]]
      },
      {
        title: "규칙 과거형 만들기",
        desc: ["지난 일을 긍정문으로 말할 때는 동사를 과거형으로 바꿔요.", "보통 -ed를 붙이고, e로 끝나면 -d만 붙여요.", "자음 바로 뒤에 y가 오면 y를 i로 바꾸고 -ed를 붙여요.", "stop처럼 한 음절이고 끝이 짧은 모음 하나와 자음 하나면 보통 끝 자음을 한 번 더 써요."],
        ex: [["I cleaned my shoes last night.", "어젯밤에 신발을 닦았어요."], ["Amy smiled at me.", "에이미는 나를 보고 웃었어요."], ["Ben carried the box.", "벤은 상자를 날랐어요."], ["The bus stopped here.", "버스는 여기에 멈췄어요."]],
        words: [["clean → cleaned", "청소하다"], ["play → played", "놀다"], ["smile → smiled", "웃다"], ["like → liked", "좋아하다"], ["carry → carried", "나르다"], ["study → studied", "공부하다"], ["stop → stopped", "멈추다"], ["plan → planned", "계획하다"]],
        tip: "play처럼 y 앞에 모음이 있으면 y를 그대로 두어 played로 써요."
      },
      {
        title: "모양이 바뀌는 과거형",
        desc: ["go는 went처럼 -ed 규칙을 따르지 않는 동사도 있어요.", "자주 쓰는 동사는 기본 모양과 과거형을 짝으로 익혀요.", "went 뒤에 활동을 붙여서 쇼핑이나 수영을 하러 갔다고 말할 수 있어요."],
        ex: [["We went shopping after lunch.", "점심 먹고 쇼핑하러 갔어요."], ["Tom ate an egg this morning.", "톰은 오늘 아침에 달걀을 먹었어요."], ["I bought a yellow umbrella.", "노란 우산을 샀어요."], ["Leo rode a bike yesterday.", "레오는 어제 자전거를 탔어요."]],
        words: [["go → went", "가다"], ["feel → felt", "느끼다"], ["eat → ate", "먹다"], ["hear → heard", "듣다"], ["buy → bought", "사다"], ["say → said", "말하다"], ["see → saw", "보다"], ["give → gave", "주다"], ["come → came", "오다"], ["ride → rode", "타다"]]
      },
      {
        title: "해 본 적이 있어요?",
        desc: ["언제 했는지 정하지 않고 지금까지의 경험을 물을 때 Have you ever로 시작해요.", "그 뒤에 eaten, seen 같은 과거분사를 써요. 과거분사는 have 뒤에 쓰는 동사 모양이에요.", "경험이 있으면 Yes, I have.로, 없으면 No, I haven't.로 답해요."],
        pattern: "Have you ever + 과거분사?",
        ex: [["Have you ever eaten a green tomato?", "초록색 토마토를 먹어 본 적 있어요?"], ["Yes, I have.", "네, 먹어 봤어요."], ["Have you ever seen a fox?", "여우를 본 적 있어요?"], ["No, I haven't.", "아니요, 본 적 없어요."]],
        words: [["eat → eaten", "먹다"], ["see → seen", "보다"], ["ride → ridden", "타다"], ["hear → heard", "듣다"], ["try → tried", "해 보다"], ["visit → visited", "방문하다"]],
        tip: "yesterday처럼 끝난 때를 딱 짚어 묻는다면 Did you를 써요."
      }
    ],
    "6": [
      {
        title: "해야 할 행동 알려 주기",
        desc: ["상대에게 바로 행동을 안내할 때는 동사 원형으로 시작해요.", "상태를 지시할 때는 Be 뒤에 조용한, 조심스러운 같은 말을 붙여요.", "부드럽게 부탁하려면 please를 덧붙여요."],
        ex: [["Close the gate, please.", "대문을 닫아 주세요."], ["Be careful near the pool.", "수영장 근처에서는 조심하세요."], ["Put your bag here.", "가방을 여기에 놓으세요."]],
        words: [["sit down", "앉다"], ["stand up", "일어서다"], ["line up", "줄을 서다"], ["be quiet", "조용히 하다"], ["be careful", "조심하다"], ["wash your hands", "손을 씻다"]]
      },
      {
        title: "하면 안 되는 행동",
        desc: ["어떤 행동을 하지 말라고 할 때 Don't로 시작해요.", "Don't 바로 뒤에 금지하는 행동을 동사 원형으로 써요.", "표지판에서는 No + 명사나 -ing 형태로 금지하는 행동을 짧게 알리기도 해요."],
        pattern: "Don't + 동사 원형.",
        ex: [["Don't open this box.", "이 상자를 열지 마세요."], ["Don't feed the birds here.", "여기서 새에게 먹이를 주지 마세요."], ["Don't leave your bike here.", "여기에 자전거를 두지 마세요."]],
        words: [["No photos", "사진 촬영 금지"], ["No swimming", "수영 금지"], ["No food or drinks", "음식물 반입 금지"], ["No pets", "반려동물 출입 금지"]]
      },
      {
        title: "꼭 지켜야 할 규칙",
        desc: ["꼭 해야 하는 행동은 must 뒤에 넣어요.", "하면 안 되는 행동은 must not 뒤에 넣어요.", "두 표현 모두 뒤에 동사 원형이 와요."],
        pattern: "주어 + must / must not + 동사 원형",
        ex: [["You must wear a helmet.", "헬멧을 꼭 써야 해요."], ["You must wait behind the line.", "선 뒤에서 기다려야 해요."], ["You must not touch the glass.", "유리를 만지면 안 돼요."]]
      }
    ],
    "7": [
      {
        title: "어떤 일을 하고 싶어요?",
        desc: ["장래에 어떤 직업을 갖고 싶은지 What do you want to be?로 물어요.", "I want to be 뒤에 a나 an과 직업 이름을 붙여요."],
        ex: [["What do you want to be, Leo?", "레오, 무엇이 되고 싶어요?"], ["I want to be a firefighter.", "소방관이 되고 싶어요."], ["I want to be an engineer.", "엔지니어가 되고 싶어요."]],
        words: [["firefighter", "소방관"], ["engineer", "엔지니어"], ["scientist", "과학자"], ["vet", "수의사"], ["writer", "작가"], ["artist", "화가, 예술가"], ["programmer", "프로그래머"], ["nurse", "간호사"]]
      },
      {
        title: "지금 하는 일 물어보기",
        desc: ["지금 하는 직업을 물을 때 What do you do?나 What is your job?을 써요.", "다른 한 사람의 직업을 물을 때는 What does 뒤에 그 사람을 넣고 do로 마무리해요.", "답할 때는 am이나 is 뒤에 a 또는 an과 직업을 말해요."],
        ex: [["What do you do, Emma?", "엠마, 무슨 일을 하세요?"], ["I'm a photographer.", "저는 사진작가예요."], ["What does Amy do?", "에이미는 무슨 일을 해요?"], ["She's a nurse.", "에이미는 간호사예요."]]
      },
      {
        title: "직업 이름 앞의 a와 an",
        desc: ["한 사람의 직업을 말할 때 a나 an을 직업 이름 앞에 붙여요.", "첫소리가 자음 소리면 a, 모음 소리면 an을 써요.", "직업 이름과 그 사람이 하는 일을 함께 익혀요."],
        ex: [["I'm an animal doctor.", "저는 수의사예요."], ["Ben is a police officer.", "벤은 경찰관이에요."], ["A farmer grows food.", "농부는 먹을 것을 재배해요."]],
        words: [["doctor", "의사"], ["farmer", "농부"], ["police officer", "경찰관"], ["photographer", "사진작가"], ["cook", "요리사"], ["fashion designer", "패션 디자이너"], ["singer", "가수"], ["pilot", "조종사"], ["teacher", "교사"]]
      }
    ],
    "8": [
      {
        title: "주문을 받는 말",
        desc: ["가게 직원이 주문을 받을 때 May I take your order?라고 할 수 있어요.", "Can I help you? 또는 What would you like?도 주문을 받는 상황에서 들을 수 있어요."],
        ex: [["May I take your order?", "주문하시겠어요?"], ["Can I help you?", "도와드릴까요?"], ["What would you like to drink?", "무엇을 마시겠어요?"]]
      },
      {
        title: "음식과 음료 주문하기",
        desc: ["원하는 메뉴를 I'd like 뒤에 넣으면 공손하게 주문할 수 있어요.", "하나씩 셀 수 있는 메뉴에는 a나 개수를 붙여요.", "물처럼 양으로 말하는 음료에는 some을 붙일 수 있어요."],
        pattern: "I'd like + 음식 / 음료, please.",
        ex: [["I'd like a burger, please.", "햄버거 하나 주세요."], ["I'd like two slices of pizza.", "피자 두 조각 주세요."], ["I'd like some lemonade, please.", "레모네이드 좀 주세요."], ["That's all, thanks.", "이게 전부예요. 고마워요."]],
        words: [["pizza", "피자"], ["steak", "스테이크"], ["chicken", "닭고기"], ["sandwich", "샌드위치"], ["milk", "우유"], ["lemonade", "레모네이드"], ["ice cream", "아이스크림"]]
      },
      {
        title: "어떤 맛이에요?",
        desc: ["먹고 있는 음식이 어떤지 물을 때 How's your 뒤에 음식 이름을 넣어요.", "음식 하나의 맛은 It's 뒤에 맛을 나타내는 말을 넣어 답해요.", "맛있다고 말할 때 delicious, tasty, yummy를 쓸 수 있어요."],
        ex: [["How's your soup?", "수프 맛이 어때요?"], ["It's a little salty.", "조금 짜요."], ["This lemon is sour.", "이 레몬은 셔요."], ["The rice cake is chewy.", "떡이 쫄깃해요."]],
        words: [["sweet", "달콤한"], ["spicy", "매운"], ["salty", "짠"], ["sour", "신"], ["chewy", "쫄깃한"], ["delicious", "맛있는"], ["tasty", "맛있는"], ["yummy", "맛있는"]]
      }
    ],
    "9": [
      {
        title: "가게에서 물건 찾기",
        desc: ["점원은 May I help you?로 도움이 필요한지 물을 수 있어요.", "무엇을 찾는지 묻는 말은 What are you looking for?예요.", "손님은 I'm looking for 뒤에 찾는 물건을 붙여요."],
        ex: [["May I help you?", "도와드릴까요?"], ["I'm looking for a winter hat.", "겨울 모자를 찾고 있어요."], ["How about this blue one?", "이 파란 것은 어때요?"]]
      },
      {
        title: "값과 할인 묻고 답하기",
        desc: ["가격을 물을 때 How much로 시작해요.", "물건 하나에는 is, 여러 개에는 are를 써요.", "on sale은 가게에서 할인 중이라는 뜻이에요."],
        ex: [["How much is that scarf?", "저 목도리는 얼마예요?"], ["How much are these socks?", "이 양말은 얼마예요?"], ["They're four dollars.", "4달러예요."], ["You can get a discount today.", "오늘은 할인받을 수 있어요."]],
        words: [["how much", "얼마"], ["dollar", "달러"], ["won", "원"], ["on sale", "할인 중인"], ["discount", "할인"]]
      },
      {
        title: "입어 보고 사기",
        desc: ["옷을 입거나 신발을 신어 봐도 되는지 물을 때 try on을 써요.", "it이나 them으로 물건을 가리키면 try와 on 사이에 넣어요.", "사겠다고 말할 때는 I'll take it. 또는 I'll take them.을 써요."],
        ex: [["Can I try on this jacket?", "이 재킷을 입어 봐도 돼요?"], ["Can I try them on?", "이것들을 신어 봐도 돼요?"], ["I'll take this one.", "이걸로 살게요."]]
      }
    ],
    "10": [
      {
        title: "두 사람은 어떤 사이?",
        desc: ["먼저 누가 누구를 어떻게 부르는지 들어요.", "부르는 말이 없다면 질문과 답에서 각 사람이 하는 일을 찾아요.", "가격을 묻고 답하면 손님과 점원, 목적지와 요금 얘기를 하면 승객과 기사일 수 있어요."],
        ex: [["Mom, can you help me?", "엄마, 도와줄 수 있어요?"], ["That's six dollars, please.", "6달러입니다."], ["Please take me to the train station.", "기차역까지 데려다주세요."], ["Take this pill after lunch.", "점심 먹고 이 약을 드세요."]],
        words: [["customer", "손님"], ["clerk", "점원"], ["driver", "기사"], ["passenger", "승객"], ["patient", "환자"], ["pharmacist", "약사"], ["doctor", "의사"]]
      },
      {
        title: "어떤 장소인지 찾기",
        desc: ["장소 이름이 직접 나오는지 먼저 들어요.", "이름이 안 나오면 사람들이 하는 일이나 표지판을 단서로 삼아요.", "같은 표지판이 여러 곳에 있을 수 있으니 다른 단서도 함께 확인해요."],
        ex: [["Can I borrow this book?", "이 책을 빌려도 돼요?"], ["Your plane leaves at nine.", "비행기는 9시에 출발해요."], ["Please stay off the grass.", "잔디에 들어가지 마세요."]],
        words: [["library", "도서관"], ["airport", "공항"], ["museum", "박물관"], ["park", "공원"], ["beach", "해변"], ["theater", "극장"], ["hospital", "병원"], ["restaurant", "음식점"]]
      },
      {
        title: "상황에 맞는 그림 찾기",
        desc: ["두 사람이 지금 무엇을 하는지 한마디로 정리해요.", "그림에 나오는 물건과 행동을 말에서 찾은 단서와 맞춰 봐요.", "생일 축하와 선물 주기처럼 함께 나오는 단서를 모으면 그림을 고르기 쉬워요."],
        ex: [["Here's your birthday gift, Leo.", "레오, 생일 선물 여기 있어요."], ["Can we sit by the window?", "창가에 앉아도 될까요?"], ["Let's use the stairs.", "계단으로 가요."]]
      }
    ],
    "11": [
      {
        title: "마지막 말이 하는 일",
        desc: ["먼저 대화에서 누가 어디서 무엇을 하는지 짚어요.", "마지막 말이 질문인지, 부탁인지, 인사인지 확인해요.", "그 상황에서 바로 이어서 할 법한 말을 골라요."],
        ex: [["Thanks for the ride.", "태워 줘서 고마워요."], ["You're welcome, Ben.", "천만에요, 벤."], ["Have a good weekend!", "좋은 주말 보내요!"], ["You too!", "당신도요!"]]
      },
      {
        title: "의문사에 맞춰 답하기",
        desc: ["Who는 사람, where는 장소, when은 때를 물어요.", "What은 무엇인지, which는 어느 것인지, how는 어떤 방법인지 물을 수 있어요.", "How much는 가격, how long은 걸리는 시간, why는 이유를 묻는 데 쓸 수 있어요.", "먼저 답에 들어갈 정보의 종류를 정하고 보기를 봐요."],
        ex: [["Who made this card?", "누가 이 카드를 만들었어요?"], ["Yuna made it.", "유나가 만들었어요."], ["How long is the bus ride?", "버스로 얼마나 걸려요?"], ["It takes ten minutes.", "10분 걸려요."]],
        words: [["who", "누구"], ["where", "어디"], ["when", "언제"], ["what", "무엇"], ["which", "어느 것"], ["how", "어떻게"], ["how much", "얼마"], ["how long", "얼마나 오래"], ["why", "왜"]]
      },
      {
        title: "네, 아니요로 답하는 질문",
        desc: ["Can you, Do you, Are you로 시작하면 네 또는 아니요로 답할 수 있어요.", "짧게 답할 때 질문의 can, do, are에 맞춰 I can, I do, I am을 써요.", "부탁을 받았거나 할 수 없다고 답할 때는 뒤에 한마디를 더 붙일 수 있어요."],
        ex: [["Can you carry this bag?", "이 가방을 들어 줄 수 있어요?"], ["Yes, I can help.", "네, 도와줄 수 있어요."], ["Are you ready to go?", "갈 준비가 됐어요?"], ["No, I'm not ready yet.", "아니요, 아직 준비가 안 됐어요."]]
      }
    ],
    "12": [
      {
        title: "상태부터 묻기",
        desc: ["친구가 힘들어 보일 때 What's the matter?로 무슨 일인지 물어요.", "How are you doing?에는 I'm fine.이나 Not so good.처럼 상태를 말할 수 있어요.", "아픈 곳이나 증상을 말하려면 I have a 뒤에 증상을 넣을 수 있어요."],
        ex: [["What's the matter, Mina?", "미나, 무슨 일이에요?"], ["I have a toothache.", "이가 아파요."], ["I don't feel well today.", "오늘 몸이 좀 안 좋아요."]],
        words: [["headache", "두통"], ["fever", "열"], ["toothache", "치통"], ["stomachache", "복통"], ["cold", "감기"], ["so-so", "그저 그런"]]
      },
      {
        title: "어떻게 하면 좋을까요?",
        desc: ["어떻게 해야 할지 조언을 구할 때 What should I do?로 물어요.", "조언할 때는 You should 뒤에 도움이 될 행동을 넣어요.", "should 뒤에는 동사 원형을 써요."],
        ex: [["What should I do now?", "이제 어떻게 하면 좋을까요?"], ["You should ask for help.", "도움을 요청하는 게 좋겠어요."], ["You should take a short break.", "잠깐 쉬는 게 좋겠어요."]]
      },
      {
        title: "가볍게 제안하고 답하기",
        desc: ["상대에게 어떤 행동을 권할 때 Why don't you 뒤에 동사 원형을 붙여요.", "함께할 일을 권하려면 Let's 뒤에 동사 원형을 넣어요.", "제안을 받아들일 때 Okay, I will.이나 Sounds good.으로 답할 수 있어요."],
        ex: [["Why don't you sit here?", "여기 앉는 게 어때요?"], ["Okay, I will.", "네, 그럴게요."], ["Let's practice together.", "같이 연습해요."], ["Sounds good to me.", "저는 좋아요."]]
      },
      {
        title: "힘든 친구 위로하기",
        desc: ["걱정하는 친구에게 Don't worry. 또는 Take it easy.로 마음을 편하게 해 줘요.", "안 좋은 소식을 들으면 That's too bad.나 I'm sorry to hear that.으로 마음을 전해요."],
        ex: [["Don't worry about the game.", "경기 때문에 걱정하지 마세요."], ["Take it easy, Leo.", "레오, 마음을 편히 가져요."], ["I'm sorry to hear that, Emma.", "엠마, 그 말을 들으니 안타까워요."]],
        words: [["Don't worry.", "걱정하지 마."], ["Take it easy.", "마음 편히 가져."], ["Cheer up!", "힘내!"], ["That's too bad.", "그것참 안됐다."], ["I'm sorry to hear that.", "그 말을 들으니 안타까워."]]
      }
    ],
    "13": [
      {
        title: "무엇을 타고 가요?",
        desc: ["평소에 어떻게 가는지 How do you get to 뒤에 장소를 붙여 물어요.", "가는 방법을 알려 줄 때 by 뒤에 교통수단을 말해요.", "걸어가는 경우에는 walk를 써요."],
        ex: [["How do you get to the pool?", "수영장에 어떻게 가요?"], ["I get there by subway.", "지하철로 가요."], ["I walk to the pool.", "수영장에 걸어가요."]],
        words: [["bus", "버스"], ["train", "기차"], ["subway", "지하철"], ["taxi", "택시"], ["car", "자동차"], ["bike", "자전거"], ["plane", "비행기"], ["ship", "배"]],
        tip: "there 앞에는 to를 붙이지 않아서 get there, walk there라고 해요."
      },
      {
        title: "어디인지, 어떻게 가는지 묻기",
        desc: ["어디에 있는지 물을 때 Where is 뒤에 장소 이름을 넣어요.", "가는 길이 궁금할 때 How can I get to 뒤에 장소 이름을 넣어요.", "길에서 처음 말을 걸 때는 Excuse me.로 시작할 수 있어요."],
        ex: [["Excuse me. Where is the bakery?", "실례합니다. 빵집은 어디예요?"], ["How can I get to the museum?", "박물관에 어떻게 가나요?"], ["Is the post office near here?", "우체국은 여기서 가까워요?"]]
      },
      {
        title: "길 안내를 순서대로 듣기",
        desc: ["Go straight는 곧장 가라는 말이에요.", "Turn 뒤에 left나 right가 나오면 그쪽으로 돌아요.", "Take 뒤에는 탈 교통수단, get off at 뒤에는 내릴 곳이 나와요."],
        ex: [["Go straight for one block.", "한 블록을 곧장 가세요."], ["Turn left at the bakery.", "빵집에서 왼쪽으로 도세요."], ["Take bus number five.", "5번 버스를 타세요."], ["Get off at the park.", "공원에서 내리세요."]],
        words: [["go straight", "곧장 가다"], ["turn left", "왼쪽으로 돌다"], ["turn right", "오른쪽으로 돌다"], ["block", "블록, 구역"], ["corner", "모퉁이"], ["take", "(교통수단을) 타다"], ["get off", "내리다"]]
      },
      {
        title: "도착할 곳의 위치",
        desc: ["on your left나 right는 당신이 가는 방향에서 왼쪽이나 오른쪽이라는 뜻이에요.", "next to는 바로 옆, across from은 맞은편이에요.", "between 뒤에는 and로 이어진 두 장소가 나와요."],
        ex: [["The bank is on your right.", "은행은 오른쪽에 있어요."], ["The library is next to the hospital.", "도서관은 병원 옆에 있어요."], ["It's across from the flower shop.", "꽃집 맞은편에 있어요."], ["It's between the bank and the park.", "은행과 공원 사이에 있어요."]],
        words: [["on your left", "왼쪽에"], ["on your right", "오른쪽에"], ["next to", "~ 옆에"], ["across from", "~ 맞은편에"], ["between A and B", "A와 B 사이에"], ["in front of", "~ 앞에"]]
      }
    ],
    "14": [
      {
        title: "전화 시작하기",
        desc: ["전화에서 자신을 소개할 때 This is 뒤에 이름을 말해요.", "통화하고 싶은 사람은 May I speak to 뒤에 말해요.", "상대가 아는 친구라면 인사한 뒤 바로 용건을 말할 수도 있어요."],
        ex: [["Hello, this is Jisu.", "여보세요, 지수예요."], ["May I speak to Ben, please?", "벤과 통화할 수 있을까요?"], ["Hi, Jisu. This is Ben.", "안녕, 지수. 나 벤이야."]]
      },
      {
        title: "부탁과 질문에서 용건 찾기",
        desc: ["전화한 목적을 바로 말할 때 I'm calling to 뒤에 동사 원형을 붙여요.", "Can you do me a favor?가 들리면 그 다음에 나오는 구체적인 부탁을 들어요.", "Do you know 뒤에 나오는 말은 상대가 알고 싶어 하는 정보예요."],
        ex: [["I'm calling to ask about the game.", "경기에 대해 물어보려고 전화했어요."], ["Can you do me a favor?", "부탁 하나 들어줄래요?"], ["Can I borrow your bike?", "자전거를 빌려도 돼요?"], ["Do you know Amy's number?", "에이미의 전화번호를 알아요?"]]
      },
      {
        title: "초대 전화에 답하기",
        desc: ["전화에서 What about 뒤에 동작의 -ing 형태를 붙이면 함께할 일을 제안할 수 있어요.", "받아들일 때는 Sounds good.이나 Sure.라고 답해요.", "가기 어렵다면 I'd love to, but 뒤에 이유를 말할 수 있어요."],
        ex: [["What about making pizza together?", "함께 피자를 만드는 건 어때요?"], ["Sounds good. What time?", "좋아요. 몇 시에 할까요?"], ["I'd love to, but I work tonight.", "그러고 싶지만 오늘 밤에 일이 있어요."]],
        tip: "전화한 목적을 고를 때는 인사보다 상대에게 무엇을 부탁하거나 제안했는지 살펴요."
      }
    ],
    "15": [
      {
        title: "왜 그런 상태예요?",
        desc: ["기분이나 상태의 이유를 물을 때 Why 다음에 be동사를 써요.", "지금 상태에는 am, is, are를 쓰고 지난 상태에는 was, were를 써요.", "그 뒤에 누구의 어떤 상태인지 말해요."],
        pattern: "Why + be동사 + 주어 + 상태?",
        ex: [["Why are you so quiet today?", "오늘은 왜 그렇게 조용해요?"], ["Why is Jisu worried?", "지수는 왜 걱정해요?"], ["Why was Tom tired yesterday?", "톰은 어제 왜 피곤했어요?"]]
      },
      {
        title: "왜 그 행동을 해요?",
        desc: ["행동의 이유를 물을 때 Why 뒤에 do, does, did를 써요.", "현재의 he나 she에는 does를, you나 they에는 do를 써요.", "지난 행동은 did로 물어요. do, does, did 뒤에 나오는 행동은 동사 원형으로 말해요."],
        ex: [["Why do you walk to work?", "왜 직장까지 걸어가요?"], ["Why does Emma like puzzles?", "엠마는 왜 퍼즐을 좋아해요?"], ["Why did you close the window?", "왜 창문을 닫았어요?"]]
      },
      {
        title: "Because로 이유 말하기",
        desc: ["이유를 말할 때 because를 써요.", "Because 뒤에 누가 무엇을 했는지 또는 어떤 상태인지 말해요.", "대화에서는 Because로 바로 대답해도 자연스러워요."],
        pattern: "Because + 주어 + 동사.",
        ex: [["Because the room is cold.", "방이 춥기 때문이에요."], ["Because she likes a good puzzle.", "엠마는 재미있는 퍼즐을 좋아하거든요."], ["I walk because the office is near.", "직장이 가까워서 걸어가요."]],
        words: [["because", "~ 때문에"], ["so", "그래서"], ["cold", "추운"], ["near", "가까운"], ["far", "먼"]]
      }
    ],
    "16": [
      {
        title: "좋아하는지 묻기",
        desc: ["Do you like 뒤에 음식이나 운동처럼 좋아하는지 알고 싶은 것을 넣어요.", "좋아하면 Yes, I do.로, 좋아하지 않으면 No, I don't.로 답해요."],
        ex: [["Do you like grapes?", "포도를 좋아해요?"], ["Yes, I do.", "네, 좋아해요."], ["Do you like running?", "달리기를 좋아해요?"], ["No, I don't.", "아니요, 좋아하지 않아요."]],
        words: [["love", "아주 좋아하다"], ["like", "좋아하다"], ["don't like", "좋아하지 않다"], ["hate", "싫어하다"], ["grapes", "포도"], ["running", "달리기"]]
      },
      {
        title: "관심이 있는지 묻기",
        desc: ["관심이 있는지 물을 때 Are you interested in으로 시작해요.", "in 뒤에는 대상 이름이나 -ing로 끝나는 활동을 넣어요.", "Are you로 물었으니 짧은 답은 Yes, I am.이나 No, I'm not.이에요."],
        ex: [["Are you interested in art?", "미술에 관심이 있어요?"], ["Yes, I am.", "네, 관심 있어요."], ["I'm interested in taking photos.", "사진 찍는 데 관심이 있어요."]]
      },
      {
        title: "가장 좋아하는 것은?",
        desc: ["좋아하는 종류를 물을 때 What sport do you like?처럼 What 뒤에 종류를 알려 주는 말을 넣어요.", "가장 좋아하는 하나를 물을 때는 favorite를 써요.", "답은 My favorite 뒤에 종류를, is 뒤에 가장 좋아하는 것을 말해요."],
        ex: [["What fruit do you like?", "어떤 과일을 좋아해요?"], ["I like mangoes.", "망고를 좋아해요."], ["What's your favorite season?", "가장 좋아하는 계절은 뭐예요?"], ["My favorite season is winter.", "제가 가장 좋아하는 계절은 겨울이에요."]],
        words: [["badminton", "배드민턴"], ["strawberry", "딸기"], ["spring", "봄"], ["summer", "여름"], ["fall", "가을"], ["winter", "겨울"], ["science", "과학"], ["art", "미술"], ["social studies", "사회"]]
      }
    ],
    "17": [
      {
        title: "안에, 위에, 아래에",
        desc: ["어디 있는지 물을 때 하나면 Where is, 여럿이면 Where are를 써요.", "답할 때 하나는 It's로, 여럿은 They're로 받을 수 있어요.", "in은 안에, on은 표면에 닿아 있는 상태, under는 아래에 있다는 뜻이에요."],
        ex: [["Where are my gloves?", "내 장갑은 어디 있어요?"], ["They're in the drawer.", "서랍 안에 있어요."], ["The map is on the wall.", "지도는 벽에 붙어 있어요."], ["My hat is under the chair.", "내 모자는 의자 아래에 있어요."]],
        words: [["in", "~ 안에"], ["on", "~ 위에(닿아서)"], ["under", "~ 아래에"], ["drawer", "서랍"], ["wall", "벽"], ["chair", "의자"]]
      },
      {
        title: "옆, 뒤, 앞, 사이",
        desc: ["next to는 바로 옆에, behind는 뒤에 있다는 뜻이에요.", "in front of는 앞에 있다는 뜻이에요.", "between 뒤에 기준이 되는 두 대상을 and로 이어 말해요."],
        ex: [["The lamp is next to the sofa.", "램프는 소파 옆에 있어요."], ["The cat is behind the curtain.", "고양이는 커튼 뒤에 있어요."], ["Ben is in front of the gate.", "벤은 대문 앞에 있어요."], ["Amy sits between Mina and Tom.", "에이미는 미나와 톰 사이에 앉아요."]],
        words: [["next to", "~ 옆에"], ["behind", "~ 뒤에"], ["in front of", "~ 앞에"], ["between", "~ 사이에"], ["near", "~ 가까이에"]]
      },
      {
        title: "어디에 무엇이 있어요",
        desc: ["어떤 곳에 무엇이 있다고 소개할 때 There is나 There are로 시작해요.", "뒤에 오는 것이 하나면 is, 여럿이면 are를 써요.", "장소를 말할 때 in은 구역이나 공간 안을, at은 집 같은 지점을 나타낼 수 있어요.", "버스에 타고 있다는 말에는 on을 써요."],
        ex: [["There is a bench by the gate.", "대문 옆에 벤치가 하나 있어요."], ["There are two cups in the sink.", "싱크대 안에 컵이 두 개 있어요."], ["Jisu is at home.", "지수는 집에 있어요."], ["Yuna is on the bus.", "유나는 버스를 타고 있어요."]],
        words: [["in the city", "도시 안에"], ["at home", "집에"], ["at school", "학교에"], ["on the bus", "버스에 타고"]]
      },
      {
        title: "시각은 at, 요일은 on",
        desc: ["시각을 꼭 집어 말할 때 at을 써요. 정오는 at noon, 밤은 at night라고 해요.", "요일이나 날짜 앞에는 on을 써요.", "월, 계절, 연도나 아침처럼 하루의 넓은 시간대 앞에는 in을 써요."],
        ex: [["The shop opens at nine.", "가게는 9시에 문을 열어요."], ["We meet on Wednesdays.", "우리는 수요일마다 만나요."], ["My trip starts on July 8th.", "제 여행은 7월 8일에 시작해요."], ["I walk in the morning.", "아침에 걸어요."]],
        words: [["at noon", "정오에"], ["at night", "밤에"], ["on Monday", "월요일에"], ["in June", "6월에"], ["in winter", "겨울에"], ["in 2027", "2027년에"]]
      }
    ],
    "18": [
      {
        title: "두 대상을 비교해요",
        desc: ["어느 쪽이 더 크거나 빠른지 말할 때 비교급을 써요.", "많은 짧은 형용사는 뒤에 -er를 붙여요.", "than 뒤에 비교하는 다른 쪽을 넣어요."],
        pattern: "주어 + be동사 + 비교급 + than + 비교 대상",
        ex: [["This cup is smaller than that one.", "이 컵은 저 컵보다 작아요."], ["My bike is faster than yours.", "내 자전거는 네 자전거보다 빨라요."], ["Leo is taller than Ben.", "레오는 벤보다 키가 커요."]],
        words: [["tall → taller", "키가 큰 → 더 큰"], ["small → smaller", "작은 → 더 작은"], ["fast → faster", "빠른 → 더 빠른"], ["old → older", "나이 든 → 더 나이 든"], ["long → longer", "긴 → 더 긴"], ["cheap → cheaper", "싼 → 더 싼"]]
      },
      {
        title: "더 ~한, 가장 ~한",
        desc: ["여럿 중 가장 ~하다고 할 때 짧은 형용사에는 보통 -est를 붙이고 앞에 the를 써요.", "nice처럼 e로 끝나면 비교급에 -r, 최상급에 -st만 붙여요.", "big처럼 한 음절이고 짧은 모음 하나와 자음 하나로 끝나면 보통 끝 자음을 한 번 더 써요.", "happy처럼 자음과 y로 끝나는 짧은 형용사는 y를 i로 바꾸고 -er나 -est를 붙여요."],
        ex: [["Your room is nicer than mine.", "네 방은 내 방보다 더 좋아요."], ["This is the biggest cookie.", "이게 가장 큰 쿠키예요."], ["Today is the hottest day this week.", "오늘은 이번 주에 가장 더운 날이에요."], ["Amy looks happier today.", "에이미는 오늘 더 행복해 보여요."]],
        words: [["nice → nicer → nicest", "좋은 → 더 좋은 → 가장 좋은"], ["big → bigger → biggest", "큰 → 더 큰 → 가장 큰"], ["hot → hotter → hottest", "더운 → 더 더운 → 가장 더운"], ["happy → happier → happiest", "행복한 → 더 행복한 → 가장 행복한"]]
      },
      {
        title: "긴 낱말 앞의 more와 most",
        desc: ["expensive처럼 소리 덩어리가 셋 이상인 형용사에는 보통 more나 most를 앞에 써요.", "둘을 비교할 때는 more, 여럿 중 가장 ~할 때는 the most를 써요.", "이때 형용사의 모양은 그대로 써요."],
        ex: [["This coat is more expensive than mine.", "이 코트는 내 것보다 더 비싸요."], ["This book is more interesting than that one.", "이 책은 저 책보다 더 재미있어요."], ["This is the most beautiful flower here.", "이게 여기서 가장 아름다운 꽃이에요."]],
        words: [["expensive", "비싼"], ["interesting", "재미있는"], ["beautiful", "아름다운"], ["difficult", "어려운"], ["popular", "인기 있는"], ["important", "중요한"]]
      },
      {
        title: "모양이 달라지는 비교 표현",
        desc: ["good은 더 좋다는 뜻의 better, 가장 좋다는 뜻의 best로 바뀌어요.", "bad는 worse와 worst로 바뀌어요.", "양이나 수를 비교할 때도 more, most, less, least처럼 모양이 바뀌는 말이 있어요."],
        ex: [["These shoes are better than my old ones.", "이 신발은 내 낡은 신발보다 더 좋아요."], ["This is the best seat.", "여기가 가장 좋은 자리예요."], ["Tom has more cards than Leo.", "톰은 레오보다 카드가 더 많아요."], ["I need less sugar.", "설탕을 덜 넣어야 해요."]],
        words: [["good / well → better → best", "좋은 / 잘 → 더 좋은 / 더 잘 → 가장 좋은 / 가장 잘"], ["bad → worse → worst", "나쁜 → 더 나쁜 → 가장 나쁜"], ["many / much → more → most", "많은 → 더 많은 → 가장 많은"], ["little → less → least", "적은 양 → 더 적은 양 → 가장 적은 양"]]
      }
    ],
    "19": [
      {
        title: "흐름에서 벗어난 문장",
        desc: ["먼저 글 앞부분을 읽고 무엇을 이야기하는지 정리해요.", "다음으로 각 문장이 그 이야기를 이어 가는지 확인해요.", "아래에서 샌드위치를 만드는 일과 관계가 적은 세 번째 문장을 빼고 읽어 봐요."],
        ex: [["I make a cheese sandwich.", "나는 치즈 샌드위치를 만들어요."], ["I put cheese on the bread.", "빵 위에 치즈를 얹어요."], ["My shoes are by the door.", "내 신발은 문 옆에 있어요."], ["I cut the sandwich in half.", "샌드위치를 반으로 잘라요."]]
      },
      {
        title: "순서와 문장이 들어갈 자리",
        desc: ["First를 찾아 무엇을 먼저 하는지 확인해요.", "Next나 Then이 붙은 행동을 뒤에 놓고, Finally가 나오면 마지막에 놓아요.", "문장을 끼워 넣을 때는 it이나 this가 가리키는 것이 앞에 있는지 살펴요.", "그 자리에 문장을 넣고 앞뒤가 자연스럽게 이어지는지 읽어 봐요."],
        ex: [["First, I get an apple.", "먼저 사과 하나를 가져와요."], ["Next, I wash it.", "그다음에 그 사과를 씻어요."], ["Then, I cut it.", "그러고 나서 사과를 잘라요."], ["Finally, I put it on a plate.", "마지막으로 사과를 접시에 올려요."]],
        words: [["first", "먼저"], ["next", "그다음에"], ["then", "그러고 나서"], ["finally", "마지막으로"], ["lastly", "마지막으로"]]
      },
      {
        title: "빈칸 앞뒤를 연결하기",
        desc: ["빈칸에 낱말을 넣을 때 먼저 반복되는 말이나 여러 예를 묶어 주는 말을 찾아요.", "연결어 빈칸이면 앞뒤가 같은 쪽으로 이어지는지, 반대되는지 살펴요.", "and는 내용을 더하고, but은 다른 방향의 내용을 이어 줘요.", "so 뒤에는 결과가, because 뒤에는 이유가 와요."],
        ex: [["I cut paper and fold it.", "종이를 자르고 접어요."], ["I like milk, but Leo likes juice.", "저는 우유를 좋아하지만 레오는 주스를 좋아해요."], ["It's cold, so I wear a coat.", "추워서 외투를 입어요."], ["I smile because I see my friend.", "친구가 보여서 미소를 지어요."]]
      },
      {
        title: "글 뒤에 이어질 내용",
        desc: ["먼저 글 전체가 무엇에 관한 것인지 확인해요.", "마지막 문장에서 새로 소개하려는 대상이나 행동에 밑줄을 그어요.", "아래 글의 끝처럼 무언가를 보여 주겠다고 하면 그 대상의 예를 설명하는 내용이 이어질 수 있어요."],
        ex: [["We make toys from old boxes.", "우리는 헌 상자로 장난감을 만들어요."], ["Some toys have wheels.", "어떤 장난감에는 바퀴가 있어요."], ["Here is one toy we made.", "여기 우리가 만든 장난감 하나가 있어요."], ["It's a little bus.", "작은 버스예요."]]
      }
    ],
    "20": [
      {
        title: "필요한 정보부터 찾아요",
        desc: ["먼저 문제에서 누구에 대해 무엇을 묻는지 확인해요.", "언제를 물으면 요일과 시각을, 어디를 물으면 장소를 찾아요.", "찾은 문장을 끝까지 읽고 같은 사람이나 행사에 관한 정보인지 확인해요."],
        ex: [["Mina has a lesson on Tuesday.", "미나는 화요일에 수업이 있어요."], ["Her lesson starts at four.", "미나의 수업은 4시에 시작해요."], ["Ben has a lesson at five.", "벤은 5시에 수업이 있어요."]]
      },
      {
        title: "나온 정보와 빠진 정보",
        desc: ["‘글에 나오지 않은 것’을 찾는 문제인지 먼저 확인해요.", "보기마다 글에 근거가 있는지 찾아요. 뜻이 같으면 표현이 달라도 같은 정보예요.", "근거를 찾은 보기를 지우고, 글에서 찾을 수 없는 정보를 골라요."],
        ex: [["Jisu has a blue bike.", "지수는 파란 자전거가 있어요."], ["She rides it to the store.", "지수는 자전거를 타고 가게에 가요."], ["Her sister rides with her.", "지수의 자매도 함께 자전거를 타요."]],
        tip: "이 글에는 자전거의 색과 타고 가는 곳이 있지만 가격은 나오지 않아요."
      },
      {
        title: "보기와 글이 일치할까요?",
        desc: ["문제에서 일치하는 것을 고르는지, 일치하지 않는 것을 고르는지 확인해요.", "보기마다 근거 문장을 찾아 사람, 시간, 숫자와 행동을 맞춰 봐요.", "don't나 only가 뜻을 바꾸는지, will이 앞으로 할 일을 나타내는지 살펴요."],
        ex: [["Amy reads only on weekends.", "에이미는 주말에만 책을 읽어요."], ["She doesn't read before breakfast.", "에이미는 아침 식사 전에 책을 읽지 않아요."], ["She will read two books this weekend.", "에이미는 이번 주말에 책 두 권을 읽을 거예요."]]
      },
      {
        title: "표와 그래프의 숫자",
        desc: ["먼저 제목을 읽고 숫자가 사람 수인지 횟수인지 확인해요.", "표는 같은 줄과 칸을, 그래프는 해당 막대와 눈금을 맞춰 숫자를 읽어요.", "more나 fewer가 나오면 어느 쪽 수가 더 크거나 작은지 확인해요."],
        ex: [["Six students walk to the park.", "학생 여섯 명은 공원에 걸어가요."], ["Four students go by bike.", "학생 네 명은 자전거로 가요."], ["More students walk than ride bikes.", "자전거를 타는 학생보다 걷는 학생이 더 많아요."]],
        words: [["once", "한 번"], ["twice", "두 번"], ["three times", "세 번"], ["more", "더 많은"], ["fewer", "더 적은"]]
      }
    ],
    "21": [
      {
        title: "글 전체에 어울리는 제목",
        desc: ["먼저 첫 문장을 읽고 누구나 무엇을 소개하는지 찾아요.", "나머지 문장들이 그 대상에 관해 어떤 이야기를 더하는지 살펴요.", "아래 글에서 장난감 하나보다 벼룩시장 전체를 담는 제목을 생각해 봐요."],
        ex: [["We have a flea market on Sunday.", "일요일에 벼룩시장을 열어요."], ["Mina sells her old toys.", "미나는 쓰던 장난감을 팔아요."], ["I bring some cups to sell.", "나는 팔 컵을 좀 가져와요."]],
        tip: "제목을 고를 때 보기 하나가 글의 여러 문장을 함께 담는지 확인해요."
      },
      {
        title: "빈칸에 들어갈 핵심 낱말",
        desc: ["빈칸이 있는 문장만 보고 고르기 전에 글의 나머지 부분을 읽어요.", "여러 번 나오거나 서로 비슷한 예에 표시해요.", "아래의 피아노, 기타, 북을 모두 묶어 주는 말로 악기를 떠올릴 수 있어요."],
        ex: [["Mina plays the piano.", "미나는 피아노를 연주해요."], ["Ben plays the guitar.", "벤은 기타를 쳐요."], ["I play the drums.", "나는 드럼을 쳐요."]],
        words: [["piano", "피아노"], ["guitar", "기타"], ["drums", "드럼"], ["instrument", "악기"]]
      },
      {
        title: "주제와 글쓴이의 생각",
        desc: ["글에서 반복해서 다루는 대상이나 일을 찾아 주제를 짚어요.", "글쓴이가 그 주제에 관해 꼭 전하려는 말을 한 문장으로 정리해요.", "should처럼 권하는 말이 나오면 무엇을 왜 권하는지 이어서 읽어요."],
        ex: [["We use many paper cups.", "우리는 종이컵을 많이 써요."], ["We throw them away after lunch.", "우리는 점심을 먹고 종이컵을 버려요."], ["We should bring our own cups.", "우리는 각자 컵을 가져오는 게 좋겠어요."]]
      },
      {
        title: "글의 종류와 쓴 목적",
        desc: ["먼저 날짜, 인사말, 행사 이름처럼 글의 겉모양을 살펴요.", "하루를 돌아보면 일기, 받는 사람에게 말을 건네면 편지, 시간과 장소를 알려 주면 안내문일 수 있어요.", "끝까지 읽고 알려 주려는지, 초대하려는지, 경험을 기록하려는지 확인해요."],
        ex: [["Dear Emma, please come to my party.", "엠마에게, 제 파티에 와 주세요."], ["Today, I made my first kite.", "오늘 처음으로 연을 만들었어요."], ["The film starts at six in Room Two.", "영화는 2번 방에서 6시에 시작해요."]],
        words: [["letter", "편지"], ["diary", "일기"], ["notice", "안내문"], ["invitation", "초대장"]]
      }
    ],
    "22": [
      {
        title: "it과 they의 짝 찾기",
        desc: ["먼저 밑줄 친 말보다 앞에서 나온 대상을 찾아요.", "it이면 보통 사물이나 동물 하나를, they이면 글에서 여러 사람이나 물건을 후보로 살펴요.", "후보를 넣어 읽어 보고 행동이나 상태가 말이 되는지 확인해요."],
        ex: [["I have two socks and a scarf.", "양말 두 짝과 목도리 하나가 있어요."], ["They are both wet.", "양말 두 짝이 모두 젖었어요."], ["It is dry.", "목도리는 말라 있어요."]],
        tip: "가장 가까운 낱말부터 살펴도 돼요. 마지막에는 수와 뜻을 모두 맞춰 봐요."
      },
      {
        title: "he와 she는 누구일까요?",
        desc: ["he나 she가 나오면 앞에 이름을 댄 사람을 찾아요.", "후보가 둘이라면 누가 그 행동을 했는지 앞뒤 문장에서 단서를 찾아요.", "him이나 her로 모양이 달라져도 같은 사람을 가리킬 수 있어요."],
        ex: [["Tom gives Mina a red balloon.", "톰은 미나에게 빨간 풍선을 줘요."], ["She holds it with both hands.", "미나는 두 손으로 풍선을 잡아요."], ["He gets a blue one for himself.", "톰은 자기가 가질 파란 풍선을 가져와요."]],
        words: [["he", "그는"], ["she", "그녀는"], ["him", "그를, 그에게"], ["her", "그녀를, 그녀에게, 그녀의"]]
      },
      {
        title: "this가 받는 앞의 내용",
        desc: ["this는 앞에서 보여 주거나 말한 대상 하나를 가리킬 수 있어요.", "앞 문장에서 한 행동이나 일 전체를 받을 수도 있어요.", "아래 마지막 문장의 This 자리에 ‘레오가 상자를 옮기는 것을 도와준 일’을 넣어 뜻이 통하는지 확인해요."],
        ex: [["Yuna has a heavy box.", "유나에게 무거운 상자가 있어요."], ["Leo helps her carry it.", "레오는 유나가 상자를 옮기는 것을 도와줘요."], ["This makes Yuna smile.", "레오가 도와줘서 유나는 웃어요."]]
      },
      {
        title: "가리키는 대상이 다른 하나",
        desc: ["밑줄 친 말마다 가리키는 대상을 옆에 적어요.", "같은 말이라도 문장에 따라 가리키는 대상이 달라져요.", "아래에서 첫 it과 마지막 it 자리에 각각 맞는 물건을 넣은 뒤 대상을 비교해요."],
        ex: [["Ben finds a kite.", "벤은 연을 찾아요."], ["He puts it on the table.", "벤은 연을 탁자 위에 놓아요."], ["The table is old.", "탁자는 오래됐어요."], ["It has one short leg.", "탁자에는 짧은 다리가 하나 있어요."]]
      }
    ]
  };

  if (typeof module !== "undefined" && module.exports) module.exports = P;
  else root.BB_POINTS = P;
})(globalThis);
