import {judge} from './judge.js'
import {seen,worth} from './hint.js'
export const bonus=n=>n>=5?500:Math.max(0,(n-1)*100)
export const speed=(ms,sec)=>1-.5*Math.min(1,Math.max(0,ms/(1000*sec)))
export function score(q,answer,ms,streak=0){
 const correct=judge(q,answer)
 if(correct===null)return {correct,points:0,streak}
 streak=correct?streak+1:0
 const exact=q.type==='slider'&&Math.abs(answer-q.slider.answer)<1e-9
 const base=q.clues?worth(q,seen(q,ms)):Math.round(1000*speed(ms,q.timeLimit))
 const points=!correct||q.points==='none'?0:Math.round(base*(q.points==='double'?2:1)*(exact?1.1:1))+bonus(streak)
 return {points,correct,streak}
}
