import {generate} from './core/engine.js'
import {$,main,esc,btn,options,tell,get,put,temporary} from './core/ui.js'
let pool,custom=[],seed,valid=false
const records=()=>get('records',[])
function parse(){
 const lines=$('textarea').value.trimEnd().split(/\r?\n/),seen=new Set()
 custom=[]
 $('#copy').textContent=''
 let invalid=false
 $('#preview').innerHTML=lines.map((line,i)=>{
 if(!line.trim())return ''
 const [word,ko,en='',...extra]=line.split(line.includes('\t')?'\t':',').map(s=>s.trim())
 const w=word.toLowerCase()
 let error=i>=60?'60줄까지만 넣어 주세요.':!/^[a-z]{3,12}$/.test(w)?'영어 한 단어 3~12자로 써 주세요.':!ko||ko.length>45?'뜻을 1~45자로 써 주세요.':extra.length||en.replaceAll('~','____').length>150?'풀이를 150자 이내로 쓰고 쉼표가 있으면 탭으로 구분해 주세요.':seen.has(w)?'겹치는 단어예요.':''
 if(error)invalid=true
 else{seen.add(w);custom.push({w,ko,en,id:'custom:'+w})}
 return '<div>'+ (i+1)+'　'+(error?'⚠ '+error:'✓ '+esc(w+' · '+ko+(en?' · '+en.replaceAll('~','____'):'')))+'</div>'
 }).join('')||'단어를 입력하면 여기에 맞게 쓴 줄과 고칠 줄이 표시돼요.'
 valid=!invalid&&custom.length>=2&&lines.length<=60
 $('#count').textContent=custom.length+'개 확인'+(lines.length>60?' · 60줄까지만 넣어 주세요.':invalid?' · ⚠ 표시된 줄을 고쳐 주세요.':custom.length===1?' · 공통 글자가 있는 단어를 하나 더 넣어 주세요.':'')
 for(const b of document.querySelectorAll('.custom button'))b.disabled=!valid
}
async function pack(){
 const bytes=await new Response(new Blob([JSON.stringify([seed,$('#type').value,$('#size').value,$('textarea').value.trimEnd()])]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer()
 if(bytes.byteLength>10000)throw Error()
 return btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('/','_').replaceAll('+','-')
}
async function unpack(code,field){
 if(!/^[\w=-]{1,14000}$/.test(code))throw Error()
 const bytes=Uint8Array.from(atob(code.replaceAll('_','/').replaceAll('-','+')),c=>c.charCodeAt())
 const r=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate')).getReader()
 let data=[]
 while(true){
 const {done,value}=await r.read()
 if(done)break
 if(data.length+value.length>40000){r.cancel();throw Error()}
 data.push(...value)
 }
 const [n,type,size,str]=JSON.parse(new TextDecoder().decode(new Uint8Array(data)))
 if(!Number.isSafeInteger(n)||!['en','ko','both'].includes(type)||!['1','2','3'].includes(size)||typeof str!=='string'||str.length>12000||str.split('\n').length>60)throw Error()
 if(field!==$('textarea'))return
 seed=n;$('#type').value=type;$('#size').value=size;$('textarea').value=str
}
export async function init(){
 pool=await (await fetch('data/open-words.json')).json()
 return {user:'local',links:'',task:()=>'',extra:'<a href="#/custom">내 단어 넣기 ↗</a>',
 selector:()=>'<div class="row"><select aria-label="주제" id="topic">'+options([...new Set(pool.map(t=>t.topic))].sort(),'전체 주제')+'</select><select id="level" aria-label="수준">'+options(['A1','A2','B1','B2'],'전체 수준')+'</select></div>',
 bind(){},records,
 save(s){
 const list=records().filter(t=>t.id!==s.id)
 put('records',[{...s,at:new Date().toISOString()},...list].slice(0,200))
 if(temporary('records')||records()[0]?.id!==s.id)throw Error()
 },
 pool(mode){
 if(mode==='daily')return {pool,bookId:'all'}
 const topic=$('#topic').value,level=$('#level').value
 return {pool:pool.filter(t=>(!topic||topic===t.topic)&&(!level||level===t.cefr)),bookId:topic||'all'}
 },
 wrong(){
 const seen=new Map()
 for(const s of records())for(const t of s.items)if(!seen.has(t.id))seen.set(t.id,t.ok)
 const words=Array.from(new Map([...pool,...get('customWords',[])].map(t=>[t.id,t])).values())
 return {pool:words,priority:words.filter(t=>seen.get(t.id)===false).map(t=>t.id),bookId:'review'}
 },
 async route(path){
 if(path!=='custom'&&!path.startsWith('share/'))return false
 valid=false;custom=[];seed=Date.now()
 main.innerHTML=`<h2>내 단어 넣기</h2><p>영어 단어(3~12자), 뜻, 영영풀이 순으로 한 줄에 하나씩 2~60개를 적어요. 영영풀이를 비워 두면 한국어 뜻이 나와요.</p><p>쉼표가 들어간 풀이는 엑셀에서 열을 나눠 복사하거나 탭으로 구분해 주세요.</p>
 <textarea maxlength="12000" rows="9" aria-label="단어 입력" placeholder="apple, 사과, a round fruit&#10;pear, 배"></textarea>
 <div class="row"><select id="size" aria-label="크기"><option value="1">미니</option><option value="2">보통</option><option value="3">큰 판</option></select><select id="type" aria-label="힌트"><option value="en">영영풀이</option><option value="ko">한국어 뜻</option><option value="both">둘 다</option></select></div>
 <p>링크를 받은 사람은 단어와 뜻을 볼 수 있어요. 개인정보는 넣지 마세요.</p>
 <div class="custom">${btn('custom','바로 풀기','primary')+btn('share','링크 복사')+btn('customPrint','인쇄')}</div><div id="copy"></div><h3>미리 보기 · <span id="count"></span></h3><section id="preview" class="card"></section>`
 $('#type').onchange=$('#size').onchange=()=>$('#copy').textContent=''
 const field=$('textarea')
 parse()
 if(path.startsWith('share/')){
 field.disabled=true
 try{await unpack(path.slice(6),field)}catch{if(field===$('textarea'))tell('열 수 없는 링크예요. 보낸 사람에게 확인해 주세요.')}
 if(field!==$('textarea'))return true
 field.disabled=false
 }
 $('textarea').oninput=parse;parse();return true
 },
 async action(id,start){
 if(!['custom','customPrint','share'].includes(id))return
 if(!valid)return tell('미리 보기에서 단어 수와 잘못된 줄을 확인해 주세요.')
 if(id==='share'){
 if((generate(custom,+$('#size').value,seed)?.entries.length||0)<2)return tell('서로 교차할 수 있는 단어를 추가해 주세요.')
 try{
 const url=location.origin+location.pathname+'#/share/'+await pack()
 try{await navigator.clipboard.writeText(url);tell('링크를 복사했어요.')}catch{$('#copy').innerHTML='<input aria-label="복사할 주소" readonly>';$('#copy input').value=url;$('#copy input').select();tell('선택한 주소를 복사해 주세요.')}
 }catch{tell('링크가 너무 길어요. 단어 수를 줄여 주세요.')}
 return
 }
 put('customWords',[...custom,...get('customWords',[]).filter(t=>!custom.some(u=>u.id===t.id))].slice(0,500))
 return start('custom',{seed,pool:custom,level:+$('#size').value,clue:$('#type').value,bookId:'custom'},id==='customPrint')
 }}
}
