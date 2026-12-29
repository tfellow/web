import {admin,records} from './api.js?v=3'
import {posRule} from './rules.js?v=3'
import {main,div,btn,el,pop,note,put,rank,sc,place} from './ui.js?v=3'
import {brand} from './common.js?v=3'
import {review} from './solo.js?v=3'
import {display} from './board.js?v=3'
function table(head,rows){
 const t=el('table')
 for(const [i,row] of [head,...rows].entries())t.append(el('tr','',...row.map(v=>el(i?'td':'th','',v??'—'))))
 return t
}
export function results(s,ps,dict,words){
 const d=pop(el('h2','',words?'오늘의 낱말':'전체 순위'),btn('인쇄',()=>window.print()),words?review(dict,s.chain.map(x=>({w:x.word}))):table(['순위','이름','점수','1등 횟수','따라 쓰기'],rank(s,ps).map(p=>[place(s,ps,p.uid),display(p),...sc(s,p.uid)])))
 d.classList.add('printable')
}
function csv(rows){
 const data=rows.map(r=>r.map(v=>{
  const text=String(v??'')
  return '"'+(/^[\s]*[=+@-]/.test(text)?"'":'')+text.replaceAll('"','""')+'"'
 }).join(',')).join('\r\n')
 const a=el('a');a.href=URL.createObjectURL(new Blob(['\ufeff',data],{type:'text/csv;charset=utf-8'}));a.download='word-chain.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
export async function past(dict,back,sample){
 const list=sample?.games||await records.games()
 const panel=div('panel stack',el('h1','','지난 게임'))
 if(!list.length)panel.append('마친 게임이 여기에 쌓여요.')
 for(const g of list){
  panel.append(btn(div('stack',g.title+' · '+new Date(g.at).toLocaleString('ko-KR'),div('muted',(g.mode==='team'?'단체전':'개인전')+(posRule(g.pos)?' · '+(g.pos==='mix'?'품사 바꾸기':posRule(g.pos)):'')+' · '+g.count+'명 · '+g.cars+'칸'),div('score',g.top.map(p=>p.nick+' '+p.score+'점').join('   '))),async()=>{
   const r=await records.game(g.gameId)
   const head=['순위','닉네임','이름','학번','팀','점수','뽑힘','따라 쓰기','낱말']
   const above=(a,b)=>a.score-b.score||a.wins-b.wins
   const rows=[...r.players].sort((a,b)=>above(b,a)).map(p=>[1+r.players.filter(q=>above(q,p)>0).length,p.nick,p.name,p.no,r.teams?.[p.team]?.name,p.score,p.wins,p.also,p.words.join(', ')])
   const chain=r.chain.map(x=>[x.round,x.word,dict.ko(x.word),r.players.find(p=>p.uid===x.uid)?.nick||(x.round?'볼트':'출발'),x.pts])
   const ch=['판','낱말','뜻','닉네임','점수']
   const actions=div('wrap controls',btn('목록으로',()=>past(dict,back)),btn('CSV 받기',()=>csv([head,...rows,[],ch,...chain])),btn('인쇄',()=>window.print()),btn('지우기',async()=>{
    if(confirm('이 게임 기록을 지울까요?')){await records.remove(g.gameId);past(dict,back)}
   }))
   main.replaceChildren(div('page',brand(),el('h1','',r.title),actions,table(head,rows),el('h2','','낱말 사슬'),table(ch,chain)))
  }))
 }
 main.replaceChildren(div('page narrow',brand(),btn('← 시작 설정',back),panel))
}
export async function manage(dict){
 const w=el('input'),ko=el('input'),list=div('stack'),check=el('input'),feedback=div('muted')
 w.placeholder='영어 낱말';w.maxLength=15;ko.placeholder='한국어 뜻';ko.maxLength=40
 w.oninput=()=>{const x=w.value.toLowerCase();put(feedback,dict.has(x)?'등록됨 · '+dict.ko(x):'현재 사전에 없어요.')}
 check.type='checkbox';check.checked=(await admin.settings()).allowOutside
 check.onchange=()=>admin.setSettings({allowOutside:check.checked})
 const data=await admin.words()
 async function edit(action,x=w.value.trim().toLowerCase()){
  if(!/^[a-z]{3,15}$/.test(x))return note('영어 3~15글자를 넣어 주세요.')
  if(action==='addWord'&&!ko.value.trim())return note('뜻을 넣어 주세요.')
  await admin[action](x,ko.value.trim());location.reload()
 }
 for(const x of [...data.add,...data.block.map(w=>({w}))])list.append(div('row',x.w,x.ko||'차단',btn('원래대로',()=>edit('resetWord',x.w),'small')))
 pop(el('h2','','낱말 관리'),div('stack',el('label','',check,' 학교 밖 구글 계정도 들어오게 하기 (보통은 꺼 두세요)'),w,ko,feedback,div('wrap',btn('더하기',()=>edit('addWord'),'primary'),btn('막기',()=>edit('blockWord'))),div('muted','수정하면 새로고침해요. 학생도 입장 전에 새로고침해 주세요.'),list))
}
