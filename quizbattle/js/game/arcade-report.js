import {classKey} from '../data.js'
import {correctText} from './judge.js'
import {height} from './arcade.js'
import {lights} from './island.js'

const rank=(rows,by='score')=>rows.sort((a,b)=>b[by]-a[by]).map((p,i)=>({...p,rank:i+1}))
// map: 반딧불 섬이면 지도. 팀 점수 = 마지막에 우리 팀이 켠 칸의 수
export function standings(players,teams,map){
 const ranked=rank(players.map(p=>({...p,score:p.progress.score||0})))
 const owners=map&&teams.length?lights(players,map):null
 const towers=teams.map(t=>{
   const members=ranked.filter(p=>p.team===t.id)
   const floors=owners?owners.filter(o=>o?.team===t.id).length:height(members.map(p=>p.progress.blocks))
   return {...t,floors,score:Math.round(floors),mvp:members[0]?.nickname}
 })
 return {players:ranked,teams:rank(towers,'floors')}
}
// 답과 답 사이(시작과 끝도)에서 가장 길게 쉰 시간(초)
function longest(times,from,to){
 const t=[from,...times.sort((a,b)=>a-b),to].filter(Number.isFinite)
 return Math.round(Math.max(0,...t.slice(1).map((v,i)=>v-t[i]))/1000)
}
export function arcadeReport({gameId,setId,title,mode,settings,playedAt,startedAt,endsAt,rallyCount,players,teams,questions},log){
 const times=new Map(players.map(p=>[p.email,[]])),until=Math.min(endsAt||Date.now(),Date.now())
 const counts=new Map(questions.map(q=>[q.id,{attempts:0,hits:0}]))
 let hits=0
 for(const a of log){
   const c=counts.get(a.qid)
   c.attempts++
   times.get(a.email)?.push(a.at)
   if(a.correct){hits++;c.hits++}
 }
 return {gameId,setId,title,mode,settings,playedAt,classKeys:[...new Set(players.map(classKey))],
   avgAccuracy:100*hits/(log.length||1),teams,missions:rallyCount||0,
   players:players.map(({email,name,nickname,team,rank,progress:p})=>({
     email,name,nickname,rank,score:p.score,correct:p.correct,wrong:p.wrong,
     answered:p.correct+p.wrong,best:p.best,team:team??null,
     joined:p.joined||0,hit:p.hit||0,helps:p.helps||0,gap:longest(times.get(email),startedAt,until)
   })),
   questions:questions.map(q=>{
     const {attempts,hits}=counts.get(q.id)
     return {text:q.text,correctText:correctText(q),attempts,accuracy:100*hits/(attempts||1)}
   })
 }
}
