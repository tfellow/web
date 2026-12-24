import {audioUrl} from './api.js?v=1'
export const lines=i=>i.dlg || i.s.map(line=>[line])
const seconds=text=>text.split(/\s+/).length*.43+.5
export const duration=i=>i.t?.at(-1)?.[1] || lines(i).flat().reduce((n,l)=>n+seconds(l[1]),0)
export class Player {
 audio=new Audio()
 pre=new Audio()
 token=0
 onTime=()=>{}
 onEnd=()=>{}
 onError=()=>{}
 load(item){
   this.stop()
   this.item=item
   if(item.au)this.audio.src=audioUrl(item)
 }
 preload(item){if(item?.au)this.pre.src=audioUrl(item)}
 stop(){
   this.token++
   clearInterval(this.tick)
   clearTimeout(this.watch)
   this.audio.onended=this.audio.onerror=null
   this.audio.pause()
   this.paused=this.active=false
 }
 pause(){
   if(!this.active)return
   this.paused=true
   this.audio.pause()
 }
 play({from=0,to,rate=1}={}){
   const a=this.audio, i=this.item
   if(this.paused){
     this.paused=false
     a.play().catch(this.fail)
     return
   }
   this.stop()
   const token=this.token
   this.active=true
   const finish=bad=>{
     if(this.token!==token)return
     this.stop()
     if(bad)this.onError()
     else {this.onTime(1);this.onEnd()}
   }
   this.fail=()=>finish(true)
   if(i.au){
     a.currentTime=from
     a.playbackRate=rate
     a.preservesPitch=true
     a.onended=()=>finish()
     a.onerror=this.fail
     this.tick=setInterval(()=>{
       if(a.currentTime>=to)finish()
       else this.onTime((a.currentTime-from)/((to||a.duration||Infinity)-from))
     },60)
     a.play().catch(this.fail)
     return
   }
   this.fail()
 }
}
