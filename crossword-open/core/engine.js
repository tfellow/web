export const targets=[6,10,15]
export function generate(pool,level,seed,priority=[]){
 let s=2166136261
 for(const c of String(seed))s=Math.imul(s^c.charCodeAt(0),16777619)
 const rnd=()=>((s=Math.imul(1664525,s)+1013904223)>>>0)/4294967296
 const target=targets[level-1], side=level*3+4, fav=new Set(priority)
 let best=-Infinity,result
 for(let trial=0;trial<(pool.length<45?18:5);trial++){
 const a=pool.slice()
 for(let i=a.length-1;i>0;i--){let j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 const words=[...a.filter(t=>fav.has(t.id)),...a.filter(t=>!fav.has(t.id))].slice(0,100)
 if(!words.length)return null
 const idx={}, used=new Set(), grid=new Map(), entries=[]
 for(const t of words)for(let i=0;i<t.w.length;i++)(idx[t.w[i]]??=[]).push([t,i])
 let left=256,right=256,top=256,bottom=256,cross=0
 function add(t,p,d){
   entries.push({...t,p,d,hits:0})
   const e=entries.at(-1)
   for(let k=0;k<t.w.length;k++,p+=d){
    const x=p%512,y=p>>9
    left=Math.min(x,left);right=Math.max(x,right);top=Math.min(top,y);bottom=Math.max(y,bottom)
    if(grid.has(p)){cross++;grid.get(p).e.hits++;e.hits++;grid.get(p).full=true}
    else grid.set(p,{c:t.w[k],e})
   }
   for(const b of words)if(b.w.includes(t.w)||t.w.includes(b.w)||b.ko===t.ko||(t.en&&b.en===t.en))used.add(b)
 }
 add(words.find(t=>fav.has(t.id))||words.find(t=>t.w.length<=side&&t.w.length>=5)||words[0],131328,rnd()<.5?1:512)
 while(entries.length<target){
 let choice,high=-Infinity
 for(const [anchor,v] of grid){
 if(v.full)continue
 const d=513-v.e.d, perpendicular=v.e.d
 outer:for(const [t,i] of idx[v.c]){
 if(used.has(t))continue
 let p=anchor-d*i,end=p+d*(t.w.length-1)
 if(grid.has(p-d)||grid.has(end+d))continue
 let hits=0,boost=0
 for(let k=0,m=p;k<t.w.length;k++,m+=d){
 const z=grid.get(m)
 if(z){
 if(z.c!==t.w[k]||z.full||z.e.d===d)continue outer
 hits++;if(z.e.hits===1)boost++
 }else if(grid.has(m-perpendicular)||grid.has(m+perpendicular))continue outer
 }
 let w=Math.max(right,end%512)-Math.min(left,p%512)+1,h=Math.max(bottom,end>>9)-Math.min(top,p>>9)+1
 let value=hits*29+boost*2-4*Math.max(w,h)-w*h*.12-6*Math.max(0,w-side,h-side)+Math.min(6,t.w.length)*1.2+rnd()*5+(fav.has(t.id)?200:0)
 if(value>high){high=value;choice=[t,p,d]}
 }
 }
 if(!choice)break
 add(...choice)
 }
 let width=right-left+1,height=bottom-top+1
 let score=entries.length*10000+entries.filter(t=>fav.has(t.id)).length*500+cross*21-entries.filter(t=>t.hits===1).length*4-width*height*.5-Math.abs(width-height)*6-10*Math.max(0,width-side,height-side)
 if(score>best){
 best=score
 const starts=[...new Set(entries.map(t=>t.p))].sort((a,b)=>a-b)
 entries.sort((a,b)=>a.d-b.d||a.p-b.p)
 let cells={}
 entries.forEach((t,i)=>{
 t.num=starts.indexOf(t.p)+1
 t.keys=Array.from(t.w,(c,k)=>{
 let m=t.p+k*t.d,j=((m>>9)-top)*width+m%512-left
 ;(cells[j]??={c,ids:[],num:starts.indexOf(m)+1}).ids.push(i)
 return j
 })
 })
 result={entries,cells,width,height,cross}
 }
 }
 return result
}
// 똑같은 단어 묶음을 순서나 배치만 바꿔 풀어도 이미 정답을 본 판이에요. (일부만 겹치는 판은 새 판으로 봐요)
export function isPractice(g,history=[]){
 if(g.mode==='review'||g.mode==='retry')return true
 return history.some(row=>{
 if(g.mode==='daily'&&g.seed===(row.extra?.seed??row.seed))return true
 const words=new Set((row.items||row.entries||[]).map(t=>t.w))
 return words.size===g.entries.length&&g.entries.every(t=>words.has(t.w))
 })
}
export function grade(g){
 const items=g.entries.map(({id,w,keys},i)=>({id,w,ok:!g.miss[i]&&keys.every(k=>g.input[k]===g.cells[k].c),hint:g.help[i]||0}))
 const total=items.length,ok=items.filter(t=>t.ok).length
 const base=Math.max(0,Math.round(100*ok/total)-g.cost),score=g.mode==='retry'?0:base // 연습은 0점이지만 별은 맞힌 만큼
 return {items,total,ok,score,stars:base>=95?3:base>=75?2:base>=50?1:0}
}
