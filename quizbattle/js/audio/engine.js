import {tracks,effects} from './tracks.js'
let ctx,master,band,fx,beat=0,next=0,song,urgent=false
const opts={music:true,sfx:true,volume:40}
export function unlock(){
 if(!window.AudioContext)return
 if(!ctx){
   ctx=new AudioContext()
   master=ctx.createGain();master.connect(ctx.destination)
   band=ctx.createGain();fx=ctx.createGain()
   band.connect(master);fx.connect(master)
   configure(opts);setInterval(schedule,25)
 }
 if(ctx.state==='suspended')ctx.resume()
}
document.addEventListener('pointerdown',unlock)
document.addEventListener('keydown',unlock)
export function configure(settings){
 Object.assign(opts,settings)
 if(!ctx)return
 master.gain.setTargetAtTime(opts.volume/100,ctx.currentTime,.02)
 band.gain.value=+opts.music;fx.gain.value=+opts.sfx
}
function note(out,t,p,d,v,w='sine',bend=0){
 const osc=ctx.createOscillator(),g=ctx.createGain(),f=440*2**((p-69)/12)
 osc.type=w;osc.frequency.setValueAtTime(f,t)
 if(bend)osc.frequency.exponentialRampToValueAtTime(f*2**(bend/12),t+d)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.006)
 g.gain.exponentialRampToValueAtTime(.0001,t+d)
 osc.connect(g);g.connect(out);osc.start(t);osc.stop(t+d+.01)
}
export function sound(name){
 if(!ctx||!opts.sfx)return
 const t=ctx.currentTime
 if(name==='roll'){
   for(let j=0;j<24;j++)note(fx,t+j*.045,52+j%3,.085,.05+j*.009,'triangle',-12)
 }else effects[name]?.forEach((p,j)=>note(fx,t+j*.08,p,name==='gong'?1.6:.32,.34,'sine',name==='join'?5:0))
}
export function play(name){
 if(song===name)return
 song=name;beat=0;urgent=false;next=ctx?.currentTime||0
}
export function tension(on){urgent=on}
function schedule(){
 if(!ctx||!tracks[song]||!opts.music||ctx.state!=='running')return
 if(next<ctx.currentTime)next=ctx.currentTime+.01
 while(next<ctx.currentTime+.12){
   const [tempo,roots,melody]=tracks[song],t=next,n=beat%16,r=roots[Math.floor(beat/16)]+(urgent?4:0)
   const pitch=melody[Math.floor(beat/2)%melody.length]
   if(n%4===0)note(band,t,48,.18,.42,'sine',-26)
   if([0,3,6,10,12].includes(n))note(band,t,r-12,.34,.24,'triangle')
   if(beat%2===0&&pitch!=null)note(band,t,r+pitch,.25,.12,'triangle')
   if(n%4===2||urgent&&n%2===0)note(band,t,100,.042,.085,'sine',-18)
   if(song==='leaderboard'||n===4||n===12)note(band,t,57+beat%3,.11,n%4?.06:.18,'triangle',-14)
   beat=(beat+1)%64;next+=15/(tempo*(urgent?1.38:1))
 }
}
