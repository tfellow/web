// 반딧불 섬의 규칙. 서버(supabase_qb_rally.sql)와 똑같아야 해요. 바꾸면 두 곳을 함께 바꿔요.
// map = {cols, rows, seed, round, plus}   cell = 왼쪽 위부터 0, 1, 2 …
export const size=n=>n<=12?{cols:10,rows:6}:n<=24?{cols:12,rows:7}:{cols:14,rows:8}
export const spawn=(uid,map)=>(parseInt(String(uid).replace(/[^0-9a-f]/gi,'').slice(0,6)||'0',16)||0)%(map.cols*map.rows)
export function star(cell,map){
 const r=(cell*cell*31+cell*7919+map.round*map.round*977+map.round*cell*104729+map.seed)%100003%100
 return (r<55?1:r<82?2:r<96?3:5)+(map.plus||0)
}
export function near(a,b,map){
 if(!Number.isInteger(b)||b<0||b>=map.cols*map.rows||a===b)return false
 return Math.abs(a%map.cols-b%map.cols)<=1&&Math.abs(Math.floor(a/map.cols)-Math.floor(b/map.cols))<=1
}
export const around=(cell,map)=>Array.from({length:map.cols*map.rows},(_,i)=>i).filter(i=>near(cell,i,map))
// 불꽃이 있으면 위·아래·왼쪽·오른쪽 칸까지 함께 켜져요
export const cross=(cell,map)=>around(cell,map).filter(i=>i%map.cols===cell%map.cols||Math.floor(i/map.cols)===Math.floor(cell/map.cols))
// 켠 때를 한 숫자로: 별 자리 번호 × 100000 + 시작하고 지난 시간(0.1초). 큰 쪽이 나중에 켠 거예요.
export const stamp=(map,tenths)=>map.round*100000+Math.min(99999,Math.max(0,Math.floor(tenths)))
const fresh=(lit,cell,map)=>lit[cell]==null||Math.floor(lit[cell]/100000)<map.round
// 이 칸으로 가면 얻을 별: 이번 별 자리에서 내가 이미 켠 칸은 1개
export const worth=(progress,cell,map)=>fresh(progress.lit||{},cell,map)?star(cell,map):1
export function walk(previous,path,map,tenths,at){
 if(!path.length||path.length>(previous.moves||0))return null
 const p={...previous,lit:{...previous.lit}},t=stamp(map,tenths),cells=[]
 let gain=0
 for(const to of path){
   if(!near(p.pos,to,map))return null
   gain+=worth(p,to,map);p.pos=to;p.lit[to]=t;cells.push(to)
   if(p.spark>0){
     p.spark--
     for(const c of cross(to,map)){gain++;p.lit[c]=t;cells.push(c)}
   }
 }
 p.moves=0;p.star+=gain;p.score=p.star*10
 return {...p,last:{correct:true,walk:true,reward:{star:gain,cells},at}}
}
// 고르지 않았을 때 대신 갈 곳: 별이 가장 많은 칸, 같으면 우리 팀 칸이 아닌 곳
export function best(progress,map,pos=progress.pos,owners,team){
 const value=c=>worth(progress,c,map)*2+(owners&&owners[c]!==team?1:0)
 return around(pos,map).map(c=>[value(c)+Math.random()*.9,c]).sort((a,b)=>b[0]-a[0])[0][1]
}
// 칸마다 마지막에 불을 켠 사람과 팀. players: [{uid,team,progress}]
export function lights(players,map){
 const out=Array(map.cols*map.rows).fill(null)
 for(const p of players)for(const [c,t] of Object.entries(p.progress.lit||{}))if(!out[c]||out[c].t<t)out[c]={t,uid:p.uid,team:p.team??null}
 return out
}
