import {face} from './face.js'
import {islandArt} from './island-art.js'

export const ship=avatar=>`<div class="ship"><div class="jet"></div><svg viewBox="0 0 80 100" aria-hidden="true">
<path fill="#309fff" stroke="#91f8ff" stroke-width="2" d="M23 50Q2 65 7 94L25 81H55L73 94Q78 65 57 50Z"/>
<path fill="#344888" stroke="#77b2ef" stroke-width="2" d="M23 76H57L53 92H27Z"/>
<path fill="#b7e2ff" d="M40 1Q7 28 22 82Q40 90 58 82Q73 28 40 1Z"/>
<path fill="#faffff" d="M40 1Q7 28 22 82H46Q61 29 40 1Z"/>
<path fill="#ff5771" d="M40 1Q29 10 24 23Q40 17 56 23Q51 10 40 1ZM20 72H60L58 82Q40 88 22 82Z"/>
<circle cx="40" cy="47" r="21" fill="#123360" stroke="#529ddd" stroke-width="4"/>
<circle cx="40" cy="47" r="18" fill="#214779" stroke="#85efff" stroke-width="2"/></svg><span>${face(avatar)||'✦'}</span></div>`

export const chest=`<svg class="chest" viewBox="0 0 120 100" aria-hidden="true">
<ellipse cx="60" cy="91" rx="56" ry="8" fill="#12071966"/>
<g class="lid" stroke="#542123" stroke-width="4" stroke-linejoin="round">
<path fill="#ffc137" d="M6 50V32Q6 10 26 10H94Q114 10 114 32V50Z"/>
<path fill="#a63721" d="M19 46V31Q19 16 30 16H90Q101 16 101 31V46Z"/>
<path fill="#eb6631" stroke="none" d="M23 30Q23 19 32 19H89Q97 19 97 30Z"/>
<path fill="#ffe675" d="M26 46V29Q26 17 36 11H45Q38 21 38 29V46ZM94 46V29Q94 17 84 11H75Q82 21 82 29V46Z"/></g>
<path fill="#ffe777" stroke="#64301f" stroke-width="3" d="M7 43H113L109 89Q60 97 11 89Z"/>
<path fill="#af4021" d="M15 55H105L102 84H18Z"/><path fill="#7d2821" d="M15 64H105V70H15Z"/>
<path fill="#ffb627" d="M24 54H35V89H24ZM85 54H96V89H85Z"/>
<path fill="#ffda38" stroke="#702f17" stroke-width="3" d="M43 40H77V64L60 75L43 64Z"/>
<path fill="#511e21" d="M60 46L67 54L60 64L53 54Z"/><path fill="#fff6b6" d="M14 7L17 17L27 20L17 23L14 33L11 23L1 20L11 17ZM97 0L100 8L108 11L100 14L97 22L94 14L86 11L94 8Z"/></svg>`
export function blocks(n){
 return Array.from({length:n},(_,i)=>`<i style="--i:${i}"></i>`).join('')
}
export const art=(game,avatar='',floors=3)=>game==='arcade-rocket'?ship(avatar):game==='arcade-treasure'?chest:
 game==='arcade-island'?islandArt(avatar):
 `<div class="brickwork">${blocks(Math.min(6,Math.max(1,floors)))}</div>`
export function scenery(game){
 if(game==='arcade-island')return '<div class="scenery tide"></div>'
 if(game==='arcade-rocket')return `<div class="scenery cosmos"><i></i><i></i><i></i></div>`
 if(game==='arcade-tower')return `<div class="scenery sky"><i></i><i></i><i></i><i></i>
 <svg viewBox="0 0 1000 180" preserveAspectRatio="none"><path fill="#7ac4c1" d="M0 50Q100 -10 220 85T520 77T800 90T1000 24V180H0Z"/>
 <path fill="#41ad98" d="M0 55Q140 160 340 88T650 113T1000 70V180H0Z"/>
 <path fill="#157a79" d="M0 138Q130 90 380 142T750 124T1000 120V180H0Z"/></svg></div>`
 return `<div class="scenery cavern"><svg viewBox="0 0 1000 320" preserveAspectRatio="none">
 <path fill="#121527" d="M0 240L34 120L90 60L168 22L191 56L206 12L415 0L740 3L764 44L784 14L868 56L957 128L1000 267V0H0Z"/>
 <path fill="#234153" d="M0 178L12 50L81 0H140L85 37L59 82L52 55L32 121ZM1000 145L939 54L904 44L875 0H923Z"/></svg>
 <div>${Array.from({length:20},(_,i)=>`<i style="--x:${i*5}%;--h:${4+i*37%12}%;--angle:${i*73%54-27}deg"></i>`).join('')}</div></div>`
}
