export function sky(r={max:7,left:7}){
 const win=r.status==='win',lost=r.status==='lose',drop=lost?113:win?-6:Math.round((1-r.left/r.max)*112)
 return `<svg class="sky" role="img" aria-label="${win?'구조 성공! 구름 위로 날아가요':lost?'오리 튜브에 풍덩!':'열기구에 탄 나비 · 남은 기회 '+r.left}" preserveAspectRatio="xMidYMax meet" viewBox="0 0 420 360">
 <defs>
 <path id="cloud" d="M0 40Q-3 15 24 21C30-13 75-3 75 20Q103 12 107 40Z"/>
 <path id="star" d="M0-13Q2-2 11 0Q2 2 0 13Q-2 2-11 0Q-2-2 0-13"/>
 </defs>
 <g fill="var(--card)"><use href="#cloud" x="-166" y="84"/><use href="#cloud" x="490" y="127"/></g>
 <circle cx="339" cy="68" r="37" fill="var(--gold)"/>
 <g fill="var(--card)"><use href="#cloud" x="304" y="68"/><use href="#cloud" transform="translate(5 113) scale(1.18)"/><use href="#cloud" transform="translate(48 42) scale(.52)"/></g>
 <g fill="none" stroke="var(--navy)" stroke-width="3" stroke-linecap="round"><path d="M78 87q7-3 12 5q3-8 10-8m-40-9q5-1 8 4q3-6 8-5M325 153q8-3 13 5q4-8 11-7"/></g>
 <path fill="var(--hill)" d="M-900 241Q-750 139-600 241T-300 241T0 241Q59 170 138 264T296 236Q377 140 420 214Q570 335 720 214T1020 214T1320 214V360H-900"/>
 <path fill="var(--leaf)" d="M-900 277Q-750 210-600 277T-300 277T0 277Q75 219 150 286T329 266Q376 221 420 257Q570 331 720 257T1020 257T1320 257V360H-900"/>
 <path fill="var(--water)" d="M-840 296q52-13 105 0t105 0t105 0t105 0t105 0t105 0t105 0t105 0Q53 283 105 296T210 296T315 296T420 296t105 0t105 0t105 0t105 0t105 0t105 0t105 0t105 0V360H-840"/>
 <path fill="none" stroke="var(--card)" stroke-linecap="round" stroke-width="4" d="M23 321h35m8 0h8m260 13h47m-29-23h42M90 345h30"/>
 <g stroke="var(--ink)" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
 <g style="transform:translateY(${drop}px)" class="flight">
 ${lost?'':`<path d="M157 132L181 215H239L263 132M187 140L196 209H224L233 140" fill="none"/>
 <path d="M184 161C59 62 149 14 210 14S361 62 236 161Z" fill="var(--coral)"/>
 <path d="M191 161C111 67 166 14 210 14S309 67 229 161Z" fill="var(--paper)"/>
 <path d="M201 161C165 63 194 14 210 14S255 63 219 161Z" fill="var(--coral)"/>
 <path d="M125 84q17 26 36 3q12 28 31 6q18 23 36 0q19 22 31-6q19 23 36-3" fill="none"/>
 <rect x="177" y="150" width="66" height="15" rx="6" fill="var(--gold)"/>`}
 <path d="M239 211q22-19 34 2t30 2l-4 16q-12 7-29-5t-35 0" fill="var(--coral)"/>
 <path d="M167 205L169 168Q171 160 193 178Q210 173 226 178Q248 159 250 169L253 205Q259 235 210 235T167 205Z" fill="var(--paper)"/>
 <path d="M200 179l2 10m10-11v9m10-7-2 7" stroke="var(--orange)" stroke-width="6"/>
 <path d="M178 208h6m52 0h6" stroke="var(--blush)" stroke-width="7"/>
 <path d="${win?'M185 202q5-11 10 0m30 0q5-11 10 0':lost?'M185 196l9 5-9 3m49-8-9 5 9 3':'M190 198v5m40-5v5'}M202 209q4 6 8-1q4 7 8 1" fill="none"/>
 <path fill="var(--ink)" d="M208 205h4l-2 2Z"/>
 ${lost?'':`<path d="M170 225h80l-7 43h-66Z" fill="var(--orange)"/><rect x="164" y="219" width="92" height="13" rx="5" fill="var(--gold)"/>
 <path d="M179 222c-4-17 21-17 17 0ZM224 222c-4-17 21-17 17 0Z" fill="var(--paper)"/>
 <path fill="var(--paper)" d="M210 260q-22-16-10-20q5-2 10 4q5-6 10-4q12 4-10 20Z"/>`}
 </g>
 <g transform="translate(${lost?210:88} 323) scale(${lost?1:.51})">
 <path fill="var(--gold)" d="M-63-2Q-50-15 40-10Q73-16 78-24Q89 21 16 21Q-74 24-63-2"/>
 <circle cx="-55" cy="-23" r="25" fill="var(--gold)"/><path fill="var(--orange)" d="M-75-22q-32 5 2 13l8-5Z"/><circle fill="var(--ink)" cx="-58" cy="-28" r="2"/>
 <path d="M-3 0q10 17 31 1" fill="none"/></g></g>
 <g fill="var(--gold)">${(win?[[79,169],[309,193],[282,243],[111,225],[114,40],[314,35],[278,126],[150,280]]:[[107,182],[293,170]]).map(([x,y])=>'<use href="#star" x="'+x+'" y="'+y+'"/>').join('')}</g></svg>`
}
