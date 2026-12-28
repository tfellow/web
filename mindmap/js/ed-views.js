import {call} from './api.js'
import {SHAPES,LOOKS,thumb,toPng,printMaps} from './draw.js'
import {smallPrint} from './ed-print.js'
import {el,btn,field,ime} from './ed-ui.js'
import {outline} from './ed-tree.js'
import {selectView} from './editor.js'

export function views(e){
 const {app,s,stage,o}=e
 const doc=el('div','ed-doc'),list=el('div','ed-list card'),bar=el('div','row')
 doc.hidden=true;doc.append(bar,list);stage.after(doc)
 const copy=()=>e.copy(outline(s)),essay=()=>e.copy(outline(s,'root',true))
 bar.append(btn('글로 복사',copy),btn('글쓰기 개요',essay))
 const map=btn('지도',()=>change(false),'map','',true),text=btn('글로 보기',()=>change(true),'list','',true)
 e.viewButtons=el('div','ed-tabs');e.viewButtons.append(map,text)
 e.outline=false
 function change(value){
  if(e.inline&&!e.commit())return
  e.outline=value;doc.hidden=!value;stage.hidden=value
  e.refresh()
  if(value)rows.get(e.sel||'root')?.input.focus()
  else{e.fit();if(e.sel)e.reveal()}
 }
 e.toggleView=()=>change(!e.outline)
 e.canStyle=()=>['boss','edit'].includes(s.role)
 e.canDone=()=>s.map.act&&s.map.act.way!=='all'&&e.canStyle()
 async function save(patch){
  const old={...s.map}
  try{await s.save(patch)}
  catch(err){s.map=old;e.refresh();e.error(err)}
 }
 e.done=()=>save({done:!s.map.done})
 e.doneButton=btn('완성했어요',e.done,'','gold')
 e.viewChrome=()=>{
  map.setAttribute('aria-pressed',!e.outline);text.setAttribute('aria-pressed',e.outline)
  e.styleButton.hidden=!e.canStyle()
  e.doneButton.hidden=!e.canDone()
  e.doneButton.textContent=s.map.done?'완성 취소':'완성했어요'
  e.doneButton.setAttribute('aria-label',e.doneButton.textContent)
 }
 e.styleMenu=()=>{
  let look=s.map.look||'paper',shape=s.map.shape||'both'
  const body=e.dialog('모습과 모양'),looks=el('div','ed-picks'),shapes=el('div','ed-picks')
  function render(){
   function fill(group,choices,which){
    group.replaceChildren()
    for(const {id,name} of choices){
     const canvas=el('canvas')
     thumb(canvas,s.view,{look,shape,[which]:id,width:320,height:175})
     const b=btn(name,()=>{if(which==='look')look=id;else shape=id;render()})
     b.setAttribute('aria-pressed',(which==='look'?look:shape)===id);b.prepend(canvas);group.append(b)
    }
   }
   fill(looks,LOOKS,'look');fill(shapes,SHAPES,'shape')
  }
  render()
  body.append(el('strong','','모습'),looks,el('strong','','모양'),shapes,btn('적용하기',()=>{e.dismiss();save({look,shape});e.fit(true)},'','navy'))
 }
 e.styleButton=btn('모습과 모양',e.styleMenu,'color','',true)
 e.exportMenu=()=>{
  const opts={look:s.map.look,shape:s.map.shape,title:s.root.text,names:e.authors?e.author:undefined}
  const nodes=[...s.view.values()]
  async function png(){
   try{
    const url=URL.createObjectURL(await toPng(nodes,opts)),a=el('a')
    a.download=(s.root.text||'MY Mind Map').replace(/[\\/:*?"<>|]/g,'-')+'.png';a.href=url;a.click()
    setTimeout(()=>URL.revokeObjectURL(url),30000)
   }catch(err){e.error(err)}
  }
  function print(paper){
   const all=[{...opts,nodes}],go=l=>printMaps(l,{paper}).catch(e.error)
   if(!smallPrint(nodes,{...opts,paper}))return go(all)
   const parts=(s.kids.get('root')||[]).map(n=>({...opts,sub:n.text,nodes:[...selectView(s,new Set(['root',...s.under(n.id)])).values()]}))
   e.menu('한 장에 담으면 글자가 작아져요',[parts.length&&['가지별로 인쇄 · '+parts.length+'장',()=>go(parts)],['전체 한 장',()=>go(all)]])
  }
  e.menu('내보내기',[
   ['그림 저장 (PNG)',png],['A4 인쇄',()=>print('a4')],['A3 인쇄',()=>print('a3')],
   ['글로 복사',copy],['글쓰기 개요',essay],
   !e.draft&&o.onOpenMap&&['내 지도로 복사',async()=>{
    if(e.copying)return
    e.copying=true
    try{if(!await s.flush())throw new Error('연결되면 다시 해 주세요.');o.onOpenMap(await call('map.copy',{map:s.id}))}
    catch(err){e.error(err)}finally{e.copying=false}
   }]
  ])
 }
 e.exportButton=btn('내보내기',e.exportMenu,'export')
 const rows=new Map()
 let order=[],blank
 const focus=id=>{const a=rows.get(id)?.input;if(a){a.focus();a.scrollIntoView({block:'nearest'})}}
 function finish(a,id){
  if(a.composing||a.readOnly)return
  const n=s.view.get(id)
  if(!n||n.text!==a.original&&a.value!==n.text){if(a.value!==a.original)e.recover(a.value);return}
  if(!a.value.trim()&&!n.emoji)a.value=n.text
  if(a.value!==n.text&&!s.set(id,{text:a.value}))e.recover(a.value)
  a.original=a.value
 }
 function insert(id){
  if(blank)return
  const n=s.view.get(id),parent=n.parent||id,a=field('새 생각',120)
  blank=a
  const row=rows.get(id)
  a.style.marginLeft=row.box.style.paddingLeft
  a.style.width='calc(100% - '+row.box.style.paddingLeft+')'
  row.box.after(a);a.focus();e.activeRow=a
  let done=false
  function commit(next=false){
   if(done||a.composing)return
   done=true;blank=null;e.activeRow=null
   const created=a.value.trim()?s.add(parent,{text:a.value},n.parent?{after:id}:{}):null
   if(!created&&a.value.trim())e.recover(a.value)
   a.remove();e.renderOutline()
   if(next){if(created)insert(created);else focus(id)}
  }
  a.onblur=()=>commit()
  a.onkeydown=ev=>{
   if(ime(a,ev))return
   if(ev.key==='Enter'||ev.key==='Backspace'&&!a.value||ev.key==='Escape'){
    ev.preventDefault();if(ev.key==='Escape')a.value=''
    commit(true)
   }
  }
 }
 function key(ev,id,a){
  if(ime(a,ev))return
  const n=s.view.get(id),i=order.indexOf(id),k=ev.key
  if(!n)return
  if(k==='ArrowUp'||k==='ArrowDown'){ev.preventDefault();focus(order[i+(k==='ArrowUp'?-1:1)]);return}
  if(!s.editable)return
  if(k==='Enter'){ev.preventDefault();finish(a,id);insert(id);return}
  if(k==='Backspace'&&!a.value&&n.parent){
   ev.preventDefault()
   if(s.kids.has(id))return e.say('아래 생각을 먼저 옮겨 주세요.')
   if(s.del(id))focus(order[i-1])
  }
  if(k==='Tab'&&n.parent){
   ev.preventDefault()
   const peers=s.kids.get(n.parent),prev=peers[peers.indexOf(n)-1],parent=s.view.get(n.parent)
   finish(a,id)
   if(ev.shiftKey&&parent.parent)s.move(id,parent.parent,{after:parent.id})
   else if(!ev.shiftKey&&prev)s.move(id,prev.id)
   queueMicrotask(()=>focus(id))
  }
 }
 e.renderOutline=()=>{
  order=[]
  function visit(id,d){
   const n=s.view.get(id)
   order.push(id)
   let row=rows.get(id)
   if(!row){
    const box=el('div','ed-row'),input=field('생각',120),note=btn('메모',()=>e.note(id),'note'),symbol=el('span'),memo=el('div','ed-pre muted')
    input.onfocus=()=>{e.sel=id;e.activeRow=input;input.original=input.value;s.focus(id)}
    input.onblur=()=>{finish(input,id);e.activeRow=null;s.focus()}
    input.onkeydown=ev=>key(ev,id,input)
    box.append(symbol,input,note,memo);row={box,input,memo,symbol};rows.set(id,row)
   }
   const {box,input,memo,symbol}=row
   box.style.paddingLeft=Math.min(d*24,doc.clientWidth*.28)+'px'
   symbol.textContent=n.emoji||(!d?'◎':'•')
   if(input!==document.activeElement&&!input.composing)input.value=n.text
   if(!input.composing)input.readOnly=!!s.cannot(id)
   memo.textContent=n.note
   const before=list.children[order.length-1]
   if(!blank&&before!==box)list.insertBefore(box,before||null)
   for(const c of s.kids.get(id)||[])visit(c.id,d+1)
  }
  visit('root',0)
  for(const [id,r] of rows)if(!s.view.has(id)&&!r.input.composing){if(e.activeRow===r.input)e.recover(r.input.value);r.box.remove();rows.delete(id)}
 }
}
