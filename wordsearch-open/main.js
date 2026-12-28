import {boot,home,main,$,options,config,esc,day} from './core/app.js'
import {allowed,conflict} from './core/engine.js'
const data=await fetch('data/open-words.json').then(res=>res.json()).catch(()=>[])
const choices=k=>options([...new Set(data.map(x=>x[k]))].sort().map(x=>[x,x.replaceAll('_',' ')]))
const storage='wordsearch-open:records'
let input='',shared,error=''
async function zip(bytes,decode=false){
 const stream=new Blob([bytes]).stream().pipeThrough(decode?new DecompressionStream('gzip'):new CompressionStream('gzip'))
 const reader=stream.getReader(),out=[]
 while(true){
 const {value,done}=await reader.read()
 if(done)return Uint8Array.from(out)
 if(out.length+value.length>24000)throw Error()
 out.push(...value)
 }
}
async function receive(){
 const hash=location.hash
 main.textContent='공유한 단어를 확인하고 있어요…'
 try{
 const code=hash.slice(8)
 if(code.length>12000)throw Error()
 const obj=JSON.parse(new TextDecoder().decode(await zip(Uint8Array.from(atob(code),c=>c.charCodeAt(0)),true)))
 if(location.hash!==hash)return
 if(typeof obj.input!=='string'||obj.input.length>6000||!Number.isSafeInteger(obj.seed)||![1,2,3,4].includes(obj.level)||!['list','ko','en','both'].includes(obj.clue)||!['play','daily','time'].includes(obj.mode))throw Error()
 input=obj.input;shared={...obj,daily:typeof obj.daily==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(obj.daily)?obj.daily:null};error=''
 }catch{if(location.hash!==hash)return;input='';shared=null;error='링크가 너무 길거나 잘못됐어요.'}
 home(true)
}
function preview(){
 const list=[],bad=[]
 const rows=input.trimEnd().split(/\r?\n/)
 if(rows.length>60||input.length>6000)throw Error('60줄, 6,000자까지 넣어 주세요.')
 rows.forEach((line,i)=>{
 if(!line.trim())return
 const sep=line.includes('\t')?'\t':','
 const [word,ko,...rest]=line.split(sep).map((x,j)=>j<2?x.trim():x)
 const en=rest.join(',').trim(),extra=sep==='\t'?rest[1]:undefined
 const w=word.toLowerCase(),x={id:'custom:'+w,w,ko,en}
 if(!allowed(w)||!ko||ko.length>40||en.length>120||extra!==undefined||list.some(a=>conflict(a,x)))bad.push(i+1)
 else list.push(x)
 })
 $('#preview').innerHTML=esc(error|| (bad.length?'사용 가능 '+list.length+'개 · '+bad.join(', ')+'번째 줄을 확인해 주세요. 중복·포함 관계와 제한 단어도 제외해요.':list.length?'사용할 수 있는 단어 '+list.length+'개':'한 줄에 단어를 하나씩 넣으면 여기에서 미리 볼 수 있어요.'))+'<br>'+list.map(x=>esc([x.w,x.ko,x.en].join(' · '))).join('<br>')
 return list
}
function pool(){
 if(!$('#input'))return {bookId:'open',words:data.filter(x=>(!$('#topic').value||x.topic===$('#topic').value)&&(!$('#cefr').value||x.cefr===$('#cefr').value))}
 const words=preview()
 if(!words.length)throw Error('사용할 수 있는 단어를 넣어 주세요.')
 return {bookId:'custom',words,fixedSeed:config().mode==='daily'?shared?.daily:null,seed:shared?.seed??(shared={seed:Date.now()}).seed}
}
boot({
 quick:()=>({bookId:'open',words:data}),user:'local',nav:'<a href="#/custom">내 단어 넣기</a>',assignment:'',
 source:`<div class="row"><label>주제<select id="topic"><option value="">모든 주제</option>${choices('topic')}</select></label><label>수준<select id="cefr"><option value="">모든 수준</option>${choices('cefr')}</select></label></div><a href="#/custom">＋ 내 단어 넣기</a>`,
 custom:`<h2>내 단어 넣기</h2><label>영어 단어, 한국어 뜻, 영영풀이 순서로 넣어 주세요.<small>쉼표나 탭으로 구분해요. 영어는 3~12자, 뜻은 40자, 풀이는 120자까지예요. 풀이가 없으면 뜻을 보여 줘요. 최대 60줄까지 넣을 수 있어요.</small><textarea id="input" maxlength="6000" rows="6" placeholder="apple, 사과, a round fruit&#10;smile, 미소, a happy look on your face"></textarea></label><div id="preview"></div>`,
 page(r){if(r==='custom'){home(true);return true}if(r.startsWith('share/')){receive();return true}},
 init(custom){
 if(!custom){if(!data.length){$('#note').textContent='단어를 불러오지 못했어요. 내 단어 넣기를 이용해 주세요.';$('#daily').disabled=$('#quick').disabled=$('#go').disabled=$('#paper').disabled=true}return}
 const el=$('#input');el.value=input
 if(shared?.level)$('#note').textContent='공유받은 판이에요. 단어를 확인하고 찾기 시작을 눌러 주세요.'
 if(shared?.level){$('#level').value=shared.level;$('#mode').value=shared.mode;$('input[value="'+shared.clue+'"]').checked=true}
 function refresh(){
 let count=0
 try{count=preview().length}catch(e){$('#preview').textContent=e.message}
 for(const id of ['go','paper','copy'])$('#'+id).disabled=!count
 }
 // Keep the meaning and definition fields under the native IME.
 el.onkeydown=e=>{
 if(!/^Key[A-Z]$/.test(e.code)||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return
 if(e.key!=='Process'&&e.keyCode!==229&&!/[ㄱ-ㅎㅏ-ㅣ가-힣]/.test(e.key))return
 const before=el.value.slice(0,el.selectionStart).split('\n').at(-1)
 if(/[,\t]/.test(before))return
 e.preventDefault()
 if(el.value.length-(el.selectionEnd-el.selectionStart)>=el.maxLength)return
 el.setRangeText(e.code.slice(3).toLowerCase(),el.selectionStart,el.selectionEnd,'end')
 el.oninput()
 }
 refresh();el.oninput=()=>{$('#note').textContent='';input=el.value;error='';shared=null;refresh()}
 const copy=$('#copy')
 copy.onclick=async()=>{
 if(copy.disabled)return
 copy.disabled=true
 const note=$('#note')
 try{
 const {seed,fixedSeed,words}=pool(),obj={input:words.map(x=>[x.w,x.ko,...(x.en?[x.en]:[])].join('\t')).join('\n'),...config(),seed,daily:fixedSeed??day()}
 const code=btoa(String.fromCharCode(...await zip(new TextEncoder().encode(JSON.stringify(obj)))))
 if(obj.input.length>6000||code.length>12000)throw Error('링크가 너무 길어요. 줄 수를 줄여 주세요.')
 if(!note.isConnected||shared?.seed!==seed)return
 const url=location.href.split('#')[0]+'#/share/'+code
 try{await navigator.clipboard.writeText(url);note.textContent='링크를 복사했어요.'}catch{prompt('링크를 복사해 주세요.',url)}
 }catch(e){note.textContent=e.message}finally{if(note.isConnected)refresh()}
 }
 },
 pool,async history(){return JSON.parse(localStorage.getItem(storage)||'[]')},
 async save(s){localStorage.setItem(storage,JSON.stringify([{...s,at:new Date().toISOString()},...(await this.history()).filter(x=>x.id!==s.id)].slice(0,80)))},
 review:s=>s.custom||data
})
