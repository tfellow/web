// 세트 합치기·나누기 계산 (화면은 ui/regroup.js)
import {uid} from './data.js'
// n문항을 한 세트에 size문항씩 (남은 문항은 마지막 세트에)
export const bySize=(n,size)=>Array.from({length:Math.ceil(n/size)},(_,i)=>Math.min(size,n-i*size))
// n문항을 count세트로 골고루 (12문항을 5세트면 3·3·2·2·2)
export const byCount=(n,count)=>Array.from({length:count},(_,i)=>Math.floor(n/count)+(i<n%count?1:0))
export function split(questions,sizes){
 let at=0
 return sizes.map(n=>questions.slice(at,at+=n))
}
// 문제·힌트·보기·정답이 모두 같으면 같은 문제로 봐요 (보기 순서만 다른 것도 같은 문제)
const same=q=>JSON.stringify([q.type,q.text?.trim(),q.image||null,q.clues||null,q.options?.map(o=>[o.text,!!o.correct]).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0)||null,q.accepted||null,q.items||null,q.slider||null])
export function merge(lists,unique=true){
 const seen=new Set(),ids=new Set(),questions=[]
 let skipped=0
 for(const q of lists.flat()){
   const k=same(q)
   if(unique&&seen.has(k)){skipped++;continue}
   seen.add(k)
   const id=q.id&&!ids.has(q.id)?q.id:uid()   // 복제한 세트는 문항 번호가 같아요. 게임 채점에 쓰니 겹치지 않게 새로 붙여요
   ids.add(id);questions.push({...q,id})
 }
 return {questions,skipped}
}
// "단어 1과" → "단어 1과 (2)", 이미 괄호 번호가 있으면 "단어 (1)-2"
export const partTitle=(title,i)=>/\(\d+\)$/.test(title)?title+'-'+(i+1):title+' ('+(i+1)+')'
