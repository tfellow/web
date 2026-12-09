(function () {
"use strict";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const MORSE = [".-", "-...", "-.-.", "-..", ".", "..-.", "--.", "....", "..", ".---", "-.-", ".-..", "--",
  "-.", "---", ".--.", "--.-", ".-.", "...", "-", "..-", "...-", ".--", "-..-", "-.--", "--.."]
  .map(code => code.replace(/\./g, "·").replace(/-/g, "−"));
const KEYWORDS = ["LIBRARY", "JUNGLE", "PUZZLE", "WINDOW", "SUNLIGHT", "CAMPFIRE", "NOTEBOOK", "BACKPACK", "SNOWFLAKE", "COMPASS", "ORCHARD", "RAINBOW"];
const FALLBACK = `
apple=사과|banana=바나나|orange=오렌지|lemon=레몬|grape=포도|peach=복숭아|pear=배|melon=멜론|berry=작은 열매|cherry=체리
bread=빵|rice=쌀|milk=우유|water=물|juice=주스|soup=수프|salad=샐러드|cheese=치즈|butter=버터|sugar=설탕
carrot=당근|potato=감자|tomato=토마토|onion=양파|corn=옥수수|bean=콩|cookie=쿠키|cake=케이크|honey=꿀|pizza=피자
cat=고양이|dog=개|rabbit=토끼|mouse=생쥐|horse=말|sheep=양|goat=염소|pig=돼지|duck=오리|hen=암탉
bird=새|fish=물고기|frog=개구리|turtle=거북|snake=뱀|tiger=호랑이|lion=사자|bear=곰|panda=판다|zebra=얼룩말
school=학교|class=수업|pencil=연필|eraser=지우개|ruler=자|paper=종이|book=책|desk=책상|chair=의자|board=칠판
room=방|house=집|door=문|window=창문|table=탁자|bed=침대|lamp=등|clock=시계|mirror=거울|garden=정원
shirt=셔츠|coat=외투|dress=원피스|skirt=치마|socks=양말|shoes=신발|hat=모자|scarf=목도리|glove=장갑|belt=벨트
family=가족|mother=어머니|father=아버지|sister=자매|brother=형제|friend=친구|child=아이|baby=아기|uncle=삼촌|aunt=이모
city=도시|town=마을|park=공원|road=길|bridge=다리|station=역|market=시장|shop=가게|farm=농장|beach=해변
river=강|lake=호수|sea=바다|forest=숲|hill=언덕|field=들판|flower=꽃|tree=나무|leaf=잎|grass=풀
sun=태양|moon=달|star=별|cloud=구름|rain=비|snow=눈|wind=바람|storm=폭풍|sky=하늘|stone=돌
red=빨간색|blue=파란색|green=초록색|yellow=노란색|pink=분홍색|purple=보라색|white=흰색|black=검은색|brown=갈색|gray=회색
read=읽다|write=쓰다|draw=그리다|paint=색칠하다|sing=노래하다|dance=춤추다|swim=수영하다|jump=뛰어오르다|run=달리다|walk=걷다
look=보다|listen=듣다|speak=말하다|open=열다|close=닫다|wash=씻다|cook=요리하다|play=놀다|learn=배우다|think=생각하다`
  .trim().split(/[|\n]/).map(entry => {
    const [w, ko] = entry.split("=");
    return { w, ko };
  });

function makeKey(rng, level, word) {
  if (level === 1) {
    const padded = rng.chance(0.5);
    return { codes: Array.from(ALPHABET, (_, i) => String(i + 1).padStart(padded ? 2 : 1, "0")) };
  }
  if (level === 3) return { codes: MORSE };
  if (level === 5) {
    const keyword = rng.pick(KEYWORDS);
    return { codes: PZ.uniq([...(keyword + ALPHABET)]) };
  }
  const shift = level === 2 ? rng.int(1, 9) : rng.int(2, 25);
  const codes = Array.from(ALPHABET, (_, i) => ALPHABET[(i + shift) % ALPHABET.length]);
  const pair = level === 4 ? rng.pick([...ALPHABET].filter(c => !word.includes(c))) : null;
  return { codes, shift, pair };
}

PZ.register({
  id: "cipher_code", zone: "logic", en: "Cipher Code", ko: "암호 해독", icon: "🔐",
  desc: "암호표를 보고 영어 낱말을 찾아요", levels: 5,
  generate(rng, level, ctx = {}) {
    const levels = level <= 3 ? ["A1", "A2"] : ["A2", "B1"];
    const words = (ctx.words || []).filter(entry => levels.includes(entry.lv) && /^[a-z]{3,8}$/.test(entry.w) && typeof entry.ko === "string" && entry.ko.trim());
    const { w, ko } = rng.pick(words.length ? words : FALLBACK);
    const word = w.toUpperCase();
    const { codes, shift, pair } = makeKey(rng, level, word);
    const encoded = Array.from(word, letter => codes[ALPHABET.indexOf(letter)]);
    const answer = encoded.map(code => ALPHABET[codes.indexOf(code)]).join("").toLowerCase();
    const decoding = encoded.map((code, i) => `${code} → ${word[i]}`).join(", ");
    const key = pair ? [[pair, codes[ALPHABET.indexOf(pair)]]] : Array.from(ALPHABET, (letter, i) => [letter, codes[i]]);
    const directions = ["", "암호표에서 숫자에 맞는 글자를 찾아 영어 낱말을 쓰세요.",
      `알파벳을 오른쪽으로 ${shift}칸 밀어서 만든 암호예요. 원래 영어 낱말을 쓰세요.`,
      "점과 선의 묶음을 한 글자씩 읽어서 영어 낱말을 쓰세요.",
      "모든 글자를 알파벳에서 같은 칸 수만큼 오른쪽으로 밀었어요. 암호표의 한 쌍으로 이동 칸 수를 알아내 영어 낱말을 쓰세요. Z 다음은 A예요.",
      "암호표에서 암호 글자를 찾아 원래 글자로 바꿔요. 해독한 영어 낱말을 쓰세요."];
    const firstHints = ["", "암호 숫자를 표의 아랫줄에서 찾아 바로 위 글자를 읽어 봐요.",
      "암호를 만들 때와 반대 방향으로 알파벳을 움직여 봐요.",
      "점과 선의 순서까지 아랫줄과 같은 묶음을 찾아봐요.",
      "표에 있는 두 글자 사이에 알파벳을 몇 칸 옮겼는지 세어 봐요.",
      "아랫줄에서 암호 글자를 찾고 같은 칸의 윗줄을 봐요."];
    return {
      encoded, key, answer, columns: pair ? 1 : rng.int(4, 8), shift: level === 2 ? shift : null,
      prompt: directions[level],
      explain: `${level === 4 ? `암호 글자를 각각 왼쪽으로 ${shift}칸 옮겨요. ` : ""}${decoding} 순서로 바꾸면 정답은 ${word} (뜻: ${ko}).`,
      hints: [firstHints[level], `첫 글자: ${word[0]}`, `낱말의 뜻은 ${PZ.josa(`‘${ko}’`, "이에요/예요")}.`]
    };
  },
  render(el, p, ui) {
    const encoded = PZ.h("ol", { class: "pz-cipher_code-message", "aria-label": "해독할 암호" }, p.encoded.map(code => PZ.h("li", { text: code })));
    const caption = PZ.h("figcaption", { class: "pz-cipher_code-caption", text: `윗줄은 원래 글자, 아랫줄은 암호예요.${p.shift ? ` (+${p.shift})` : ""}` });
    const table = PZ.h("dl", {
      class: "pz-cipher_code-key", style: `--pz-cipher_code-columns: ${p.columns}`
    }, p.key.map(([letter, code]) => PZ.h("div", {}, [PZ.h("dt", { text: letter }), PZ.h("dd", { text: code })])));
    el.append(encoded, PZ.h("figure", { class: "pz-cipher_code-figure" }, [caption, table]));
    ui.input({ type: "text", placeholder: "영어 낱말", maxlength: 8 });
  },
  check(p, response) { return PZ.norm(response) === p.answer; },
  wrong(p) { return p.answer + "z"; }
});
})();
