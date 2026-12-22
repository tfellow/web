import {saveSet,uploadImage} from '../api.js'
import {okTime,types,uid,shuffle} from '../data.js'
import {validate} from '../legacy.js'
import {correctText,publicQuestion} from '../game/judge.js'
import {on,each,esc,pop,toast,button as b,options,$,$$,picture,tiles,secs} from './shared.js'
const field=(v,id,extra='')=>`<input id="${id}" value="${esc(v)}" ${extra}>`
const blanks=q=>{while(q.clues&&q.clues.length<5)q.clues.push('')}
function fresh(type='quiz'){
 const q={type,id:uid(),text:'',image:null,timeLimit:20,points:type==='poll'?'none':'standard',explanation:''}
 if(type==='hint')Object.assign(q,{text:'What am I?',timeLimit:60,clues:['','','','','']})
 if(type==='type')q.accepted=['']
 else if(type==='slider')q.slider={min:0,max:100,step:1,answer:50,tolerance:0}
 else if(type==='puzzle')q.items=['','','']
 else q.options=(type==='truefalse'?['O','X']:['','','','']).map((text,i)=>({text,correct:type!=='poll'&&i===0}))
 return q
}
export function edit(panel,set,names,back){
 let idx=0,list=set.questions
 if(!list.length)list.push(fresh())
 panel.innerHTML=`<header class="toolbar">${b('back','← 목록')}${field(set.title,'title','class="grow" placeholder="퀴즈 제목"')}
 <select id="category">${options({'':'분류 없음',...names},set.categoryId)}</select><input title="표지 색" id="color" type="color" value="${set.color}">${b('preview','미리보기')}${b('save','세트 저장','primary')}</header>
 ${field(set.description,'description','placeholder="세트 설명"')}<div class="editor"><aside class="stack" id="list"></aside><section class="card stack" id="edit"></section></div>`
 function draw(){
   const q=list[idx],a=q.items||q.options
   blanks(q)
   $('#list').innerHTML=list.map((p,i)=>`<button draggable="true" data-index="${i}" class="${idx===i?'accent':''}">${i+1}. ${esc(p.clues?'🔎 '+(correctText(p)||types.hint):p.text.slice(0,35)||types[p.type])}</button>`).join('')+b('add','＋ 문항 추가')
   each('[data-index]',(_,i)=>{idx=i;draw()})
   each('[data-index]',(_,i,e)=>e.dataTransfer.setData('text/plain',i),'dragstart')
   each('[data-index]',(_,i,e)=>e.preventDefault(),'dragover')
   each('[data-index]',(_,i,e)=>{e.preventDefault();const j=+e.dataTransfer.getData('text/plain');list.splice(i,0,list.splice(j,1)[0]);idx=i;draw()},'drop')
   on('#add',()=>{idx=list.push(fresh())-1;draw()})
   $('#edit').innerHTML=`<header><h2>문항 ${idx+1}</h2><div class="row"><select id="type">${options(types,q.type)}</select><label class="row">${secs('time',q.timeLimit,'aria-label="문항 시간"')}초</label>${list.length>1?b('timeAll','모든 문항에 적용'):''}<select id="points" ${q.type==='poll'?'disabled':''}>${options({standard:'기본 점수',double:'2배',none:'점수 없음'},q.points)}</select></div></header>
   <label>문제<textarea id="text" rows="2">${esc(q.text)}</textarea></label><div class="row">${picture(q)}<input type="file" accept="image/*" id="image">${q.image?b('removeImage','그림 삭제'):''}</div>
   ${q.clues?`<h3>힌트 · 어려운 것부터 쉬운 것 순서로 (3~5개)</h3>${q.clues.map((c,i)=>`<div class="row">${i+1} ${field(c,'clue'+i,'class="grow clue"')}</div>`).join('')}<p>제한 시간을 똑같이 나눠 힌트가 하나씩 열려요. 60초에 힌트 5개면 12초마다 열리고, 점수는 1000·800·600·400·200점이에요.</p>`:''}
   ${a?`<h3>${q.items?'정답 순서대로 입력':q.type==='poll'?'보기':'정답인 보기를 선택하세요'}</h3>${a.map((o,i)=>`<div class="row">${i+1} ${q.options&&q.type!=='poll'?`<input aria-label="정답 ${i+1}" type="${q.type==='truefalse'?'radio':'checkbox'}" name="correct" ${o.correct?'checked':''}>`:''}${field(q.items?o:o.text,'o'+i,'class="grow data" '+(q.type==='truefalse'?'disabled':''))}${a.length>(q.items?3:2)?b('minus'+i,'−','minus'):''}</div>`).join('')}${a.length<4&&q.type!=='truefalse'?b('plus','＋ 항목 추가'):''}`:
   q.accepted?`<label>허용 정답 (여러 개는 | 로 구분)${field(q.accepted.join('|'),'accepted')}</label>`:
   `<div class="row">${Object.entries({min:'최솟값',max:'최댓값',step:'간격',answer:'정답',tolerance:'오차'}).map(([k,v])=>`<label>${v}${field(q.slider[k],k,'type="number" step="any" class="number"')}</label>`).join('')}</div>`}
   <label>해설<textarea id="why">${esc(q.explanation)}</textarea></label><footer>${b('copy','문항 복제')}${b('delete','문항 삭제','danger')}</footer>`
   on('#text',e=>q.text=e.target.value,'input');on('#why',e=>q.explanation=e.target.value,'input')
   on('#type',e=>{const f=fresh(e.target.value);list[idx]={...f,text:q.text||f.text,image:q.image,timeLimit:f.clues?f.timeLimit:q.timeLimit,explanation:q.explanation};draw()},'change')
   on('#time',e=>q.timeLimit=+e.target.value,'input')
   on('#timeAll',()=>{if(!okTime(q.timeLimit))return toast('시간은 5~300초로 적어 주세요.');list.forEach(p=>p.timeLimit=q.timeLimit);toast('모든 문항을 '+q.timeLimit+'초로 바꿨어요. 세트 저장을 눌러 주세요.')})
   on('#points',e=>q.points=e.target.value,'change')
   each('.data',(el,i)=>{if(q.items)a[i]=el.value;else a[i].text=el.value},'input')
   each('.clue',(el,i)=>q.clues[i]=el.value,'input')
   each('[name=correct]',()=>$$('[name=correct]').forEach((el,i)=>a[i].correct=el.checked),'change')
   each('.number',el=>q.slider[el.id]=el.valueAsNumber,'input')
   on('#accepted',e=>q.accepted=e.target.value.split('|').map(s=>s.trim()),'input')
   on('#image',async e=>{if(e.target.files[0]){q.image=await uploadImage(e.target.files[0]);draw()}},'change')
   on('#removeImage',()=>{q.image=null;draw()})
   each('.minus',(_,i)=>{a.splice(i,1);draw()});on('#plus',()=>{a.push(q.items?'':{text:'',correct:false});draw()})
   on('#copy',()=>{list.splice(++idx,0,{...structuredClone(q),id:uid()});draw()})
   on('#delete',()=>{if(!confirm('이 문항을 삭제할까요?'))return;list.splice(idx,1);if(!list.length)list.push(fresh());idx=Math.min(idx,list.length-1);draw()})
 }
 on('#back',()=>{if(confirm('저장하지 않은 변경을 닫을까요?'))back()})
 on('#preview',()=>{
   const q=list[idx],v=publicQuestion(q,q.items&&shuffle(q.items))
   pop(`<h2>${esc(q.text)}</h2>${q.clues?`<ol class="clueList">${q.clues.filter(c=>c.trim()).map(c=>`<li>${esc(c)}</li>`).join('')}</ol>`:''}${picture(q)}<div class="tiles">${tiles(q,true)||esc(v.items?.join(' · ')|| (q.slider?q.slider.min+' ~ '+q.slider.max:'정답 입력'))}</div><h3>정답 · ${esc(correctText(q))}</h3><p>${esc(q.explanation)}</p>`,'wide preview')
 })
 on('#save',async()=>{
   const title=$('#title').value.trim()
   if(!title)return toast('제목을 입력하세요.')
   for(const [i,q] of list.entries()){
     if(q.clues)q.clues=q.clues.filter(c=>c.trim())
     const errors=validate(q)
     if(errors.length){idx=i;draw();return toast((i+1)+'번 · '+errors.join(' · '))}
   }
   await saveSet({...set,title,description:$('#description').value,categoryId:$('#category').value||null,color:$('#color').value});back();toast('세트를 저장했어요.')
 })
 draw()
}