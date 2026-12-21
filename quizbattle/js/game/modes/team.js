import {mean} from '../../data.js'
export const teamPoints=members=>mean(members.map(p=>p.points||0))
export function updateTeams(teams,players){
 return teams.map(t=>{
   const members=players.filter(p=>p.team===t.id).sort((a,b)=>b.score-a.score)
   const points=teamPoints(members)
   return {...t,points,score:t.score+points,mvp:members[0]?.nickname,size:members.length}
 })
}
