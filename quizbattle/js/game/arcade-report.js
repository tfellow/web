import {classKey} from '../data.js'
import {correctText} from './judge.js'
import {height} from './arcade.js'

const rank=(rows,by='score')=>rows.sort((a,b)=>b[by]-a[by]).map((p,i)=>({...p,rank:i+1}))
export function standings(players,teams){
 const ranked=rank(players.map(p=>({...p,score:p.progress.score})))
 const towers=teams.map(t=>{
   const members=ranked.filter(p=>p.team===t.id)
   const floors=height(members.map(p=>p.progress.blocks))
   return {...t,floors,score:Math.round(floors),mvp:members[0]?.nickname}
 })
 return {players:ranked,teams:rank(towers,'floors')}
}
export function arcadeReport({gameId,setId,title,mode,settings,playedAt,players,teams,questions},log){
 const counts=new Map(questions.map(q=>[q.id,{attempts:0,hits:0}]))
 let hits=0
 for(const a of log){
   const c=counts.get(a.qid)
   c.attempts++
   if(a.correct){hits++;c.hits++}
 }
 return {gameId,setId,title,mode,settings,playedAt,classKeys:[...new Set(players.map(classKey))],
   avgAccuracy:100*hits/(log.length||1),teams,
   players:players.map(({email,name,nickname,team,rank,progress:p})=>({
     email,name,nickname,rank,score:p.score,correct:p.correct,wrong:p.wrong,
     answered:p.correct+p.wrong,best:p.best,team:team??null
   })),
   questions:questions.map(q=>{
     const {attempts,hits}=counts.get(q.id)
     return {text:q.text,correctText:correctText(q),attempts,accuracy:100*hits/(attempts||1)}
   })
 }
}
