// Logistic IRT on a normal ability scale. The scale factor is shared by
// estimation, Fisher information, simulation and the reporting curves.
export const D = 1.35, guessing = .15
const grid = Array.from({length:161},(_,i)=>(i-80)/10)
export const prior = grade => [-1.2,-.8,-.4,0][grade-1] ?? 0
export const difficulty = (band,type) => -2.5+(band-1)*5/9+(type==='c'?.3:0)
const slope = type => D*(type==='c'?1.2:1)
export function probability(theta,band,type){
  return guessing+(1-guessing)/(1+Math.exp(slope(type)*(difficulty(band,type)-theta)))
}
function info(theta,band,type){
  const p=probability(theta,band,type)
  return (slope(type)*(p-guessing)/(1-guessing))**2*(1-p)/p
}
export function pool(bank){
  return bank.words.flatMap(word=>['m','c'].filter(t=>word[t]).map(type=>({
    id:word.id+'-'+type,word,type,band:word.band,pos:word.pos
  })))
}
export function params(id){
  return {band:Number(id.slice(1,3)),type:id.slice(-1)}
}
export function rapid(answer){return answer.ms<1200}
const likelihood=new Map()
export function estimate(answers,grade){
  const weights=grid.map(t=>Math.exp(-.5*((t-prior(grade))/1.2)**2))
  for(const a of answers){
    if(rapid(a)) continue
    const {band,type}=params(a.id), key=band+type
    if(!likelihood.has(key)) likelihood.set(key,grid.map(t=>probability(t,band,type)))
    const ps=likelihood.get(key)
    for(let i=0;i<grid.length;i++) weights[i]*=a.ok?ps[i]:1-ps[i]
  }
  const sum=weights.reduce((s,w)=>s+w,0)
  const theta=weights.reduce((s,w,i)=>s+w*grid[i],0)/sum
  const se=Math.sqrt(weights.reduce((s,w,i)=>s+w*(grid[i]-theta)**2,0)/sum)
  return {theta,se}
}
export const finished=(n,se)=>n>=40 || n>=25 && se<=.30
export function choose(items,answers,theta,rng=Math.random){
  const seen=new Set(answers.map(a=>a.id.slice(0,-2)))
  const used=new Set(answers.map(a=>a.id))
  const counts={},byType={m:0,c:0},bands=Array(11).fill(0)
  for(const x of items){
    if(!used.has(x.id)) continue
    counts[x.pos]=(counts[x.pos]||0)+1
    byType[x.type]++
    bands[x.band]++
  }
  const n=answers.length, proportions={n:.43,v:.30,adj:.20,adv:.07}
  const ranked=[], cache={}
  for(const x of items){
    if(seen.has(x.word.id))continue
    const {pos,band,type}=x,key=band+type
    // Begin below the grade prior. Prefer information near the current
    // estimate, with penalties for repeated types and overused bands.
    // Log information keeps balancing penalties proportional, even near
    // either edge of the bank where absolute information tends to zero.
    const base=cache[key]??=n<3
      ? -Math.abs(band-1-Math.floor(n/2))-(type==='c'&&n<2?1:0)
      : Math.log(info(theta,band,type))-.21*Math.max(0,byType[type]-n/2)-.025*bands[band]
    const score=base+.10*Math.min(2,(n+1)*proportions[pos]-(counts[pos]||0))
    ranked.push({x,score,tie:rng()})
  }
  ranked.sort((a,b)=>b.score-a.score||b.tie-a.tie)
  return ranked[Math.floor(rng()*Math.min(5,ranked.length))]?.x
}
export function shuffled(rng=Math.random){
  const order=[0,1,2,3]
  for(let i=3;i>0;i--){
    const j=Math.floor(rng()*(i+1))
    ;[order[j],order[i]]=[order[i],order[j]]
  }
  return order
}
