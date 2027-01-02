import {normalize,locate,inflect,formOf} from './inflect.js'
import {near} from './near.js'
export const games=[
 ['뜻 찾기','Meaning Pick',1],['짝꿍 매치','Match Rush',1],
 ['단어 찾기','Word Pick',1.2],['듣고 고르기','Listen Pick',1.2],
 ['워드 서치','Word Search',1.4],['영영 풀이','Definition Pick',1.4],
 ['문장 빈칸','Sentence Gap',1.6],['글자 원','Letter Wheel',1.6],
 ['철자 쓰기','Spell It',1.8],['받아쓰기','Dictation',1.9],
 ['영영 철자','Definition Spell',2],['문장 완성','Sentence Write',2.2]
]
export const tier=g=>1+Math.floor(g/2)
export function seeded(seed){
  let n=123
  for(const c of String(seed))n=(Math.imul(n,31)+c.charCodeAt(0))>>>0
  n=Math.imul(n^(n>>>16),0x7feb352d)
  n=Math.imul(n^(n>>>15),0x846ca68b)
  n^=n>>>16
  return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
}
export function shuffle(list,r=Math.random){
  const a=[...list]
  for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a
}
const banks={
 '-ing':'run fly read swim make jump sleep cook play walk',
 '-s':'dance play travel help cook talk jump enjoy call watch',
 '-ed':'play visit walk change open close want watch help finish',
 '-er':'strong fast small tall old high slow short',
 '-est':'strong fast small tall old high slow short',
 base:'paper book star water animal happy look quick apple chair'
}
// 함께 내면 답이 둘이 되는 짝인지 (Claude, 2027-01-02): 같은 단어의 다른 뜻이거나, 모든 단어장의 뜻 가운데 하나라도 같으면 짝이에요 (award 상 ↔ prize 상, 상품)
const senses=new WeakMap(), tags=new WeakMap()
// 단어마다 한 번만 다듬어 두어요 (보기를 고를 때 단어 전체를 훑으므로)
const tag=w=>{let t=tags.get(w);if(!t)tags.set(w,t={b:normalize(w.word),k:normalize(w.ko),s:parts(w.ko)});return t}
const parts=ko=>String(ko||'').replace(/\([^)]*\)|\[[^\]]*\]|[~…]/g,'').split(/[,;/·]/).map(t=>t.replace(/\s+/g,'')).filter(Boolean)
function meanings(words){
  let m=senses.get(words)
  if(!m){
    m=new Map()
    for(const w of words){const {b,s}=tag(w);if(!m.has(b))m.set(b,new Set());s.forEach(t=>m.get(b).add(t))}
    senses.set(words,m)
  }
  return m
}
export function clash(a,b,words){
  const x=tag(a),y=tag(b)
  if(x.b===y.b||x.k===y.k||near(x.b,y.b))return true
  const m=meanings(words),p=m.get(x.b)||new Set(x.s)
  for(const t of m.get(y.b)||y.s)if(p.has(t))return true
  return false
}
export function gap(w){
  const parts=locate(w.ex,w.ans)
  if(!parts||!w.ans)return null
  const form=formOf(w.word,w.ans) || (['phrase','base'].includes(w.form)?'base':null)
  return form?{parts,form,answer:w.ans}:null
}
export function cloze(w,words,r=Math.random){
  const q=gap(w)
  if(!q)return null
  const {form,answer}=q
  const noun=form==='-s'&&w.pos==='n.'
  const choices=[{text:answer,base:w.word,form,noun}]
  const candidates=shuffle(words.filter(v=>!clash(w,v,words)&&(
    form==='base'?v.form==='base'||v.form==='phrase':
    form==='-s'&&noun?v.pos==='n.'&&v.form==='-s':
    form==='-ed'||form==='-s'||form==='-ing'?v.pos==='v.'&&/^[a-z]+$/i.test(v.word)&&!['lie','lay','be'].includes(v.word):false
  )),r).sort((a,b)=>+(b.pos===w.pos)-+(a.pos===w.pos))
  const fallback=noun?'apple cup book pen class car dog tree':banks[form]
  for(const base of [...candidates.map(v=>v.word),...fallback.split(' ')]){
    const a=inflect(base,form,noun)
    if(!a||choices.some(c=>normalize(c.text)===a)||form!=='base'&&a===normalize(base))continue
    const text=/^[A-Z]/.test(answer)?a[0].toUpperCase()+a.slice(1):a
    choices.push({base,text,form,noun})
    if(choices.length===4)break
  }
  return {...q,choices,options:shuffle(choices.map(c=>c.text),r)}
}
// Only explicit progressive auxiliaries or a finished past-time expression.
export function supportsForms(w){
  const q=gap(w)
  return q&&((q.form==='-ing'&&/\b(am|is|are|was|were|’m|'m) $/i.test(q.parts[0]))||
    (q.form==='-ed'&&/\b(last weekend|yesterday)\b/i.test(w.ex)))
}
function formPick(w,q,r){
  if(!supportsForms(w))return false
  const opts=['base','-ing','-s','-ed'].map(f=>f===q.form?w.ans:inflect(w.word,f))
  if(new Set(opts.map(normalize)).size!==4)return false
  q.options=shuffle(opts,r)
  return true
}
export function eligible(w,g){
  if(g===4||g===7)return new RegExp('^[a-z]{3,'+(g===4?6:10)+'}$','i').test(w.word)
  if(g===6||g===11)return !!gap(w)
  if(g===5||g===10)return !!w.en
  return true
}
function board(word,r){
  const n=6, [dx,dy]=shuffle([[1,0],[0,1],[1,1],[1,-1]],r)[0]
  const start=d=>Math.floor(r()*(n-Math.abs(d)*(word.length-1)))+(d<0?word.length-1:0)
  const p=start(dx)+start(dy)*n
  const cells=Array.from({length:n*n},()=>String.fromCharCode(65+Math.floor(r()*26)))
  const path=[...word].map((c,i)=>{const idx=p+i*(dx+n*dy);cells[idx]=c.toUpperCase();return idx})
  return {cells,path}
}
export function build(w,g,words,r=Math.random,allowForms=false){
  const q={w,g,answer:[0,1,3].includes(g)?w.ko:w.word}
  if(g===6)return {...q,...cloze(w,words,r)}
  if(g===11){
    Object.assign(q,gap(w))
    q.formPick=allowForms&&formPick(w,q,r)
  }else if(g===4)Object.assign(q,board(w.word,r))
  else if(g===7)q.cells=shuffle(w.word.toUpperCase(),r)
  else if(g<6){
    const others=shuffle(words.filter(v=>!clash(w,v,words)),r)
    const values=new Set([q.answer])
    for(const v of others){
      const o=[0,1,3].includes(g)?v.ko:v.word
      if(![...values].some(x=>normalize(x)===normalize(o)))values.add(o)
      if(values.size===4)break
    }
    q.options=shuffle(values,r)
  }
  return q
}
export function check(q,value){
  const possible=[8,9,10].includes(q.g)?[q.answer,...q.answer.split(',')]:[q.answer]
  return possible.some(a=>normalize(value)===normalize(a))
}
export function nextQuestion(pool,all,game,r,used,allowForms=true){
  const eligibleWords=pool.filter(w=>eligible(w,game))
  if(!eligibleWords.length)return null
  const fresh=eligibleWords.filter(w=>!used.has(w.id))
  if(!fresh.length)eligibleWords.forEach(w=>used.delete(w.id))
  const list=fresh.length?fresh:eligibleWords
  const w=list[Math.floor(r()*list.length)]
  used.add(w.id)
  return build(w,game,all,r,allowForms)
}
