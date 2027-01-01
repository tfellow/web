import {shuffle} from '../data.js'

export const rules={
 'arcade-rocket':'정답마다 연료 1개, 3연속부터 2개',
 'arcade-treasure':'정답마다 금화 상자, 5연속부터 금화 2배',
 'arcade-tower':'함께 탑을 쌓아요! 3연속부터 블록 2개',
 'arcade-island':'맞히면 옆 칸으로! 불을 켜고 별을 모아요'
}
export const fresh=()=>({score:0,correct:0,wrong:0,streak:0,best:0,fuel:0,gold:0,blocks:0,star:0,moves:0,spark:0,pos:null,lit:{},help:null,helps:0,joined:0,hit:0,rally:null,last:null})
export function coins(draw){
 return draw<.30?10:draw<.55?20:draw<.75?30:draw<.88?50:draw<.96?100:200
}
const points={'arcade-rocket':p=>p.fuel*100,'arcade-treasure':p=>p.gold,'arcade-tower':p=>p.blocks*10,'arcade-island':p=>p.star*10}
// helped: 도움을 받고 맞혔으면 연속 기록은 그대로 두고 기본 보상만. mend: 아까 틀린 문제를 다시 맞혔으면 (반딧불 섬) 별 1개 더
export function advance(game,previous,correct,at,draw,helped=false,mend=false){
 const p={...previous,help:null}
 let reward=0
 if(!correct){p.streak=0;p.wrong++}
 else{
   p.correct++;if(!helped)p.streak++;p.best=Math.max(p.best,p.streak)
   const boost=!helped&&p.streak>=3
   if(game==='arcade-rocket'){
     reward={fuel:boost?2:1,boost}
     p.fuel+=reward.fuel;p.score=p.fuel*100
   }else if(game==='arcade-treasure'){
     const gold=coins(draw)*(!helped&&p.streak>=5?2:1)
     reward={gold,chest:gold>=200?'legend':gold>=100?'big':'small'}
     p.gold+=gold;p.score=p.gold
   }else if(game==='arcade-tower'){
     reward={blocks:boost?2:1}
     p.blocks+=reward.blocks;p.score=p.blocks*10
   }else if(game==='arcade-island'){
     p.moves=Math.min(3,(p.moves||0)+(boost?2:1));reward={moves:p.moves,mend:mend?1:0}
     if(mend){p.star++;p.score=p.star*10}
   }
 }
 return {...p,last:{correct,reward,at}}
}
// 깜짝 미션의 선물. join 참여, hit 정답, do 같이 읽기, open 정답 열기
export const gifts={
 'arcade-rocket':{join:{fuel:1},hit:{fuel:3},do:{fuel:2},open:{fuel:1}},
 'arcade-treasure':{join:{gold:10},hit:{gold:60},do:{gold:40},open:{gold:20}},
 'arcade-tower':{join:{blocks:1},hit:{blocks:3},do:{blocks:2},open:{blocks:1}},
 'arcade-island':{join:{star:1},hit:{star:2,spark:1},do:{star:1,spark:1},open:{star:1}}
}
export function award(game,previous,kind,at){
 const p={...previous},reward=gifts[game][kind]
 for(const k in reward)p[k]=(p[k]||0)+reward[k]
 if(kind==='join'||kind==='hit')p.joined=(p.joined||0)+1
 if(kind==='hit')p.hit=(p.hit||0)+1
 p.score=points[game](p)
 return {...p,last:{correct:kind!=='join',rally:true,reward,at}}
}
export function height(blocks){
 return blocks.reduce((a,b)=>a+b,0)/Math.sqrt(blocks.length||1)
}

// 오답 시점 다음 세 칸은 다른 문항으로 채운다. 한 문항뿐이면 바로 반복한다.
export function deck(ids,state={index:0,bag:[],due:[]}){
 function next(){
   const n=state.index++
   if(state.due[0]?.at<=n)return state.due.shift().id
   const free=ids.filter(id=>!state.due.some(d=>d.id===id))
   // 모두 복습 대기 중이면 임의 연습을 끼워 넣되 예약한 재출제는 유지한다.
   if(!free.length)return state.due[0].id
   let i=state.bag.findIndex(id=>free.includes(id))
   if(i<0){state.bag=shuffle(free);i=0}
   return state.bag.splice(i,1)[0]
 }
 function retry(id){
   state.bag=state.bag.filter(v=>v!==id)
   state.due.push({id,at:state.index+3})
 }
 return {next,retry,state}
}
export function timeLeft(endsAt){
 const n=Math.max(0,Math.ceil((endsAt-Date.now())/1000))
 return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
}
