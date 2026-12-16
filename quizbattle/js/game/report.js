import {mean,pct,classKey} from '../data.js'
import {correctText} from './judge.js'
export function answerLabel(q,a){
 if(a==null)return '미응답'
 return q.options?q.options[a]?.text??'–':Array.isArray(a)?a.join(' → '):String(a)
}
const avg=a=>Math.round(mean(a.filter(r=>r?.answer!=null).map(r=>r.ms)))
export function buildReport({gameId,setId,title,mode,settings,playedAt,teams,questions,players}){
 const qs=questions.map((q,i)=>{
   const answers=players.map(p=>p.perQuestion[i]||{answer:null})
   const counts=new Map(q.options?.map(o=>[o.text,0]))
   const wrong=new Map()
   answers.forEach(r=>{
     const label=answerLabel(q,r.answer)
     counts.set(label,(counts.get(label)||0)+1)
     if(r.correct===false&&r.answer!=null)wrong.set(label,(wrong.get(label)||0)+1)
   })
   return {text:q.clues?q.text+' · '+q.clues.at(-1):q.text,type:q.type,correctText:correctText(q),accuracy:q.type==='poll'?null:pct(answers.filter(r=>r.correct).length,players.length),avgMs:avg(answers),choiceCounts:Object.fromEntries(counts),wrong:[...wrong].sort((a,b)=>b[1]-a[1])[0]}
 })
 return {gameId,setId,title,mode,settings,playedAt,teams,classKeys:[...new Set(players.map(classKey))],questions:qs,avgAccuracy:Math.round(mean(qs.filter(q=>q.accuracy!=null).map(q=>q.accuracy))),
 players:players.map(p=>({...p,perQuestion:questions.map((q,i)=>({...p.perQuestion[i],label:answerLabel(q,p.perQuestion[i]?.answer)})),score:Math.round(p.score),correct:p.perQuestion.filter(r=>r?.correct).length,answered:p.perQuestion.filter(r=>r?.answer!=null).length,avgMs:avg(p.perQuestion)}))}
}
