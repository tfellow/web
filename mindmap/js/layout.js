import {childrenOf} from './store.js'

export function wrap(text, width, limit, max=4) {
  const lines=[]
  let line=''
  for(const ch of text){
    if(ch==='\n'||(line && width(line+ch)>limit)){
      const split=ch!=='\n'&&ch!==' '?line.lastIndexOf(' '):-1
      const carry=split>0&&width(line.slice(split+1)+ch)<=limit
      lines.push((carry?line.slice(0,split):line).trimEnd())
      line=carry?line.slice(split+1):''
      if(lines.length===max) {
        let end=Array.from(lines.pop())
        while(end.length && width(end.join('')+'…')>limit) end.pop()
        return [...lines,end.join('')+'…']
      }
    }
    if(ch!=='\n'&&(line||ch!==' ')) line+=ch
  }
  return [...lines,line]
}

// Coordinates are centres. Pack siblings against the occupied interval at each depth.
export function layout(nodes,{shape='both',compact=false,space=compact?55:26,measure=()=>({w:130,h:54}),fold=new Set()}={}){
  const view=nodes instanceof Map?nodes:new Map(nodes.map(n=>[n.id,n]))
  const kids=childrenOf(view), boxes=new Map(),lines=[],links=[]
  const time=shape==='time', vertical=time||shape==='down', split=!vertical&&shape!=='right'
  const levels=[], gap=vertical?32:space
  function build(n,d,color,index){
    const m=measure(n,d)
    const b={...m,id:n.id,node:n,depth:d,color:Number.isInteger(n.color)&&n.color>0&&n.color<=12?n.color:color,index,children:[]}
    boxes.set(n.id,b)
    b.span=vertical?m.w:m.h
    b.len=vertical?m.h:m.w
    levels[d]=Math.max(levels[d]||0,b.len)
    if(!fold.has(n.id)) b.children=(kids.get(n.id)||[]).map((c,i)=>build(c,d+1,d?b.color:i%10+1,i))
    return b
  }
  function pack(list){
    const lo=[],hi=[]
    for(const b of list){
      let x=0
      for(let i=0;i<Math.min(hi.length,b.lo.length);i++) x=Math.max(x,hi[i]+gap-b.lo[i])
      b.offset=x
      b.lo.forEach((v,i)=>{
        lo[i]=Math.min(lo[i]??Infinity,v+x)
        hi[i]=Math.max(hi[i]??-Infinity,b.hi[i]+x)
      })
    }
    const mid=(list.at(-1)?.offset||0)/2
    for(const b of list) b.offset-=mid
    return [lo.map(x=>x-mid),hi.map(x=>x-mid)]
  }
  function contours(b){
    b.children.forEach(contours)
    const [l,h]=pack(b.children)
    b.lo=[-b.span/2,...l]; b.hi=[b.span/2,...h]
  }
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
  function include(x,y,w,h){
    left=Math.min(left,x-w/2);right=Math.max(right,x+w/2)
    top=Math.min(top,y-h/2);bottom=Math.max(bottom,y+h/2)
  }
  const root=build(view.get('root')||{id:'root',text:''},0,12,0)
  const dist=[0]
  for(let i=1;i<levels.length;i++) dist.push(dist[i-1]+(levels[i-1]+levels[i])/2+(vertical?62:compact?32:i===1?92:68))
  function position(b,u,v,side){
    b.x=vertical?u:v;b.y=vertical?v:u;b.side=side
    include(b.x,b.y,b.w,b.h)
  }
  function place(p,b,u,side){
    position(b,u,side*(dist[b.depth]-(time?dist[1]:0)),side)
    lines.push({a:p,b,axis:time&&b.depth===1?'route':vertical?'y':'x'})
    for(const c of b.children) place(b,c,u+c.offset,side)
  }
  position(root,0,0,1)
  const mains=root.children
  mains.forEach(contours)
  if(time){
    let x=root.w/2, prev=root
    for(const b of mains){
      x+=66-Math.min(...b.lo)
      place(prev,b,x,b.index%2?1:-1)
      x+=Math.max(...b.hi);prev=b
    }
  }else{
    const groups=[[],[]],weights=[0,0]
    for(const b of mains){
      const i=split&&(b.node.side===-1||(!b.node.side&&weights[0]>weights[1]))?1:0
      weights[i]+=Math.max(...b.hi.map((h,k)=>h-b.lo[k]))+gap
      groups[i].push(b)
    }
    groups.forEach((list,i)=>{
      pack(list)
      for(const b of list) place(root,b,b.offset,i?-1:1)
    })
  }
  for(const n of view.values()) if(n.link){
    const a=boxes.get(n.parent),b=boxes.get(n.link)
    if(!a||!b||a===b)continue
    const mx=(a.x+b.x)/2,my=(a.y+b.y)/2
    const horiz=Math.abs(a.x-b.x)>=Math.abs(a.y-b.y)
    const cx=horiz?mx:mx+Math.sign(mx||1)*Math.max(92,root.w+65-Math.abs(mx))
    const cy=horiz?my+Math.sign(my||-1)*Math.max(92,root.h+65-Math.abs(my)):my
    links.push({a,b,cx,cy,node:n})
    include(cx,cy,200,48)
  }
  return {boxes,lines,links,bounds:{left,top,right,bottom,x:left,y:top,w:right-left,h:bottom-top}}
}

