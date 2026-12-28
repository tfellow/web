import {scene,best,edge,relation,paintNode} from './draw.js'
import {el,btn} from './ed-ui.js'

export function surface(e){
 const {stage,s}=e,world=el('div','ed-world'),tools=el('div','ed-tools card'),zoom=el('div','ed-zoom card')
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('width',1);svg.setAttribute('height',1)
 stage.append(world,tools,zoom);world.append(svg)
 const nodes=new Map(),paths=new Map(),labels=new Map()
 // 휴대폰은 좁은 배치로 고정, 나머지는 화면에 가장 크게 들어가는 배치. 생각이 4개 넘게 바뀌거나 폭이 바뀔 때만 다시 고른다.
 // 높이는 지금까지 가장 컸던 값으로 본다: 글자판이 올라와도 지도가 바뀌지 않게
 let style,planned=-9,planWidth=0,tall=0
 function arrange(view,opts){
  const w=stage.clientWidth,h=stage.clientHeight
  if(w<600)return scene(view,{...opts,compact:true})
  if(w!==planWidth){planWidth=w;tall=0;style=undefined}
  if(h>tall*1.1){tall=h;planned=-9}
  if(!style||Math.abs(view.size-planned)>3){
   const s=best(view,opts,w-44,tall-54,style,e.board?2.25:1.28)
   style=s.style;planned=view.size
   return s
  }
  return scene(view,{...opts,...style})
 }
 let compact=false, X=0,Y=0,z=1,data,first=true
 const autoFold=new Set()
 const size=()=>[stage.clientWidth,stage.clientHeight]
 const center=b=>[X+b.x*z,Y+b.y*z]
 const clamp=(x,l,r)=>Math.max(l,Math.min(x,r))
 const selected=()=>data?.boxes.get(e.sel)
 const rect=(a,x,y)=>{a.style.left=x+'px';a.style.top=y+'px'}
 function toolbar(){
  const b=selected(),[w,h]=size()
  tools.hidden=!b||!e.showTools||!!e.inline||!!e.outline||!!e.mode
  if(tools.hidden)return
  const [x,y]=center(b),tw=tools.offsetWidth,th=tools.offsetHeight
  const above=y-b.h*z/2-th-11,below=y+b.h*z/2+11
  tools.hidden=x<0||x>w||y<0||y>h||above<3&&below+th>h
  rect(tools,clamp(x-tw/2,4,w-tw-4),above>=3?above:below)
 }
 function transform(){
  world.style.transform='translate('+X+'px,'+Y+'px) scale('+z+')'
  zoom.title=Math.round(z*100)+'%'
  toolbar()
  if(e.inline&&selected()){
   const [x,y]=center(selected()),[w,h]=size(),a=e.inline
   rect(a,clamp(x-a.offsetWidth/2,4,w-a.offsetWidth-4),clamp(y-a.offsetHeight/2,3,h-a.offsetHeight-3))
  }
 }
 e.fit=(smooth=false)=>{
  if(!data)return
  const b=data.bounds,[w,h]=size()
  z=Math.min(e.board?2.25:1.28,(w-44)/(b.w+10),(h-54)/(b.h+10))
  z=Math.max(.001,z)
  X=w/2-z*(b.left+b.w/2);Y=h/2-z*(b.top+b.h/2)
  if(smooth===true){world.style.transition='transform .45s ease';clearTimeout(e.ease);e.ease=setTimeout(()=>world.style.transition='',480)}
  transform()
 }
 e.reveal=()=>{
  const b=selected();if(!b)return toolbar()
  const [w,h]=size()
  if(z<.68||b.w*z>w-26||b.h*z>h-80){
   z=Math.max(.14,Math.min(1,(w-26)/b.w,(h-72)/b.h))
   X=w/2-z*b.x;Y=h/2-z*b.y
  }
  const [x,y]=center(b),dx=b.w*z/2+13,dy=b.h*z/2+12
  X+=clamp(x,dx,w-dx)-x;Y+=clamp(y,dy,h-dy)-y
  if(e.showTools&&Y+z*b.y-dy<60&&Y+z*b.y+dy+64>h)Y=dy-z*b.y
  transform()
 }
 function scale(f,x=stage.clientWidth/2,y=stage.clientHeight/2){
  e.manual?.()
  const next=clamp(z*f,.001,3.5)
  X=x-(x-X)*next/z;Y=y-(y-Y)*next/z;z=next;transform()
 }
 zoom.append(btn('축소',()=>scale(.8),'minus'),btn('전체 보기',()=>e.fit(true),'fit'),btn('확대',()=>scale(1.25),'add'))
 function line(key,list){
  let g=paths.get(key)
  const code=JSON.stringify(list)
  if(g?.code===code)return
  if(!g){g=document.createElementNS(svg.namespaceURI,'g');paths.set(key,g);svg.append(g)}
  g.code=code;g.replaceChildren()
  for(const [d,color,l,dash,dy,fill] of list){
   const p=document.createElementNS(svg.namespaceURI,'path')
   for(const [k,v] of Object.entries({d,stroke:color,'stroke-width':l,fill:fill?color:'none','stroke-linecap':'round','stroke-dasharray':dash||'none',transform:'translate(0 '+(dy||0)+')'}))p.setAttribute(k,v)
   g.append(p)
  }
 }
 const tiny=()=>{
  if(s.view.size<60||!stage.clientHeight)return false
  const [w,h]=size()
  return best(s.view,s.map,w-44,h-54).zoom<.42
 }
 e.paint=()=>{
  if(!s.root)return
  // 좁은 화면이거나 다 펼치면 글자를 읽을 수 없는 큰 지도는 큰 가지부터 보여 준다
  const crowd=!e.board&&s.view.size>12&&(stage.clientWidth<600||(first||e.turned?tiny():compact))
  e.turned=false
  if(compact&&!crowd){
   for(const id of autoFold)e.fold.delete(id)
   autoFold.clear();compact=false
  }
  if(crowd&&!compact){
   compact=true
   for(const n of s.kids.get('root')||[])if(s.kids.has(n.id)&&!e.fold.has(n.id)&&!s.under(n.id).includes(e.sel)){
    e.fold.add(n.id);autoFold.add(n.id)
   }
  }
  let view=e.filtered?.()||s.view
  const old=data
  // 자라는 모습은 다 자란 지도의 자리를 미리 잡아 두고 하나씩 나타나게 한다. 가운데 주제가 좌우로 튀지 않는다 (Claude)
  const grow=e.mode==='replay'
  data=arrange(grow?s.view:view,{look:s.map.look,shape:s.map.shape,fold:e.mode?undefined:e.fold,names:e.authors?e.author:null})
  if(grow)data={...data,boxes:new Map([...data.boxes].filter(([id])=>view.has(id))),lines:data.lines.filter(l=>view.has(l.b.id)),links:data.links.filter(l=>view.has(l.node.id))}
  e.scene=data
  let anchor=e.sel
  if(old&&(!anchor||!old.boxes.has(anchor)||!data.boxes.has(anchor))){
   let best=Infinity
   for(const b of old.boxes.values())if(data.boxes.has(b.id)){
    const [x,y]=center(b),d=Math.hypot(x-stage.clientWidth/2,y-stage.clientHeight/2)
    if(d<best){best=d;anchor=b.id}
   }
  }
  if(old?.boxes.has(anchor)&&data.boxes.has(anchor)){
   X+=(old.boxes.get(anchor).x-data.boxes.get(anchor).x)*z
   Y+=(old.boxes.get(anchor).y-data.boxes.get(anchor).y)*z
  }
  const {p,boxes}=data
  stage.style.backgroundColor=p.bg;stage.dataset.look=p.look
  stage.style.setProperty('--surface-ink',p.ink)
  const alive=new Set()
  for(const l of data.lines){line(l.b.id,edge(l,p));alive.add(l.b.id)}
  for(const l of data.links){
   const id=l.node.id,r=relation(l,p);alive.add(id);line(id,r.paths)
   let a=labels.get(id)
   if(!a){a=btn('이은 선',()=>e.editLink(id),'','ed-link');world.append(a);labels.set(id,a)}
   a.textContent=r.text||'↗';rect(a,r.x,r.y)
  }
  for(const map of [nodes,paths,labels])for(const [k,a] of map)if(!(map===nodes?boxes:alive).has(k)){a.remove();map.delete(k)}
  for(const [id,b] of boxes){
   let a=nodes.get(id)
   if(!a){
    a=el('button','ed-node');a.type='button';a.dataset.id=id
    a.append(el('canvas'),el('span','ed-presence'),el('span','ed-fold'))
    a.onclick=ev=>{if(ev.detail===0)e.select(id)}
    world.append(a);nodes.set(id,a)
    if(id==='root')a.classList.add('ed-center')
    if(grow)a.classList.add('ed-grow')
    if(!first&&!e.mode&&!old?.boxes.has(id)&&e.newIds?.has(id)){
     a.style.setProperty('--ring',p.colors[(b.node.by||0)%10]);a.classList.add('ed-born')
     a.onanimationend=()=>a.classList.remove('ed-born')
    }
   }
   const key=JSON.stringify([b.font,b.node,b.author,b.color,b.depth,p.look,b.w,b.h])
   if(a.code!==key){
    a.code=key
    const c=a.firstChild,k=2
    c.width=b.w*k;c.height=b.h*k
    const ctx=c.getContext('2d');ctx.scale(k,k);paintNode(ctx,b,p)
    a.style.width=b.w+'px';a.style.height=b.h+'px'
    a.setAttribute('aria-label',[b.node.emoji,b.node.text,b.node.note?'메모 있음':''].join(' ').trim())
    a.title=b.node.text;a.style.setProperty('--branch',p.colors[b.color-1])
   }
   const pos='translate('+(b.x-b.w/2)+'px,'+(b.y-b.h/2)+'px)'
   if(a.style.transform!==pos)a.style.transform=pos
   const tag=s.here.filter(([n,i])=>i===id&&n!==s.me).map(([n])=>s.person(n)?.nick).filter(Boolean).join(', ')
   if(a.children[1].textContent!==tag)a.children[1].textContent=tag
   const folded=e.fold.has(id)&&!e.mode?'+'+(s.under(id).length-1):''
   if(a.lastChild.textContent!==folded)a.lastChild.textContent=folded
  }
  e.newIds?.clear()
  e.highlight()
  if(first){first=false;e.fit()}else transform()
 }
 e.highlight=()=>{
  for(const [id,a] of nodes)a.classList.toggle('ed-current',id===e.sel)
  const code=JSON.stringify([e.sel,e.board,s.role,s.cannot(e.sel)])
  if(code!==tools.code){tools.code=code;tools.replaceChildren(...e.actions())}
  toolbar()
 }
 const fingers=new Map()
 let drag,last,hold,raf
 const point=ev=>{const r=stage.getBoundingClientRect();return {x:ev.clientX-r.left,y:ev.clientY-r.top}}
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 function cancel(){
  clearTimeout(hold);cancelAnimationFrame(raf)
  drag?.ghost?.remove();drag=null;fingers.clear()
  for(const a of nodes.values())a.removeAttribute('data-drop')
 }
 e.cancelDrag=cancel
 function pickup(){
  const {id}=drag
  if(e.mode||!id||id==='root'||e.block(id,'move'))return
  const ghost=el('div','ed-ghost card',s.view.get(id).text||s.view.get(id).emoji)
  stage.append(ghost);drag.ghost=ghost;drag.moved=true;e.showTools=false;e.manual?.()
  function track(){
   if(!drag?.ghost)return
   const {x,y}=drag.now,[w,h]=size()
   rect(ghost,x,y-35)
   X+=x<32?6:x>w-32?-6:0;Y+=y<32?6:y>h-32?-6:0;transform()
   let best=40,drop
   const down=['down','time'].includes(s.map.shape)
   for(const b of data.boxes.values()){
    if(b.id===id)continue
    const [u,v]=center(b),dx=x-u,dy=y-v
    const d=Math.hypot(Math.max(0,Math.abs(dx)-b.w*z/2),Math.max(0,Math.abs(dy)-b.h*z/2))
    if(d>=best)continue
    best=d
    const ratio=down?dx/(b.w*z):dy/(b.h*z)
    const order=b.depth&&Math.abs(ratio)>.32
    const key=ratio<0?'before':'after'
    drop={target:b.id,parent:order?b.node.parent:b.id,at:order?{[key]:b.id}:b.depth?{}:{side:dx<0?-1:1},kind:order?(down?'x':'y')+key:!b.depth&&(!s.map.shape||s.map.shape==='both')?(dx<0?'left':'right'):'in'}
   }
   if(drag.drop)nodes.get(drag.drop.target)?.removeAttribute('data-drop')
   if(drop)nodes.get(drop.target).dataset.drop=drop.kind
   drag.drop=drop;raf=requestAnimationFrame(track)
  }
  track()
 }
 stage.onpointerdown=ev=>{
  if(ev.button||ev.target.closest('.ed-tools,.ed-zoom,.ed-link,textarea,.ed-overlay'))return
  if(e.inline){if(!e.commit())return}
  ev.preventDefault()
  const a=ev.target.closest('.ed-node'),q=point(ev)
  stage.setPointerCapture(ev.pointerId);fingers.set(ev.pointerId,q)
  clearTimeout(hold)
  if(fingers.size>1){if(drag)drag.moved=true;return}
  drag={...q,now:q,id:a?.dataset.id,badge:ev.target.closest('.ed-fold'),touch:ev.pointerType!=='mouse',note:a&&q.x>a.getBoundingClientRect().right-32*z}
  if(drag.touch&&a&&s.editable)hold=setTimeout(()=>drag&&pickup(),380)
 }
 stage.onpointermove=ev=>{
  const prev=fingers.get(ev.pointerId)
  if(!prev||!drag)return
  const q=point(ev);fingers.set(ev.pointerId,q);drag.now=q
  if(fingers.size===2){
   const other=[...fingers.values()].find(p=>p!==q)
   scale(distance(q,other)/Math.max(1,distance(prev,other)),other.x,other.y);return
  }
  if(!drag.moved&&distance(q,drag)<6)return
  clearTimeout(hold)
  if(!drag.moved&&!drag.touch&&drag.id&&s.editable)pickup()
  drag.moved=true
  if(!drag.ghost&&!e.swipeMode){X+=q.x-prev.x;Y+=q.y-prev.y;e.manual?.();transform()}
 }
 stage.onpointercancel=cancel
 stage.oncontextmenu=ev=>ev.preventDefault() // 윈도 전자칠판은 꾹 누르면 오른쪽 단추 메뉴가 뜬다
 stage.onpointerup=ev=>{
  fingers.delete(ev.pointerId)
  if(!drag||fingers.size)return
  const {id,moved,drop,ghost,note,badge,x,now}=drag;cancel()
  if(ghost&&drop){e.fold.delete(drop.parent);s.move(id,drop.parent,drop.at);e.select(id);return}
  if(moved){if(e.swipeMode&&Math.abs(now.x-x)>65)e.step(x>now.x?1:-1);return}
  if(id&&badge){e.fold.delete(id);e.refresh();e.select(id);return}
  if(e.mode)return
  if(id&&note&&s.view.get(id)?.note)return e.note(id)
  const twice=last&&last.id===id&&performance.now()-last.t<320
  last=twice?null:{id,t:performance.now()}
  if(twice&&!id)e.fit(true)
  else if(twice&&s.editable&&id)e.edit(id)
  else e.select(id)
 }
 stage.onwheel=ev=>{ev.preventDefault();const {x,y}=point(ev);scale(Math.exp(-ev.deltaY*.0016),x,y)}
 let prevWidth=0
 e.resize=()=>{if(prevWidth!==stage.clientWidth){prevWidth=stage.clientWidth;e.turned=true;e.paint()}if(e.sel)e.reveal();else e.fit()}
}



