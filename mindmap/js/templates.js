const groups = ['낱말·영어','읽기','글쓰기·말하기','생각 넓히기','우리 반·나']
const frames = [
 [0,'낱말 지도','Word Map','새 낱말 하나를 여러 방향에서 살펴봐요.','Meaning 뜻|Synonyms 비슷한 말|Opposites 반대말|Examples 예문|Picture 그림','🔎'],
 [0,'낱말 가족','Word Family','한 뿌리에서 나온 낱말을 모아요.','Noun 명사|Verb 동사|Adjective 형용사|Adverb 부사|My sentence'],
 [0,'주제별 어휘','Topic Vocabulary','같은 주제의 낱말을 갈래별로 찾아요.','People|Places|Things|Actions|Feelings'],
 [0,'문법 정리','Grammar Point','언제 어떻게 쓰는지 예문과 함께 정리해요.','When to use it|Form 형태|Examples|Common mistakes|Try it!'],
 [0,'짝꿍 낱말','Collocations','자주 붙어 다니는 말로 문장을 만들어요.','Verbs 동사|Adjectives 형용사|Useful phrases|My sentences'],
 [1,'이야기 지도','Story Map','이야기의 시작부터 끝까지 따라가요.','Characters|Setting 배경|Problem|Events|Solution|My Thoughts','📖'],
 [1,'인물 탐구','Character Map','주인공의 말과 행동에서 마음을 읽어요.','Looks|Words|Actions|Feelings|Changes'],
 [1,'중심 생각과 근거','Main Idea and Details','글의 핵심을 뒷받침하는 문장을 찾아요.','Main idea|Detail 1|Detail 2|Detail 3'],
 [1,'육하원칙','5W1H','여섯 가지 질문으로 사건을 정리해요.','Who?|What?|When?|Where?|Why?|How?'],
 [1,'읽기 전과 후','K-W-L','읽기 전의 궁금증을 다 읽은 뒤 확인해요.','What I know|What I want to know|What I learned'],
 [1,'원인과 결과','Cause and Effect','어떤 일이 왜 생겼고 무엇이 달라졌나요?','Cause 원인|What happened?|Effect 결과'],
 [2,'문단 짜기','Paragraph Plan','한 문단의 뼈대를 만들어요.','Topic sentence|Detail 1|Detail 2|Example|Closing sentence'],
 [2,'의견 쓰기','Opinion (O-R-E-O)','의견에 이유와 예시를 붙여 힘을 실어요.','Opinion · I think…|Reason · This is because…|Example · For example,…|Opinion · So I believe…'],
 [2,'오감으로 묘사하기','Five Senses','감각을 하나씩 깨워 장면을 그려요.','I see…|I hear…|I smell…|I taste…|I feel…'],
 [2,'나를 소개해요','Introduce Myself','친구들에게 알려 주고 싶은 나를 적어요.','My nickname|I love…|I can…|My dream|A fun fact'],
 [2,'내가 좋아하는 것','My Favorite …','좋아하게 된 이유와 특별한 기억을 담아요.','What is it?|How did I find it?|Why do I like it?|My favorite memory','💛'],
 [2,'여행 계획','Trip Plan','함께 떠날 여행을 상상해요.','Where to go|When to go|Who to go with|Things to do|Food to try|What to pack','🧳'],
 [2,'발표 준비','Speech Plan','첫인사부터 마지막 한마디까지 준비해요.','Opening question|Main point|Example|My message|Closing words'],
 [3,'생각 모으기','Brainstorm','정답 걱정 없이 떠오르는 대로 써요.','First ideas|Questions|What if…?|Wild ideas','💡'],
 [3,'장단점','Pros and Cons','좋은 점과 아쉬운 점을 살펴보고 결정해요.','Pros 좋은 점|Cons 아쉬운 점|My choice|Why?'],
 [3,'두 가지 비교','Compare Two Things','공통점과 차이점을 나눠 적어요.','Only A|Both 공통점|Only B'],
 [3,'문제 해결','Problem and Solution','우리 주변의 문제를 바꿀 방법을 찾아요.','Problem|Causes|Possible solutions|First step|Expected changes'],
 [4,'프로젝트 계획','Project Plan','역할과 일정을 정하고 함께 점검해요.','Our goal|Our roles|What we need|Steps|Dates|Final check','📌'],
 [4,'시험 공부 계획','Study Plan','오늘 실천할 작은 목표부터 세워요.','범위 · Topics|약한 부분 · What is hard?|하루 목표 · Daily goals|복습 · Review|휴식 · Breaks']
]
export const TEMPLATES = frames.map(([g,name,en,about,labels,emoji=''],i)=>({
 id:'frame'+i,group:groups[g],name,en,about,look:['paper','clean','garden','bubble','paper'][g],shape:'both',
 nodes:[{id:'root',text:i===23?name:en,emoji},...labels.split('|').map((text,j)=>({
  id:'twig'+j,parent:'root',text,pos:j+1,side:j%2?-1:1,color:[1,3,5,2,6,4][j]
 }))]
}))