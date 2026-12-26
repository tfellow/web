import {esc} from './shared.js'
// 아바타 한 개: 'pl:'로 시작하면 MY Planet 캐릭터 얼굴(../assets/mv-face.js), 아니면 이모지
export const face=a=>String(a||'').startsWith('pl:')?`<mv-face look="${esc(a)}"></mv-face>`:esc(a)
