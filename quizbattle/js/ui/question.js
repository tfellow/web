import {app,$,$$,esc,tiles,picture,timer,button,fit,clueBox,showClues} from './shared.js'
import {types} from '../data.js'
// root: 문제를 그릴 곳. 깜짝 미션은 풀던 문제 위에 따로 그려요.
export function ask(q,label,send,solo=false,root=app){
 const on=(s,fn,event='click')=>{const el=$(s,root);if(el)el['on'+event]=fn}
 const each=(s,fn,event='click')=>$$(s,root).forEach((el,i)=>el['on'+event]=e=>fn(el,i,e))
 const s=q.slider
 let items=q.items?.slice()
 const control=q.options?`<div class="tiles">${tiles(q)}</div>`:q.items?`<div class="puzzle"></div>`:
 s?`<div class="slider"><strong id="value">${s.min}</strong><input aria-label="숫자 선택" type="range" value="${s.min}" min="${s.min}" max="${s.max}" step="${s.step}"><footer><b>${s.min}</b><b>${s.max}</b></footer></div>`:
 '<input id="typed" placeholder="정답을 입력해요" autocomplete="off" maxlength="240" required>'
 root.innerHTML=`<form class="answering kind-${q.type}"><header><div><strong>${label}</strong><p>${types[q.type]} ${q.points==='double'?' · 2배':''}</p></div><span class="connection end"></span>${solo?'':timer()}</header>
 <section class="prompt">${q.clues?clueBox(q):`<div class="fit">${esc(q.text||'칠판을 봐 주세요')}</div>`}${picture(q)}</section>
 ${solo&&q.clues?button('moreClue','','accent'):''}
 ${control}${q.options?'':'<button class="primary big">답 제출</button>'}</form>`
 let busy=false,clues=1
 async function submit(a){
   if(busy)return
   busy=true
   try{await send(a,clues)}finally{busy=false}
 }
 each('[data-answer]',(_,i)=>submit(i))
 on('form',e=>{e.preventDefault();if(q.options)return
   const a=items??(s?+$('input',root).value:$('#typed',root).value.trim())
   if(a!=='')submit(a)
 },'submit')
 if(solo&&q.clues){                          // 혼자 풀기: 힌트를 스스로 열어요
   const draw=()=>{
     showClues(q,clues)
     const b=$('#moreClue',root),left=q.clues.length-clues
     b.hidden=!left;b.textContent=`힌트 더 보기 (${left}개 남음)`
   }
   on('#moreClue',()=>{clues++;draw()});draw()
 }
 if(s)on('input',e=>$('#value',root).textContent=e.target.value,'input')
 if(items){
   // 순서 맞추기: 손가락(마우스)으로 끌면 카드가 따라오고, 놓은 자리로 들어가요. 두 카드를 차례로 눌러 바꾸거나 ▲▼로 옮겨도 돼요.
   const box=$('.puzzle',root),color=v=>q.items.indexOf(v)
   let selected=-1
   function draw(){
     box.innerHTML=items.map((v,i)=>`<div class="tile c${color(v)} ${selected===i?'selected':''}" data-idx="${i}"><b>${i+1}</b><span>${esc(v)}</span><span class="arrows"><button type="button" data-step="-1" aria-label="위로" ${i?'':'disabled'}>▲</button><button type="button" data-step="1" aria-label="아래로" ${i<items.length-1?'':'disabled'}>▼</button></span></div>`).join('')
     fit(root)
   }
   function move(i,j){if(i!==j)items.splice(j,0,items.splice(i,1)[0]);selected=-1;draw()}
   function pick(i){if(selected<0||selected===i){selected=selected===i?-1:i;draw()}else move(selected,i)}
   box.onclick=e=>{const b=e.target.closest('[data-step]');if(!b)return;const i=+b.closest('[data-idx]').dataset.idx;move(i,Math.max(0,Math.min(items.length-1,i+ +b.dataset.step)))}
   box.onpointerdown=e=>{
     const el=e.target.closest('[data-idx]')
     if(!el||e.target.closest('button')||e.button>0)return
     e.preventDefault()
     const from=+el.dataset.idx,rows=[...box.children],tops=rows.map(r=>r.getBoundingClientRect().top),pitch=rows.length>1?tops[1]-tops[0]:1,y0=e.clientY
     let to=from,moved=false
     try{el.setPointerCapture(e.pointerId)}catch{}
     el.classList.add('drag')
     el.onpointermove=ev=>{
       const dy=ev.clientY-y0
       if(Math.abs(dy)>8)moved=true
       if(!moved)return
       el.style.transform=`translateY(${dy}px)`
       to=Math.max(0,Math.min(rows.length-1,from+Math.round(dy/pitch)))
       rows.forEach((r,k)=>{if(k===from)return;r.style.transform=from<to&&k>from&&k<=to?`translateY(${-pitch}px)`:from>to&&k>=to&&k<from?`translateY(${pitch}px)`:''})
     }
     el.onpointerup=el.onpointercancel=ev=>{
       el.onpointermove=el.onpointerup=el.onpointercancel=null
       if(!moved)return pick(from)
       if(ev.type==='pointerup')move(from,to);else draw()
     }
   }
   draw()
 }
 fit(root)
}