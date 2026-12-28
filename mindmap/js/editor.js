import {openMap} from './api.js'
import {MapStore,WHY} from './store.js'
import {el,btn,ui} from './ed-ui.js'
import {surface} from './ed-surface.js'
import {writing} from './ed-write.js'
import {views} from './ed-views.js'
import {board} from './ed-board.js'

export const openEditor=(root,options)=>start(root,options,false)
export const openDraft=(root,options)=>start(root,options,true)

function localStore(o,handlers){
 const map={look:o.look||'paper',shape:o.shape||'both'}
 const initial=o.nodes?.length?o.nodes:[{id:'root',text:'가운데 주제'}]
 let s
 s=new MapStore('draft',{...handlers,storage:null,doc:null,call:async(fn,q)=>{
  if(fn!=='sync')return
  const nodes=s?[...s.view.values(),...[...s.base.keys()].filter(id=>!s.view.has(id)).map(id=>({id,dead:true}))]:initial
  return {nodes,role:'boss',here:[],me:1,map,no:[],rev:q.since+1}
 }})
 return s
}
async function start(root,o,draft){
 const ac=new AbortController(),app=el('div','ed-app'),top=el('div','ed-top'),stage=el('div','ed-stage'),quick=el('div','ed-quick card'),notice=el('div','ed-notice'),banner=el('div','ed-banner'),shut=el('div','ed-shut-note')
 const e={app,stage,top,quick,o,draft,events:{signal:ac.signal},board:!!o.board,fold:new Set(),newIds:new Set(),sel:''}
 stage.tabIndex=0;stage.setAttribute('aria-label','생각 지도')
 root.replaceChildren(app);app.append(top,notice,stage,banner,quick,shut)
 shut.hidden=true
 ui(e)
 const exit=()=>{
  if(draft&&(e.dirty||e.input.value))e.menu('바꾼 틀을 두고 나갈까요?', [['저장하지 않고 나가기',o.onExit]])
  else o.onExit()
 }
 const back=btn('나가기',exit,'back','',draft),title=el('div','ed-title'),name=el('strong'),state=el('span')
 title.append(name,state);top.append(back,title);state.textContent='지도를 여는 중이에요'
 quick.hidden=true
 let ready=false,queued=false,wasEditable=false,previous=new Set(),pending='',ro
 const handlers={
  onChange({changed,gone}){
   if(!ready)return
   for(const id of changed)if(!previous.has(id))e.newIds.add(id)
   if(draft)e.dirty=true
   if(changed.size||gone.size)e.changed=true
   schedule()
  },
  onStatus(status){
   if(!ready)return
   if(status==='ok')pending=''
   if(['login','gone'].includes(status))rescue()
   schedule()
  },
  onReject(key,message){
   e.say(message||WHY[key]||WHY.bad)
   if(['closed','full','bad','friend','gone','fix'].includes(key))rescue()
  }
 }
 const s=e.s=draft?localStore(o,handlers):await openMap(o.mapId,handlers)
 e.banner=(label,fn)=>banner.replaceChildren(...(label?[btn(label,fn,'close','gold',true)]:[]))
 e.author=n=>{
  const p=s.person(n.by)
  return p?[p.nick,...(o.teacher&&!e.board?[p.name,p.number&&p.number+'번']:[])].filter(Boolean).join(' · '):''
 }
 e.recover=text=>{
  if(!text)return
  const a=el('textarea');a.readOnly=true;a.value=text
  e.dialog('저장하지 못한 글을 복사해 두세요',a,btn('글로 복사',()=>{e.dismiss();e.copy(text)},'','navy'))
 }
 function rescue(){
  const a=app.querySelector('dialog[open] textarea:not([readonly]),dialog[open] input:not([readonly])')
  const fields=[e.input,e.inline,e.activeRow,a].filter(Boolean)
  const composing=fields.find(f=>f.composing)
  if(composing){composing.addEventListener('compositionend',()=>{rescue();schedule()},{once:true});return}
  const text=[pending,...fields.map(f=>f.value)].filter(Boolean).join('\n')
  pending=''
  if(e.inline)e.commit(true)
  e.recover(text)
 }
 function schedule(){
  if(queued||e.closed)return
  queued=true;queueMicrotask(()=>{queued=false;if(!e.closed)e.refresh()})
 }
 e.filtered=()=>{
  if(e.board&&e.mode)return e.boardView()
  if(!e.branch||!s.view.has(e.branch))return s.view
  const keep=new Set(s.under(e.branch))
  for(let n=s.view.get(e.branch);n;n=s.view.get(n.parent))keep.add(n.id)
  return selectView(s,keep)
 }
 const undo=btn('되돌리기',()=>s.undo(),'undo'),redo=btn('다시 하기',()=>s.redo(),'redo')
 const friends=btn('함께 있는 친구',()=>{
  const list=participants()
  e.dialog('함께 있는 친구',...list.map(n=>el('div','chip',s.person(n)?.nick||'친구')))
 },'people','',true)
 function participants(){return [...new Set([s.me,...s.here.map(([n])=>n)])].filter(Boolean)}
 const guide=()=>e.dialog('수업 안내',el('p','ed-pre',s.map.act.guide))
 const comment=()=>e.dialog('선생님의 한마디',el('p','ed-pre',s.map.comment))
 const guideBtn=btn('수업 안내',guide,'note'),commentBtn=btn('선생님의 한마디',comment,'note','gold',true)
 const more=btn('메뉴',()=>e.menu('지도 메뉴',[
  !draft&&[e.outline?'지도':'글로 보기',e.toggleView],
  s.editable&&['되돌리기',()=>s.undo()],s.editable&&['다시 하기',()=>s.redo()],
  e.canStyle()&&['모습과 모양',e.styleMenu],['내보내기',e.exportMenu],
  s.map.act?.guide&&['수업 안내',guide],s.map.comment&&['선생님의 한마디',comment],
  s.map.act&&[e.authors?'누가 썼는지 숨기기':'누가 썼는지',()=>{e.authors=!e.authors;e.refresh()}],
  s.shared&&['함께 있는 친구',()=>friends.click()],
  e.canDone()&&[s.map.done?'완성 취소':'완성했어요',e.done],
  o.teacher&&!draft&&['전자칠판',e.enterBoard],['키보드 도움말',e.help]
 ]),'more')
 const use=btn('이 틀 쓰기',async()=>{
  if(s.view.size>150)return e.say('수업 틀에는 생각을 150개까지 넣을 수 있어요.')
  const nodes=[...s.under('root').map(id=>s.view.get(id)),...s.links]
  use.disabled=true
  try{await o.onSave(nodes,s.map.look,s.map.shape);e.dirty=false}catch(err){e.error(err)}finally{use.disabled=false}
 },'','navy')
 function chrome(){
  const m=s.map
  name.textContent=m.act?[m.act.title,m.klass,m.grp?m.grp+'모둠':''].filter(Boolean).join(' · '):s.root.text||'가운데 주제'
  name.title=name.textContent
  const status={offline:'인터넷이 끊겼어요. 다시 연결되면 저장할게요',login:'다시 로그인해 주세요.',gone:'지금은 이 지도를 열 수 없어요.'}[s.status]
  notice.hidden=!status
  if(status)notice.replaceChildren(el('span','',status),btn(s.status==='offline'?'다시 연결':'나가기',s.status==='offline'?()=>s.now():exit))
  state.textContent=draft?'수업 틀':status?'저장 대기 중':!s.saved?'저장하는 중':!s.editable?'함께 보기':'저장했어요'
  undo.disabled=!s.canUndo;redo.disabled=!s.canRedo
  friends.lastChild.textContent=participants().length
  friends.hidden=!s.shared;guideBtn.hidden=!m.act?.guide;commentBtn.hidden=!m.comment
  undo.hidden=redo.hidden=!s.editable
  e.viewChrome()
  quick.hidden=(!s.editable&&!e.input.composing)||!!e.mode||e.outline||['login','gone'].includes(s.status)
  top.hidden=e.board
  app.classList.toggle('ed-board',e.board)
 }
 e.refresh=()=>{
  app.classList.toggle('ed-shut',!s.root)
  shut.hidden=!!s.root
  if(!s.root){
   state.textContent={login:'다시 로그인해 주세요.',offline:'인터넷 연결을 기다리고 있어요.',gone:'이 지도는 볼 수 없어요.'}[s.status]||'지도를 여는 중이에요'
   shut.replaceChildren(el('strong','',state.textContent),
    el('p','muted',s.status==='gone'?'친구의 내 지도이거나, 지웠거나 숨긴 지도예요.':'잠시만 기다려 주세요.'),btn('홈으로',o.onExit,'','navy'))
   return
  }
  if(!ready)return
  if(wasEditable&&!s.editable)rescue()
  wasEditable=s.editable
  if(s.ops.length)pending=s.ops.flatMap(x=>[x.text,x.note]).filter(Boolean).join('\n')
  previous=new Set(s.view.keys())
  if(e.sel&&!s.view.has(e.sel)){if(e.inline&&!e.inline.composing)e.commit();e.sel=''}
  chrome()
  if(e.outline)e.renderOutline()
  else{e.paint();e.aim()}
  e.boardUpdate()
  e.changed=false
 }
 surface(e);writing(e);views(e);board(e)
 top.append(undo,redo,e.viewButtons,guideBtn,commentBtn,friends,e.styleButton,e.exportButton,e.doneButton,...(draft?[use]:[]),more)
 undo.classList.add('ed-undo');redo.classList.add('ed-redo')
 for(const a of [guideBtn,commentBtn,friends,e.styleButton,e.exportButton,e.doneButton])a.classList.add('ed-extra')
 const viewport=()=>{
  const v=window.visualViewport
  app.classList.toggle('ed-short',(v?.height||innerHeight)<485)
  app.style.height=(v?.height||innerHeight)+'px';app.style.top=(v?.offsetTop||0)+'px'
  app.style.setProperty('--ed-vh',app.style.height)
 }
 viewport()
 for(const type of ['resize','scroll'])window.visualViewport?.addEventListener(type,viewport,e.events)
 window.addEventListener('resize',viewport,e.events)
 window.addEventListener('online',()=>s.now(),e.events)
 window.addEventListener('beforeunload',ev=>{if(draft&&e.dirty){ev.preventDefault();ev.returnValue=''}},e.events)
 await s.ready
 ready=true;e.refresh()
 ro=new ResizeObserver(()=>{if(!e.outline&&stage.clientHeight)e.resize()});ro.observe(stage)
 if(e.board)e.enterBoard()
 if(s.map?.act?.guide&&!e.board){
  try{
   const key='mm.guide.'+s.id+'.'+s.me
   if(!localStorage.getItem(key)){guide();localStorage.setItem(key,'1')}
  }catch{}
 }
 return {close(){
  if(e.inline&&!e.inline.composing)e.commit()
  e.closed=true;ac.abort();ro.disconnect();e.cancelDrag();e.stopBoard();e.dismiss();clearTimeout(e.ease)
  s.focus();s.close();app.remove()
 }}
}
export function selectView(s,keep){
 return new Map([...s.view].filter(([id,n])=>n.link?keep.has(n.parent)&&keep.has(n.link):keep.has(id)))
}

