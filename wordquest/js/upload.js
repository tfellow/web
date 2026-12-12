import * as api from './api.js'
import {detect,locate,normalize} from './inflect.js'
import {estimate} from './level.js'
import {today} from './score.js'
import {$,get,set,esc,toast,bookName} from './ui.js'
const header=['grade','lesson','no.','words','한글뜻','영영풀이','예문','예문해석','level','빈칸정답']
const clean=x=>String(x??'').replace(/[\s()]/g,'').replace('선택','').replace('형태','').toLowerCase()
export function parseRows(matrix,words,name){
 const first=matrix.findIndex(row=>clean(row[0])==='grade')
 if(first<0||header.some((h,i)=>(i<8||matrix[first][i])&&clean(matrix[first][i])!==h))throw Error('템플릿 열 이름과 순서를 확인해 주세요.')
 const ids=new Set()
 return matrix.slice(first+1).flatMap((row,i)=>{
   if(!row.some(x=>String(x??'').trim()))return []
   const [grade,lesson,no,word,meaning,en,ex,exKo,lv,manual]=header.map((_,j)=>String(row[j]??'').trim())
   const pos=meaning.match(/^(n\.\/\s*v\.|(?:n|v|adj|adv|prep|pron|conj)\.)\s*/i)?.[0].trim()||''
   const ko=meaning.slice(pos.length).trim()
   const bookId='custom-'+name+'-'+grade
   const id=bookId+':'+lesson+':'+no
   if(!word||!ko||!Number.isInteger(+grade)||+grade<1||!lesson||!no||ids.has(id)||lv&&!/^[1-6]$/.test(lv))throw Error(`${first+i+2}행의 필수 값, 중복 번호 또는 레벨을 확인해 주세요.`)
   ids.add(id)
   const answer=detect(word,ex,manual)
   return [{id,grade:+grade,bookId,bookTitle:name+' ('+grade+'학년)',lesson,no,word,pos,ko,en,ex,exKo,lv:+lv||estimate(word,pos,words),cefr:'',...answer}]
 })
}
async function readSheet(file){
 const xlsx=await import('https://cdn.sheetjs.com/xlsx-0.20.3/package/xlsx.mjs')
 const wb=xlsx.read(await file.arrayBuffer(),{type:'array'})
 return xlsx.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:''})
}
export function manage(words,reload){
 const books=[...new Set(words.map(w=>w.bookId))],off=get('disabled',[]),pick=get('pick',{})
 $('#manage').innerHTML=`<h2>단어장 관리</h2><div class="books">${books.map(b=>`<label><input type="checkbox" value="${esc(b)}" ${off.includes(b)?'':'checked'}>${esc(bookName(words,b))} · ${words.filter(x=>x.bookId===b).length}개</label>`).join('')}</div>
 <label>오늘의 단어<select id="pick"><option value="">날짜에 따라 자동 선택</option>${words.filter(w=>!off.includes(w.bookId)).map(w=>`<option value="${esc(w.id)}" ${pick[today()]===w.id?'selected':''}>${esc(w.word)} · ${esc(w.ko)} (${esc(bookName(words,w.bookId))})</option>`).join('')}</select></label>
 <h2>이용 범위</h2><label class="row"><input type="checkbox" id="external" ${api.getSetting?.('allow_external')===true?'checked':''}> 학교 밖 구글 계정도 이용 허용 (기본: 학교 계정 @smy.ms.kr만)</label>
 <h2>단어 업로드</h2><a class="download" href="data/MY_Word_Quest_단어_템플릿.xlsx" download>엑셀 템플릿 내려받기</a><p>첫 시트를 읽습니다. 파일명과 학년이 같은 단어장에서는 단원과 번호가 같은 항목을 갱신합니다.</p>
 <input type="file" id="file" accept=".xlsx"><div id="preview"></div>`
 $('.books').onchange=e=>{
   const disabled=[...document.querySelectorAll('.books input:not(:checked)')].map(el=>el.value)
   if(disabled.length===books.length){e.target.checked=true;return toast('한 개 이상의 단어장을 켜 주세요.')}
   set('disabled',disabled);api.saveSetting('disabled',disabled).catch(()=>{})
   if(words.some(w=>w.id===pick[today()]&&disabled.includes(w.bookId))){delete pick[today()];set('pick',pick);api.saveSetting('pick',pick).catch(()=>{})}
   manage(words,reload)
 }
 $('#pick').onchange=e=>{pick[today()]=e.target.value;set('pick',pick);api.saveSetting('pick',pick).then(()=>toast('오늘의 단어를 저장했어요.')).catch(()=>{})}
 $('#external').onchange=e=>api.saveSetting('allow_external',e.target.checked).then(()=>toast(e.target.checked?'학교 밖 계정도 이용할 수 있어요.':'학교 계정만 이용할 수 있어요.')).catch(()=>{e.target.checked=!e.target.checked})
 $('#file').onchange=async e=>{
   const file=e.target.files[0],preview=$('#preview')
   if(!file)return
   preview.textContent='단어를 확인하고 있어요…'
   try{
     const rows=parseRows(await readSheet(file),words,file.name.replace(/\.xlsx$/i,'').replaceAll(':','-'))
     if(!rows.length)throw Error('등록할 단어가 없어요.')
     preview.innerHTML=`<p>총 ${rows.length}개 · 노란 행은 빈칸을 확인하세요. 공란으로 저장하면 빈칸 게임에서 제외됩니다.</p>
     <div class="scroll"><table><thead><tr><th>단어</th><th>뜻</th><th>예문</th><th>레벨</th><th>빈칸 정답</th></tr></thead><tbody>${rows.map((w,i)=>`<tr class="${w.ans?'':'warn'}"><td>${esc(w.word)}</td><td>${esc(w.ko)}</td><td>${esc(w.ex)}</td><td>${w.lv}</td><td><input data-index="${i}" value="${esc(w.ans)}"></td></tr>`).join('')}</tbody></table></div>
      <button class="purple" id="save">단어장에 저장</button>`
     preview.oninput=event=>{
       const el=event.target,w=rows[el.dataset.index],value=el.value.trim()
       const ans=detect(w.word,w.ex,value)
       const hit=value&&locate(w.ex,value)
       if(!ans.ans&&hit&&normalize(value)!=='')Object.assign(ans,{ans:hit[1],form:'base'})
       Object.assign(w,value?ans:{ans:'',form:'none'})
       el.closest('tr').classList.toggle('warn',!w.ans)
       el.setCustomValidity(value&&!w.ans?'예문에 한 번만 등장하는 정답을 입력하세요.':'')
     }
     $('#save').onclick=async()=>{
       const invalid=preview.querySelector(':invalid')
       if(invalid)return invalid.reportValidity()
       await api.uploadWords(rows);await reload();toast('단어장을 저장했어요.')
     }
   }catch(err){preview.textContent=err.message.includes('import')?'엑셀 모듈을 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.':err.message}
 }
}
