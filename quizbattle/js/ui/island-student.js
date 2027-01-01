import {best,cross,worth,stamp} from '../game/island.js'
import {face} from './face.js'
import {sound} from '../audio/engine.js'

const directions=['왼쪽 위','위','오른쪽 위','왼쪽','','오른쪽','왼쪽 아래','아래','오른쪽 아래']
export function movePad({progress,map,owners,team,teams=[],avatar,seconds=4,done}){
 const p={...progress,lit:{...progress.lit}},path=[],held={...owners},id=team?.id??team
 const root=document.createElement('div')
 root.className='movePad'
 root.innerHTML='<strong aria-live="polite"></strong><div class="stepGrid"></div><b></b>'
 const title=root.firstChild,grid=root.children[1],limit=seconds*1000
 // 제출한 문제는 계속 잠그고 이동판만 입력을 받아요.
 queueMicrotask(()=>{
  const form=root.closest('form.answering[inert]'),box=root.closest('.strolling')
  if(!form||box?.parentElement!==form)return
  for(const child of form.children)if(child!==box)child.inert=true
  form.inert=false
  form.removeAttribute('aria-busy')
 })
 let frame,end,finished=false
 function choose(c,auto=false){
  if(finished||!root.isConnected)return
  cancelAnimationFrame(frame)
  const from=p.pos,keyboard=grid.contains(document.activeElement)
  path.push(c)
  p.pos=c
  const lit=[c]
  if(p.spark>0){
   lit.push(...cross(c,map))
   p.spark--
  }
  for(const cell of lit){
   p.lit[cell]=stamp(map,0)
   held[cell]=id
  }
  sound('lamp')
  if(--p.moves>0){
   render(from)
   if(keyboard&&!auto)grid.querySelector('button')?.focus()
  }else{
   finished=true
   grid.inert=true
   title.textContent='불을 켰어요!'
   const token=grid.querySelector('.myStep')
   const target=grid.querySelector('[data-cell="'+c+'"]')
   const dx=from%map.cols-c%map.cols,dy=Math.floor(from/map.cols)-Math.floor(c/map.cols)
   for(const animation of token.firstChild.getAnimations())animation.cancel()
   target.replaceChildren(token.firstChild)
   target.classList.add('myStep')
   token.classList.remove('myStep')
   token.textContent='✦'
   slide(target.firstChild,dx,dy)
   root.lastChild.textContent='이동을 마쳤어요'
   done(path)
  }
 }
 function tick(){
  if(!root.isConnected||finished)return
  const left=end-performance.now()
  if(left<=0)return choose(best(p,map,p.pos,owners?held:null,id),true)
  grid.style.setProperty('--left',left/limit*100+'%')
  frame=requestAnimationFrame(tick)
 }
 function slide(el,dx,dy){
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   el.animate([{transform:`translate(${dx*170}%,${dy*170}%)`},{}],220)
  }
 }
 function render(from){
  title.textContent='어디로 갈까요? · '+p.moves+'번 남았어요'
  root.lastChild.textContent=p.spark>0?'🔥 불꽃! 둘레까지 환해져요':'시간이 지나면 알아서 움직여요'
  const {cols,rows}=map,x=p.pos%cols,y=Math.floor(p.pos/cols)
  grid.replaceChildren()
  const preview=c=>{
   const area=p.spark>0?[c,...cross(c,map)]:[]
   for(const el of grid.children)el.classList.toggle('sparkArea',area.includes(Number(el.dataset.cell)))
  }
  directions.forEach((dir,i)=>{
   const a=x+i%3-1,b=y+Math.floor(i/3)-1,c=b*cols+a
   const sea=a<0||a>=cols||b<0||b>=rows
   const el=document.createElement(sea||!dir?'div':'button')
   grid.append(el)
   if(sea){
    el.className='seaStep'
    el.textContent='≈'
    return
   }
   el.dataset.cell=c
   if(!dir){
    el.className='myStep'
    el.innerHTML='<span>'+face(avatar)+'</span>'
    if(from!=null)slide(el.firstChild,x-from%cols,y-Math.floor(from/cols))
    return
   }
   const owner=teams.find(t=>t.id===held[c]),n=worth(p,c,map)
   el.type='button'
   el.setAttribute('aria-label',`별 ${n}개, ${dir}`+(owner?', '+owner.name:''))
   el.innerHTML=`★ ${n}${owner?'<small>'+face(owner.avatar)+'</small>':''}`
   if(owner)el.style.setProperty('--lit',owner.color)
   el.onpointerenter=el.onfocus=()=>preview(c)
   el.onpointerleave=el.onblur=()=>preview(p.pos)
   el.onclick=()=>choose(c)
  })
  preview(p.pos)
  grid.style.setProperty('--left','100%')
  end=performance.now()+limit
  frame=requestAnimationFrame(tick)
 }
 render()
 return root
}
