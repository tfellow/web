import {rank} from './classic.js'
export function survival(rows){
 const rescued=rows.every(p=>!p.hearts||(p.hearts===1&&p.correct===false))
 return rows.map(p=>({...p,hearts:Math.max(0,p.hearts-Number(!rescued&&p.correct===false)),points:p.hearts?p.points:0,rescued}))
}
export function survivors(rows){
 const alive=rank(rows.filter(p=>p.hearts))
 return alive.concat(rank(rows.filter(p=>!p.hearts)).map(p=>({...p,rank:alive.length+p.rank})))
}
