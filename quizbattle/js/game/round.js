import {score,speed} from './scoring.js'
import {rank} from './modes/classic.js'
import {updateTeams} from './modes/team.js'
import {survival,survivors} from './modes/survival.js'
import {tug} from './modes/tug.js'
export function round(g){
 const q=g.questions[g.i]
 let rows=g.players.map(p=>{
   const a=g.answers[p.email],answer=a?.answer??null,ms=a?.elapsedMs??null
   const r=score(q,answer,ms,p.streak)
   return {...p,...r,answer,ms,speed:speed(ms,q.timeLimit),maxStreak:Math.max(p.maxStreak,r.streak)}
 })
 const isSurvival=g.mode==='survival'
 if(isSurvival)rows=survival(rows)
 for(const p of rows){
   p.score+=p.points
   p.perQuestion=[...p.perQuestion]
   p.perQuestion[g.i]={answer:p.answer,ms:p.ms,correct:p.correct,points:p.points}
 }
 const players=isSurvival?survivors(rows):rank(rows)
 let teams=rank(updateTeams(g.teams,players)),rope=g.rope,winner=null
 if(g.mode==='tug'){
   ;({rope,winner}=tug(rope,...[0,1].map(i=>players.filter(p=>p.team===i))))
   teams.sort((a,b)=>rope*(a.id-b.id)).forEach((t,i)=>t.rank=i+1)
 }
 return {players,teams,rope,winner,oldRope:g.rope}
}