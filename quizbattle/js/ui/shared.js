import * as api from '../api.js'
import * as audio from '../audio/engine.js'
import {worth} from '../game/hint.js'
export const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)],app=$('#app')
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
// 닉네임(최대 12글자)을 좁은 칸에 넣기: 길면 두 줄로 나누고, 칸 너비에 맞게 글자를 줄여요 (css/theme.css 의 nk-box)
export function nickBox(v){
 const c=[...String(v||'학생')],n=c.length
 let at=0
 if(n>6){
   at=Math.ceil(n/2)
   const gaps=c.map((x,i)=>x===' '?i:-1).filter(i=>i>0&&Math.max(i,n-i-1)<=at+2)
   if(gaps.length)at=gaps.sort((a,b)=>Math.max(a,n-a)-Math.max(b,n-b))[0]
 }
 const a=c.slice(0,at||n).join('').trim(),b=at?c.slice(at).join('').trim():''
 return `<nk-box><nk-t style="--n:${Math.max([...a].length,[...b].length,3)}">${esc(a)}${b?'<br>'+esc(b):''}</nk-t></nk-box>`
}
export const fmt=n=>Math.round(n||0).toLocaleString('ko-KR')
export const date=v=>v?new Date(v).toLocaleDateString('ko-KR'):'아직 없음'
export const options=(obj,val)=>Object.entries(obj).map(([k,v])=>`<option value="${esc(k)}" ${String(val)===k?'selected':''}>${esc(v)}</option>`).join('')
export const button=(id,t,c='')=>`<button type="button" id="${id}" class="${c}">${t}</button>`
export const on=(s,fn,event='click')=>{const el=$(s);if(el)el['on'+event]=fn}
export function each(s,fn,event='click'){$$(s).forEach((el,i)=>el['on'+event]=e=>fn(el,i,e))}
export function pop(html,cls=''){
 const d=document.createElement('dialog')
 d.className=cls;d.innerHTML=`<button class="close" aria-label="닫기">×</button>${html}`
 d.querySelector('button').onclick=()=>d.close()
 document.body.append(d);d.showModal();d.onclose=()=>d.remove()
 return d
}
export function toast(t){
 $('.toast')?.remove()
 const el=document.createElement('div')
 el.className='toast';el.textContent=t;el.setAttribute('role','status')
 ;(document.querySelector('dialog[open]:last-of-type')||document.body).append(el)
 setTimeout(()=>el.remove(),3400)
}
window.addEventListener('unhandledrejection',e=>{if(e.reason instanceof Error&&!(e.reason instanceof TypeError||e.reason instanceof ReferenceError)){toast(e.reason.message);e.preventDefault()}})
export const logo=`<span class="logo"><svg viewBox="0 0 48 48" width="40" aria-hidden="true"><path fill="#bba5ff" d="M2 19 34 3l-9 12 21-3-31 33 5-18-17 3 10-11Z"/><path fill="#ffdb70" d="m6 16 29-14-11 17 18-6-26 27 6-17-17 4 10-11Z"/></svg><span>MY Quiz Battle<small>퀴즈 배틀</small></span></span>`
export const brand=`<a class="brand" href="./index.html">MYeVerse</a>`
export const connect=()=>'<span class="connection"></span>'
let status='online'
function statusIcon(){
 for(const el of $$('.connection')){
   el.classList.toggle('lost',status!=='online');el.textContent=status==='online'?'':'⚠'
   el.onclick=()=>{if(status!=='online')toast('연결이 끊겼어요. 다시 연결 중…')}
 }
}
new MutationObserver(()=>{if(status!=='online'&&$('.connection:not(.lost)'))statusIcon()}).observe(app,{childList:true,subtree:true})
export const sim=detail=>{if(api.isMock)document.dispatchEvent(new CustomEvent('qb-sim',{detail}))}
export function count(el,value){
 if(!el)return
 const start=performance.now()
 function frame(t){const f=Math.min(1,(t-start)/740);el.textContent=fmt(value*(1-(1-f)**3));if(f<1&&el.isConnected)requestAnimationFrame(frame)}
 requestAnimationFrame(frame)
}
export function confetti(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const layer=document.createElement('div');layer.className='confetti'
 layer.innerHTML=Array.from({length:95},(_,i)=>`<i style="left:${Math.random()*100}%;background:hsl(${i*47} 95% 72%);animation-delay:${Math.random()*1.1}s;animation-duration:${1.8+Math.random()*2}s"></i>`).join('')
 document.body.append(layer);setTimeout(()=>layer.remove(),5100)
}
export const mascot=`<svg class="mascot" viewBox="0 0 260 210" aria-hidden="true">
<defs><linearGradient id="shell" x2=".3" y2="1"><stop stop-color="white"/><stop offset="1" stop-color="#bca5ff"/></linearGradient><linearGradient id="face" x2="0" y2="1"><stop stop-color="#403380"/><stop offset="1" stop-color="#170d42"/></linearGradient></defs>
<g fill="#ffdf73"><path d="m30 70 5 13 13 5-13 5-5 13-5-13-13-5 13-5zm178-50 4 11 11 4-11 4-4 11-4-11-11-4 11-4zM53 16l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/></g>
<g transform="rotate(-10 130 100)" stroke="#241652" stroke-width="5" fill="url(#shell)">
<path d="M121 51V25"/><circle cx="121" cy="20" r="10" fill="#ffca51"/>
<ellipse cx="83" cy="180" rx="23" ry="14"/><ellipse cx="163" cy="180" rx="23" ry="14"/>
<rect x="73" y="105" width="103" height="74" rx="36"/><ellipse transform="rotate(45 56 145)" cx="56" cy="145" rx="16" ry="27"/>
<ellipse transform="rotate(28 202 127)" cx="202" cy="127" rx="16" ry="30"/>
<rect x="39" y="44" width="168" height="100" rx="47"/><rect x="55" y="59" width="136" height="72" rx="35" fill="url(#face)"/>
<g stroke="#6dfff6" stroke-width="9" stroke-linecap="round"><path d="M91 87v12m63-12v12"/><path d="M113 104q10 12 20 0" fill="none" stroke-width="5"/></g>
<path d="m128 143-15 15h10l-4 12 17-16h-10z" stroke="#794ee8" stroke-width="2" fill="#fff186"/></g></svg>`
export async function login(teacher){
 const {user}=await api.init()
 await api.onConnection(s=>{status=s;statusIcon()})
 if(user&&!!user.isTeacher===teacher)return user
 app.innerHTML=`<section class="intro"><header class="row">${brand}${connect()}</header><div class="hero">
 ${mascot}<div class="eyebrow">${teacher?'교사 라운지':'실시간 영어 퀴즈'}</div>
 <h1>MY Quiz <em>Battle</em></h1><h2>퀴즈 배틀</h2>
 <p>${teacher?'퀴즈를 고르고 우리 반 대결을 시작하세요.':'친구들과 함께 퀴즈에 도전해요!'}</p>
 ${button('login',user?'계정 바꾸기':teacher?'교사 로그인':'학생 로그인','primary big')}
 <a href="guide.html">학생용 설명서 ↗</a></div></section>`
 on('#login',async()=>{await api.signIn();location.reload()})
 return null
}
export async function logout(){await api.signOut();location.href=location.pathname}
export function tiles(q,show=false){
 return q.options?.map((o,i)=>`<button class="tile c${i} ${show?(o.correct?'correct':'muted'):''}" data-answer="${i}"><span>${esc(o.text)}</span></button>`).join('')||''
}
export const clueBox=q=>`<div class="clueBox"><p><b>${esc(q.text)}</b> <em class="worth"></em></p>${q.clues.some(Boolean)?`<ol class="${q.clues.some(c=>c.length>50)?'long':''}">${q.clues.map((_,i)=>`<li><i>${i+1}</i><span></span></li>`).join('')}</ol>`:'<h2>칠판의 힌트를 봐 주세요</h2>'}</div>`
// 열린 힌트만 화면에 적고, 새로 열렸으면 true
export function showClues(q,n){
 const el=$('.clueBox')
 if(!el||+el.dataset.n===n)return false
 el.dataset.n=n
 $('.worth',el).textContent=q.points==='none'?'점수 없음':'지금 '+fmt(worth(q,n)*(q.points==='double'?2:1))+'점'
 $$('li',el).forEach((li,i)=>{li.className=i<n?(i===n-1?'open now':'open'):'';li.lastChild.textContent=i<n?q.clues[i]:''})
 $('.now',el)?.scrollIntoView({block:'nearest'})
 return true
}
export const picture=q=>q.image?`<img class="photo" src="${esc(q.image)}" alt="문제 그림">`:''
export const timer=(id='timer')=>`<strong id="${id}" class="timer"></strong>`
export function tick(el,left,limit){
 const n=Math.max(0,Math.ceil(left/1000))
 el.textContent=n;el.classList.toggle('urgent',n<=5);el.style.setProperty('--time',Math.max(0,left/limit/10)+'%')
 return n
}
export function fit(root=document){
 for(const el of $$('.fit,.tile span',root)){
   el.style.fontSize=''
   let f=parseFloat(getComputedStyle(el).fontSize)
   while(f>13&&(el.scrollHeight>el.clientHeight+2||el.scrollWidth>el.clientWidth+2)){el.style.fontSize=(f-=1)+'px'}
 }
}
window.addEventListener('resize',()=>fit())