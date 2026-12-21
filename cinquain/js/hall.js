import {el,box,stack,h,para,btn,link,call,picture,modal,speak,empty,themes,say} from './ui.js?v=1'
export const stamps=['그림이 그려져요','낱말이 예뻐요','웃음이 나요','마음이 따뜻해요','나도 그래요','또 읽고 싶어요']
export async function hall(id,board=false){
 let {show,poems}=await call('gallery',{show:id})
 const theme=themes.includes(show.theme)?show.theme:'dusk'
 if(!poems.length)return stack(h(show.title),empty('첫 작품을 기다리고 있어요.'))
 for(let i=poems.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[poems[i],poems[j]]=[poems[j],poems[i]]}
 let wrap=stack(),wall=el('div','wall '+theme),index=0,dialog,auto,grid=false,drag,moved=false
 const step=d=>(index+d+poems.length)%poems.length
 const buttons=()=>box(btn('← 이전',()=>view(step(-1))),btn('다음 →',()=>view(step(1))))
 function view(i){
 index=i;window.speechSynthesis?.cancel()
 let p=poems[i],pic=picture(p,p.nick,true)
 if(board){
 let toggle=btn(auto?'자동 멈춤':'자동 재생',()=>{
 if(auto){clearInterval(auto);auto=null;toggle.textContent='자동 재생'}
 else{toggle.textContent='자동 멈춤';auto=setInterval(()=>{if(wrap.isConnected)view(step(1));else clearInterval(auto)},15000)}
 })
 wall.replaceChildren(pic)
 const verse=pic.querySelector('.verse')
 function fit(){
  if(!pic.isConnected)return
  verse.style.fontSize=''
  let size=parseFloat(getComputedStyle(verse).fontSize)
  const limit=wall.clientHeight-32
  while(pic.offsetHeight>limit&&size>14){
   size=Math.max(14,size-2)
   verse.style.fontSize=size+'px'
  }
 }
 requestAnimationFrame(fit)
 document.fonts.ready.then(fit)
 wall.fitObserver?.disconnect()
 wall.fitObserver=new ResizeObserver(fit)
 wall.fitObserver.observe(wall)
 wrap.replaceChildren(wall,box(buttons(),speak(p),toggle,btn('전체 화면',()=>document.fullscreenElement?document.exitFullscreen():wrap.requestFullscreen()),link('나가기','#')))
 return
 }
 let choices=box(),busy=false
 function update(){
 choices.replaceChildren(...stamps.map((s,j)=>btn(s,async()=>{
 if(busy)return
 busy=true
 try{let kind=p.clap===j+1?0:j+1;await call('clap',{poem:p.id,kind});p.clap=kind;update();say(kind?'마음을 전했어요.':'도장을 거두었어요.')}finally{busy=false}
 },p.clap===j+1?'stamp active':'stamp')))
 }
 update()
 let detail=el('div','split',pic,stack(h(p.title||p.lines[0]),para(p.note),speak(p),p.mine?para('내 작품이에요.'):stack(el('strong','','마음에 남은 느낌을 하나 찍어 봐요.'),choices),buttons()))
 if(dialog?.open)dialog.lastChild.replaceWith(detail)
 else dialog=modal(detail)
 dialog.scrollTop=0
 }
 function move(d){if(board||dialog?.open)view(step(d));else wall.scrollBy({left:d*wall.clientWidth*.78,behavior:'smooth'})}
 window.onkeydown=e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)}
 if(board){wrap.className='board';keepAwake(wrap);view(0);return wrap}
 poems.forEach((p,i)=>wall.append(btn(picture(p,p.nick),()=>{if(!moved)view(i)},'exhibit')))
 wall.onwheel=e=>{
 if(grid||Math.abs(e.deltaX)>Math.abs(e.deltaY))return
 let x=wall.scrollLeft;wall.scrollLeft+=e.deltaY;if(x!==wall.scrollLeft)e.preventDefault()
 }
 wall.onpointerdown=e=>{moved=false;if(e.pointerType==='mouse'&&!grid)drag=[e.clientX,wall.scrollLeft]}
 wall.onpointermove=e=>{if(drag&&e.buttons){let dx=drag[0]-e.clientX;if(Math.abs(dx)>5){moved=true;wall.setPointerCapture(e.pointerId);wall.scrollLeft=drag[1]+dx}}}
 wall.onpointerup=()=>drag=null
 let toggle=btn('모아 보기',()=>{grid=wall.classList.toggle('grid');toggle.textContent=grid?'벽 따라 걷기':'모아 보기';arrows.hidden=grid})
 let arrows=box(btn('←',()=>move(-1)),btn('→',()=>move(1)))
 wrap.append(box(h(show.title),toggle,arrows,link('목록','#')),wall)
 return wrap
}

function keepAwake(root){
 if(!navigator.wakeLock)return
 let lock,pending=false
 async function sync(){
  if(!root.isConnected||document.hidden){
   lock?.release().catch(()=>{});lock=null
   if(!root.isConnected){observer.disconnect();document.removeEventListener('visibilitychange',sync)}
  }else if(!pending&&(!lock||lock.released)){
   pending=true
   try{lock=await navigator.wakeLock.request('screen');if(!root.isConnected||document.hidden)sync()}catch{}finally{pending=false}
  }
 }
 const observer=new MutationObserver(sync)
 observer.observe(document.querySelector('main'),{childList:true})
 document.addEventListener('visibilitychange',sync)

}
