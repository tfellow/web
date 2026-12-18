import {el,div,row,h,p,bold,btn,go,field,input,save,modal,screen,tag,name,office} from './ui.js'
import {avatar,svg} from './art.js'
const methods={plurality:'최다 득표',majority:'과반',runoff:'결선',lottery:'추첨',approval:'찬반'}
function preview(title,items,exit,wide=false){
 const style=el('style','','@page {size:A4 '+(wide?'landscape':'portrait')+';margin:10mm}')
 screen('print',style,row(btn('돌아가기',exit,'','back'),h(title+' 미리보기'),go('인쇄 · PDF 저장',()=>print(),'book')),div('pages',items))
}
export function records({election:e,rounds,members},exit,csv=false){
 const rows=[['선거 이름','날짜','선거인 수','직책','투표수','후보·항목','득표','당선자','결정 방법','씨앗값','무효 사유']]
 for(const r of rounds){
  const a=r.result
  const winners=a?.winners.map(id=>name(r,id)).join(' / ')||'없음'
  const totals=a?Object.entries(a.counts):[['',null]]
  for(const [id,n] of totals)rows.push([e.title,r.date||e.today,r.voters,r.position,r.voted,id?name(r,id):'—',n??'—',winners,a?(a.tie?(r.resolved?'결선 진행':'동점'):methods[a.method]):r.status==='void'?'무효':'미확정',a?.lotterySeed??'',r.voidReason||''])
 }
 if(csv)return save('선거기록.csv','\ufeff'+rows.map(row=>row.map(v=>'"'+String(v).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n'),'text/csv')
 const table=el('table','',el('thead','',el('tr','',rows[0].slice(1).map(t=>el('th','',t)))),el('tbody','',rows.slice(1).map(r=>el('tr','',r.slice(1).map(t=>el('td','',t))))))
 preview('선거 결과 기록지',div('report',tag('교사 보관용 · 외부 공개 주의'),h(e.title),p(e.today+' · 명단 '+members.length+'명'),table,p('담임 확인 ____________________ (서명)')),exit)
}
export function awards(r,today,exit,challenge=false){
 const room=input('예) 1학년 3반'),date=input('',r.date||today,'date')
 modal(challenge?'멋진 도전 카드':'당선증',[field('학급 이름',room),field('날짜',date)],'미리보기',()=>{
  const pages=r.candidates.filter(c=>r.result.winners.includes(c.id)!==challenge).map(c=>
   div('certificate',div('border',tag(room.value||'우리 반'),h(challenge?'멋진 도전상':'당 선 증'),avatar(c),el('h3','',office(r)+' · '+c.name),p(challenge?'우리 반을 위해 용기를 내고 소중한 생각을 나눠 준 친구에게 고마운 마음을 담아 이 카드를 드려요.':'위 학생은 우리 반의 비밀 투표를 거쳐 '+office(r)+'에 당선되었음을 증명합니다.'),p(date.value.replace(/^(\d{4})-0?(\d+)-0?(\d+)$/,'$1년 $2월 $3일')),bold('담임 __________________ (서명)'))))
  preview(challenge?'멋진 도전 카드':'당선증',pages,exit,true)
 })
}
export async function codes(e,members,exit){
 const {qr}=await import('./qr.js')
 const pages=[]
 for(let i=0;i<members.length;i+=8){
  pages.push(div('codePage',members.slice(i,i+8).map(m=>{
   const url=new URL('index.html#e='+e.code+'&c='+m.code,location.href)
   // The read-only QR generator emits a bare SVG for HTML. XML needs its namespace.
   const raw=qr(url.href).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ')
   return div('codeCard',div('',bold(m.number+'번 '+m.name),p('점선을 접어 코드를 가려요.')),div('secret',raw&&new DOMParser().parseFromString(raw,'image/svg+xml').documentElement,div('',bold('선거 '+e.code),p('개인 '+m.code),el('small','',raw?'QR 또는 두 코드로 들어가요.':'두 코드로 들어가요.'))))
  })))
 }
 preview('개인 코드 카드',pages,exit)
}
