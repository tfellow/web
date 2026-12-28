import {div,btn,put,motion} from './ui.js?v=2'
import {points,problem,POS,WHY} from './rules.js?v=2'
import {sound} from './sound.js?v=2'
export function keyboard(dict,send,practice=false){
 const line=div('answer'),score=div('estimate'),message=div('message'),keys=div('keys'),root=div('console',message,div('row entry',line,score),keys)
 message.role='status'
 let spec={},prefix='',word='',blocked=0,busy=false,hold,serial=0
 function paint(){
  line.style.setProperty('--n',Math.max(8,word.length))
  while(line.childElementCount>word.length)line.lastChild.remove()
  for(let i=line.childElementCount;i<word.length;i++)line.append(div(i===0&&prefix?'gold':'',word[i]))
  put(score,practice?word.length+'자':'+'+points(word,spec).total)
 }
 function reset(s={},from){
  serial++;busy=false;blocked=0;spec=s;prefix=s.letter||'';word=prefix
  line.replaceChildren();put(message,'');paint()
  if(from&&motion()){
   const a=from.getBoundingClientRect(),b=line.firstChild.getBoundingClientRect()
   line.firstChild.animate([{transform:'translate('+(a.x-b.x)+'px,'+(a.y-b.y)+'px) scale(1.6)'},{transform:'none'}],{duration:490,easing:'ease-out'})
  }
 }
 function error(r){
  blocked=Date.now()+700;put(message,WHY[r]||r);sound('wrong')
  if(motion())line.animate([0,-9,8,-6,5,0].map(x=>({transform:'translateX('+x+'px)'})),300)
 }
 async function act(k){
  if(busy||root.inert||document.querySelector('dialog[open]'))return
  if(k==='Enter'){
   if(practice){reset();return}
   if(Date.now()<blocked)return
   let w=word
   if(w[1]===prefix&&!dict.has(w)&&dict.has(w.slice(1)))w=w.slice(1)
   const reason=problem(w,{...spec,dict})
   if(reason==='pos')return error((dict.posNames(w)?w+' → '+dict.posNames(w)+'예요. ':'')+'이번에는 '+POS[spec.pos].name+'만 쓸 수 있어요.')
   if(reason||w.length>15)return error(reason||'15글자까지 쓸 수 있어요.')
   const n=serial;busy=true
   try{
    const result=await send(w)
    if(n!==serial)return
    if(result.r==='entered'){reset(spec);sound('also')}
    else if(result.r==='also'){sound('also');put(message,'함께 탔어요! +1 · '+w+' '+dict.ko(w));root.inert=true}
    else if(result.r!=='win')error(result.r)
   }catch(e){error(e.message)}finally{if(n===serial)busy=false}
   return
  }
  if(Date.now()>=blocked)put(message,'')
  if(k==='Backspace')word=word.slice(0,Math.max(prefix.length,word.length-1))
  else if(word.length<15+(word[1]===prefix?1:0))word+=k
  paint();sound('key')
 }
 for(const row of ['qwertyuiop','asdfghjkl','zxcvbnm','Enter']){
  const r=div('keyrow')
  for(const k of row==='Enter'?[row]:[...row,...row[0]==='z'?['Backspace']:[]]){
   const b=btn(k==='Backspace'?'⌫':k==='Enter'?'출발!  ↵':k.toUpperCase(),e=>{if(!e.detail)act(k)},k==='Enter'?'primary go':k==='Backspace'?'erase':'')
   b.onpointerdown=e=>{
    e.preventDefault();act(k)
    if(k==='Backspace'){b.setPointerCapture(e.pointerId);hold=setTimeout(()=>{word=prefix;paint()},470)}
   }
   b.onlostpointercapture=()=>clearTimeout(hold)
   r.append(b)
  }
  keys.append(r)
 }
 function down(e){
  if(e.ctrlKey||e.altKey||e.metaKey||!root.isConnected)return
  const k=e.code
  if(/^Key[A-Z]$/.test(k)||['Backspace','Enter','NumpadEnter'].includes(k)){
   e.preventDefault();if(!e.repeat||k==='Backspace')act(k.startsWith('Key')?k.at(-1).toLowerCase():k.replace('Numpad',''))
  }
 }
 window.addEventListener('keydown',down)
 reset()
 return {root,reset,message,act,dispose(){clearTimeout(hold);window.removeEventListener('keydown',down)}}
}
