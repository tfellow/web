import {themes,groups,sticker} from './art.js'
export const main=document.querySelector('main')
export function e(tag,cls,...kids){
 const el=document.createElement(tag);if(cls)el.className=cls
 el.append(...kids.flat().filter(x=>x!=null&&x!==false));return el
}
export const box=(cls,...kids)=>e('div',cls,...kids),row=(...kids)=>box('row',...kids),h=(...kids)=>e('h2','',...kids),p=(...kids)=>e('p','',...kids)
export function input(label,value='',type='text'){
 const el=e('input');el.type=type;el.value=value;el.setAttribute('aria-label',label);el.placeholder=label;return el
}
export function select(label,values,fn,v){
 const el=e('select');el.setAttribute('aria-label',label)
 for(const [id,text] of values.entries())el.add(new Option(text,id))
 el.value=v??0;el.onchange=()=>fn(+el.value);return el
}
export function img(src,alt='',cls=''){const el=e('img',cls);el.src=src;el.alt=alt;return el}
export const family=()=>img('assets/family.webp','편지를 배달하는 소미, 모카, 삐오','family')
export function link(label,href,cls='btn'){const a=e('a',cls,label);a.href=href;return a}
const icons={sound:'M3 9h4l5-5v16l-5-5H3zM16 8q5 4 0 8m3-11q7 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',guide:'M12 21q-4-4-10-3V4q6-1 10 3 4-4 10-3v14q-6-1-10 3V7',logout:'M10 3H4v18h6m-1-9h12l-5-5m5 5-5 5',next:'M4 12h16m-6-6 6 6-6 6',back:'M20 12H4m6-6-6 6 6 6',write:'m4 15 12-12 5 5-12 12-6 1zM14 5l5 5',closed:'M12 2a10 10 0 1 0 .01 0M12 6v6l4 2',open:'M2 9l10-7 10 7v12H2zM2 9l10 7 10-7',mail:'M2 5h20v14H2zM2 5l10 8 10-8',close:'M5 5l14 14M19 5 5 19',save:'M12 3v12m-5-5 5 5 5-5M3 15v6h18v-6',wall:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',one:'M5 2h14v20H5zM9 7h6m-6 5h6',scroll:'M6 3h13q4 0 3 5h-4M6 3q-3 0-3 4v10h12q-1 4 2 4H5q-3 0-2-4M18 3v18M7 8h7m-7 4h7',check:'M4 12l5 5L20 6',plus:'M4 12h16M12 4v16',heart:'M12 21C-8 9 6-2 12 7c6-9 20 2 0 14z'}
export function icon(id){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS(svg.namespaceURI,'path')
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');path.setAttribute('d',icons[id]);svg.append(path);return svg
}
export let sound=false
let ac
export function rustle(){
 if(!sound||!window.AudioContext)return
 ac??=new AudioContext()
 const buf=ac.createBuffer(1,ac.sampleRate*.16,ac.sampleRate),d=buf.getChannelData(0)
 for(let i=0;i<d.length;i++)d[i]=(Math.random()-.5)*.29*Math.exp(-i/1300)
 const s=ac.createBufferSource(),f=ac.createBiquadFilter();f.frequency.value=1700;s.buffer=buf;s.connect(f).connect(ac.destination);s.start()
}
export function toggle(){
 const b=btn('',()=>{sound=!sound;draw();rustle()},'round')
 function draw(){b.replaceChildren(icon(sound?'sound':'mute'));label(b,sound?'소리 끄기':'소리 켜기')}
 draw();return b
}
export function label(el,name){el.title=name;el.setAttribute('aria-label',name);return el}
export function btn(content,fn,cls='',ic){
 const b=e('button',cls,ic&&icon(ic),content)
 b.type='button'
 b.onclick=async ev=>{
 if(b.disabled||b.hasAttribute('aria-busy'))return
 try{
 const r=fn(ev)
 if(r?.then){b.setAttribute('aria-busy','true');await r}
 }catch(err){failure(err)}finally{b.removeAttribute('aria-busy')}
 }
 return b
}
export const ib=(ic,name,fn)=>label(btn('',fn,'round',ic),name)
export function show(...kids){
 main.replaceChildren(...kids);window.scrollTo(0,0)
}
export function toast(message){
 document.querySelectorAll('.toast').forEach(x=>x.remove())
 const el=box('toast',message);el.setAttribute('role','status')
 ;(Array.from(document.querySelectorAll('dialog[open]')).at(-1)||document.body).append(el);setTimeout(()=>el.remove(),4100)
}
export function failure(err){
 if(err.code==='RP401'){document.querySelectorAll('dialog').forEach(x=>x.close());main.replaceChildren();popup('다시 로그인해 주세요',p('이 기기의 임시 글은 그대로 남아 있어요.'),btn('로그인 화면으로',()=>location.reload(),'primary'));return}
 toast(err.message||'잠시 뒤 다시 시도해 주세요.')
 if(!err.code)console.error(err)
}
export function popup(title,...kids){
 const el=e('dialog','',box('between',h(title),ib('close','닫기',()=>el.close())),...kids)
 document.body.append(el);el.onclose=()=>el.remove();el.showModal();return el
}
export function ask(title,content,yes='계속하기'){
 return new Promise(resolve=>{
 const d=popup(title,content,row(btn('취소',()=>d.close()),btn(yes,()=>d.close('yes'),'primary')))
 d.addEventListener('close',()=>resolve(d.returnValue==='yes'))
 })
}
export function date(iso,time=false){
 return iso?new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'long',day:'numeric',...(time?{hour:'numeric',minute:'numeric'}:{})}).format(new Date(iso)):''
}
export function paintTheme(root,t){
 root.style.setProperty('--bg',t.bg);root.style.setProperty('--tone',t.accent);root.style.setProperty('--text',t.dark?'white':'#432f36')
 root.style.setProperty('--scene','url("'+t.url+'")')
}
export function choose(current,save){
 let g=Math.floor(current.i/4)
 const tabs=row(),grid=box('themegrid')
 const d=popup('테마 고르기',tabs,grid);d.className='wide'
 function draw(){
 tabs.replaceChildren(...[...groups,'모두'].map((v,i)=>btn(v,()=>{g=i;draw()},g===i?'active':'')))
 grid.replaceChildren(...themes.filter(t=>g===6||Math.floor(t.i/4)===g).map(t=>{
 const image=img(t.url);image.loading='lazy'
 const card=btn([image,row(sticker(t.pet,36),t.name,t===current&&icon('check'))],async()=>{await save(t);d.close()},'themeCard')
 paintTheme(card,t);return card
 }))
 }
 draw()
}
export const storage={
 read(k){try{return JSON.parse(localStorage.getItem('rolling:'+k))}catch{return null}},
 set(k,x){try{if(x===null)localStorage.removeItem('rolling:'+k);else localStorage.setItem('rolling:'+k,JSON.stringify(x));return true}catch{toast('기기에 임시 저장할 공간이 부족해요. 저장 버튼을 눌러 주세요.')}}
}
export function until(room){return p('이 롤링페이퍼는 '+date(room.until)+'까지 볼 수 있어요. 그 전에 간직해 두세요.')}
export const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
