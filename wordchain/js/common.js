import * as api from './api.js?v=2'
import {loadDict} from './dict.js?v=2'
import {main,div,btn,link,el,sky,scene,query,put} from './ui.js?v=2'
export const brand=()=>div('brand','MYeVerse',el('span','',' ✦  MY Word Chain'))
export const logo=()=>div('logo',div('eyebrow','✦  MYeVerse  ·  영어 끝말잇기  ✦'),el('h1','','MY Word',el('br'),el('span','','Chain')))
export const logout=()=>btn('로그아웃',async()=>{await api.signOut();location.href=location.pathname},'small')
export async function boot(teacher,ready){
 sky(-1)
 main.replaceChildren(div('loading','✦  낱말 기차를 불러와요…'))
 const [{user},dict,extra]=await Promise.all([api.init(),loadDict(),api.dictExtra()])
 dict.extend(extra.add,extra.block)
 if(scene&&api.isMock){
  const demo=await import('./demo.js?v=2')
  return ready(demo.me,dict,demo)
 }
 function start(u){
  if(u&&(!teacher||u.isTeacher))return ready(u,dict)
  if(u&&teacher){location.replace('index.html');return}
  main.replaceChildren(div('page splash',logo(),div('panel stack',el('h2','',teacher?'전자칠판에 오신 걸 환영해요':'우주 낱말 기차에 올라타요!'),btn('로그인하고 시작해요',async()=>{
   const p=await api.signIn()
   if(p?.isTeacher&&!teacher)location.href='teacher.html'
   else if(p&&!p.isTeacher&&teacher)location.href='index.html'
   else if(p)start(p)
  },'primary'),link('설명서','guide.html'),api.isMock?div('muted','모의 수업 · 같은 브라우저의 탭끼리 연결돼요'):null)))
 }
 start(user)
}
export function watch(id,create,gone){
 let view,status,ps=[],version=-1,off,now,dead
 const callbacks={onGone(){view?.dispose?.();gone()},onPlayers(list){ps=list;if(now)view?.update?.(now,ps)},onState(s){
  if(s.v<=version)return
  version=s.v;now=s
  s.last??={round:s.round-1,word:s.word,uid:null,kind:'undo',pts:0,bonus:0}
  if(s.status!==status){view?.dispose?.();status=s.status;view=create(s,ps)}
  view?.update?.(s,ps)
 },onEntry:x=>view?.bubble?.(x),onEcho:x=>view?.bubble?.(x)}
 Promise.resolve(api.room.subscribe(id,callbacks)).then(f=>{off=f;if(dead)f?.()})
 return ()=>{dead=true;off?.();view?.dispose?.()}
}
export function connection(){
 const e=div('connection','●')
 api.onConnection(s=>{e.className='connection '+s;put(e,s==='online'?'●':s==='offline'?'끊김':'연결 중')})
 return e
}
