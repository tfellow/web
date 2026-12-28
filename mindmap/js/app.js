import {h,dialog} from './ui.js'
import {call,me,signOut} from './api.js'
import {teacher,valid,btn,link,homeLink,empty,report,composing} from './pg-common.js'
import {home,entrance,join} from './pg-home.js'

const header=document.querySelector('.top'),pages=document.querySelector('#pages'),nick=document.querySelector('#nick')
let active,serial=0,returnTo='#/',previous='',user
if(teacher)header.querySelector('.brand-title').href='teacher.html'
function leave(){
 const old=active
 active=null
 old?.instance?.close()
 old?.root.remove()
 header.hidden=pages.hidden=false
}
async function edit(opts,isDraft=false){
 const root=h('div.pg-editor'),session={root}
 const y=scrollY
 active=session
 header.hidden=pages.hidden=true
 document.body.append(root)
 const exit=()=>{
  if(session!==active)return
  if(isDraft){leave();scrollTo(0,y)}
  else location.hash=returnTo
 }
 try{
  const editor=await import('./editor.js')
  if(active!==session)return
  session.instance=await (isDraft?editor.openDraft(root,{...opts,onSave:(...values)=>{exit();opts.onSave(...values)},onExit:exit}):
    editor.openEditor(root,{...opts,teacher,me:user,onExit:exit,onOpenMap:id=>{if(valid(id))location.hash='/m/'+id}}))
  if(session!==active)session.instance.close()
 }catch(e){if(session===active)leave();throw e}
}
function account(){
 const name=h('input',{value:user.nick,maxLength:20,'aria-label':'닉네임'})
 return dialog('내 계정',close=>h('div.pg-stack',name,btn('닉네임 저장',async()=>{
  await call('nick',{nick:name.value});close();user.nick=name.value;profile()
 },'navy'),btn('로그아웃',async()=>{await signOut();location.replace(location.pathname)})))
}
function profile(){nick.replaceChildren(btn(user.nick,account,'plain','user'))}
async function route(quiet=false){
 const stamp=++serial,hash=location.hash||'#/',[,type,id,mode]=hash.split('/')
 if(!quiet){
  if(type==='m'&&!previous.startsWith('#/m/'))returnTo=teacher&&previous.startsWith('#/a/')&&!previous.endsWith('/edit')||previous==='#/students'?previous:'#/'
  previous=hash
  for(const x of document.querySelectorAll('dialog .x'))x.click()
  leave();scrollTo(0,0)
 }
 const host=h('div')
 if(!quiet)pages.replaceChildren(host)
 if(!quiet)host.textContent='지도를 준비하고 있어요…'
 try{
  const who=await me()
  if(stamp!==serial)return
  if(quiet&&user&&who&&user.teacher!==who.teacher)return location.reload()
  user=who
  if(!user){nick.replaceChildren();pages.replaceChildren(host);return entrance(host)}
  profile()
  if(teacher&&!user.teacher)pages.replaceChildren(host)
  if(teacher&&!user.teacher)return host.replaceChildren(empty('선생님 계정으로 들어와 주세요.'),link('학생 화면으로','./','navy'))
  if(type==='m'&&valid(id)){
   host.textContent=''
   return await edit({mapId:id,board:teacher&&mode==='board'})
  }
  if(type==='a'&&valid(id)){
   if(teacher&&mode==='edit')return await (await import('./pg-form.js')).lessonForm(host,user,{act:id},o=>edit(o,true))
   if(teacher||mode==='all')return await (await import('./pg-wall.js')).wall(host,id)
   return await join(host,user,id,mode==='seat')
  }
  if(teacher&&type==='new')return await (await import('./pg-form.js')).lessonForm(host,user,{act:valid(mode)?mode:null,copy:id==='copy',source:valid(id)?id:null},o=>edit(o,true))
  if(teacher&&type==='students')return await (await import('./pg-wall.js')).students(host)
  const acts=teacher?await call('teacher.acts'):[]
  if(stamp!==serial)return
  if(quiet&&composing)return
  const quick=quiet&&pages.querySelector('.pg-quick')
  pages.replaceChildren(host)
  home(host,user,acts.filter(a=>valid(a.id)),()=>route(true))
  if(quick)host.querySelector('.pg-quick')?.replaceWith(quick)
 }catch(e){
  if(stamp!==serial)return
  if(quiet)return report(e)
  if(!e.code)console.error(e)
  host.replaceChildren(homeLink(),empty(e.code?e.message:'지도를 불러오지 못했어요.'),btn('다시 시도',()=>route()))
 }
}
addEventListener('hashchange',()=>route())
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&!active&&!composing&&!document.querySelector('dialog[open]')&&(!location.hash||location.hash==='#/')&&!document.querySelector('#pages input:focus,#pages textarea:focus'))route(true)
})
window.visualViewport?.addEventListener('resize',()=>{
 const el=document.activeElement
 if(!active&&el.matches('input,textarea,select'))requestAnimationFrame(()=>el.scrollIntoView({block:'center'}))
})
route()