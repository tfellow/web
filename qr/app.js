import {kinds,payload,batchRows,urlFor} from './payload.js?v=1'
import {apps} from './apps.js?v=10'
import {cardURL} from './treasure.js?v=1'
import {render,esc,symbol,resetCache} from './art.js?v=1'
import {load,save,watch,validate,download,fresh} from './store.js?v=1'
import {$,all,btn,ib,icon,tick,field,pick,onActions,modal,notice,ask} from './ui.js?v=1'
import {design,saveImages,copyImage} from './design.js?v=1'
import {present,printBoard,answerSheet,hunt,reader,stopCamera} from './classroom.js?v=1'

const main=$('#main')
function warning(s){$('#warning').textContent=s;$('#warning').hidden=!s}
let state=load(warning),dirty=false,revision=0
let page='make',kind='url',folder='',selecting=false,selected=new Set(),huntDraft
const uid=()=>crypto.randomUUID()
const cards=()=>state.cards
const visible=()=>cards().filter(c=>!folder||c.folder===folder)
const chosen=()=>selecting?visible().filter(c=>selected.has(c.id)):visible()
function heading(){
 document.documentElement.classList.toggle('dark',state.dark)
 $('nav').innerHTML=[['make','만들기'],['hunt','보물찾기'],['scan','QR 읽기']].map(([k,t])=>btn(k,t,k,page===k?'active':'',page===k?'aria-current="page"':'')).join('')
 $('#tools').innerHTML=ib('mode',state.dark?'밝게':'어둡게',state.dark?'sun':'moon')+ib('menu','전체 메뉴')
}
function commit(){
 revision++
 dirty=!save(state,warning)
 if(!dirty)warning('')
 if(page==='make')list()
}
function sync(){
 for(const d of all('dialog[open]'))d.close()
 state=load(warning)
 revision++
 folder='';selected.clear();selecting=false
 heading()
 if(page==='make')list()
 notice('다른 탭에서 바뀐 목록을 불러왔어요.')
}
watch(()=>dirty?warning('다른 탭의 목록이 바뀌었어요. 이 탭의 작업은 파일로 내보내 주세요.'):sync())
function makeCard(kind,p,title,value,extra={}){
 const c={id:uid(),kind,p,title:title.trim(),value,folder,style:{...state.style},...extra}
 try{symbol(value,c.style)}catch(e){
   if(!c.style.logo)throw e
   c.style.logo=0;symbol(value,c.style)
 }
 return c
}
function add(newCards){
 if(cards().length+newCards.length>3000)throw Error('목록에 3,000개까지 담을 수 있어요. 일부를 내보내고 지워 주세요.')
 folder=newCards[0].folder
 selecting=false;selected.clear()
 cards().unshift(...newCards)
 if(page!=='make')show('make')
 commit()
 if(matchMedia('(max-width: 760px)').matches)requestAnimationFrame(()=>{
   document.activeElement?.blur()
   $('#list')?.scrollIntoView({block:'start'})
 })
}
function remove(group){
 const old=cards().slice(),cut=new Set(group)
 state.cards=old.filter(c=>!cut.has(c))
 selecting=false;selected.clear()
 commit()
 const at=revision
 notice(group.length+'개를 지웠어요.',()=>{
   if(revision!==at)return notice('목록이 바뀌어 되돌릴 수 없어요.')
   state.cards=old;commit()
 })
}
function show(tab){
 if(page==='hunt')huntDraft=$('#hunt')?.draft?.()
 stopCamera()
 page=tab
 heading()
 main.innerHTML=''
 if(page==='hunt')return hunt(main,huntDraft,async (name,rows)=>{
   const group=[]
   const at=revision
   for(const [i,row] of rows.entries()){
     const no=i+1
     try{
       const value=await cardURL({...row,number:no})
       group.push(makeCard('text',{...row,no,pretty:true},row.title,value,{folder:name,style:{...state.style,logo:0}}))
     }catch(e){throw Error(no+'번 카드 · '+e.message)}
   }
   if(at!==revision)throw Error('목록이 바뀌었어요. 다시 만들어 주세요.')
   add(group);huntDraft=null
 })
 if(page==='scan')return reader(main,(k,p)=>{
   try{add([makeCard(k,p,'',payload(k,p))])}
   catch{kind=k;show('make');editor($('#editor'),k,p);notice('내용을 확인하고 만들어 주세요.')}
 })
 main.innerHTML='<div id="editor" class="panel"></div><section id="list"></section>'
 editor($('#editor'),kind)
 list()
}
onActions($('header'),a=>{
 if(a==='mode'){state.dark=!state.dark;commit();heading();$('#tools button').focus()}
 else if(a==='menu')menu()
 else if(a!==page)show(a)
})
function menu(){
 const d=modal('전체 메뉴',`<div class="stack">${btn('export','파일로 내보내기','save')}${btn('import','파일 불러오기','folder')}<input type="file" accept=".json,application/json" hidden>
 <a class="button" href="guide.html?v=1" target="_blank" rel="noopener">${icon('file')}사용 설명서</a>
 ${btn('clear','이 기기에서 모두 지우기','trash','red')}</div><p class="note">목록은 이 브라우저에만 저장돼요. 내보낸 파일에는 비밀번호와 정답도 들어 있어요.</p>`)
 onActions(d,a=>{
   if(a==='export'){download(new Blob([JSON.stringify(state)],{type:'application/json'}),'MY QR.json');d.close()}
   if(a==='clear'){
     d.close()
     ask('이 기기에서 모두 지울까요?','이 브라우저의 MY QR 목록과 꾸미기 설정, 복구용 원본까지 사라져요.','모두 지우기',()=>{
       state=fresh();folder='';selecting=false;selected.clear();kind='url';huntDraft=null
       dirty=!save(state,warning,true);revision++
       resetCache();show('make');huntDraft=null
       if(!dirty){warning('');notice('모두 지웠어요.')}
     },true)
   }
   if(a==='import')$('input',d).click()
 })
 $('input',d).onchange=async e=>{
   const file=e.target.files[0]
   if(!file)return
   try{
     if(file.size>15000000)throw Error()
     const incoming=validate(JSON.parse(await file.text()))
     d.close()
     const q=modal('목록 불러오기',`<p>${incoming.cards.length}개를 불러와요. 바꾸기를 누르면 지금 목록과 설정은 사라져요.</p><div class="row end">${btn('replace','바꾸기','','red')}${btn('merge','더하기','plus','primary')}</div>`)
     onActions(q,a=>{
       if(a==='close')return
       if(a==='merge'){
         if(cards().length+incoming.cards.length>3000)throw Error('목록에 3,000개까지 담을 수 있어요.')
         state.cards=[...incoming.cards.map(c=>({...c,id:uid()})),...cards()]
       }else state=incoming
       folder='';selecting=false;selected.clear()
       q.close();show('make');commit();notice('목록을 불러왔어요.')
     })
   }catch{notice('파일을 읽지 못했어요. MY QR에서 내보낸 파일을 골라 주세요.')}
   e.target.value=''
 }
}
function inputs(k,p){
 const f=(n,label,extra='',multi=false)=>field(n,label,p[n],extra,multi)
 const number=f('number',k==='contact'?'전화':'전화번호',`type="tel" pattern="[+0-9\\(\\) #*\\-]+" ${k==='contact'?'':'required'} placeholder="010-0000-0000"`)
 const body=f('body','내용','rows="3"',true)
 switch(k){
 case 'url':return f('url','주소','required inputmode="url" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="주소를 붙여넣고 Enter를 눌러 보세요"')
 case 'text':return f('text','글','required rows="3" placeholder="QR에 담을 글을 써 주세요"',true)+tick('pretty','보기 좋은 카드로 열기',p.pretty)+'<p class="note wide">글자만 담으면 카메라에 따라 검색 화면이 열릴 수 있어요. 글 카드는 120자까지 쓸 수 있어요.</p>'
 case 'wifi':return f('ssid','네트워크 이름','required')+pick('security','보안',{WPA:'WPA / WPA2',WEP:'WEP',nopass:'없음'},p.security||'WPA')+f('password','비밀번호','type="password" autocomplete="new-password" required')+tick('hidden','숨긴 네트워크',p.hidden)
 case 'contact':return f('name','이름','required')+f('org','소속')+f('job','직함')+number+f('email','이메일','type="email"')+f('site','홈페이지','inputmode="url"')
 case 'phone':return number
 case 'sms':return number+body
 case 'email':return f('email','받는 이메일','required type="email"')+f('subject','메일 제목')+body
 }
}
function editor(el,k,p={},original=null,title=original?.title||''){
 const draw=()=>{
   el.innerHTML=`<div class="types">${Object.entries(kinds).map(([id,t])=>btn(id,t,id,id===k?'active':'',`aria-pressed="${id===k}"`)).join('')}</div>
   <form class="entry ${k==='url'?'quick':''}">
   ${field('title','제목 <span>선택</span>',title,'maxlength="120" placeholder="예: 2학년 영어 활동지"')}
   ${inputs(k,p)}
   ${['wifi','contact'].includes(k)?'<p class="note wide">함께 쓰는 컴퓨터라면 다 쓴 뒤 지워 주세요.</p>':''}
   <button type="submit" class="primary submit">${icon(original?'check':'plus')}${original?'고치기':'QR 만들기'}</button>
   </form>
   ${original?'':`<div class="quicklinks">${btn('apps','MYeVerse 앱에서 고르기','apps')}${btn('batch','한꺼번에 만들기','batch')}</div>`}`
   const form=$('form',el),fields=form.elements
   for(const b of all('.types button',el))b.onclick=()=>{
     title=fields.title.value;p={};k=b.dataset.act
     if(!original)kind=k
     draw()
   }
   if(k==='wifi'){
     const update=()=>fields.password.disabled=fields.security.value==='nopass'
     fields.security.onchange=update;update()
   }
   if(!original){
     $('[data-act=apps]',el).onclick=picker
     $('[data-act=batch]',el).onclick=()=>batch('')
     if(k==='url')fields.url.onpaste=e=>{
       const s=e.clipboardData.getData('text/plain')
       if(/[\r\n\t]/.test(s.trim())){e.preventDefault();batch(s)}
       else if(s!==s.trim()){
         e.preventDefault()
         fields.url.setRangeText(s.trim(),fields.url.selectionStart,fields.url.selectionEnd,'end')
       }
     }
   }
   form.onsubmit=async e=>{
     e.preventDefault()
     const data=Object.fromEntries(new FormData(form))
     const t=data.title.trim()
     delete data.title
     if(k==='url'){
       const url=urlFor(data.url)
       if(!url)return ask('글로 만들까요?', '주소처럼 보이지 않아요. 입력한 내용을 그대로 담을 수 있어요.','글로 만들기',()=>finish('text',{text:data.url},t,data.url))
       data.url=url
     }
     if(k==='text')data.pretty=!!data.pretty
     if(k==='wifi')data.hidden=!!data.hidden
     if(k==='contact'&&data.site&&!urlFor(data.site))return notice('홈페이지 주소를 확인해 주세요.')
     const at=revision
     $('.submit',form).disabled=true
     try{
       const value=data.pretty?await cardURL({...data,title:t}):payload(k,data)
       if(revision===at&&form.isConnected)finish(k,data,t,value)
     }catch(err){notice(err.message)}
     finally{$('.submit',form).disabled=false}
   }
   if(!matchMedia('(pointer: coarse)').matches||original)fields[1].focus({preventScroll:true})
 }
 function finish(k,data,t,value){
   if(original){
     const changed=makeCard(k,data,t,value,{id:original.id,folder:original.folder,style:{...original.style}})
     Object.assign(original,changed)
     el.closest('dialog').close();commit()
   }else{
     add([makeCard(k,data,t,value)])
     p={};title='';draw()
   }
 }
 draw()
}
function picker(){
 const d=modal('MYeVerse 앱에서 고르기',field('search','앱 검색','','type="search" autofocus placeholder="앱 이름이나 수업 내용"')+'<div class="apps"></div>','medium')
 const input=$('input',d)
 const update=()=>{
   $('.apps',d).innerHTML=apps.map(({name,description},i)=>(name+' '+description).toLowerCase().includes(input.value.toLowerCase())?btn(i,`<b>${esc(name)}</b><small>${esc(description)}</small>`):'').join('')||'<p>해당하는 앱이 없어요.</p>'
 }
 input.oninput=update;update()
 onActions(d,a=>{
   const app=apps[a]
   if(!app)return
   add([makeCard('url',{url:app.url},app.name,app.url)])
   d.close()
 })
}
function batch(s){
 const d=modal('한꺼번에 만들기',field('paste','엑셀에서 복사한 제목과 주소를 붙여넣어요.',s,'rows="4" placeholder="제목과 주소 순서가 바뀌어도 괜찮아요." autofocus',true)+
 '<div id="rows"></div><div class="row end">'+btn('create','한꺼번에 만들기','plus','primary')+'</div>','medium')
 const input=$('textarea',d)
 const update=()=>{
   const rows=batchRows(input.value)
   $('#rows',d).innerHTML=rows.length?`<table><thead><tr><th>제목</th><th>주소</th><th></th></tr></thead><tbody>${rows.map(({title,url})=>`<tr><td><input aria-label="제목" maxlength="120" value="${esc(title.slice(0,120))}"></td><td><input aria-label="주소" value="${esc(url)}"></td><td>${ib('remove','줄 지우기','close')}</td></tr>`).join('')}</tbody></table>`:''
 }
 input.oninput=update;update()
 onActions(d,(a,b)=>{
   if(a==='remove')b.closest('tr').remove()
   if(a!=='create')return
   const group=all('tbody tr',d).map(row=>{
     const [t,u]=all('input',row),url=urlFor(u.value)
     if(!url){u.focus();throw Error('주소를 확인해 주세요.')}
     return makeCard('url',{url},t.value,url)
   })
   if(!group.length)throw Error('주소를 붙여넣어 주세요.')
   add(group);d.close()
 })
}
function cardHTML(c){
 const content=c.kind==='wifi'?c.p.ssid:c.kind==='contact'?c.p.name:c.p.pretty?c.p.text:c.value
 return `<article data-id="${c.id}" draggable="${!selecting}" class="${selected.has(c.id)?'picked':''}">
 <div class="cardhead">${selecting?tick('choose','',selected.has(c.id)):icon('drag')}<h3>${esc(titleOf(c))}</h3>${ib('more','더보기')}</div>
 <button class="code" data-act="${selecting?'choose':'full'}" aria-label="${selecting?'고르기':'크게 보기'}">${render(c).svg}</button>
 <p title="${esc(content)}">${esc(content)}</p>
 <div class="cardtools">${btn('full','크게 보기','full')}${btn('save','저장','save')}${btn('copy','복사','copy')}${btn('design','꾸미기','paint')}</div></article>`
}
export function titleOf(c){return (c.p.no?c.p.no+'번 · ':'')+(c.title||kinds[c.kind])}
let limit=32
function list(){
 const el=$('#list'),group=visible(),folders=[...new Set(cards().map(c=>c.folder).filter(Boolean))]
 if(folder&&!folders.includes(folder)){folder='';return list()}
 const count=group.length
 el.innerHTML=`<div class="listhead"><h2>내 QR <span>${count}</span></h2>
 ${folders.length?pick('folder','',Object.fromEntries(['',...folders].map(f=>[f,f||'모든 묶음'])),folder):''}
 <div class="row">
 ${group.some(c=>c.p.no)?btn('answers','정답표','file'):''}
 ${btn('select',selecting?'취소':'선택',selecting?'close':'select','outline',count?'':'disabled')}
 ${btn('print','인쇄판','print','outline',count?'':'disabled')}</div></div>
 ${selecting?`<div class="selection row">${btn('all','전체 선택','check')}<strong>${selected.size}개</strong>${btn('folder','묶음','folder')}${btn('zip','묶음 저장','save')}${btn('delete','지우기','trash','red')}</div>`:''}
 ${count?`<div class="grid">${group.slice(0,limit).map(cardHTML).join('')}</div>${count>limit?btn('loadmore','더 보기','down','outline'):''}`:
 `<div class="empty"><img src="friend.svg?v=1" alt=""><h3>첫 QR을 만들어 보세요</h3><p>위에서 만든 QR이 여기에 차곡차곡 모여요.</p></div>`}
 <p class="privacy">${icon('lock')}이 기기의 브라우저에만 저장돼요.</p>`
 const filter=$('select',el)
 if(filter){
   filter.setAttribute('aria-label','묶음 고르기')
   filter.onchange=()=>{folder=filter.value;selected.clear();limit=32;list()}
 }
 if(selecting)all('article input',el).forEach((input,i)=>{
   input.setAttribute('aria-label',titleOf(group[i])+' 선택')
   input.onchange=()=>toggle(group[i])
 })
}
function toggle(c){
 if(selected.has(c.id))selected.delete(c.id)
 else selected.add(c.id)
 list()
 $(`article[data-id="${c.id}"] input`)?.focus({preventScroll:true})
}
function move(c,target){
 if(!target||c===target)return
 const from=cards().indexOf(c),to=cards().indexOf(target)
 cards().splice(from,1);cards().splice(to,0,c);commit()
 $(`article[data-id="${c.id}"] [data-act=more]`)?.focus()
}
const getCard=b=>cards().find(c=>c.id===b.closest('article')?.dataset.id)
let dragged
main.ondragstart=e=>{dragged=getCard(e.target);if(dragged)e.dataTransfer.setData('text/plain',dragged.id)}
main.ondragover=e=>{if(dragged&&getCard(e.target))e.preventDefault()}
main.ondrop=e=>{if(dragged){e.preventDefault();move(dragged,getCard(e.target))}}
main.ondragend=()=>dragged=null
function assignFolder(group){
 const d=modal('묶음 이름',field('name','새 이름을 쓰거나 기존 묶음을 골라요.',group[0].folder,'list="folders" autofocus maxlength="80"')+'<datalist id="folders">'+[...new Set(cards().map(c=>c.folder))].map(f=>'<option value="'+esc(f)+'">').join('')+'</datalist><p class="note">비워 두면 묶음에서 빠져요.</p><div class="row end">'+btn('ok','적용','check','primary')+'</div>')
 onActions(d,a=>{
   if(a!=='ok')return
   folder=$('input',d).value.trim()
   group.forEach(c=>c.folder=folder)
   selecting=false;selected.clear();commit();d.close()
 })
}
function more(c){
 const d=modal(titleOf(c),'<div class="stack">'+btn('edit','고치기','edit')+btn('dupe','복제','copy')+btn('folder','묶음 이름','folder')+btn('up','앞으로 옮기기','up')+btn('down','뒤로 옮기기','down')+btn('delete','지우기','trash','red')+'</div>')
 const i=visible().indexOf(c)
 $('[data-act=up]',d).disabled=!i
 $('[data-act=down]',d).disabled=i===visible().length-1
 onActions(d,a=>{
   d.close()
   if(a==='delete')remove([c])
   if(a==='dupe')add([{...structuredClone(c),id:uid()}])
   if(a==='folder')assignFolder([c])
   if(a==='up'||a==='down')move(c,visible()[i+(a==='up'?-1:1)])
   if(a==='edit'){
     if(c.p.no){
       const edit=modal('힌트 고치기',field('title','제목',c.title,'maxlength="40"')+field('text','글',c.p.text,'maxlength="120"',true)+field('answer','정답',c.p.answer)+field('next','열리는 글',c.p.next,'maxlength="60"')+btn('done','저장','check','primary'))
       onActions(edit,async a=>{
         if(a!=='done')return
         const row=Object.fromEntries(all('input,textarea',edit).map(e=>[e.name,e.value]))
         const value=await cardURL({...row,number:c.p.no})
         c.p={...row,no:c.p.no,pretty:true};c.title=row.title;c.value=value
         commit();edit.close()
       })
     }else{
       const edit=modal('QR 고치기','<div class="editbox"></div>','large')
       editor($('.editbox',edit),c.kind,c.p,c)
     }
   }
 })
}
onActions(main,(a,b)=>{
 if(page!=='make'||!b.closest('#list'))return
 const c=getCard(b),group=chosen()
 if(['zip','print','delete','folder'].includes(a)&&!group.length)return notice('먼저 QR을 골라 주세요.')
 switch(a){
 case 'loadmore':limit+=32;list();break
 case 'select':selecting=!selecting;selected.clear();list();break
 case 'all':selected=new Set(selected.size===visible().length?[]:visible().map(c=>c.id));list();break
 case 'choose':toggle(c);break
 case 'more':more(c);break
 case 'folder':assignFolder(group);break
 case 'delete':remove(group);break
 case 'save':case 'zip':saveImages(c?[c]:group);break
 case 'copy':return copyImage(c)
 case 'design':design(c,cards(),state,commit);break
 case 'full':present(c,cards().filter(x=>x.folder===c.folder));break
 case 'print':printBoard(group);break
 case 'answers':answerSheet(visible().filter(c=>c.p.no));break
 }
})
show('make')
const font=document.createElement('link')
font.rel='stylesheet'
font.href='https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css'
document.head.append(font)
