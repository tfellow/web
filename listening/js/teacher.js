import * as api from './api.js?v=1'
import {esc} from './art.js?v=1'
export const pct=(n,t)=>t?Math.round(n*100/t)+'%':'—'
export function stats(rows){
 const map=new Map()
 for(const r of rows)for(const d of r.detail||[]){
   if(!map.has(d.ty))map.set(d.ty,{ty:d.ty,n:0,c:0})
   const g=map.get(d.ty)
   g.n++
   if(d.ok)g.c++
 }
 return [...map.values()].sort((a,b)=>a.c/a.n-b.c/b.n)
}
export function bars(rows,name){
 const list=stats(rows).map(({ty,c,n})=>`<div><p>${name(ty)} · ${c}/${n} <b>${pct(c,n)}</b></p><div class="bar"><i style="width:${pct(c,n)}"></i></div></div>`).join('')
 return list?`<div class="bars">${list}</div>`:'아직 기록이 없어요.'
}
const date=r=>r?new Date(r.created_at).toLocaleDateString('ko-KR'):'—'
export function records(rows,name){
 return `<h2>유형별 정답률</h2>${bars(rows,name)}<hr><h2>최근 결과</h2>${rows.slice(0,20).map(r=>`<p>${date(r)} · ${esc(r.lv.replace('m','중').replace('h','고'))} · ${r.kind==='type'?name(r.key):r.kind==='past'?'기출 도전':'실전 '+esc(r.key.slice(1))+'회'} <b>${Number(r.correct)}/${Number(r.total)}</b></p>`).join('')}`
}
function download(rows){
 const csv=rows.map(row=>row.map(v=>'"'+String(v).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv'}))
 a.download='listening.csv'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
export async function teacher(root,name,alive){
 if(!api.user()?.isAdmin)return
 const [roster,rows,settings]=await Promise.all([api.teacher.roster(),api.teacher.results(),api.teacher.settings()])
 if(!alive())return
 const people=roster.filter(p=>p.email&&p.grade&&p.class_no&&p.student_no).map(p=>({...p,email:p.email.toLowerCase()}))
 const cls=p=>`${p.grade}학년 ${p.class_no}반`
 const classes=[...new Set(people.map(cls))].sort()
 let tab=0,group='',detail=-1
 function draw(){
   const students=people.filter(p=>!group||cls(p)===group).sort((a,b)=>a.grade-b.grade||a.class_no-b.class_no||a.student_no-b.student_no)
   const emails=new Set(students.map(p=>p.email))
   const data=rows.filter(r=>emails.has(r.email))
   const mine=p=>data.filter(r=>r.email===p.email)
   const table=[['반','번호','이름','문항 수','정답률','약한 유형','마지막 날짜']]
   students.forEach(p=>{
     const rs=mine(p),sum=k=>rs.reduce((n,r)=>n+Number(r[k]),0)
     table.push([cls(p),p.student_no,p.name,sum('total'),pct(sum('correct'),sum('total')),stats(rs).slice(0,2).map(g=>name(g.ty)).join(', '),date(rs[0])])
   })
   root.innerHTML=`<h2>교사 · 최근 30일</h2><div class="tabs">${['학생별','유형별','설정'].map((t,i)=>`<button data-tab="${i}" class="${tab===i?'on':''}">${t}</button>`).join('')}</div>`+
   (tab===2?Object.entries({open:'앱 열기',allow_external:'학교 밖 계정 허용',past_open:'기출 열기'}).map(([k,t])=>`<label class="setting"><input type="checkbox" data-key="${k}" ${settings[k]===true?'checked':''}> ${t}</label>`).join(''):
   `<select class="btn" aria-label="반 선택"><option value="">전체 반</option>${classes.map(c=>`<option ${group===c?'selected':''}>${esc(c)}</option>`).join('')}</select> <button class="btn" id="csv">CSV 내려받기</button>${tab?bars(data,name):detail>=0?`<p><button class="btn" data-id="-1">목록으로</button> ${esc(students[detail].name)}</p>`+records(mine(students[detail]),name):
   `<div class="tbl-wrap"><table>${table.map((row,i)=>'<tr>'+row.map((v,j)=>!i?`<th>${v}</th>`:`<td>${j===2?`<button class="btn" data-id="${i-1}">${esc(v)}</button>`:j===5?v:esc(v)}</td>`).join('')+'</tr>').join('')}</table></div>`}`)
   root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=+b.dataset.tab;detail=-1;draw()})
   root.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{detail=+b.dataset.id;draw()})
   const sel=root.querySelector('select')
   if(sel)sel.onchange=()=>{group=sel.value;detail=-1;draw()}
   const csv=root.querySelector('#csv')
   if(csv)csv.onclick=()=>download(tab?[['유형','정답 수','문항 수','정답률'],...stats(data).map(g=>[name(g.ty),g.c,g.n,pct(g.c,g.n)])]:table)
   root.querySelectorAll('[data-key]').forEach(b=>b.onchange=async()=>{
     b.disabled=true
     const k=b.dataset.key
     try{await api.teacher.setSetting(k,b.checked);settings[k]=b.checked}
     catch{b.checked=!b.checked;if(alive())alert('설정을 저장하지 못했어요. 연결을 확인하고 다시 시도해 주세요.')}
     b.disabled=false
   })
 }
 draw()
}
