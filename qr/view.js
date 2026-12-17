import {unpack} from './treasure.js?v=1'
const $=id=>document.querySelector(id)
window.addEventListener('hashchange',()=>location.reload())
try{
 const card=await unpack(location.hash)
 $('#badge').textContent=card.number?'보물찾기  '+String(card.number).padStart(2,'0'):'MY QR'
 $('h1').textContent=card.title|| (card.number?'힌트를 찾아요':'글 카드')
 $('#question').textContent=card.text
 if(card.unlock){
   $('form').hidden=false
   $('form').onsubmit=async e=>{
     e.preventDefault()
     $('button').disabled=true
     try{
       $('#next').textContent=await card.unlock($('#answer').value)
       $('form').hidden=true
       $('section').hidden=false
     }catch{
       $('small').textContent=crypto.subtle?'다시 생각해 볼까요?':'안전한 연결에서 열어 주세요.'
       $('#answer').select()
     }finally{$('button').disabled=false}
   }
 }
}catch{
 $('h1').textContent='카드를 열 수 없어요.'
 $('#question').textContent='주소가 끊겼을 수 있어요. QR을 다시 찍어 보세요.'
}
