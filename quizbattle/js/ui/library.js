import * as api from '../api.js'
import {types,colors} from '../data.js'
import {$,$$,button as b,on,each,esc,pop,toast,options,date} from './shared.js'
import {edit} from './editor.js'
import {read,parseRows,template,rowsFor,download} from '../sheets.js'
let filter='all',query='',sort='recent'
const art=['Aa','✦','✎','?!','✧','123']
export async function render(panel,id,{start,page}){
 const [cats,sets]=await Promise.all([api.listCategories(),api.listSets()])
 const names=Object.fromEntries(cats.map(c=>[c.id,c.name])),refresh=()=>render(panel,null,{start,page})
 const categoryId=names[filter]?filter:null
 if(id)return edit(panel,await api.getSet(id),names,refresh)
 panel.innerHTML=`<header class="toolbar"><div><h1>퀴즈 라이브러리</h1><p>퀴즈를 선택하고 우리 반 대결을 시작하세요.</p></div>
 <div class="row">${b('oldsets','옛 MY Kahoot 퀴즈 가져오기')}${b('template','양식 다운로드')}${b('import','엑셀 업로드')}<input type="file" hidden id="file" accept=".xlsx,.xls">${b('new','＋ 새 세트','primary big')}</div></header>
 <section class="library"><aside class="card stack"><header><h3>카테고리</h3>${b('addCat','＋','flat')}</header>
 ${[{id:'all',name:'전체 세트'},...cats,{id:'none',name:'분류 없음'}].map(c=>`<div class="row category ${filter===c.id?'chosen':''}"><button class="grow flat" data-cat="${c.id}"><i style="background:${c.color||'#b8acd4'}"></i>${esc(c.name)}<small class="end">${sets.filter(s=>c.id==='all'||(s.categoryId||'none')===c.id).length}</small></button>${c.color?`<button class="flat" data-manage="${c.id}">···</button>`:''}</div>`).join('')}</aside>
 <div><header><input class="grow" type="search" id="query" placeholder="퀴즈 제목 검색" value="${esc(query)}"><select id="sort">${options({recent:'최근 수정순',title:'이름순',played:'많이 한 순'},sort)}</select></header>
 <div id="sets"></div></div></section>`
 function paint(){
   const list=sets.filter(s=>(filter==='all'||(s.categoryId||'none')===filter)&&s.title.toLowerCase().includes(query.toLowerCase()))
   list.sort((a,b)=>sort==='title'?a.title.localeCompare(b.title):sort==='played'?b.playCount-a.playCount:b.updatedAt.localeCompare(a.updatedAt))
   $('#sets').innerHTML=list.map((s,i)=>`<article class="set card"><div class="cover" style="--c:${s.color||colors[0]}"><span>${esc(names[s.categoryId]||'분류 없음')}</span><strong>${art[i%art.length]}</strong><button data-more="${i}" aria-label="세트 관리">···</button></div>
   <div class="stack"><h3>${esc(s.title)}</h3><p>${s.questionCount}문항 · ${s.playCount}회 진행<br>마지막 게임　${date(s.lastPlayedAt)}</p>
   <footer>${b('edit'+i,'편집','grow edit')}${b('play'+i,'게임 시작 →','accent grow play')}</footer></div></article>`).join('')||'<p class="card">조건에 맞는 퀴즈가 없어요.</p>'
   each('.play',(_,i)=>start(list[i].id,page))
   each('.edit',(_,i)=>page('library',list[i].id))
   each('[data-more]',(_,i)=>manage(list[i]))
 }
 function category(c){
   const idx=cats.indexOf(c),d=pop(`<h2>카테고리 ${c?'편집':'추가'}</h2><div class="stack"><input id="catname" maxlength="30" placeholder="카테고리 이름" value="${esc(c?.name)}"><input type="color" id="catcolor" value="${c?.color||colors[0]}">
   ${c?'<div class="row">'+b('up','↑ 위로')+b('down','↓ 아래로')+b('del','삭제','danger')+'</div>':''}${b('save','저장','primary')}</div>`)
   async function move(delta){
     const j=idx+delta
     if(!cats[j])return
     cats.splice(idx,1);cats.splice(j,0,c)
     await Promise.all(cats.map((v,order)=>api.saveCategory({...v,order})))
     d.close();refresh()
   }
   on('#up',()=>move(-1));on('#down',()=>move(1))
   on('#save',async()=>{
     const name=$('#catname').value.trim()
     if(!name)return toast('이름을 입력하세요.')
     await api.saveCategory({order:(cats.at(-1)?.order??-1)+1,...c,name,color:$('#catcolor').value})
     d.close();refresh()
   })
   on('#del',async()=>{if(confirm('세트를 분류 없음으로 옮기고 삭제할까요?')){await api.deleteCategory(c.id);filter='all';d.close();refresh()}})
 }
 function manage(s){
   const d=pop(`<h2>${esc(s.title)}</h2><div class="stack"><div class="row"><select class="grow" id="moveCat">${options({'':'분류 없음',...names},s.categoryId)}</select>${b('move','옮기기')}</div>${b('dup','복제')}${b('export','엑셀 내보내기')}${b('delete','삭제','danger')}</div>`)
   on('#move',async()=>{await api.saveSet({...await api.getSet(s.id),categoryId:$('#moveCat').value||null});d.close();refresh()})
   on('#dup',async()=>{await api.duplicateSet(s.id);d.close();refresh()})
   on('#export',async()=>download(s.title,{문항:rowsFor((await api.getSet(s.id)).questions)}))
   on('#delete',async()=>{if(confirm('이 세트를 삭제할까요?')){await api.deleteSet(s.id);d.close();refresh()}})
 }
 on('#query',e=>{query=e.target.value.trim();paint()},'input');on('#sort',e=>{sort=e.target.value;paint()},'change')
 each('[data-cat]',el=>{filter=el.dataset.cat;refresh()})
 each('[data-manage]',el=>category(cats.find(c=>c.id===el.dataset.manage)))
 on('#addCat',()=>category());on('#new',()=>edit(panel,{title:'',categoryId,color:colors[0],description:'',questions:[]},names,refresh))
 on('#oldsets',async e=>{if(!confirm('옛 MY Kahoot에 저장된 퀴즈 세트를 가져올까요?\n구글 로그인 창이 뜨면 선생님 계정을 고르세요. 이미 가져온 세트는 건너뛰어요.'))return;e.target.disabled=true;try{const {importOldQuizSets}=await import('../import-old.js');const r=await importOldQuizSets();toast(r.total?`${r.added}개 가져왔어요${r.skipped?` (이미 있는 ${r.skipped}개는 건너뜀)`:''}.`:'가져올 퀴즈가 없어요.');refresh()}catch(err){toast('가져오지 못했어요. '+(err.message||err))}finally{e.target.disabled=false}})
 on('#template',()=>download('퀴즈 배틀 양식',{문항:template}));on('#import',()=>$('#file').click())
 on('#file',async e=>{
   const file=e.target.files[0];if(!file)return
   e.target.value=''
   const rows=parseRows(await read(file)),bad=rows.filter(r=>r.errors.length)
   const d=pop(`<h2>가져오기 미리보기 · ${rows.length}문항</h2><input id="importTitle" value="${esc(file.name.replace(/\.xlsx?$/i,''))}">
   <table><thead><tr><th>행</th><th>유형</th><th>문제</th><th>검사</th></tr></thead><tbody>${rows.map(({row,q,errors})=>`<tr><td>${row}</td><td>${types[q.type]||'–'}</td><td>${esc(q.text)}</td><td class="${errors.length?'danger':''}">${errors.join(' · ')||'정상'}</td></tr>`).join('')}</tbody></table>
   ${bad.length?'<p class="danger">오류가 있는 행을 수정한 후 다시 업로드하세요.</p>':b('store','세트 저장','primary big')}`,'wide')
   on('#store',async()=>{const title=$('#importTitle').value.trim();if(!title)return toast('제목을 입력하세요.')
     await api.saveSet({title,categoryId,color:colors[0],description:'',questions:rows.map(r=>r.q)});d.close();refresh()})
 },'change')
 paint()
}