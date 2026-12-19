import {e,box,row,h,p,btn,img,popup,toast,until} from './ui.js'
import {paint,sticker,clean,badges,loadNotes} from './art.js'
function download(data,name){
 const a=e('a')
 a.href=typeof data==='string'?data:URL.createObjectURL(data)
 a.download=name;a.click()
 if(a.href.startsWith('blob:'))setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
async function ready(notes,theme){
 toast('글씨와 그림을 준비하고 있어요…')
 await loadNotes(notes,theme)
}
async function scene(theme){
 const el=img(theme.url);await el.decode();return el
}
function card(n,theme,scale=3){return paint(e('canvas'),n,theme,-1,scale)}
export async function saveCard(n,t,name){return png({notes:[n],theme:t,name},0)}
async function png({notes,theme:t,name},page){
 await ready(notes.slice(page*5,page*5+5),t)
 const pic=await scene(t),can=e('canvas'),c=can.getContext('2d')
 const tiles=notes.slice(page*5,page*5+5).map(n=>card(n,t))
 can.width=1200;can.height=tiles.reduce((v,x)=>v+x.height+55,390)
 c.fillStyle=t.bg;c.fillRect(0,0,can.width,can.height)
 c.save();c.beginPath();c.roundRect(60,50,510,253,34);c.clip();c.drawImage(pic,60,50,510,253);c.restore()
 c.fillStyle=t.dark?'white':'#483438';c.font='bold 52px sans-serif';c.fillText(name+'에게',630,167,510)
 c.font='36px sans-serif';c.fillText('MY Rolling Paper',630,230)
 let y=346
 for(const el of tiles){c.drawImage(el,90,y);y+=el.height+55}
 await new Promise((ok,no)=>can.toBlob(b=>{if(!b)return no(Error('한 장씩 저장해 주세요.'));download(b,name+'-편지-'+(page+1)+'.png');ok()}))
}
export async function offline({notes,room,theme:t,name}){
 await ready(notes,t)
 const pic=await scene(t),cover=e('canvas');cover.width=508;cover.height=252;cover.getContext('2d').drawImage(pic,0,0)
 const album=box('album')
 for(const n of notes){
 const art=card(n,t,2),image=img(art.toDataURL('image/webp',.95),'손편지')
 const text=[n.body,...clean(n.style).badges.map(i=>badges[i]),n.from].filter(Boolean).join('\n')
 album.append(e('section','',image,e('details','',e('summary','','글만 읽기'),p(text))))
 }
 const header=box('title',img(cover.toDataURL('image/webp',.9)),box('',h(name+'의 롤링페이퍼'),room.title))
 const html=`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'"><title>MY Rolling Paper</title>
<style>*{box-sizing:border-box}body{margin:0;background:${t.bg};font:16px/1.6 sans-serif;color:#452e34;text-align:center;overflow-wrap:anywhere}button,summary{min-height:44px;padding:10px 20px;border:0;background:white;border-radius:30px;cursor:pointer;font:inherit;color:inherit}button:disabled{opacity:.5}nav{margin:15px;position:sticky;top:5px;z-index:2}img{max-width:100%;display:block;margin:auto;border-radius:14px}p{white-space:pre-wrap;text-align:left}.title{display:flex;align-items:center;justify-content:center;gap:20px;color:${t.dark?'white':'inherit'};margin:22px auto;width:min(92%,900px)}.title img{width:38%;margin:0}@media(max-width:580px){.title{display:grid;gap:3px}.title img{margin:auto;width:55%}.title h2{margin:6px 0;font-size:20px}}.album{display:flex;margin:auto;width:min(95%,960px);border:7px solid ${t.accent};border-radius:18px;background:#fffdf3;perspective:1400px}section{padding:2%;flex:1;background:linear-gradient(90deg,#78533322,transparent 6%,transparent 94%,#78533319);transform-origin:left}section img{max-height:70vh;object-fit:contain;filter:drop-shadow(0 4px 4px #3211)}@media(prefers-reduced-motion:no-preference){section{animation:turn .55s}@keyframes turn{from{transform:rotateY(-80deg)}}}@media print{nav,details{display:none}.album{display:block}section[hidden]{display:block;break-inside:avoid}}</style>
${header.outerHTML}<nav><button id="prev">← 이전</button> <button id="next">다음 →</button></nav>${album.outerHTML}
<script>
const pages=[...document.querySelectorAll('section')],left=document.getElementById('prev'),right=document.getElementById('next')
let i=0,x
function move(d){let k=innerWidth>=760?2:1;i-=i%k;if(i+d*k>=0&&i+d*k<pages.length)i+=d*k;pages.forEach((p,j)=>p.hidden=j<i||j>=i+k);left.disabled=!i;right.disabled=i+k>=pages.length}
left.onclick=()=>move(-1);right.onclick=()=>move(1);onresize=()=>move(0);onkeydown=e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)}
ontouchstart=e=>x=e.touches[0].clientX;ontouchend=e=>{let dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>55)move(dx<0?1:-1)};move(0)
</script></html>`
 download(new Blob([html],{type:'text/html;charset=utf-8'}),name+'-롤링페이퍼.html')
}
export async function printPapers(sets,run=true){
 await Promise.all(sets.map(s=>ready(s.notes,s.theme)))
 document.getElementById('printout')?.remove()
 const out=box('');out.id='printout'
 let pageCount=0
 for(const {notes,theme:t,name,room} of sets){
 let i=0
 do{
 const grid=box('prints')
 let free=4
 while(i<notes.length&&free){
 const tile=card(notes[i],t,2),large=tile.height>tile.width*1.45
 if(large&&free<2)break
 // Release canvas memory while assembling a whole-class print.
 const image=img(tile.toDataURL('image/webp',.94),'편지','paper')
 tile.width=1
 await new Promise((ok,no)=>{image.onload=ok;image.onerror=no})
 grid.append(box(large?'printnote tall':'printnote',image))
 free-=large?2:1;i++
 }
 if(!notes.length)grid.append(p('곧 선생님이 확인해서 알려 줄게요.'))
 const page=box('printpage',box('between',row(sticker(t.pet,46),h(name+'에게')),e('small','',room.title+' · '+t.name)),grid)
 page.style.borderColor=t.accent;out.append(page)
 if(++pageCount%6===0)await new Promise(resolve=>setTimeout(resolve,1))
 }while(i<notes.length)
 }
 document.body.append(out)
 if(run){window.addEventListener('afterprint',()=>out.remove(),{once:true});window.print()}
}
export function keep(set){
 const {room,notes}=set
 if(!notes.length)return toast('곧 선생님이 확인해서 알려 줄게요.')
 const d=popup('간직하기',until(room),p('개인 편지는 내 기기에만 저장해 주세요.'),box('stack',
 btn('책 한 권으로 저장 · 오프라인 HTML',()=>offline(set),'primary','guide'),
 btn('인쇄 / PDF로 저장',()=>{d.close();return printPapers([set])}),
 p('그림으로 저장할 때는 아래 파일을 하나씩 눌러 주세요.'),
 row(...Array.from({length:Math.ceil(notes.length/5)},(_,i)=>btn('그림 '+(i+1)+' · PNG',()=>png(set,i),'','save')))))
}
