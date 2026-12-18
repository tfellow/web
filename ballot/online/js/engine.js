export class ApiError extends Error {
 constructor(code,message){super(message);this.code=code}
}
export function check(ok,message='입력한 내용을 확인해 주세요.',code='bad_input'){
 if(!ok)throw new ApiError(code,message)
}
export function roster(text){
 const rows=[], used=new Set()
 for(const line of text.trim().split(/[\n,]+/)){
  const parts=line.trim().split(/\s+/)
  for(let i=0;i<parts.length;){
   let number, match=parts[i].match(/^(\d+)[.)번:-]?(.*)$/)
   if(match){number=+match[1];parts[i]=match[2];if(!parts[i])i++}
   else {number=rows.length+1;while(used.has(number))number++}
   const name=parts[i++]
   if(!name&&!match)continue
   check(name&&!name.includes('@')&&number>0&&!used.has(number),'이름이 비었거나 번호가 겹쳐요.')
   used.add(number)
   const email=parts[i]?.includes('@')?parts[i++].toLowerCase():undefined
   rows.push({number,name,email})
  }
 }
 return rows
}
export function membersOK(rows,withEmail=true){
 check(rows.length>=3&&rows.length<=45,'명단은 3~45명으로 준비해 주세요.')
 for(const m of rows)check(typeof m.name==='string'&&m.name.trim()&&m.name.length<=24&&Number.isInteger(m.number)&&m.number>0&&(!m.email||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m.email)),withEmail?'번호와 이름, 이메일을 확인해 주세요.':'번호와 이름을 확인해 주세요.')
 for(const k of ['number','email']){
  const a=rows.map(m=>m[k]).filter(Boolean)
  check(new Set(a).size===a.length,withEmail?'번호나 이메일이 겹쳐요.':'번호가 겹쳐요.')
 }
}
export function moderate(lines){
 for(const line of lines){
  const s=line.normalize('NFKC').toLowerCase().replace(/[^\p{L}ㄱ-ㅎ]/gu,'').replaceAll('ᄉ','ㅅ').replaceAll('ᄇ','ㅂ')
  check(!/씨발|시발(?!점|역)|개새끼|ㅅㅂ|ㅂㅅ|병신|지랄|꺼져|존나|멍청|바보|뚱뚱|못생|얼굴비하|찐따|돼지같|왕따시키|쓰레기같|장애인같|다른후보.{0,6}(별로|최악|거짓|무능|나빠|싫어|뽑지마)|뽑지마|fuck/.test(s),'다시 써 볼까요?')
 }
}
export function random(max,source=()=>crypto.getRandomValues(new Uint32Array(1))[0]){
 let x
 do{x=source()}while(x>=4294967296-4294967296%max)
 return x%max
}
export function shuffle(list,source){
 const out=[...list]
 for(let i=out.length-1;i>0;i--){
  const j=random(i+1,source)
  ;[out[i],out[j]]=[out[j],out[i]]
 }
 return out
}
export const draw=list=>shuffle(list).map((c,i)=>({...c,number:i+1}))
export function lottery(ids,n,seed){
 // Deterministic Mulberry32 stream. Seed generated independently for each draw.
 let t=seed
 return shuffle(ids,()=>{
  let z=t+=0x6D2B79F5
  z=Math.imul(z^z>>>15,z|1)
  z^=z+Math.imul(z^z>>>7,z|61)
  return (z^z>>>14)>>>0
 }).slice(0,n)
}
export const choices=r=>[...(r.candidates.length===1?['yes','no']:r.candidates.map(c=>c.id)),...(r.rules.abstain?['abstain']:[])]
export function count(r,votes){
 const counts=Object.fromEntries(choices(r).map(id=>[id,0]))
 for(const v of votes){check(Object.hasOwn(counts,v));counts[v]++}
 const ids=r.candidates.map(c=>c.id).sort((a,b)=>counts[b]-counts[a])
 const result={counts,winners:[],tie:null,method:r.runoff?'runoff':r.rules.majority?'majority':'plurality'}
 if(ids.length===1){
  result.method='approval'
  if(counts.yes>votes.length/2)result.winners=ids
 }else if(r.rules.majority){
  if(counts[ids[0]]>votes.length/2)result.winners=[ids[0]]
 }else if(votes.length){
  const cutoff=counts[ids[r.winners-1]]
  const tied=ids.filter(i=>counts[i]===cutoff)
  result.winners=ids.filter(i=>counts[i]>cutoff)
  if(result.winners.length+tied.length>r.winners)result.tie=tied
  else if(cutoff)result.winners.push(...tied)
 }
 return result
}
export function runoff(r){
 const {tie,counts,winners}=r.result
 if(tie)return tie
 if(!r.rules.majority||winners.length||r.candidates.length<2)return []
 const ids=r.candidates.map(c=>c.id).sort((a,b)=>counts[b]-counts[a])
 return ids.filter(id=>counts[id]>=counts[ids[1]])
}
