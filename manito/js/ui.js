export const $=s=>document.querySelector(s)
export const main=$('main'),nav=$('nav'),dialog=$('dialog')
export const motto='나는 마니띠를 몰래 챙기고,\n나의 마니또는 나를 몰래 챙겨요.'
const paths={
 mail:'M2 5h20v14H2z M2 5l10 8 10-8 M2 19l7-8m13 8-7-8',
 arrow:'M4 12h16m-7-7 7 7-7 7',close:'M5 5l14 14M19 5 5 19',
 help:'M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17v.1 M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
 sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8m3-11q7 7 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3z M16 10l5 5m0-5-5 5',
 person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 6 0 0 1 16 0v2z',
 heart:'M12 21C-9 8 8-1 12 7c4-8 21 1 0 14Z',
 star:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 check:'M3 13l6 6L21 5',write:'M4 16 17 3l4 4-13 13-5 1zM14 6l4 4M13 21h8',
 board:'M2 4h20v13H2zM12 17v5m-6 0h12',print:'M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v7H6z',
 exit:'M10 4H3v16h7M8 12h13m-5-5 5 5-5 5',
 save:'M3 15v6h18v-6M12 2v14m-6-6 6 6 6-6',send:'M2 9l20-7-7 20-4-9zM11 13 22 2',
 eye:'M1 12Q12-4 23 12 12 28 1 12ZM16 12a4 4 0 1 0-8 0 4 4 0 1 0 8 0'
}
export function icon(name){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true')
 const p=document.createElementNS(svg.namespaceURI,'path')
 p.setAttribute('d',paths[name]);svg.append(p);return svg
}
export function h(tag,attrs,...children){
 const e=document.createElement(tag)
 if(typeof attrs==='string')e.className=attrs
 else for(const [k,v] of Object.entries(attrs||{})){
   if(k.startsWith('on'))e.addEventListener(k.slice(2),v)
   else if(v!=null&&v!==false)e.setAttribute(k,v===true?'':v)
 }
 for(const c of children.flat(Infinity))if(c!=null&&c!==false){
   if(c instanceof Node)e.append(c)
   else{const t=document.createTextNode('');t.textContent=String(c);e.append(t)}
 }
 return e
}
export const div=(cls,...c)=>h('div',cls,...c),p=(...c)=>h('p','',...c),title=t=>h('h1','',t),sub=t=>h('h2','',t)
export const row=(...c)=>div('row',...c),stack=(...c)=>div('stack',...c),paper=(...c)=>h('section','paper stack',...c)
export const small=(...c)=>h('small','',...c),tag=t=>h('span','tag',t)
export const link=(href,label,i)=>h('a',{href},i&&icon(i),label)
export const btn=(label,fn,cls='',i)=>h('button',{type:'button',class:cls,onclick:e=>run(fn,e.currentTarget)},i&&icon(i),label)
export const go=(label,fn,i)=>btn(label,fn,'primary',i)
export const field=(label,control)=>h('label','field',label,control)
export const input=(name,value='',attrs={})=>h('input',{name,value,autocomplete:'off',required:true,...attrs})
export const area=(name,value='',attrs={})=>h('textarea',{name,required:true,rows:5,...attrs},value)
export function select(name,items,value){
 return h('select',{name,required:true},items.map(item=>{
   const [id,text]=Array.isArray(item)?item:[item,item]
   return h('option',{value:id,selected:id===value},text)
 }))
}
export function form(fn,label,...c){
 return h('form',{class:'stack',onsubmit:e=>{
   e.preventDefault()
   const f=e.currentTarget
   const data=Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,k.startsWith('password')?v:v.trim()]))
   run(()=>fn(data,f),f.querySelector('[type=submit]'))
 }},...c,h('button',{type:'submit',class:'primary'},label,icon('arrow')))
}
export function download(url,name){
 const a=h('a',{href:url,download:name});a.click()
}
let timeout
export function toast(text){
 const el=$('aside');clearTimeout(timeout);el.replaceChildren(text)
 timeout=setTimeout(()=>el.replaceChildren(),3200)
}
let expire
export function onExpire(fn){expire=fn}
export async function run(fn,control){
 if(control?.dataset.busy)return
 if(control)control.closest('dialog,body')?.querySelector(':scope > .error')?.remove()
 if(control)control.dataset.busy='true'
 try{await fn(control)}catch(err){
   if(err.code==='expired'&&expire){close();await expire();toast(err.message);return}
   const retry=err.code==='offline'||err instanceof TypeError||err.name==='NetworkError'
   const msg=h('div',{role:'alert',class:'error'},err.message||'잠시 뒤 다시 시도해 주세요.',retry&&btn('다시 시도',()=>{msg.remove();return run(fn,control)}),btn('닫기',()=>msg.remove(),'bare'))
   const parent=dialog.open?dialog:document.body
   parent.querySelector(':scope > .error')?.remove();parent.append(msg)
 }finally{if(control)delete control.dataset.busy}
}
export function mount(...nodes){
 const scroll=scrollY,focus=document.activeElement
 const i=[...main.querySelectorAll('button,input,select,a,textarea,summary')].indexOf(focus)
 const opened=[...main.querySelectorAll('details[open]')].map(x=>x.id)
 main.replaceChildren(...nodes.filter(Boolean))
 for(const d of main.querySelectorAll('details'))d.open=opened.includes(d.id)
 if(i>=0){
   const next=main.querySelectorAll('button,input,select,a,textarea,summary')[i]
   if(next?.textContent===focus.textContent)next.focus({preventScroll:true})
   else main.focus({preventScroll:true})
 }
 scrollTo(0,scroll)
}
export function modal(label,...children){
 dialog.replaceChildren(row(sub(label),btn('닫기',close,'bare end','close')),...children)
 dialog.setAttribute('aria-label',label)
 if(!dialog.open)dialog.showModal()
}
export function close(){dialog.close();dialog.replaceChildren()}
export const confirmAction=(label,msg,fn)=>modal(label,p(msg),go(label,fn,'check'))
export const owl=()=>div('owl')
export const empty=msg=>div('empty',owl(),p(msg))
export const stamp=()=>div('stamp',owl())
export const eyebrow=t=>div('eyebrow',t)
export function mission(m){
 return m?stack(row(tag(m.kind),small(m.day)),h('strong','mission',m.en?m.text.replace(' '+m.en,''):m.text),m.en&&div('english',h('b','',m.en),p(m.ko))):p('오늘은 쉬는 날이에요.')
}
export function meter({value,goal}){
 const pct=Math.floor(value/goal*100)
 const fill=div('fill');fill.style.width=Math.min(100,pct)+'%'
 return div('meter'+(value>=goal?' full':''),row(icon('heart'),'우리 반 온도',small(value+' / '+goal),h('b','end',pct+'%')),div('track',fill),value>=goal&&div('spark','✦  우리 반의 마음이 밤하늘을 밝혔어요!  ✦',fireworks()))
}
export function fireworks(){
 const e=div('fireworks')
 for(let i=0;i<44;i++){
   const s=h('i');s.style.cssText='left:'+Math.random()*100+'%;animation-delay:'+Math.random()*1.7+'s;--drift:'+(Math.random()*180-90)+'px'
   e.append(s)
 }
 return e
}
export const wait=ms=>new Promise(r=>setTimeout(r,matchMedia('(prefers-reduced-motion: reduce)').matches?10:ms))
let sound=false,ctx
export function chime(notes=[523,659,784,1046]){
 if(!sound)return
 ctx??=new AudioContext()
 notes.forEach((hz,i)=>{
  const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.13
  o.frequency.value=hz;g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.0001,t+.65)
  o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.7)
 })
}
export function header(...c){
 const audio=btn('',()=>{sound=!sound;setSound();chime()},'bare')
 function setSound(){audio.replaceChildren(icon(sound?'sound':'mute'));audio.title=sound?'소리 끄기':'소리 켜기';audio.setAttribute('aria-label',audio.title)}
 setSound();nav.replaceChildren(audio,...c.filter(Boolean))
}
export function watch(fn){
 const refresh=()=>{if(!document.hidden)run(fn)}
 setInterval(refresh,20000)
 document.addEventListener('visibilitychange',refresh)
 window.addEventListener('storage',e=>{if(e.key?.startsWith('my-manito:'))refresh()})
}
