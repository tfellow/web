import {app,$,$$,esc,tiles,picture,timer,button,on,each,fit} from './shared.js'
import {types} from '../data.js'
export function ask(q,label,send,solo=false){
 const s=q.slider
 let items=q.items?.slice()
 const control=q.options?`<div class="tiles">${tiles(q)}</div>`:q.items?`<div class="puzzle"></div>`:
 s?`<div class="slider"><strong id="value">${s.min}</strong><input aria-label="숫자 선택" type="range" value="${s.min}" min="${s.min}" max="${s.max}" step="${s.step}"><footer><b>${s.min}</b><b>${s.max}</b></footer></div>`:
 '<input id="typed" placeholder="정답을 입력해요" autocomplete="off" maxlength="240" required>'
 app.innerHTML=`<form class="answering kind-${q.type}"><header><div><strong>${label}</strong><p>${types[q.type]} ${q.points==='double'?' · 2배':''}</p></div><span class="connection end"></span>${solo?'':timer()}</header>
 <section class="prompt"><div class="fit">${esc(q.text||'칠판을 봐 주세요')}</div>${picture(q)}</section>
 ${control}${q.options?'':'<button class="primary big">답 제출</button>'}</form>`
 let busy=false
 async function submit(a){
   if(busy)return
   busy=true
   try{await send(a)}finally{busy=false}
 }
 each('[data-answer]',(_,i)=>submit(i))
 on('form',e=>{e.preventDefault();if(q.options)return
   const a=items??(s?+$('input').value:$('#typed').value.trim())
   if(a!=='')submit(a)
 },'submit')
 if(s)on('input',e=>$('#value').textContent=e.target.value,'input')
 if(items){
   let selected=-1
   function draw(){
     $('.puzzle').innerHTML=items.map((v,i)=>`<button type="button" class="tile c${i} ${selected===i?'selected':''}" data-idx="${i}"><b>${i+1}</b><span>${esc(v)}</span><small>☰</small></button>`).join('')
     each('[data-idx]',(el,i,e)=>{
       el.setPointerCapture(e.pointerId);el.classList.add('drag')
       el.onpointermove=ev=>{
         const over=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-idx]')
         $$('[data-idx]').forEach(b=>b.classList.toggle('over',over===b))
       }
       el.onpointerup=ev=>{
         const target=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-idx]')
         if(target&&+target.dataset.idx!==i)move(i,+target.dataset.idx)
         else pick(i)
       }
       el.onpointercancel=draw
     },'pointerdown')
     each('[data-idx]',(_,i,e)=>{if(!e.detail)pick(i)})
     fit()
   }
   function move(i,j){items.splice(j,0,items.splice(i,1)[0]);selected=-1;draw()}
   function pick(i){if(selected<0){selected=i;draw()}else move(selected,i)}
   draw()
 }
 fit()
}