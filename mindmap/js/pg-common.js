import {h,dialog,toast} from './ui.js'
import {call} from './api.js'
import * as draw from './draw.js'
import {TEMPLATES} from './templates.js'
export const teacher=document.body.hasAttribute('data-teacher')
export const ways={all:'우리 반 함께',group:'모둠',solo:'혼자'}
export const states={open:'진행 중',closed:'끝남',hidden:'숨김'}
export const valid=id=>/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id)
export const go=path=>location.hash='/'+path
export const mapPath=id=>'m/'+id
export const art=(key,w=80)=>h('img.pg-art',{src:'assets/pg-'+key+'.webp',alt:'',width:w,height:w})
export const row=(...x)=>h('div.row',{},...x)
export const bar=(title,...rest)=>h('div.row.pg-bar',h('h2.grow',title),...rest)
export const empty=text=>h('div.pg-empty',art('empty',96),text)
export const field=(label,input)=>h('label.pg-label',h('strong',label),input)
export const select=(label,items,value,onchange)=>h('select',{'aria-label':label,onchange:async e=>{try{await onchange?.(e)}catch(error){report(error)}}},items.map(([v,t])=>h('option',{value:v,selected:String(v)===String(value)},t)))
export const check=(label,value=false,onchange)=>h('label.pg-check',h('input',{type:'checkbox',checked:value,onchange:async e=>{try{await onchange?.(e)}catch(error){report(error)}}}),label)
export const homeLink=()=>link('홈','#/','plain','back')
export const link=(text,href,cls='',symbol)=>h('a.btn',{href,class:cls},symbol&&icon(symbol),text)
const paths={
 plus:'M5 12h14M12 5v14',back:'M20 12H4m7-7-7 7 7 7',next:'M4 12h16m-7-7 7 7-7 7',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 bin:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
 more:'M5 12h.4m6.4 0h.4m6.4 0h.4',
 board:'M2 4h20v13H2zM12 17v4m-5 0h10',
 qr:'M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h2v3h4m-6 3h1m5-7v1',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
 user:'M8 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4 21a8 7 0 0 1 16 0',
 edit:'M3 21l1-6L16 3q2-2 5 2l-1 2L9 19zM14 5l5 5',
 print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6z'
}
export function icon(key){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path')
 for(const [k,v] of Object.entries({width:21,height:21,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':2,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v)
 p.setAttribute('d',paths[key]);svg.append(p);return svg
}
export function report(e){
 if(e.code==='MM401')return location.reload()
 const d=document.querySelector('dialog[open]:last-of-type .dlg-body')
 const msg=e.code?e.message:'잠시 뒤 다시 해 주세요.'
 if(!e.code)console.error(e)
 if(!d)return toast(msg)
 d.querySelector('.pg-error')?.remove()
 d.append(h('p.pg-error',{role:'alert'},msg))
 d.lastChild.scrollIntoView({block:'nearest'})
}
export function btn(text,job,cls='',symbol){
 const b=h('button.btn',{type:'button',class:cls,onclick:async()=>{
  if(b.disabled||composing)return
  b.disabled=true
  try{await job(b)}catch(e){report(e)}finally{b.disabled=false}
 }},symbol&&icon(symbol),text)
 return b
}
export let composing=false
document.addEventListener('compositionstart',()=>composing=true)
document.addEventListener('compositionend',()=>composing=false)
export function enter(e,b){
 if(e.key==='Enter'&&!e.shiftKey&&!composing&&!e.isComposing&&e.keyCode!==229){e.preventDefault();b.click()}
}
export function poll(host,job,ms){
 let busy=false,told=false
 const timer=setInterval(async()=>{
  if(!host.isConnected)return clearInterval(timer)
  if(!document.hidden&&!busy&&!composing){
   busy=true
   try{await job();told=false}catch(e){if(e.code==='MM403'){clearInterval(timer);document.querySelector('dialog[open] .x')?.click();host.replaceChildren(homeLink(),empty(e.message))}else if(!told){told=true;report(e)}}
   finally{busy=false}
  }
 },ms)
}
export function styleOf(m){
 return {look:draw.LOOKS.find(x=>x.id===m.look)?.id||'paper',shape:draw.SHAPES.find(x=>x.id===m.shape)?.id||'both'}
}
export function paint(c,m,w=640,ht=400,seen=340){
 if(!m.nodes?.length)return c
 const nodes=m.nodes.filter(n=>/^[a-z0-9]{4,16}$/.test(n.id)).map(n=>({...n,color:Number.isInteger(n.color)&&n.color>=0&&n.color<=12?n.color:0}))
 draw.thumb(c,nodes,{...styleOf(m),fold:w>1500?new Set():undefined,width:w,height:ht,seen})
 return c
}
export const canvas=(m,...size)=>paint(h('canvas.pg-thumb',{'aria-label':m.title||m.en||'지도 미리보기'}),m,...size)
export function frames(){
 return dialog('틀 고르기',close=>{
  const tabs=row(),grid=h('div.pg-grid')
  function choose(g){
   for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.textContent===g))
   grid.replaceChildren(...TEMPLATES.filter(t=>t.group===g).map(t=>h('button.card.pg-frame',{onclick:()=>close(t)},canvas(t),h('strong',t.en),h('div',t.name),h('div.muted',t.about))))
  }
  for(const g of new Set(TEMPLATES.map(t=>t.group)))tabs.append(h('button.chip',{onclick:()=>choose(g)},g))
  choose(TEMPLATES[0].group)
  return h('div',tabs,grid)
 },{wide:true})
}
export function ordered(nodes){
 const byParent=new Map(),out=[],links=[]
 for(const n of nodes){
  if(n.link){links.push(n);continue}
  const k=n.parent||''
  if(!byParent.has(k))byParent.set(k,[])
  byParent.get(k).push(n)
 }
 out.push(...byParent.get('')||[])
 for(const n of out)out.push(...(byParent.get(n.id)||[]).sort((a,b)=>a.pos-b.pos))
 return out.concat(links)
}
export async function full(id){
 return ordered((await call('sync',{map:id,since:0,ops:[]})).nodes)
}
export async function previews(cards,slots){
 for(let i=0;i<cards.length;i+=60){
  if(!slots[i]?.isConnected)return
  const batch=cards.slice(i,i+60)
  const data=await call('peek',{ids:batch.map(m=>m.id)})
  batch.forEach((m,j)=>paint(slots[i+j],{...m,...data[m.id]}))
 }
}
export async function comment(m,refresh){
 const input=h('textarea',{maxLength:300,rows:4,value:m.comment||'','aria-label':'선생님 한마디'})
 await dialog('선생님 한마디',close=>h('div',h('p',m.title),input,btn('저장하기',async()=>{
  await call('teacher.map',{map:m.id,comment:input.value})
  close();toast('한마디를 저장했어요.');await refresh()
 },'navy')))
}