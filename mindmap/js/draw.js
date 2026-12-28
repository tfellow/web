import {layout,wrap} from './layout.js'
import {childrenOf} from './store.js'
const choices=list=>list.map(([id,name])=>({id,name}))
export const LOOKS=choices([['paper','색연필'],['clean','깔끔'],['chalk','칠판'],['garden','정원'],['space','밤하늘'],['bubble','비눗방울']])
export const SHAPES=choices([['both','양쪽으로'],['right','오른쪽으로'],['down','아래로'],['time','차례대로']])
const light=['#169079','#e47836','#5086cc','#ce526d','#83a339','#9562b2','#e4ab2c','#219ab2','#b46e48','#cb629c','#85918e','#263936']
const dark=['#69e2c0','#ffaf6a','#8cc8ff','#ff96ab','#c2e576','#dab1ff','#ffe585','#83ecff','#edbb93','#ffb4e5','#afbfcd','#ffffff']
export function palette(look){
  const i=Math.max(0,LOOKS.findIndex(o=>o.id===look)),night=i===2||i===4
  return {look:LOOKS[i].id, bg:['#fffaf0','#ffffff','#153e35','#f6fae9','#101d39','#fff6fa'][i],ink:night?'#fffef1':'#172e30',colors:night?dark:light,night}
}
let pen
const cache=new Map()
function measure(n,d,p,author,compact,tight=0){
  const size=compact?(d?19:22):d===0?28:d===1?22:18
  const font=(d<2?750:600)+' '+size+'px '+(p.look==='chalk'?'"Comic Sans MS","Malgun Gothic",cursive':p.look==='paper'&&!d?'"Georgia","Malgun Gothic",serif':'"Pretendard Variable","Malgun Gothic",sans-serif')
  const text=[n.emoji,n.text,['','★','?','✓'][n.mark]].filter(Boolean).join(' ')||'…'
  const key=JSON.stringify([font,text,n.note?1:0,author,p.look,compact,tight])
  if(cache.has(key))return cache.get(key)
  pen??=document.createElement('canvas').getContext('2d')
  pen.font=font
  const width=s=>pen.measureText(s).width
  // 긴 낱말 하나(Vocabulary, responsibility)는 중간에서 끊지 않고 칸을 넓힌다. 아주 긴 글자 덩어리만 끊는다 (Claude)
  const word=Math.max(...text.split(/\s+/).map(width))+1
  const rows=wrap(text,width,Math.max((compact?(d?7:5.5):16)*size,Math.min(word,11*size)))
  const lh=Math.ceil(size*1.35), pad=compact?26:d===0?64:d===1?46:30
  const w=Math.ceil(Math.max(compact?88:d===0?144:d===1?106:64,author?Math.min(300,author.length*14)+24:0,Math.max(...rows.map(width))+pad+(n.note?25:0)+(p.look==='space'?16:0)))
  const h=Math.max(d>1?44-Math.round(12*tight):44,lh*rows.length+(d===0?38:d===1?24:15-Math.round(8*tight))+(author?20:0))
  const result={rows,font,lh,w,h,author}
  if(cache.size>4000)cache.clear()
  cache.set(key,result)
  return result
}
export function scene(nodes,{look,shape,fold,names,compact,tight=0,roomy=compact}={}){
  const p=palette(look),view=nodes instanceof Map?nodes:new Map(Array.from(nodes,n=>[n.id,n]))
  const name=typeof names==='function'?names:n=>names?.get?.(n.by)||names?.[n.by]||''
  const data=layout(view,{shape,fold,compact,space:roomy?55:tight?9:26,measure:(n,d)=>measure(n,d,p,name(n),compact,tight)})
  return {...data,p}
}
// 이 크기(w×h)에 글자가 가장 크게 들어가는 배치를 고른다. 폭을 좁게 접거나(compact), 줄 간격을 줄인다(tight).
// now를 주면 15% 넘게 나아질 때만 바꾼다: 함께 쓰는 동안 지도가 자꾸 흔들리지 않게 (Claude)
const STYLES=[[false,0],[true,0],[false,1],[true,1]].map(([compact,tight])=>({compact,tight,roomy:false}))
export function best(nodes,opts,w,h,now,max=Infinity){
  let pick,top=0
  for(const style of STYLES){
    const s=scene(nodes,{...opts,...style})
    if(style.tight&&s.boxes.size<=30)continue
    let z=Math.min(max,w/s.bounds.w,h/s.bounds.h)
    if(now===style)z*=1.15
    if(z>top*1.03){top=z;pick=s;pick.style=style;pick.zoom=Math.min(w/s.bounds.w,h/s.bounds.h)}
  }
  return pick
}
export function edge({a,b,axis},p){
  const route=axis==='route',v=axis==='y',s=route?1:b.side
  const base=t=>p.look==='paper'&&t.depth>1?t.h/2-3:0
  let x=a.x,y=a.y,X=b.x,Y=b.y
  if(v){y+=s*a.h/2;Y-=s*b.h/2}
  else{x+=s*(a.w/2-5);X-=s*(b.w/2-2);y+=base(a);Y+=base(b)}
  const dx=X-x,dy=Y-y
  const d='M'+x+' '+y+' C'+(v?[x,y+dy*.56,X,Y-dy*.56,X,Y]:[x+dx*.48,y,X-dx*.56,Y,X,Y]).join(' ')
  const color=p.colors[b.color-1],width=p.look==='clean'?2:p.look==='space'?1.6:b.depth===1?6:b.depth===2?3.6:2.3
  const out=[[d,color,width,p.look==='chalk'?'8 1':route?'11 8':'']]
  if(['paper','chalk'].includes(p.look))out.push([d,color,1.2,'4 3 9 2',width*.62])
  if(p.look==='garden'){
    const u=x+dx/2,t=y+dy/2
    out.push([('M'+u+' '+t+'q-13 -3 -15 -16q15 2 15 16m0 0q12 1 17 13q-14 1 -17 -13'),'#679342',2,'',0,true])
  }
  return out
}
export function relation({a,b,cx,cy,node},p){
  function rim(t){
    const x=cx-t.x,y=cy-t.y,k=Math.max(1,Math.abs(x)*2/(t.w+6),Math.abs(y)*2/(t.h+6))
    return [t.x+x/k,t.y+y/k]
  }
  const [x,y]=rim(a),[X,Y]=rim(b),angle=Math.atan2(Y-cy,X-cx)
  const tip=r=>[X-12*Math.cos(angle+r),Y-12*Math.sin(angle+r)].join(' ')
  return {paths:[['M'+x+' '+y+' Q'+[cx,cy,X,Y].join(' '),p.ink,1.8,'6 7'],['M'+tip(.45)+' L'+X+' '+Y+' '+tip(-.45),p.ink,2.2]],x:(x+X+2*cx)/4,y:(y+Y+2*cy)/4,text:node.text}
}
export function paintNode(c,b,p){
  const {w,h,depth:d,node:n,rows,font,lh,author}=b
  const {look,ink,bg,night}=p, color=p.colors[b.color-1]
  const root=!d, small=d>1, paper=look==='paper', garden=look==='garden'
  const fill=night?bg:'#ffffff'
  function box(radius,inside,border,line=2,inset=2){
    c.beginPath();c.roundRect(inset,inset,w-2*inset,h-2*inset,radius)
    if(inside){c.fillStyle=inside;c.fill()}
    if(border){c.strokeStyle=border;c.lineWidth=line;c.stroke()}
  }
  function dot(x,y,r,col){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=col;c.fill()}
  c.save()
  c.lineCap='round'
  if(root){
    const base=n.color>0&&n.color<=12?color:{paper:'#194f46',clean:'#203950',garden:'#315931',bubble:'#913d66',space:'#293766',chalk:'#153e35'}[look]
    box(garden?[32,8]:look==='clean'?14:40,base,night?'#ffda85':base,3)
    if(n.color)box(garden?[32,8]:look==='clean'?14:40,'#071e2bad')
    if(look==='bubble'){dot(22,16,7,'#ffffff77');dot(35,11,3,'white')}
    if(look!=='clean'){ c.setLineDash(look==='chalk'?[7,2]:[]);box(garden?[26,6]:34,null,'#ffffff73',1.3,7)}
  }else if(paper&&small){
    c.strokeStyle=color;c.lineWidth=2
    c.beginPath();c.moveTo(2,h-3);c.quadraticCurveTo(w*.4,h-1,w-2,h-4);c.stroke()
  }else if(look==='space'){
    box(30,bg,color+'88',1.3)
    dot(12,h/2,12,color+'28')
    c.strokeStyle=color;c.lineWidth=1;c.beginPath();c.ellipse(12,h/2,12,4,-.5,0,7);c.stroke()
    dot(12,h/2,9,color+'42');dot(12,h/2,5,color);dot(11,h/2-2,1.6,'white')
  }else if(look==='chalk'){
    c.setLineDash([10,1,3,1]);box(14,bg,color,2.5);box(15,null,color+'77',1,5)
  }else if(look==='clean'){
    // 점은 짧은 글과 겹쳐서 왼쪽 안쪽의 색 띠로 (Claude)
    box(12,fill);c.save();c.beginPath();c.roundRect(2,2,w-4,h-4,12);c.clip();c.fillStyle=color;c.fillRect(2,2,6,h);c.restore();box(12,null,color,1.7)
  }else if(look==='bubble'){
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'white');g.addColorStop(.3,color+'24');g.addColorStop(.74,color+'55');g.addColorStop(1,color+'26')
    box(h/2,g,color,1.6);box(h/2,null,'#ffffffcc',2,6);dot(14,12,5,'white');dot(22,8,2,'white')
  }else if(garden){
    box(small?[24,5]:[6,28],fill,color)
    box(small?[24,5]:[6,28],color+'2f')
    if(!small){
      for(let i=0;i<5;i++)dot(10+7*Math.cos(1.257*i),11+7*Math.sin(1.257*i),5,color)
      dot(10,11,4,'#ffed9b')
    }
  }else{
    box([23,16,22,14],bg);box([23,16,22,14],color+'38',color,1.7)
    c.setLineDash([13,3,4,1]);box([18,11,17,9],null,color+'77',1,5)
  }
  c.fillStyle=root?'#ffffff':ink;c.textBaseline='middle';c.textAlign='center';c.font=font
  rows.forEach((r,i)=>c.fillText(r,w/2-(n.note?10:0)+(look==='space'&&!root?5:0),h/2+(i-(rows.length-1)/2)*lh-(author?10:0),w-18-(n.note?20:0)))
  if(author){c.font='600 14px "Malgun Gothic",sans-serif';c.fillText(author,w/2,h-16,w-20)}
  if(n.note){
    c.setLineDash([]);c.strokeStyle=root?'white':ink;c.lineWidth=1.7
    c.strokeRect(w-25,h/2-8,13,16)
    for(let i=-3;i<=3;i+=5)c.strokeRect(w-22,h/2+i,7,.4)
  }
  c.restore()
}
export function paint(c,s){
  c.lineCap='round';c.lineJoin='round'
  function paths(list){
    for(const [d,col,l,dash,dy,fill] of list){
      c.save();c.translate(0,dy||0);c.strokeStyle=c.fillStyle=col;c.lineWidth=l
      if(dash)c.setLineDash(dash.split(' ').map(Number))
      const path=new Path2D(d)
      if(fill)c.fill(path)
      c.stroke(path);c.restore()
    }
  }
  for(const e of s.lines)paths(edge(e,s.p))
  for(const link of s.links){
    const r=relation(link,s.p);paths(r.paths)
    if(r.text){
      c.font='600 15px sans-serif';c.textAlign='center';c.textBaseline='middle'
      const w=Math.min(180,c.measureText(r.text).width+14)
      c.fillStyle=s.p.bg;c.fillRect(r.x-w/2,r.y-12,w,24);c.fillStyle=s.p.ink;c.fillText(r.text,r.x,r.y,w-8)
    }
  }
  for(const b of s.boxes.values()){
    c.save();c.translate(b.x-b.w/2,b.y-b.h/2);paintNode(c,b,s.p);c.restore()
  }
}
export function render(canvas,s,w,h,pad=18,max=Infinity){
  canvas.width=w;canvas.height=h
  const c=canvas.getContext('2d'),b=s.bounds
  c.fillStyle=s.p.bg;c.fillRect(0,0,w,h)
  if(s.p.look==='space'){
    for(let i=1;i<=Math.min(1500,w*h/2400);i++){
      c.fillStyle=i%5?'#f5f7ff80':'#fff4c8'
      c.beginPath();c.arc((i*1471)%w,(i*i*113)%h,i%5?.9:1.7,0,7);c.fill()
    }
  }
  const z=Math.min(max,(w-2*pad)/b.w,(h-2*pad)/b.h)
  c.translate(w/2,h/2);c.scale(z,z);c.translate(-b.left-b.w/2,-b.top-b.h/2)
  paint(c,s)
  return canvas
}
export function thumb(canvas,nodes=[],opts={}){
  const {width=480,height=300,fold,seen=340}=opts // seen: 화면에서 보이는 너비(px). 넓을수록 깊은 생각까지 그린다
  const pad=Math.min(width,height)*.05,max=width/330
  const all=new Map(Array.from(nodes.values(),n=>[n.id,n]))
  if(fold)return render(canvas,scene(all,opts),width,height,pad)
  // 글자가 읽힐 때까지 줄인다: 그대로 → 좁게 접어서 → 깊은 생각을 +n으로 묶어서 (Claude)
  const kids=childrenOf(all)
  const under=id=>(kids.get(id)||[]).reduce((n,x)=>n+1+under(x.id),0)
  function cut(depth){
    const view=new Map()
    const put=(n,d)=>{
      const more=d===depth?under(n.id):0
      view.set(n.id,more?{...n,text:n.text+' +'+more}:n)
      if(d<depth)for(const x of kids.get(n.id)||[])put(x,d+1)
    }
    if(all.has('root'))put(all.get('root'),0)
    for(const n of all.values())if(n.link)view.set(n.id,n)
    return view
  }
  let best,top=0
  for(const [depth,compact] of [[99,false],[99,true],[3,true],[2,true],[1,false],[1,true]]){
    if(depth===99&&all.size>70)continue
    const s=scene(cut(depth),{...opts,compact})
    const letter=18*Math.min(max,(width-2*pad)/s.bounds.w,(height-2*pad)/s.bounds.h)/width
    if(letter>top*1.12){best=s;top=letter}
    if(top>=8.3/seen)break
  }
  return render(canvas,best||scene(all,opts),width,height,pad,max)
}
export async function toPng(nodes,opts={}){
  await document.fonts.ready
  const s=scene(nodes,opts),{w,h}=s.bounds
  const z=Math.min(opts.scale||2,15000/(w+80),15000/(h+80),Math.sqrt(36000000/((w+80)*(h+80))))
  const canvas=render(document.createElement('canvas'),s,Math.ceil((w+80)*z),Math.ceil((h+80)*z),36*z)
  return new Promise((ok,no)=>canvas.toBlob(b=>b?ok(b):no(new Error('그림을 만들 수 없어요.'))))
}
export {printMaps} from './ed-print.js'



