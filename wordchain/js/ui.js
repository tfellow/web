import {faceEl,bodyEl} from './avatar.js'
import {linkIndex,EVENTS,POS} from './rules.js?v=3'
import {sound,toggle,enabled} from './sound.js?v=3'
export const main=document.querySelector('main'),query=new URLSearchParams(location.search),scene=query.get('scene')
if(scene)document.body.classList.add('scene')
export const names=['달빛 정거장','오로라 행성','사탕 성운','토성 고리 철길','은하 종착역']
export const colors=['#ff5795','#49ccff','#ffb32f','#9ee653','#bb8aff','#38ead1'],icons=['♥','◆','☀','♣','★','▲']
export const teamName=(s,i)=>icons[i]+' '+s.teams[i].name
// 1등이 나온 뒤 마지막 2초는 새 낱말을 보고 준비하는 때예요 (그 앞은 옛 낱말로 +1점 기회)
export const READY=2000
export const station=(n,step=8)=>Math.floor(n/step)%5
export const motion=()=>!scene&&!matchMedia('(prefers-reduced-motion: reduce)').matches
export function el(tag,cls='',...children){
 const e=document.createElement(tag);e.className=cls
 for(const c of children.flat())if(c!=null&&c!==false)e.append(c instanceof Node?c:document.createTextNode(String(c)))
 return e
}
export const div=(cls,...kids)=>el('div',cls,...kids)
export function btn(t,f,c=''){const e=el('button',c,t);e.onclick=f;return e}
export function link(t,url){const a=el('a','',t);a.href=url;a.target='_blank';a.rel='noopener';return a}
export function audioBtn(type='fx'){
 const label=()=>({fx:'소리',music:'음악',voice:'발음'}[type]+(enabled(type)?' 켬':' 끔'))
 const b=btn(label(),()=>{toggle(type);b.textContent=label()},'small');return b
}
export const put=(e,t)=>{if(e.textContent!==String(t))e.textContent=t}
export const time=ms=>ms==null?'∞':Math.floor(Math.max(0,Math.ceil(ms/1000))/60)+':'+String(Math.max(0,Math.ceil(ms/1000))%60).padStart(2,'0')
// 점수표에 아직 없는 학생(방금 들어온 학생)은 0점이에요
export const sc=(s,uid)=>s.scores[uid]||[0,0,0]
const above=(a,b)=>a[0]-b[0]||a[1]-b[1]
export const rank=(s,ps)=>[...ps].sort((a,b)=>above(sc(s,b.uid),sc(s,a.uid)))
// 점수와 1등 횟수가 같으면 같은 등수 (서버와 같은 규칙)
export const place=(s,ps,uid)=>1+ps.filter(p=>above(sc(s,p.uid),sc(s,uid))>0).length
export function art(name,fallback){
 const box=div('art '+name,fallback),img=new Image()
 img.onload=()=>{box.firstChild?.replaceWith(img)};img.src='img/'+name+'.webp';img.alt='';return box
}
export const bolt=(m='idle')=>art('bolt-'+m,'🤖')
export function body(p,size=112){
 const e=div('heroBody',faceEl(p,size))
 bodyEl(p).then(c=>{if(c)e.replaceChildren(c)})
 return e
}
export function sky(i){
 const e=document.querySelector('#sky')
 e.dataset.i=i;e.style.setProperty('--photo','url("../img/'+(i<0?'title':'bg'+(i+1))+'.webp")')
}
export function tiles(word,letter){
 const line=div('tiles'),link=linkIndex(word,letter)
 line.style.setProperty('--n',Math.max(5,word.length))
 Array.from(word).forEach((c,i)=>line.append(div(i===link?'gold':'',c)))
 return line
}
export const eventText=s=>s.event?EVENTS[s.event].icon+' '+EVENTS[s.event].name+(s.gold?' '+s.gold.toUpperCase()+' +5':s.event==='box'?' +1~10':''):''
// 품사 이름표 (판의 품사 n v a d)
export const posTag=p=>el('span','posTag pos-'+p,POS[p].name,el('small','',POS[p].en))
export function pop(...kids){
 const d=el('dialog','',btn('닫기',()=>d.close(),'small close'),...kids)
 d.onclose=()=>d.remove();document.body.append(d);d.showModal();return d
}
export function note(t){
 const e=div('toast',t);document.body.append(e);setTimeout(()=>e.remove(),2600)
}
window.addEventListener('unhandledrejection',e=>note(e.reason?.message||'연결을 확인해 주세요.'))
export function confetti(big=false){
 if(!motion()||scene)return
 document.querySelector('.burst')?.remove()
 const c=el('canvas','burst'),g=c.getContext('2d'),w=c.width=innerWidth,h=c.height=innerHeight
 document.body.append(c)
 const dots=Array.from({length:big?155:40},()=>[Math.random()-.5,Math.random()*1.2,choose(colors)])
 const start=performance.now()
 function frame(t){
  const k=(t-start)/1400;g.clearRect(0,0,w,h)
  for(const [x,y,color] of dots){
   g.save();g.translate(w*(.5+x*k*2),h*(.52-y*k*2+1.9*k*k));g.rotate(k*12+x*8)
   g.fillStyle=color;g.fillRect(0,0,big?14:8,6);g.restore()
  }
  if(k<1.4)requestAnimationFrame(frame);else c.remove()
 }
 requestAnimationFrame(frame)
}
export const choose=a=>a[Math.floor(Math.random()*a.length)]
export function awards(s,ps){
 const wins=s.chain.filter(x=>x.uid),most=(a,f)=>[...a].sort((x,y)=>f(y)-f(x))[0]
 const quick=most(wins.filter(x=>Number.isFinite(x.ms)),x=>-x.ms),long=most(wins,x=>x.word.length),also=most(ps,p=>sc(s,p.uid)[2])
 return [['⚡ 번개상',quick?.uid,quick?(quick.ms/1000).toFixed(1)+'초':''],['📏 긴 낱말상',long?.uid,long?.word],['🔥 끈기상',also&&sc(s,also.uid)[2]?also.uid:null,also?sc(s,also.uid)[2]+'회':'']]
}
export function subscribeClock(cb){const timer=setInterval(cb,100);cb();return ()=>clearInterval(timer)}
