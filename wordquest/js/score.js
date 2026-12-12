import {games,check} from './questions.js'
export const today=(ms=Date.now())=>new Date(ms+9*3600000).toISOString().slice(0,10)
export const day=86400000
export const level=xp=>1+Math.floor(xp/1000)
export function score(g,correct,hints,seconds,combo){
  if(!correct)return 0
  const bonus=combo>=10?.30:combo>=5?.20:combo>=3?.10:0
  const speed=Math.max(0,20-Math.floor(seconds))
  return Math.round((100*games[g][2]*[1,.7,.45,.25][hints]+speed)*(1+bonus))
}
export const stars=(n,h)=>n>=9&&h<=2?3:n>=8&&h<=5?2:n>=6?1:0
export const perfect=(total,n,h)=>total===10&&n===10&&!h?200:0
export function hint(q,n){
  const a=q.options?q.w.word:q.answer
  if(q.options){
    if(n===1)return (q.w.pos||'표현')+' · '+a[0].toUpperCase()+'로 시작해요'
    if(n===2)return '오답 두 개를 지웠어요'
    return q.w.exKo||'발음을 들어 보세요'
  }
  const letters=[...a].filter(c=>/[a-z]/i.test(c)).length
  let i=0
  return [...a].map(c=>!/[a-z]/i.test(c)?c:++i===1||n>=2&&/[aeiou]/i.test(c)||n>=3&&i<=Math.ceil(letters/2)?c:'_').join(' ')
}
export function removeTwo(q){
  return q.options.filter(o=>!check(q,o)).slice(-2)
}
export function due(p,words){
  return words.filter(w=>{
    const x=p[w.id]
    return x&&today(x.lastAt+day*[1,2,4,7,14,30][x.box])<=today()
  }).sort((a,b)=>p[a.id].box-p[b.id].box)
}
export const starTotal=(p,w)=>Array.from({length:6},(_,i)=>p.stars[w+'-'+(i+1)]||0).reduce((a,b)=>a+b,0)
export const openWorld=(p,w)=>w===1||!!p.stars[(w-1)+'-boss']
export const openStage=(p,w,t)=>openWorld(p,w)&&(t===1||!!p.stars[w+'-'+(t-1)]&&starTotal(p,w)>=t-1)
export const badges=p=>[
 ['첫 발걸음',p.xp>0],['꾸준한 탐험가',p.streak>=3],['별 수집가',Object.values(p.stars).includes(3)],
 ['우주 여행자',level(p.xp)>=5],['보스 헌터',openWorld(p,2)],['단어 마스터',openWorld(p,7)]
]
