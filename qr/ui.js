import {esc} from './art.js?v=1'
const paths={
 make:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h4v4h-4m-3-2v2m7-7v.1',
 hunt:'M3 13V9q0-5 5-5h8q5 0 5 5v4M3 11h7m4 0h7v9H3v-9m7-1h4v5h-4zM7 5v6m10-6v6M7 15v5m10-5v5',
 scan:'M3 8V4q0-1 1-1h4m8 0h4q1 0 1 1v4m0 8v4q0 1-1 1h-4m-8 0H4q-1 0-1-1v-4M2 12h20M8 8h8M8 16h8',
 moon:'M20.9 14A9 9 0 0 1 10 3.1 9 9 0 1 0 20.9 14Z',
 sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0a5 5 0 1 1 10 0',
 menu:'M3 5h18M3 12h18M3 19h18',
 url:'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
 text:'M4 7V4h16v3M12 4v16M8 20h8',
 wifi:'M2 8q10-9 20 0M5 12q7-6 14 0m-11 4q4-4 8 0m-4 3v1',
 contact:'M5 3h15v18H5zM3 7h3m-3 5h3m-3 5h3m9-8a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0M9 17q3.5-6 7 0',
 phone:'M3 4l4-1 3 5-2 3q1 3 5 5l3-2 5 3-1 4Q5 21 3 4Z',
 sms:'M3 7Q3 4 6 4h12q3 0 3 3v8q0 3-3 3h-9l-6 3ZM8 10h8m-8 4h5',
 email:'M2 5h20v14H2zM3 6l9 7 9-7',
 plus:'M4 12h16M12 4v16',close:'M6 6l12 12M18 6 6 18',check:'M4 12l6 6L21 6',
 batch:'M3 4h18v16H3zM3 9h18M3 14h18M10 9v11',
 apps:'M9 9a3 3 0 1 1-6-6h6zM15 9V3h6a3 3 0 1 1-6 6ZM3 15h6v6H3zM15 15h6v6h-6z',
 print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
 select:'M9 3H5Q3 3 3 5v14q0 2 2 2h14q2 0 2-2v-7M8 11l4 4 9-11',
 save:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
 copy:'M9 8h12v13H9zM15 5V3H3v13h3',more:'M5 12h.4m6.4 0h.4m6.4 0h.4',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 paint:'M21 11a9 9 0 1 0-9 10q4 0 2-4t3-3q4 0 4-3ZM7 12h.5M10 8h.5M15 8h.5',
 left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',
 trash:'M3 6h18M9 6V3h6v3m4 0-1 15H6L5 6m5 4v7m4-7v7',
 edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
 folder:'M3 5h7l2 3h9v12H3z',camera:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0a4 4 0 1 1 8 0',
 file:'M5 3h9l5 5v13H5zM14 3v6h5M9 14h6m-6 3h4',
 arrow:'M20 5v10H4m6-6-6 6 6 6',lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 5v2',
 drag:'M8 5h.1M16 5h.1M8 12h.1m7.9 0h.1M8 19h.1m7.9 0h.1',
 spark:'M10 3Q10 12 2 13Q10 14 10 22Q11 14 19 13Q11 12 10 3ZM19 2v6m-3-3h6'
}
export const icon=k=>paths[k]?`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path stroke-width="${['more','drag'].includes(k)?3.4:1.85}" d="${paths[k]}"/></svg>`:''
export const $=(selector,root=document)=>root.querySelector(selector)
export const all=(selector,root=document)=>[...root.querySelectorAll(selector)]
export function btn(act,label,ico='',cls='',extra=''){
 return `<button type="button" data-act="${act}" class="${cls}" ${extra}>${icon(ico)}${label}</button>`
}
export const ib=(act,title,ico=act)=>btn(act,'',ico,'square',`aria-label="${esc(title)}" title="${esc(title)}"`)
export function field(name,label,value='',extra='',multi=false){
 return `<label class="field">${label}${multi?`<textarea name="${name}" ${extra}>${esc(value)}</textarea>`:`<input name="${name}" value="${esc(value)}" ${extra}>`}</label>`
}
export const tick=(name,label,checked=false)=>`<label class="tick"><input type="checkbox" name="${name}" ${checked?'checked':''}>${label}</label>`
export const pick=(name,label,values,value)=>`<label class="field">${label}<select name="${name}">${Object.entries(values).map(([v,s])=>`<option value="${esc(v)}" ${v==value?'selected':''}>${esc(s)}</option>`).join('')}</select></label>`
export function onActions(el,fn){
 el.addEventListener('click',e=>{
   const b=e.target.closest('button[data-act]')
   if(b&&!b.disabled)Promise.resolve().then(()=>fn(b.dataset.act,b,e)).catch(err=>notice(err.message))
 })
}
let timer
export function notice(msg,undo){
 const el=$('#toast')
 clearTimeout(timer)
 el.textContent=msg
 if(undo){
   el.insertAdjacentHTML('beforeend',btn('undo','되돌리기'))
   $('button',el).onclick=()=>{el.hidden=true;undo()}
 }
 ;(all('dialog[open]').at(-1)||document.body).append(el)
 el.hidden=false
 timer=setTimeout(()=>el.hidden=true,undo?7000:4500)
}
export function modal(title,body,cls=''){
 const d=document.createElement('dialog')
 d.className=cls
 d.setAttribute('aria-label',title)
 d.innerHTML=`<div class="dialog-head"><h2>${esc(title)}</h2>${ib('close','닫기')}</div><section>${body}</section>`
 document.body.append(d)
 const trigger=document.activeElement
 $('[data-act=close]',d).onclick=()=>d.close()
 d.addEventListener('click',e=>{
   if(e.target!==d)return
   const r=d.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
 })
 d.addEventListener('close',()=>{
   if($('#toast',d))document.body.append($('#toast',d))
   d.remove()
   if(trigger?.isConnected)trigger.focus({preventScroll:true})
   else if(!$('dialog[open]'))$('#main input, #main button')?.focus({preventScroll:true})
 })
 d.showModal()
 return d
}
export function ask(title,description,ok,fn,danger=false){
 const d=modal(title,`<p>${esc(description)}</p><div class="row end">${btn('cancel','취소')}${btn('ok',ok,'',danger?'danger':'primary')}</div>`)
 onActions(d,a=>{d.close();if(a==='ok')return fn()})
}
export function readFile(file){
 return new Promise((resolve,reject)=>{
   const r=new FileReader()
   r.onload=()=>resolve(r.result)
   r.onerror=()=>reject(Error('그림을 읽지 못했어요.'))
   r.readAsDataURL(file)
 })
}
export async function imageOf(file,max=1800){
 if(!file||!/^image\/(png|jpeg|webp|gif|bmp)$/.test(file.type))throw Error('PNG, JPG, WebP 그림을 골라 주세요.')
 const img=new Image()
 img.src=await readFile(file)
 await img.decode()
 const scale=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas')
 c.width=Math.max(1,Math.round(img.width*scale))
 c.height=Math.max(1,Math.round(img.height*scale))
 c.getContext('2d').drawImage(img,0,0,c.width,c.height)
 return c
}
