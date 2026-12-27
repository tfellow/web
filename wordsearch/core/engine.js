export const dirs=[[1,0],[0,1],[1,1],[-1,1],[-1,0],[0,-1],[-1,-1],[1,-1]]
const reverse=s=>[...s].reverse().join('')
export const banned='nff phz shpx fuvg ovgpu phag qvpx pbpx cvff fyhg juber penc qnza fuvg gvg gvgf cnt frk cravf intvan cbea onyyf obbo obbof nany jnax gjng xvxr avttn avtre fuvgf fhpx cevpx fcrez'.split(' ').filter(s=>s.length>=3).map(s=>s.replace(/[a-z]/g,c=>String.fromCharCode(97+(c.charCodeAt(0)-84)%26)))
const norm=s=>s?.trim().toLowerCase().replaceAll('~','____')
export function conflict(a,b){
 return [b.w,reverse(b.w)].some(w=>w.includes(a.w)||a.w.includes(w))||['ko','en'].some(k=>norm(a[k])&&norm(a[k])===norm(b[k]))
}
const blocked=new RegExp([...banned,...banned.map(reverse)].join('|'))
export const allowed=w=>/^[a-z]{3,12}$/.test(w)&&!blocked.test(w)
export function make(pool,level,seed){
 let state=2166136261
 for(const c of String(seed))state=Math.imul(state^c.charCodeAt(),16777619)
 const rand=n=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296*n)|0
 const list=pool.filter(a=>allowed(a.w)), count=4+level*2
 if(!list.length)throw Error('다른 범위나 단어를 골라 주세요.')
 let best=[]
 for(let t=0;t<12;t++){
  const pick=[]
  for(let i=0;i<list.length&&pick.length<count;i++){
   const j=i+rand(list.length-i)
   ;[list[i],list[j]]=[list[j],list[i]]
   if((t>=6||list[i].w.length<=count+2)&&!pick.some(a=>conflict(a,list[i])))pick.push(list[i])
  }
  if(pick.length>best.length)best=pick
  if(best.length===count)break
 }
 const root={}
 for(const w of [...banned,...best.map(a=>a.w)]){
  for(const s of [w,reverse(w)]){
   let p=root
   for(const c of s)p=p[c]??={}
   p.end=w
  }
 }
 const alphabet='eeeeeeeeeeettttttttaaaaaaaoooooooiiiiiinnnnnnsssssshhhhhhrrrrrrddddllllcccuuummwwffggyyppbbvkjxqz'
 for(let n=Math.max(count+2,...best.map(a=>a.w.length));n<=18;n+=2){
  const grid=Array(n*n), targets=new Set(best.map(a=>a.w))
  for(let attempt=0;attempt<36;attempt++){
   grid.fill('')
   const words=[]
   for(const a of [...best].sort((a,b)=>b.w.length-a.w.length)){
    let path
    for(let r=0;r<120;r++){
     const [dx,dy]=dirs[rand([0,2,4,8,8][level])]
     const m=a.w.length-1,x=rand(n-Math.abs(dx)*m)+Math.max(0,-dx*m),y=rand(n-Math.abs(dy)*m)+Math.max(0,-dy*m)
     const cells=Array.from(a.w,(_,i)=>x+y*n+i*(dx+dy*n))
     if(cells.every((k,i)=>!grid[k]||grid[k]===a.w[i])){
      cells.forEach((k,i)=>grid[k]=a.w[i]);path=cells;break
     }
    }
    if(!path)break
    words.push({...a,path,hint:0,done:false})
   }
   if(words.length!==best.length)continue
   for(let fill=0;fill<5;fill++){
    const board=grid.map(c=>c||alphabet[rand(alphabet.length)])
    const seen=new Set()
    let valid=true
    scan:for(let k=0;k<n*n;k++)for(let d=0;d<4;d++){
     const [dx,dy]=dirs[d]
     let p=root
     for(let x=k%n,y=Math.floor(k/n);x>=0&&x<n&&y<n;x+=dx,y+=dy){
      p=p[board[y*n+x]]
      if(!p)break
      if(p.end){
       if(!targets.has(p.end)||seen.has(p.end)){valid=false;break scan}
       seen.add(p.end)
      }
     }
    }
    if(valid)return {n,board,words,level,seed}
   }
  }
 }
 throw Error('겹치지 않게 놓기 어려워요. 단어를 조금 바꿔 주세요.')
}
export function snap(n,a,b){
 const x=a%n,y=Math.floor(a/n),u=b%n-x,v=Math.floor(b/n)-y
 const [dx,dy]=dirs[(Math.round(Math.atan2(v,u)*4/Math.PI)+8)%8===0?0:[0,2,1,3,4,6,5,7][(Math.round(Math.atan2(v,u)*4/Math.PI)+8)%8]]
 let k=0
 while(k<Math.max(Math.abs(u),Math.abs(v))&&[x+dx*(k+1),y+dy*(k+1)].every(t=>t>=0&&t<n))k++
 return a+k*(dx+n*dy)
}
export function mark(g,a,b){
 const w=g.words.find(({done,path:p})=>!done&&(a===p[0]&&b===p.at(-1)||b===p[0]&&a===p.at(-1)))
 if(w)w.done=true
 return w
}
export const points=hint=>hint>=3?0:100-25*hint
export function result(g){
 const items=g.words.map(({id,w,hint,done})=>({id,w,ok:!!done&&hint<3,hint:Math.min(hint,2)}))
 const ok=items.filter(x=>x.ok).length,total=items.length
 const score=items.reduce((s,x)=>s+(x.ok?points(x.hint):0),0)
 return {items,total,ok,score,hints:g.words.reduce((s,w)=>s+w.hint,0),extra:{seed:g.seed,size:g.n,revealed:g.words.filter(w=>w.hint===3).map(w=>w.id),stars:Math.floor(score*3/(100*total))}}
}
