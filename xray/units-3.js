window.SX_UNITS = window.SX_UNITS || [];
window.SX_UNITS.push(
  {
    id: "2-1", stage: 2, title: "품사 vs 문장성분: 종류와 역할",
    en: "Parts of Speech vs. Sentence Roles", level: "중1", icon: "🏷️",
    goal: "낱말의 종류와 문장 속 역할을 따로 말할 수 있어요.",
    cards: [
      {
        title: "낱말의 이름표와 맡은 역할",
        desc: [
          "품사는 낱말이 어떤 종류인지 알려 주는 이름표예요.",
          "문장성분은 그 낱말이나 낱말 덩어리가 문장에서 맡은 역할이에요.",
          "학생이라는 이름표를 가진 친구가 모둠에서 발표를 맡듯, 낱말에도 이름표와 역할이 함께 있어요."
        ],
        ex: [{ en: "Mina reads books.", ko: "미나는 책을 읽어요.", mark: [[0, 0, "명사"], [1, 1, "동사"], [2, 2, "명사"]] }],
        diagram: { type: "pos", words: [["Mina", "명사"], ["reads", "동사"], ["books", "명사"]] }
      },
      {
        title: "같은 낱말이 다른 역할을 해요",
        desc: [
          "첫 문장에서 birds는 씨앗을 먹는 주어예요.",
          "둘째 문장에서 birds는 고양이가 지켜보는 대상인 목적어예요.",
          "한국어로 ‘새들이’와 ‘새들을’이라고 할 때처럼, 가리키는 것은 새로 같고 맡은 일이 달라져요."
        ],
        ex: [
          { en: "Birds eat seeds.", ko: "새들이 씨앗을 먹어요.", mark: [[0, 0, "주어"]] },
          { en: "Cats watch birds.", ko: "고양이들이 새들을 지켜봐요.", mark: [[2, 2, "목적어"]] }
        ],
        diagram: { type: "blocks", parts: [["Cats", "주어"], ["watch", "동사"], ["birds.", "목적어"]] }
      },
      {
        title: "두 종류가 같은 역할을 해요",
        desc: [
          "Emma는 이름을 나타내는 명사예요. She는 이름 대신 쓰는 대명사예요.",
          "두 문장 모두 ‘누가 웃어요?’라고 물으면 맨 앞 칸이 답해요.",
          "한국어의 ‘엠마가’와 ‘그 애가’처럼, 종류가 달라도 같은 주어 자리에 설 수 있어요."
        ],
        ex: [
          { en: "Emma smiles.", ko: "엠마가 웃어요.", mark: [[0, 0, "주어"]] },
          { en: "She smiles.", ko: "그 애가 웃어요.", mark: [[0, 0, "주어"]] }
        ],
        diagram: {
          type: "table", head: ["낱말", "종류", "역할"],
          rows: [["Emma", "명사", "주어"], ["She", "대명사", "주어"]]
        }
      },
      {
        title: "문장을 기차 칸으로 나눠요",
        desc: [
          "주어 칸은 문장이 누구 또는 무엇에 대해 말하는지 알려 줘요. 동사 칸은 움직임이나 상태를 나타내요.",
          "목적어 칸은 동작의 대상을 담아요. ‘톰이 책을 읽어요’의 ‘책을’이 그런 역할을 해요.",
          "보어는 주어나 목적어를 설명하고, 수식어는 때나 장소 같은 정보를 더해 줘요.",
          "기차 한 칸에 the bus나 at home처럼 낱말이 여러 개 들어갈 수도 있어요."
        ],
        ex: [
          { en: "Jisu reads books at home.", ko: "지수는 집에서 책을 읽어요.", mark: [[0, 0, "주어"], [1, 1, "동사"], [2, 2, "목적어"], [3, 4, "수식어"]] },
          { en: "The bus is red.", ko: "그 버스는 빨간색이에요.", mark: [[0, 1, "주어"], [2, 2, "동사"], [3, 3, "보어"]] }
        ],
        diagram: { type: "blocks", parts: [["Jisu", "주어"], ["reads", "동사"], ["books", "목적어"], ["at home.", "수식어"]] }
      },
      {
        title: "질문을 보고 이름표를 골라요",
        desc: [
          "‘어떤 종류예요?’라는 질문에는 명사, 대명사, 형용사 같은 품사 이름으로 답해요.",
          "‘무슨 역할을 해요?’라는 질문에는 주어, 목적어 같은 문장성분 이름으로 답해요.",
          "walks처럼 움직임을 나타내는 낱말은 품사 이름도 동사이고, 문장에서 맡는 역할 이름도 동사예요."
        ],
        ex: [{ en: "Tom walks.", ko: "톰이 걸어요.", mark: [[0, 0, "주어"], [1, 1, "동사"]] }],
        diagram: {
          type: "table", head: ["질문", "Tom", "walks"],
          rows: [["어떤 종류예요?", "명사", "동사"], ["무슨 역할을 해요?", "주어", "동사"]]
        }
      }
    ],
    practice: [
      {
        t: "mc", k: "밑줄 친 낱말의 품사를 골라요.", q: "Mina reads <u>books</u>.",
        o: ["명사", "대명사", "형용사", "동사"],
        ex: "books는 물건인 ‘책들’의 이름을 나타내는 명사예요."
      },
      {
        t: "tag", k: "밑줄 친 칸에 문장 속 역할을 붙여요.", s: "Tom finds shells.",
        ask: [[0, 0, "주어"], [1, 1, "동사"], [2, 2, "목적어"]],
        opts: ["주어", "동사", "목적어", "보어"],
        ex: "Tom은 찾는 사람, finds는 하는 일, shells는 찾는 대상이에요."
      },
      {
        t: "span", k: "무엇이 멈추는지 알려 주는 주어 칸의 첫 낱말과 끝 낱말을 눌러요.",
        s: "The train stops here.", a: [0, 1],
        ex: "멈추는 것은 ‘그 기차’예요. The train을 함께 골라요."
      },
      {
        t: "sort", k: "밑줄 친 낱말이 문장에서 맡은 역할에 따라 나눠요.", bins: ["주어", "목적어"],
        items: [
          ["<u>Dogs</u> eat rice.", "주어"], ["Emma feeds <u>dogs</u>.", "목적어"],
          ["Tom draws <u>fish</u>.", "목적어"], ["<u>Fish</u> swim.", "주어"],
          ["<u>Jisu</u> likes music.", "주어"], ["Mina helps <u>Jisu</u>.", "목적어"]
        ],
        ex: "누가 또는 무엇이 동작을 하는지 말해 주면 주어예요. 동작의 대상이면 목적어예요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 꼬리표를 붙여요.", s: "We read comics.",
        ask: [[0, 0, "대명사"], [1, 1, "동사"], [2, 2, "명사"]],
        opts: ["명사", "대명사", "동사", "형용사"],
        ex: "We는 사람들의 이름을 대신하고, read는 움직임을 나타내요. comics는 ‘만화책’이라는 물건의 이름이에요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.",
        q: "Cats sleep.과 We feed cats.에서 cats의 품사는 둘 다 명사예요.", a: true,
        ex: "두 문장 모두 cats가 고양이들을 가리켜요. 문장 속에서는 첫 번째가 주어, 두 번째가 목적어예요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "밑줄 친 낱말의 품사를 골라요.", q: "The <u>bell</u> rings.",
        o: ["명사", "대명사", "형용사", "동사"],
        ex: "bell은 물건인 ‘종’의 이름을 나타내는 명사예요."
      },
      {
        t: "mc", k: "밑줄 친 낱말의 문장 속 역할을 골라요.", q: "<u>Emma</u> draws stars.",
        o: ["주어", "목적어", "수식어", "보어"],
        ex: "‘누가 별을 그려요?’라고 물으면 Emma가 답이 되므로 Emma는 주어예요."
      },
      {
        t: "mc", k: "밑줄 친 낱말의 품사와 문장성분을 순서대로 골라요.", q: "<u>Dogs</u> chase balls.",
        o: ["명사 · 주어", "명사 · 목적어", "대명사 · 주어", "동사 · 목적어"],
        ex: "Dogs는 동물 이름을 나타내는 명사예요. 공을 쫓는 것이 개들이므로 이 문장에서는 주어예요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 꼬리표를 붙여요.", s: "She paints pictures.",
        ask: [[0, 0, "대명사"], [1, 1, "동사"], [2, 2, "명사"]],
        opts: ["명사", "대명사", "동사", "형용사"],
        ex: "She는 이름 대신 쓰고, paints는 그림을 그리는 동작을 나타내요. pictures는 ‘그림들’의 이름이에요."
      },
      {
        t: "tag", k: "밑줄 친 칸에 문장 속 역할을 붙여요.", s: "Jisu opens the window.",
        ask: [[0, 0, "주어"], [1, 1, "동사"], [2, 3, "목적어"]],
        opts: ["주어", "동사", "목적어", "수식어"],
        ex: "Jisu는 여는 사람, opens는 하는 일, the window는 여는 대상이에요."
      },
      {
        t: "tag", k: "밑줄 친 두 칸에 문장 속 역할을 붙여요.", s: "My dog likes carrots.",
        ask: [[0, 1, "주어"], [3, 3, "목적어"]],
        opts: ["주어", "동사", "목적어", "보어"],
        ex: "My dog는 좋아하는 쪽인 주어예요. carrots는 그 개가 좋아하는 대상인 목적어예요."
      },
      {
        t: "span", k: "무엇에게 먹이를 주는지 알려 주는 목적어 칸 전체를 골라요.",
        s: "I feed the little birds.", a: [2, 4],
        ex: "먹이를 받는 대상은 ‘그 작은 새들’이에요. the부터 birds.까지가 한 칸이에요."
      },
      {
        t: "span", k: "무엇이 멈추는지 알려 주는 주어 칸 전체를 골라요.",
        s: "Three buses stop here.", a: [0, 1],
        ex: "멈추는 것은 ‘버스 세 대’예요. Three buses를 함께 골라요."
      },
      {
        t: "sort", k: "밑줄 친 덩어리를 문장 속 역할에 따라 나눠요.", bins: ["주어", "목적어"],
        items: [
          ["<u>My cat</u> drinks water.", "주어"], ["Jisu finds <u>my cat</u>.", "목적어"],
          ["Emma needs <u>a pen</u>.", "목적어"], ["<u>The pen</u> is blue.", "주어"],
          ["<u>The bus</u> stops.", "주어"], ["Tom sees <u>the bus</u>.", "목적어"]
        ],
        ex: "주어는 문장이 누구 또는 무엇에 대해 말하는지 알려 줘요. 목적어는 찾거나 보거나 필요로 하는 대상이에요."
      },
      {
        t: "order", k: "주어, 동사, 목적어 순서로 문장을 만들어요.",
        ko: "우리는 간식을 나눠 먹어요.", a: "We share snacks.",
        ex: "We는 나누는 사람, share는 하는 일, snacks는 나누는 대상이에요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.",
        q: "Tom reads comics.에서 comics는 명사이므로 문장 속에서도 주어예요.", a: false,
        ex: "comics의 품사는 명사예요. 이 문장에서는 톰이 읽는 대상이므로 목적어예요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.",
        q: "Jisu runs.에서 runs의 품사와 문장성분 이름은 둘 다 ‘동사’예요.", a: true,
        ex: "runs는 동작을 나타내는 종류의 낱말이에요. 문장에서도 지수가 하는 일을 나타내는 동사 칸을 맡아요."
      }
    ]
  },
  {
    id: "2-2", stage: 2, title: "주어와 동사", en: "Subjects and Verbs", level: "중1", icon: "🚂",
    goal: "주어와 동사를 찾고, 긴 주어의 중심 낱말을 고를 수 있어요.",
    cards: [
      {
        title: "누구 또는 무엇의 이야기인가요?",
        desc: [
          "문장이 누구 또는 무엇에 대해 말하는지 찾으면 주어 칸이 보여요.",
          "‘버스가 멈춰요’에서는 ‘무엇이 멈춰요?’의 답인 ‘버스가’가 주어예요.",
          "영어에서는 The bus처럼 ‘그 버스’를 뜻하는 낱말들을 한 칸에 함께 넣어요."
        ],
        ex: [
          { en: "Tom sleeps.", ko: "톰이 자요.", mark: [[0, 0, "주어"], [1, 1, "동사"]] },
          { en: "The bus stops.", ko: "그 버스가 멈춰요.", mark: [[0, 1, "주어"], [2, 2, "동사"]] }
        ],
        diagram: { type: "blocks", parts: [["The bus", "주어"], ["stops.", "동사"]] }
      },
      {
        title: "동사는 움직임과 상태를 말해요",
        desc: [
          "Emma draws stars.에서 draws는 엠마가 하는 일을 나타내는 동사예요.",
          "Emma is tired.에서는 동사 is가 엠마와 피곤한 상태를 이어 줘요.",
          "한국어 ‘엠마는 피곤해요’에는 영어의 is에 꼭 맞는 별도 낱말이 보이지 않아요. 그래서 영어 문장에서는 is를 따로 찾아보면 좋아요."
        ],
        ex: [
          { en: "Emma draws stars.", ko: "엠마는 별을 그려요.", mark: [[1, 1, "동사"]] },
          { en: "Emma is tired.", ko: "엠마는 피곤해요.", mark: [[1, 1, "동사"]] }
        ],
        diagram: { type: "blocks", parts: [["Emma", "주어"], ["is", "동사"], ["tired.", "보어"]] }
      },
      {
        title: "긴 주어는 통째로 한 칸이에요",
        desc: [
          "‘빨간 가방을 든 여자아이가 웃어요’에서 누가 웃는지 묻고 답해 봐요.",
          "영어에서도 ‘빨간 가방을 든 여자아이’를 가리키는 The girl with the red bag이 주어 한 칸이에요.",
          "꾸밈을 잠시 접으면 ‘여자아이’가 남아요. 이 girl이 주어의 중심 낱말이에요."
        ],
        ex: [{ en: "The girl with the red bag smiles.", ko: "빨간 가방을 든 여자아이가 웃어요.", mark: [[0, 5, "주어"], [6, 6, "동사"]] }],
        diagram: { type: "blocks", parts: [["The girl with the red bag", "주어"], ["smiles.", "동사"]] },
        tip: "‘주어 전체’를 물으면 한 칸을 통째로 골라요. ‘중심 낱말 하나’를 물으면 girl만 골라요."
      },
      {
        title: "한 개와 여러 개를 중심 낱말로 확인해요",
        desc: [
          "색연필이 여러 자루 들어 있어도 상자가 한 개면 중심 낱말은 box예요.",
          "영어에서 지금 상태를 말할 때 상자 하나에는 is, 상자 여러 개에는 are가 어울려요.",
          "동사 바로 앞의 crayons만 보고 정하면 헷갈려요. 실제로 무엇이 무거운지 먼저 생각해 봐요."
        ],
        ex: [
          { en: "The box of crayons is heavy.", ko: "색연필이 든 상자 하나가 무거워요.", mark: [[0, 3, "주어"], [4, 4, "동사"]] },
          { en: "The boxes of crayons are heavy.", ko: "색연필이 든 상자 여러 개가 무거워요.", mark: [[0, 3, "주어"], [4, 4, "동사"]] }
        ],
        diagram: {
          type: "table", head: ["주어 전체", "중심 낱말", "동사"],
          rows: [["The box of crayons", "box", "is"], ["The boxes of crayons", "boxes", "are"]]
        }
      },
      {
        title: "때를 말하는 칸이 먼저 올 수 있어요",
        desc: [
          "‘점심 뒤에 미나가 책을 읽어요’에서는 때를 알려 주는 말이 먼저 나와요.",
          "영어도 After lunch를 맨 앞에 놓을 수 있어요. ‘누가 읽어요?’라고 물으면 Mina가 주어라는 게 보여요."
        ],
        ex: [{ en: "After lunch, Mina reads books.", ko: "점심을 먹고 나서 미나가 책을 읽어요.", mark: [[0, 1, "수식어"], [2, 2, "주어"], [3, 3, "동사"], [4, 4, "목적어"]] }],
        diagram: { type: "blocks", parts: [["After lunch,", "수식어"], ["Mina", "주어"], ["reads", "동사"], ["books.", "목적어"]] }
      }
    ],
    practice: [
      {
        t: "tag", k: "주어 칸과 동사 칸에 꼬리표를 붙여요.", s: "The cat sleeps on the sofa.",
        ask: [[0, 1, "주어"], [2, 2, "동사"]], opts: ["주어", "동사", "목적어"],
        ex: "잠을 자는 것은 The cat이에요. sleeps는 고양이가 하는 일을 나타내요."
      },
      {
        t: "span", k: "누가 노래하는지 알려 주는 주어 전체를 골라요.",
        s: "The girl with the blue hat sings.", a: [0, 5],
        ex: "‘파란 모자를 쓴 여자아이’가 노래해요. The부터 hat까지가 주어예요."
      },
      {
        t: "sort", k: "밑줄 친 말이 주어인지 동사인지 나눠요.", bins: ["주어", "동사"],
        items: [
          ["<u>The dog</u> runs.", "주어"], ["The baby <u>sleeps</u>.", "동사"],
          ["<u>My friends</u> laugh.", "주어"], ["Emma <u>is</u> happy.", "동사"],
          ["<u>We</u> read at night.", "주어"], ["The bus <u>stops</u> here.", "동사"]
        ],
        ex: "문장이 누구 또는 무엇에 대해 말하는지 알려 주는 칸이 주어예요. 동사는 움직임을 나타내거나 주어와 상태를 이어 줘요."
      },
      {
        t: "mc", k: "주어의 중심 낱말 하나를 골라요.", q: "The boy in the blue cap runs.",
        o: ["boy", "cap", "blue", "runs"],
        ex: "달리는 사람은 남자아이예요. in the blue cap은 어떤 아이인지 알려 주므로 중심 낱말은 boy예요."
      },
      {
        t: "tag", k: "누구의 이야기인지, 어떤 동사가 쓰였는지 찾아 꼬리표를 붙여요.",
        s: "Before dinner, Jisu is hungry.", ask: [[2, 2, "주어"], [3, 3, "동사"]],
        opts: ["주어", "동사", "보어", "수식어"],
        ex: "배고픈 사람은 Jisu예요. is는 지수와 배고픈 상태를 이어 줘요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.",
        q: "The bag of books is heavy.에서 주어의 중심 낱말은 books예요.", a: false,
        ex: "무거운 것은 책이 담긴 가방이에요. 주어의 중심은 가방을 뜻하는 bag이에요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "주어의 중심 낱말 하나를 골라요.", q: "The bag of apples is heavy.",
        o: ["bag", "apples", "heavy", "The bag of apples"],
        ex: "The bag of apples 전체가 주어예요. 그중 무거운 물건의 이름을 나타내는 bag이 중심이에요."
      },
      {
        t: "mc", k: "이 문장의 동사를 골라요.", q: "Mina is very busy today.",
        o: ["is", "busy", "very", "today"],
        ex: "is는 Mina와 ‘바쁘다’라는 상태를 이어 주는 동사예요."
      },
      {
        t: "mc", k: "각 문장에서 주어가 무엇을 가리키는지 살펴봐요.",
        q: "주어가 물건을 가리키는 문장을 골라요.",
        o: ["The clock ticks.", "My friend smiles.", "Emma draws stars.", "The baby is happy."],
        ex: "똑딱 소리를 내는 것은 시계예요. 그래서 The clock이 물건을 가리키는 주어예요."
      },
      {
        t: "tag", k: "밑줄 친 칸에 주어와 동사 꼬리표를 붙여요.", s: "The long train stops here.",
        ask: [[0, 2, "주어"], [3, 3, "동사"]], opts: ["주어", "동사", "수식어"],
        ex: "멈추는 것은 The long train이에요. stops는 그 기차가 하는 일이에요."
      },
      {
        t: "tag", k: "밑줄 친 칸에 주어와 동사 꼬리표를 붙여요.", s: "After school, Jisu plays chess.",
        ask: [[2, 2, "주어"], [3, 3, "동사"]], opts: ["주어", "동사", "목적어", "수식어"],
        ex: "체스를 두는 사람은 Jisu이고, 하는 일을 알려 주는 말은 plays예요."
      },
      {
        t: "tag", k: "밑줄 친 칸에 주어와 동사 꼬리표를 붙여요.", s: "My little brother likes music.",
        ask: [[0, 2, "주어"], [3, 3, "동사"]], opts: ["주어", "동사", "목적어"],
        ex: "음악을 좋아하는 사람은 My little brother예요. likes는 ‘좋아해요’라는 뜻을 나타내는 동사예요."
      },
      {
        t: "span", k: "문을 여는 사람이 누구인지 알려 주는 주어 전체를 골라요.",
        s: "The boy with the green cap opens the door.", a: [0, 5],
        ex: "문을 여는 사람은 ‘초록 모자를 쓴 남자아이’예요. The부터 cap까지를 함께 골라요."
      },
      {
        t: "span", k: "뭐가 빛나는지 알려 주는 주어 전체를 골라요.",
        s: "At night, the stars in the sky shine.", a: [2, 6],
        ex: "빛나는 것은 ‘하늘에 있는 별들’이에요. the stars in the sky 전체가 주어예요."
      },
      {
        t: "sort", k: "밑줄 친 칸을 주어와 동사로 나눠요.", bins: ["주어", "동사"],
        items: [
          ["<u>The tall tree</u> grows fast.", "주어"], ["The phone <u>rings</u>.", "동사"],
          ["My socks <u>are</u> wet.", "동사"], ["After lunch, <u>Tom</u> walks home.", "주어"],
          ["<u>My little sister</u> sings.", "주어"], ["The birds <u>fly</u> away.", "동사"]
        ],
        ex: "주어는 문장이 이야기하는 사람이나 사물이에요. 동사는 동작을 보여 주거나 주어와 상태를 이어 줘요."
      },
      {
        t: "order", k: "누가 하는 일인지 말하는 주어부터 놓아 문장을 만들어요.",
        ko: "그 애는 그 개에게 먹이를 줘요.", a: "She feeds the dog.",
        ex: "먹이를 주는 사람 She 뒤에 동사 feeds를 놓고, 먹이를 받는 the dog를 이어요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.",
        q: "The girl with the blue bag smiles.에서 smiles 바로 앞에 있는 bag이 주어의 중심 낱말이에요.", a: false,
        ex: "웃는 사람은 여자아이예요. bag은 여자아이가 든 가방을 말하므로 중심 낱말은 girl이에요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.",
        q: "The buses are late.에서 are는 동사예요.", a: true,
        ex: "are는 버스 여러 대를 가리키는 The buses와 ‘늦다’라는 상태를 이어 줘요."
      }
    ]
  },
  {
    id: "2-3", stage: 2, title: "목적어", en: "Objects", level: "중1", icon: "🎯",
    goal: "동작의 대상인 목적어를 찾고, 때나 장소를 더하는 수식어와 구별할 수 있어요.",
    cards: [
      {
        title: "무엇을 열어요?",
        desc: [
          "주어와 동사를 찾았으면 ‘무엇을?’이나 ‘누구를?’이라고 물어봐요.",
          "‘미나가 문을 열어요’에서 미나는 여는 사람이고, 문은 여는 대상이에요.",
          "영어에서는 동작이 닿는 표적 같은 이 대상을 목적어라고 불러요."
        ],
        ex: [{ en: "Mina opens the door.", ko: "미나가 문을 열어요.", mark: [[0, 0, "주어"], [1, 1, "동사"], [2, 3, "목적어"]] }],
        diagram: { type: "blocks", parts: [["Mina", "주어"], ["opens", "동사"], ["the door.", "목적어"]] }
      },
      {
        title: "목적어도 칸 하나에 묶어요",
        desc: [
          "‘짧은 책 두 권을 읽어요’에서 무엇을 읽는지 제대로 답하려면 ‘짧은 책 두 권’을 함께 말해요.",
          "영어에서도 two short books가 통째로 목적어 칸에 들어가요.",
          "them처럼 대상을 대신하는 낱말 하나도 같은 칸을 맡을 수 있어요."
        ],
        ex: [
          { en: "Emma reads two short books.", ko: "엠마는 짧은 책 두 권을 읽어요.", mark: [[2, 4, "목적어"]] },
          { en: "Tom likes them.", ko: "톰은 그 책들을 좋아해요.", mark: [[2, 2, "목적어"]] }
        ],
        diagram: { type: "blocks", parts: [["Emma", "주어"], ["reads", "동사"], ["two short books.", "목적어"]] }
      },
      {
        title: "무엇을 했는지, 얼마나 자주 했는지",
        desc: [
          "지수가 무엇을 하는지 물으면 soccer, 얼마나 자주 하는지 물으면 every day가 답이에요.",
          "soccer는 play에서 무엇을 하는지 알려 주는 목적어예요. every day는 얼마나 자주 하는지 알려 주는 수식어예요.",
          "한국어 ‘매일 축구를 해요’에서 ‘매일’이 때를, ‘축구를’이 대상을 알려 주는 것과 같아요."
        ],
        ex: [{ en: "Jisu plays soccer every day.", ko: "지수는 매일 축구를 해요.", mark: [[2, 2, "목적어"], [3, 4, "수식어"]] }],
        diagram: {
          type: "table", head: ["질문", "답", "역할"],
          rows: [["무엇을 해요?", "soccer", "목적어"], ["얼마나 자주 해요?", "every day", "수식어"]]
        }
      },
      {
        title: "전치사가 이끄는 덩어리도 살펴봐요",
        desc: [
          "Emma가 먹는 것은 an apple이에요. after lunch는 사과를 언제 먹는지 알려 줘요.",
          "전치사 after와 lunch를 묶으면 ‘점심 식사 후에’라는 시간 정보가 돼요.",
          "영어에서 동사 뒤에 여러 칸이 보이면, 칸마다 어떤 질문에 답하는지 확인해요."
        ],
        ex: [{ en: "Emma eats an apple after lunch.", ko: "엠마는 점심을 먹고 나서 사과 한 개를 먹어요.", mark: [[2, 3, "목적어"], [4, 5, "수식어"]] }],
        diagram: { type: "blocks", parts: [["Emma", "주어"], ["eats", "동사"], ["an apple", "목적어"], ["after lunch.", "수식어"]] }
      },
      {
        title: "목적어가 없는 문장도 있어요",
        desc: [
          "Mina sleeps.처럼 주어와 동사만으로 이야기가 끝날 때도 있어요.",
          "Mina sleeps at night.에 더해진 at night는 ‘언제 자요?’에 답하는 수식어예요.",
          "Mina reads.도 가능해요. Mina reads comics.라고 썼다면 comics는 ‘무엇을 읽어요?’에 답하는 목적어예요."
        ],
        ex: [
          { en: "Mina sleeps at night.", ko: "미나는 밤에 자요.", mark: [[2, 3, "수식어"]] },
          { en: "Mina reads comics.", ko: "미나는 만화책을 읽어요.", mark: [[2, 2, "목적어"]] }
        ],
        tip: "빼 볼 수 있는지와 함께, 원래 문장에서 ‘무엇을?’에 답하는지 확인해요."
      }
    ],
    practice: [
      {
        t: "mc", k: "무엇을 사는지 알려 주는 목적어 전체를 골라요.", q: "Emma buys a hat after school.",
        o: ["a hat", "after school", "buys a hat", "a hat after school"],
        ex: "엠마가 사는 대상은 a hat이에요. after school은 언제 사는지 더해 줘요."
      },
      {
        t: "tag", k: "동작의 대상과 때를 더해 주는 칸에 각각 꼬리표를 붙여요.", s: "Mina eats rice at noon.",
        ask: [[2, 2, "목적어"], [3, 4, "수식어"]], opts: ["동사", "목적어", "수식어"],
        ex: "먹는 것은 rice이므로 목적어예요. at noon은 언제 먹는지 알려 주는 수식어예요."
      },
      {
        t: "span", k: "목적어의 첫 낱말과 끝 낱말을 눌러요.", s: "I need a new pencil.", a: [2, 4],
        ex: "필요한 것은 ‘새 연필 한 자루’예요. a부터 pencil.까지가 목적어예요."
      },
      {
        t: "sort", k: "밑줄 친 말이 목적어인지 수식어인지 나눠요.", bins: ["목적어", "수식어"],
        items: [
          ["Jisu reads <u>a book</u>.", "목적어"], ["Jisu reads <u>at home</u>.", "수식어"],
          ["Tom swims <u>every day</u>.", "수식어"], ["Tom draws <u>a fish</u>.", "목적어"],
          ["Emma drinks <u>water</u>.", "목적어"], ["Emma walks <u>after lunch</u>.", "수식어"]
        ],
        ex: "‘무엇을?’에 답하면 목적어예요. ‘어디에서?’, ‘언제?’, ‘얼마나 자주?’에 답해 동작의 정보를 더하면 수식어예요."
      },
      {
        t: "tag", k: "밑줄 친 칸에 각각 맞는 역할을 붙여요.", s: "They play chess every day.",
        ask: [[1, 1, "동사"], [2, 2, "목적어"], [3, 4, "수식어"]], opts: ["주어", "동사", "목적어", "수식어"],
        ex: "play는 하는 일을, chess는 무엇을 하는지, every day는 얼마나 자주 하는지 알려 줘요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.",
        q: "The dog sleeps on the sofa.에서 on the sofa는 목적어예요.", a: false,
        ex: "on the sofa는 개가 ‘어디에서’ 자는지 알려 줘요. 장소를 더하는 수식어예요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "동사 drink의 대상인 목적어를 골라요.", q: "I drink water at school.",
        o: ["water", "at school", "drink water", "water at school"],
        ex: "‘무엇을 마셔요?’에 답하는 water가 목적어예요. at school은 마시는 장소를 더해 줘요."
      },
      {
        t: "mc", k: "동작의 대상이 있는지 살펴봐요.", q: "목적어가 없는 문장을 골라요.",
        o: ["Birds fly.", "Mina reads books.", "We watch birds.", "Emma paints pictures."],
        ex: "Birds fly.에는 누가 날아가는지와 어떤 일을 하는지가 담겼어요. 그 동작의 대상은 나오지 않아요."
      },
      {
        t: "mc", k: "밑줄 친 말이 답하는 질문을 골라요.", q: "Tom opens the door <u>after class</u>.",
        o: ["언제 열어요?", "무엇을 열어요?", "누가 문을 열어요?", "문을 어떻게 열어요?"],
        ex: "after class는 ‘수업이 끝난 뒤에’라는 뜻이에요. 문을 여는 때를 알려 줘요."
      },
      {
        t: "tag", k: "목적어와 수식어 칸에 꼬리표를 붙여요.", s: "Emma studies English every morning.",
        ask: [[2, 2, "목적어"], [3, 4, "수식어"]], opts: ["동사", "목적어", "수식어"],
        ex: "English는 공부하는 대상인 목적어예요. every morning은 언제 공부하는지 덧붙이는 수식어예요."
      },
      {
        t: "tag", k: "먹는 것과 먹는 곳을 알려 주는 칸을 구별해요.", s: "We eat sandwiches in the kitchen.",
        ask: [[2, 2, "목적어"], [3, 5, "수식어"]], opts: ["주어", "동사", "목적어", "수식어"],
        ex: "sandwiches는 먹는 대상인 목적어예요. in the kitchen은 먹는 장소를 알려 주는 수식어예요."
      },
      {
        t: "tag", k: "밑줄 친 네 칸에 문장 속 역할을 붙여요.", s: "My brother makes soup on Sundays.",
        ask: [[0, 1, "주어"], [2, 2, "동사"], [3, 3, "목적어"], [4, 5, "수식어"]],
        opts: ["주어", "동사", "목적어", "수식어"],
        ex: "My brother는 만드는 사람이고, makes는 하는 일이에요. soup는 만드는 대상이고, on Sundays는 언제 만드는지 알려 줘요."
      },
      {
        t: "span", k: "무엇을 씻는지 알려 주는 목적어 전체를 골라요.",
        s: "Jisu washes the dirty dishes after dinner.", a: [2, 4],
        ex: "씻는 대상은 ‘더러운 접시들’이에요. the dirty dishes를 통째로 골라요."
      },
      {
        t: "span", k: "언제 손을 씻는지 알려 주는 수식어 전체를 골라요.",
        s: "Mina washes her hands before lunch.", a: [4, 5],
        ex: "before lunch는 ‘점심을 먹기 전에’라는 뜻이에요. 손을 씻는 때를 덧붙이는 한 덩어리예요."
      },
      {
        t: "sort", k: "밑줄 친 말을 목적어와 수식어로 나눠요.", bins: ["목적어", "수식어"],
        items: [
          ["We watch <u>a movie</u>.", "목적어"], ["We watch a movie <u>on Fridays</u>.", "수식어"],
          ["Mina writes <u>two emails</u>.", "목적어"], ["Tom reads <u>quietly</u>.", "수식어"],
          ["Emma runs <u>in the park</u>.", "수식어"], ["Jisu buys <u>a red bag</u>.", "목적어"]
        ],
        ex: "보거나 쓰거나 사는 대상은 목적어예요. 언제, 어디에서, 어떻게 하는지 더해 주면 수식어예요."
      },
      {
        t: "order", k: "무엇이 필요한지 알려 주는 목적어를 넣어 문장을 만들어요.",
        ko: "그들은 새 컴퓨터 한 대가 필요해요.", a: "They need a new computer.",
        ex: "They와 need 뒤에 필요한 대상인 a new computer를 놓아요. 한국어로 ‘컴퓨터가 필요해요’라고 해도 영어에서는 need의 대상이에요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.",
        q: "문장에서 동사 뒤에 나오는 말은 모두 목적어예요.", a: false,
        ex: "Tom runs every morning.에서 every morning은 달리는 시간을 더해 줘요. 이 덩어리의 역할은 수식어예요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.",
        q: "I read.라고 말할 수 있어도, I read books.에서 books는 목적어예요.", a: true,
        ex: "I read books.에서 books는 ‘무엇을 읽어요?’에 답해요. 원래 문장에서는 읽는 대상인 목적어예요."
      }
    ]
  },
  {
    id: "2-4", stage: 2, title: "보어", en: "Complements", level: "중2", icon: "🧩",
    goal: "주어를 설명하는 주격보어와 목적어를 설명하는 목적격보어를 찾을 수 있어요.",
    cards: [
      {
        title: "보어는 이름이나 상태를 채워 줘요",
        desc: [
          "보어는 주어나 목적어가 누구인지, 무엇인지, 어떤 상태인지 설명해요.",
          "‘미나는 학생이에요’에는 ‘미나 = 학생’처럼 같은 사람을 두 가지 말로 나타낸 부분이 있어요.",
          "Mina is a student.에서 미나를 설명하는 a student처럼, 주어를 설명하는 보어를 주격보어라고 불러요."
        ],
        ex: [
          { en: "Mina is a student.", ko: "미나는 학생이에요.", mark: [[0, 0, "주어"], [1, 1, "동사"], [2, 3, "보어"]] },
          { en: "Tom is tired.", ko: "톰은 피곤해요.", mark: [[2, 2, "보어"]] }
        ],
        diagram: { type: "blocks", parts: [["Mina", "주어"], ["is", "동사"], ["a student.", "보어"]] },
        tip: "이 앱에서는 주격보어에 ‘보어’ 꼬리표를 붙여요."
      },
      {
        title: "같은 덩어리도 자리에 따라 달라요",
        desc: [
          "Emma is a singer.에서 a singer는 엠마가 어떤 사람인지 말해 줘요.",
          "Emma meets a singer.에서는 가수가 엠마가 만나는 대상이에요.",
          "‘어떤 사람이에요?’에 답하는지 ‘누구를 만나요?’에 답하는지 살피면 역할이 보여요."
        ],
        ex: [
          { en: "Emma is a singer.", ko: "엠마는 가수예요.", mark: [[2, 3, "보어"]] },
          { en: "Emma meets a singer.", ko: "엠마가 가수 한 명을 만나요.", mark: [[2, 3, "목적어"]] }
        ],
        diagram: {
          type: "table", head: ["문장", "a singer가 알려 주는 것", "역할"],
          rows: [["Emma is a singer.", "엠마가 어떤 사람인지", "보어"], ["Emma meets a singer.", "엠마가 누구를 만나는지", "목적어"]]
        }
      },
      {
        title: "목적어 옆에도 설명 칸이 있어요",
        desc: [
          "‘지수가 문을 빨갛게 칠했어요’에서는 칠한 대상이 문이고, 칠해서 빨개진 것도 문이에요.",
          "영어에서도 목적어 the door 뒤의 red가 문이 어떤 상태가 되었는지 알려 줘요.",
          "이처럼 목적어의 상태나 이름을 알려 주는 보어를 목적격보어라고 불러요."
        ],
        ex: [
          { en: "Jisu painted the door red.", ko: "지수가 문을 빨갛게 칠했어요.", mark: [[2, 3, "목적어"], [4, 4, "목적격보어"]] },
          { en: "We named our dog Coco.", ko: "우리는 우리 개에게 코코라는 이름을 지어 줬어요.", mark: [[2, 3, "목적어"], [4, 4, "목적격보어"]] }
        ],
        diagram: { type: "blocks", parts: [["Jisu", "주어"], ["painted", "동사"], ["the door", "목적어"], ["red.", "목적격보어"]] }
      },
      {
        title: "이미 빨간 문과 빨갛게 칠한 문",
        desc: [
          "‘빨간 문을 칠했어요’에서는 the red door 전체가 칠한 대상이에요. red는 어떤 문을 말하는지 알려 줘요.",
          "‘문을 빨갛게 칠했어요’에서는 the door가 칠한 대상이에요. 뒤에 놓인 red는 칠한 결과를 말해 줘요.",
          "같은 red라도 첫 문장에서는 목적어 칸 안에, 둘째 문장에서는 따로 목적격보어 칸에 들어가요."
        ],
        ex: [
          { en: "Jisu painted the red door.", ko: "지수가 그 빨간 문을 칠했어요.", mark: [[2, 4, "목적어"]] },
          { en: "Jisu painted the door red.", ko: "지수가 그 문을 빨갛게 칠했어요.", mark: [[2, 3, "목적어"], [4, 4, "목적격보어"]] }
        ],
        diagram: { type: "blocks", parts: [["Jisu", "주어"], ["painted", "동사"], ["the red door.", "목적어"]] }
      },
      {
        title: "어떤 상태인지, 어떻게 하는지 물어요",
        desc: [
          "The room is quiet.의 quiet는 방이 어떤 상태인지 알려 주는 주격보어예요.",
          "The children work quietly.의 quietly는 아이들이 어떻게 일하는지 알려 주는 수식어예요.",
          "한국어로 ‘방이 조용해요’와 ‘아이들이 조용히 일해요’를 비교하면 어떤 질문에 답하는지 들려요."
        ],
        ex: [
          { en: "The room is quiet.", ko: "방이 조용해요.", mark: [[3, 3, "보어"]] },
          { en: "The children work quietly.", ko: "아이들이 조용히 일해요.", mark: [[3, 3, "수식어"]] }
        ],
        diagram: {
          type: "table", head: ["낱말", "질문", "역할"],
          rows: [["quiet", "방은 어떤 상태예요?", "보어"], ["quietly", "아이들이 어떻게 일해요?", "수식어"]]
        }
      }
    ],
    practice: [
      {
        t: "tag", k: "밑줄 친 칸에 꼬리표를 붙여요. ‘보어’는 주격보어 꼬리표예요.",
        s: "Jisu is a student.", ask: [[0, 0, "주어"], [1, 1, "동사"], [2, 3, "보어"]],
        opts: ["주어", "동사", "목적어", "보어"],
        ex: "Jisu가 주어이고 is가 동사예요. a student는 지수가 어떤 사람인지 설명하는 주격보어예요."
      },
      {
        t: "span", k: "톰이 어떤 사람인지 설명하는 주격보어 전체를 골라요.",
        s: "Tom is a good cook.", a: [2, 4],
        ex: "a good cook은 ‘요리를 잘하는 사람’이라는 뜻이에요. 이 덩어리 전체가 톰을 설명해 줘요."
      },
      {
        t: "sort", k: "설명받는 칸을 보고 나눠요. ‘보어’는 주격보어 상자예요.", bins: ["보어", "목적격보어"],
        items: [
          ["Mina is <u>happy</u>.", "보어"], ["The movie made Mina <u>happy</u>.", "목적격보어"],
          ["We keep the door <u>open</u>.", "목적격보어"], ["The door is <u>open</u>.", "보어"],
          ["The wall is <u>green</u>.", "보어"], ["Jisu painted the wall <u>green</u>.", "목적격보어"]
        ],
        ex: "주어의 상태를 알려 주면 주격보어예요. 목적어가 어떤 상태인지 알려 주면 목적격보어예요."
      },
      {
        t: "tag", k: "목적어와 그 목적어의 상태를 설명하는 칸을 구별해요.", s: "The story made Tom sad.",
        ask: [[3, 3, "목적어"], [4, 4, "목적격보어"]], opts: ["주어", "동사", "목적어", "목적격보어"],
        ex: "슬퍼진 사람은 목적어 Tom이에요. sad는 톰의 상태를 알려 주는 목적격보어예요."
      },
      {
        t: "mc", k: "목적어가 어떤 색이 되었는지 알려 주는 목적격보어를 골라요.",
        q: "Emma paints the fence white.", o: ["white", "the fence", "paints", "the fence white"],
        ex: "칠하는 대상은 the fence예요. white는 칠한 울타리가 어떤 색이 되는지 말해 줘요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.",
        q: "Mina speaks slowly.에서 slowly는 미나의 상태를 설명하는 보어예요.", a: false,
        ex: "slowly는 미나가 ‘어떻게 말하는지’ 알려 줘요. 말하는 방식을 덧붙이는 수식어예요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "주어가 어떤 사람인지 설명하는 주격보어 전체를 골라요.", q: "My uncle is a doctor.",
        o: ["a doctor", "My uncle", "is a doctor", "My uncle is"],
        ex: "a doctor는 삼촌이 어떤 사람인지 알려 줘요. a와 doctor를 함께 골라요."
      },
      {
        t: "mc", k: "밑줄 친 목적격보어가 누구의 상태를 설명하는지 골라요.",
        q: "The song made Emma <u>happy</u>.", o: ["Emma", "The song", "The song and Emma", "Someone else"],
        ex: "기뻐진 사람은 엠마예요. happy는 목적어 Emma의 상태를 설명해요."
      },
      {
        t: "mc", k: "각 문장에서 a doctor가 어떤 일을 맡는지 비교해요.",
        q: "a doctor가 동작의 대상인 목적어로 쓰인 문장을 골라요.",
        o: ["I met a doctor.", "Emma is a doctor.", "Tom became a doctor.", "My uncle is a doctor."],
        ex: "I met a doctor.에서 a doctor는 내가 만난 대상이에요. 다른 문장에서는 주어가 어떤 사람인지 설명해요."
      },
      {
        t: "tag", k: "밑줄 친 칸에 꼬리표를 붙여요. ‘보어’는 주격보어 꼬리표예요.",
        s: "These apples are fresh.", ask: [[0, 1, "주어"], [2, 2, "동사"], [3, 3, "보어"]],
        opts: ["주어", "동사", "목적어", "보어"],
        ex: "These apples가 주어이고 are가 동사예요. fresh는 사과들이 어떤 상태인지 알려 주는 주격보어예요."
      },
      {
        t: "tag", k: "이름을 받은 대상과 그 이름을 알려 주는 칸에 꼬리표를 붙여요.",
        s: "We named the kitten Luna.", ask: [[2, 3, "목적어"], [4, 4, "목적격보어"]],
        opts: ["주어", "동사", "목적어", "목적격보어"],
        ex: "이름을 받은 대상인 the kitten이 목적어예요. Luna는 그 고양이의 이름을 알려 주는 목적격보어예요."
      },
      {
        t: "tag", k: "밑줄 친 네 칸에 문장 속 역할을 붙여요.", s: "The long walk made me tired.",
        ask: [[0, 2, "주어"], [3, 3, "동사"], [4, 4, "목적어"], [5, 5, "목적격보어"]],
        opts: ["주어", "동사", "목적어", "목적격보어"],
        ex: "The long walk가 주어이고 made가 동사예요. me는 피곤해진 사람을 가리키는 목적어이고, tired는 그 상태를 말해 주는 목적격보어예요."
      },
      {
        t: "span", k: "미나가 나에게 어떤 사람인지 알려 주는 주격보어 전체를 골라요.",
        s: "Mina is my best friend.", a: [2, 4],
        ex: "미나를 설명하는 말은 ‘나의 가장 친한 친구’예요. my best friend를 함께 골라요."
      },
      {
        t: "span", k: "우리가 어떤 기분이 되었는지 알려 주는 목적격보어 전체를 골라요.",
        s: "The movie made us very happy.", a: [4, 5],
        ex: "기뻐진 쪽은 목적어 us예요. 그 기분을 ‘아주 기쁘다’라고 말해 주는 very happy 전체를 골라요."
      },
      {
        t: "sort", k: "밑줄이 설명하는 대상을 살펴 나눠요. ‘보어’는 주격보어 상자예요.",
        bins: ["보어", "목적격보어"],
        items: [
          ["The game made Jisu <u>tired</u>.", "목적격보어"], ["Jisu is <u>tired</u>.", "보어"],
          ["Tom is <u>my friend</u>.", "보어"], ["They named their puppy <u>Max</u>.", "목적격보어"],
          ["We keep our desks <u>clean</u>.", "목적격보어"], ["Our desks are <u>clean</u>.", "보어"]
        ],
        ex: "주어가 누구인지 또는 어떤 상태인지 설명하면 주격보어예요. 목적어의 이름이나 상태를 설명하면 목적격보어예요."
      },
      {
        t: "order", k: "주어, 동사, 주격보어 순서로 문장을 만들어요.",
        ko: "그녀는 조종사예요.", a: "She is a pilot.",
        ex: "주어 She와 동사 is 뒤에 어떤 사람인지 알려 주는 a pilot을 놓아요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.",
        q: "Emma painted the blue box.에서 the blue box 전체가 목적어예요.", a: true,
        ex: "엠마가 칠한 대상은 ‘그 파란 상자’예요. blue도 어떤 상자인지 알려 주는 말로 목적어 칸에 들어 있어요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.",
        q: "We keep the windows open.에서 open은 주어 We의 상태를 설명해요.", a: false,
        ex: "열려 있는 것은 목적어 the windows예요. open은 창문의 상태를 알려 주는 목적격보어예요."
      }
    ]
  }
);
