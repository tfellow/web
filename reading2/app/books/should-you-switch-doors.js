// Should You Switch Doors? 본문. 목록 정보는 ../books.js 에 있어요.
window.BOOK_CONTENT = window.BOOK_CONTENT || {};
window.BOOK_CONTENT["should-you-switch-doors"] = {
 "story": [
  {
   "en": "You’re on a game show, facing three closed doors. Behind one is a car, and behind each of the others is a goat. You choose Door 1. The host opens Door 3, and a goat looks out. “Would you like to switch to Door 2?” the host asks.",
   "ko": "여러분은 게임 쇼에 출연해 닫힌 문 세 개를 마주 보고 있어요. 한 문 뒤에는 자동차가 있고 나머지 두 문 뒤에는 염소가 한 마리씩 있어요. 여러분은 1번 문을 골라요. 진행자가 3번 문을 열자 염소 한 마리가 밖을 내다봐요. 진행자가 “2번 문으로 바꾸시겠어요?” 하고 물어요."
  },
  {
   "en": "Before you decide, consider the rules. The host knows where the car is, always opens a door you didn’t choose to reveal a goat, and always offers you the chance to switch. With two doors left, most people think the odds are now fifty-fifty. That’s a common misconception.",
   "ko": "결정하기 전에 규칙을 생각해 봐요. 진행자는 자동차가 어디 있는지 알고, 항상 여러분이 고르지 않은 문 중에서 염소가 있는 문을 열어 보여 줘요. 또 언제나 선택을 바꿀 기회를 줘요. 문이 두 개 남으면 대부분 이제 당첨 확률이 반반이라고 생각해요. 많은 사람이 이렇게 잘못 생각해요."
  },
  {
   "en": "Your first choice is right only one time in three. In that case, switching costs you the car. Two times in three, though, you’ve picked a goat. Since the host has to show you the other goat, the remaining door must hide the car. So switching wins whenever your first guess is wrong. That gives you twice the chance of winning, two in three instead of one in three.",
   "ko": "처음 고른 문 뒤에 자동차가 있을 확률은 3분의 1이에요. 이때 문을 바꾸면 자동차를 놓쳐요. 반면에 처음부터 염소를 고를 확률은 3분의 2예요. 이때 진행자는 다른 염소를 보여 줘야 하니까, 여러분이 고르지 않은 문 중 아직 닫혀 있는 문 뒤에는 반드시 자동차가 있어요. 그러니 처음에 틀렸을 때는 문을 바꾸면 언제나 이겨요. 이렇게 하면 당첨 확률이 3분의 1에서 3분의 2로 두 배가 돼요."
  },
  {
   "en": "If that result seems counterintuitive, imagine a hundred doors. You pick one, and the host opens 98 others, all hiding goats. How confident are you now that you picked the car on your first try?",
   "ko": "결과가 직감과 다르다면 문이 100개라고 상상해 봐요. 여러분이 하나를 고르면 진행자는 다른 문 98개를 열어 염소만 보여 줘요. 이제 처음부터 자동차가 있는 문을 골랐다고 얼마나 자신할 수 있나요?"
  },
  {
   "en": "This puzzle is called the Monty Hall problem, after the host of the American TV show “Let’s Make a Deal.” In 1990, Marilyn vos Savant explained the solution in her magazine column. Many readers disagreed. School classes tested her answer by playing many rounds with cards or cups. Their results supported her conclusion.",
   "ko": "이 퍼즐은 미국 TV 프로그램 ‘렛츠 메이크 어 딜’의 진행자 이름을 따서 ‘몬티 홀 문제’라고 불러요. 1990년에 메릴린 보스 사반트는 잡지에 연재하던 칼럼에서 풀이를 설명했어요. 많은 독자가 그 답에 동의하지 않았어요. 학생들은 수업 시간에 카드나 컵으로 게임을 여러 번 해 보며 그 답이 맞는지 확인했어요. 실험 결과는 보스 사반트의 결론을 뒷받침했어요."
  }
 ],
 "analysis": [
  {
   "label": "Topic (글감)",
   "en": "The choice between staying and switching in the Monty Hall problem.",
   "ko": "몬티 홀 문제에서 처음 선택을 유지할지 바꿀지의 문제."
  },
  {
   "label": "Main Idea (요지)",
   "en": "Switching doubles your chance of winning because it wins whenever your first choice was wrong.",
   "ko": "처음 선택이 틀린 경우에는 바꾸면 항상 이기므로 선택을 바꾸면 당첨 확률이 두 배가 된다."
  },
  {
   "label": "Purpose (글의 목적)",
   "en": "To explain why the host’s rules give players who switch an advantage.",
   "ko": "진행자가 따르는 규칙 때문에 선택을 바꾸는 참가자가 왜 유리한지 설명한다."
  }
 ],
 "facts": [
  {
   "name": "Host’s Rules (진행자의 규칙)",
   "en": "The host knows where the car is, always reveals a goat behind an unchosen door and always offers a switch.",
   "ko": "진행자는 자동차의 위치를 알고, 항상 참가자가 고르지 않은 문을 열어 염소를 보여 준 뒤 선택을 바꿀 기회를 준다."
  },
  {
   "name": "First Pick (첫 선택)",
   "en": "The first pick has a one-in-three chance of winning.",
   "ko": "처음 선택한 문 뒤에 자동차가 있을 확률은 3분의 1이다."
  },
  {
   "name": "Switching (선택 바꾸기)",
   "en": "Switching gives the player a two-in-three chance of winning.",
   "ko": "선택을 바꾸면 당첨 확률은 3분의 2다."
  },
  {
   "name": "Classroom Tests (교실 실험)",
   "en": "Students used cards or cups to test the solution and got results that supported it.",
   "ko": "학생들은 카드나 컵으로 풀이를 검증했고 그 풀이를 뒷받침하는 결과를 얻었다."
  }
 ],
 "vocab": [
  {
   "level": "C1 - Advanced",
   "items": [
    [
     "odds",
     "n.",
     "확률",
     "The chances that something will happen."
    ],
    [
     "misconception",
     "n.",
     "잘못된 생각",
     "A belief that seems true but is wrong."
    ],
    [
     "counterintuitive",
     "adj.",
     "직관에 어긋나는",
     "Different from what you would naturally expect."
    ]
   ]
  },
  {
   "level": "B2 - Upper Intermediate",
   "items": [
    [
     "reveal",
     "v.",
     "드러내다",
     "To let someone see something that was hidden."
    ],
    [
     "remaining",
     "adj.",
     "남아 있는",
     "Still left after others have been removed or considered."
    ],
    [
     "column",
     "n.",
     "고정 칼럼",
     "An article that appears regularly in a newspaper or magazine."
    ],
    [
     "conclusion",
     "n.",
     "결론",
     "An idea you reach after thinking about the facts."
    ]
   ]
  },
  {
   "level": "B1 - Intermediate",
   "items": [
    [
     "host",
     "n.",
     "진행자",
     "The person who leads a TV show."
    ],
    [
     "switch",
     "v.",
     "바꾸다",
     "To change from one choice to another."
    ],
    [
     "confident",
     "adj.",
     "확신하는",
     "Feeling sure that you are right."
    ],
    [
     "solution",
     "n.",
     "풀이",
     "An answer to a problem."
    ]
   ]
  }
 ],
 "didYouKnow": {
  "en": "Marilyn vos Savant received about 10,000 letters about the puzzle, and even some readers with PhDs in mathematics told her she was wrong.",
  "ko": "메릴린 보스 사반트는 이 퍼즐에 관한 편지를 약 1만 통이나 받았어요. 수학 박사 학위를 가진 독자 중에도 보스 사반트의 답이 틀렸다고 한 사람들이 있었어요."
 }
};
