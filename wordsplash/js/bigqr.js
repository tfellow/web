/* QR을 화면 가득 크게. 아무 데나 누르면 닫혀요 */
import {qrCanvas} from './qr.js?v=1'
import {div, el, pop, put, motion} from './ui.js?v=1'
export function bigQR({pin, joinUrl}, n = 0) {
  const num = el('strong', '', n), box = pop(div('bigqr', qrCanvas(joinUrl), div('', div('', '카메라로 찍고 들어와요!'), div('pin', pin), div('bigCount', num, '명'), div('url', joinUrl.replace(/^https?:\/\//, '')))))
  box.classList.add('qrPop'); box.onclick = () => box.close()
  return {close() { box.close() }, set(k) { if (num.textContent === String(k)) return; put(num, k); if (motion()) num.animate([{transform: 'scale(1.5)'}, {transform: 'scale(1)'}], 380) }}
}
export const here = ps => ps.filter(p => p.online !== false)
