import * as api from './api.js'
import {encode} from './qr.js'
import {openHall,optionPanel,quiet,clean} from './hall.js?v=9'
import {poem,verse,panel as poemPanel,read as readPoem,look,calm,tint,ratio,ARTS,LONG} from './poem.js?v=9'
const {call}=api, main=document.querySelector('main'), nav=document.querySelector('nav'), teacher=location.pathname.endsWith('teacher.html')
const themes='plaster cork chalk window garden sea grid night'.split(' '), halls=['gallery','cork','string','starry'], hallNames=['빛의 미술관','추억의 보드','노을 빨랫줄','별빛 등불'], words=['재미있어요','공감해요','새로 알았어요','멋져요','마음이 따뜻해요','더 듣고 싶어요']
let user,B,all=[],list=[],watch,roster=[],names=false,mode,epoch=0,cleanup=[],edit,refresh,undo,detail
const el=(tag,cls='',...kids)=>{let x=document.createElement(tag);x.className=cls;x.append(...kids.filter(v=>v!=null&&v!==false));return x}
const div=(...k)=>el('div','',...k), row=(...k)=>el('div','row',...k), h=t=>el('h2','',t), p=t=>el('p','',t), badge=t=>el('span','badge',t)
function fail(e){notice(e.code?e.message:'잠시 뒤 다시 해 주세요.');if(!e.code)console.error(e);if(e.code==='BD401')login();if(e.code==='BD409')watch?.now()}
function btn(t,f,c=''){let x=el('button',c,t);x.onclick=async e=>{e.stopPropagation();if(x.disabled)return;x.disabled=true;try{await f(x)}catch(e){fail(e)}finally{x.disabled=false}};return x}
function a(t,url,c='',out=false){let x=el('a',c,t);x.href=url;if(out)Object.assign(x,{target:'_blank',rel:'noopener noreferrer nofollow'});return x}
const pic=(id,cls='bird')=>Object.assign(el('img',cls),{src:'assets/'+id+'.webp',alt:''})
const field=(hint,value='',maxLength=60,area=false)=>Object.assign(el(area?'textarea':'input'),{placeholder:hint,ariaLabel:hint,value,maxLength})
function select(label,items,index=0){let s=el('select');s.ariaLabel=label;items.forEach(t=>s.add(new Option(t)));s.selectedIndex=Math.max(0,index);return s}
function popup(title,...kids){let d=el('dialog'),close=btn('닫기',()=>d.requestClose?d.requestClose():d.close());d.append(row(h(title),close),...kids.filter(Boolean));d.ariaLabel=title;d.onclose=()=>d.remove();document.body.append(d);d.showModal();return d}
function notice(t){document.querySelector('.toast')?.remove();let x=el('div','toast',t);x.role='status';(document.querySelector('dialog[open]:last-of-type')||document.body).append(x);setTimeout(()=>x.remove(),4500)}
function signin(slot){let area=div();slot.replaceChildren(p('학교 구글 계정으로 로그인해요.'),area);const retry=()=>slot.replaceChildren(p('로그인을 준비하지 못했어요. 인터넷 연결을 확인해 주세요.'),btn('다시 시도',()=>location.reload()));api.signInButton(area,retry).catch(retry)}
function login(){let slot=div();popup('다시 로그인해 주세요',slot);signin(slot)}
const idx=(arr,id)=>Math.max(0,arr.indexOf(id)), bg=(x,b,size='t')=>x.style.backgroundImage='url(assets/'+size+idx(themes,b.theme)+'.webp)', path=(b,m='b')=>'#/'+m+'/'+b.id
const open=b=>b.state==='open'&&(!b.due||Date.parse(b.due)>Date.now()), status=b=>b.state==='hidden'?'숨김':open(b)?'받는 중':'마감', due=b=>b.state==='closed'?'':b.due?'마감 '+new Date(b.due).toLocaleString('ko-KR',{dateStyle:'short',timeStyle:'short'}):'마감 없음'
function hero(...k){return el('div','hero',pic('b0'),...k)}
function wrap(...k){let w=el('section','wrap',...k);main.replaceChildren(w);return w}
async function route(){
 let token=++epoch
 cleanup.splice(0).forEach(f=>f());watch?.stop();watch=edit=detail=undo=refresh=B=null;all=[];roster=[];names=false
 document.querySelectorAll('dialog').forEach(d=>d.close());document.body.className='';document.body.style.backgroundImage='';window.scrollTo(0,0)
 nav.replaceChildren(a('사용 안내','guide.html'));main.replaceChildren('불러오고 있어요…')
 user=await api.me();if(token!==epoch)return
 if(!user){let slot=div();wrap(hero(el('h1','','모두의 담벼락'),slot));signin(slot);return}
 if(teacher&&!user.teacher)return wrap(h('선생님만 들어올 수 있어요.'),a('내 게시판','./'))
 nav.prepend(a('게시판','#/'),teacher?a('학생 화면','./'):a('내 카드','#/mine'))
 nav.append(btn('로그아웃',async()=>{for(let k of Object.keys(localStorage))if(k.startsWith('board:'))localStorage.removeItem(k);await api.signOut();location.replace(location.pathname)}))
 if(user.teacher&&!teacher)nav.append(a('선생님','teacher.html'))
 let [,m,id]=location.hash.split('/');mode=m
 if(m==='mine'){let mine=await call('card.mine');if(token!==epoch)return;list=mine;wrap(h('내 카드'),mine.length?el('div','grid',...mine.map(c=>div(a(c.boardTitle,path({id:c.board})),card(c),feedback(c)))):empty());return}
 if(teacher&&m==='new')return settings()
 if(id&&/^[a-f0-9-]{36}$/.test(id)){
 if(teacher)call('teacher.students',{board:id}).then(r=>{if(token===epoch){roster=r;refresh?.(true)}}).catch(fail)
 watch=api.watch(id,data=>{if(epoch!==token)return;B=data.board;all=data.cards;if(!refresh)wall();refresh(false,data.changed);detail?.()},e=>{if(e){if(['BD401','BD403'].includes(e.code)){main.replaceChildren(h(e.message),a('게시판으로','#/'));document.querySelectorAll('dialog').forEach(d=>d.close())}fail(e)}});return}
 let boards=teacher?await call('teacher.boards'):user.boards;if(token!==epoch)return
 let w=wrap(hero(el('h1','',teacher?'우리 반 게시판':'모두의 담벼락'),teacher?a('＋ 만들기','#/new','primary'):btn(user.nick+' · 별명 변경',()=>{let n=field('별명',user.nick,12),d=popup('별명 변경',p('MYeVerse에서 함께 쓰는 별명이에요. 2~12자로 적어요.'),n,btn('저장',async()=>{await call('nick',{nick:n.value});d.close();start()},'primary'))})))
 if(boards.some(b=>b.back))w.append(a('고쳐서 다시 붙여 볼까요?  → 내 카드','#/mine','primary'))
 for(let active of [true,false]){
 let group=boards.filter(b=>open(b)===active).sort((x,y)=>(y.back||0)-(x.back||0));if(!group.length)continue
 let grid=el('div','grid');w.append(h(active?'지금 붙일 수 있어요':'보기'),grid)
 for(let b of group){let top=a(div(...[1,2,3].map(()=>el('i'))),path(b),'mini '+(b.layout==='cols'?'colsMini':b.layout==='line'?'lineMini':''));bg(top,b,'m')
 let box=el('section','tile',top,div(row(badge(status(b)),due(b)),a(b.title,path(b),'title'),p(b.guide),row(a(active?'들어가기 →':'보기',path(b),'primary'),b.hallOpen&&a('전시 보기',path(b,'hall')))))
 if(teacher)box.lastChild.append(p('확인할 카드 '+b.waiting+'장 · '+b.writers+'명 참여'),row(btn('설정',()=>settings(b)),btn('복제',()=>settings({...b,id:null,hallOpen:false})),btn('링크와 QR',()=>share(b)),...['open','closed','hidden'].filter(s=>s!==b.state).map((s)=>btn(({open:'열기',closed:'마감',hidden:'숨기기'})[s],async()=>{await call('teacher.state',{board:b.id,state:s});start()})),btn('삭제',async()=>{if(confirm('게시판과 카드를 모두 지울까요? Drive 파일은 MY Board 첨부파일 폴더에 남아요.')){await call('teacher.remove',{board:b.id});start()}})))
 grid.append(box)}
 }if(!boards.length)w.append(empty())
}
function start(){route().catch(e=>{main.replaceChildren(btn('다시 열기',start));fail(e)})}
const empty=()=>el('div','empty',pic('b1'),p('우리 이야기가 시작될 자리예요.'))
const papers=['햇살','줄노트','벚꽃','민트','모눈','크라프트','라일락','사진','엽서','복숭아'],holders=['테이프','핀','클립','끈','없음'],fonts=['Malgun Gothic','Gowun Dodum','Gowun Batang','Gaegu','Nanum Pen Script','Sunflower']
function design(c){let i=Number(c.id)||0,s=c.style||{},get=(k,n,d)=>Number.isInteger(s[k])&&s[k]>=0&&s[k]<n?s[k]:d;return {paper:get('paper',10,i*7%10),holder:get('holder',5,i%4),font:get('font',6,[0,1,0,3,2][i%5]),sticker:get('sticker',25,i%3?0:i%24+1)}}
let queue=[],timer
function photo(f,big){
 let x=el('img','photo');x.alt='붙인 사진';x.loading=big?'eager':'lazy';x.width=f.w;x.height=f.h
 if(f.preview)x.src=f.preview
 else {queue.push({x,f,big});clearTimeout(timer);timer=setTimeout(loadPhotos,15)}
 if(big)x.onclick=()=>popup('사진',Object.assign(el('img','zoom'),{src:x.src,alt:x.alt}))
 return x
}
async function loadPhotos(){let batch=queue.splice(0);for(let big of [false,true]){let group=batch.filter(v=>v.big===big&&v.x.isConnected);if(group.length)try{let urls=await api.photoUrls(group.map(v=>v.f.id),big);group.forEach(v=>{if(urls[v.f.id])showPhoto(v,urls[v.f.id])})}catch(e){if((group[0].wait=(group[0].wait||0)+1)<4)setTimeout(()=>{queue.push(...group);loadPhotos()},2000*group[0].wait);else fail(e)}}}
// 와이파이가 잠깐 끊겨 사진 하나를 놓치면 깨진 채로 두지 않고 세 번까지 다시 불러온다. 두 번째부터는 주소도 새로 받는다
function showPhoto(v,url){let {x,f,big}=v
 x.onerror=()=>{let n=v.tries=(v.tries||0)+1;if(n>3){x.alt='사진을 불러오지 못했어요';return}
  setTimeout(async()=>{if(!x.isConnected)return;try{let u=n>1?(await api.photoUrls([f.id],big,true))[f.id]:url;if(u)x.src=u+(u.includes('?')?'&':'?')+'again='+n}catch(e){x.onerror()}},[0,800,2500,6000][n])}
 x.src=url
}
function card(c,big=false,plain=false){
 let s=design(c),x=el('article','paper p'+s.paper+' f'+s.font),hall=mode==='hall'||mode==='slide',publicView=hall||mode==='screen'||mode==='print'
 x.style.fontFamily='"'+fonts[s.font]+'",sans-serif';x.style.setProperty('--tilt',((c.id||0)*17%7-3)*.48+'deg')
 x.append(el('i','hold k'+s.holder))
 if(c.pin&&!publicView)x.append(badge('고정'))
 if(!publicView&&c.state!=='ok'&&c.state)x.append(badge(({back:'고쳐 주세요',hide:'숨김',wait:teacher?'확인 기다림':'선생님이 확인하면 보여요'})[c.state]))
 let v=verse(c),shots=(c.files||[]).filter(f=>f.kind==='photo')
 if(v){ // 시화: 그림 위에 글. 사진이 여러 장이면 나머지는 아래에 그대로 보여 준다
  let node=poem(c,v,shots[0]&&photo(shots[0],big),big);x.classList.add('poemcard');x.append(node,...shots.slice(1).map(f=>photo(f,big)))
  if(big&&!hall)node.onclick=()=>{let z=poem(c,v,shots[0]&&photo(shots[0],true),true);z.classList.add('zoom');popup('시화',z)}
 }else{
 if(c.title)x.append(el('h3','',c.title))
 for(let f of shots)x.append(photo(f,big))
 if(c.body)x.append(el('div',big||hall?'body':'body clamp',c.body))}
 if(!v&&!big&&!hall&&(c.body?.length>110||c.body?.split('\n').length>8))x.append(badge('더 보기'))
 for(let f of c.files||[])if(f.kind==='file'){let url=api.driveLink(f),t=((!publicView&&f.name)||f.ext.toUpperCase())+' · '+Math.ceil(f.size/1024)+'KB';x.append(url?a(t,url,'chip',true):badge(t))}
 try{let u=new URL(c.link);if(['https:','http:'].includes(u.protocol))x.append(a('↗ '+u.hostname,u.href,'chip',true))}catch{}
 x.append(el('footer','',el('span','by',face(c.nick,c.teacher),c.teacher?'선생님':c.nick),teacher&&names&&!publicView&&c.name?c.name+' · '+c.number:'',s.sticker?pic('s'+(s.sticker-1),'sticker'):null))
 if(!big&&!plain){x.tabIndex=0;x.onclick=e=>{if(!e.target.closest('a,button'))show(c.id)};x.onkeydown=e=>{if(e.key==='Enter'&&e.target===x)show(c.id)}}
 return x
}
// 내 캐릭터 얼굴 (MY Planet). 캐릭터가 없는 학생은 기본 교복, 선생님은 아무것도 안 나온다
function face(nick,teacher){let x=el('mv-face');x.setAttribute('quiet','');if(teacher)x.setAttribute('teacher','');x.setAttribute('nick',nick||'');x.style.fontSize='1.45em';return x}
function feedback(c){return div(c.reason&&p('돌려받은 이유 · '+c.reason),c.comment&&p('선생님의 한마디 · '+c.comment),...words.map((w,i)=>c.stamps?.[i+1]?badge(w+' × '+c.stamps[i+1]):null))}

// 전시장: 걸고 움직이는 일은 모두 hall.js가 한다
function exhibition(){
 document.body.className='inhall'
 const nothing=empty(),view=openHall({el,btn,a,card,popup,p,notice,preload},{back:path(B),start:mode==='slide'?{view:'one'}:{},clean:cleanup,save:teacher&&(opt=>call('teacher.hall',{board:B.id,opt}).then(()=>watch?.now()).catch(fail))})
 main.replaceChildren(view.root);view.root.append(nothing)
 refresh=()=>{
 if(!teacher&&!B.hallOpen){location.hash=path(B);main.replaceChildren();return}
 list=all.filter(c=>c.hall&&c.state==='ok').sort((x,y)=>B.layout==='line'?x.pos-y.pos:y.pin-x.pin||y.id-x.id)
 nothing.hidden=!!list.length
 let scene=idx(halls,B.hall);document.body.style.backgroundImage='url(assets/h'+scene+'s.webp?v=6)'
 view.update(B,list,scene)}
}
async function preload(c){let v=verse(c);if(v&&v.art!==null)new Image().src='assets/a'+v.art+'.webp';let ids=c.files.filter(f=>f.kind==='photo').map(f=>f.id);if(ids.length)try{for(let u of Object.values(await api.photoUrls(ids,true)))if(u)new Image().src=u}catch{}}
function wall(){
 if(mode==='hall'||mode==='slide')return exhibition()
 const stage=el('div','stage'),bar=div(),tools=el('div','row tools'),emptyBox=empty(),add=btn('＋ 붙이기',()=>write(),'primary add')
 main.replaceChildren(bar,tools,stage,emptyBox,add)
 let wire,observer;cleanup.push(()=>observer?.disconnect())
 let nodes=new Map(),lanes=[],layout='',drag
 const screen=mode==='screen',admin=teacher&&!screen
 if(mode==='print'&&teacher){printing();return}
 let toggle=btn('이름 보기',x=>{names=!names;x.textContent=names?'이름 가리기':'이름 보기';refresh(true)})
 let wait=btn('확인할 카드',()=>tray()),undoBtn=btn('되돌리기',async()=>{let past=undo;undo=null;for(let c of past)await review([c],c.state,c.reason,false);refresh()})
 if(screen)document.body.className='show'
 if(admin)tools.append(toggle,wait,undoBtn,btn('참여 현황',students),btn('링크와 QR',()=>share(B)),a('전자칠판',path(B,'screen')),btn('전시 만들기',exhibit),a('인쇄',path(B,'print')),btn('설정',()=>settings(B)))
 if(screen&&teacher){let q=qr(B),full=quiet({btn,notice},document.body,tools,()=>clean(B.hallOpt).bar,cleanup).button;q.className='corner';main.append(q);tools.append(full,btn('QR',()=>q.hidden=!q.hidden),a('돌아가기',path(B)))}
 refresh=(force=false,changed=[])=>{
 let eligible=all.filter(c=>screen?c.state==='ok':true)
 list=eligible.sort((a,b)=>B.layout==='line'?a.pos-b.pos:b.pin-a.pin||b.id-a.id)
 let cols=B.layout==='cols',line=B.layout==='line',n=cols?B.cols.length:line?1:Math.max(1,Math.floor((innerWidth-24)/(screen?410:294)))
 let key=JSON.stringify([B.layout,B.cols,n,cols&&open(B)]),reset=layout!==key
 bg(document.body,B)
 add.hidden=screen||(!open(B)&&!teacher)
 wait.textContent='확인할 카드 '+all.filter(c=>c.state==='wait').length;undoBtn.hidden=!undo
 let question=el('details','',el('summary','',B.title),p(B.guide));question.open=bar.querySelector('details')?.open??true
 bar.className='bar';bar.replaceChildren(question,row(B.classes.join(' · ')||'모든 학생',badge(status(B)),due(B),!screen&&B.hallOpen&&a('전시 보기',path(B,'hall'))))
 emptyBox.hidden=!!list.length
 if(reset){
 layout=key;stage.replaceChildren();nodes.clear();lanes=[]
 stage.className='stage '+(cols?'cols':line?'line':'wall')
 for(let i=0;i<n;i++){let lane=el('section','lane');if(cols)lane.append(row(h(B.cols[i]),!add.hidden&&btn('＋',()=>write(null,i))));stage.append(lane);lanes.push(lane)}
 }
 
 if(cols)bar.append(row(...B.cols.map((t,i)=>btn(t,()=>stage.scrollTo({left:lanes[i].offsetLeft-stage.offsetLeft,behavior:'smooth'})))))
 if(line&&reset){
 observer?.disconnect()
 let ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg')
 wire=document.createElementNS(ns,'path');wire.setAttribute('stroke','#92633f');wire.setAttribute('stroke-width','4');wire.setAttribute('fill','none');svg.append(wire);stage.append(svg);stage.style.position='relative'
 observer=new ResizeObserver(drawLine);observer.observe(lanes[0])
 }
 function drawLine(){if(!line||!wire||!stage.isConnected)return
 let area=stage.getBoundingClientRect(),points=[...stage.querySelectorAll('.slot')].map(x=>{let r=x.getBoundingClientRect();return [Math.round(r.left+r.width/2-area.left),Math.round(r.top+r.height/2-area.top)]})
 wire.setAttribute('d',points.map(([x,y],i)=>{if(!i)return 'M'+x+' '+y;let [a,b]=points[i-1];return x<a?' C'+(a+110)+' '+(b+180)+' '+(x-110)+' '+(y-180)+' '+x+' '+y:' L'+x+' '+y}).join(' '))}
 let ids=new Set(list.map(c=>c.id));for(let [id,node] of nodes)if(!ids.has(id)){node.remove();nodes.delete(id)}
 let prev=new Map(),weights=lanes.map(()=>0)
 for(let [i,c] of list.entries()){
 let old=nodes.get(c.id),lane=old?.parentElement
 if(cols)lane=lanes[c.col]||lanes.at(-1)
 else if(!lane)lane=lanes[weights.indexOf(Math.min(...weights))]
 weights[lanes.indexOf(lane)]+=verse(c)?120+260/ratio(c):145+Math.ceil(c.body.length/22)*26+(c.title?38:0)+c.files.length*225
 let node=old
 if(force||!old||changed.includes(c.id)){
 node=el('div','slot',card(c));if(!reset&&!old)node.classList.add('arrive')
 if(line)node.prepend(badge(String(i+1)))
 if(admin){node.append(actions(c,true))
 if(line){node.draggable=true;node.ondragstart=()=>drag=c;node.ondragover=e=>e.preventDefault();node.ondrop=()=>{if(drag)move(drag,i).catch(fail)}}}
 old?.replaceWith(node);nodes.set(c.id,node)}
 if(line)node.firstChild.textContent=i+1
 let ref=prev.get(lane)?.nextSibling??(prev.has(lane)?null:cols?lane.firstChild.nextSibling:lane.firstChild)
 if(node!==ref)lane.insertBefore(node,ref);prev.set(lane,node)
 }
 if(line)requestAnimationFrame(drawLine)
 }
 let wasOpen=open(B),clock=setInterval(()=>{if(wasOpen!==open(B)){wasOpen=open(B);refresh()}},10000);cleanup.push(()=>clearInterval(clock))
 let resize=()=>refresh();window.addEventListener('resize',resize);cleanup.push(()=>window.removeEventListener('resize',resize))
}
function show(id){
 let content=div(),d=popup('카드 보기',content),last
 function render(){let i=list.findIndex(c=>c.id===id),c=list[i];if(!c)return d.close();if(last===c)return;last=c
 let turn=k=>{id=list[(i+k+list.length)%list.length].id;render();d.scrollTop=0}
 content.replaceChildren(card(c,true),row(btn('← 이전',()=>turn(-1)),btn('다음 →',()=>turn(1))))
 if(mode==='screen')return
 if(c.mine||teacher&&mode==='b')content.append(feedback(c))
 if(!c.mine&&c.state==='ok'&&mode!=='mine'){
 let stamps=row(...words.map((w,j)=>btn(w,async x=>{if(stamps.busy)return;stamps.busy=true;try{let kind=c.stamp===j+1?0:j+1;await call('stamp',{card:id,kind});c.stamp=kind;last=null;render();watch.now()}finally{stamps.busy=false}},c.stamp===j+1?'primary land':'')))
 content.append(h('마음을 전해요'),stamps)}
 if(c.mine&&mode!=='hall'&&mode!=='slide'&&(teacher||c.open||B&&open(B)))content.append(btn('고치기',async()=>{let b=B||user.boards.find(b=>b.id===c.board);if(!b)return notice('게시판을 열 수 없어요.');d.close();write(c,c.col,b)}))
 if((c.mine||teacher)&&mode!=='hall'&&mode!=='slide')content.append(btn('떼기',async()=>{if(confirm('이 카드를 뗄까요?')){await call('card.erase',{id:c.id});api.dropPhotos(c.files.filter(f=>f.kind==='photo').map(f=>f.id));d.close();if(watch)watch.now();else start()}}))
 if(teacher&&mode==='b')content.append(actions(c))
 }
 async function stamps(){
 let c=list.find(x=>x.id===id)
 if(mode==='screen'||!c?.mine||!d.open||document.hidden)return
 try{let fresh=(await call('card.mine')).find(x=>x.id===c.id)
 if(fresh&&d.open&&id===c.id&&fresh.at===c.at&&JSON.stringify(c.stamps)!==JSON.stringify(fresh.stamps)){c.stamps=fresh.stamps;last=null;render()}}catch(e){fail(e)}
 }
 let poll=setInterval(stamps,5500);stamps();d.addEventListener('close',()=>clearInterval(poll))
 detail=render;d.addEventListener('close',()=>{if(detail===render)detail=null});render()
}

function write(c,col=0,b=B){
 let key='board:'+user.email+':'+b.id+':'+(c?.id||'new'),draft=JSON.parse(localStorage.getItem(key)||'null'),v=draft||c||{},style=design(c||{id:Math.floor(Math.random()*1000)})
 let title=field('제목 (선택)',v.title),body=field('여기에 글을 써요',v.body,1500,true),link=field('https://…',v.link,600),column=select('붙일 칸',b.cols,col)
 let files=(c?.files||[]).map(file=>({file})),uploads=div(),preview=el('div','shown'),decor=el('details','',el('summary','','꾸미기')),dirty=!!draft,saved=false,busy=false
 // 시화: on이면 그림 위에 글을 쓴다. auto는 색을, placed는 자리를 학생이 직접 고르기 전인지를 뜻한다
 let on=!!(draft?draft.poem:c?c.style?.poem:clean(b.hallOpt).poem),look1=readPoem(draft?.poem||c?.style?.poem),auto=!draft?.poem&&!c?.style?.poem,placed=!auto,turn=0,tick=0,live,shape=''
 let kinds=el('div','kinds'),pictures=div(),looks=div(),long=p(''),isShot=x=>x.photo||x.file?.kind==='photo'
 let data=()=>({title:title.value,body:body.value,link:link.value})
 function update(){
 let now={...data(),nick:user.nick,style:{...style,poem:on?look1:undefined},files:files.map(x=>x.file).filter(Boolean)},v=verse(now),key=JSON.stringify([on,style,now.files.map(f=>f.id),look1.art])
 long.hidden=!on||body.value.length<=LONG;long.textContent='지금 '+body.value.length+'자예요. 글이 길면 그림 위의 글씨가 작아져요.'
 if(v&&live&&key===shape)return live.set(now,v)
 shape=key;preview.replaceChildren(on&&!v?el('div','blank','그림을 고르면 여기에 글이 써져요.'):card(now,on,true));live=v&&preview.querySelector('.poem')
 }
 async function suit(){ // 그림의 색을 보고 잔잔한 자리와 잘 보이는 색을 고른다
 let me=++tick,f=files.find(isShot)?.file,src=f?f.preview||(await api.photoUrls([f.id]))[f.id]:look1.art!==null&&'assets/a'+look1.art+'s.webp',px=src&&await look(src.startsWith('http')?src+(src.includes('?')?'&':'?')+'look=1':src)
 if(me!==tick||!px)return
 if(!placed)Object.assign(look1,calm(px))
 if(auto)Object.assign(look1,tint(px,look1,turn))
 tools.redraw();change()}
 let tools=poemPanel({el,btn},look1,(more,k)=>{if(k==='x')placed=true;if(['ink','edge','line','veil'].includes(k))auto=false;if(k==='x'&&auto)suit();change()})
 looks.append(btn('그림에 어울리게',()=>{if(auto)turn++;auto=true;return suit()},'primary'),tools)
 function choosePicture(i){for(let x of files.filter(isShot)){files.splice(files.indexOf(x),1);drop(x)}look1.art=i;display();change();return suit()}
 function kind(){ // 보통 카드와 시화를 오갈 때 화면을 바꾼다
 kinds.replaceChildren(...[['보통 카드',''],['시화 · 그림 위에 글','on-pic']].map(([t,cls],i)=>{let x=btn(el('i',cls),()=>{if(i&&files.filter(isShot).length>1)return notice('시화에는 사진을 한 장만 쓸 수 있어요. 한 장만 남기고 빼 주세요.');on=!!i;kind();change();if(on)return suit()},+on===i?'primary':'');x.append(t);x.ariaPressed=+on===i;return x}))
 d?.classList.toggle('poemy',on);looks.hidden=pictures.hidden=!on
 for(let [x,k] of buttons)if(k==='photo')x.textContent=on?'내 사진 올리기':'사진';else x.hidden=on
 display();decorate()}
 function change(){dirty=true;update();try{localStorage.setItem(key,JSON.stringify({...data(),poem:on?look1:undefined}))}catch{notice('이 기기에 임시 저장할 수 없어요.')}}
 let controls=row(),buttons=[],d;link.hidden=!link.value
 function drop(x){if(x.file?.preview){URL.revokeObjectURL(x.file.preview);if(!saved)api.dropPhotos([x.file.id])}}
 function display(){uploads.replaceChildren(...files.map(x=>row(x.file?.name||x.raw.name,x.error?x.error.message:x.file?'완료':x.progress+'%',x.error&&btn(x.error.code==='drive'?'학교 구글 계정 확인하기':'다시 시도',async()=>{if(x.error.code==='drive')await api.openDriveWindow();await upload(x)}),btn('빼기',()=>{files.splice(files.indexOf(x),1);drop(x);display();change()}))));pictures.replaceChildren(el('div','arts',...ARTS.map((t,i)=>{let x=btn(pic('a'+i+'s',''),()=>choosePicture(i),look1.art===i&&!files.some(isShot)?'on':'');x.ariaLabel=x.title=t;x.ariaPressed=!!x.className;return x})));update()}
 async function upload(x){x.error=null;x.progress=0;display()
 try{x.file=await (x.photo?api.uploadPhoto:api.uploadFile)(b.id,x.raw,r=>{x.progress=Math.round(r*100);display()});if(!files.includes(x)||!d.open)drop(x);else if(on&&x.photo){display();return await suit()}}catch(e){x.error=e}display()}
 for(let photo of [true,false])if(photo?b.photo:b.file){
 let input=Object.assign(el('input'),{type:'file',hidden:true,multiple:true,accept:photo?'image/*':'.pdf,.ppt,.pptx,.doc,.docx,.xls,.xlsx,.hwp,.hwpx,.txt,.jpg,.png,.webp,.gif,.mp3,.m4a,.wav,.mp4,.webm'})
 input.onchange=()=>{for(let raw of input.files){if(on&&photo)for(let x of files.filter(isShot)){files.splice(files.indexOf(x),1);drop(x)}
 if(files.length>=4){notice('사진과 파일은 모두 4개까지예요.');break}let x={raw,photo};files.push(x);dirty=true;upload(x);if(on&&photo)break}input.value=''}
 let open=btn(photo?'사진':'파일',()=>{if(photo&&!localStorage.getItem('faceHint')){alert('친구 얼굴이 나온 사진은 허락을 받고 올려요.');localStorage.setItem('faceHint','1')}input.click()});buttons.push([open,photo?'photo':'file']);controls.append(input,open)}
 let linking=btn('링크',()=>{link.hidden=false;link.focus()});buttons.push([linking,'link']);controls.append(linking)
 function decorate(){decor.replaceChildren(el('summary','','꾸미기'),btn('어울리게',()=>{style=design({id:Math.floor(Math.random()*999)});decorate();update()}))
 for(let [k,items] of Object.entries({paper:papers,holder:holders,...(on?{}:{font:['기본','고운돋움','고운바탕','개구','손글씨','해바라기']})})){
 let s=select(k,items,style[k]);s.onchange=()=>{style[k]=s.selectedIndex;update()};decor.append(s)}
 decor.append(btn('스티커 빼기',()=>{style.sticker=0;update()}))
 for(let [i,t] of ['꽃과 잎','문구','하늘'].entries()){let group=row(t);for(let j of i===0?[0,1,2,3,4,5,6,7,8,9,10,11]:i===1?[12,13,14,15,16,17]:[18,19,20,21,22,23]){
 let x=btn(pic('s'+j,'sticker'),()=>{style.sticker=j+1;update()});x.ariaLabel=t+(j+1);group.append(x)}decor.append(group)}}
 let send=btn('붙이기',async()=>{
 if(files.some(x=>!x.file))return notice('파일을 다 올리거나 빼 주세요.')
 if(on&&!files.some(isShot)&&look1.art===null)return notice('시화에 쓸 그림을 고르거나 사진을 올려 주세요.')
 if(on&&!title.value.trim()&&!body.value.trim())return notice('그림 위에 쓸 글을 적어 주세요.')
 if(c&&B&&all.find(x=>x.id===c.id)?.at!==c.at)return notice('다른 화면에서 바뀌었어요. 글을 복사한 뒤 다시 열어 주세요.')
 busy=true
 try{let result=await call('card.save',{...data(),board:b.id,id:c?.id,col:column.selectedIndex<0?0:column.selectedIndex,style:{...style,poem:on?{...look1,art:files.some(isShot)?null:look1.art}:undefined},files:files.map(x=>x.file.id)})
 saved=true;dirty=false;localStorage.removeItem(key);d.close()
 if(watch)await watch.now();else start()
 notice(row(pic(result.state==='wait'?'b2':'b3','small'),result.state==='wait'?'선생님이 확인하면 보여요':'카드를 붙였어요.'))
 }finally{busy=false}},'primary send')
 d=popup(c?'카드 고치기':'카드 붙이기',el('div','desk',preview,div(kinds,b.cols.length?column:null,title,body,long,controls,link,uploads,pictures,looks,decor)),send)
 d.className='sheet';edit=()=>busy||dirty;d.oncancel=e=>{if(busy||dirty&&!confirm('글은 이 기기에 남고 새 첨부는 사라져요. 닫을까요?'))e.preventDefault()}
 d.addEventListener('close',()=>{edit=null;files.forEach(drop)})
 for(let x of [title,body,link])x.oninput=change
 kind();if(on&&auto&&look1.art!==null)suit().catch(fail);body.focus()
}
function settings(b={}){
 let title=field('게시판 이름',b.title,40),guide=field('질문',b.guide,500,true),layout=select('모양',['담벼락','칸 나누기','순서'],idx(['wall','cols','line'],b.layout)),cols=field('칸 이름을 /로 나눠요',b.cols?.join('/')||'1모둠/2모둠',200),classes=div(),checks={},max=Object.assign(field('장수',b.max||5),{type:'number',min:1,max:20}),date=Object.assign(field('마감'),{type:'datetime-local'}),theme=idx(themes,b.theme),choices=row()
 if(b.due){let dt=new Date(b.due);date.value=new Date(+dt-dt.getTimezoneOffset()*60000).toISOString().slice(0,16)}
 let ideas=select('질문 예시',['질문 골라 보기','오늘 나를 웃게 한 일은?','영어로 내 하루를 소개할까요?','주인공에게 어떤 말을 건네고 싶나요?','교실에서 줄일 수 있는 쓰레기는?','이번 수업에서 새로 알게 된 것은?','우리 반에 필요한 약속은?','친구에게 고마웠던 순간은?','내 꿈을 사진 한 장으로 표현한다면?','그림을 고르고 떠오르는 마음을 시로 써 볼까요?','Write a short poem about your favorite season.'])
 ideas.onchange=()=>{if(ideas.selectedIndex)guide.value=ideas.value}
 let options=row();for(let [k,t] of Object.entries({photo:'사진 허용',file:'파일 허용'})){let x=Object.assign(el('input'),{type:'checkbox',checked:b[k]??true});options.append(el('label','',x,t));checks[k]=x}
 let before=b.checkText?2:b.checkFile?1:0,check=before,checking=div()
 function guard(){checking.replaceChildren(row(...['확인 없이 바로 보이기','사진·파일·링크만 확인하기','모두 확인하기'].map((t,i)=>{let x=btn(t,()=>{check=i;guard()},check===i?'primary':'');x.ariaPressed=check===i;return x})),p(check?"선생님이 '확인할 카드'에서 보이기를 눌러야 친구들에게 보여요.":'붙이면 바로 친구들에게 보여요. 곤란한 카드는 언제든 숨길 수 있어요.'))}
 guard()
 let poems=clean(b.hallOpt).poem,cardKind=div()
 function chooseKind(){cardKind.replaceChildren(row(...['보통 카드','시화 (그림 위에 글)'].map((t,i)=>{let x=btn(t,()=>{poems=!!i;chooseKind()},+poems===i?'primary':'');x.ariaPressed=+poems===i;return x})),p(poems?'붙이기를 누르면 그림 위에 글을 쓰는 화면이 먼저 나와요. 시화전에 어울려요.':'글과 사진이 위아래로 나와요. 학생이 시화로 바꿔 쓸 수도 있어요.'))}
 chooseKind()
 let groups=div(cols,row(...['1모둠/2모둠/3모둠/4모둠/5모둠/6모둠','알고 있는 것/궁금한 것/알게 된 것','좋은 점/아쉬운 점/바라는 점'].map(t=>btn(t,()=>cols.value=t))))
 let shapes=row(...['담벼락','칸 나누기','순서대로'].map((t,i)=>btn(div(el('div','draw draw'+i,el('i'),el('i'),el('i')),t),()=>{layout.selectedIndex=i;layout.onchange()})))
 layout.onchange=()=>{groups.hidden=layout.selectedIndex!==1;[...shapes.children].forEach((x,i)=>{x.className=i===layout.selectedIndex?'primary':'';x.ariaPressed=i===layout.selectedIndex})};layout.onchange()
 function choose(){choices.replaceChildren(...'햇살 코르크 칠판 창가 정원 바다 모눈 밤'.split(' ').map((t,i)=>btn(div(pic('m'+i,'sample'),t),()=>{theme=i;choose()},theme===i?'primary':'')))}
 choose()
 let save=btn(b.id?'저장':'만들기',async()=>{
 let result=await call(b.id?'teacher.save':'teacher.create',{board:b.id,title:title.value,guide:guide.value,classes:[...classes.querySelectorAll(':checked')].map(x=>x.value),layout:['wall','cols','line'][layout.selectedIndex],cols:cols.value.split('/'),theme:themes[theme],max:+max.value,checkText:check===2,checkFile:check>0,hallOpt:{...b.hallOpt,poem:poems},due:date.value?new Date(date.value).toISOString():null,hall:b.hall||'gallery',hallOpen:!!b.hallOpen,...Object.fromEntries(Object.entries(checks).map(([k,v])=>[k,v.checked]))})
 if(b.id&&check<before)await release(b.id,check)
 if(b.id||mode!=='new')d?.close();if(b.id)start();else location.hash=path({id:result})},'primary')
 let form=div(title,ideas,guide,h('함께 볼 반'),p('아무 반도 고르지 않으면 모든 학생이 봐요.'),classes,h('먼저 나오는 카드'),cardKind,h('모양'),shapes,groups,h('배경'),choices,h('선생님 확인'),checking,h('붙이기 설정'),options,row(el('label','short',el('span','','한 사람이 붙일 수 있는 카드 (장)'),max),el('label','short',el('span','','마감 (비워 두면 마감 없음)'),date)),save)
 let d=b.id||mode!=='new'?popup('게시판 설정',form):null;if(!d)wrap(h('게시판 만들기'),form).classList.add('form')
 save.disabled=true;call('teacher.classes').then(arr=>{classes.append(...arr.map(c=>el('label','',Object.assign(el('input'),{type:'checkbox',value:c.id,checked:b.classes?.includes(c.id)||false}),c.id)));save.disabled=false}).catch(fail)
}

// 확인을 끄거나 줄였을 때, 기다리던 카드를 함께 보이게 할지 묻는다
async function release(board,check){
 let cards=(await call('board',{board})).cards.filter(c=>c.state==='wait'&&(!check||!c.link&&!c.files.length))
 if(cards.length&&confirm('확인을 기다리는 카드가 '+cards.length+'장 있어요. 지금 모두 보이게 할까요?'))await call('teacher.review',{board,state:'ok',cards:cards.map(({id,at})=>({id,at}))})
}
async function review(cards,state,reason='',remember=true){
 if(!cards.length)return
 let skipped=await call('teacher.review',{board:B.id,state,reason,cards:cards.map(({id,at})=>({id,at}))})
 if(remember)undo=skipped?null:cards;await watch.now()
 if(skipped)notice('학생이 고친 '+skipped+'장은 건너뛰었어요. 새 글을 확인해 주세요.')
}
function sendBack(cards,after=()=>{}){
 let reason=field('돌려보내는 이유','',200,true),d=popup('돌려보내기',row(...['이름을 지워 주세요.','친구 얼굴을 가려 주세요.','조금 더 자세히 써 주세요.','따뜻한 말로 바꿔 주세요.'].map(t=>btn(t,()=>reason.value=t))),reason,btn('돌려보내기',async()=>{await review(cards,'back',reason.value);d.close();after()},'primary'))
}
async function patch(c,data){await call('teacher.card',{board:B.id,card:c.id,...data});await watch.now()}
function move(c,i){let rest=list.filter(x=>x.id!==c.id);i=Math.max(0,Math.min(rest.length,i));if(!rest.length)return
 return patch(c,{pos:i===0?rest[0].pos-1:i===rest.length?rest.at(-1).pos+1:(rest[i-1].pos+rest[i].pos)/2})}
function hints(c){let t=c.title+' '+c.body+' '+c.link
 return row(...[ [/씨발|시발|병신|바보|꺼져|죽어|fuck|shit|idiot|stupid/i.test(t),'거친 말'],[/01\d[ .-]?\d{3,4}[ .-]?\d{4}/.test(t),'전화번호'],[/@\w+|인스타|카톡|instagram/i.test(t),'SNS 아이디'],[roster.some(r=>r.name&&t.includes(r.name)),'친구 이름'] ].map(([ok,t])=>ok&&badge('확인 · '+t)))}
function actions(c,short=false){
 let r=row(c.state!=='ok'&&btn('보이기',()=>review([c],'ok')),btn('돌려보내기',()=>sendBack([c])),c.state!=='hide'&&btn('숨기기',()=>review([c],'hide')))
 if(short)return c.state==='wait'?div(hints(c),r):hints(c)
 r.append(btn(c.pin?'고정 풀기':'고정',()=>patch(c,{pin:!c.pin})),btn(c.hall?'전시에서 빼기':'전시에 넣기',()=>patch(c,{hall:!c.hall})),btn('한마디',()=>{let text=field('글쓴이에게만 보여요',c.comment,200,true),d=popup('한마디',text,btn('저장',async()=>{await patch(c,{comment:text.value});d.close()}))}))
 if(B.layout==='cols'){let s=select('칸 옮기기',B.cols,c.col);s.onchange=()=>patch(c,{col:s.selectedIndex}).catch(fail);r.append(s)}
 if(B.layout==='line')r.append(btn('앞으로',()=>move(c,list.indexOf(c)-1)),btn('뒤로',()=>move(c,list.indexOf(c)+1)))
 return div(hints(c),r)
}
function tray(){
 let waiting=all.filter(c=>c.state==='wait'),selected=new Set(),d=popup('확인할 카드',row(btn('모두 보이기',async()=>{await review(waiting,'ok');d.close()},'primary'),btn('선택 보이기',async()=>{await review([...selected],'ok');d.close()}),btn('선택 돌려보내기',()=>selected.size&&sendBack([...selected],()=>d.close()))))
 if(!waiting.length)d.append(pic('b2'),p('지금은 확인할 카드가 없어요.'))
 for(let c of waiting){let check=Object.assign(el('input'),{type:'checkbox'});check.onchange=()=>check.checked?selected.add(c):selected.delete(c);d.append(el('label','',check,c.nick),hints(c),card(c,true))}
}
async function students(){let people=await call('teacher.students',{board:B.id}),d=popup('참여 현황')
 if(!people.length)d.append(p('반을 지정한 게시판에서 명단을 볼 수 있어요.'))
 for(let done of [false,true]){let group=people.filter(x=>!!x.cards===done)
 d.append(h(done?'붙였어요':'아직이에요'),btn('이름 복사',async()=>{await navigator.clipboard.writeText(group.map(x=>x.name).join('\n'));notice('복사했어요.')}),...group.map(x=>p(x.nick+' · '+x.name+' · '+x.number)))}}
const url=b=>new URL('./'+path(b),location.href).href
function qr(b){let matrix=encode(url(b)),x=el('canvas'),ctx=x.getContext('2d');x.width=x.height=(matrix.length+8)*12;ctx.fillStyle='white';ctx.fillRect(0,0,x.width,x.height);ctx.fillStyle='black';matrix.forEach((r,y)=>r.forEach((bit,i)=>{if(bit)ctx.fillRect((i+4)*12,(y+4)*12,12,12)}));return x}
function share(b){popup('학생 링크와 QR',qr(b),p(url(b)),btn('링크 복사',async()=>{await navigator.clipboard.writeText(url(b));notice('복사했어요.')}))}
function exhibit(){
 let s=select('전시장',hallNames,idx(halls,B.hall)),img=pic('h'+s.selectedIndex+'s','scene'),cards=all.filter(c=>c.state==='ok'),choices=cards.map(c=>Object.assign(el('input'),{type:'checkbox',checked:c.hall})),opt=clean(B.hallOpt),panel=optionPanel({el,btn},opt,()=>{},()=>s.selectedIndex)
 s.onchange=()=>{img.src='assets/h'+s.selectedIndex+'s.webp';panel.redraw()}
 let d=popup('전시 만들기',s,img,panel,h('걸 카드'),btn('모두 선택',()=>choices.forEach(x=>x.checked=true)),...cards.map((c,i)=>el('label','choice',choices[i],c.nick+' · '+(c.title||c.body||'사진').slice(0,45))))
 async function save(open,m){await call('teacher.hall',{board:B.id,open,opt,hall:halls[s.selectedIndex],cards:cards.filter((c,i)=>choices[i].checked).map(c=>c.id)});d.close();await watch.now();if(m)location.hash=path(B,m)}
 d.append(row(btn('학생에게 열기',()=>save(true),'primary'),btn('전시 닫기',()=>save(false)),btn('저장하고 전시장 보기',()=>save(B.hallOpen,'hall'))))
}
function printing(){
 let format=select('인쇄 형식',['A4 작품집','2장씩','4장씩']),by=select('이름 표시',['별명','학번 이름','이름 없음']),pages=el('div','pages')
 main.replaceChildren(row(a('돌아가기',path(B)),format,by,btn('인쇄',async()=>{await document.fonts.ready;await Promise.all([...pages.querySelectorAll('img')].map(x=>x.decode().catch(()=>{})));window.print()},'primary')),pages)
 function draw(){
 pages.replaceChildren();let n=[1,2,4][format.selectedIndex],items=all.filter(c=>c.state==='ok').sort((a,b)=>a.pos-b.pos),page,slot
 function sheet(){page=el('section','page up'+n);pages.append(page)}
 function next(){if(!page||page.children.length===n)sheet();slot=el('section','printcard');page.append(slot)}
 function add(x){slot.append(x);if(slot.scrollHeight>slot.clientHeight+1){x.remove();next();slot.append(x)}}
 let author=c=>[c.nick,[c.number,c.name].filter(Boolean).join(' '),''][by.selectedIndex]
 if(n===1){next();slot.append(pic('b0'),el('h1','',B.title),p(B.guide));next();add(h('차례'));items.forEach((c,i)=>add(p((i+1)+'. '+(c.title||(c.body.length>25?c.body.slice(0,25).replace(/\s+\S*$/,'')+'…':c.body)||'사진')+'  '+author(c))))}
 for(let [i,c] of items.entries()){next();add(h((i+1)+'. '+c.title));add(div(author(c)))
 let v=verse(c),shot=v&&c.files.find(f=>f.kind==='photo');if(v)add(poem(c,v,shot&&photo(shot,true),true))
 for(let f of c.files)if(f!==shot)add(f.kind==='photo'?photo(f,true):p(f.ext.toUpperCase()))
 for(let chunk of !v&&c.body.match(/[^\n]{1,46}\n?|\n/gu)||[]){let last=slot.lastElementChild;if(last?.className!=='text'){last=el('div','text');add(last)}
 let old=last.textContent;last.textContent+=chunk;if(slot.scrollHeight>slot.clientHeight+1){last.textContent=old;next();add(el('div','text',chunk))}}
 if(c.link)add(p(c.link))}
 }
 format.onchange=by.onchange=refresh=draw
}
// 새 판이 올라오면 저절로 새로 연다. 글을 쓰거나 전체 화면으로 보는 중에는 건드리지 않고 다음에 다시 살핀다
const mine=+new URL(import.meta.url).searchParams.get('v')||0
let asked=0
async function renew(){
 if(document.hidden||Date.now()-asked<20000)return
 asked=Date.now()
 try{let html=await (await fetch(location.pathname+location.search,{cache:'no-cache'})).text(),next=+(html.match(/app\.js\?v=(\d+)/)?.[1]||0)
 if(next<=mine||sessionStorage.getItem('bd.new')===String(next)||document.querySelector('dialog[open],.full')||document.fullscreenElement||edit?.())return
 sessionStorage.setItem('bd.new',next);location.reload()}catch{}
}
renew();setInterval(renew,120000)
document.addEventListener('visibilitychange',renew)
window.addEventListener('hashchange',()=>{renew();start()})
window.addEventListener('beforeunload',e=>{if(edit?.()){e.preventDefault();e.returnValue=true}})
if(teacher)api.sweep()
start()
