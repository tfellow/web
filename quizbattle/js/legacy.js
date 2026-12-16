import {times} from './data.js'
export const placeholder=v=>/^(?:-+|보기\s*[1-4])?$/.test(String(v??'').trim())
export function fromLegacy(q,id='q1'){
 const options=q.options.map((v,i)=>({text:String(v??'').trim(),correct:i===Number(q.answer)})).filter(o=>!placeholder(o.text))
 return {id,type:'quiz',text:String(q.question??'').trim(),image:null,timeLimit:times.includes(+q.timeLimit)?+q.timeLimit:20,points:+q.multiplier===2?'double':'standard',options,explanation:q.explanation||''}
}
export function validate(q){
 const errors=[]
 if(!q.text?.trim())errors.push('문제가 없어요')
 if(q.type==='hint'&&!(q.clues?.length>=3&&q.clues.length<=5&&q.clues.every(c=>c.trim())))errors.push('힌트 3~5개가 필요해요')
 if(!times.includes(+q.timeLimit))errors.push('시간을 확인하세요')
 if(['quiz','hint','truefalse','poll'].includes(q.type)){
   if(q.options.length<2||q.options.length>4||q.options.some(o=>!o.text.trim()))errors.push('보기 2~4개가 필요해요')
   if(q.type!=='poll'&&!q.options.some(o=>o.correct))errors.push('정답이 없어요')
   if(q.type==='truefalse'&&q.options.filter(o=>o.correct).length!==1)errors.push('O/X 정답 하나를 고르세요')
 }else if(q.type==='type'){if(!q.accepted.some(a=>a.trim()))errors.push('정답이 없어요')}
 else if(q.type==='puzzle'){if(q.items.length<3||q.items.length>4||q.items.some(v=>!v.trim()))errors.push('순서 항목 3~4개가 필요해요')}
 else if(q.type==='slider'){
   const {min,max,step,answer,tolerance}=q.slider
   if(![min,max,step,answer,tolerance].every(Number.isFinite)||min>=max||step<=0||answer<min||answer>max||tolerance<0||Math.abs((answer-min)/step-Math.round((answer-min)/step))>1e-7)errors.push('숫자 범위와 정답을 확인하세요')
 }else errors.push('알 수 없는 유형')
 return errors
}
