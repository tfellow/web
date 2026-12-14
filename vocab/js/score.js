import {probability,guessing,estimate,rapid} from './engine.js'
const range=Array.from({length:10},(_,i)=>i+1)
const rate=(theta,band)=>(probability(theta,band,'m')+probability(theta,band,'c'))/2
const mastery=(theta,band)=>(rate(theta,band)-guessing)/(1-guessing)
export const sizeAt=theta=>50*Math.round(20*range.reduce((s,k)=>s+mastery(theta,k),0))
// A perfect run provides a lower bound on skill. Retain the IRT estimate
// separately from the indication that this bank may have reached its ceiling.
export const atCeiling=r=>r.size===10000||(!r.rapid&&r.answers.every(a=>a.ok)&&
  r.answers.filter(a=>a.id.startsWith('b10-')).length>=8)
export const levels=['A1','A2','B1','B2','C1','C2']
export function level(size){
  const cuts=[0,1500,2500,3250,3750,4500,10000]
  const i=levels.findLastIndex((_,i)=>size>=cuts[i])
  const sub=Math.min(2,Math.floor(3*(size-cuts[i])/(cuts[i+1]-cuts[i])))
  return {cefr:levels[i],cefrSub:['하','중','상'][sub]}
}
export const stages={elem:'초등 권장 800',mid:'중·고 공통',adv:'고등 선택'}
export function advice({elem,mid,adv}){
  if(elem<.5)return '일상에서 자주 만나는 초등 기본 단어부터 익혀 보세요.'
  if(elem<.8)return '자주 쓰는 기본 단어를 짧은 문장과 함께 복습해 보세요.'
  if(mid<.65)return '초등 어휘의 기초를 쌓았어요. 중·고 공통 어휘로 넓혀 보세요.'
  if(adv<.7)return '공통 어휘에 익숙해졌어요. 고등 선택 어휘에 도전해 보세요.'
  return '폭넓은 어휘를 알고 있어요. 다양한 주제의 원서에서 쓰임을 살펴보세요.'
}
export function score({id,startedAt,answers,grade,finishedAt=new Date().toISOString()},bank){
  const {theta,se}=estimate(answers,grade),size=sizeAt(theta),cur={}
  for(const tag of Object.keys(stages)){
    const group=bank.words.filter(x=>x.cur===tag)
    cur[tag]=group.reduce((s,x)=>s+mastery(theta,x.band),0)/Math.max(1,group.length)
  }
  return {id,startedAt,finishedAt,secs:Math.round(answers.reduce((s,a)=>s+a.ms,0)/1000),
    nItems:answers.length,theta,se,size,sizeLo:sizeAt(theta-se),sizeHi:sizeAt(theta+se),
    ...level(size),cur,bands:range.map(k=>rate(theta,k)),rapid:answers.filter(rapid).length,
    idk:answers.filter(a=>a.idk).length,answers}
}
