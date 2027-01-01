import {face} from './face.js'

export const lamp=`<svg class="fireLamp" viewBox="0 0 80 96" aria-hidden="true">
<g stroke="#432747" stroke-width="4" stroke-linejoin="round">
<circle cx="40" cy="15" r="11" fill="none" stroke="#ffc960"/>
<path fill="#ff9639" d="M12 32H68L61 78H19Z"/>
<path fill="#ffe875" d="M21 33H59L54 77H26Z"/>
<path fill="#237076" d="M5 34L33 15H47L75 34Z M20 75H60L70 87H10Z"/>
</g><path fill="#68ddbd" d="M14 31L34 18H40L33 31ZM21 83L26 78H44L40 83Z"/>
<path fill="#ffffda" d="M40 36Q42 51 56 54Q42 57 40 73Q37 57 24 54Q38 51 40 36"/>
<path stroke="#ffca52" stroke-width="4" stroke-linecap="round" d="M9 38H71M15 91H65"/></svg>`

export const islandArt=avatar=>`<div class="isleArt">
<svg viewBox="0 0 120 120" aria-hidden="true">
<ellipse fill="#42eee4" cx="60" cy="101" rx="59" ry="14"/>
<path fill="#db7743" d="M6 91Q6 112 60 112T114 91"/>
<ellipse fill="#ffda87" cx="60" cy="91" rx="54" ry="16"/>
<ellipse fill="#128975" cx="60" cy="86" rx="49" ry="15"/>
<ellipse fill="#98e952" cx="60" cy="82" rx="48" ry="13"/>
<path stroke="#995437" stroke-width="6" d="M25 82L15 53"/>
<path fill="#42e6a2" d="M16 55Q-3 59 4 75L18 57L36 64Q34 49 18 53Q28 43 35 44Q18 34 16 50Q10 38 1 46Z"/>
<path fill="#ffed87" d="M18 8L21 18L31 21L21 24L18 34L15 24L5 21L15 18ZM101 16L104 29L117 32L104 35L101 48L98 35L85 32L98 29Z"/>
</svg>${lamp}<span>${face(avatar)}</span></div>`

export const starRain=()=>`<div class="starRain" aria-hidden="true">${Array.from({length:32},(_,i)=>`<i style="left:${i*37%100}%;animation-delay:${i*29%370}ms">✦</i>`).join('')}</div>`
