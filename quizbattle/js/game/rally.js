// 깜짝 미션의 규칙: 언제, 무엇을, 누구에게. 화면과 서버를 쓰지 않는 순수한 셈만 있어요.
import {shuffle} from '../data.js'
import {correctText} from './judge.js'
export const kinds={
 truth:{icon:'🙆',name:'몸으로 O X',how:'칠판의 답이 맞을까요? 몸으로 먼저, 그다음 내 화면에서 골라요.',sec:15},
 board:{icon:'👀',name:'칠판을 봐!',how:'문제는 칠판에만 있어요. 내 화면에서 답해요.',sec:20},
 recall:{icon:'🔥',name:'기억 되살리기',how:'아까 틀린 문제에 다시 도전해요. 사람마다 문제가 달라요.',sec:20},
 pick:{icon:'⚡',name:'번개 지명',how:'모두 답하면 번개가 친구를 뽑아요. 누가 뽑힐까요?',sec:20}
}
export const NOTICE=5,RESULT=6,CHOOSE=8,PERFORM=25
// 몸으로 답하는 방법: [맞으면, 틀리면]
export const poses=[
 ['자리에서 일어서요','앉아서 팔로 X'],['두 손을 번쩍 들어요','팔짱을 껴요'],
 ['머리 위로 큰 동그라미','가슴 앞에 큰 X'],['일어나서 만세!','책상에 두 손을 올려요']]
// 뽑힌 친구들이 함께 하는 지시. 뒤이어 모두 따라 읽어요.
export const orders=['정답을 크게 읽어요','정답을 로봇 목소리로 읽어요','정답을 아주 느리게 읽어요','정답을 아나운서처럼 읽어요','정답을 속삭이듯 읽어요','정답을 점점 크게 세 번 읽어요','정답을 노래하듯 읽어요']
export const levels={off:'끔',normal:'보통',often:'자주'}
// 시작하고 몇 초 뒤에 미션을 할지. 마지막 1분에는 하지 않아요. (7분이면 보통 3번)
export function plan(minutes,level,rnd=Math.random){
 if(!levels[level]||level==='off')return []
 const total=minutes*60,gap=level==='often'?75:110,out=[]
 for(let t=level==='often'?60:90;t<=total-90;t+=gap)out.push(Math.round(t+(rnd()-.5)*30))
 return out.length?out:total>=150?[Math.round(total/2-15)]:[]
}
// 네 가지를 한 번씩 섞어서. 첫 미션은 틀린 문제가 아직 적으니 '기억 되살리기'가 아니에요.
export function nextKind(g){
 if(!g.kindBag?.length){
   g.kindBag=shuffle(Object.keys(kinds))
   if(!g.rallyCount&&g.kindBag[0]==='recall')g.kindBag.push(g.kindBag.shift())
   if(g.kindBag[0]===g.lastKind)g.kindBag.push(g.kindBag.shift())
 }
 return g.lastKind=g.kindBag.shift()
}
// 가장 많이 틀린 문제. 아직 미션에 안 나온 것부터. misses: {qid:{tries,wrong}}
export function hardest(questions,misses={},used=[]){
 const rate=q=>{const m=misses[q.id];return m?.tries>=2?m.wrong/m.tries:0}
 const fresh=questions.filter(q=>!used.includes(q.id)),list=fresh.length?fresh:questions
 return shuffle(list).sort((a,b)=>rate(b)-rate(a))[0]
}
const swapped=items=>{
 const a=items.slice()
 for(let n=0;n<20;n++){
   const i=Math.floor(Math.random()*a.length),j=Math.floor(Math.random()*a.length)
   if(a[i]!==a[j]){[a[i],a[j]]=[a[j],a[i]];return a}
 }
 return null
}
// '몸으로 O X'에 쓸 답 하나. 거짓을 만들 수 없는 문제면 참으로 내요.
export function claim(q,questions,truth=Math.random()<.5){
 if(q.type==='truefalse')return {claim:'',truth:!!q.options[0].correct}
 if(truth)return {claim:correctText(q),truth}
 let wrong
 if(q.options)wrong=shuffle(q.options.filter(o=>!o.correct))[0]?.text
 else if(q.items)wrong=swapped(q.items)?.join(' → ')
 else if(q.slider){const {min,max,step,answer,tolerance=0}=q.slider;wrong=shuffle([answer+(tolerance+step)*2,answer-(tolerance+step)*2].filter(v=>v>=min&&v<=max))[0]}
 else if(q.accepted)wrong=shuffle(questions.filter(o=>o.type==='type'&&!o.accepted.some(v=>q.accepted.includes(v))))[0]?.accepted[0]
 return wrong==null||wrong===''?{claim:correctText(q),truth:true}:{claim:String(wrong),truth:false}
}
// 번개가 고를 학생: 팀이 있으면 팀마다 1명, 없으면 최대 3명. 아직 안 뽑힌 학생이 먼저예요.
export function draw(players,teams,times={}){
 const few=list=>{const m=Math.min(...list.map(p=>times[p.uid]||0));return shuffle(list.filter(p=>(times[p.uid]||0)===m))}
 if(teams.length)return teams.map(t=>players.filter(p=>p.team===t.id)).filter(l=>l.length).map(l=>few(l)[0])
 const out=[]
 for(let n=players.length<4?1:players.length<10?2:3;n>0;n--)out.push(few(players.filter(p=>!out.includes(p)))[0])
 return out
}
