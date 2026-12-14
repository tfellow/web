import {shuffle} from '../data.js'

export const rules={
 'arcade-rocket':'정답마다 연료 1개, 3연속부터 2개',
 'arcade-treasure':'정답마다 금화 상자, 5연속부터 금화 2배',
 'arcade-tower':'함께 탑을 쌓아요! 3연속부터 블록 2개'
}
export const fresh=()=>({score:0,correct:0,wrong:0,streak:0,best:0,fuel:0,gold:0,blocks:0,last:null})
export function coins(draw){
 return draw<.30?10:draw<.55?20:draw<.75?30:draw<.88?50:draw<.96?100:200
}
export function advance(game,previous,correct,at,draw){
 const p={...previous}
 let reward=0
 if(!correct){p.streak=0;p.wrong++}
 else{
   p.correct++;p.streak++;p.best=Math.max(p.best,p.streak)
   const boost=p.streak>=3
   if(game==='arcade-rocket'){
     reward={fuel:boost?2:1,boost}
     p.fuel+=reward.fuel;p.score=p.fuel*100
   }else if(game==='arcade-treasure'){
     const gold=coins(draw)*(p.streak>=5?2:1)
     reward={gold,chest:gold>=200?'legend':gold>=100?'big':'small'}
     p.gold+=gold;p.score=p.gold
   }else if(game==='arcade-tower'){
     reward={blocks:boost?2:1}
     p.blocks+=reward.blocks;p.score=p.blocks*10
   }
 }
 return {...p,last:{correct,reward,at}}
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
