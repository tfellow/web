import {qrCanvas} from './qr.js?v=3'
import {div,el,pop,put,motion} from './ui.js?v=3'
// QR을 화면 가득 크게. 아무 데나 누르면 닫혀요. set(n): 지금 들어와 있는 사람 수
export function bigQR({pin,joinUrl},n=0){
 const num=el('strong','',n),who=div('bigCount',num,'명 탑승!')
 const box=pop(div('bigqr',qrCanvas(joinUrl),div('',div('','카메라로 찍고 탑승해요!'),div('pin',pin),who,div('url',joinUrl))))
 box.classList.add('qrPop');box.onclick=()=>box.close()
 return {close(){box.close()},set(k){
  if(num.textContent===String(k))return
  put(num,k);if(motion())num.animate([{transform:'scale(1.5)'},{transform:'scale(1)'}],{duration:380,easing:'ease-out'})
 }}
}
// 지금 들어와 있는 사람 (나가기를 누른 사람은 빼요)
export const aboard=ps=>ps.filter(p=>p.online!==false)
