import {me,call,signInButton,signOut} from './api.js'
import {main,e,box,row,h,p,btn,ib,link,img,family,icon,show,toggle,failure,storage,date,toast,ask,label} from './ui.js'
import {sticker,themeOf,themes} from './art.js'
import {friends,sent} from './editor.js'
import {reader,opening} from './reader.js'
import {manage,settings} from './teacher.js'
const page=document.body.dataset.page,teacher=page==='teacher',nav=document.querySelector('nav')
let user
const names={write:'쓰는 중',closed:teacher?'확인 중':'쓰기 마감',open:'공개 완료'},action={write:'편지 쓰기',closed:'기다리는 동안',open:'열어 보기'}
const heading=(top,title,desc)=>box('hero',box('intro',row(sticker(37,33),e('b','',top)),e('h1','',title),p(desc)),family())
function header(){
 const guide=label(link([icon('guide'),e('span','','사용 안내')],'guide.html','bare'),'사용 안내')
 guide.target='_blank';guide.rel='noopener'
 nav.replaceChildren(toggle(),guide)
 if(user){
 if(user.teacher)nav.append(link(teacher?'학생 화면':'선생님 화면',teacher?'./':'teacher.html','btn rolelink'))
 nav.append(ib('logout','로그아웃',async()=>{
 if(!await ask('로그아웃할까요?',p('이 기기에 임시 저장한 내 글은 지워져요.'),'로그아웃'))return
 await signOut()
 for(const k of Object.keys(localStorage))if(k.startsWith('rolling:draft:'+user.email+':'))localStorage.removeItem(k)
 localStorage.setItem('rolling:logout',JSON.stringify({user:user.email,at:Date.now()}))
 location.replace(location.pathname)
 }))
 }
}
window.addEventListener('storage',ev=>{
 if(ev.key==='rolling:logout'&&JSON.parse(ev.newValue||'null')?.user===user?.email)location.replace(location.pathname)
})
function login(){
 const slot=box('google')
 show(box('login',sticker(37,55),e('h1','','MY Rolling Paper'),p('함께한 한 해를 편지에 담아요.'),family(),h('학교 구글 계정으로 시작해요'),slot,link('사용 안내','guide.html','bare')))
 const retry=()=>slot.replaceChildren(btn('구글 로그인 다시 시도',start,'primary'))
 function start(){slot.replaceChildren('로그인 버튼을 준비하고 있어요…');return signInButton(slot,retry).catch(retry)}
 start()
}
async function home(){
 user=await me();header()
 if(!user)return login()
 if(teacher&&!user.teacher)return show(box('empty',family(),h('선생님 계정으로 들어와 주세요.'),link('학생 화면으로','./')))
 const rooms=teacher?await call('teacher.rooms'):user.papers
 if(!teacher&&rooms.length===1)return student(rooms[0].id)
 const top=teacher?heading('선생님 우체국','우리 반 롤링페이퍼','친구들이 전한 마음을 함께 열어 봐요.'):heading('마음 우체국',(rooms[0]?.name||'친구')+'님, 반가워요!','한 해 동안 쌓인 추억을 편지로 나눠요.')
 const shelf=box('shelf')
 for(const r of rooms){
 const t=r.theme?themeOf(r.theme):themes[{write:0,closed:3,open:10}[r.state]]
 const next=teacher?{write:'쓰기 관리',closed:'확인하기',open:'공개식 · 간직하기'}[r.state]:action[r.state]
 shelf.append(btn([box('postcard',img(t.url),e('span','state '+r.state,icon(r.state),names[r.state]),sticker(t.pet,69)),box('info',h(r.title),teacher?p('학생 '+r.students+'명 · 확인 대기 '+r.waiting+'개'):p(r.state==='open'?date(r.until)+'까지 보관':r.state==='closed'?'선생님이 편지를 살펴보고 있어요':r.due?date(r.due,true)+' 마감':'친구에게 마음을 전해 보세요'),box('between',next,icon('next')))],()=>teacher?manage(r.id,home,user):student(r.id),'roomcard'))
 }
 show(top,box('between shelfhead',h(sticker(37,38),teacher?'우리 반 편지함':'내 편지함'),teacher&&btn('새로 만들기',()=>settings({home,user}),'primary','plus')),rooms.length?shelf:box('empty',sticker(0,110),p(teacher?'첫 롤링페이퍼를 만들어 보세요.':'아직 도착한 롤링페이퍼가 없어요. 조금만 기다려 주세요.')))
}
async function student(id){
 const d=await call('student.room',{room:id}),{room,me,friends:list}=d
 const refresh=()=>student(id)
 const rank=x=>x.role==='student'?+(x.number<=me.number):2
 list.sort((a,b)=>Number(b.note?.state==='back')-Number(a.note?.state==='back')||rank(a)-rank(b))
 const ctx={list,room,name:me.name,number:me.number,email:user.email,self:me.id,theme:themeOf(me.theme||room.theme||({open:'cloud',closed:'snow',write:'picnic'}[room.state])),back:refresh}
 const bar=box('between toolbar',btn('편지함',home,'','back'),btn('새로고침',refresh),e('span','state '+room.state,names[room.state]))
 if(room.state==='open'){
 ctx.notes=d.got||[];ctx.board=d.classGot;ctx.student=true;ctx.back=home
 // Check for changes on return to a previously open tab.
 document.addEventListener('visibilitychange',async function verify(){
 if(document.hidden)return
 const active=main.querySelector('[data-inbox]')
 if(active?.dataset.inbox!==id){document.removeEventListener('visibilitychange',verify);return}
 try{
 const fresh=await call('student.room',{room:id})
 if(!active.isConnected)return
 const changed=fresh.room.state!=='open'||JSON.stringify([fresh.got,fresh.classGot])!==JSON.stringify([ctx.notes,ctx.board])
 if(changed){
 document.querySelectorAll('dialog').forEach(x=>x.close())
 document.removeEventListener('visibilitychange',verify)
 show(p('새로 확인한 편지를 가져오고 있어요…'));await refresh()
 }
 }catch(err){if(active.isConnected&&['RP403','RP401'].includes(err.code)){main.replaceChildren();await home().catch(failure)}}
 })
 ctx.sent=()=>show(btn('내 롤링페이퍼',()=>reader(ctx),'','back'),sent(ctx))
 if(!storage.read('opened:'+room.id+me.id))opening(ctx,()=>reader(ctx))
 else reader(ctx)
 }else if(room.state==='closed'){
 show(bar,heading('공개를 기다려요',room.title,(room.due&&new Date(room.due)<=Date.now()?'마감 시간('+date(room.due,true)+')이 지나 편지 쓰기가 끝났어요. ':'편지 쓰기가 끝났어요. ')+'선생님이 편지를 확인하고 공개하면 여기에서 열어 봐요.'),sent(ctx))
 const watch=setInterval(async()=>{
 if(!bar.isConnected)return clearInterval(watch)
 try{const u=await call('student.room',{room:id});if(bar.isConnected&&u.room.state!=='closed'){clearInterval(watch);await refresh()}}catch{clearInterval(watch)}
 },12000)
 }else show(bar,box('titleline',sticker(ctx.theme.pet,74),box('',e('h1','',room.title),p(room.due?date(room.due,true)+'까지 써 주세요.':'한 명씩 떠올리며 편지를 써 보세요.'))),friends(ctx))
}
function guide(){
 show(heading('사용 안내','마음을 전하는 방법','학교 구글 계정으로 로그인해요. 참여 번호는 필요 없어요.'),
 box('panel guide',h('친구에게 편지 쓰기'),p('내 편지함에서 쓰는 중인 롤링페이퍼를 골라요. 내 번호 다음 친구부터 차례로 보여요. 우리 반에게 쓴 편지는 반 전체가 읽어요. 이름 공개 여부를 확인하고, 연락처나 외모 이야기는 적지 말아요.'),
 p('200자, 열 줄 안에서 써요. 처음에는 친구마다 다른 편지지가 나와요. 자동 꾸미기를 누르거나 직접 편지지와 글씨를 골라요. 받는 친구에게도 고른 편지지 그대로 보여요. 스티커를 붙인 뒤 끌어서 옮기고 버튼으로 돌려요. 손그림은 편지 위에 그려요. 멋진 점 배지도 두 개까지 붙일 수 있어요.'),
 p('저장하고 다음 친구를 누르면 선생님께 보내져요. 임시 글은 지금 기기에만 남고 로그아웃하면 사라져요. 돌려받은 편지는 이유를 보고 다시 써 주세요. 확인된 편지도 수정하면 다시 확인을 받아요.'),
 h('열어 보기와 간직하기'),p('공개하면 봉투를 눌러 열어요. 책은 옆으로 밀거나 방향키로 넘겨요. 받은 편지의 마음 보내기로 작은 하트를 전할 수 있어요. 공개 뒤 90일이 지나면 지워져요. 표시된 날짜 전에 간직하기에서 그림, 인쇄용 PDF, 인터넷 없이 열리는 책을 내 기기에 저장해요.'),
 h('선생님을 위한 순서'),p('① 새로 만들기에서 학년·반으로 명단을 불러오거나 번호와 이름, 이메일을 붙여 넣어요. 마감은 비워 두어도 돼요. 마감 시간이 지나면 편지 쓰기가 저절로 닫히고, 다시 쓰기를 누르면 열려요. 설정을 확인하고 학생 링크를 공유해요.'),
 p('② 진행 상황에서 쓴 글과 확인된 편지를 살펴보고 마음이 더 필요한 친구에게 한마디를 남겨요. 확인하기에서 글과 그림을 함께 읽어요. 살펴볼 글은 자동으로 찾은 힌트예요. 돌려보낸 글은 쓰는 동안만 고칠 수 있어요.'),
 p('③ 마감하고 공개하기를 눌러 마지막 점검을 해요. 확인하지 않은 글은 공개되지 않아요. 교사용 화면에는 개인 정보가 있으니 전자칠판 공유는 공개식을 연 뒤 시작하고 마치기 전에 꺼 주세요.'),
 row(link('학생 화면','./'),link('선생님 화면','teacher.html'))))
}
header()
if(page==='guide')guide()
else home().catch(err=>{show(box('empty',family(),p(err.message),btn('다시 시도',home,'primary')));failure(err)})
