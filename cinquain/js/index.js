import {user,boot,el,stack,box,h,para,btn,link,field,call,modal,entrance,empty,picture,states,say,prefix} from './ui.js?v=2'
import {writer,drafts} from './write.js?v=2'
import {hall,stamps} from './hall.js?v=2'
import {pages,png} from './output.js?v=2'
function nickname(){
 let x=field('닉네임',user.nick,12)
 modal(h('닉네임 바꾸기'),para('MYeVerse 전체에서 함께 써요. 본명 대신 2~12글자로 지어 봐요.'),x,btn('변경',async()=>{await call('nick',{nick:x.value});location.reload()},'primary'))
}
function entry(s,only){
 let open=s.state==='open'
 return el('section','entry',stack(el('b','',open?'시 받는 중':'감상만'),h(s.title),s.topic,open&&s.due&&para(deadline(new Date(s.due)))),box(!only&&open&&link('시 쓰기','#write/'+s.id,'primary'),link('둘러보기 · 작품 '+s.shown+'편','#gallery/'+s.id,'button')))
}
function card(p){
 p.nick=user.nick
 function act(t,fn){return btn(t,async()=>{
 if(!confirm(fn==='withdraw'?'이 시를 전시회에서 내릴까요?':'이 시를 지울까요? 되돌릴 수 없어요.'))return
 await call('poem.'+fn,{id:p.id});location.reload()
 })}
 const ready=p.state==='draft'&&p.lines.every(l=>l.trim())
 let messages=stamps.filter((_,i)=>p.claps?.[i+1])
 return el('section','split paper',picture(p,p.nick),stack(h(states[p.state]),ready&&el('p','notice','아직 내지 않았어요. 선생님께는 보이지 않아요.'),p.note,p.reason&&para('다시 읽어 봐요 · '+p.reason),p.comment&&para('선생님 한마디 · '+p.comment),messages.length?stack(el('strong','','친구들이 남긴 도장'),box(...messages.map(t=>el('span','stamp',t)))):'',box(ready&&link('전시회에 내기','#write//'+p.id+'//send','primary'),link('고치기','#write//'+p.id,ready?'button':'primary'),btn('PNG 저장',()=>png(p)),btn('인쇄',()=>{
 let print=pages([p],'');document.body.append(print);window.print();print.remove()
 }),['ok','wait'].includes(p.state)&&act('내리기','withdraw'),act('삭제','erase'))))
}
boot(false,async(route,id,poem,key,final)=>{
 if(route==='write')return writer(id,poem,key,final)
 const shows=user.shows.map(s=>entry(s,route==='gallery'))
 if(route==='gallery')return id?hall(id):stack(h('전시관'),...(shows.length?shows:[empty('전시회를 준비하고 있어요.')]))
 let poems=await call('poem.mine')
 let unfinished=drafts().map(d=>box(link('이 기기에서 이어 쓰기 · '+(d.p.title||d.p.lines[0]||'새 시'),'#write///'+d.key,'button'),btn('기기 초안 삭제',()=>{if(confirm('이 기기에 남긴 초안을 지울까요?')){localStorage.removeItem(prefix()+d.key);location.reload()}})))
 if(route==='book')return stack(box(h('내 시집'),link('새 시 쓰기','#write','primary')),...unfinished,...(poems.length?poems.map(card):[empty('첫 시를 써 볼까요?')]))
 return stack(entrance(box(link('시 쓰기','#write','primary'),btn(user.nick+' · 닉네임 변경',nickname))),...unfinished,...poems.filter(p=>['back','draft'].includes(p.state)).map(p=>link((p.state==='back'?'고치기':p.lines.every(l=>l.trim())?'아직 안 냈어요 · 내러 가기':'이어 쓰기')+' · '+(p.title||p.lines[0]||'새 시'),'#write//'+p.id+(p.state==='draft'&&p.lines.every(l=>l.trim())?'//send':''),'button')),h('지금 열리는 전시회'),...(shows.length?shows:[empty('전시회가 없어도 내 시집에 저장할 수 있어요.')]))
})

function deadline(d){
 return d.toLocaleDateString('ko-KR',{month:'long',day:'numeric',weekday:'short'})+' '+d.toLocaleTimeString('ko-KR',{hour:'numeric',minute:'2-digit',hour12:true})+'까지'
}
