import {render,esc,themes} from './art.js?v=1'
import {parse,kinds,urlFor} from './payload.js?v=1'
import {example} from './treasure.js?v=1'
import {scan} from './reader.js?v=1'
import {$,all,btn,ib,field,tick,pick,onActions,modal,notice,imageOf,icon} from './ui.js?v=1'

const title=c=>(c.p.no?c.p.no+'번 · ':'')+(c.title||kinds[c.kind])
const address=c=>c.kind==='url'?c.value:''
export function present(c,group){
 let index=group.indexOf(c),bw=false,lock
 const d=modal('크게 보기',`<div class="stage"></div>${ib('prev','이전','left')}${ib('next','다음','right')}
 <div class="stagebar">${btn('bw','또렷한 흑백으로','make','outline')}<span></span></div>`,'present')
 const draw=()=>{
   const item=group[index]
   $('.stage',d).innerHTML=`<h2>${esc(title(item))}</h2>${render(item,bw?themes[0]:item.style).svg}<p>${esc(address(item))}</p>`
   $('.stagebar span',d).textContent=(index+1)+' / '+group.length
   $('[data-act=bw]',d).textContent=bw?'꾸민 모양으로':'또렷한 흑백으로'
 }
 const step=amount=>{index=(index+group.length+amount)%group.length;draw()}
 onActions(d,a=>{
   if(a==='bw'){bw=!bw;draw()}
   if(a==='prev'||a==='next')step(a==='prev'?-1:1)
 })
 d.onkeydown=e=>{
   const way={ArrowLeft:-1,ArrowUp:-1,PageUp:-1,ArrowRight:1,ArrowDown:1,PageDown:1}[e.key]
   if(way){e.preventDefault();step(way)}
   if(e.key==='Escape')d.close()
 }
 const root=document.documentElement
 let entered=false
 const changed=()=>{if(entered&&!document.fullscreenElement)d.close()}
 document.addEventListener('fullscreenchange',changed)
 if(!document.fullscreenElement)root.requestFullscreen?.().then(()=>{entered=true;if(!d.open)document.exitFullscreen()}).catch(()=>{})
 async function awake(){
   if(document.visibilityState==='visible')try{
     lock=await navigator.wakeLock?.request('screen')
     if(!d.open)lock?.release()
   }catch{}
 }
 document.addEventListener('visibilitychange',awake)
 d.addEventListener('close',()=>{
   document.removeEventListener('visibilitychange',awake)
   document.removeEventListener('fullscreenchange',changed)
   lock?.release()
   if(entered&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 })
 awake();draw()
}
function paperDialog(title,options){
 const d=modal(title,`<div class="printlayout"><div class="printopts">${options}<p class="note">A4 세로, 배율 100%, 여백 없음으로 인쇄해 주세요.</p><p class="caution"></p>${btn('print','인쇄하기','print','primary')}</div><div class="sheets"></div></div>`,'printboard')
 const host=$('.sheets',d)
 const adjust=()=>{
   const scale=Math.min(1,(host.clientWidth-4)/(210*96/25.4))
   host.style.setProperty('--zoom',scale)
 }
 const obs=new ResizeObserver(adjust)
 obs.observe(host);adjust()
 d.addEventListener('close',()=>{obs.disconnect();$('#paper').replaceChildren()})
 onActions(d,a=>{if(a==='print')window.print()})
 return {d,paint(html){
   host.innerHTML=html
   $('#paper').innerHTML=html
   adjust()
 }}
}
export function printBoard(cards){
 const {d,paint}=paperDialog('인쇄판',
 '<div class="pair">'+pick('count','한 장에',Object.fromEntries([1,2,4,6,8,12,24].map(n=>[n,n+'개'])),4)+
 field('copies','같은 QR 반복',1,'type="number" min="1" max="99"')+
 pick('margin','여백',{6:'좁게',9:'보통',12:'넓게'},9)+pick('font','제목 크기',{3:'작게',4:'보통',5:'크게'},4)+'</div>'+
 tick('title','제목 보이기',true)+tick('desc','설명 보이기')+field('line','설명 한 줄','','maxlength="80"')+
 tick('url','주소 보이기')+tick('cut','자르는 선',true)+'<b id="pagecount"></b>')
 const arts=cards.map(c=>render(c))
 const draw=()=>{
   const f=k=>$('[name='+k+']',d),v=k=>+f(k).value,yes=k=>f(k).checked
   const n=v('count'),copies=Math.min(99,Math.max(1,Math.floor(v('copies')||1)))
   const col=({1:1,2:1,4:2,6:2,8:2,12:3,24:4})[n],rows=n/col,m=v('margin')
   const w=(210-2*m)/col,h=(296.8-2*m)/rows
   const big=n<=4?1.4:1,font=Math.min(n===24?4.5:9,v('font')*big)
   const small=n===24?3.2:4*big
   const available=h-1.6-(yes('title')?font+.5:0)-(yes('desc')?small:0)-(yes('url')?small:0)
   let warn=false,html=''
   const sheets=Math.ceil(cards.length*copies/n)
   $('#pagecount',d).textContent='총 '+sheets+'쪽'
   $('[data-act=print]',d).disabled=sheets>150
   if(sheets>150){paint('');$('.caution',d).textContent='한 번에 150쪽까지 인쇄해 주세요.';return}
   for(let page=0;page<sheets;page++){
     html+=`<div class="sheet" style="padding:${m}mm;grid-template-columns:repeat(${col},1fr);grid-template-rows:repeat(${rows},1fr)">`
     for(let i=0;i<n;i++){
       const idx=Math.floor((page*n+i)/copies)
       if(idx>=cards.length)break
       const c=cards[idx],art=arts[idx]
       const size=Math.min(w-2,available*1000/art.h)
       if(size*art.unit/1000<.4)warn=true
       html+=`<div class="cell ${yes('cut')?'cut':''}">
       ${yes('title')?'<b style="font-size:'+font+'mm;line-height:'+(font+.5)+'mm">'+esc(title(c))+'</b>':''}
       <div style="width:${size}mm;height:${size*art.h/1000}mm">${art.svg}</div>
       ${yes('desc')?'<span style="font-size:'+small*.84+'mm;line-height:'+small+'mm">'+esc(f('line').value)+'</span>':''}
       ${yes('url')?'<span style="font-size:'+small*.84+'mm;line-height:'+small+'mm">'+esc(address(c))+'</span>':''}</div>`
     }
     html+='</div>'
   }
   $('.caution',d).textContent=warn?'칸이 촘촘해요. 한 장에 넣는 개수를 줄여 보세요.':''
   paint(html)
 }
 d.oninput=e=>{if(e.target.name==='line')$('[name=desc]',d).checked=true;draw()}
 draw()
}
export function answerSheet(cards){
 const {paint}=paperDialog('선생님용 정답표','<strong>학생에게 나눠 주지 않도록 주의해 주세요.</strong>')
 let html=''
 for(let i=0;i<cards.length;i+=10){
   html+='<div class="sheet answers"><h2>보물찾기 · 정답표</h2>'+cards.slice(i,i+10).map(c=>`<div><b>${esc(c.folder)} · ${esc(title(c))}</b><p>${esc(c.p.answer||'정답 없음')}</p><small>${esc(c.p.next)}</small></div>`).join('')+'</div>'
 }
 paint(html)
}

export function hunt(main,draft,create){
 main.innerHTML=`<div class="panel" id="hunt"><div class="row apart"><h2>${icon('hunt')} QR 보물찾기</h2>${btn('example','영어 예시 5장','spark','soft')}</div>
 <p>문제와 힌트를 쓰고 QR을 교실 곳곳에 붙여 보세요. 정답을 맞히면 다음 글이 열려요.</p>
 <p class="note">정답이 여럿이면 쉼표로 나눠요. 하나만 넣으면 QR이 덜 촘촘해서 더 잘 찍혀요. 대소문자, 띄어쓰기, 끝의 문장 부호는 무시해요. 놀이용이니 비밀은 담지 마세요.</p>
 ${field('folder','묶음 이름',draft?.name||'우리 반 보물찾기','maxlength="80" required')}
 <div id="clues"></div><div class="row apart">${btn('add','카드 추가','plus','outline')}${btn('generate','QR 만들기','make','primary')}</div></div>`
 const root=$('#hunt'),clues=$('#clues')
 const read=()=>({name:$('[name=folder]',root).value.trim(),rows:all('fieldset',root).map(el=>Object.fromEntries(all('input,textarea',el).map(f=>[f.name,f.value])))})
 root.draft=read
 const count=()=>all('textarea',root).forEach(t=>t.previousElementSibling.textContent=t.value.length+' / '+t.maxLength)
 function draw(rows){
   clues.innerHTML=rows.map(({title,text,answer,next},i)=>`<fieldset><legend>${i+1}번 카드</legend>${ib('remove','카드 지우기','trash')}
   ${field('title','제목',title,'maxlength="40"')}${field('text','문제나 힌트 <span></span>',text,'maxlength="120" required',true)}
   ${field('answer','정답 <span>선택</span>',answer,'maxlength="120" placeholder="예: pencil, a pencil"')}${field('next','맞히면 열리는 글 <span></span>',next,'maxlength="60"',true)}</fieldset>`).join('')
   count()
 }
 draw(draft?.rows||[{}])
 root.oninput=count
 onActions(root,async(a,b)=>{
   const {name,rows}=read()
   if(a==='add'){if(rows.length>=255)throw Error('255장까지 만들 수 있어요.');draw([...rows,{}]);$('fieldset:last-child input',root).focus()}
   if(a==='example')draw(example)
   if(a==='remove'){rows.splice(all('fieldset',root).indexOf(b.closest('fieldset')),1);draw(rows.length?rows:[{}])}
   if(a==='generate'){
     if(!name)throw Error('묶음 이름을 넣어 주세요.')
     b.disabled=true;b.textContent='만들고 있어요'
     try{await create(name,rows)}finally{b.disabled=false;b.textContent='QR 만들기'}
   }
 })
}

let camera,session=0
export function stopCamera(){
 session++
 camera?.getTracks().forEach(t=>t.stop())
 camera=null
}
window.addEventListener('pagehide',stopCamera)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&camera){stopCamera();$('#camera')?.setAttribute('hidden','')}})
export function reader(main,make){
 main.innerHTML=`<section id="reader" class="panel"><h2>${icon('scan')} QR 읽기</h2>
 <div class="scanbox">${icon('scan')}<p>카메라로 비추거나 QR 그림을 붙여넣어요. (Ctrl+V)</p>
 <div class="row">${btn('camera','카메라 켜기','camera','primary')}${btn('file','그림 고르기','folder','outline')}</div></div>
 <input type="file" accept="image/*" hidden>
 <div id="camera" hidden><video playsinline muted></video>${btn('off','카메라 끄기','close')}</div>
 <div id="decoded" aria-live="polite"></div></section>`
 const root=$('#reader'),result=$('#decoded'),video=$('video',root),box=$('#camera')
 const close=()=>{stopCamera();box.hidden=true;video.srcObject=null}
 function display(s){
   close()
   if(!s){result.textContent='QR을 찾지 못했어요. 더 선명한 그림으로 시도해 주세요.';return}
   const [kind,p]=parse(s)
   const labels={ssid:'네트워크',password:'비밀번호',security:'보안',hidden:'숨김',name:'이름',org:'소속',job:'직함',number:'전화',email:'이메일',site:'홈페이지',body:'내용',subject:'제목'}
   result.innerHTML='<h3>'+kinds[kind]+'</h3>'+(kind==='url'?`<strong>${esc(new URL(s).host)}</strong><p>${esc(s)}</p><a class="button primary" href="${esc(urlFor(s))}" target="_blank" rel="noopener noreferrer">열기</a>`:kind==='text'?'<p>'+esc(s)+'</p>':Object.entries(p).filter(([,v])=>v).map(([k,v])=>'<p><b>'+labels[k]+'</b> '+esc(v===true?'예':v)+'</p>').join(''))+btn('reuse','이 내용으로 QR 만들기','make','soft')
   $('[data-act=reuse]',root).onclick=()=>make(kind,p)
 }
 async function file(f){
   close();const id=session
   result.textContent='그림을 읽고 있어요.'
   try{
     const value=await scan(await imageOf(f))
     if(id===session)display(value)
   }catch(e){if(id===session)result.textContent=e.message}
 }
 const input=$('input',root)
 input.onchange=()=>{if(input.files.length)file(input.files[0]);input.value=''}
 document.onpaste=e=>{if(!root.isConnected||$('dialog[open]'))return;const f=e.clipboardData.files[0];if(f)file(f)}
 onActions(root,async a=>{
   if(a==='file')input.click()
   if(a==='off')close()
   if(a!=='camera')return
   close()
   const id=session
   result.textContent=''
   try{
     const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false})
     if(id!==session){stream.getTracks().forEach(t=>t.stop());return}
     camera=stream;box.hidden=false;video.srcObject=camera;await video.play()
     const canvas=document.createElement('canvas')
     async function frame(){
       if(id!==session)return
       try{
         canvas.width=Math.min(video.videoWidth,1000)
         canvas.height=canvas.width*video.videoHeight/video.videoWidth
         canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height)
         const s=await scan(canvas)
         if(id!==session)return
         if(s)return display(s)
         setTimeout(frame,220)
       }catch(e){if(id===session){close();result.textContent=e.message}}
     }
     frame()
   }catch{if(id===session){close();result.textContent='카메라 권한과 연결을 확인하거나 그림을 골라 주세요.'}}
 })
}
