import {mean} from '../../data.js'
export const strength=members=>mean(members.map(p=>p.correct?p.speed:0))
export function tug(prev,left,right){
 const rope=Math.max(-100,Math.min(100,prev+50*(strength(right)-strength(left))))
 return {rope,winner:Math.abs(rope)>=100?Number(rope>0):null}
}
