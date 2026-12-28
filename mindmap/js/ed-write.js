import {WHY} from './store.js'
import {el,btn,field,ime} from './ed-ui.js'
import {ask,emoji} from './ed-prompts.js'
import {parse,outline} from './ed-tree.js'

export function writing(e){
 const {s,quick,stage}=e
 const input=e.input=field('생각을 쓰고 엔터',120),aim=btn('선택한 생각',()=>e.reveal(),'','ed-aim'),toggle=btn('아래로',()=>{sibling=!sibling;lastChild=null;e.aim();input.focus()},'','ed-switch')
 let sibling=false,lastChild,linkFrom
 const current=()=>s.view.get(e.sel)||s.root
 e.target=()=>sibling&&current().parent?s.view.get(current().parent):current()
 e.block=(id,what)=>{
  const why=s.cannot(id,what)
  if(why)e.say(s.editable?WHY[why]:'지금은 함께 볼 수만 있어요.')
  return !!why
 }
 e.aim=()=>{
  if(!s.root)return
  if(!current().parent)sibling=false
  toggle.disabled=!current().parent
  const t=e.target()
  aim.textContent=t.text||t.emoji;aim.title=aim.textContent
  const box=e.scene?.boxes.get(t.id)
  aim.style.borderLeftColor=e.scene?.p.colors[(box?.color||12)-1]||''
  toggle.textContent=sibling?'옆으로':'아래로'
  toggle.setAttribute('aria-pressed',String(sibling))
  if(document.activeElement===input)s.focus(t.id)
 }
 function add(){
  if(!s.editable||input.composing)return
  const text=input.value.trim()
  if(!text)return input.focus()
  if(text.length>120)return e.say('한 생각에 120자까지 쓸 수 있어요.')
  if(s.view.size>=600)return e.say(WHY.full)
  const t=e.target().id
  e.fold.delete(t)
  const id=s.add(t,{text},sibling?{after:s.view.get(lastChild)?.parent===t?lastChild:e.sel}:{})
  if(id){lastChild=id;input.value='';input.focus({preventScroll:true});e.showTools=false;e.highlight();e.reveal()}
 }
 input.enterKeyHint='enter'
 input.onfocus=()=>{e.aim();e.reveal()}
 input.onblur=()=>s.focus()
 input.onkeydown=ev=>{
  if(ime(input,ev))return
  if(ev.key==='Enter'){ev.preventDefault();add()}
  if(ev.key==='Escape')input.blur()
 }
 function paste(ev){
  const text=ev.clipboardData?.getData('text/plain')
  if(!text||!s.editable||ev.target!==input&&ev.target.matches('input,textarea'))return
  const rows=text.split(/\r?\n/).filter(l=>l.trim())
  if(rows.length<2&&ev.target===input)return
  ev.preventDefault()
  if(rows.length>100||rows.some(r=>r.trim().length>120))return e.say('한 줄에 120자까지, 한 번에 100줄까지 붙일 수 있어요.')
  if(rows.length+s.view.size>600)return e.say(WHY.full)
  const target=e.target().id
  const insert=()=>{e.fold.delete(target);s.addTree(target,parse(text));input.focus()}
  if(rows.length===1)insert()
  else e.menu('생각 '+rows.length+'개로 나눌까요?',[
   ['나눠서 넣기',insert],
   (input.value+rows.join(' ')).length<=120&&['한 생각으로 쓰기',()=>{input.value+=rows.join(' ');input.focus()}]
  ])
 }
 document.addEventListener('paste',ev=>{if(!e.app.querySelector('dialog[open]'))paste(ev)},e.events)
 quick.append(aim,toggle,input,btn('생각 더하기',add,'add','navy'),btn('질문 카드',()=>ask(e),'lamp','gold'))
 quick.onpointerdown=ev=>{if(ev.target.closest('button'))ev.preventDefault()}
 e.select=(id,show=true)=>{
  if(id&&linkFrom){
   const from=linkFrom;linkFrom=null;e.banner()
   if(from!==id)linkDialog(from,id)
   return
  }
  e.sel=id||'';lastChild=null;e.showTools=!!id&&show
  if(document.activeElement!==input)stage.focus({preventScroll:true})
  e.aim();e.highlight();e.reveal()
 }
 e.edit=(id,start)=>{
  if(e.block(id)||e.inline)return
  e.select(id,false)
  const n=s.view.get(id),a=e.inline=field('생각 고치기',120,true)
  a.className='ed-inline';a.value=start??n.text
  stage.append(a);s.focus(id);e.reveal();a.focus({preventScroll:true})
  if(start==null)a.select()
  a.onkeydown=ev=>{
   if(ime(a,ev))return
   if(ev.key==='Escape'||ev.key==='Enter'&&!ev.shiftKey){
    ev.preventDefault();ev.stopPropagation()
    if(e.commit(ev.key==='Escape'))stage.focus({preventScroll:true})
   }
  }
  a.onblur=()=>{if(e.inline===a)e.commit()}
  a.afterIME=()=>{if(document.activeElement!==a)e.commit()}
  e.commit=cancel=>{
   if(a.composing)return false
   if(!cancel&&a.value!==n.text){
    const now=s.view.get(id)
    if(!now||s.cannot(id)||now.text!==n.text)e.recover(a.value)
    else if(!s.set(id,{text:a.value})){a.focus();return false}
   }
   e.inline=null;a.remove();s.focus();e.highlight();return true
  }
 }
 e.note=id=>{
  const a=field('메모',600,true),n=s.view.get(id)
  if(!n)return
  a.value=n.note;a.readOnly=!!s.cannot(id)
  const body=e.dialog('메모',el('strong','',n.text),a)
  if(!a.readOnly){
   body.append(btn('메모 저장',()=>{if(!a.composing){e.dismiss();if(!s.set(id,{note:a.value}))e.recover(a.value)}},'','navy'))
   a.focus()
  }
 }
 function linkDialog(from,to,id){
  const a=field('선에 쓸 말 · 비워도 돼요',40),row=el('div','row')
  a.value=s.view.get(id)?.text||''
  a.readOnly=!!id&&!!s.cannot(id)
  const body=e.dialog('잇기',el('p','',s.view.get(from).text+' → '+s.view.get(to).text),a)
  if(a.readOnly)return
  for(const x of ['때문에','그래서','하지만','예를 들면','because','so','but','for example'])row.append(btn(x,()=>{a.value=x;a.focus()},'','chip'))
  const save=()=>{if(a.composing)return;e.dismiss();if(!(id?s.set(id,{text:a.value}):s.link(from,to,a.value)))e.say('이미 이었거나 이을 수 없는 생각이에요.')}
  a.onkeydown=ev=>{if(!ime(a,ev)&&ev.key==='Enter')save()}
  body.append(row,btn('잇기',save,'','navy'))
  if(id)body.append(btn('선 지우기',()=>{s.del(id);e.dismiss()}))
  a.focus()
 }
 e.editLink=id=>{const n=s.view.get(id);if(n)linkDialog(n.parent,n.link,id)}
 function colors(id){
  const row=el('div','row')
  const names=['가지 색 따르기','청록','주황','파랑','빨강','연두','보라','노랑','하늘','갈색','분홍','회색','먹색']
  names.forEach((name,i)=>{
   const b=btn(name,()=>{s.set(id,{color:i});e.dismiss()})
   if(i){b.style.background=e.scene.p.colors[i-1];b.textContent=s.view.get(id).color===i?'✓':'';b.style.color=e.scene.p.night?'#152d33':'#fff'}
   row.append(b)
  })
  e.dialog('색',row)
 }
 function remove(id){
  if(e.block(id,'del'))return
  const n=s.under(id).length,parent=s.view.get(id).parent
  if(s.del(id)){
   e.sel=parent;e.showTools=false;e.say('생각 '+n+'개를 지웠어요','되돌리기',()=>s.undo())
  }
 }
 const fold=id=>{
  if(!s.kids.has(id))return e.say('아직 아래 생각이 없어요.')
  if(e.fold.has(id))e.fold.delete(id);else e.fold.add(id)
  e.refresh()
 }
 const move=(id,k)=>{
  const n=s.view.get(id),peers=s.kids.get(n.parent),other=peers[peers.indexOf(n)+k]
  if(other)s.move(id,n.parent,{[k<0?'before':'after']:other.id})
  else e.say('이미 맨 '+(k<0?'위':'아래')+'에 있어요.')
 }
 function more(id){
  const n=s.view.get(id),w=s.editable
  e.menu('더 보기',[
   ['메모',()=>e.note(id)],
   w&&['중요 표시',()=>{if(!e.block(id))e.menu('중요 표시',['표시 빼기','★ 중요','? 질문','✓ 완료'].map((text,mark)=>[text,()=>s.set(id,{mark})]))}],
   w&&['잇기',()=>{linkFrom=id;e.banner('이을 생각을 눌러 주세요',()=>{linkFrom=null;e.banner()})}],
   n.parent&&['가지만 보기',()=>{e.branch=id;e.banner('전체 지도로 돌아가기',()=>{e.branch=null;e.banner();e.refresh();e.fit()});e.refresh();e.fit()}],
   [e.fold.has(id)?'펼치기':'접기',()=>fold(id)],
   w&&n.parent&&['위로 옮기기',()=>move(id,-1)],w&&n.parent&&['아래로 옮기기',()=>move(id,1)],
   ['복사',()=>e.copy(outline(s,id))],
   ['읽어 주기',()=>{
    if(!window.speechSynthesis)return e.say('이 기기에서는 읽어 주기를 쓸 수 없어요.')
    const u=new SpeechSynthesisUtterance(n.text);u.lang=/[a-z]/i.test(n.text)?'en-US':'ko-KR';speechSynthesis.cancel();speechSynthesis.speak(u)
   }],
   w&&n.parent&&['지우기',()=>remove(id)]
  ])
 }
 function aimAt(id,peer){
  if(peer&&id==='root')return e.say('가운데 주제에는 아래 생각을 더해 주세요.')
  e.sel=id;e.showTools=false;sibling=peer;lastChild=null;e.highlight();e.aim();input.focus({preventScroll:true});e.reveal()
 }
 e.actions=()=>{
  const id=e.sel
  if(!id||!s.view.has(id))return []
  const tool=(label,icon,fn,check=false)=>{
   const b=btn(label,()=>{if(!check||!e.block(id))fn()},icon)
   if(check&&s.cannot(id)){b.title=WHY[s.cannot(id)];b.setAttribute('aria-disabled','true')}
   return b
  }
  return [...(s.editable?[tool('고치기','edit',()=>e.edit(id),true),tool('아래 생각','child',()=>aimAt(id,false)),tool('옆 생각','peer',()=>aimAt(id,true)),tool('이모지','face',()=>emoji(e,id),true),tool('색','color',()=>colors(id),true)]:[tool('메모','note',()=>e.note(id))]),tool('더 보기','more',()=>more(id)),...(e.board&&s.editable&&id!=='root'?[tool('지우기','trash',()=>remove(id))]:[])]
 }
 e.help=()=>e.dialog('키보드로 쓰기',...['Tab  아래 생각 · Enter  옆 생각','방향키  선택 이동 · Space  접기','F2  고치기 · Shift + Enter  줄 바꾸기','Esc  취소 · Delete  지우기','Ctrl + Z / Y  되돌리기 / 다시 하기','Ctrl + C / V  가지 복사 / 붙여넣기','Ctrl + 0  전체 보기 · ?  도움말'].map(t=>el('p','',t)))
 document.addEventListener('keydown',ev=>{
  if(e.app.querySelector('dialog[open]')||ime(ev.target,ev)||ev.target.matches('input,textarea,[contenteditable]')||ev.defaultPrevented)return
  const k=ev.key,ctrl=ev.ctrlKey||ev.metaKey,id=current()?.id
  if(!id||e.outline)return
  if(e.mode&&!k.startsWith('Arrow')&&k!=='Escape')return
  if(e.swipeMode&&k.startsWith('Arrow'))e.step(['ArrowLeft','ArrowUp'].includes(k)?-1:1)
  else if(k==='Escape'){e.cancelDrag();linkFrom=null;e.branch=null;e.banner();e.select();e.refresh()}
  else if(ctrl&&k==='0')e.fit()
  else if(ctrl&&k==='c')e.copy(outline(s,id))
  else if(ctrl&&k==='z')ev.shiftKey?s.redo():s.undo()
  else if(ctrl&&k==='y')s.redo()
  else if(ctrl||ev.altKey)return
  else if(k==='?')e.help()
  else if(ev.target.matches('button')&&['Enter',' ','Tab'].includes(k))return
  else if(k===' ')fold(id)
  else if(k.startsWith('Arrow')){
   const b=e.scene.boxes.get(id)
   if(!b)return
   let best=Infinity,to
   for(const t of e.scene.boxes.values()){
    const dx=t.x-b.x,dy=t.y-b.y
    const along={ArrowRight:dx,ArrowLeft:-dx,ArrowUp:-dy,ArrowDown:dy}[k]
    const score=Math.hypot(dx,dy)+Math.abs(k==='ArrowRight'||k==='ArrowLeft'?dy:dx)*2
    if(along>1&&score<best){best=score;to=t.id}
   }
   if(to)e.select(to)
  }
  else if(!s.editable)return
  else if(k==='Delete')remove(id)
  else if(k==='F2')e.edit(id)
  else if(k==='Tab'||k==='Enter')aimAt(id,k==='Enter'&&id!=='root')
  else if(k.length===1)e.edit(id,k)
  else return
  ev.preventDefault()
 },e.events)
}

