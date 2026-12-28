export const abc='abcdefghijklmnopqrstuvwxyz'
export const day=(now=Date.now())=>new Date(now+32400000).toISOString().slice(0,10)
export function shuffle(list,seed){
 let n=2166136261
 for(const c of String(seed)) n=Math.imul(n^c.charCodeAt(0),16777619)
 const a=[...list]
 for(let i=a.length-1;i>0;i--){
  n=(Math.imul(n,1664525)+1013904223)>>>0
  const j=Math.floor(n/4294967296*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
const irregular=Object.fromEntries(('am is are was were been being|be am is are was were been being|become became|begin began begun|bend bent|bet bet|bite bit bitten|bleed bled|blow blew blown|break broke broken|bring brought|build built|buy bought|catch caught|choose chose chosen|come came|cost cost|cut cut|deal dealt|dig dug|do did done does|draw drew drawn|drink drank drunk|drive drove driven|eat ate eaten|fall fell fallen|feed fed|feel felt|fight fought|find found|fly flew flown|forget forgot forgotten|forgive forgave forgiven|freeze froze frozen|get got gotten|give gave given|go went gone goes|grow grew grown|hang hung|have had has|hear heard|hide hid hidden|hit hit|hold held|hurt hurt|keep kept|know knew known|lay laid|lead led|leave left|lend lent|let let|lie lay lain lying|lose lost|make made|mean meant|meet met|pay paid|put put|ride rode ridden|ring rang rung|rise rose risen|run ran|say said says|see saw seen|sell sold|send sent|set set|shake shook shaken|shine shone|shoot shot|show shown|sing sang sung|sink sank sunk|sit sat|sleep slept|speak spoke spoken|spend spent|stand stood|steal stole stolen|swim swam swum|take took taken|teach taught|tear tore torn|tell told|think thought|throw threw thrown|understand understood|wake woke woken|wear wore worn|win won|write wrote written|child children|person people|man men|woman women|mouse mice|foot feet|tooth teeth|goose geese|good better best|bad worse worst|many more most|much more most|little less least|far farther further farthest furthest|bear bore born borne|overcome overcame|seek sought|stick stuck|sweep swept|spread spread|smell smelt|quit quit|spell spelt|burn burnt|dream dreamt|learn learnt|bind bound|beat beaten|swing swung|strike struck|slide slid|wind wound|forbid forbade forbidden|prove proven|arise arose arisen|hurt hurt|dig dug|light lit|lead led|lend lent|hold held|grow grew grown|draw drew drawn').split('|').map(s=>{const [k,...v]=s.split(' ');return [k,v]}))
export function forms(w){
 const root=w.replace(/e$/,''),y=w.replace(/y$/,'i')
 return new Set([w,...(Object.hasOwn(irregular,w)?irregular[w]:[]),w+'s',w+'es',w+'ing',w.replace(/ie$/,'y')+'ing',w.replace(/fe?$/,'ves'),
 ...[root,w+w.at(-1),y,w,w+'k'].flatMap(b=>['ed','ing','er','est','es','ly'].map(t=>b+t))])
}
export function mask(x,field){
 const set=forms(x.w)
 let found=false
 const s=(x[field]||'').replace(/~+|[a-z]+/gi,t=>{
  const a=t.toLowerCase()
  if(t.startsWith('~')||set.has(a)){found=true;return '____'}
  return a.includes(x.w)?'____':t
 })
 return field==='ex'&&!found?'':s
}
export function deck(pool,seed,limit=8){
 const out=[], seen=new Set()
 for(const x of shuffle(pool,seed)){
  const keys=['en','ko'].flatMap(f=>[x[f],mask(x,f)]).map(t=>t?.toLowerCase().replace(/[\s.,!_~]/g,'')).filter(Boolean)
  if(keys.some(k=>seen.has(k))||out.some(y=>x.w.includes(y.w)||y.w.includes(x.w)))continue
  out.push(x);keys.forEach(k=>seen.add(k))
  if(out.length>=limit)break
 }
 return out
}
export function begin(x,level,seed){
 const w=x.w, max=level===3?5:7
 let used=''
 return {x,level,seed,max,left:max,used,removed:'',helps:[],status:'play',turn:0,teams:[0,0],tries:[],last:''}
}
export const slots=r=>[...r.x.w].map((c,i)=>r.used.includes(c)||r.level===1&&(i===0||i===r.x.w.length-1)?c:'_').join('')
export function helpOptions(r){
 if(r.status!=='play'||r.helps.length>=(r.level===3?1:3))return []
 return ['letter','erase',...(mask(r.x,'ex')?['example']:[])].filter(t=>!r.helps.includes(t))
}
export function act(r,type,value=''){
 if(r.status!=='play')return false
 const w=r.x.w
 let hit=true, points=0
 if(type==='guess'){
  if(!/^[a-z]$/.test(value)||(r.used+r.removed).includes(value))return false
  r.used+=value
  hit=w.includes(value)
  points=[...w].filter((c,i)=>c===value&&!(r.level===1&&(i===0||i===w.length-1))).length
  r.last=value.toUpperCase()+(hit?' ✓ 맞았어요!':' × 없어요')
 }else if(type==='whole'){
  if(!/^[a-z]{3,12}$/.test(value)||value.length!==w.length||r.tries.includes(value))return false
  r.tries.push(value); hit=value===w
  if(hit){points=slots(r).split('_').length-1;r.used+=w}
  r.last=hit?'✓ 정답이에요!':'× 다른 단어예요'
 }else{
  if(!helpOptions(r).includes(type))return false
  r.helps.push(type)
  if(type==='letter')r.used+=shuffle([...w].filter((c,i)=>slots(r)[i]==='_'),r.seed)[0]
  if(type==='erase')r.removed=shuffle([...abc].filter(c=>!(w+r.used).includes(c)),r.seed).slice(0,3).join('')
  r.last={letter:'글자를 열었어요',erase:r.removed.toUpperCase().split('').join(' · ')+' 제외',example:'예문을 열었어요'}[type]
 }
 if(type==='guess'||type==='whole')r.combo=hit?(r.combo||0)+1:0
 if(!hit)r.left--
 r.teams[r.turn]+=points
 if(!slots(r).includes('_'))r.status='win'
 else if(!r.left)r.status='lose'
 if(['whole','guess'].includes(type))r.turn=1-r.turn
 return true
}
export const score=rounds=>rounds.reduce((s,r)=>s+(r.status==='win'?Math.max(0,r.left):0),0)

// Compare spellings across books, seeds, difficulty changes and shuffled order.
export function practice(game,sessions,words=game.words){
 if(game.mode==='retry'||game.bookId==='direct')return true
 const today=Date.parse(day(game.start))
 const monday=day(today-((new Date(today).getUTCDay()+6)%7)*86400000)
 return sessions.some(s=>{
  if(s.id===game.id||s.items.length!==words.length||day(Date.parse(s.at))<monday)return false
  const shown=new Set(s.items.map(i=>i.w))
  return words.every(x=>shown.has(x.w))
 })
}

export function replayOfActive(game,active){
 if(!active||active.done)return false
 const shown=new Set(active.rounds.filter(r=>r.status!=='play').map(r=>r.x.w))
 if(!shown.size)return false
 if(game.words.every(x=>shown.has(x.w)))return true
 const original=new Set(active.words.map(x=>x.w))
 return original.size===game.words.length&&game.words.every(x=>original.has(x.w))
}
