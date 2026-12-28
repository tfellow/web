import {init,view,launch,esc,btn,on,$,options,toast,error} from './core/ui.js'
import {mask} from './core/engine.js'
const key='hangman:open:history',history=()=>JSON.parse(localStorage.getItem(key)||'[]')
const words=await fetch('data/open-words.json').then(r=>r.json()).catch(error)
const topics='가족 사람 몸 건강 음식 집 학교 직업 도시 장소 교통 여행 동물 자연 날씨 시간 옷 운동 음악·미술 기술 돈 쇼핑 취미 의사소통 과학 행동 감정 색깔 묘사 숫자 문법'.split(' ')
const filter=(k,t,names)=>`<select aria-label="${t}" id="${k}"><option value="">${t} 전체</option>${options([...new Set(words.map(x=>x[k]))].map((v,i)=>[v,names?.[i]||v]))}</select>`
let custom=null,configure=false
function parse(raw){
 const lines=raw.replace(/\r\n?/g,'\n').replace(/\n+$/,'').split('\n'),pool=[],errors=[],seen=new Set()
 if(raw.length>5000||lines.length>40)return {pool,errors:['40줄, 전체 5,000자까지 넣어 주세요.']}
 lines.forEach((line,i)=>{
 if(!line.trim())return
 const cells=line.split(line.includes('\t')?'\t':',').map(v=>v.trim())
 if(!line.includes('\t')&&cells.length>3)cells.splice(2,cells.length-2,cells.slice(2).join(', '))
 let [w,ko,en='']=cells;w=w.toLowerCase()
 const issue=!/^[a-z]{3,12}$/.test(w)?'영어 한 단어 3~12자':seen.has(w)?'중복 단어':!ko||ko.length>36?'뜻 1~36자':en.length>130||cells.length>3?'풀이 130자 이하, 열은 최대 3개':''
 if(issue)errors.push((i+1)+'행 · '+issue)
 else{seen.add(w);pool.push({w,ko,en,id:'own:'+w})}
 })
 return {pool,errors}
}
async function stream(bytes,decode=false){
 const transform=decode?new DecompressionStream('deflate'):new CompressionStream('deflate')
 const reader=new Blob([bytes]).stream().pipeThrough(transform).getReader()
 const out=[]
 while(true){
 const {done,value}=await reader.read()
 if(done)break
 if(out.length+value.length>16000){await reader.cancel();throw Error('너무 긴 링크예요.')}
 out.push(...value)
 }
 return new Uint8Array(out)
}
async function share(){
 const field=$('#raw'),raw=field.value
 const data=await stream(new TextEncoder().encode(raw))
 if(field!==$('#raw')||field.value!==raw)return
 const url=location.href.split(/[?#]/)[0]+'#/share/'+btoa(String.fromCharCode(...data)).replaceAll('/','_').replaceAll('+','-').replace(/=+$/,'')
 $('#link').hidden=false;$('#link').value=url
 try{await navigator.clipboard.writeText(url);toast('링크를 복사했어요.')}catch{$('#link').select();toast('선택된 주소를 복사해 주세요.')}
}
async function editor(path){
 if(path!=='custom'&&!path.startsWith('share/'))return false
 let raw=custom||'',message=''
 if(path.startsWith('share/')){
 try{
 const s=path.slice(6)
 if(!/^[\w-]{1,16000}$/.test(s))throw Error()
 raw=new TextDecoder('utf-8',{fatal:true}).decode(await stream(Uint8Array.from(atob(s.replaceAll('_','/').replaceAll('-','+')),c=>c.charCodeAt(0)),true))
 if(raw.length>5000||!raw.trim())throw Error()
 }catch{raw='';message='링크를 읽지 못했어요. 보낸 사람에게 주소를 확인해 주세요.'}
 }
 if(location.hash!=='#/'+path)return true
 view(`<section class="card pad editor"><h2>내 단어 넣기</h2><p>${message} 한 줄에 한 단어씩 입력해요. 엑셀에서 복사한 표도 붙여 넣을 수 있어요.</p><p class="sample"><b>영어 단어, 한국어 뜻, 영영풀이(선택)</b><br>cloud, 구름, a white or gray shape in the sky<br>rain, 비</p>
 <textarea id="raw" aria-label="단어 목록" rows="6" placeholder="여기에 단어 목록을 붙여 넣으세요."></textarea>
 <p>최대 40줄, 총 5,000자까지 입력할 수 있어요. 공유 링크를 열면 단어와 뜻이 보여요. 12개까지는 영영풀이도 인쇄돼요.</p>
 <div class="row">${btn('now','바로 놀기','primary') }${btn('use','놀이 설정') }${btn('copy','링크 복사') }${btn('print','인쇄')}</div>
 <div id="preview" aria-live="polite"></div>
 <input id="link" readonly hidden aria-label="공유 주소"><a class="btn" href="#/">처음으로</a></section><div id="printout"></div>`)
 $('#raw').value=raw
 function preview(){
 const {pool,errors}=parse($('#raw').value)
 $('#link').hidden=true
 $('#preview').innerHTML=`<h3>미리 보기 · ${pool.length}개</h3><div class="bad">${errors.join('<br>')}</div>`+(!pool.length&&!errors.length?'<p>단어를 입력하면 여기에서 뜻과 풀이를 확인할 수 있어요.</p>':'')+pool.map(x=>`<div>${[x.w,x.ko,x.en].map(esc).join(' · ')}</div>`).join('')
 const invalid=!pool.length||!!errors.length
 for(const id of ['now','use','copy','print'])$('#'+id).disabled=invalid
 const english=pool.length<=12
 if(invalid){$('#printout').innerHTML='';return}
 $('#printout').innerHTML=[false,true].map(show=>`<section style="--row:${Math.min(26,235/pool.length)}mm">
 <h1>낱말 구조대 · ${show?'정답':'문제'} <span>${pool.length}문항</span></h1>
 <p>____학년 ____반 ____번　 이름 ______________　 맞힌 개수 ____ / ${pool.length}</p>
 <p>${show?'철자를 확인하고 틀린 단어는 다시 써 보세요.':'뜻을 읽고 한 칸에 알파벳을 하나씩 써 보세요.'}</p>
 ${pool.map((x,i)=>`<div><b>${i+1}.</b><span>${show?esc(x.w):'<i></i>'.repeat(x.w.length)}</span><section>${esc(mask(x,'ko'))}${english&&x.en?'<br>'+esc(mask(x,'en')):''}</section></div>`).join('')}</section>`).join('')
 }
 preview();on('raw',preview,'input')
 on('copy',share);on('print',()=>window.print())
 function use(){custom=$('#raw').value}
 on('use',()=>{use();configure=true;location.hash='/'})
 on('now',()=>{use();const {pool}=parse(custom);return launch('mission',{pool,bookId:'own',seed:'share:'+pool.map(x=>x.w).join('-')})})
 return true
}
if(words)init({
 key:'open',configure(){const open=configure;configure=false;return open},nav:'<a href="#/custom">내 단어 넣기</a>',route:editor,allowed:()=>true,
 get source(){return `<div class="row">${filter('topic','주제',topics)}${filter('cefr','수준')}</div><div class="row"><a class="btn" href="#/custom">＋ 내 단어 넣기</a>${custom?'<label><input type="checkbox" id="own" checked> 내 단어 사용</label>':''}</div>`},
 bind(){
 function toggle(){for(const k of ['topic','cefr'])$('#'+k).disabled=!!$('#own')?.checked}
 on('own',toggle,'change');toggle()
 },
 pool(){
 if($('#own')?.checked)return {pool:parse(custom).pool,bookId:'own'}
 return {pool:words.filter(x=>['topic','cefr'].every(k=>!$('#'+k)?.value||$('#'+k).value===x[k])),bookId:'open'}
 },
 saved:'이 기기에 저장했어요.',
 sessions(){try{return history()}catch{return []}},
 async save(s,xs){localStorage.setItem(key,JSON.stringify([{...s,at:new Date().toISOString(),xs},...history().filter(h=>h.id!==s.id)].slice(0,80)))},
 async records(){
 const sessions=history(),m=new Map()
 for(const s of sessions)for(const [i,t] of s.items.entries())if(!m.has(t.id))m.set(t.id,t.ok?null:s.xs[i])
 return {sessions,wrong:[...m.values()].filter(Boolean)}
 }
}).catch(error)
