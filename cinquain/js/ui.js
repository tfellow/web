import {call,me,signInButton,signOut} from './api.js?v=2'
export {call}
export const main=document.querySelector('main'),nav=document.querySelector('nav')
export function el(tag,cls,...items){
 const n=document.createElement(tag)
 n.className=cls||''
 n.append(...items.flat(Infinity).filter(x=>x!=null&&x!==false))
 return n
}
export const box=(...x)=>el('div','row',...x),stack=(...x)=>el('div','stack',...x),h=x=>el('h2','',x),para=x=>el('p','',x)
export function img(src,alt=''){return Object.assign(el('img'),{src:'assets/'+src+'.webp',alt,loading:'lazy'})}
export const owl=i=>img('owl'+i,'안내자 모아')
let timer
export function say(msg){
 const t=document.querySelector('#toast')
 ;(document.querySelector('dialog[open]')||document.body).append(t)
 t.textContent=msg;clearTimeout(timer);timer=setTimeout(()=>t.textContent='',4000)
}
export function fail(e){say((e?.message||'로그인을 다시 시도해 주세요.')+(e?.code==='CQ409'?' 새로고침 후 다시 시도해요.':''))}
export function btn(label,act,cls=''){
 let b=el('button',cls,label)
 b.onclick=async e=>{
 if(b.ariaBusy==='true')return
 b.ariaBusy='true'
 try{await act(e)}catch(e){fail(e)}finally{b.ariaBusy='false'}
 }
 return b
}
export const link=(t,href,cls='')=>Object.assign(el('a',cls,t),{href})
export function field(label,value='',max=60,type='text'){
 let x=type==='area'?el('textarea'):Object.assign(el('input'),{type})
 return Object.assign(x,{value:value??'',maxLength:max,ariaLabel:label,placeholder:label})
}
export function select(label,items,v=0,act){
 let s=el('select','',items.map((t,i)=>new Option(t,i)))
 s.ariaLabel=label;s.value=v;s.onchange=()=>act?.(+s.value);return s
}
export function modal(...items){
 let d=el('dialog'),close=btn('닫기 ×',()=>d.close())
 d.append(close,...items);document.body.append(d)
 d.onclose=()=>{window.speechSynthesis?.cancel();document.body.append(document.querySelector('#toast'));d.remove()}
 d.showModal();return d
}
export function speak(p){
 let slow=Object.assign(el('input'),{type:'checkbox'})
 return box(btn('▷ 읽어 듣기',()=>{
 if(!window.speechSynthesis)return say('이 기기에서는 소리를 지원하지 않아요.')
 speechSynthesis.cancel()
 let u=new SpeechSynthesisUtterance(p.lines.join('. '));u.lang='en-US';u.rate=slow.checked?.63:.88;speechSynthesis.speak(u)
 }),el('label','',slow,' 천천히'))
}
export const themes=['dusk','white','winter','green','night','paper'],walls=['노을빛 회랑','하얀 전시실','겨울 정원','초록 온실','별빛 천문대','종이 공방']
export const arts='눈 놀이터|빗방울|바다|달밤|숲길|꽃밭|단풍|책상|카페|도시|운동장|음악|강아지|부엌|우주|색종이'.split('|')
export const frames=['참나무','흰 액자','황동','종이테이프','즉석 사진','테두리 없이'],fonts=['Lora','Roboto Slab','Special Elite','Patrick Hand','Nunito','Playfair Display','Caveat','Cormorant Garamond'],inks=['#252e36','#17493c','#732e26','#243861'],aligns=['다이아몬드','왼쪽','계단']
// 그림마다 어울리는 [글자색, 테두리 빛]. 어두운 그림은 밝은 글자 + 어두운 테두리 (2026-12-22 선생님 요청)
export const palette=[['#7a2a24','#fffaf2'],['#fff3d6','#2b2418'],['#10364a','#fff1dc'],['#ffe7a3','#10233a'],['#2f3d12','#fff6d8'],['#6b1f45','#fffaf0'],['#6e1a10','#fff4dc'],['#3b2110','#fff3d4'],['#4a2c1a','#fff8e8'],['#2a2350','#fff0dc'],['#1f3b17','#fbfbef'],['#4a1d0e','#fff3df'],['#173c42','#fff6e6'],['#5a2410','#fff4e2'],['#fff4c7','#0b2530'],['#1f4a40','#fffbef']]
export const boxes=['없음','아주 옅게','옅게','보통','진하게'],alphas=[0,.25,.45,.65,.88]
export const rgba=(hex,a)=>'rgba('+[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)).join(',')+','+a+')'
export function look(s){let [fill,halo]=s.ink===4?palette[s.art]:[inks[s.ink],'#fffaf0'];return {fill,halo,glow:rgba(halo,.6),alpha:alphas[s.box]}}
export function clean(p){
 let s=p.style||{},out={beats:{}},seed=Array.from(p.id||'').reduce((a,c)=>a+c.charCodeAt(0),0)
 for(let [key,list] of Object.entries({art:arts,frame:frames,font:fonts,ink:Array(5),align:aligns,box:alphas,topic:Array(20)})){
 let v=s[key];out[key]=Number.isInteger(v)&&v>=0&&v<list.length?v:key==='art'||key==='frame'?seed%list.length:0
 }
 for(let [w,v] of Object.entries(s.beats||{}).slice(0,100))if(/^[a-z’'-]{1,60}$/.test(w)&&Number.isInteger(v)&&v>0&&v<=30)out.beats[w]=v
 return out
}
export const scales=[1,1,.99,1.16,1,1,1.23,1.14]
export function picture(p,nick='',big=false){
 let s=clean(p),panel=el('div','verse align'+s.align,p.lines.map((l,i)=>{
 let line=el('div','',l||'·');line.style.setProperty('--i',i);return line
 }))
 let c=look(s);panel.style.color=c.fill;panel.style.setProperty('--halo',c.halo);panel.style.setProperty('--glow',c.glow)
 if(c.alpha){panel.classList.add('boxed');panel.style.background=rgba(c.halo,c.alpha);panel.style.setProperty('--blur',s.box+'px')}
 panel.style.fontFamily='"'+fonts[s.font]+'", '+(['Georgia','Rockwell','monospace','Comic Sans MS','Arial','Palatino Linotype','Trebuchet MS','Times New Roman'][s.font])+', serif'
 panel.style.setProperty('--scale',scales[s.font]);let art=img('a'+s.art+(big?'':'s'));if(big)art.loading='eager'
 let frame=el('div','frame f'+s.frame,art,panel)
 let fig=el('figure','',frame,el('figcaption','',p.title||p.lines[0]||'나의 첫 시',nick&&el('small','',face(nick),nick)))
 return fig
}
// 시인의 캐릭터 얼굴 (MY Planet). 캐릭터가 없으면 기본 교복 아바타가 나와요
function face(nick){let x=el('mv-face');x.setAttribute('quiet','');x.setAttribute('nick',nick);x.style.fontSize='1.5em';return x}
export const states={draft:'쓰는 중',wait:'확인 중',ok:'전시 중',back:'다시 다듬기'}
export function empty(t){return box(owl(5),para(t))}
export function entrance(slot){return el('section','hero',stack(el('b','','MY Cinquain'),el('h1','','다섯 줄 영시 전시관'),para('영어 낱말을 골라 나만의 시를 쓰고 작은 미술관에 걸어 봐요.'),slot),img('door','노을빛 미술관으로 초대하는 부엉이 모아'))}
export let user
export const prefix=()=>'cq.draft.'+user.email+'.'
export async function boot(teacher,draw){
 async function route(){
 let hash=location.hash
 document.querySelectorAll('dialog').forEach(d=>d.close());window.speechSynthesis?.cancel()
 window.onkeydown=null;window.onbeforeprint=null
 try{
 let u=await me()
 if(hash!==location.hash)return
 user=u
 if(!u){
 let slot=stack();main.replaceChildren(entrance(slot));nav.replaceChildren(link('사용 안내','guide.html'));try{await signInButton(slot,fail)}catch{slot.replaceChildren(btn('Google 로그인 다시 시도',()=>location.reload()))}return
 }
 if(teacher&&!u.teacher)return main.replaceChildren(para('선생님만 들어갈 수 있어요.'))
 nav.replaceChildren(...(teacher?[link('전시회 목록','#'),link('학생 화면','./')]:[link('시 쓰기','#write'),link('내 시집','#book'),link('전시관','#gallery')]),link('사용 안내','guide.html'),...(u.teacher&&!teacher?[link('선생님','teacher.html')]:[]),btn('로그아웃',async()=>{
 await signOut();Object.keys(localStorage).filter(k=>k.startsWith(prefix())).forEach(k=>localStorage.removeItem(k));location.replace(location.pathname)
 },'plain'))
 let result=await draw(...hash.slice(1).split('/'))
 if(hash===location.hash){main.replaceChildren(result);window.scrollTo(0,0)}
 }catch(e){fail(e);main.replaceChildren(btn('다시 열기',route))}
 }
 window.onhashchange=route;await route()
}
