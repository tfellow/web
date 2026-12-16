import {fromLegacy,validate,placeholder} from './legacy.js'
import {types,times} from './data.js'
const txt=v=>String(v??'').trim()
const columns=['번호','유형','문제','보기1','보기2','보기3','보기4','정답','시간','배수','해설','최솟값','최댓값','간격','허용 오차','힌트1','힌트2','힌트3','힌트4','힌트5']
export function rowsFor(questions){
 return [columns,...questions.map((q,i)=>{
  const answer=q.accepted?.join('|')??q.slider?.answer??q.options?.flatMap((o,j)=>o.correct?[j+1]:[]).join(',')??''
  return [i+1,q.type,q.text,...[0,1,2,3].map(j=>q.options?.[j]?.text??q.items?.[j]??''),answer,q.timeLimit,{standard:1,double:2,none:0}[q.points],q.explanation,...['min','max','step','tolerance'].map(k=>q.slider?.[k]??''),...[0,1,2,3,4].map(j=>q.clues?.[j]??'')]
 })]
}
export const template=[columns,[1,'quiz','Choose a fruit.','Apple','Pencil','Desk','Chair',1,20,1,'Apple은 사과예요.'],[2,'truefalse','The sun is a star.','O','X','','',1,10,1],[3,'type','Say hello.','','','','','hello|hi',20,1],[4,'puzzle','문장을 만드세요.','I','am','happy.','','',30,2],[5,'poll','가장 좋아하는 계절은?','Spring','Summer','Fall','Winter','',20,0],[6,'slider','How many days are in a week?','','','','',7,20,1,'',1,10,1,0],[7,'hint','What am I?','A pencil','A clock','A chair','A door',2,60,1,'시계의 바늘을 영어로 hand라고 해요.','','','','','I have hands, but I cannot clap.','I have a face, but I cannot smile.','I work all day and all night.','You can hang me on a wall.','I tell you the time.']]
export function parseRows(rows){
 const external=rows.some(r=>r.some(c=>txt(c).includes('퀴즈 유형')||txt(c).toLowerCase().includes('quiz'+'n')))
 const hi=rows.slice(0,external?rows.length:15).findIndex(r=>r.some(c=>/문제|question|문항/i.test(txt(c)))&&r.some(c=>/보기|answer|option|choice|정답/i.test(txt(c))))
 if(!external&&hi<0)throw Error('문제와 보기 또는 정답 열이 있는 머리글을 찾지 못했어요.')
 const h=(rows[hi]||[]).map(txt),col=re=>h.findIndex(v=>re.test(v))
 const typed=!external&&col(/^(유형|type)$/i)>=0
 const pos=col(/^(문제|question|문항)/i)
 const start=external||typed?2:Math.max(0,pos)
 const results=[]
 rows.forEach((r,i)=>{
   if(i<=hi||!r.some(txt)||/^(예시|내용을\s*입력해\s*주세요|번호|no\.?$)/i.test(txt(r[0])))return
   if(external&&hi<0&&!/^\d+$/.test(txt(r[0]))&&!txt(r[2]))return
   const k=start+5,swapped=+r[k]>=5&&+r[k+1]>=1&&+r[k+1]<=4
   const ac=col(/정답|correct|^answer(?!\s*\d)/i),tc=col(/시간|time/i),mc=col(/배수|multiplier/i),ec=col(/해설|explanation/i)
   const a=txt(r[external?8:ac>=0?ac:k+Number(swapped)]).toUpperCase()
   const time=parseInt(r[external?7:tc>=0?tc:k+Number(!swapped)])||20
   const mult=external?(/on/i.test(r[10])?2:1):txt(r[mc>=0?mc:k+2])
   const t=txt(r[1]).toLowerCase()
   const type=typed?t:external&&(/o\s*\/?\s*x|참거짓/.test(t)||/^[OX]$/.test(a))?'truefalse':'quiz'
   const raw=Array.from({length:4},(_,j)=>txt(r[start+1+j]))
   const q=fromLegacy({question:r[start],options:raw,answer:Number(a)-1,timeLimit:time,multiplier:mult,explanation:external?'':txt(r[ec>=0?ec:k+3])},'row'+(i+1))
   q.type=type;q.timeLimit=time
   if(mult==='0'||type==='poll')q.points='none'
   if(type==='truefalse')q.options=['O','X'].map((text,j)=>({text,correct:a===text||+a===j+1}))
   else if(['quiz','hint','poll'].includes(type))q.options=raw.map((text,j)=>({text,correct:type!=='poll'&&a.split(/[,|\s]+/).map(Number).includes(j+1)})).filter(o=>!placeholder(o.text))
   else{
     delete q.options
     if(type==='type')q.accepted=txt(r[7]).split('|').map(txt).filter(Boolean)
     if(type==='puzzle')q.items=raw.filter(Boolean)
     if(type==='slider')q.slider=Object.fromEntries(['min','max','step','answer','tolerance'].map((n,j)=>{const v=txt(r[[11,12,13,7,14][j]]);return [n,v?Number(v):j===4?0:NaN]}))
   }
   if(type==='hint'){const c=col(/^힌트\s*1$/);q.clues=c<0?[]:r.slice(c,c+5).map(txt).filter(Boolean)}
   results.push({row:i+1,q,errors:validate(q)})
 })
 if(!results.length)throw Error('가져올 문항이 없어요.')
 return results
}
let loading
async function sheetJS(){
 if(!loading)loading=new Promise(resolve=>{
   const tag=document.createElement('script')
   tag.src='https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js'
   tag.onload=()=>resolve(window.XLSX);tag.onerror=()=>resolve(null)
   document.head.append(tag);setTimeout(()=>resolve(null),4000)
 })
 return loading
}
export async function read(file){
 const lib=await sheetJS(),buffer=await file.arrayBuffer()
 if(!lib)return (await import('./xlsx.js')).readBook(buffer)
 const book=lib.read(buffer)
 return lib.utils.sheet_to_json(book.Sheets[book.SheetNames[0]],{header:1,defval:''})
}
export async function download(title,sheets){
 const lib=await sheetJS()
 let data
 if(lib){
   const book=lib.utils.book_new()
   for(const [name,rows] of Object.entries(sheets)){
     const sheet=lib.utils.aoa_to_sheet(rows)
     sheet['!cols']=rows[0].map((_,i)=>({wch:Math.min(55,Math.max(12,...rows.map(r=>txt(r[i]).length*1.6)))}))
     lib.utils.book_append_sheet(book,sheet,name)
   }
   data=lib.write(book,{type:'array',bookType:'xlsx'})
 }else data=(await import('./xlsx.js')).writeBook(sheets)
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([data],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}))
 a.download=title+'.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}