import {nav,main,el,box,stack,h,para,link,owl} from './ui.js?v=4'
main.classList.add('stack')
nav.append(link('입구','./'))
import {me} from './api.js?v=2'
const examples=[['Snow','Soft, white','Dancing, falling, melting','I feel so calm','Blanket'],['Winter','A quiet night','Snow falls upon my roof','I hear the stars above my bed','Sweet dreams']]
const steps=[
 ['전시회 고르기','입구에서 시 쓰기를 눌러요. 전시회 없이도 내 시집에 저장할 수 있어요.'],
 ['주인공 정하기','시의 종류를 고른 뒤 그림을 누르거나 영어로 주제를 써요.'],
 ['다섯 줄 채우기','낱말 상자에서 마음에 드는 말을 눌러요. 넷째 줄에는 내 느낌을 담아요.'],
 ['그림과 글씨 고르기','제목을 쓰고 꾸미기로 가요. 어울리게 꾸미기를 눌러 봐요. 글자색을 그림 색으로 고르면 그림과 어울리는 색과 테두리가 생겨요. 글 상자에서 글 뒤 바탕을 없음부터 진하게까지 고를 수 있어요.'],
 ['소리 내어 확인하기','읽어 듣기로 리듬을 들어요. 다 되면 꼭 전시회에 내기를 눌러요. 저장만 하면 선생님께 보이지 않아요.'],
 ['친구의 시 읽기','전시관 벽을 옆으로 밀고 액자를 눌러요. 마음에 남은 시에 도장을 찍어요.']
]
const faq=[
 ['음절 수가 다르면요?', '발음에 따라 달라져요. 낱말 옆의 +와 −로 직접 맞춰요.'],
 ['모양이 꼭 맞아야 하나요?', '다섯 줄을 모두 쓰면 모양이 조금 달라도 낼 수 있어요.'],
 ['내 시가 안 보여요.', '저장만 했다면 내 시집에서 전시회에 내기를 눌러요. 냈다면 확인 중인지 살펴봐요. 돌아온 시는 고치기를 눌러 다시 내요.'],
 ['내 캐릭터 얼굴도 나와요?', 'MY Planet에서 캐릭터를 만들면 액자 이름표의 닉네임 앞에 얼굴이 나와요. 인쇄물과 그림 저장에는 닉네임만 나와요.'],
 ['도장은 누가 보나요?', '받은 도장은 글쓴이만 볼 수 있어요. 내가 찍은 도장을 다시 누르면 거둘 수 있어요.']
]
const row=(tag,...cells)=>el('tr','',cells.map(c=>el(tag,'',c)))
main.append(h('다섯 줄 영시 쓰기'),
 el('div','split',examples.map((lines,i)=>el('section','paper sample',h(i?'음절 시':'낱말 시'),lines.map(paraLine=>para(paraLine))))),
 el('section','paper',h('두 가지 시의 모양'),el('table','forms',row('th','줄','낱말 시','음절 시'),
 ['주인공 이름 하나','형용사 두 개','-ing 동사 세 개','느낌 네 낱말','새 이름 하나'].map((v,i)=>row('td',i+1,v,[2,4,6,8,2][i]+'음절')))),
 h('학생용 · 여섯 단계'),el('div','steps',steps.map(([title,body],i)=>el('section','paper',box(owl(i),el('strong','',(i+1)+'. '+title)),para(body)))),
 el('section','paper',h('자주 묻는 질문'),faq.map(([q,a])=>el('details','',el('summary','',q),para(a)))))
me().then(u=>{
 if(u?.teacher)main.append(el('section','paper',h('선생님용'),para('선생님 화면에서 전시회를 만들고 학생 링크를 나눠 주세요. 반, 마감, 시 종류는 ⚙ 설정에서 언제든 바꿔요. 반을 골라야 미참여 학생도 확인할 수 있어요. 학생이 저장만 한 시는 쓰는 중으로 수만 보이고, 전시회에 내기를 누르면 확인하기에 나와요. 마감 뒤에는 감상만 가능해요. 숨기면 학생 화면에서 사라져요.'),para('확인하기에서 개인정보와 표현을 직접 읽어 주세요. 자동 힌트는 일부만 찾을 수 있어요. 전시하거나 이유를 적어 돌려보내요. 한마디는 글쓴이만 읽어요.'),para('전자칠판은 닉네임만 보여요. 인쇄할 때 이름 표시를 확인하고 A4 세로, 기본 배율, 머리글과 바닥글 끄기를 선택해요.')))
}).catch(()=>{})
