const teacher=location.pathname.endsWith('teacher.html'),key=teacher?'wc.board.':'wc.hand.'
let ctx,noise,mode='off',station=0,beat=0,fast=false,timer
export const enabled=k=>localStorage.getItem(key+k)!=='0'
export function toggle(k){
 localStorage.setItem(key+k,enabled(k)?'0':'1')
 if(k==='voice'&&!enabled(k))window.speechSynthesis?.cancel()
 if(k==='music')schedule()
}
function unlock(){
 if(!window.AudioContext)return
 if(!ctx){
  ctx=new AudioContext()
  noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.2),ctx.sampleRate)
  const a=noise.getChannelData(0)
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  schedule()
 }
 if(ctx.state==='suspended')ctx.resume()
}
for(const type of ['pointerdown','keydown'])window.addEventListener(type,unlock,{capture:true})
function tone(freq,duration,volume,type='sine',delay=0,end){
 if(!ctx)return
 const at=ctx.currentTime+delay,g=ctx.createGain(),o=freq?ctx.createOscillator():ctx.createBufferSource()
 if(freq){
  o.type=type;o.frequency.setValueAtTime(freq,at)
  if(end)o.frequency.exponentialRampToValueAtTime(end,at+duration)
 }else o.buffer=noise
 g.gain.setValueAtTime(.0001,at)
 g.gain.exponentialRampToValueAtTime(volume*(teacher?1:.28),at+.01)
 g.gain.exponentialRampToValueAtTime(.0001,at+duration)
 o.connect(g).connect(ctx.destination);o.start(at);o.stop(at+duration+.02)
}
export function sound(name){
 if(!enabled('fx')||!ctx)return
 if(name==='key')return tone(650,.085,.07,'sine',0,940)
 if(name==='wrong')return tone(230,.27,.14,'triangle',0,85)
 if(name==='tick')return tone(730,.16,.11)
 if(name==='couple'){
  for(const t of [.49,.59]){tone(0,.09,.09,'',t);tone(270,.16,.15,'triangle',t,56)}
  return
 }
 if(name==='whistle'){
  for(const f of [510,642,765])for(const t of [0,.35])tone(f,t?.9:.28,.09,'sine',t,f*1.13)
  return
 }
 const notes={win:[523,659,784,1047,1319],box:[392,523,392,659,784,1175,1568],station:[880,659,988,1319],also:[740,988],award:[392,523,659,784,659,784,1047,1568]}[name]||[]
 notes.forEach((f,i)=>tone(f,.46,.12,'triangle',i*.099))
}
export function speak(w,force=false){
 if(!window.speechSynthesis||(!force&&!enabled('voice')))return
 const u=new SpeechSynthesisUtterance(w);u.lang='en-US';u.rate=.85;u.volume=teacher?1:.55
 speechSynthesis.cancel();speechSynthesis.speak(u)
}
export function music(next,i=0,rush=false){
 mode=next;station=i;fast=rush;beat=0;schedule()
}
function schedule(){
 clearTimeout(timer)
 if(!ctx||!enabled('music')||mode==='off')return
 const n=beat++%32,bar=Math.floor(n/8)
 const root=[130.81,146.83,164.81,123.47,174.61][station]*[1,1.5,1.125,1.333][bar]
 const phrase=mode==='lobby'?[0,7,12,14,7,9,4,2]:mode==='finale'?[12,16,19,24,21,19,14,16]:[7,12,4,9,14,12,7,16]
 tone(0,n%2?.055:.13,n%2?.011:.022)
 if(n%4===0){tone(root,.48,.066,'triangle');tone(115,.18,.056,'sine',0,41)}
 if(n%2===0||mode==='finale')tone(root*2**(1+phrase[(n+bar+station)%8]/12),.29,.032,'sine')
 timer=setTimeout(schedule,fast?114:mode==='lobby'?224:mode==='finale'?144:173)
}
