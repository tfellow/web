import {div,btn,put,motion} from './ui.js?v=3'
import {points,problem,POS,WHY} from './rules.js?v=3'
import {sound} from './sound.js?v=3'
// 한글 자판으로 되어 있어도 같은 자리의 영어 글자로 (ㅅ → t)
const HAN='ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔㅁㄴㅇㄹㅎㅗㅓㅏㅣㅋㅌㅊㅍㅠㅜㅡ',QWE='qwertyuiopasdfghjklzxcvbnm'
export function keyboard(dict,send,practice=false){
 const line=div('answer'),score=div('estimate'),message=div('message'),keys=div('keys'),root=div('console',message,div('row entry',line,score),keys)
 message.role='status'
 let spec={},prefix='',word='',blocked=0,busy=false,hold,serial=0,dup=false,goBtn,goText='출발!  ↵',one=false,lastKey='',lastAt=-1e9
 function paint(){
  line.style.setProperty('--n',Math.max(8,word.length))
  while(line.childElementCount>word.length)line.lastChild.remove()
  for(let i=line.childElementCount;i<word.length;i++)line.append(div(i===0&&prefix?'gold':'',word[i]))
  put(score,practice?word.length+'자':'+'+(one?1:points(word,spec).total))
 }
 function label(){put(goBtn,busy?'확인 중…':goText);root.classList.toggle('busy',busy)}
 function wait(on){busy=on;label()}
 function reset(s={},from){
  serial++;wait(false);blocked=0;dup=false;spec=s;prefix=s.letter||'';word=prefix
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
   if(!dict.has(w)){
    if(dup&&dict.has(prefix+w))w=prefix+w // e, l 만 눌렀으면 eel
    else if(w[1]===prefix&&dict.has(w.slice(1)))w=w.slice(1)
   }
   const reason=problem(w,{...spec,dict})
   if(reason==='pos')return error((dict.posNames(w)?w+' → '+dict.posNames(w)+'예요. ':'')+'이번에는 '+POS[spec.pos].name+'만 쓸 수 있어요.')
   if(reason||w.length>15)return error(reason||'15글자까지 쓸 수 있어요.')
   const n=serial;wait(true)
   try{
    // 답이 6초 넘게 안 오면 자판을 다시 열어요 (인터넷이나 서버가 잠깐 멈췄을 때)
    const result=await Promise.race([send(w),new Promise((_,no)=>setTimeout(()=>no(Error('인터넷이 느려서 답이 안 왔어요. 한 번 더 눌러 주세요.')),6000))])
    if(n!==serial)return
    if(result.r==='entered'){reset(spec);sound('also')}
    else if(result.r==='also'){sound('also');put(message,'함께 탔어요! +1 · '+w+' '+dict.ko(w))}
    else if(result.r!=='win')error(result.r)
   }catch(e){if(n===serial)error(e.message)}finally{if(n===serial)wait(false)}
   return
  }
  if(Date.now()>=blocked)put(message,'')
  if(k==='Backspace'){word=word.slice(0,Math.max(prefix.length,word.length-1));if(word===prefix)dup=false}
  else if(!dup&&prefix&&word===prefix&&k===prefix){
   // 첫 글자는 벌써 들어 있어요. 학생이 그 글자부터 다시 눌러도 TT가 되지 않아요 (정말 두 번이면 한 번 더 눌러요: eel)
   dup=true;put(message,'첫 글자 '+k.toUpperCase()+' 벌써 있어요. 다음 글자를 눌러요!')
   if(motion())line.firstChild.animate([{transform:'scale(1)'},{transform:'scale(1.22)'},{transform:'scale(1)'}],220)
  }
  else if(word.length<15+(word[1]===prefix?1:0))word+=k
  paint();sound('key')
 }
 // 손가락이 살짝 튀어 같은 글쇠가 0.06초 안에 두 번 눌리면 한 번으로 봐요
 function press(k,t){
  if(k===lastKey&&t-lastAt<60)return
  lastKey=k;lastAt=t;act(k)
 }
 for(const row of ['qwertyuiop','asdfghjkl','zxcvbnm','Enter']){
  const r=div('keyrow')
  for(const k of row==='Enter'?[row]:[...row,...row[0]==='z'?['Backspace']:[]]){
   let hit=false // 손가락·마우스로 누른 것은 pointerdown 에서 끝냈으니 뒤따라오는 click 은 세지 않아요
   const b=btn(k==='Backspace'?'⌫':k==='Enter'?goText:k.toUpperCase(),()=>{if(hit)hit=false;else act(k)},k==='Enter'?'primary go':k==='Backspace'?'erase':'')
   b.onpointerdown=e=>{
    if(e.button)return
    e.preventDefault();hit=true;press(k,e.timeStamp)
    if(k==='Backspace'){b.setPointerCapture(e.pointerId);hold=setTimeout(()=>{word=prefix;dup=false;paint()},470)}
   }
   b.onpointerup=()=>clearTimeout(hold)
   b.onpointercancel=()=>{hit=false;clearTimeout(hold)}
   b.oncontextmenu=e=>e.preventDefault()
   b.onlostpointercapture=()=>clearTimeout(hold)
   if(k==='Enter')goBtn=b
   r.append(b)
  }
  keys.append(r)
 }
 function down(e){
  if(e.ctrlKey||e.altKey||e.metaKey||!root.isConnected||e.target?.closest?.('input,textarea,select'))return
  const i=HAN.indexOf(e.key),k=/^Key[A-Z]$/.test(e.code)?e.code.at(-1).toLowerCase():/^[a-z]$/i.test(e.key)?e.key.toLowerCase():e.key?.length===1&&i>=0?QWE[i]:['Backspace','Enter'].includes(e.key)?e.key:''
  if(!k)return
  e.preventDefault();if(e.repeat){if(k==='Backspace')act(k)}else press(k,e.timeStamp)
 }
 window.addEventListener('keydown',down)
 reset()
 return {root,reset,message,act,/** 출발 단추의 글. plus = +1점 기회인가 (예상 점수도 +1) */ go(t,plus=false){goText=t;label();if(one!==plus){one=plus;paint()}},dispose(){clearTimeout(hold);window.removeEventListener('keydown',down)}}
}
