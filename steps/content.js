// MY Basic Steps — 학습 내용 (모든 설명·문항은 이 앱을 위해 새로 쓴 것)
//
// 문항 형식: { k: 한국어 지시문, show: 크게 보여 줄 말, say: 읽어 줄 영어(🔊), kr: 소리가 안 날 때 보여 줄 한글 소리,
//             o: [정답, 오답1, 오답2, 오답3], ex: 해설, big: 글자를 크게, emoShow: show 가 그림(이모지) }
//   · o[0] 이 항상 정답이에요. 화면에서는 정답 위치가 1~4번에 고르게 가도록 섞어요.
//   · 퀴즈는 항상 10문항 · 4지선다 · 8문항(80%) 이상 맞히면 다음 유닛이 열려요.
// 2단계(어휘)는 words 목록으로 문항을 자동으로 만들고, sent(문장 문항)를 3개씩 더해요.
window.BL_CONTENT = {
  // 기초 레벨 테스트(MY Basic Test) 결과 → 시작 유닛
  placement: {
    S0: { start: "1-1", why: "알파벳 대문자·소문자부터 차근차근 시작해요." },
    P1: { start: "1-3", why: "알파벳은 알고 있으니, 글자가 내는 소리부터 시작해요." },
    P2: { start: "1-6", why: "쉬운 낱말은 읽을 수 있으니, sh·ch 소리와 사이트워드부터 시작해요." },
    P3: { start: "3-1", why: "기초 낱말을 꽤 알고 있으니, 문장 기초(be동사·일반동사)부터 시작해요." },
    A1L: { start: "3-4", why: "be동사는 알고 있으니, 일반동사 문장부터 시작해요." },
    A1M: { start: "4-1", why: "현재시제를 이해하니, 진행형과 과거시제부터 시작해요." },
    A1H: { start: "5-1", why: "기초 문법을 대부분 알고 있으니, 짧은 글 읽기·쓰기부터 시작해요." },
    A2: { start: "5-1", why: "기초가 잘 갖춰져 있어요. 짧은 글 읽기·쓰기로 마무리하고 MY Level Test도 봐 보세요." }
  },
  levels: [
    { code: "S0", label: "알파벳 단계", color: "#a58a5c" },
    { code: "P1", label: "Pre-A1 하", color: "#8fb35a" },
    { code: "P2", label: "Pre-A1 중", color: "#5fa868" },
    { code: "P3", label: "Pre-A1 상", color: "#3f9a76" },
    { code: "A1L", label: "A1 하", color: "#2f8f9d" },
    { code: "A1M", label: "A1 중", color: "#2d6fa0" },
    { code: "A1H", label: "A1 상", color: "#2d5291" },
    { code: "A2", label: "A2 이상", color: "#6a3fa0" }
  ],
  stages: [
    // =====================================================================
    //  1단계 알파벳·파닉스
    // =====================================================================
    {
      n: 1, name: "알파벳·파닉스", en: "Letters & Sounds", ico: "🔤", color: "#8fb35a", ready: true,
      desc: "글자 모양, 글자 소리, 자주 쓰는 단어를 익혀요.",
      units: [
        {
          id: "1-1", title: "대문자와 소문자", en: "Big and small letters", ico: "🅰️",
          goal: "26글자의 대문자·소문자 짝을 알아요.",
          grid: "pairs",
          learn: "<p>영어 알파벳은 <b>26글자</b>예요. 글자마다 <b>대문자</b>(큰 글자)와 <b>소문자</b>(작은 글자)가 있어요.</p>" +
            "<ul><li>문장의 첫 글자, 사람 이름, 나라 이름은 대문자로 써요. 👉 <b>M</b>ina, <b>K</b>orea</li>" +
            "<li>‘나’를 뜻하는 <b>I</b>는 언제나 대문자예요.</li>" +
            "<li>나머지는 대부분 소문자로 써요.</li></ul>" +
            "<p class='tip'>💡 모양이 비슷해서 헷갈리는 글자: <b>b–d</b>, <b>p–q</b>, <b>m–n</b>, <b>i–j–l</b>. b는 배가 오른쪽, d는 배가 왼쪽에 있어요.</p>" +
            "<p>아래 글자를 누르면 소리를 들을 수 있어요.</p>",
          practice: [
            { k: "대문자 B와 짝이 되는 소문자는?", show: "B", big: 1, o: ["b", "d", "p", "q"], ex: "B의 소문자는 b예요. 배가 오른쪽으로 불룩해요." },
            { k: "소문자 q와 짝이 되는 대문자는?", show: "q", big: 1, o: ["Q", "P", "O", "G"], ex: "q의 대문자는 Q예요. p(P)와 헷갈리지 않게 조심해요." },
            { k: "대문자 M과 짝이 되는 소문자는?", show: "M", big: 1, o: ["m", "n", "w", "u"], ex: "M의 소문자는 m이에요. 산봉우리가 두 개예요." },
            { k: "대문자와 소문자가 바르게 짝지어진 것은?", big: 1, o: ["E e", "E a", "E c", "E o"], ex: "E의 소문자는 e예요." },
            { k: "이름을 바르게 쓴 것은?", big: 1, o: ["Mina", "mina", "MiNa", "minA"], ex: "사람 이름은 첫 글자만 대문자로 써요." }
          ],
          quiz: [
            { k: "대문자 D와 짝이 되는 소문자는?", show: "D", big: 1, o: ["d", "b", "p", "q"], ex: "D의 소문자는 d예요. 배가 왼쪽에 있어요." },
            { k: "소문자 g와 짝이 되는 대문자는?", show: "g", big: 1, o: ["G", "Q", "J", "C"], ex: "g의 대문자는 G예요." },
            { k: "대문자 R과 짝이 되는 소문자는?", show: "R", big: 1, o: ["r", "n", "h", "k"], ex: "R의 소문자는 r이에요." },
            { k: "소문자 e와 짝이 되는 대문자는?", show: "e", big: 1, o: ["E", "F", "A", "B"], ex: "e의 대문자는 E예요." },
            { k: "대문자 N과 짝이 되는 소문자는?", show: "N", big: 1, o: ["n", "m", "u", "h"], ex: "N의 소문자는 n이에요. 봉우리가 하나예요." },
            { k: "소문자 y와 짝이 되는 대문자는?", show: "y", big: 1, o: ["Y", "V", "J", "U"], ex: "y의 대문자는 Y예요." },
            { k: "대문자와 소문자가 바르게 짝지어진 것은?", big: 1, o: ["T t", "T f", "T l", "T i"], ex: "T의 소문자는 t예요." },
            { k: "대문자와 소문자가 바르게 짝지어진 것은?", big: 1, o: ["L l", "L i", "L j", "L t"], ex: "L의 소문자는 l이에요. 막대 하나예요." },
            { k: "대문자 H와 짝이 되는 소문자는?", show: "H", big: 1, o: ["h", "n", "k", "b"], ex: "H의 소문자는 h예요." },
            { k: "단어를 모두 소문자로 바르게 바꾼 것은?", show: "DOG", big: 1, o: ["dog", "bog", "dop", "doq"], ex: "D→d, O→o, G→g 예요." },
            { k: "단어를 모두 대문자로 바르게 바꾼 것은?", show: "pen", big: 1, o: ["PEN", "BEN", "PEM", "QEN"], ex: "p→P, e→E, n→N 이에요." },
            { k: "문장을 바르게 쓴 것은?", o: ["I like Korea.", "i like Korea.", "I like korea.", "i like korea."], ex: "‘나(I)’와 나라 이름(Korea)은 언제나 대문자로 시작해요." }
          ]
        },
        {
          id: "1-2", title: "알파벳 순서", en: "ABC order", ico: "🔢",
          goal: "A부터 Z까지 순서대로 말하고, 빠진 글자를 찾아요.",
          grid: "order",
          learn: "<p>알파벳은 정해진 순서가 있어요. 네 묶음으로 나누어 외우면 쉬워요.</p>" +
            "<p class='abc'>A B C D E F G<br>H I J K L M N O P<br>Q R S T U V<br>W X Y Z</p>" +
            "<ul><li>영어 사전은 알파벳 순서로 단어를 늘어놓아요. <b>a</b>pple → <b>b</b>ag → <b>c</b>at</li>" +
            "<li>첫 글자가 같으면 두 번째 글자를 비교해요. b<b>a</b>g → b<b>e</b>d</li></ul>" +
            "<p class='tip'>💡 l m n o p 는 ‘엘엠엔오피’처럼 한 번에 붙여 읽으면 잘 외워져요.</p>",
          practice: [
            { k: "빈칸에 들어갈 알파벳은?", show: "A  B  _  D", big: 1, o: ["C", "E", "G", "F"], ex: "A B C D 순서예요." },
            { k: "F 바로 다음에 오는 글자는?", show: "F", big: 1, o: ["G", "E", "H", "J"], ex: "E F G 순서라서 F 다음은 G예요." },
            { k: "빈칸에 들어갈 알파벳은?", show: "m  _  o", big: 1, o: ["n", "l", "p", "r"], ex: "l m n o p 순서예요." },
            { k: "알파벳 순서대로 바르게 놓인 것은?", big: 1, o: ["a b c d", "a c b d", "b a c d", "a b d c"], ex: "a b c d 순서예요." },
            { k: "z 바로 앞에 오는 글자는?", show: "z", big: 1, o: ["y", "x", "w", "v"], ex: "w x y z 순서라서 z 앞은 y예요." }
          ],
          quiz: [
            { k: "빈칸에 들어갈 알파벳은?", show: "D  E  _  G", big: 1, o: ["F", "H", "C", "J"], ex: "D E F G 순서예요." },
            { k: "빈칸에 들어갈 알파벳은?", show: "h  i  _  k", big: 1, o: ["j", "l", "g", "m"], ex: "h i j k 순서예요." },
            { k: "빈칸에 들어갈 알파벳은?", show: "P  Q  _  S", big: 1, o: ["R", "T", "O", "U"], ex: "P Q R S 순서예요." },
            { k: "K 바로 앞에 오는 글자는?", show: "K", big: 1, o: ["J", "L", "I", "H"], ex: "I J K L 순서라서 K 앞은 J예요." },
            { k: "t 바로 다음에 오는 글자는?", show: "t", big: 1, o: ["u", "s", "v", "w"], ex: "s t u v 순서라서 t 다음은 u예요." },
            { k: "알파벳 순서대로 바르게 놓인 것은?", big: 1, o: ["l m n o", "l n m o", "m l n o", "l m o n"], ex: "l m n o 순서예요." },
            { k: "알파벳 순서대로 바르게 놓인 것은?", big: 1, o: ["U V W X", "U W V X", "V U W X", "U V X W"], ex: "U V W X 순서예요." },
            { k: "알파벳에서 가장 먼저 오는 글자는?", big: 1, o: ["c", "f", "k", "r"], ex: "c는 세 번째 글자라서 넷 중 가장 앞이에요." },
            { k: "알파벳에서 가장 나중에 오는 글자는?", big: 1, o: ["w", "s", "p", "m"], ex: "w는 23번째 글자라서 넷 중 가장 뒤예요." },
            { k: "빈칸에 들어갈 알파벳은?", show: "w  x  _  z", big: 1, o: ["y", "v", "u", "a"], ex: "w x y z 순서예요." },
            { k: "사전에서 가장 먼저 나오는 단어는?", big: 1, o: ["bag", "dog", "pen", "sun"], ex: "첫 글자 b가 d, p, s보다 앞이라서 bag이 먼저 나와요." },
            { k: "c와 e 사이에 있는 글자는?", big: 1, o: ["d", "b", "f", "g"], ex: "c d e 순서예요." }
          ]
        },
        {
          id: "1-3", title: "자음의 소리", en: "Consonant sounds", ico: "🔊",
          goal: "b, d, m, s 같은 자음 글자가 내는 소리를 알아요.",
          learn: "<p>글자에는 <b>이름</b>과 <b>소리</b>가 있어요. b의 이름은 ‘비’, 소리는 ‘ㅂ’예요. 단어를 읽을 때는 <b>소리</b>를 써요.</p>" +
            "<table class='snd'><tr><th>글자</th><th>소리</th><th>예</th></tr>" +
            "<tr><td>b</td><td>ㅂ</td><td>bag 가방</td></tr><tr><td>d</td><td>ㄷ</td><td>dog 개</td></tr>" +
            "<tr><td>f</td><td>ㅍ (윗니로 아랫입술)</td><td>fox 여우</td></tr><tr><td>h</td><td>ㅎ</td><td>hat 모자</td></tr>" +
            "<tr><td>j</td><td>ㅈ</td><td>jam 잼</td></tr><tr><td>c, k</td><td>ㅋ</td><td>cat, kid</td></tr>" +
            "<tr><td>l</td><td>ㄹ (혀끝을 윗니 뒤에)</td><td>leg 다리</td></tr><tr><td>r</td><td>ㄹ (혀가 안 닿게)</td><td>red 빨강</td></tr>" +
            "<tr><td>m / n</td><td>ㅁ / ㄴ</td><td>map, net</td></tr><tr><td>p / t</td><td>ㅍ / ㅌ</td><td>pig, top</td></tr>" +
            "<tr><td>s / z</td><td>ㅅ / ㅈ(떨림)</td><td>sun, zoo</td></tr><tr><td>v / w</td><td>ㅂ(윗니로 입술) / 우</td><td>van, web</td></tr></table>" +
            "<p class='tip'>💡 g는 보통 ‘ㄱ’ 소리예요(gum 껌). c와 k는 둘 다 ‘ㅋ’ 소리를 내요.</p>",
          cards: [
            { w: "bag", ko: "가방", e: "🎒" }, { w: "dog", ko: "개", e: "🐶" }, { w: "fox", ko: "여우", e: "🦊" },
            { w: "hat", ko: "모자", e: "🎩" }, { w: "jam", ko: "잼", e: "🍓" }, { w: "leg", ko: "다리", e: "🦵" },
            { w: "red", ko: "빨강", e: "🔴" }, { w: "map", ko: "지도", e: "🗺️" }, { w: "sun", ko: "해", e: "☀️" },
            { w: "van", ko: "승합차", e: "🚐" }, { w: "web", ko: "거미줄", e: "🕸️" }, { w: "zoo", ko: "동물원", e: "🦒" }
          ],
          practice: [
            { k: "‘ㅁ’ 소리로 시작하는 단어는?", o: ["map", "nap", "cap", "tap"], ex: "m은 ‘ㅁ’ 소리예요. map(지도)." },
            { k: "🔊 듣고 첫 글자를 고르세요.", say: "dog", kr: "도그", big: 1, o: ["d", "b", "g", "t"], ex: "dog는 ‘ㄷ’ 소리, d로 시작해요." },
            { k: "‘팬(부채)’의 첫 글자는?", big: 1, o: ["f", "p", "v", "h"], ex: "fan은 f로 시작해요. 윗니로 아랫입술을 살짝 물고 ‘ㅍ’ 소리를 내요." },
            { k: "첫소리가 다른 단어 하나는?", o: ["zoo", "sun", "sit", "six"], ex: "sun, sit, six는 ‘ㅅ’, zoo는 ‘ㅈ’ 소리로 시작해요." },
            { k: "그림 단어(pig)의 첫 글자는?", show: "🐷", emoShow: 1, big: 1, o: ["p", "b", "d", "q"], ex: "pig(돼지)는 p로 시작해요." }
          ],
          quiz: [
            { k: "‘ㅂ’ 소리로 시작하는 단어는?", o: ["bus", "dog", "map", "sun"], ex: "b는 ‘ㅂ’ 소리예요. bus(버스)." },
            { k: "‘ㅎ’ 소리로 시작하는 단어는?", o: ["hat", "cat", "rat", "bat"], ex: "h는 ‘ㅎ’ 소리예요. hat(모자)." },
            { k: "‘ㄹ’ 소리로 시작하는 단어는?", o: ["leg", "egg", "keg", "peg"], ex: "l은 ‘ㄹ’ 소리예요. leg(다리)." },
            { k: "🔊 듣고 첫 글자를 고르세요.", say: "jam", kr: "잼", big: 1, o: ["j", "g", "z", "y"], ex: "jam은 ‘ㅈ’ 소리, j로 시작해요." },
            { k: "🔊 듣고 첫 글자를 고르세요.", say: "van", kr: "밴", big: 1, o: ["v", "b", "f", "w"], ex: "van은 윗니로 아랫입술을 물고 내는 ‘ㅂ’ 소리, v로 시작해요." },
            { k: "그림 단어(lion)의 첫 글자는?", show: "🦁", emoShow: 1, big: 1, o: ["l", "r", "n", "i"], ex: "lion(사자)은 l로 시작해요." },
            { k: "그림 단어(tomato)의 첫 글자는?", show: "🍅", emoShow: 1, big: 1, o: ["t", "d", "p", "k"], ex: "tomato(토마토)는 t로 시작해요." },
            { k: "첫소리가 다른 단어 하나는?", o: ["gum", "cat", "cup", "kid"], ex: "cat, cup, kid는 ‘ㅋ’, gum은 ‘ㄱ’ 소리로 시작해요." },
            { k: "첫소리가 다른 단어 하나는?", o: ["map", "nut", "net", "nap"], ex: "nut, net, nap은 ‘ㄴ’, map은 ‘ㅁ’ 소리로 시작해요." },
            { k: "🔊 듣고 첫 글자를 고르세요.", say: "red", kr: "레드", big: 1, o: ["r", "l", "w", "d"], ex: "red는 혀가 입천장에 닿지 않는 ‘ㄹ’ 소리, r로 시작해요." },
            { k: "‘ㅅ’ 소리로 시작하는 단어는?", o: ["six", "zip", "fix", "mix"], ex: "s는 ‘ㅅ’ 소리예요. six(여섯)." },
            { k: "그림 단어(fox)의 첫 글자는?", show: "🦊", emoShow: 1, big: 1, o: ["f", "p", "v", "h"], ex: "fox(여우)는 f로 시작해요." }
          ]
        },
        {
          id: "1-4", title: "짧은 모음 a e i o u", en: "Short vowels", ico: "🅰",
          goal: "a·e·i·o·u의 짧은 소리를 구별해요.",
          learn: "<p><b>a, e, i, o, u</b>는 모음이에요. 세 글자 단어 가운데에 있을 때는 보통 <b>짧은 소리</b>를 내요.</p>" +
            "<table class='snd'><tr><th>모음</th><th>소리</th><th>예</th></tr>" +
            "<tr><td>a</td><td>애</td><td>cat 고양이</td></tr><tr><td>e</td><td>에</td><td>bed 침대</td></tr>" +
            "<tr><td>i</td><td>이</td><td>pig 돼지</td></tr><tr><td>o</td><td>아(오)</td><td>dog 개</td></tr>" +
            "<tr><td>u</td><td>어</td><td>sun 해</td></tr></table>" +
            "<p class='tip'>💡 모음 하나만 바꿔도 다른 단어가 돼요. b<b>a</b>g 가방 → b<b>i</b>g 큰 → b<b>u</b>g 벌레</p>",
          cards: [
            { w: "cat", ko: "고양이", e: "🐱" }, { w: "hat", ko: "모자", e: "🎩" }, { w: "bed", ko: "침대", e: "🛏️" },
            { w: "pen", ko: "펜", e: "🖊️" }, { w: "pig", ko: "돼지", e: "🐷" }, { w: "six", ko: "여섯", e: "6️⃣" },
            { w: "dog", ko: "개", e: "🐶" }, { w: "box", ko: "상자", e: "📦" }, { w: "sun", ko: "해", e: "☀️" },
            { w: "cup", ko: "컵", e: "☕" }
          ],
          practice: [
            { k: "🔊 듣고 알맞은 단어를 고르세요.", say: "cat", kr: "캣", o: ["cat", "cut", "cot", "kit"], ex: "‘애’ 소리 a가 들어간 cat(고양이)이에요." },
            { k: "‘애’ 소리(a)가 들어간 단어는?", o: ["hat", "hot", "hit", "hut"], ex: "hat(모자)의 a는 ‘애’ 소리예요." },
            { k: "그림에 알맞은 단어는?", show: "🐷", emoShow: 1, o: ["pig", "peg", "pug", "big"], ex: "pig(돼지)예요. i는 ‘이’ 소리예요." },
            { k: "bed의 모음 소리는?", show: "bed", o: ["에", "애", "이", "어"], ex: "bed의 e는 ‘에’ 소리예요." },
            { k: "빈칸에 들어갈 모음은?", show: "☀️ s _ n", o: ["u", "a", "i", "o"], ex: "sun(해)의 u는 ‘어’ 소리예요." }
          ],
          quiz: [
            { k: "🔊 듣고 알맞은 단어를 고르세요.", say: "pen", kr: "펜", o: ["pen", "pan", "pin", "pun"], ex: "pen(펜)의 e는 ‘에’ 소리예요." },
            { k: "🔊 듣고 알맞은 단어를 고르세요.", say: "hot", kr: "핫", o: ["hot", "hat", "hit", "hut"], ex: "hot(뜨거운)의 o는 ‘아’ 소리예요." },
            { k: "🔊 듣고 알맞은 단어를 고르세요.", say: "bug", kr: "버그", o: ["bug", "bag", "big", "beg"], ex: "bug(벌레)의 u는 ‘어’ 소리예요." },
            { k: "그림에 알맞은 단어는?", show: "🎩", emoShow: 1, o: ["hat", "hot", "hit", "hut"], ex: "hat(모자)이에요." },
            { k: "그림에 알맞은 단어는?", show: "📦", emoShow: 1, o: ["box", "bax", "bex", "bux"], ex: "box(상자)의 o는 ‘아’ 소리예요." },
            { k: "빈칸에 들어갈 모음은?", show: "☕ c _ p", o: ["u", "a", "o", "i"], ex: "cup(컵)의 u는 ‘어’ 소리예요." },
            { k: "빈칸에 들어갈 모음은?", show: "🛏️ b _ d", o: ["e", "a", "i", "u"], ex: "bed(침대)의 e는 ‘에’ 소리예요." },
            { k: "‘이’ 소리(i)가 들어간 단어는?", o: ["six", "sun", "sad", "set"], ex: "six(여섯)의 i는 ‘이’ 소리예요." },
            { k: "‘어’ 소리(u)가 들어간 단어는?", o: ["cut", "cat", "cot", "kit"], ex: "cut(자르다)의 u는 ‘어’ 소리예요." },
            { k: "dog의 o를 i로 바꾸면?", show: "dog", o: ["dig", "dug", "dag", "deg"], ex: "d-i-g, dig(땅을 파다)가 돼요." },
            { k: "pig의 모음 소리는?", show: "pig", o: ["이", "애", "에", "어"], ex: "pig의 i는 ‘이’ 소리예요." },
            { k: "그림에 알맞은 단어는?", show: "🐶", emoShow: 1, o: ["dog", "dig", "dug", "dag"], ex: "dog(개)예요." }
          ]
        },
        {
          id: "1-5", title: "세 글자 단어 읽기", en: "Blending & rhymes", ico: "🧩",
          goal: "소리를 이어 세 글자 단어를 읽고, 끝소리가 같은 단어를 찾아요.",
          learn: "<p>글자 소리를 하나씩 내고 <b>빠르게 이어</b> 읽으면 단어가 돼요.</p>" +
            "<p class='abc'>m · a · p → map</p>" +
            "<p>끝소리가 같은 단어들을 <b>라임(rhyme)</b>이라고 해요. 한 가족처럼 묶어서 읽어 봐요.</p>" +
            "<table class='snd'><tr><th>가족</th><th>단어</th></tr>" +
            "<tr><td>-at</td><td>cat, hat, bat, mat</td></tr><tr><td>-en</td><td>pen, ten, hen</td></tr>" +
            "<tr><td>-ig</td><td>pig, big, wig</td></tr><tr><td>-op</td><td>hop, top, mop</td></tr>" +
            "<tr><td>-ug</td><td>bug, rug, hug, mug</td></tr></table>" +
            "<p class='tip'>💡 첫 글자만 바꾸면 같은 가족의 새 단어를 계속 만들 수 있어요.</p>",
          cards: [
            { w: "map", ko: "지도", e: "🗺️" }, { w: "ten", ko: "열", e: "🔟" }, { w: "hen", ko: "암탉", e: "🐔" },
            { w: "mop", ko: "대걸레", e: "🧹" }, { w: "bat", ko: "박쥐", e: "🦇" }, { w: "net", ko: "그물", e: "🥅" },
            { w: "jet", ko: "제트기", e: "🛩️" }, { w: "hug", ko: "안다", e: "🤗" }, { w: "web", ko: "거미줄", e: "🕸️" },
            { w: "mug", ko: "머그잔", e: "🍺" }
          ],
          practice: [
            { k: "소리를 이어 읽으면 어떤 단어일까요?", show: "m · a · p", o: ["map", "mop", "nap", "mat"], ex: "ㅁ-애-ㅍ, map(지도)이에요." },
            { k: "cat과 끝소리가 같은(라임) 단어는?", show: "cat", o: ["bat", "can", "cot", "cup"], ex: "cat과 bat은 둘 다 -at으로 끝나요." },
            { k: "🔊 듣고 알맞은 단어를 고르세요.", say: "ten", kr: "텐", o: ["ten", "tan", "tin", "den"], ex: "ten(열)이에요." },
            { k: "그림에 알맞은 단어는?", show: "🕸️", emoShow: 1, o: ["web", "wet", "wed", "wig"], ex: "web(거미줄)이에요." },
            { k: "끝소리가 다른 단어 하나는?", o: ["hen", "hug", "rug", "bug"], ex: "hug, rug, bug는 -ug 가족, hen은 -en 가족이에요." }
          ],
          quiz: [
            { k: "소리를 이어 읽으면 어떤 단어일까요?", show: "h · e · n", o: ["hen", "him", "ten", "hem"], ex: "ㅎ-에-ㄴ, hen(암탉)이에요." },
            { k: "소리를 이어 읽으면 어떤 단어일까요?", show: "j · e · t", o: ["jet", "get", "jot", "yet"], ex: "ㅈ-에-ㅌ, jet(제트기)이에요." },
            { k: "pen과 끝소리가 같은(라임) 단어는?", show: "pen", o: ["ten", "pin", "pan", "pet"], ex: "pen과 ten은 둘 다 -en으로 끝나요." },
            { k: "hop과 끝소리가 같은(라임) 단어는?", show: "hop", o: ["top", "hip", "hot", "hug"], ex: "hop과 top은 둘 다 -op으로 끝나요." },
            { k: "big과 끝소리가 같은(라임) 단어는?", show: "big", o: ["wig", "bag", "bin", "dog"], ex: "big과 wig는 둘 다 -ig로 끝나요." },
            { k: "끝소리가 다른 단어 하나는?", o: ["mop", "cat", "bat", "hat"], ex: "cat, bat, hat은 -at 가족, mop은 -op 가족이에요." },
            { k: "끝소리가 다른 단어 하나는?", o: ["sun", "pin", "win", "tin"], ex: "pin, win, tin은 -in 가족, sun은 -un 가족이에요." },
            { k: "🔊 듣고 알맞은 단어를 고르세요.", say: "rug", kr: "러그", o: ["rug", "rag", "rig", "mug"], ex: "rug(깔개)예요." },
            { k: "🔊 듣고 알맞은 단어를 고르세요.", say: "fan", kr: "팬", o: ["fan", "fun", "fin", "van"], ex: "fan(선풍기, 부채)이에요." },
            { k: "그림에 알맞은 단어는?", show: "🔟", emoShow: 1, o: ["ten", "tan", "tin", "den"], ex: "ten(열, 10)이에요." },
            { k: "그림에 알맞은 단어는?", show: "🦇", emoShow: 1, o: ["bat", "bad", "bit", "pat"], ex: "bat(박쥐)이에요." },
            { k: "그림에 알맞은 단어는?", show: "🤗", emoShow: 1, o: ["hug", "hog", "bug", "hut"], ex: "hug(안다)예요." }
          ]
        },
        {
          id: "1-6", title: "sh · ch · th · ck · ng", en: "Two letters, one sound", ico: "🐟",
          goal: "두 글자가 모여 한 소리를 내는 짝을 읽어요.",
          learn: "<p>두 글자가 만나서 <b>새로운 한 소리</b>를 내는 짝이 있어요.</p>" +
            "<table class='snd'><tr><th>짝</th><th>소리</th><th>예</th></tr>" +
            "<tr><td>sh</td><td>쉬</td><td>ship 배, fish 물고기</td></tr>" +
            "<tr><td>ch</td><td>취</td><td>chair 의자, lunch 점심</td></tr>" +
            "<tr><td>th</td><td>쓰 (혀를 이 사이에)</td><td>three 셋, bath 목욕</td></tr>" +
            "<tr><td>ck</td><td>ㅋ</td><td>duck 오리, sock 양말</td></tr>" +
            "<tr><td>ng</td><td>응</td><td>ring 반지, king 왕</td></tr>" +
            "<tr><td>wh</td><td>우</td><td>whale 고래, white 흰색</td></tr></table>" +
            "<p class='tip'>💡 sh(쉬)와 ch(취)를 헷갈리기 쉬워요. ship 배 ↔ chip 감자칩</p>",
          cards: [
            { w: "ship", ko: "배", e: "🚢" }, { w: "fish", ko: "물고기", e: "🐟" }, { w: "shoe", ko: "신발", e: "👟" },
            { w: "chair", ko: "의자", e: "🪑" }, { w: "cheese", ko: "치즈", e: "🧀" }, { w: "three", ko: "셋", e: "3️⃣" },
            { w: "duck", ko: "오리", e: "🦆" }, { w: "sock", ko: "양말", e: "🧦" }, { w: "ring", ko: "반지", e: "💍" },
            { w: "king", ko: "왕", e: "🤴" }, { w: "whale", ko: "고래", e: "🐳" }, { w: "lunch", ko: "점심", e: "🍱" }
          ],
          practice: [
            { k: "🔊 듣고 알맞은 단어를 고르세요.", say: "ship", kr: "쉽", o: ["ship", "chip", "sip", "shop"], ex: "ship(배)은 sh ‘쉬’ 소리로 시작해요." },
            { k: "그림에 알맞은 단어는?", show: "🦆", emoShow: 1, o: ["duck", "dug", "dock", "deck"], ex: "duck(오리)은 ck ‘ㅋ’ 소리로 끝나요." },
            { k: "그림에 알맞은 단어는?", show: "🪑", emoShow: 1, o: ["chair", "share", "cheer", "hair"], ex: "chair(의자)는 ch ‘취’ 소리로 시작해요." },
            { k: "fish의 끝소리를 만드는 글자 짝은?", show: "fish", o: ["sh", "ch", "th", "ck"], ex: "fi + sh, 끝소리는 sh ‘쉬’예요." },
            { k: "그림에 알맞은 단어는?", show: "💍", emoShow: 1, o: ["ring", "rink", "rig", "wing"], ex: "ring(반지)은 ng ‘응’ 소리로 끝나요." }
          ],
          quiz: [
            { k: "🔊 듣고 알맞은 단어를 고르세요.", say: "chip", kr: "칩", o: ["chip", "ship", "tip", "chop"], ex: "chip(감자칩)은 ch ‘취’ 소리로 시작해요." },
            { k: "🔊 듣고 알맞은 단어를 고르세요.", say: "three", kr: "쓰리", o: ["three", "tree", "free", "there"], ex: "three(셋)는 혀를 이 사이에 두는 th 소리로 시작해요." },
            { k: "🔊 듣고 알맞은 단어를 고르세요.", say: "shop", kr: "샵", o: ["shop", "chop", "ship", "stop"], ex: "shop(가게)은 sh ‘쉬’ 소리로 시작해요." },
            { k: "그림에 알맞은 단어는?", show: "🧀", emoShow: 1, o: ["cheese", "these", "chess", "cheers"], ex: "cheese(치즈)는 ch ‘취’ 소리로 시작해요." },
            { k: "그림에 알맞은 단어는?", show: "🐳", emoShow: 1, o: ["whale", "wheel", "while", "well"], ex: "whale(고래)은 wh ‘우’ 소리로 시작해요." },
            { k: "그림에 알맞은 단어는?", show: "🧦", emoShow: 1, o: ["sock", "sack", "suck", "shock"], ex: "sock(양말)은 ck ‘ㅋ’ 소리로 끝나요." },
            { k: "그림에 알맞은 단어는?", show: "🤴", emoShow: 1, o: ["king", "kick", "kind", "sing"], ex: "king(왕)은 ng ‘응’ 소리로 끝나요." },
            { k: "그림에 알맞은 단어는?", show: "🍱", emoShow: 1, o: ["lunch", "launch", "bunch", "lungs"], ex: "lunch(점심)는 ch ‘취’ 소리로 끝나요." },
            { k: "‘쉬’ 소리를 내는 글자 짝은?", o: ["sh", "ch", "th", "wh"], ex: "sh는 ‘쉬’ 소리예요. ship, fish." },
            { k: "‘취’ 소리를 내는 글자 짝은?", o: ["ch", "sh", "ck", "ng"], ex: "ch는 ‘취’ 소리예요. chair, lunch." },
            { k: "duck과 back에 함께 들어 있는 글자 짝은?", o: ["ck", "ch", "sh", "th"], ex: "du + ck, ba + ck. 둘 다 ck ‘ㅋ’ 소리로 끝나요." },
            { k: "빈칸에 알맞은 글자 짝은? (🐚 조개)", show: "🐚  _ _ ell", o: ["sh", "ch", "th", "wh"], ex: "shell(조개껍데기)은 sh로 시작해요." }
          ]
        },
        {
          id: "1-7", title: "마법의 e와 긴 모음", en: "Magic e & long vowels", ico: "✨",
          goal: "끝에 e가 붙거나 ee·ea가 있을 때 모음을 길게 읽어요.",
          learn: "<p>단어 끝의 <b>e</b>는 소리가 나지 않지만, 앞의 모음을 <b>알파벳 이름</b>대로 읽게 해요. 그래서 ‘마법의 e’라고 불러요.</p>" +
            "<table class='snd'><tr><th>짧은 소리</th><th></th><th>마법의 e</th></tr>" +
            "<tr><td>cap 캡 (모자)</td><td>→</td><td>cape 케이프 (망토)</td></tr>" +
            "<tr><td>kit 킷 (도구 세트)</td><td>→</td><td>kite 카이트 (연)</td></tr>" +
            "<tr><td>hop 합 (깡충 뛰다)</td><td>→</td><td>hope 호프 (희망)</td></tr>" +
            "<tr><td>cub 컵 (새끼 곰)</td><td>→</td><td>cube 큐브 (정육면체)</td></tr></table>" +
            "<p><b>ee</b>와 <b>ea</b>는 ‘이-’ 하고 길게 읽어요. 👉 tree 나무, sea 바다</p>" +
            "<p class='tip'>💡 a-e는 ‘에이’, i-e는 ‘아이’, o-e는 ‘오우’, u-e는 ‘유’로 읽어요.</p>",
          cards: [
            { w: "cake", ko: "케이크", e: "🎂" }, { w: "game", ko: "게임", e: "🎮" }, { w: "kite", ko: "연", e: "🪁" },
            { w: "bike", ko: "자전거", e: "🚲" }, { w: "nine", ko: "아홉", e: "9️⃣" }, { w: "home", ko: "집", e: "🏠" },
            { w: "bone", ko: "뼈", e: "🦴" }, { w: "rose", ko: "장미", e: "🌹" }, { w: "cube", ko: "정육면체", e: "🧊" },
            { w: "bee", ko: "벌", e: "🐝" }, { w: "tree", ko: "나무", e: "🌳" }, { w: "sea", ko: "바다", e: "🌊" }
          ],
          practice: [
            { k: "🔊 듣고 알맞은 단어를 고르세요.", say: "kite", kr: "카이트", o: ["kite", "kit", "cute", "kid"], ex: "kite(연)의 i는 마법의 e 때문에 ‘아이’로 읽어요." },
            { k: "cap 끝에 e를 붙이면 어떻게 읽나요?", show: "cap → cape", o: ["케이프", "캡", "컵", "캅"], ex: "마법의 e 때문에 a를 ‘에이’로 읽어요. cape(망토)." },
            { k: "그림에 알맞은 단어는?", show: "🎂", emoShow: 1, o: ["cake", "cak", "coke", "cook"], ex: "cake(케이크)예요. a-e는 ‘에이’." },
            { k: "그림에 알맞은 단어는?", show: "🐝", emoShow: 1, o: ["bee", "be", "beg", "bye"], ex: "bee(벌)는 ee ‘이-’ 소리예요." },
            { k: "‘희망’을 뜻하는 단어는?", o: ["hope", "hop", "hip", "hoop"], ex: "hope(희망)는 o-e ‘오우’ 소리예요. hop은 ‘깡충 뛰다’예요." }
          ],
          quiz: [
            { k: "🔊 듣고 알맞은 단어를 고르세요.", say: "bike", kr: "바이크", o: ["bike", "bake", "bite", "back"], ex: "bike(자전거)의 i-e는 ‘아이’ 소리예요." },
            { k: "🔊 듣고 알맞은 단어를 고르세요.", say: "home", kr: "홈", o: ["home", "hum", "hole", "hope"], ex: "home(집)의 o-e는 ‘오우’ 소리예요." },
            { k: "🔊 듣고 알맞은 단어를 고르세요.", say: "cube", kr: "큐브", o: ["cube", "cub", "cute", "cab"], ex: "cube(정육면체)의 u-e는 ‘유’ 소리예요." },
            { k: "그림에 알맞은 단어는?", show: "🌹", emoShow: 1, o: ["rose", "rod", "nose", "ride"], ex: "rose(장미)예요." },
            { k: "그림에 알맞은 단어는?", show: "🦴", emoShow: 1, o: ["bone", "bun", "cone", "tone"], ex: "bone(뼈)이에요." },
            { k: "그림에 알맞은 단어는?", show: "🌳", emoShow: 1, o: ["tree", "three", "free", "try"], ex: "tree(나무)는 ee ‘이-’ 소리예요." },
            { k: "그림에 알맞은 단어는?", show: "🎮", emoShow: 1, o: ["game", "gum", "gate", "came"], ex: "game(게임)의 a-e는 ‘에이’ 소리예요." },
            { k: "그림에 알맞은 단어는?", show: "9️⃣", emoShow: 1, o: ["nine", "line", "mine", "nice"], ex: "nine(아홉, 9)이에요." },
            { k: "마법의 e가 있는 단어는?", o: ["made", "mad", "map", "man"], ex: "made는 끝의 e 때문에 a를 ‘에이’로 읽어요." },
            { k: "kit 끝에 e를 붙이면 어떻게 읽나요?", show: "kit → kite", o: ["카이트", "킷", "키트", "케이트"], ex: "마법의 e 때문에 i를 ‘아이’로 읽어요. kite(연)." },
            { k: "🔊 듣고 알맞은 단어를 고르세요.", say: "seat", kr: "시트", o: ["seat", "set", "sat", "sit"], ex: "seat(좌석)의 ea는 ‘이-’ 소리예요." },
            { k: "모음을 ‘아이’로 읽는 단어는?", o: ["ride", "red", "rid", "rod"], ex: "ride(타다)의 i-e는 ‘아이’ 소리예요." }
          ]
        },
        {
          id: "1-8", title: "사이트워드", en: "Sight words", ico: "👀",
          goal: "자주 쓰는 단어를 보자마자 읽고 뜻을 알아요.",
          learn: "<p>영어 글에 아주 자주 나오는 단어를 <b>사이트워드</b>라고 해요. 소리 규칙대로 읽히지 않는 것도 많아서, <b>눈으로 통째로</b> 익히는 게 좋아요.</p>" +
            "<table class='snd'><tr><th>사람</th><td>I 나 · you 너 · he 그 · she 그녀 · we 우리 · they 그들</td></tr>" +
            "<tr><th>가리키기</th><td>this 이것 · that 저것 · it 그것 · my 나의 · your 너의</td></tr>" +
            "<tr><th>묻기</th><td>what 무엇 · where 어디 · who 누구 · how 어떻게</td></tr>" +
            "<tr><th>동작</th><td>is · are · have 가지다 · like 좋아하다 · said 말했다</td></tr></table>" +
            "<p class='tip'>💡 they(그들은)·them(그들을)·then(그때), where(어디)·were(~였다)처럼 생김새가 비슷한 단어를 조심해요.</p>",
          cards: [
            { w: "I", ko: "나는" }, { w: "you", ko: "너는" }, { w: "she", ko: "그녀는" }, { w: "we", ko: "우리는" },
            { w: "they", ko: "그들은" }, { w: "this", ko: "이것" }, { w: "that", ko: "저것" }, { w: "my", ko: "나의" },
            { w: "what", ko: "무엇" }, { w: "where", ko: "어디" }, { w: "who", ko: "누구" }, { w: "said", ko: "말했다" }
          ],
          practice: [
            { k: "‘우리는’에 알맞은 단어는?", o: ["we", "me", "he", "be"], ex: "we는 ‘우리는’이에요." },
            { k: "‘무엇’에 알맞은 단어는?", o: ["what", "want", "that", "when"], ex: "what은 ‘무엇’이에요." },
            { k: "🔊 듣고 알맞은 단어를 고르세요.", say: "they", kr: "데이", o: ["they", "them", "then", "the"], ex: "they(그들은)예요." },
            { k: "‘말했다’에 알맞은 단어는?", o: ["said", "sad", "sat", "saw"], ex: "said는 ‘말했다’예요. 읽을 때는 ‘세드’예요." },
            { k: "‘너의’에 알맞은 단어는?", o: ["your", "you", "our", "four"], ex: "your는 ‘너의’예요." }
          ],
          quiz: [
            { k: "‘그것은’에 알맞은 단어는?", o: ["it", "in", "is", "if"], ex: "it은 ‘그것은’이에요." },
            { k: "‘누구’에 알맞은 단어는?", o: ["who", "how", "why", "two"], ex: "who는 ‘누구’예요." },
            { k: "‘가지고 있다’에 알맞은 단어는?", o: ["have", "give", "live", "love"], ex: "have는 ‘가지고 있다’예요." },
            { k: "‘저것’에 알맞은 단어는?", o: ["that", "this", "than", "then"], ex: "that은 ‘저것’, this는 ‘이것’이에요." },
            { k: "🔊 듣고 알맞은 단어를 고르세요.", say: "where", kr: "웨어", o: ["where", "were", "here", "there"], ex: "where(어디)예요." },
            { k: "🔊 듣고 알맞은 단어를 고르세요.", say: "was", kr: "워즈", o: ["was", "saw", "has", "wax"], ex: "was(~였다)예요. saw와 글자 순서가 반대예요." },
            { k: "🔊 듣고 알맞은 단어를 고르세요.", say: "said", kr: "세드", o: ["said", "sad", "side", "seed"], ex: "said(말했다)예요." },
            { k: "빈칸에 알맞은 단어는? (나의)", show: "This is ___ bag.", o: ["my", "me", "I", "by"], ex: "This is my bag. 이것은 나의 가방이다." },
            { k: "빈칸에 알맞은 단어는? (그녀는)", show: "___ is my friend.", o: ["She", "He", "The", "See"], ex: "She is my friend. 그녀는 내 친구다." },
            { k: "빈칸에 알맞은 단어는? (좋아한다)", show: "I ___ apples.", o: ["like", "look", "lake", "line"], ex: "I like apples. 나는 사과를 좋아한다." },
            { k: "‘~에게, ~로’에 알맞은 단어는?", o: ["to", "do", "go", "so"], ex: "to는 ‘~에게, ~로’예요. go to school(학교에 가다)." },
            { k: "빈칸에 알맞은 단어는? (어디)", show: "___ are you?", o: ["Where", "What", "When", "Who"], ex: "Where are you? 너는 어디에 있니?" }
          ]
        }
      ]
    },

    // =====================================================================
    //  2단계 기초 어휘 (words 로 문항을 자동으로 만들어요)
    // =====================================================================
    {
      n: 2, name: "기초 어휘", en: "First Words", ico: "🖼️", color: "#3f9a76", ready: true,
      desc: "생활 주제별로 꼭 필요한 낱말을 익혀요.",
      units: [
        {
          id: "2-1", title: "가족과 사람", en: "Family & people", ico: "👨‍👩‍👧",
          goal: "가족과 주변 사람을 영어로 말해요.",
          learn: "<p>가족을 소개할 때는 <b>This is my ___.</b>(이 사람은 나의 ___야.)라고 말해요.</p>" +
            "<ul><li>sister는 언니·누나·여동생을 모두 뜻해요. brother도 형·오빠·남동생을 모두 뜻해요.</li>" +
            "<li>나이를 나누고 싶으면 <b>older</b>(나이 많은), <b>younger</b>(나이 어린)를 붙여요. 👉 my older sister 우리 언니</li>" +
            "<li>엄마·아빠는 mom·dad, 조금 더 정중하게는 mother·father라고 해요.</li></ul>" +
            "<p class='tip'>💡 카드를 누르면 발음을 들을 수 있어요. 따라 말해 보세요.</p>",
          words: [
            { w: "mom", ko: "엄마", e: "👩" }, { w: "dad", ko: "아빠", e: "👨" }, { w: "sister", ko: "언니, 여동생", e: "👧" },
            { w: "brother", ko: "형, 남동생", e: "👦" }, { w: "grandma", ko: "할머니", e: "👵" }, { w: "grandpa", ko: "할아버지", e: "👴" },
            { w: "baby", ko: "아기", e: "👶" }, { w: "family", ko: "가족", e: "👨‍👩‍👧" }, { w: "friend", ko: "친구", e: "🤝" },
            { w: "teacher", ko: "선생님", e: "🧑‍🏫" }, { w: "uncle", ko: "삼촌" }, { w: "aunt", ko: "이모, 고모" }
          ],
          sent: [
            { k: "빈칸에 알맞은 단어는?", show: "This is my ___. 👵", o: ["grandma", "grandpa", "sister", "teacher"], ex: "This is my grandma. 이분은 우리 할머니야." },
            { k: "빈칸에 알맞은 단어는? (엄마의 엄마)", show: "My mom's mother is my ___.", o: ["grandma", "sister", "aunt", "baby"], ex: "엄마의 엄마는 grandma(할머니)예요." },
            { k: "빈칸에 알맞은 단어는?", show: "Mr. Kim teaches English. He is my ___.", o: ["teacher", "brother", "friend", "uncle"], ex: "영어를 가르치는 분은 teacher(선생님)예요." }
          ]
        },
        {
          id: "2-2", title: "학교와 교실", en: "School things", ico: "🎒",
          goal: "교실 물건과 학교생활 낱말을 알아요.",
          learn: "<p>물건 하나를 말할 때는 앞에 <b>a</b>를 붙여요. 👉 a pencil, a bag</p>" +
            "<ul><li>모음 소리(a, e, i, o, u)로 시작하면 <b>an</b>을 써요. 👉 an eraser</li>" +
            "<li>두 개 이상이면 끝에 <b>-s</b>를 붙여요. 👉 two books, three pencils</li>" +
            "<li>scissors(가위)와 glasses(안경)는 늘 -s를 붙여 써요.</li></ul>" +
            "<p class='tip'>💡 교실에서 자주 듣는 말: Open your book. (책을 펴세요.) Sit down, please. (앉으세요.)</p>",
          words: [
            { w: "desk", ko: "책상" }, { w: "chair", ko: "의자", e: "🪑" }, { w: "book", ko: "책", e: "📕" },
            { w: "pencil", ko: "연필", e: "✏️" }, { w: "eraser", ko: "지우개" }, { w: "bag", ko: "가방", e: "🎒" },
            { w: "ruler", ko: "자", e: "📏" }, { w: "scissors", ko: "가위", e: "✂️" }, { w: "notebook", ko: "공책" },
            { w: "school", ko: "학교", e: "🏫" }, { w: "clock", ko: "시계", e: "🕐" }, { w: "glue", ko: "풀" }
          ],
          sent: [
            { k: "빈칸에 알맞은 단어는?", show: "I write with a ___. ✏️", o: ["pencil", "ruler", "eraser", "clock"], ex: "I write with a pencil. 나는 연필로 쓴다." },
            { k: "빈칸에 알맞은 단어는?", show: "Sit on the ___, please.", o: ["chair", "clock", "ruler", "book"], ex: "Sit on the chair. 의자에 앉으세요." },
            { k: "빈칸에 알맞은 단어는?", show: "Put your books in your ___.", o: ["bag", "glue", "clock", "ruler"], ex: "책은 bag(가방)에 넣어요." }
          ]
        },
        {
          id: "2-3", title: "음식과 과일", en: "Food & fruit", ico: "🍎",
          goal: "자주 먹는 음식과 과일 이름을 알아요.",
          learn: "<p>좋아하는 음식을 말할 때는 <b>I like ___.</b>(나는 ___을 좋아해.)라고 해요.</p>" +
            "<ul><li>셀 수 있는 과일은 -s를 붙여 말해요. 👉 I like apples. I like bananas.</li>" +
            "<li>milk, water, juice, bread, rice는 하나, 둘 세지 않아요. 👉 I like milk.</li>" +
            "<li>마실 것은 <b>drink</b>, 먹을 것은 <b>eat</b>를 써요. 👉 drink milk, eat bread</li></ul>" +
            "<p class='tip'>💡 apple, egg, orange는 모음 소리로 시작해서 an을 써요. 👉 an apple, an egg</p>",
          words: [
            { w: "apple", ko: "사과", e: "🍎" }, { w: "banana", ko: "바나나", e: "🍌" }, { w: "bread", ko: "빵", e: "🍞" },
            { w: "milk", ko: "우유", e: "🥛" }, { w: "egg", ko: "달걀", e: "🥚" }, { w: "rice", ko: "밥, 쌀", e: "🍚" },
            { w: "water", ko: "물", e: "💧" }, { w: "juice", ko: "주스", e: "🧃" }, { w: "pizza", ko: "피자", e: "🍕" },
            { w: "orange", ko: "오렌지", e: "🍊" }, { w: "grape", ko: "포도", e: "🍇" }, { w: "carrot", ko: "당근", e: "🥕" },
            { w: "cookie", ko: "쿠키", e: "🍪" }
          ],
          sent: [
            { k: "빈칸에 알맞은 단어는?", show: "I drink ___ every morning.", o: ["milk", "bread", "rice", "pizza"], ex: "마실 수 있는 것은 milk(우유)예요." },
            { k: "빈칸에 알맞은 단어는?", show: "A ___ is long and yellow.", o: ["banana", "grape", "orange", "carrot"], ex: "길고 노란 것은 banana(바나나)예요." },
            { k: "빈칸에 알맞은 단어는?", show: "I'm thirsty. Can I have some ___?", o: ["water", "bread", "pizza", "rice"], ex: "목이 마를 때는 water(물)를 마셔요." }
          ]
        },
        {
          id: "2-4", title: "동물", en: "Animals", ico: "🐯",
          goal: "주변 동물과 동물원 동물 이름을 알아요.",
          learn: "<p>동물이 할 수 있는 일은 <b>can</b>으로 말해요.</p>" +
            "<ul><li>A bird can fly. 새는 날 수 있어요.</li>" +
            "<li>A fish can swim. 물고기는 헤엄칠 수 있어요.</li>" +
            "<li>A rabbit can jump. 토끼는 뛸 수 있어요.</li></ul>" +
            "<p>여러 마리는 -s를 붙여요. 👉 two cats, three dogs. 하지만 fish는 여러 마리여도 보통 fish예요.</p>" +
            "<p class='tip'>💡 elephant는 모음 소리로 시작해서 an elephant라고 해요.</p>",
          words: [
            { w: "dog", ko: "개", e: "🐶" }, { w: "cat", ko: "고양이", e: "🐱" }, { w: "bird", ko: "새", e: "🐦" },
            { w: "fish", ko: "물고기", e: "🐟" }, { w: "rabbit", ko: "토끼", e: "🐰" }, { w: "horse", ko: "말", e: "🐴" },
            { w: "cow", ko: "소", e: "🐮" }, { w: "pig", ko: "돼지", e: "🐷" }, { w: "lion", ko: "사자", e: "🦁" },
            { w: "tiger", ko: "호랑이", e: "🐯" }, { w: "monkey", ko: "원숭이", e: "🐵" }, { w: "elephant", ko: "코끼리", e: "🐘" },
            { w: "bear", ko: "곰", e: "🐻" }, { w: "frog", ko: "개구리", e: "🐸" }
          ],
          sent: [
            { k: "빈칸에 알맞은 단어는?", show: "A ___ can fly.", o: ["bird", "fish", "pig", "cow"], ex: "날 수 있는 동물은 bird(새)예요." },
            { k: "빈칸에 알맞은 단어는?", show: "A ___ lives in the water.", o: ["fish", "horse", "tiger", "rabbit"], ex: "물속에 사는 동물은 fish(물고기)예요." },
            { k: "빈칸에 알맞은 단어는?", show: "The ___ has a long nose and big ears.", o: ["elephant", "monkey", "rabbit", "tiger"], ex: "코가 길고 귀가 큰 동물은 elephant(코끼리)예요." }
          ]
        },
        {
          id: "2-5", title: "숫자와 색깔", en: "Numbers & colors", ico: "🎨",
          goal: "1~20의 수와 기본 색깔을 말해요.",
          learn: "<p><b>숫자</b>: one 1, two 2, three 3, four 4, five 5, six 6, seven 7, eight 8, nine 9, ten 10, eleven 11, twelve 12</p>" +
            "<ul><li>13~19는 끝에 <b>-teen</b>을 붙여요. 👉 fourteen 14, fifteen 15</li>" +
            "<li>20은 <b>twenty</b>예요. 13(thirteen)과 30(thirty)을 헷갈리지 않게 조심해요.</li></ul>" +
            "<p><b>색깔</b>: red 빨강, blue 파랑, green 초록, yellow 노랑, black 검정, white 하양, pink 분홍, purple 보라, brown 갈색</p>" +
            "<p class='tip'>💡 색깔은 물건 앞에 와요. 👉 a red apple 빨간 사과, a blue bag 파란 가방</p>",
          words: [
            { w: "three", ko: "3, 셋", e: "3️⃣" }, { w: "five", ko: "5, 다섯", e: "5️⃣" }, { w: "seven", ko: "7, 일곱", e: "7️⃣" },
            { w: "eight", ko: "8, 여덟", e: "8️⃣" }, { w: "twelve", ko: "12, 열둘" }, { w: "twenty", ko: "20, 스물" },
            { w: "red", ko: "빨간색", e: "🔴" }, { w: "blue", ko: "파란색", e: "🔵" }, { w: "green", ko: "초록색", e: "🟢" },
            { w: "yellow", ko: "노란색", e: "🟡" }, { w: "black", ko: "검은색", e: "⚫" }, { w: "white", ko: "흰색", e: "⚪" },
            { w: "purple", ko: "보라색", e: "🟣" }, { w: "brown", ko: "갈색", e: "🟤" }
          ],
          sent: [
            { k: "빈칸에 알맞은 단어는? (2 + 3)", show: "Two and three is ___.", o: ["five", "four", "six", "seven"], ex: "2 + 3 = 5, five예요." },
            { k: "빈칸에 알맞은 단어는?", show: "Bananas are ___.", o: ["yellow", "purple", "blue", "black"], ex: "바나나는 yellow(노란색)예요." },
            { k: "빈칸에 알맞은 단어는?", show: "Snow is ___.", o: ["white", "green", "brown", "red"], ex: "눈은 white(흰색)예요." }
          ]
        },
        {
          id: "2-6", title: "몸과 옷", en: "Body & clothes", ico: "👕",
          goal: "몸의 부분과 옷 이름을 알아요.",
          learn: "<p>몸의 부분 중 두 개인 것은 보통 -s를 붙여 말해요. 👉 eyes 눈, ears 귀, hands 손</p>" +
            "<ul><li>foot(발)의 여럿은 <b>feet</b>예요. 모양이 바뀌는 특별한 단어예요.</li>" +
            "<li>pants(바지), shoes(신발), socks(양말), glasses(안경)는 짝으로 쓰여서 -s를 붙여요.</li>" +
            "<li>옷을 입고 있다고 말할 때는 <b>wear</b>를 써요. 👉 I wear a hat. 나는 모자를 쓴다.</li></ul>" +
            "<p class='tip'>💡 I see with my eyes. I hear with my ears. 몸과 하는 일을 짝지어 외워요.</p>",
          words: [
            { w: "eye", ko: "눈", e: "👁️" }, { w: "ear", ko: "귀", e: "👂" }, { w: "nose", ko: "코", e: "👃" },
            { w: "mouth", ko: "입", e: "👄" }, { w: "hand", ko: "손", e: "✋" }, { w: "foot", ko: "발", e: "🦶" },
            { w: "leg", ko: "다리", e: "🦵" }, { w: "shirt", ko: "셔츠", e: "👕" }, { w: "pants", ko: "바지", e: "👖" },
            { w: "shoes", ko: "신발", e: "👟" }, { w: "cap", ko: "모자(야구모자)", e: "🧢" }, { w: "socks", ko: "양말", e: "🧦" },
            { w: "dress", ko: "원피스, 드레스", e: "👗" }, { w: "glasses", ko: "안경", e: "👓" }
          ],
          sent: [
            { k: "빈칸에 알맞은 단어는?", show: "I see with my ___.", o: ["eyes", "ears", "hands", "legs"], ex: "보는 것은 eyes(눈)로 해요." },
            { k: "빈칸에 알맞은 단어는?", show: "I smell with my ___.", o: ["nose", "mouth", "hand", "foot"], ex: "냄새는 nose(코)로 맡아요." },
            { k: "빈칸에 알맞은 단어는?", show: "I wear ___ on my feet.", o: ["shoes", "glasses", "shirts", "caps"], ex: "발에 신는 것은 shoes(신발)예요." }
          ]
        },
        {
          id: "2-7", title: "날씨·요일·달", en: "Weather & calendar", ico: "☀️",
          goal: "날씨를 말하고, 요일과 달 이름을 알아요.",
          learn: "<p>날씨는 <b>It's ___ today.</b>(오늘은 ___해.)라고 말해요. 👉 It's sunny today.</p>" +
            "<ul><li>sun → sunny 맑은, rain → rainy 비 오는, cloud → cloudy 흐린, snow → snowy 눈 오는, wind → windy 바람 부는</li>" +
            "<li>요일: Monday 월 · Tuesday 화 · Wednesday 수 · Thursday 목 · Friday 금 · Saturday 토 · Sunday 일</li>" +
            "<li>달: January 1월 · February 2월 · March 3월 · … · July 7월 · … · December 12월</li></ul>" +
            "<p class='tip'>💡 요일과 달 이름은 언제나 <b>대문자</b>로 시작해요.</p>",
          words: [
            { w: "sunny", ko: "맑은", e: "☀️" }, { w: "rainy", ko: "비 오는", e: "🌧️" }, { w: "cloudy", ko: "흐린", e: "☁️" },
            { w: "snowy", ko: "눈 오는", e: "❄️" }, { w: "windy", ko: "바람 부는", e: "🌬️" }, { w: "hot", ko: "더운", e: "🥵" },
            { w: "cold", ko: "추운", e: "🥶" }, { w: "Monday", ko: "월요일" }, { w: "Friday", ko: "금요일" },
            { w: "Sunday", ko: "일요일" }, { w: "Saturday", ko: "토요일" }, { w: "March", ko: "3월" },
            { w: "July", ko: "7월" }, { w: "December", ko: "12월" }
          ],
          sent: [
            { k: "빈칸에 알맞은 단어는?", show: "It's ___ today. Take your umbrella. ☂️", o: ["rainy", "sunny", "snowy", "windy"], ex: "우산을 챙기라고 했으니 rainy(비 오는) 날이에요." },
            { k: "빈칸에 알맞은 단어는?", show: "The day after Saturday is ___.", o: ["Sunday", "Monday", "Friday", "Tuesday"], ex: "토요일 다음 날은 Sunday(일요일)예요." },
            { k: "빈칸에 알맞은 단어는?", show: "Christmas is in ___.", o: ["December", "March", "July", "October"], ex: "크리스마스는 December(12월)에 있어요." }
          ]
        },
        {
          id: "2-8", title: "장소와 교통", en: "Places & transport", ico: "🚌",
          goal: "동네 장소와 탈것 이름을 말해요.",
          learn: "<p>어디에 가는지는 <b>go to ___</b>로 말해요. 👉 I go to the park. 나는 공원에 가.</p>" +
            "<ul><li>무엇을 타고 가는지는 <b>by ___</b>로 말해요. 👉 by bus 버스로, by subway 지하철로</li>" +
            "<li>걸어서 갈 때는 <b>on foot</b>이라고 해요.</li>" +
            "<li>school, home은 보통 the 없이 써요. 👉 go to school, go home</li></ul>" +
            "<p class='tip'>💡 I go to school by bus. 나는 버스를 타고 학교에 가요. 내 이야기로 바꿔 말해 보세요.</p>",
          words: [
            { w: "school", ko: "학교", e: "🏫" }, { w: "park", ko: "공원", e: "🏞️" }, { w: "hospital", ko: "병원", e: "🏥" },
            { w: "library", ko: "도서관", e: "📚" }, { w: "store", ko: "가게", e: "🏪" }, { w: "home", ko: "집", e: "🏠" },
            { w: "bank", ko: "은행", e: "🏦" }, { w: "bus", ko: "버스", e: "🚌" }, { w: "car", ko: "자동차", e: "🚗" },
            { w: "bike", ko: "자전거", e: "🚲" }, { w: "train", ko: "기차", e: "🚆" }, { w: "subway", ko: "지하철", e: "🚇" },
            { w: "airplane", ko: "비행기", e: "✈️" }
          ],
          sent: [
            { k: "빈칸에 알맞은 단어는?", show: "I borrow books at the ___.", o: ["library", "hospital", "bank", "park"], ex: "책을 빌리는 곳은 library(도서관)예요." },
            { k: "빈칸에 알맞은 단어는?", show: "I am sick. I go to the ___.", o: ["hospital", "library", "store", "park"], ex: "아플 때는 hospital(병원)에 가요." },
            { k: "빈칸에 알맞은 단어는?", show: "I go to school by ___. 🚲", o: ["bike", "bus", "car", "train"], ex: "그림이 자전거라서 by bike예요." }
          ]
        }
      ]
    },

    // =====================================================================
    //  3단계 문장 기초 · 4단계 문법 확장 · 5단계 짧은 글 읽기·쓰기 (지문 문항은 p: 지문 이름)
    // =====================================================================
    {
      n: 3, name: "문장 기초", en: "First Sentences", ico: "🧱", color: "#2f8f9d", ready: true,
      desc: "be동사·일반동사로 문장을 만들고, 부정문·의문문을 익혀요.",
      units: [
        {
          id: "3-1", title: "인칭대명사", en: "I, you, he, she…", ico: "🙋",
          goal: "I, you, he, she, it, we, they를 구별해요.",
          learn: "<p>사람이나 물건의 이름을 되풀이하지 않으려고 대신 쓰는 말을 <b>인칭대명사</b>라고 해요. 문장의 주인공(주어) 자리에 써요.</p>" +
            "<table class='snd'><tr><th>하나</th><th>뜻</th><th>여럿</th><th>뜻</th></tr>" +
            "<tr><td>I</td><td>나는</td><td>we</td><td>우리는</td></tr>" +
            "<tr><td>you</td><td>너는</td><td>you</td><td>너희는</td></tr>" +
            "<tr><td>he / she</td><td>그는 / 그녀는</td><td>they</td><td>그들은</td></tr>" +
            "<tr><td>it</td><td>그것은</td><td>they</td><td>그것들은</td></tr></table>" +
            "<ul><li>Mina is my friend. → <b>She</b> is kind.</li>" +
            "<li>Tom and I → <b>We</b>, &nbsp;you and Mina → <b>You</b>, &nbsp;my books → <b>They</b></li></ul>" +
            "<p class='tip'>💡 ‘나와 친구’처럼 나(I)가 들어가면 we, 너(you)가 들어가면 you로 바꿔요. 동물과 물건 하나는 보통 it이에요.</p>",
          practice: [
            { k: "‘우리는’에 알맞은 말은?", o: ["We", "They", "You", "He"], ex: "we는 ‘우리는’이에요." },
            { k: "빈칸에 알맞은 말은?", show: "Minho is my friend. ___ is kind.", o: ["He", "She", "It", "They"], ex: "Minho는 남자 한 명이라서 He로 받아요." },
            { k: "빈칸에 알맞은 말은?", show: "My mom is a nurse. ___ works at a hospital.", o: ["She", "He", "It", "We"], ex: "my mom(엄마)은 여자 한 명이라서 She로 받아요." },
            { k: "빈칸에 알맞은 말은?", show: "I have a cat. ___ is white.", o: ["It", "They", "We", "You"], ex: "고양이 한 마리는 It으로 받아요." },
            { k: "빈칸에 알맞은 말은?", show: "Jisu and I are friends. ___ are in Class 3.", o: ["We", "They", "You", "She"], ex: "Jisu and I(지수와 나)는 We(우리는)로 받아요." }
          ],
          quiz: [
            { k: "빈칸에 알맞은 말은?", show: "___ am a student.", o: ["I", "You", "He", "They"], ex: "am과 함께 쓰는 말은 I예요. I am a student. 나는 학생이다." },
            { k: "빈칸에 알맞은 말은?", show: "Tom and Jerry are funny. ___ are on TV.", o: ["They", "We", "He", "It"], ex: "Tom and Jerry(두 명)는 They로 받아요." },
            { k: "빈칸에 알맞은 말은?", show: "This is my sister. ___ is ten.", o: ["She", "He", "It", "They"], ex: "my sister(여자 한 명)는 She로 받아요." },
            { k: "빈칸에 알맞은 말은?", show: "Look at the bird! ___ can sing.", o: ["It", "She", "They", "We"], ex: "새 한 마리는 It으로 받아요." },
            { k: "빈칸에 알맞은 말은?", show: "Mr. Park is our teacher. ___ is tall.", o: ["He", "She", "It", "We"], ex: "Mr.는 남자에게 붙여요. 그래서 He로 받아요." },
            { k: "빈칸에 알맞은 말은?", show: "You and Minji play soccer. ___ play every day.", o: ["You", "We", "They", "She"], ex: "You and Minji(너와 민지)는 You(너희는)로 받아요." },
            { k: "‘그것은’에 알맞은 말은?", o: ["it", "its", "he", "at"], ex: "it은 ‘그것은’이에요. its는 ‘그것의’예요." },
            { k: "빈칸에 알맞은 말은?", show: "My books are on the desk. ___ are new.", o: ["They", "It", "We", "He"], ex: "my books(책 여러 권)는 They로 받아요." },
            { k: "빈칸에 알맞은 말은?", show: "My brother and I like pizza. ___ eat it on Fridays.", o: ["We", "They", "You", "He"], ex: "My brother and I(형과 나)는 We로 받아요." },
            { k: "밑줄 친 The dog 대신 쓸 수 있는 말은?", show: "The dog is hungry.", o: ["It", "We", "They", "She"], ex: "개 한 마리는 It으로 받아요." },
            { k: "미나가 자기 이야기를 해요. 빈칸에 알맞은 말은?", show: "Mina says, \"___ like music.\"", o: ["I", "She", "You", "We"], ex: "자기 자신을 말할 때는 I(나는)를 써요." },
            { k: "‘너희는’에 알맞은 말은?", o: ["you", "your", "we", "they"], ex: "you는 ‘너는’과 ‘너희는’을 모두 뜻해요." }
          ]
        },
        {
          id: "3-2", title: "be동사 am·is·are", en: "am / is / are", ico: "🟰",
          goal: "주어에 맞게 am, is, are를 골라요.",
          learn: "<p><b>be동사</b>는 ‘~이다’, ‘~에 있다’라는 뜻이에요. 앞에 오는 주어에 따라 모양이 바뀌어요.</p>" +
            "<table class='snd'><tr><th>주어</th><th>be동사</th><th>줄임말</th></tr>" +
            "<tr><td>I</td><td>am</td><td>I'm</td></tr>" +
            "<tr><td>he / she / it / 이름 하나</td><td>is</td><td>he's, she's, it's</td></tr>" +
            "<tr><td>you / we / they / 여럿</td><td>are</td><td>you're, we're, they're</td></tr></table>" +
            "<ul><li>I <b>am</b> a student. 나는 학생이다.</li>" +
            "<li>Mina <b>is</b> in her room. 미나는 자기 방에 있다.</li>" +
            "<li>Tom and Jiho <b>are</b> friends. 톰과 지호는 친구다.</li></ul>" +
            "<p class='tip'>💡 한 사람·한 개면 is, 둘 이상이면 are. I는 언제나 am이에요.</p>",
          practice: [
            { k: "빈칸에 알맞은 말은?", show: "I ___ hungry.", o: ["am", "is", "are", "be"], ex: "I 다음에는 am을 써요." },
            { k: "빈칸에 알맞은 말은?", show: "She ___ my friend.", o: ["is", "am", "are", "be"], ex: "she 다음에는 is를 써요." },
            { k: "빈칸에 알맞은 말은?", show: "They ___ at school.", o: ["are", "is", "am", "be"], ex: "they 다음에는 are를 써요." },
            { k: "I am을 줄여 쓴 것은?", o: ["I'm", "Im'", "I'am", "I's"], ex: "I am → I'm. a 자리에 '(어퍼스트로피)를 써요." },
            { k: "빈칸에 알맞은 말은?", show: "Minho and Jiho ___ brothers.", o: ["are", "is", "am", "be"], ex: "두 사람(여럿)이라서 are를 써요." }
          ],
          quiz: [
            { k: "빈칸에 알맞은 말은?", show: "You ___ kind.", o: ["are", "is", "am", "be"], ex: "you 다음에는 are를 써요." },
            { k: "빈칸에 알맞은 말은?", show: "It ___ a cute dog.", o: ["is", "are", "am", "be"], ex: "it 다음에는 is를 써요." },
            { k: "빈칸에 알맞은 말은?", show: "We ___ in the same class.", o: ["are", "is", "am", "be"], ex: "we 다음에는 are를 써요." },
            { k: "빈칸에 알맞은 말은?", show: "My dad ___ a cook.", o: ["is", "are", "am", "be"], ex: "my dad(한 사람) 다음에는 is를 써요." },
            { k: "빈칸에 알맞은 말은?", show: "The books ___ on the table.", o: ["are", "is", "am", "be"], ex: "the books(여러 권) 다음에는 are를 써요." },
            { k: "He is를 줄여 쓴 것은?", o: ["He's", "His", "Hes'", "He'is"], ex: "He is → He's. his는 ‘그의’라는 다른 말이에요." },
            { k: "they are를 줄여 쓴 것은?", o: ["they're", "their", "there", "theyr'e"], ex: "they are → they're. their(그들의), there(거기)와 소리가 같아요." },
            { k: "빈칸에 is가 들어갈 문장은?", o: ["Sora ___ happy.", "I ___ happy.", "We ___ happy.", "You ___ happy."], ex: "Sora(한 사람)는 is, I는 am, we와 you는 are예요." },
            { k: "빈칸에 are가 들어갈 문장은?", o: ["Cats ___ cute.", "I ___ tall.", "Mina ___ tall.", "It ___ cute."], ex: "cats(여러 마리)는 are를 써요." },
            { k: "문장의 뜻으로 알맞은 것은?", show: "I am in my room.", o: ["나는 내 방에 있다.", "나는 내 방을 좋아한다.", "너는 네 방에 있다.", "나는 내 방에서 잔다."], ex: "be동사 + 장소는 ‘~에 있다’라는 뜻이에요." },
            { k: "바른 문장은?", o: ["She is a doctor.", "She are a doctor.", "She am a doctor.", "She be a doctor."], ex: "she 다음에는 is를 써요." },
            { k: "바른 문장은?", o: ["Tom and I are hungry.", "Tom and I is hungry.", "Tom and I am hungry.", "Tom and I be hungry."], ex: "Tom and I(우리, 여럿)는 are를 써요." }
          ]
        },
        {
          id: "3-3", title: "be동사 부정문·의문문", en: "isn't / Are you…?", ico: "❓",
          goal: "be동사로 ‘아니다’와 질문을 만들어요.",
          learn: "<p><b>‘아니다’(부정문)</b>: be동사 뒤에 <b>not</b>을 붙여요.</p>" +
            "<ul><li>I am <b>not</b> tired. 나는 피곤하지 않다.</li>" +
            "<li>She is not → <b>isn't</b>, &nbsp;They are not → <b>aren't</b> (I am not은 줄이지 않고 I'm not으로 써요.)</li></ul>" +
            "<p><b>질문(의문문)</b>: be동사를 주어 <b>앞으로</b>보내고 물음표를 붙여요.</p>" +
            "<table class='snd'><tr><th>문장</th><th>질문</th><th>대답</th></tr>" +
            "<tr><td>You are happy.</td><td>Are you happy?</td><td>Yes, I am. / No, I'm not.</td></tr>" +
            "<tr><td>He is tall.</td><td>Is he tall?</td><td>Yes, he is. / No, he isn't.</td></tr>" +
            "<tr><td>They are busy.</td><td>Are they busy?</td><td>Yes, they are. / No, they aren't.</td></tr></table>" +
            "<p class='tip'>💡 ‘너는 ~니?’(Are you)에는 ‘나는’(I)으로 대답해요.</p>",
          practice: [
            { k: "빈칸에 알맞은 말은? (피곤하지 않다)", show: "She ___ tired.", o: ["isn't", "aren't", "not is", "don't"], ex: "she + is not → isn't." },
            { k: "빈칸에 알맞은 말은?", show: "___ you a student?", o: ["Are", "Is", "Am", "Do"], ex: "you와 함께 쓰는 be동사는 are예요. Are you ~?" },
            { k: "질문에 ‘그렇다’고 바르게 대답한 것은?", show: "Is he your brother?", o: ["Yes, he is.", "Yes, he does.", "Yes, he are.", "Yes, it is."], ex: "Is he ~?로 물으면 Yes, he is.로 대답해요." },
            { k: "is not을 줄여 쓴 것은?", o: ["isn't", "is'nt", "isnt'", "i'snt"], ex: "is not → isn't. o 자리에 '를 써요." },
            { k: "빈칸에 알맞은 말은? (집에 없다)", show: "They ___ at home.", o: ["aren't", "isn't", "not are", "don't"], ex: "they + are not → aren't." }
          ],
          quiz: [
            { k: "빈칸에 알맞은 말은? (배고프지 않다)", show: "I ___ hungry.", o: ["am not", "not am", "isn't", "don't"], ex: "I 다음에는 am not을 써요. I'm not hungry." },
            { k: "빈칸에 알맞은 말은? (춥지 않다)", show: "It ___ cold today.", o: ["isn't", "aren't", "am not", "don't"], ex: "it + is not → isn't." },
            { k: "빈칸에 알맞은 말은? (늦지 않았다)", show: "We ___ late.", o: ["aren't", "isn't", "am not", "don't"], ex: "we + are not → aren't." },
            { k: "빈칸에 알맞은 말은?", show: "___ she your teacher?", o: ["Is", "Are", "Am", "Does"], ex: "she와 함께 쓰는 be동사는 is예요. Is she ~?" },
            { k: "빈칸에 알맞은 말은?", show: "___ they your friends?", o: ["Are", "Is", "Do", "Am"], ex: "they와 함께 쓰는 be동사는 are예요. Are they ~?" },
            { k: "질문에 ‘아니다’라고 바르게 대답한 것은?", show: "Are you sleepy?", o: ["No, I'm not.", "No, I don't.", "No, you aren't.", "No, I isn't."], ex: "Are you ~?에는 I로 대답해요. No, I'm not." },
            { k: "질문에 ‘그렇다’고 바르게 대답한 것은?", show: "Is it your pen?", o: ["Yes, it is.", "Yes, it does.", "Yes, I am.", "Yes, its is."], ex: "Is it ~?로 물으면 Yes, it is.로 대답해요." },
            { k: "질문에 ‘아니다’라고 바르게 대답한 것은?", show: "Are they twins?", o: ["No, they aren't.", "No, they don't.", "No, they isn't.", "No, it isn't."], ex: "Are they ~?로 물으면 No, they aren't.로 대답해요." },
            { k: "질문으로 바르게 바꾼 것은?", show: "He is tall.", o: ["Is he tall?", "Am he tall?", "Does he tall?", "Are he tall?"], ex: "be동사 is를 주어 he 앞으로 보내요." },
            { k: "‘아니다’ 문장으로 바르게 바꾼 것은?", show: "You are late.", o: ["You aren't late.", "You not are late.", "You don't late.", "You isn't late."], ex: "be동사 are 뒤에 not을 붙여요. are not → aren't." },
            { k: "바른 문장은?", o: ["Is Mina in the gym?", "Are Mina in the gym?", "Does Mina in the gym?", "Am Mina in the gym?"], ex: "Mina(한 사람)는 is로 물어요." },
            { k: "문장의 뜻으로 알맞은 것은?", show: "Are you OK?", o: ["너 괜찮니?", "너 바쁘니?", "나는 괜찮아.", "그는 괜찮니?"], ex: "Are you ~?는 ‘너는 ~니?’라는 질문이에요." }
          ]
        },
        {
          id: "3-4", title: "일반동사 현재", en: "I like / He likes", ico: "🏃",
          goal: "주어가 he·she·it일 때 동사에 -s를 붙여요.",
          learn: "<p>like(좋아하다), play(놀다), eat(먹다)처럼 동작이나 마음을 나타내는 말을 <b>일반동사</b>라고 해요.</p>" +
            "<ul><li>I / you / we / they → 그대로 👉 I <b>like</b> music.</li>" +
            "<li>he / she / it / 이름 하나 → 동사에 <b>-s</b> 👉 She <b>likes</b> music.</li></ul>" +
            "<table class='snd'><tr><th>규칙</th><th>예</th></tr>" +
            "<tr><td>대부분 +s</td><td>play → plays, eat → eats</td></tr>" +
            "<tr><td>-s, -sh, -ch, -o → +es</td><td>watch → watches, go → goes, do → does</td></tr>" +
            "<tr><td>자음 + y → y를 i로 + es</td><td>study → studies, cry → cries</td></tr>" +
            "<tr><td>특별한 모양</td><td>have → has</td></tr></table>" +
            "<p class='tip'>💡 be동사(am, is, are)와 일반동사를 함께 쓰지 않아요. She is like ✗ → She likes ⭕</p>",
          practice: [
            { k: "빈칸에 알맞은 말은?", show: "He ___ soccer.", o: ["plays", "play", "playing", "to play"], ex: "he 다음에는 play에 -s를 붙여 plays." },
            { k: "빈칸에 알맞은 말은?", show: "I ___ milk.", o: ["like", "likes", "liking", "to like"], ex: "I 다음에는 동사를 그대로 써요." },
            { k: "go에 -s를 붙인 바른 모양은?", o: ["goes", "gos", "goies", "going"], ex: "-o로 끝나면 -es를 붙여요. go → goes." },
            { k: "빈칸에 알맞은 말은?", show: "She ___ a cat.", o: ["has", "have", "haves", "having"], ex: "she 다음에는 have가 has로 바뀌어요." },
            { k: "study에 -s를 붙인 바른 모양은?", o: ["studies", "studys", "studyes", "studied"], ex: "자음 + y는 y를 i로 바꾸고 -es. study → studies." }
          ],
          quiz: [
            { k: "빈칸에 알맞은 말은?", show: "My mom ___ coffee.", o: ["drinks", "drink", "drinking", "to drink"], ex: "my mom(한 사람) 다음에는 drinks." },
            { k: "빈칸에 알맞은 말은?", show: "We ___ to school by bus.", o: ["go", "goes", "going", "to go"], ex: "we 다음에는 동사를 그대로 써요." },
            { k: "빈칸에 알맞은 말은?", show: "Minho ___ TV after dinner.", o: ["watches", "watchs", "watch", "watching"], ex: "-ch로 끝나면 -es. watch → watches." },
            { k: "빈칸에 알맞은 말은?", show: "They ___ English every day.", o: ["study", "studies", "studys", "studying"], ex: "they 다음에는 동사를 그대로 써요." },
            { k: "빈칸에 알맞은 말은?", show: "The baby ___ a lot.", o: ["cries", "crys", "cry", "crying"], ex: "자음 + y는 y를 i로 바꾸고 -es. cry → cries." },
            { k: "빈칸에 알맞은 말은?", show: "Jisu ___ two brothers.", o: ["has", "have", "haves", "having"], ex: "Jisu(한 사람) 다음에는 has." },
            { k: "watch에 -s를 붙인 바른 모양은?", o: ["watches", "watchs", "watchies", "watching"], ex: "-ch로 끝나면 -es를 붙여요." },
            { k: "do에 -s를 붙인 바른 모양은?", o: ["does", "dos", "doies", "doing"], ex: "-o로 끝나면 -es. do → does." },
            { k: "바른 문장은?", o: ["She likes pizza.", "She like pizza.", "She liking pizza.", "She is like pizza."], ex: "she 다음에는 likes. be동사 is와 함께 쓰지 않아요." },
            { k: "바른 문장은?", o: ["I play the piano.", "I plays the piano.", "I am play the piano.", "I playing the piano."], ex: "I 다음에는 동사를 그대로 써요." },
            { k: "문장의 뜻으로 알맞은 것은?", show: "He reads books every night.", o: ["그는 매일 밤 책을 읽는다.", "그는 매일 아침 책을 읽는다.", "그녀는 매일 밤 책을 읽는다.", "그는 매일 밤 책을 산다."], ex: "reads 읽는다, every night 매일 밤." },
            { k: "빈칸에 알맞은 말은?", show: "My cat ___ on the sofa.", o: ["sleeps", "sleep", "sleeping", "to sleep"], ex: "my cat(한 마리) 다음에는 sleeps." }
          ]
        },
        {
          id: "3-5", title: "일반동사 부정문", en: "don't / doesn't", ico: "🙅",
          goal: "don't와 doesn't로 ‘안 한다’를 말해요.",
          learn: "<p>일반동사 문장에서 ‘~하지 않는다’는 동사 앞에 <b>don't</b>나 <b>doesn't</b>를 써요.</p>" +
            "<table class='snd'><tr><th>주어</th><th>부정</th><th>예</th></tr>" +
            "<tr><td>I / you / we / they</td><td>don't + 동사</td><td>I <b>don't</b> like carrots.</td></tr>" +
            "<tr><td>he / she / it / 이름 하나</td><td>doesn't + 동사</td><td>She <b>doesn't</b> like carrots.</td></tr></table>" +
            "<ul><li>don't = do not, &nbsp;doesn't = does not</li>" +
            "<li>doesn't 뒤의 동사에는 -s를 붙이지 않아요. 👉 He doesn't play<b>s</b> ✗ → He doesn't play ⭕</li></ul>" +
            "<p class='tip'>💡 일반동사 문장에 isn't, aren't를 쓰지 않아요. I'm not like ✗ → I don't like ⭕</p>",
          practice: [
            { k: "빈칸에 알맞은 말은?", show: "I ___ like carrots.", o: ["don't", "doesn't", "am not", "isn't"], ex: "I + 일반동사의 부정은 don't." },
            { k: "빈칸에 알맞은 말은?", show: "She ___ eat meat.", o: ["doesn't", "don't", "isn't", "not"], ex: "she + 일반동사의 부정은 doesn't." },
            { k: "빈칸에 알맞은 말은?", show: "He doesn't ___ TV.", o: ["watch", "watches", "watching", "watched"], ex: "doesn't 뒤에는 동사를 그대로 써요." },
            { k: "do not을 줄여 쓴 것은?", o: ["don't", "dont'", "do'nt", "doesn't"], ex: "do not → don't." },
            { k: "빈칸에 알맞은 말은?", show: "They ___ have a car.", o: ["don't", "doesn't", "aren't", "not"], ex: "they + 일반동사의 부정은 don't." }
          ],
          quiz: [
            { k: "빈칸에 알맞은 말은?", show: "We ___ go to school on Sunday.", o: ["don't", "doesn't", "aren't", "isn't"], ex: "we + 일반동사의 부정은 don't." },
            { k: "빈칸에 알맞은 말은?", show: "My dad ___ drink coffee.", o: ["doesn't", "don't", "isn't", "not"], ex: "my dad(한 사람)는 doesn't." },
            { k: "빈칸에 알맞은 말은?", show: "The dog ___ bite.", o: ["doesn't", "don't", "isn't", "aren't"], ex: "the dog(한 마리)는 doesn't. bite 물다." },
            { k: "빈칸에 알맞은 말은?", show: "Mina doesn't ___ math.", o: ["like", "likes", "liking", "to likes"], ex: "doesn't 뒤에는 동사를 그대로 써요." },
            { k: "빈칸에 알맞은 말은?", show: "You ___ need an umbrella.", o: ["don't", "doesn't", "aren't", "isn't"], ex: "you + 일반동사의 부정은 don't." },
            { k: "‘안 한다’ 문장으로 바르게 바꾼 것은?", show: "He plays golf.", o: ["He doesn't play golf.", "He don't play golf.", "He doesn't plays golf.", "He isn't play golf."], ex: "he는 doesn't, 그 뒤 동사는 그대로 play." },
            { k: "‘안 한다’ 문장으로 바르게 바꾼 것은?", show: "I know her.", o: ["I don't know her.", "I doesn't know her.", "I not know her.", "I am not know her."], ex: "I는 don't를 써요." },
            { k: "바른 문장은?", o: ["She doesn't have a pen.", "She doesn't has a pen.", "She don't have a pen.", "She isn't have a pen."], ex: "she는 doesn't, 그 뒤에는 have 그대로." },
            { k: "바른 문장은?", o: ["They don't live here.", "They doesn't live here.", "They don't lives here.", "They aren't live here."], ex: "they는 don't, 그 뒤에는 live 그대로." },
            { k: "문장의 뜻으로 알맞은 것은?", show: "I don't like snakes.", o: ["나는 뱀을 좋아하지 않는다.", "나는 뱀을 아주 좋아한다.", "나는 뱀을 무서워하지 않는다.", "그는 뱀을 좋아하지 않는다."], ex: "don't like = 좋아하지 않는다." },
            { k: "빈칸에 알맞은 말은?", show: "Tom ___ speak Korean.", o: ["doesn't", "don't", "isn't", "aren't"], ex: "Tom(한 사람)은 doesn't." },
            { k: "빈칸에 don't가 들어갈 문장은?", o: ["My parents ___ smoke.", "My dad ___ smoke.", "Mina ___ smoke.", "He ___ smoke."], ex: "my parents(부모님, 두 사람)는 don't를 써요." }
          ]
        },
        {
          id: "3-6", title: "일반동사 의문문", en: "Do you…? / Does she…?", ico: "💬",
          goal: "Do와 Does로 질문하고 대답해요.",
          learn: "<p>일반동사로 질문할 때는 문장 맨 앞에 <b>Do</b>나 <b>Does</b>를 써요.</p>" +
            "<table class='snd'><tr><th>질문</th><th>대답</th></tr>" +
            "<tr><td><b>Do</b> you like music?</td><td>Yes, I do. / No, I don't.</td></tr>" +
            "<tr><td><b>Do</b> they play tennis?</td><td>Yes, they do. / No, they don't.</td></tr>" +
            "<tr><td><b>Does</b> she like music?</td><td>Yes, she does. / No, she doesn't.</td></tr></table>" +
            "<ul><li>I / you / we / they → Do, &nbsp;he / she / it / 이름 하나 → Does</li>" +
            "<li>Does 뒤의 동사에는 -s를 붙이지 않아요. 👉 Does she like<b>s</b> ✗ → Does she like ⭕</li></ul>" +
            "<p class='tip'>💡 Do로 물으면 do로, Does로 물으면 does로 대답해요.</p>",
          practice: [
            { k: "빈칸에 알맞은 말은?", show: "___ you like music?", o: ["Do", "Does", "Are", "Is"], ex: "you + 일반동사 질문은 Do로 시작해요." },
            { k: "빈칸에 알맞은 말은?", show: "___ he play tennis?", o: ["Does", "Do", "Is", "Are"], ex: "he + 일반동사 질문은 Does로 시작해요." },
            { k: "빈칸에 알맞은 말은?", show: "Does she ___ a bike?", o: ["have", "has", "having", "had"], ex: "Does 뒤에는 동사를 그대로 써요." },
            { k: "질문에 ‘그렇다’고 바르게 대답한 것은?", show: "Do you have a pet?", o: ["Yes, I do.", "Yes, I am.", "Yes, I have.", "Yes, you do."], ex: "Do you ~?에는 Yes, I do.로 대답해요." },
            { k: "질문에 ‘아니다’라고 바르게 대답한 것은?", show: "Does Jiho eat fish?", o: ["No, he doesn't.", "No, he don't.", "No, he isn't.", "No, she doesn't."], ex: "Jiho는 he로 받고, Does로 물었으니 doesn't로 대답해요." }
          ],
          quiz: [
            { k: "빈칸에 알맞은 말은?", show: "___ they live in Seoul?", o: ["Do", "Does", "Are", "Is"], ex: "they + 일반동사 질문은 Do로 시작해요." },
            { k: "빈칸에 알맞은 말은?", show: "___ your sister cook?", o: ["Does", "Do", "Is", "Are"], ex: "your sister(한 사람)는 Does로 물어요." },
            { k: "빈칸에 알맞은 말은?", show: "___ it rain a lot here?", o: ["Does", "Do", "Is", "Are"], ex: "it + 일반동사 질문은 Does로 시작해요." },
            { k: "빈칸에 알맞은 말은?", show: "Do you ___ English?", o: ["speak", "speaks", "speaking", "to speak"], ex: "Do 뒤에는 동사를 그대로 써요." },
            { k: "빈칸에 알맞은 말은?", show: "Does he ___ to school?", o: ["walk", "walks", "walking", "walked"], ex: "Does 뒤에는 동사를 그대로 써요." },
            { k: "질문에 ‘그렇다’고 바르게 대답한 것은?", show: "Do they play baseball?", o: ["Yes, they do.", "Yes, they are.", "Yes, they does.", "Yes, we do."], ex: "Do they ~?에는 Yes, they do.로 대답해요." },
            { k: "질문에 ‘아니다’라고 바르게 대답한 것은?", show: "Does your mom drive?", o: ["No, she doesn't.", "No, she don't.", "No, she isn't.", "No, he doesn't."], ex: "your mom은 she로 받고, doesn't로 대답해요." },
            { k: "질문으로 바르게 바꾼 것은?", show: "She likes cats.", o: ["Does she like cats?", "Does she likes cats?", "Do she like cats?", "Is she like cats?"], ex: "she는 Does로 묻고, 동사는 like 그대로 써요." },
            { k: "질문으로 바르게 바꾼 것은?", show: "You know him.", o: ["Do you know him?", "Does you know him?", "Are you know him?", "Do you knows him?"], ex: "you는 Do로 묻고, 동사는 know 그대로 써요." },
            { k: "바른 질문은?", o: ["Do we have homework?", "Does we have homework?", "Are we have homework?", "Do we has homework?"], ex: "we는 Do로 묻고, 동사는 have 그대로 써요." },
            { k: "질문의 뜻으로 알맞은 것은?", show: "Do you like apples?", o: ["너는 사과를 좋아하니?", "너는 사과를 먹었니?", "너는 사과가 있니?", "그는 사과를 좋아하니?"], ex: "Do you like ~? = 너는 ~을 좋아하니?" },
            { k: "빈칸에 알맞은 대답은?", show: "A: Does Minsu play the guitar?  B: Yes, ___.", o: ["he does", "he is", "he do", "she does"], ex: "Minsu는 he로 받고, Does로 물었으니 he does." }
          ]
        },
        {
          id: "3-7", title: "소유격과 this·that", en: "my, your, this, that", ico: "👉",
          goal: "누구의 것인지, 무엇을 가리키는지 말해요.",
          learn: "<p><b>‘~의’</b>를 나타내는 말(소유격)은 물건 이름 앞에 써요.</p>" +
            "<table class='snd'><tr><th>주어</th><th>~의</th><th>예</th></tr>" +
            "<tr><td>I / you</td><td>my / your</td><td>my bag 내 가방</td></tr>" +
            "<tr><td>he / she / it</td><td>his / her / its</td><td>her bag 그녀의 가방</td></tr>" +
            "<tr><td>we / they</td><td>our / their</td><td>their bag 그들의 가방</td></tr>" +
            "<tr><td>이름</td><td>이름 + 's</td><td>Mina's bag 미나의 가방</td></tr></table>" +
            "<p><b>가리키는 말</b>: 가까운 것은 <b>this</b>(하나)·<b>these</b>(여럿), 먼 것은 <b>that</b>(하나)·<b>those</b>(여럿)</p>" +
            "<ul><li>This is my pen. / These are my pens.</li><li>That is his bike. / Those are his bikes.</li></ul>" +
            "<p class='tip'>💡 its(그것의)와 it's(it is), their(그들의)와 there(거기)를 헷갈리지 않게 조심해요.</p>",
          practice: [
            { k: "‘그의’에 알맞은 말은?", o: ["his", "he", "him", "her"], ex: "his는 ‘그의’예요." },
            { k: "빈칸에 알맞은 말은?", show: "This is Mina's bag. It is ___ bag.", o: ["her", "his", "she", "its"], ex: "Mina(여자)의 → her." },
            { k: "빈칸에 알맞은 말은? (가까이 있는 하나)", show: "___ is my pencil.", o: ["This", "These", "Those", "They"], ex: "가까이 있는 하나는 this예요." },
            { k: "‘우리의’에 알맞은 말은?", o: ["our", "us", "we", "out"], ex: "our는 ‘우리의’예요." },
            { k: "빈칸에 알맞은 말은? (멀리 있는 여럿)", show: "___ are my shoes.", o: ["Those", "That", "This", "It"], ex: "멀리 있는 여럿은 those예요." }
          ],
          quiz: [
            { k: "‘그들의’에 알맞은 말은?", o: ["their", "there", "they", "them"], ex: "their는 ‘그들의’예요. there는 ‘거기’예요." },
            { k: "빈칸에 알맞은 말은?", show: "Tom has a dog. ___ dog is big.", o: ["His", "He", "Her", "Him"], ex: "Tom(남자)의 → his." },
            { k: "빈칸에 알맞은 말은?", show: "We love ___ school.", o: ["our", "us", "we", "ours"], ex: "우리의 학교 → our school." },
            { k: "빈칸에 알맞은 말은?", show: "The cat is licking ___ paw.", o: ["its", "it's", "it", "his"], ex: "고양이의 발 → its paw. it's는 it is예요." },
            { k: "빈칸에 알맞은 말은? (가까이 있는 여럿)", show: "___ are my friends.", o: ["These", "This", "That", "It"], ex: "가까이 있는 여럿은 these예요." },
            { k: "빈칸에 알맞은 말은? (멀리 있는 하나)", show: "Is ___ your house?", o: ["that", "those", "these", "they"], ex: "멀리 있는 하나는 that이에요." },
            { k: "‘민수의 책’을 영어로 바르게 쓴 것은?", o: ["Minsu's book", "Minsu book", "Minsus book", "book Minsu's"], ex: "이름 뒤에 's를 붙여요. Minsu's book." },
            { k: "빈칸에 알맞은 말은?", show: "Jina and Yuri are sisters. ___ mom is a teacher.", o: ["Their", "There", "They", "Them"], ex: "지나와 유리(그들)의 엄마 → their mom." },
            { k: "바른 문장은?", o: ["These are my pens.", "These is my pens.", "This are my pens.", "This are my pen."], ex: "these(여럿)는 are와 함께 써요." },
            { k: "바른 문장은?", o: ["That is her bike.", "That is she bike.", "That are her bike.", "Those is her bike."], ex: "that(하나)은 is, ‘그녀의’는 her예요." },
            { k: "빈칸에 알맞은 말은? (너의)", show: "Excuse me. Is this ___ umbrella?", o: ["your", "you", "you're", "yours"], ex: "너의 우산 → your umbrella." },
            { k: "문장의 뜻으로 알맞은 것은?", show: "Those are his shoes.", o: ["저것들은 그의 신발이다.", "이것들은 그의 신발이다.", "저것들은 그녀의 신발이다.", "저것은 그의 운동화이다."], ex: "those 저것들, his 그의." }
          ]
        },
        {
          id: "3-8", title: "There is / There are", en: "There is / are", ico: "📍",
          goal: "무엇이 어디에 있는지 말해요.",
          learn: "<p><b>There is / There are</b>는 ‘~이 있다’라는 뜻이에요. 여기서 there는 ‘거기’로 해석하지 않아요.</p>" +
            "<table class='snd'><tr><th>뒤에 오는 것</th><th>모양</th><th>예</th></tr>" +
            "<tr><td>하나, 셀 수 없는 것</td><td>There is</td><td>There is a cat. / There is some milk.</td></tr>" +
            "<tr><td>여럿</td><td>There are</td><td>There are two cats.</td></tr></table>" +
            "<ul><li>질문: <b>Is there</b> a bank near here? → Yes, there is. / No, there isn't.</li>" +
            "<li>질문: <b>Are there</b> any eggs? → Yes, there are. / No, there aren't.</li>" +
            "<li>장소 표현: on the desk 책상 위에, in the box 상자 안에, under the bed 침대 밑에</li></ul>" +
            "<p class='tip'>💡 There's는 There is를 줄인 말이에요.</p>",
          practice: [
            { k: "빈칸에 알맞은 말은?", show: "There ___ a cat under the table.", o: ["is", "are", "am", "be"], ex: "a cat(하나)이라서 There is." },
            { k: "빈칸에 알맞은 말은?", show: "There ___ three apples in the box.", o: ["are", "is", "am", "be"], ex: "three apples(여럿)라서 There are." },
            { k: "빈칸에 알맞은 말은?", show: "___ there a bank near here?", o: ["Is", "Are", "Do", "Does"], ex: "a bank(하나)라서 Is there ~?" },
            { k: "빈칸에 알맞은 말은?", show: "There is some ___ in the bottle.", o: ["water", "cookies", "eggs", "apples"], ex: "There is 뒤에는 하나이거나 셀 수 없는 것(water)이 와요." },
            { k: "질문에 ‘아니다’라고 바르게 대답한 것은?", show: "Are there any cookies?", o: ["No, there aren't.", "No, there isn't.", "No, they aren't.", "No, there don't."], ex: "Are there ~?에는 No, there aren't.로 대답해요." }
          ],
          quiz: [
            { k: "빈칸에 알맞은 말은?", show: "There ___ a park near my house.", o: ["is", "are", "am", "be"], ex: "a park(하나)라서 There is." },
            { k: "빈칸에 알맞은 말은?", show: "There ___ many students in the gym.", o: ["are", "is", "am", "be"], ex: "many students(여럿)라서 There are." },
            { k: "빈칸에 알맞은 말은?", show: "There ___ some milk in the cup.", o: ["is", "are", "am", "be"], ex: "milk는 셀 수 없어서 There is." },
            { k: "빈칸에 알맞은 말은?", show: "There ___ two cats on the sofa.", o: ["are", "is", "am", "be"], ex: "two cats(여럿)라서 There are." },
            { k: "빈칸에 알맞은 말은?", show: "___ there any eggs in the fridge?", o: ["Are", "Is", "Do", "Does"], ex: "eggs(여럿)라서 Are there ~?" },
            { k: "질문에 ‘그렇다’고 바르게 대답한 것은?", show: "Is there a library in your school?", o: ["Yes, there is.", "Yes, there are.", "Yes, it does.", "Yes, there do."], ex: "Is there ~?에는 Yes, there is.로 대답해요." },
            { k: "바른 문장은?", o: ["There are five books.", "There is five books.", "There are five book.", "There be five books."], ex: "five books(여럿)라서 There are, book에 -s." },
            { k: "바른 문장은?", o: ["There is a bird in the tree.", "There are a bird in the tree.", "There is bird in the tree.", "There a bird is in the tree."], ex: "a bird(하나)라서 There is a bird." },
            { k: "문장의 뜻으로 알맞은 것은?", show: "There is a clock on the wall.", o: ["벽에 시계가 하나 있다.", "벽에 시계가 두 개 있다.", "책상에 시계가 하나 있다.", "벽에 그림이 하나 있다."], ex: "on the wall 벽에, a clock 시계 하나." },
            { k: "문장의 뜻으로 알맞은 것은?", show: "There are no chairs here.", o: ["여기에는 의자가 없다.", "여기에는 의자가 많다.", "여기에는 책상이 없다.", "저기에는 의자가 없다."], ex: "no chairs = 의자가 없다, here 여기에." },
            { k: "그림에 맞는 문장은?", show: "🐟🐟🐟", emoShow: 1, o: ["There are three fish.", "There is three fish.", "There are two fish.", "There is a fish."], ex: "물고기 세 마리(여럿)라서 There are three fish." },
            { k: "그림에 맞는 문장은?", show: "🍎", emoShow: 1, o: ["There is an apple.", "There are an apple.", "There is a apple.", "There are apples."], ex: "사과 하나라서 There is, apple은 모음으로 시작해서 an." }
          ]
        }
      ]
    },
    {
      n: 4, name: "문법 확장", en: "Growing Grammar", ico: "🌳", color: "#2d6fa0", ready: true,
      desc: "진행형, 과거·미래 시제, 조동사, 전치사를 익혀요.",
      units: [
        {
          id: "4-1", title: "현재진행형", en: "I am eating", ico: "⏳",
          goal: "지금 하고 있는 일을 be + -ing로 말해요.",
          learn: "<p>‘지금 ~하고 있다’는 <b>am / is / are + 동사-ing</b>로 말해요. 이것을 <b>현재진행형</b>이라고 해요.</p>" +
            "<table class='snd'><tr><th>규칙</th><th>예</th></tr>" +
            "<tr><td>대부분 +ing</td><td>play → playing, eat → eating</td></tr>" +
            "<tr><td>e로 끝나면 e를 빼고 +ing</td><td>make → making, write → writing</td></tr>" +
            "<tr><td>짧은 모음 + 자음 하나 → 자음 한 번 더</td><td>run → running, swim → swimming, sit → sitting</td></tr></table>" +
            "<ul><li>I <b>am reading</b> a book. 나는 책을 읽고 있다.</li>" +
            "<li>She <b>isn't sleeping</b>. 그녀는 자고 있지 않다.</li>" +
            "<li><b>Are</b> you <b>cooking</b>? — Yes, I am. 너 요리하고 있니? — 응.</li></ul>" +
            "<p class='tip'>💡 be동사를 빼먹지 않아요. I eating ✗ → I am eating ⭕ &nbsp;Look!, Listen!, now가 나오면 진행형을 떠올려요.</p>",
          practice: [
            { k: "빈칸에 알맞은 말은?", show: "I ___ lunch now.", o: ["am eating", "eating", "am eat", "eats"], ex: "지금 하고 있는 일은 am + eating으로 말해요." },
            { k: "make의 -ing형으로 바른 것은?", o: ["making", "makeing", "makking", "makes"], ex: "e로 끝나면 e를 빼고 -ing. make → making." },
            { k: "빈칸에 알맞은 말은?", show: "Look! She ___ a book.", o: ["is reading", "are reading", "reading", "is read"], ex: "she는 is, 그 뒤에 reading." },
            { k: "run의 -ing형으로 바른 것은?", o: ["running", "runing", "runnig", "runs"], ex: "짧은 모음 + 자음 하나는 자음을 한 번 더. run → running." },
            { k: "빈칸에 알맞은 말은?", show: "They ___ soccer now.", o: ["are playing", "is playing", "playing", "are play"], ex: "they는 are, 그 뒤에 playing." }
          ],
          quiz: [
            { k: "빈칸에 알맞은 말은?", show: "He ___ TV now.", o: ["is watching", "are watching", "watching", "is watch"], ex: "he는 is, 그 뒤에 watching." },
            { k: "빈칸에 알맞은 말은?", show: "We ___ in the pool now.", o: ["are swimming", "are swiming", "swimming", "is swimming"], ex: "we는 are, swim → swimming." },
            { k: "swim의 -ing형으로 바른 것은?", o: ["swimming", "swiming", "swimeing", "swims"], ex: "swim은 m을 한 번 더 써요. swimming." },
            { k: "write의 -ing형으로 바른 것은?", o: ["writing", "writeing", "writting", "writes"], ex: "e로 끝나면 e를 빼고 -ing. write → writing." },
            { k: "sit의 -ing형으로 바른 것은?", o: ["sitting", "siting", "sitteing", "sits"], ex: "sit은 t를 한 번 더 써요. sitting." },
            { k: "빈칸에 알맞은 말은?", show: "Listen! The baby ___.", o: ["is crying", "are crying", "crying", "is cry"], ex: "the baby(한 명)는 is, 그 뒤에 crying." },
            { k: "바른 문장은?", o: ["I am studying English.", "I studying English.", "I am study English.", "I is studying English."], ex: "I는 am, 그 뒤에 studying." },
            { k: "바른 문장은?", o: ["My dogs are running.", "My dogs is running.", "My dogs running.", "My dogs are runing."], ex: "my dogs(여럿)는 are, run → running." },
            { k: "‘하고 있지 않다’ 문장으로 바르게 바꾼 것은?", show: "She is sleeping.", o: ["She isn't sleeping.", "She doesn't sleeping.", "She not is sleeping.", "She isn't sleep."], ex: "be동사 is 뒤에 not. isn't sleeping." },
            { k: "질문으로 바르게 바꾼 것은?", show: "You are cooking.", o: ["Are you cooking?", "Do you cooking?", "Are you cook?", "Is you cooking?"], ex: "be동사 are를 주어 앞으로 보내요." },
            { k: "문장의 뜻으로 알맞은 것은?", show: "Mom is making dinner.", o: ["엄마는 저녁을 만들고 있다.", "엄마는 저녁을 만들었다.", "엄마는 저녁을 먹고 있다.", "엄마는 저녁을 만들 것이다."], ex: "is making = 만들고 있다." },
            { k: "질문에 ‘그렇다’고 바르게 대답한 것은?", show: "Are you doing your homework?", o: ["Yes, I am.", "Yes, I do.", "Yes, I doing.", "Yes, you are."], ex: "Are you ~?에는 Yes, I am.으로 대답해요." }
          ]
        },
        {
          id: "4-2", title: "be동사 과거 was·were", en: "was / were", ico: "⏪",
          goal: "과거의 상태를 was, were로 말해요.",
          learn: "<p>‘~였다’, ‘~에 있었다’처럼 지난 일을 말할 때 be동사는 <b>was</b>와 <b>were</b>로 바뀌어요.</p>" +
            "<table class='snd'><tr><th>지금</th><th>과거</th><th>주어</th></tr>" +
            "<tr><td>am, is</td><td>was</td><td>I / he / she / it / 이름 하나</td></tr>" +
            "<tr><td>are</td><td>were</td><td>you / we / they / 여럿</td></tr></table>" +
            "<ul><li>I <b>was</b> sick yesterday. 나는 어제 아팠다.</li>" +
            "<li>They <b>weren't</b> at home. 그들은 집에 없었다.</li>" +
            "<li><b>Were</b> you busy? — No, I <b>wasn't</b>. 너 바빴니? — 아니.</li></ul>" +
            "<p class='tip'>💡 yesterday(어제), last night(어젯밤), last week(지난주), two days ago(이틀 전)가 나오면 과거형을 써요.</p>",
          practice: [
            { k: "빈칸에 알맞은 말은?", show: "I ___ tired yesterday.", o: ["was", "were", "am", "is"], ex: "I의 과거 be동사는 was예요." },
            { k: "빈칸에 알맞은 말은?", show: "They ___ at the park last Sunday.", o: ["were", "was", "are", "is"], ex: "they의 과거 be동사는 were예요." },
            { k: "is의 과거형은?", o: ["was", "were", "are", "be"], ex: "am과 is의 과거형은 was예요." },
            { k: "빈칸에 알맞은 말은?", show: "It ___ cold last night.", o: ["was", "were", "is", "are"], ex: "last night(어젯밤)이라서 과거, it은 was." },
            { k: "질문에 ‘아니다’라고 바르게 대답한 것은?", show: "Were you sick?", o: ["No, I wasn't.", "No, I weren't.", "No, I didn't.", "No, you weren't."], ex: "Were you ~?에는 I로 대답하고, I는 wasn't." }
          ],
          quiz: [
            { k: "빈칸에 알맞은 말은?", show: "We ___ at home last night.", o: ["were", "was", "are", "is"], ex: "we의 과거 be동사는 were예요." },
            { k: "빈칸에 알맞은 말은?", show: "My grandma ___ a teacher ten years ago.", o: ["was", "were", "is", "are"], ex: "ten years ago(10년 전)라서 과거, 한 사람은 was." },
            { k: "빈칸에 알맞은 말은?", show: "The movie ___ fun yesterday.", o: ["was", "were", "is", "are"], ex: "yesterday라서 과거, the movie는 was." },
            { k: "빈칸에 알맞은 말은?", show: "You ___ late yesterday morning.", o: ["were", "was", "are", "is"], ex: "you의 과거 be동사는 were예요." },
            { k: "빈칸에 알맞은 말은?", show: "Tom and Jiho ___ in the gym an hour ago.", o: ["were", "was", "are", "is"], ex: "두 사람(여럿)이고 an hour ago(한 시간 전)라서 were." },
            { k: "are의 과거형은?", o: ["were", "was", "where", "wear"], ex: "are의 과거형은 were예요. where(어디), wear(입다)와 헷갈리지 않게!" },
            { k: "‘아니었다’ 문장으로 바르게 바꾼 것은?", show: "He was angry.", o: ["He wasn't angry.", "He weren't angry.", "He didn't angry.", "He not was angry."], ex: "was 뒤에 not. was not → wasn't." },
            { k: "질문으로 바르게 바꾼 것은?", show: "They were busy.", o: ["Were they busy?", "Was they busy?", "Did they busy?", "Are they busy?"], ex: "were를 주어 앞으로 보내요. 과거라서 Are가 아니라 Were." },
            { k: "질문에 ‘그렇다’고 바르게 대답한 것은?", show: "Was it your birthday yesterday?", o: ["Yes, it was.", "Yes, it is.", "Yes, it were.", "Yes, it did."], ex: "Was it ~?에는 Yes, it was.로 대답해요." },
            { k: "바른 문장은?", o: ["I was happy yesterday.", "I were happy yesterday.", "I am happy yesterday.", "I is happy yesterday."], ex: "yesterday라서 과거, I는 was." },
            { k: "문장의 뜻으로 알맞은 것은?", show: "We were in Busan last week.", o: ["우리는 지난주에 부산에 있었다.", "우리는 다음 주에 부산에 간다.", "우리는 지난주에 부산에 없었다.", "그들은 지난주에 부산에 있었다."], ex: "were in ~ = ~에 있었다, last week = 지난주." },
            { k: "빈칸에 was가 들어갈 문장은?", o: ["Mina ___ sick yesterday.", "My friends ___ sick yesterday.", "You ___ sick yesterday.", "We ___ sick yesterday."], ex: "Mina(한 사람)는 was, 나머지는 were예요." }
          ]
        },
        {
          id: "4-3", title: "일반동사 과거 (규칙)", en: "played, watched", ico: "📅",
          goal: "동사에 -ed를 붙여 지난 일을 말해요.",
          learn: "<p>지난 일을 말할 때 일반동사 끝에 <b>-ed</b>를 붙여요. 주어가 누구든 모양이 같아요.</p>" +
            "<table class='snd'><tr><th>규칙</th><th>예</th></tr>" +
            "<tr><td>대부분 +ed</td><td>play → played, watch → watched</td></tr>" +
            "<tr><td>e로 끝나면 +d</td><td>like → liked, dance → danced</td></tr>" +
            "<tr><td>자음 + y → y를 i로 + ed</td><td>study → studied, cry → cried</td></tr>" +
            "<tr><td>짧은 모음 + 자음 하나 → 자음 한 번 더 + ed</td><td>stop → stopped, plan → planned</td></tr></table>" +
            "<ul><li>I <b>played</b> soccer yesterday. 나는 어제 축구를 했다.</li>" +
            "<li>She <b>didn't watch</b> TV. 그녀는 TV를 보지 않았다.</li>" +
            "<li><b>Did</b> you <b>call</b> Mina? — Yes, I did. 너 미나에게 전화했니? — 응.</li></ul>" +
            "<p class='tip'>💡 didn't와 Did 뒤에는 동사를 그대로 써요. didn't played ✗ → didn't play ⭕</p>",
          practice: [
            { k: "빈칸에 알맞은 말은?", show: "I ___ soccer yesterday.", o: ["played", "play", "plays", "playing"], ex: "yesterday라서 과거, play → played." },
            { k: "like의 과거형으로 바른 것은?", o: ["liked", "likeed", "likd", "likes"], ex: "e로 끝나면 -d만 붙여요. liked." },
            { k: "study의 과거형으로 바른 것은?", o: ["studied", "studyed", "studed", "studies"], ex: "자음 + y는 y를 i로 바꾸고 -ed. studied." },
            { k: "빈칸에 알맞은 말은?", show: "She ___ TV last night.", o: ["watched", "watch", "watches", "watching"], ex: "last night라서 과거, watched." },
            { k: "stop의 과거형으로 바른 것은?", o: ["stopped", "stoped", "stopt", "stops"], ex: "짧은 모음 + 자음 하나라서 p를 한 번 더. stopped." }
          ],
          quiz: [
            { k: "빈칸에 알맞은 말은?", show: "We ___ the museum last Saturday.", o: ["visited", "visit", "visits", "visiting"], ex: "last Saturday라서 과거, visited." },
            { k: "빈칸에 알맞은 말은?", show: "He ___ his room yesterday.", o: ["cleaned", "clean", "cleans", "cleaning"], ex: "yesterday라서 과거, cleaned." },
            { k: "dance의 과거형으로 바른 것은?", o: ["danced", "danceed", "dancd", "dances"], ex: "e로 끝나면 -d만 붙여요. danced." },
            { k: "cry의 과거형으로 바른 것은?", o: ["cried", "cryed", "cride", "cries"], ex: "자음 + y는 y를 i로 바꾸고 -ed. cried." },
            { k: "plan의 과거형으로 바른 것은?", o: ["planned", "planed", "plannd", "plans"], ex: "짧은 모음 + 자음 하나라서 n을 한 번 더. planned." },
            { k: "빈칸에 알맞은 말은?", show: "The bus ___ at the corner five minutes ago.", o: ["stopped", "stops", "stop", "stoped"], ex: "five minutes ago(5분 전)라서 과거, stopped." },
            { k: "‘안 했다’ 문장으로 바르게 바꾼 것은?", show: "I walked to school.", o: ["I didn't walk to school.", "I didn't walked to school.", "I don't walked to school.", "I wasn't walk to school."], ex: "didn't 뒤에는 동사를 그대로 써요. didn't walk." },
            { k: "질문으로 바르게 바꾼 것은?", show: "You called Mina.", o: ["Did you call Mina?", "Did you called Mina?", "Do you called Mina?", "Were you call Mina?"], ex: "과거 질문은 Did로 시작하고, 동사는 call 그대로." },
            { k: "질문에 ‘그렇다’고 바르게 대답한 것은?", show: "Did she help you?", o: ["Yes, she did.", "Yes, she was.", "Yes, she do.", "Yes, she does."], ex: "Did로 물으면 did로 대답해요." },
            { k: "바른 문장은?", o: ["They enjoyed the party.", "They enjoyeded the party.", "They did enjoyed the party.", "They was enjoyed the party."], ex: "enjoy → enjoyed. 다른 말 없이 -ed만 붙여요." },
            { k: "문장의 뜻으로 알맞은 것은?", show: "I finished my homework.", o: ["나는 숙제를 끝냈다.", "나는 숙제를 끝낼 것이다.", "나는 숙제를 시작했다.", "나는 숙제를 하고 있다."], ex: "finished = 끝냈다." },
            { k: "빈칸에 알맞은 말은?", show: "Jiho ___ the piano yesterday.", o: ["played", "plays", "play", "playing"], ex: "yesterday라서 과거, played." }
          ]
        },
        {
          id: "4-4", title: "일반동사 과거 (불규칙)", en: "went, ate, saw", ico: "🔀",
          goal: "모양이 바뀌는 과거형을 익혀요.",
          learn: "<p>어떤 동사는 -ed를 붙이지 않고 <b>모양이 통째로 바뀌어요</b>. 자주 쓰는 것부터 외워요.</p>" +
            "<table class='snd'><tr><th>지금</th><th>과거</th><th>지금</th><th>과거</th></tr>" +
            "<tr><td>go 가다</td><td>went</td><td>eat 먹다</td><td>ate</td></tr>" +
            "<tr><td>see 보다</td><td>saw</td><td>have 가지다</td><td>had</td></tr>" +
            "<tr><td>come 오다</td><td>came</td><td>do 하다</td><td>did</td></tr>" +
            "<tr><td>make 만들다</td><td>made</td><td>get 얻다</td><td>got</td></tr>" +
            "<tr><td>buy 사다</td><td>bought</td><td>take 가져가다</td><td>took</td></tr>" +
            "<tr><td>write 쓰다</td><td>wrote</td><td>read 읽다</td><td>read (레드)</td></tr></table>" +
            "<ul><li>We <b>went</b> to Jeju last summer. 우리는 지난여름 제주에 갔다.</li>" +
            "<li>I <b>didn't see</b> the movie. 나는 그 영화를 보지 않았다.</li></ul>" +
            "<p class='tip'>💡 goed, eated처럼 -ed를 붙이지 않아요. didn't와 Did 뒤에는 원래 모양(go, eat)을 써요.</p>",
          practice: [
            { k: "go의 과거형은?", o: ["went", "goed", "gone", "goes"], ex: "go의 과거형은 went예요." },
            { k: "빈칸에 알맞은 말은?", show: "I ___ pizza last night.", o: ["ate", "eated", "eat", "eats"], ex: "eat의 과거형은 ate예요." },
            { k: "see의 과거형은?", o: ["saw", "seed", "seen", "sees"], ex: "see의 과거형은 saw예요." },
            { k: "빈칸에 알맞은 말은?", show: "We ___ a good time yesterday.", o: ["had", "haved", "has", "have"], ex: "have의 과거형은 had예요." },
            { k: "빈칸에 알맞은 말은?", show: "She didn't ___ to the party.", o: ["come", "came", "comes", "comed"], ex: "didn't 뒤에는 원래 모양 come을 써요." }
          ],
          quiz: [
            { k: "빈칸에 알맞은 말은?", show: "My dad ___ a new car last month.", o: ["bought", "buyed", "buys", "buy"], ex: "buy의 과거형은 bought예요." },
            { k: "빈칸에 알맞은 말은?", show: "Yesterday I ___ a letter to my friend.", o: ["wrote", "writed", "writes", "write"], ex: "write의 과거형은 wrote예요." },
            { k: "빈칸에 알맞은 말은?", show: "We ___ to Jeju last summer.", o: ["went", "goed", "go", "goes"], ex: "go의 과거형은 went예요." },
            { k: "make의 과거형은?", o: ["made", "maked", "maded", "makes"], ex: "make의 과거형은 made예요." },
            { k: "take의 과거형은?", o: ["took", "taked", "tooked", "takes"], ex: "take의 과거형은 took이에요." },
            { k: "do의 과거형은?", o: ["did", "doed", "done", "does"], ex: "do의 과거형은 did예요." },
            { k: "get의 과거형은?", o: ["got", "getted", "gotted", "gets"], ex: "get의 과거형은 got이에요." },
            { k: "바른 문장은?", o: ["He came home late last night.", "He comed home late last night.", "He come home late last night.", "He camed home late last night."], ex: "come의 과거형은 came이에요." },
            { k: "‘안 했다’ 문장으로 바르게 바꾼 것은?", show: "She saw the movie.", o: ["She didn't see the movie.", "She didn't saw the movie.", "She doesn't saw the movie.", "She wasn't see the movie."], ex: "didn't 뒤에는 원래 모양 see를 써요." },
            { k: "질문으로 바르게 바꾼 것은?", show: "You ate breakfast.", o: ["Did you eat breakfast?", "Did you ate breakfast?", "Do you ate breakfast?", "Were you eat breakfast?"], ex: "Did로 묻고, 동사는 원래 모양 eat을 써요." },
            { k: "문장의 뜻으로 알맞은 것은?", show: "I read a book last night.", o: ["나는 어젯밤에 책을 읽었다.", "나는 오늘 밤에 책을 읽을 것이다.", "나는 어젯밤에 책을 샀다.", "나는 매일 밤 책을 읽는다."], ex: "last night가 있어서 read는 과거(레드), ‘읽었다’예요." },
            { k: "질문에 ‘아니다’라고 바르게 대답한 것은?", show: "Did you go to the zoo?", o: ["No, I didn't.", "No, I wasn't.", "No, I don't.", "No, I not."], ex: "Did로 물으면 didn't로 대답해요." }
          ]
        },
        {
          id: "4-5", title: "미래 will·be going to", en: "will / going to", ico: "⏩",
          goal: "앞으로 할 일을 말해요.",
          learn: "<p>앞으로 할 일은 <b>will</b>이나 <b>be going to</b>로 말해요. 둘 다 뒤에 동사를 그대로 써요.</p>" +
            "<table class='snd'><tr><th>모양</th><th>뜻</th><th>예</th></tr>" +
            "<tr><td>will + 동사</td><td>~할 것이다 (지금 정한 일, 예상)</td><td>I <b>will</b> help you.</td></tr>" +
            "<tr><td>am/is/are going to + 동사</td><td>~할 예정이다 (미리 정한 계획)</td><td>She <b>is going to</b> visit Busan.</td></tr></table>" +
            "<ul><li>It <b>won't</b> rain tomorrow. 내일은 비가 오지 않을 것이다. (won't = will not)</li>" +
            "<li><b>Will</b> you come? — Yes, I will. 너 올 거니? — 응.</li>" +
            "<li><b>Are</b> you <b>going to</b> study? — No, I'm not. 너 공부할 예정이니? — 아니.</li></ul>" +
            "<p class='tip'>💡 will 뒤에는 -s를 붙이지 않아요. He will goes ✗ → He will go ⭕ &nbsp;going to 앞의 be동사도 꼭 써요.</p>",
          practice: [
            { k: "빈칸에 알맞은 말은?", show: "I ___ you tomorrow.", o: ["will call", "will calls", "will calling", "will to call"], ex: "will 뒤에는 동사를 그대로. will call." },
            { k: "빈칸에 알맞은 말은?", show: "She ___ visit her grandma.", o: ["is going to", "are going to", "going to", "is go to"], ex: "she는 is going to." },
            { k: "will not을 줄여 쓴 것은?", o: ["won't", "willn't", "wont'", "wo'nt"], ex: "will not은 특별하게 won't로 줄여요." },
            { k: "빈칸에 알맞은 말은?", show: "It ___ rain tomorrow.", o: ["will", "is", "was", "does"], ex: "tomorrow(내일)의 예상은 will + 동사." },
            { k: "질문에 ‘그렇다’고 바르게 대답한 것은?", show: "Will you come?", o: ["Yes, I will.", "Yes, I am.", "Yes, I do.", "Yes, you will."], ex: "Will you ~?에는 Yes, I will.로 대답해요." }
          ],
          quiz: [
            { k: "빈칸에 알맞은 말은?", show: "We ___ a movie this weekend.", o: ["will watch", "will watches", "watched", "will watching"], ex: "this weekend(이번 주말)는 앞으로의 일, will watch." },
            { k: "빈칸에 알맞은 말은?", show: "They ___ play soccer tomorrow.", o: ["are going to", "is going to", "going to", "are go to"], ex: "they는 are going to." },
            { k: "빈칸에 알맞은 말은? (늦지 않을 것이다)", show: "He ___ be late again.", o: ["won't", "don't", "isn't", "wasn't"], ex: "will not = won't. 뒤에 be를 그대로 써요." },
            { k: "빈칸에 알맞은 말은?", show: "I'm hungry. I ___ make a sandwich.", o: ["will", "was", "did", "am"], ex: "지금 정한 일은 will + 동사." },
            { k: "바른 문장은?", o: ["She will help you.", "She will helps you.", "She wills help you.", "She will to help you."], ex: "will 뒤에는 동사를 그대로 써요." },
            { k: "바른 문장은?", o: ["I am going to study.", "I going to study.", "I am going to studied.", "I am go to study."], ex: "I는 am going to + 동사 그대로." },
            { k: "‘안 할 것이다’ 문장으로 바르게 바꾼 것은?", show: "He will come.", o: ["He won't come.", "He will not comes.", "He doesn't will come.", "He won't comes."], ex: "will not → won't, 뒤에는 come 그대로." },
            { k: "질문으로 바르게 바꾼 것은?", show: "You will join us.", o: ["Will you join us?", "Do you will join us?", "Will you joins us?", "Are you will join us?"], ex: "will을 주어 앞으로 보내요." },
            { k: "질문에 ‘아니다’라고 바르게 대답한 것은?", show: "Are you going to buy it?", o: ["No, I'm not.", "No, I don't.", "No, I amn't.", "No, you aren't."], ex: "Are you going to ~?에는 No, I'm not.으로 대답해요." },
            { k: "문장의 뜻으로 알맞은 것은?", show: "I will be thirteen next year.", o: ["나는 내년에 열세 살이 된다.", "나는 작년에 열세 살이었다.", "나는 지금 열세 살이다.", "너는 내년에 열세 살이 된다."], ex: "will be = ~이 될 것이다, next year = 내년." },
            { k: "빈칸에 알맞은 말은?", show: "Look at the clouds. It ___ going to rain.", o: ["is", "are", "will", "does"], ex: "it은 is going to." },
            { k: "앞으로의 일을 말하는 문장은?", o: ["I will go to bed early.", "I went to bed early.", "I go to bed early.", "I was in bed early."], ex: "will이 있는 문장이 앞으로의 일이에요." }
          ]
        },
        {
          id: "4-6", title: "조동사 can·must·may", en: "can / must / may", ico: "🔑",
          goal: "능력, 의무, 허락을 말해요.",
          learn: "<p><b>can, must, may</b>는 동사 앞에서 뜻을 더해 줘요. 뒤에는 언제나 <b>동사를 그대로</b> 써요.</p>" +
            "<table class='snd'><tr><th>말</th><th>뜻</th><th>예</th></tr>" +
            "<tr><td>can</td><td>~할 수 있다 / ~해도 된다</td><td>I <b>can</b> swim. 나는 수영할 수 있다.</td></tr>" +
            "<tr><td>can't</td><td>~할 수 없다</td><td>He <b>can't</b> drive. 그는 운전을 못 한다.</td></tr>" +
            "<tr><td>must</td><td>~해야 한다</td><td>You <b>must</b> be quiet. 조용히 해야 한다.</td></tr>" +
            "<tr><td>must not</td><td>~하면 안 된다</td><td>You <b>must not</b> run here. 여기서 뛰면 안 된다.</td></tr>" +
            "<tr><td>may</td><td>~해도 된다 (정중하게)</td><td><b>May</b> I come in? 들어가도 될까요?</td></tr></table>" +
            "<ul><li><b>Can</b> you help me? — Sure, I can. 도와줄 수 있니? — 물론이지.</li></ul>" +
            "<p class='tip'>💡 주어가 he, she여도 -s를 붙이지 않아요. She can swims ✗ → She can swim ⭕</p>",
          practice: [
            { k: "빈칸에 알맞은 말은? (날 수 있다)", show: "Birds ___ fly.", o: ["can", "can't", "mustn't", "doesn't"], ex: "새는 날 수 있어요. can fly." },
            { k: "빈칸에 알맞은 말은?", show: "She can ___ the piano.", o: ["play", "plays", "playing", "played"], ex: "can 뒤에는 동사를 그대로 써요." },
            { k: "빈칸에 알맞은 말은? (해야 한다)", show: "You ___ wear a seat belt.", o: ["must", "may", "can't", "mustn't"], ex: "‘~해야 한다’는 must예요." },
            { k: "빈칸에 알맞은 말은? (정중하게 허락을 구해요)", show: "___ I use your pen?", o: ["May", "Must", "Do", "Am"], ex: "May I ~? = ~해도 될까요?" },
            { k: "can not을 줄여 쓴 것은?", o: ["can't", "cann't", "ca'nt", "cant'"], ex: "can not → can't." }
          ],
          quiz: [
            { k: "빈칸에 알맞은 말은?", show: "He ___ swim very well.", o: ["can", "cans", "can to", "is can"], ex: "can은 모양이 바뀌지 않아요. He can swim." },
            { k: "빈칸에 알맞은 말은? (하면 안 된다)", show: "You ___ run in the hallway.", o: ["mustn't", "must", "may", "can"], ex: "‘~하면 안 된다’는 must not(mustn't)." },
            { k: "빈칸에 알맞은 말은? (해야 한다)", show: "We ___ be quiet in the library.", o: ["must", "can't", "mustn't", "may not"], ex: "‘~해야 한다’는 must." },
            { k: "빈칸에 알맞은 말은?", show: "Can you ___ Chinese?", o: ["speak", "speaks", "speaking", "spoke"], ex: "Can 뒤에는 동사를 그대로 써요." },
            { k: "빈칸에 알맞은 말은? (아직 못 읽는다)", show: "My little brother ___ read yet.", o: ["can't", "can", "must", "may"], ex: "‘~할 수 없다’는 can't." },
            { k: "바른 문장은?", o: ["She can ride a bike.", "She can rides a bike.", "She cans ride a bike.", "She can riding a bike."], ex: "can 뒤에는 동사를 그대로, can에도 -s를 붙이지 않아요." },
            { k: "바른 문장은?", o: ["You must do your homework.", "You must to do your homework.", "You must does your homework.", "You musts do your homework."], ex: "must 뒤에는 to 없이 동사를 그대로 써요." },
            { k: "질문에 ‘그렇다’고 바르게 대답한 것은?", show: "Can you help me?", o: ["Sure, I can.", "Sure, I do.", "Sure, I am.", "Sure, you can."], ex: "Can you ~?에는 I can으로 대답해요." },
            { k: "허락하는 대답으로 알맞은 것은?", show: "May I come in?", o: ["Yes, you may.", "Yes, I may.", "Yes, you must.", "Yes, you do."], ex: "May I ~?에는 Yes, you may.로 허락해요." },
            { k: "문장의 뜻으로 알맞은 것은?", show: "You must not eat here.", o: ["여기에서 먹으면 안 된다.", "여기에서 먹어도 된다.", "여기에서 먹어야 한다.", "여기에서 먹을 수 있다."], ex: "must not = ~하면 안 된다." },
            { k: "문장의 뜻으로 알맞은 것은?", show: "Can I sit here?", o: ["여기 앉아도 되나요?", "여기 앉아야 하나요?", "여기 앉아 있었나요?", "여기 앉지 마세요."], ex: "Can I ~? = ~해도 되나요?" },
            { k: "‘~할 수 없다’는 뜻의 문장은?", o: ["I can't sing well.", "I can sing well.", "I must sing well.", "I may sing well."], ex: "can't = ~할 수 없다." }
          ]
        },
        {
          id: "4-7", title: "장소 전치사", en: "in, on, under", ico: "📦",
          goal: "물건이 어디에 있는지 말해요.",
          learn: "<p>물건이 어디에 있는지는 이름 앞에 <b>장소를 나타내는 말</b>을 붙여 말해요.</p>" +
            "<table class='snd'><tr><th>말</th><th>뜻</th><th>예</th></tr>" +
            "<tr><td>in</td><td>~ 안에</td><td>in the box 상자 안에</td></tr>" +
            "<tr><td>on</td><td>~ 위에 (닿아서)</td><td>on the desk 책상 위에</td></tr>" +
            "<tr><td>under</td><td>~ 아래에</td><td>under the bed 침대 밑에</td></tr>" +
            "<tr><td>next to</td><td>~ 옆에</td><td>next to Mina 미나 옆에</td></tr>" +
            "<tr><td>in front of</td><td>~ 앞에</td><td>in front of the house 집 앞에</td></tr>" +
            "<tr><td>behind</td><td>~ 뒤에</td><td>behind the door 문 뒤에</td></tr>" +
            "<tr><td>between A and B</td><td>A와 B 사이에</td><td>between the bank and the park</td></tr></table>" +
            "<ul><li>Where is my phone? — It's <b>on</b> the sofa. 내 휴대폰 어디 있어? — 소파 위에 있어.</li></ul>" +
            "<p class='tip'>💡 on은 표면에 닿아 있을 때 써요. 벽에 걸린 그림도 on the wall이에요.</p>",
          practice: [
            { k: "빈칸에 알맞은 말은? (상자 안에)", show: "The cat is ___ the box.", o: ["in", "on", "under", "behind"], ex: "‘~ 안에’는 in." },
            { k: "빈칸에 알맞은 말은? (책상 위에)", show: "The book is ___ the desk.", o: ["on", "in", "under", "between"], ex: "‘~ 위에’는 on." },
            { k: "빈칸에 알맞은 말은? (침대 밑에)", show: "The ball is ___ the bed.", o: ["under", "on", "in", "next to"], ex: "‘~ 아래에’는 under." },
            { k: "‘~ 옆에’에 알맞은 말은?", o: ["next to", "in front", "behind", "between"], ex: "‘~ 옆에’는 next to." },
            { k: "빈칸에 알맞은 말은? (학교와 공원 사이에)", show: "The bank is ___ the school and the park.", o: ["between", "next", "behind", "in"], ex: "between A and B = A와 B 사이에." }
          ],
          quiz: [
            { k: "빈칸에 알맞은 말은? (가방 안에)", show: "My phone is ___ my bag.", o: ["in", "on", "under", "at"], ex: "‘~ 안에’는 in." },
            { k: "빈칸에 알맞은 말은? (벽에 걸린)", show: "There is a picture ___ the wall.", o: ["on", "in", "under", "between"], ex: "벽 표면에 붙어 있으니 on the wall." },
            { k: "빈칸에 알맞은 말은? (탁자 밑에)", show: "The dog is sleeping ___ the table.", o: ["under", "on", "in", "between"], ex: "‘~ 아래에’는 under." },
            { k: "빈칸에 알맞은 말은? (미나 옆에)", show: "I sit ___ Mina.", o: ["next to", "between", "in", "on"], ex: "‘~ 옆에’는 next to." },
            { k: "빈칸에 알맞은 말은? (집 앞에)", show: "The car is ___ the house.", o: ["in front of", "behind", "under", "between"], ex: "‘~ 앞에’는 in front of." },
            { k: "빈칸에 알맞은 말은? (집 뒤에)", show: "The garden is ___ the house.", o: ["behind", "in front of", "on", "between"], ex: "‘~ 뒤에’는 behind." },
            { k: "‘~ 사이에’에 알맞은 말은?", o: ["between", "behind", "below", "beside"], ex: "between = 사이에. beside는 ‘옆에’예요." },
            { k: "문장의 뜻으로 알맞은 것은?", show: "The keys are under the sofa.", o: ["열쇠는 소파 밑에 있다.", "열쇠는 소파 위에 있다.", "열쇠는 소파 옆에 있다.", "열쇠는 소파 뒤에 있다."], ex: "under = ~ 아래에." },
            { k: "문장의 뜻으로 알맞은 것은?", show: "The school is next to the library.", o: ["학교는 도서관 옆에 있다.", "학교는 도서관 앞에 있다.", "학교는 도서관 뒤에 있다.", "도서관은 학교 안에 있다."], ex: "next to = ~ 옆에." },
            { k: "‘내 의자는 너와 지호 사이에 있다’를 바르게 쓴 것은?", o: ["My chair is between you and Jiho.", "My chair is between you or Jiho.", "My chair is among you and Jiho.", "My chair is between of you and Jiho."], ex: "between A and B. and를 써요." },
            { k: "빈칸에 알맞은 말은? (소파 위에)", show: "Where is the cat? It's ___ the sofa.", o: ["on", "in", "under", "at"], ex: "‘~ 위에’는 on." },
            { k: "빈칸에 알맞은 말은? (문 뒤에)", show: "Where are my shoes? They're ___ the door.", o: ["behind", "between", "in front", "next"], ex: "‘~ 뒤에’는 behind. in front 뒤에는 of, next 뒤에는 to가 필요해요." }
          ]
        },
        {
          id: "4-8", title: "시간 전치사", en: "at, on, in", ico: "🕒",
          goal: "시각, 요일, 달 앞에 알맞은 말을 써요.",
          learn: "<p>때를 말할 때는 범위에 따라 <b>at, on, in</b>을 골라 써요. 범위가 좁을수록 at, 넓을수록 in이에요.</p>" +
            "<table class='snd'><tr><th>말</th><th>언제</th><th>예</th></tr>" +
            "<tr><td>at</td><td>시각, 정확한 때</td><td>at 7 o'clock, at noon, at night</td></tr>" +
            "<tr><td>on</td><td>요일, 날짜, 특별한 날</td><td>on Monday, on May 5, on my birthday</td></tr>" +
            "<tr><td>in</td><td>달, 계절, 해, 오전·오후</td><td>in July, in winter, in 2026, in the morning</td></tr></table>" +
            "<ul><li>I get up <b>at</b> seven. 나는 7시에 일어난다.</li>" +
            "<li>We have P.E. <b>on</b> Friday. 우리는 금요일에 체육이 있다.</li>" +
            "<li>It snows <b>in</b> winter. 겨울에 눈이 온다.</li></ul>" +
            "<p class='tip'>💡 in the morning이지만 <b>at night</b>예요. next, last, this 앞에는 아무것도 붙이지 않아요. 👉 next Monday, last week</p>",
          practice: [
            { k: "빈칸에 알맞은 말은?", show: "I get up ___ 7 o'clock.", o: ["at", "on", "in", "to"], ex: "시각 앞에는 at." },
            { k: "빈칸에 알맞은 말은?", show: "We have P.E. ___ Monday.", o: ["on", "at", "in", "to"], ex: "요일 앞에는 on." },
            { k: "빈칸에 알맞은 말은?", show: "My birthday is ___ May.", o: ["in", "on", "at", "to"], ex: "달 앞에는 in." },
            { k: "빈칸에 알맞은 말은?", show: "It snows a lot ___ winter.", o: ["in", "on", "at", "to"], ex: "계절 앞에는 in." },
            { k: "빈칸에 알맞은 말은?", show: "I do my homework ___ the afternoon.", o: ["in", "on", "at", "to"], ex: "in the afternoon = 오후에." }
          ],
          quiz: [
            { k: "빈칸에 알맞은 말은?", show: "School starts ___ 8:30.", o: ["at", "on", "in", "to"], ex: "시각 앞에는 at." },
            { k: "빈칸에 알맞은 말은?", show: "Let's meet ___ Saturday.", o: ["on", "at", "in", "to"], ex: "요일 앞에는 on." },
            { k: "빈칸에 알맞은 말은?", show: "Children's Day is ___ May 5.", o: ["on", "in", "at", "to"], ex: "날짜 앞에는 on." },
            { k: "빈칸에 알맞은 말은?", show: "We go to the beach ___ summer.", o: ["in", "on", "at", "to"], ex: "계절 앞에는 in." },
            { k: "빈칸에 알맞은 말은?", show: "I was born ___ 2013.", o: ["in", "on", "at", "to"], ex: "연도 앞에는 in." },
            { k: "빈칸에 알맞은 말은?", show: "I eat lunch ___ noon.", o: ["at", "on", "in", "to"], ex: "at noon = 정오에." },
            { k: "빈칸에 알맞은 말은?", show: "The stars come out ___ night.", o: ["at", "on", "in", "to"], ex: "at night = 밤에." },
            { k: "빈칸에 알맞은 말은?", show: "I walk my dog ___ the evening.", o: ["in", "on", "at", "to"], ex: "in the evening = 저녁에." },
            { k: "빈칸에 알맞은 말은?", show: "We give presents ___ Christmas Day.", o: ["on", "in", "at", "to"], ex: "특별한 날(Christmas Day) 앞에는 on." },
            { k: "바른 문장은?", o: ["I will see you next Friday.", "I will see you on next Friday.", "I will see you in next Friday.", "I will see you at next Friday."], ex: "next 앞에는 at, on, in을 붙이지 않아요." },
            { k: "바른 문장은?", o: ["The party is on Sunday.", "The party is in Sunday.", "The party is at Sunday.", "The party is to Sunday."], ex: "요일 앞에는 on." },
            { k: "빈칸에 in이 들어갈 문장은?", o: ["My mom was born ___ March.", "The class ends ___ 3 o'clock.", "I play games ___ Sunday.", "We sleep ___ night."], ex: "달(March) 앞에는 in. 3시는 at, 일요일은 on, 밤은 at." }
          ]
        }
      ]
    },
    {
      n: 5, name: "짧은 글 읽기·쓰기", en: "Read & Write", ico: "📖", color: "#6a3fa0", ready: true,
      desc: "3~5문장 글을 읽고, 간단한 문장을 써요.",
      units: [
        {
          id: "5-1", title: "나를 소개하는 글", en: "About me", ico: "🙂",
          goal: "자기소개 글을 읽고 나를 소개하는 문장을 써요.",
          learn: "<p>자기소개 글은 보통 이런 순서로 써요: <b>이름·나이 → 사는 곳·학교 → 좋아하는 것 → 꿈</b></p>" +
            "<table class='snd'><tr><th>내용</th><th>문장</th></tr>" +
            "<tr><td>이름·나이</td><td>My name is ___. I am ___ years old.</td></tr>" +
            "<tr><td>사는 곳</td><td>I live in ___.</td></tr>" +
            "<tr><td>좋아하는 것</td><td>I like ___. My favorite food is ___.</td></tr>" +
            "<tr><td>꿈</td><td>I want to be a ___.</td></tr></table>" +
            "<p class='tip'>💡 문제를 먼저 읽고 <b>몇 살(how old)</b>, <b>어디(where)</b>, <b>무엇(what)</b>을 찾는지 정한 다음 글에서 그 낱말을 찾아요.</p>",
          passages: {
            a: "Hi! My name is Yuna. I am fourteen years old. I live in Daegu with my parents and my little brother. I like drawing and K-pop. I want to be a designer.",
            b: "Hello, I'm Daniel. I'm from Canada, but now I live in Seoul. I am a middle school student. I play basketball after school. My favorite food is bibimbap.",
            c: "My name is Hana. I have short hair and big eyes. I am shy, but I am kind. I have a cat. Her name is Coco. I love reading books with Coco on my bed."
          },
          trans: "안녕! 내 이름은 유나야. 나는 열네 살이야. 나는 부모님, 남동생과 함께 대구에 살아. 나는 그림 그리기와 K-pop을 좋아해. 나는 디자이너가 되고 싶어.",
          practice: [
            { p: "a", k: "유나는 몇 살인가요?", o: ["14살", "13살", "15살", "4살"], ex: "I am fourteen years old. → 14살." },
            { p: "a", k: "유나가 사는 곳은?", o: ["대구", "대전", "부산", "서울"], ex: "I live in Daegu. → 대구." },
            { p: "a", k: "글에 나오지 않는 가족은?", o: ["언니", "아빠", "엄마", "남동생"], ex: "parents(부모님)와 little brother(남동생)만 나와요." },
            { p: "a", k: "유나의 꿈은?", o: ["디자이너", "가수", "화가", "선생님"], ex: "I want to be a designer. → 디자이너." },
            { k: "나를 소개하는 문장으로 바른 것은?", o: ["I am fourteen years old.", "I am fourteen year old.", "I have fourteen years old.", "I fourteen years old."], ex: "나이는 I am ___ years old.로 말해요." }
          ],
          quiz: [
            { p: "b", k: "Daniel은 어느 나라에서 왔나요?", o: ["캐나다", "미국", "영국", "호주"], ex: "I'm from Canada. → 캐나다." },
            { p: "b", k: "Daniel이 지금 사는 곳은?", o: ["서울", "부산", "인천", "캐나다"], ex: "now I live in Seoul. → 지금은 서울." },
            { p: "b", k: "Daniel이 방과 후에 하는 운동은?", o: ["농구", "축구", "야구", "배구"], ex: "I play basketball after school. → 농구." },
            { p: "b", k: "Daniel이 가장 좋아하는 음식은?", o: ["비빔밥", "불고기", "김치찌개", "떡볶이"], ex: "My favorite food is bibimbap." },
            { p: "b", k: "Daniel에 대해 맞는 것은?", o: ["중학생이다.", "고등학생이다.", "선생님이다.", "초등학생이다."], ex: "I am a middle school student. → 중학생." },
            { p: "b", k: "글을 쓴 목적으로 알맞은 것은?", o: ["자기를 소개하려고", "친구를 초대하려고", "음식을 추천하려고", "농구를 가르치려고"], ex: "이름, 사는 곳, 좋아하는 것을 말하는 자기소개 글이에요." },
            { p: "c", k: "하나의 생김새로 맞는 것은?", o: ["머리가 짧고 눈이 크다.", "머리가 길고 눈이 크다.", "머리가 짧고 눈이 작다.", "머리가 길고 키가 크다."], ex: "short hair 짧은 머리, big eyes 큰 눈." },
            { p: "c", k: "하나의 성격은?", o: ["수줍음이 많지만 친절하다.", "활발하고 친절하다.", "수줍음이 많고 무뚝뚝하다.", "용감하지만 조금 급하다."], ex: "I am shy, but I am kind." },
            { p: "c", k: "Coco는 누구인가요?", o: ["하나의 고양이", "하나의 강아지", "하나의 언니", "하나의 친구"], ex: "I have a cat. Her name is Coco." },
            { p: "c", k: "Her name is Coco.에서 Her가 가리키는 것은?", o: ["하나의 고양이", "하나", "하나의 엄마", "하나의 친구"], ex: "앞 문장의 a cat(고양이)을 가리켜요." },
            { p: "c", k: "하나가 아주 좋아하는 일은?", o: ["침대에서 책 읽기", "침대에서 잠자기", "고양이와 산책하기", "친구와 책 사러 가기"], ex: "I love reading books with Coco on my bed." },
            { p: "c", k: "글의 내용과 맞지 않는 것은?", o: ["하나는 개를 키운다.", "하나는 수줍음이 많다.", "하나는 책을 좋아한다.", "하나는 눈이 크다."], ex: "하나가 키우는 것은 고양이(cat)예요." }
          ]
        },
        {
          id: "5-2", title: "하루 일과", en: "My day", ico: "⏰",
          goal: "하루 일과 글에서 시간과 활동을 찾아요.",
          learn: "<p>하루 일과 글은 <b>시간 순서</b>대로 써요. 시간과 순서를 알려 주는 말에 표시하며 읽어요.</p>" +
            "<table class='snd'><tr><th>말</th><th>뜻</th></tr>" +
            "<tr><td>at seven</td><td>7시에</td></tr><tr><td>in the morning / afternoon / evening</td><td>아침에 / 오후에 / 저녁에</td></tr>" +
            "<tr><td>after school / after dinner</td><td>방과 후에 / 저녁 먹고 나서</td></tr>" +
            "<tr><td>first → then → finally</td><td>먼저 → 그다음에 → 마지막으로</td></tr></table>" +
            "<p class='tip'>💡 seven thirty는 7시 30분이에요. a.m.은 오전, p.m.은 오후예요.</p>",
          passages: {
            a: "I get up at seven. I eat breakfast with my family. I go to school at eight. After school, I go to a taekwondo class. I do my homework after dinner. I go to bed at ten thirty.",
            b: "Minjun gets up late on Saturday. He has brunch at eleven. In the afternoon, he plays soccer with his friends at the park. In the evening, he watches a movie with his dad. He is happy on Saturdays.",
            c: "Ms. Lee is a baker. She starts work at five in the morning. First, she makes bread. Then she bakes cakes and cookies. People come to her shop at eight. She goes home at four in the afternoon."
          },
          trans: "나는 7시에 일어난다. 나는 가족과 함께 아침을 먹는다. 나는 8시에 학교에 간다. 방과 후에는 태권도 수업에 간다. 나는 저녁을 먹고 나서 숙제를 한다. 나는 10시 30분에 잔다.",
          practice: [
            { p: "a", k: "글쓴이는 몇 시에 일어나나요?", o: ["7시", "8시", "6시", "10시"], ex: "I get up at seven." },
            { p: "a", k: "방과 후에 가는 곳은?", o: ["태권도 수업", "수영장", "피아노 학원", "도서관"], ex: "After school, I go to a taekwondo class." },
            { p: "a", k: "숙제는 언제 하나요?", o: ["저녁을 먹고 나서", "아침을 먹기 전에", "학교에 가기 전에", "태권도 수업 전에"], ex: "I do my homework after dinner." },
            { p: "a", k: "잠자리에 드는 시각은?", o: ["10시 30분", "10시", "7시 30분", "11시"], ex: "ten thirty = 10시 30분." },
            { p: "a", k: "일어난 순서로 바른 것은?", o: ["아침 식사 → 등교 → 태권도", "등교 → 아침 식사 → 태권도", "태권도 → 등교 → 아침 식사", "아침 식사 → 태권도 → 등교"], ex: "아침을 먹고, 8시에 학교에 가고, 방과 후에 태권도에 가요." }
          ],
          quiz: [
            { p: "b", k: "민준이는 토요일에 어떻게 일어나나요?", o: ["늦게 일어난다.", "일찍 일어난다.", "7시에 일어난다.", "엄마가 깨운다."], ex: "Minjun gets up late on Saturday." },
            { p: "b", k: "민준이가 브런치를 먹는 시각은?", o: ["11시", "10시", "12시", "1시"], ex: "He has brunch at eleven." },
            { p: "b", k: "민준이가 오후에 하는 일은?", o: ["공원에서 축구하기", "집에서 축구 보기", "공원에서 야구하기", "친구 집에서 게임하기"], ex: "he plays soccer with his friends at the park." },
            { p: "b", k: "민준이는 저녁에 누구와 영화를 보나요?", o: ["아빠", "엄마", "친구들", "형"], ex: "he watches a movie with his dad." },
            { p: "b", k: "글의 제목으로 알맞은 것은?", o: ["민준이의 토요일", "민준이의 학교생활", "민준이의 축구 시합", "민준이의 가족 여행"], ex: "토요일 하루를 시간 순서로 소개한 글이에요." },
            { p: "b", k: "토요일의 민준이 기분은?", o: ["행복하다", "지루하다", "피곤하다", "슬프다"], ex: "He is happy on Saturdays." },
            { p: "c", k: "Ms. Lee의 직업은?", o: ["제빵사", "요리사", "선생님", "간호사"], ex: "Ms. Lee is a baker. baker = 빵 굽는 사람." },
            { p: "c", k: "Ms. Lee가 일을 시작하는 시각은?", o: ["새벽 5시", "아침 8시", "오후 4시", "아침 7시"], ex: "She starts work at five in the morning." },
            { p: "c", k: "Ms. Lee가 가장 먼저 하는 일은?", o: ["빵 만들기", "케이크 굽기", "쿠키 굽기", "가게 문 열기"], ex: "First, she makes bread." },
            { p: "c", k: "손님들이 가게에 오는 시각은?", o: ["8시", "5시", "4시", "9시"], ex: "People come to her shop at eight." },
            { p: "c", k: "Ms. Lee가 집에 가는 시각은?", o: ["오후 4시", "오후 5시", "오전 8시", "오후 8시"], ex: "She goes home at four in the afternoon." },
            { p: "c", k: "Then she bakes cakes and cookies.에서 Then의 뜻은?", o: ["그다음에", "그 전에", "그래서", "하지만"], ex: "then = 그다음에. 순서를 알려 주는 말이에요." }
          ]
        },
        {
          id: "5-3", title: "가족과 친구", en: "Family & friends", ico: "👭",
          goal: "사람을 소개하는 글을 읽고 써요.",
          learn: "<p>사람을 소개하는 글은 <b>누구인지 → 생김새 → 성격 → 잘하는 것·좋아하는 것</b> 순서로 많이 써요.</p>" +
            "<table class='snd'><tr><th>내용</th><th>표현</th></tr>" +
            "<tr><td>생김새</td><td>tall 키가 큰, short 키가 작은, long / short hair 긴 / 짧은 머리</td></tr>" +
            "<tr><td>성격</td><td>kind 친절한, funny 재미있는, shy 수줍은, quiet 조용한, loud 시끄러운</td></tr>" +
            "<tr><td>잘하는 것</td><td>She is good at singing. 그녀는 노래를 잘한다.</td></tr></table>" +
            "<p class='tip'>💡 He, She, They가 나오면 앞에서 누구를 가리키는지 꼭 확인해요.</p>",
          passages: {
            a: "This is my best friend, Jiwoo. She is tall and has long hair. She is funny and kind. She is good at singing. We often go to the library together.",
            b: "My grandpa is seventy years old. He has white hair and a big smile. Every morning, he walks in the park. He grows tomatoes and peppers in his garden. He tells me funny stories.",
            c: "Sam and Ben are twins. They look the same, but they are very different. Sam is quiet and likes math. Ben is loud and loves sports. They both like pizza."
          },
          trans: "이 사람은 나의 가장 친한 친구 지우야. 지우는 키가 크고 머리가 길어. 지우는 재미있고 친절해. 지우는 노래를 잘해. 우리는 자주 함께 도서관에 가.",
          practice: [
            { p: "a", k: "지우는 글쓴이와 어떤 사이인가요?", o: ["가장 친한 친구", "언니", "사촌", "선생님"], ex: "This is my best friend, Jiwoo." },
            { p: "a", k: "지우의 생김새로 맞는 것은?", o: ["키가 크고 머리가 길다.", "키가 작고 머리가 길다.", "키가 크고 머리가 짧다.", "키가 작고 머리가 짧다."], ex: "She is tall and has long hair." },
            { p: "a", k: "지우가 잘하는 것은?", o: ["노래", "춤", "그림", "수영"], ex: "She is good at singing." },
            { p: "a", k: "두 사람이 자주 함께 가는 곳은?", o: ["도서관", "공원", "영화관", "노래방"], ex: "We often go to the library together." },
            { k: "funny의 뜻은?", show: "funny", say: "funny", o: ["재미있는", "친절한", "수줍은", "용감한"], ex: "funny = 재미있는, 웃긴." }
          ],
          quiz: [
            { p: "b", k: "글쓴이가 소개하는 사람은?", o: ["할아버지", "아빠", "삼촌", "선생님"], ex: "My grandpa = 우리 할아버지." },
            { p: "b", k: "할아버지는 몇 살인가요?", o: ["70세", "17세", "60세", "77세"], ex: "seventy = 70." },
            { p: "b", k: "할아버지의 모습으로 맞는 것은?", o: ["머리가 하얗고 잘 웃는다.", "머리가 까맣고 잘 웃는다.", "머리가 하얗고 안경을 쓴다.", "머리가 없고 잘 웃는다."], ex: "He has white hair and a big smile." },
            { p: "b", k: "할아버지가 매일 아침 하는 일은?", o: ["공원 산책", "정원에 물 주기", "신문 읽기", "수영"], ex: "Every morning, he walks in the park." },
            { p: "b", k: "할아버지가 정원에서 기르는 것은?", o: ["토마토와 고추", "토마토와 오이", "감자와 고추", "사과와 배"], ex: "He grows tomatoes and peppers." },
            { p: "b", k: "할아버지가 글쓴이에게 해 주는 것은?", o: ["재미있는 이야기", "무서운 이야기", "옛날 노래", "슬픈 이야기"], ex: "He tells me funny stories." },
            { p: "c", k: "Sam과 Ben은 어떤 사이인가요?", o: ["쌍둥이", "사촌", "친구", "이웃"], ex: "Sam and Ben are twins." },
            { p: "c", k: "Sam의 성격은?", o: ["조용하다", "시끄럽다", "용감하다", "게으르다"], ex: "Sam is quiet." },
            { p: "c", k: "Ben이 아주 좋아하는 것은?", o: ["운동", "수학", "음악", "미술"], ex: "Ben loves sports." },
            { p: "c", k: "두 사람이 모두 좋아하는 것은?", o: ["피자", "수학", "운동", "치킨"], ex: "They both like pizza." },
            { p: "c", k: "They look the same.의 뜻은?", o: ["그들은 똑같이 생겼다.", "그들은 같은 옷을 입는다.", "그들은 같은 반이다.", "그들은 같은 것을 좋아한다."], ex: "look the same = 똑같아 보이다, 똑같이 생겼다." },
            { p: "c", k: "글의 내용과 맞는 것은?", o: ["Sam은 수학을 좋아한다.", "Ben은 조용하다.", "둘은 다르게 생겼다.", "Ben은 피자를 싫어한다."], ex: "Sam is quiet and likes math." }
          ]
        },
        {
          id: "5-4", title: "안내문과 규칙", en: "Signs & rules", ico: "🪧",
          goal: "안내문에서 필요한 정보를 찾아요.",
          learn: "<p>안내문은 처음부터 끝까지 다 읽지 않아도 돼요. <b>제목 → 날짜·시간·장소 → 규칙</b>에서 필요한 것만 찾아요.</p>" +
            "<table class='snd'><tr><th>표현</th><th>뜻</th></tr>" +
            "<tr><td>Please ~</td><td>~해 주세요</td></tr><tr><td>Don't ~ / No ~</td><td>~하지 마세요 / ~ 금지</td></tr>" +
            "<tr><td>When / Where</td><td>언제 / 어디서</td></tr><tr><td>Open 9 a.m. – 6 p.m.</td><td>오전 9시부터 오후 6시까지 열어요</td></tr>" +
            "<tr><td>free</td><td>무료의, 공짜의</td></tr></table>" +
            "<p class='tip'>💡 표지판 낱말도 알아 두세요: EXIT 출구, ENTRANCE 입구, NO PARKING 주차 금지</p>",
          passages: {
            a: "SWIMMING POOL RULES\n1. Take a shower first.\n2. Wear a swimming cap.\n3. Don't run near the pool.\n4. No food or drinks.\nOpen: 9 a.m. – 6 p.m.",
            b: "SCHOOL BOOK FAIR\nWhen: Friday, May 12, 1 p.m. – 4 p.m.\nWhere: School Gym\nAll books are 2,000 won.\nBring your old books and get a free pencil!",
            c: "NOTICE\nThe school library will be closed next Monday.\nPlease return your books by this Friday.\nThank you!"
          },
          trans: "수영장 규칙 — 1. 먼저 샤워하세요. 2. 수영모를 쓰세요. 3. 수영장 근처에서 뛰지 마세요. 4. 음식이나 음료는 안 돼요. 여는 시간: 오전 9시 – 오후 6시",
          practice: [
            { p: "a", k: "수영장에 들어가기 전에 먼저 할 일은?", o: ["샤워하기", "밥 먹기", "달리기", "음료 마시기"], ex: "Take a shower first." },
            { p: "a", k: "수영장에서 써야 하는 것은?", o: ["수영모", "안경", "야구 모자", "헬멧"], ex: "Wear a swimming cap." },
            { p: "a", k: "하면 안 되는 일은?", o: ["수영장 근처에서 뛰기", "먼저 샤워하기", "수영모 쓰기", "천천히 걷기"], ex: "Don't run near the pool." },
            { p: "a", k: "수영장이 문을 닫는 시각은?", o: ["오후 6시", "오전 9시", "오후 9시", "오후 5시"], ex: "9 a.m. – 6 p.m. → 오후 6시까지." },
            { k: "Don't run.의 뜻은?", show: "Don't run.", o: ["뛰지 마세요.", "뛰어야 해요.", "뛰어도 돼요.", "천천히 뛰세요."], ex: "Don't ~ = ~하지 마세요." }
          ],
          quiz: [
            { p: "b", k: "무엇을 알리는 글인가요?", o: ["학교 책 장터", "학교 운동회", "학교 음악회", "도서관 개관"], ex: "SCHOOL BOOK FAIR = 학교 책 장터(도서 박람회)." },
            { p: "b", k: "행사는 무슨 요일에 열리나요?", o: ["금요일", "월요일", "토요일", "수요일"], ex: "When: Friday." },
            { p: "b", k: "행사가 열리는 곳은?", o: ["학교 체육관", "학교 도서관", "교실", "운동장"], ex: "Where: School Gym." },
            { p: "b", k: "책 한 권의 값은?", o: ["2,000원", "1,000원", "4,000원", "무료"], ex: "All books are 2,000 won." },
            { p: "b", k: "헌 책을 가져오면 받는 것은?", o: ["연필", "책", "돈", "공책"], ex: "get a free pencil → 연필을 무료로 받아요." },
            { p: "b", k: "행사가 끝나는 시각은?", o: ["오후 4시", "오후 1시", "오후 5시", "낮 12시"], ex: "1 p.m. – 4 p.m. → 오후 4시까지." },
            { p: "c", k: "다음 주 월요일에 생기는 일은?", o: ["도서관이 문을 닫는다.", "도서관이 새로 문을 연다.", "책 장터가 열린다.", "도서관이 늦게 문을 연다."], ex: "The school library will be closed next Monday." },
            { p: "c", k: "학생들이 해야 할 일은?", o: ["이번 주 금요일까지 책 반납", "다음 주 월요일에 책 반납", "이번 주 금요일에 책 빌리기", "다음 주 금요일까지 책 반납"], ex: "Please return your books by this Friday." },
            { p: "c", k: "closed의 뜻은?", o: ["닫힌", "열린", "바쁜", "조용한"], ex: "closed = 문을 닫은." },
            { p: "c", k: "이 안내문을 쓴 곳으로 알맞은 것은?", o: ["학교 도서관", "학교 식당", "수영장", "병원"], ex: "도서관이 문을 닫는다고 알리고 책 반납을 부탁하는 글이에요." },
            { k: "표지판의 뜻은?", show: "NO PARKING", o: ["주차 금지", "주차장 입구", "주차 가능", "주차 요금"], ex: "No ~ = ~ 금지. parking = 주차." },
            { k: "표지판의 뜻은?", show: "EXIT", o: ["출구", "입구", "화장실", "계단"], ex: "EXIT = 출구, ENTRANCE = 입구." }
          ]
        },
        {
          id: "5-5", title: "지난 주말 이야기", en: "Last weekend", ico: "🏕️",
          goal: "과거 이야기를 읽고 순서를 알아요.",
          learn: "<p>지난 일을 쓴 글에는 <b>과거형 동사</b>와 <b>순서를 알려 주는 말</b>이 많이 나와요.</p>" +
            "<table class='snd'><tr><th>과거형</th><th>원래 모양</th><th>순서 말</th></tr>" +
            "<tr><td>went</td><td>go 가다</td><td>First 먼저</td></tr>" +
            "<tr><td>saw</td><td>see 보다</td><td>Then 그다음에</td></tr>" +
            "<tr><td>ate</td><td>eat 먹다</td><td>After that 그 후에</td></tr>" +
            "<tr><td>made</td><td>make 만들다</td><td>Finally 마지막으로</td></tr></table>" +
            "<p class='tip'>💡 Last Saturday(지난 토요일), Yesterday(어제)처럼 글 맨 앞에 언제 있었던 일인지 나와요.</p>",
          passages: {
            a: "Last Saturday, I went to the zoo with my class. First, we saw lions and tigers. Then we ate lunch under a big tree. After that, we watched a dolphin show. I was tired, but it was a great day.",
            b: "Last Sunday was my mom's birthday. My sister and I made a cake for her. We also wrote a card. When Mom came home, we sang \"Happy Birthday.\" She smiled and hugged us.",
            c: "Yesterday, Junho went fishing with his uncle. They sat by the lake for three hours. Junho didn't catch any fish. But his uncle caught two big fish. They cooked the fish for dinner."
          },
          trans: "지난 토요일에 나는 반 친구들과 동물원에 갔다. 먼저 우리는 사자와 호랑이를 보았다. 그다음에 큰 나무 아래에서 점심을 먹었다. 그 후에 돌고래 쇼를 보았다. 나는 피곤했지만 멋진 하루였다.",
          practice: [
            { p: "a", k: "동물원에 간 날은?", o: ["지난 토요일", "지난 일요일", "이번 토요일", "어제"], ex: "Last Saturday = 지난 토요일." },
            { p: "a", k: "누구와 함께 갔나요?", o: ["반 친구들", "가족", "사촌들", "혼자"], ex: "with my class = 우리 반과 함께." },
            { p: "a", k: "점심을 먹은 곳은?", o: ["큰 나무 아래", "식당 안", "버스 안", "돌고래 수영장 옆"], ex: "we ate lunch under a big tree." },
            { p: "a", k: "가장 마지막에 한 일은?", o: ["돌고래 쇼 보기", "사자 보기", "점심 먹기", "호랑이 보기"], ex: "After that, we watched a dolphin show." },
            { p: "a", k: "글쓴이의 마음으로 알맞은 것은?", o: ["피곤했지만 즐거웠다.", "피곤해서 슬펐다.", "신났지만 배가 고팠다.", "지루하고 피곤했다."], ex: "I was tired, but it was a great day." }
          ],
          quiz: [
            { p: "b", k: "지난 일요일은 무슨 날이었나요?", o: ["엄마 생신", "아빠 생신", "언니 생일", "내 생일"], ex: "Last Sunday was my mom's birthday." },
            { p: "b", k: "엄마를 위해 만든 것은?", o: ["케이크", "쿠키", "빵", "피자"], ex: "we made a cake for her." },
            { p: "b", k: "케이크 말고 또 준비한 것은?", o: ["카드", "꽃", "풍선", "목걸이"], ex: "We also wrote a card." },
            { p: "b", k: "엄마가 집에 오셨을 때 한 일은?", o: ["생일 축하 노래 부르기", "케이크 사러 가기", "카드 쓰기", "방에 숨기"], ex: "we sang \"Happy Birthday.\"" },
            { p: "b", k: "엄마는 어떻게 하셨나요?", o: ["웃으며 안아 주셨다.", "놀라서 우셨다.", "화를 내셨다.", "케이크만 드셨다."], ex: "She smiled and hugged us." },
            { p: "b", k: "made의 원래 모양은?", o: ["make", "mad", "meet", "mark"], ex: "make(만들다)의 과거형이 made예요." },
            { p: "c", k: "준호는 누구와 낚시를 갔나요?", o: ["삼촌", "아빠", "할아버지", "친구"], ex: "with his uncle = 삼촌과 함께." },
            { p: "c", k: "호숫가에 얼마나 앉아 있었나요?", o: ["3시간", "2시간", "1시간", "4시간"], ex: "for three hours = 3시간 동안." },
            { p: "c", k: "준호가 잡은 물고기는?", o: ["한 마리도 못 잡았다.", "두 마리", "세 마리", "한 마리"], ex: "Junho didn't catch any fish." },
            { p: "c", k: "저녁으로 먹은 것은?", o: ["잡은 물고기", "피자", "치킨", "라면"], ex: "They cooked the fish for dinner." },
            { p: "c", k: "낚시를 한 곳은?", o: ["호숫가", "바닷가", "강가", "수영장"], ex: "by the lake = 호숫가에서." },
            { p: "c", k: "caught의 원래 모양은?", o: ["catch", "cut", "cook", "call"], ex: "catch(잡다)의 과거형이 caught예요." }
          ]
        },
        {
          id: "5-6", title: "문장 만들기", en: "Build sentences", ico: "✍️",
          goal: "단어를 바른 순서로 놓아 문장을 써요.",
          learn: "<p>영어 문장은 순서가 정해져 있어요: <b>누가 → 하다 → 무엇을 → 어디서 → 언제</b></p>" +
            "<table class='snd'><tr><th>누가</th><th>하다</th><th>무엇을</th><th>어디서</th><th>언제</th></tr>" +
            "<tr><td>I</td><td>play</td><td>soccer</td><td>in the park</td><td>after school.</td></tr>" +
            "<tr><td>She</td><td>reads</td><td>books</td><td>at home</td><td>every day.</td></tr></table>" +
            "<ul><li>질문은 Do / Does / Is / Are / Can을 맨 앞에: <b>Do you</b> like pizza?</li>" +
            "<li>의문사는 그보다 더 앞에: <b>What do you</b> want?</li></ul>" +
            "<p class='tip'>💡 한국어는 ‘나는 우유를 마신다’처럼 동사가 끝에 오지만, 영어는 I drink milk.처럼 동사가 주어 바로 뒤에 와요.</p>",
          practice: [
            { k: "단어를 바른 순서로 놓은 문장은?", show: "like / I / apples", o: ["I like apples.", "Like I apples.", "I apples like.", "Apples like I."], ex: "누가(I) → 하다(like) → 무엇을(apples)." },
            { k: "단어를 바른 순서로 놓은 문장은?", show: "is / my / This / bag", o: ["This is my bag.", "This my is bag.", "My this is bag.", "This bag is my."], ex: "This is my bag. 이것은 내 가방이다." },
            { k: "단어를 바른 순서로 놓은 질문은?", show: "you / Do / pizza / like", o: ["Do you like pizza?", "You do like pizza?", "Do like you pizza?", "Like you do pizza?"], ex: "질문은 Do를 맨 앞에, 그다음 you, like." },
            { k: "‘나는 아침에 우유를 마신다’를 바르게 쓴 것은?", o: ["I drink milk in the morning.", "I milk drink in the morning.", "I drink in the morning milk.", "In the morning I milk drink."], ex: "누가 → 하다 → 무엇을 → 언제 순서예요." },
            { k: "단어를 바른 순서로 놓은 문장은?", show: "She / to / school / goes", o: ["She goes to school.", "She to school goes.", "Goes she to school.", "She school goes to."], ex: "She goes to school. 그녀는 학교에 간다." }
          ],
          quiz: [
            { k: "단어를 바른 순서로 놓은 문장은?", show: "plays / He / the guitar", o: ["He plays the guitar.", "He the guitar plays.", "Plays he the guitar.", "The guitar plays he."], ex: "누가(He) → 하다(plays) → 무엇을(the guitar)." },
            { k: "단어를 바른 순서로 놓은 문장은?", show: "a / have / dog / I", o: ["I have a dog.", "I a dog have.", "Have I a dog.", "I have dog a."], ex: "I have a dog. 나는 개가 한 마리 있다." },
            { k: "단어를 바른 순서로 놓은 질문은?", show: "Where / you / do / live", o: ["Where do you live?", "Where you do live?", "Do where you live?", "Where you live do?"], ex: "의문사 Where → do → you → live." },
            { k: "단어를 바른 순서로 놓은 문장은?", show: "can / swim / She", o: ["She can swim.", "She swim can.", "Swim she can.", "Can swim she."], ex: "can은 동사 바로 앞에 와요." },
            { k: "단어를 바른 순서로 놓은 질문은?", show: "is / What / name / your", o: ["What is your name?", "What your name is?", "Is what your name?", "What name is your?"], ex: "What is your name? 너의 이름은 무엇이니?" },
            { k: "‘우리는 공원에서 축구를 했다’를 바르게 쓴 것은?", o: ["We played soccer in the park.", "We soccer played in the park.", "We played in the park soccer.", "In the park we soccer played."], ex: "누가 → 했다 → 무엇을 → 어디서." },
            { k: "‘그는 매일 영어를 공부한다’를 바르게 쓴 것은?", o: ["He studies English every day.", "He studies every day English.", "He English studies every day.", "Every day he English studies."], ex: "누가 → 하다 → 무엇을 → 언제." },
            { k: "‘나의 언니는 키가 크다’를 바르게 쓴 것은?", o: ["My sister is tall.", "My sister tall is.", "My tall sister is.", "Sister my is tall."], ex: "My sister → is → tall." },
            { k: "‘책상 위에 고양이가 한 마리 있다’를 바르게 쓴 것은?", o: ["There is a cat on the desk.", "There is a desk on the cat.", "There a cat is on the desk.", "A cat there is on the desk."], ex: "There is + 무엇 + 어디에. a desk on the cat은 ‘고양이 위에 책상’이 돼요." },
            { k: "‘너는 어제 무엇을 했니?’를 바르게 쓴 것은?", o: ["What did you do yesterday?", "What you did do yesterday?", "Did what you do yesterday?", "What do you did yesterday?"], ex: "What → did → you → do → yesterday." },
            { k: "바르게 쓴 문장은?", o: ["My brother doesn't like carrots.", "My brother don't like carrots.", "My brother doesn't likes carrots.", "My brother not like carrots."], ex: "my brother는 doesn't, 그 뒤에는 like 그대로." },
            { k: "‘나는 내일 할머니를 방문할 것이다’를 바르게 쓴 것은?", o: ["I will visit my grandma tomorrow.", "I will my grandma visit tomorrow.", "I visit will my grandma tomorrow.", "I will visit tomorrow my grandma."], ex: "누가 → will visit → 누구를 → 언제." }
          ]
        }
      ]
    }
  ]
};
