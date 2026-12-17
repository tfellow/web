export function parseNames(raw){
  return raw.trim().split(/[\n,，]+/).flatMap(row=>{
    const parts=row.trim().split(/\t+/).map(s=>s.trim()).filter(Boolean)
    return parts.length===2 && /^\d+번?\.?$/.test(parts[0]) && !/^\d+$/.test(parts[1]) ?
      [parts.join(' ')] : parts
  }).map(s=>s.replace(/\s+/g,' ').normalize()).filter(Boolean)
}
export function duplicates(names){
  const seen=new Set(), dup=new Set()
  for(const name of names){
    const key=name.replace(/^\d+[.번)]?\s+/,'')
    if(seen.has(key)) dup.add(key)
    seen.add(key)
  }
  return [...dup]
}

const allowed=(a,b,avoid)=>!avoid.some(([x,y])=>x===a&&y===b||x===b&&y===a)
export function validRing(ring,ids,avoid=[]){
  return ids.length>=3 && ring.length===ids.length && new Set(ring).size===ids.length &&
    ids.every(id=>ring.includes(id)) && ring.every((id,i)=>allowed(id,ring[(i+1)%ring.length],avoid))
}
export function insertAfter(ring,id,after){
  if(!ring.includes(after)||ring.includes(id)) throw Error('끼울 위치를 확인해 주세요.')
  return ring.toSpliced(ring.indexOf(after)+1,0,id)
}
export const removeFrom=(ring,id)=>ring.filter(x=>x!==id)

export function draw(ids,avoid=[],random=Math.random){
  const n=ids.length
  if(n<3||n>60||new Set(ids).size!==n)throw Error('서로 다른 참가자 3~60명이 필요해요.')
  const links=new Map(ids.map(a=>[a,new Set(ids.filter(b=>a!==b))]))
  for(const [a,b] of avoid){links.get(a)?.delete(b);links.get(b)?.delete(a)}
  const degree=a=>links.get(a).size
  const order=ids.slice()
  for(let i=n-1;i>0;i--){
    const j=Math.floor(random()*(i+1))
    ;[order[i],order[j]]=[order[j],order[i]]
  }
  if(!avoid.length)return order
  order.sort((a,b)=>degree(a)-degree(b))
  const first=order[0]
  if(degree(first)<2)throw Error('연결할 수 있는 친구가 두 명보다 적은 사람이 있어요. 피할 짝을 줄여 주세요.')
  // A cycle cannot have more independent vertices than the remaining vertices.
  for(const a of order){
    const group=[a]
    for(const b of order)if(a!==b&&group.every(x=>!links.get(x).has(b)))group.push(b)
    if(group.length>n/2)throw Error('서로 피하는 사람이 절반을 넘어요. 피할 짝을 줄여 주세요.')
  }
  const path=[first], free=new Set(order.slice(1))
  const adjacent=(a,b)=>links.get(a).has(b)
  let budget=120000
  function visit(last){
    if(!free.size)return !!adjacent(last,first)
    if(--budget<0)throw Error('조건이 복잡해 고리를 찾지 못했어요. 다시 뽑거나 피할 짝을 줄여 주세요.')
    const choices=[]
    let canEnd=false
    for(const x of free){
      let d=0
      for(const y of links.get(x))if(free.has(y))d++
      if(d+adjacent(x,first)+adjacent(x,last)<2)return false
      if(adjacent(x,first))canEnd=true
      if(adjacent(x,last))choices.push([x,d])
    }
    if(!canEnd)return false
    for(const [x] of choices.sort((a,b)=>a[1]-b[1])){
      free.delete(x);path.push(x)
      if(visit(x))return true
      path.pop();free.add(x)
    }
    return false
  }
  if(!visit(first))throw Error('지금 조건으로 모두를 한 고리로 이을 수 없어요. 피할 짝을 줄여 주세요.')
  return path
}

export const today=()=>new Date(Date.now()+9*3600000).toISOString().slice(0,10)
export const plus=(day,n)=>new Date(Date.parse(day)+n*86400000).toISOString().slice(0,10)
export function weekdays(start,end,count=Infinity){
  const days=[]
  for(let day=start;day<=end&&days.length<count;day=plus(day,1)){
    if(![0,6].includes(new Date(day).getUTCDay()))days.push(day)
  }
  return days
}
export function schedule(start,end,mode,bank){
  const days=weekdays(start,end)
  const used=new Set()
  return days.map((day,i)=>{
    const en=mode==='only'||mode==='mix'&&i%2===1
    const choices=bank.filter(m=>!!m.en===en && !!m.finish===(i===days.length-1)&& (i!==0||m.easy))
    let pool=choices.filter(m=>!used.has(m.text))
    if(!pool.length){pool=choices;choices.forEach(m=>used.delete(m.text))}
    const pick=pool[Math.floor(Math.random()*pool.length)]
    used.add(pick.text)
    return {day,...pick}
  })
}
export function blocked(text){
  const t=text.normalize('NFKC').toLowerCase().replace(/시발점|병신년/g,'').replace(/[\s\p{P}\p{S}\u200b-\u200f]/gu,'')
  return /씨?시[1ㅣ]?발|씨발|ᄉᄇ|ㅅㅂ|ᄇᄉ|병신|ᄌᄂ|존나|새끼야|개새끼|꺼져|지랄|닥쳐|미친[놈년]|죽어|뒤져|자살해|뛰어내려|죽여|왕따|찐따|못생[긴겼겨]|돼지같|뚱뚱|외모별로|얼굴[이도]?못|존못|멍청[이해]|쓰레기같|fuck|bitch|killyourself|0(?:1[016789]|2|[3-6]\d)\d{7,8}|\d{9,}/.test(t)
    || /@[a-z0-9_.]{2,}|(?:인스타|카톡|카카오톡|틱톡|instagram|sns|아이디)\s*(?:아이디|id)?[\s:=.]*[a-z0-9_.]{3,}/i.test(text.normalize('NFKC'))
}
export const weakPin=p=>!/^\d{4}$/.test(p)||/^(\d\d)\1$/.test(p)||'0123456789012'.includes(p)||'9876543210987'.includes(p)||['1004','2580','1122','1212','2000'].includes(p)
