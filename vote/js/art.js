export const palette=['#ffd4e1','#cfc3ff','#a6eadb','#ffe89a','#ffc3aa','#bde4ff','#ffb9cb','#d7f5ba']
const skin=['#fff0db','#ffddc3','#f7caab','#e7af87','#c88560','#955c49']
const hair=['#35283d','#54323b','#814b39','#a66a48','#db9d58','#914361','#645287','#364d66']
export const options={
 shape:['얼굴형','동글','계란','볼록','하트','갸름','둥근 네모'],
 skin:['피부 톤','크림','살구','피치','꿀','시나몬','코코아'],
 hair:['머리 모양','단발','긴 생머리','높은 묶음','양갈래','똥머리','숏컷','양쪽 만두','웨이브','반묶음','옆 묶음','땋은 머리'],
 dye:['머리 색','흑단','밤','초코','밀크티','허니','체리','포도','잉크'],
 bang:['앞머리','일자','옆으로','가르마','시스루'],
 face:['표정','미소','윙크','활짝','두근','눈웃음','장난'],
 item:['소품','없음','체리 리본','머리띠','동글 안경','별 핀','꽃','헤드폰','하트 핀','왕관','실핀','베레모','나비 리본'],
 back:['스티커','반짝이','하트','꽃','별','구름','물방울','리본','네잎클로버']
}
export function svg(body,box='0 0 120 120'){
 return new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="'+box+'">'+body+'</svg>','image/svg+xml').documentElement
}
export function icon(key){
 const paths={tablet:'M5 2h14q2 0 2 2v16q0 2-2 2H5q-2 0-2-2V4q0-2 2-2z M8 10l3 3 5-6 M11 19h2',devices:'M9 18H2V5h15v3 M5 21h4 M13 10h9v12h-9z M17 19h1',plus:'M12 4v16M4 12h16',arrow:'M4 12h16m-6-6 6 6-6 6',book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3m-4 4v3',star:'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z',back:'M20 12H4m6-6-6 6 6 6',vote:'M6 10H3v11h18V10h-3M7 13h10M6 6l8-4 4 8-8 3z',tick:'M4 12l5 5L20 6',play:'M6 3v18l15-9z'}
 return svg('<path d="'+paths[key]+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>','0 0 24 24')
}
export function stamp(){
 return svg('<g stroke="#d72b49" stroke-width="5" fill="none" stroke-linecap="round"><circle cx="32" cy="32" r="28"/><path d="M28 5v54m1-34 17 11"/></g>','0 0 64 64')
}
// 투표를 마친 학생 화면의 "투표완료" 도장
export function doneStamp(){
 const star=(x,y)=>'<path transform="translate('+x+' '+y+')" d="M0-9l2.6 5.6 6.1.7-4.5 4.2 1.2 6L0 3.5l-5.4 3 1.2-6-4.5-4.2 6.1-.7z" fill="#d72b49"/>'
 const s=svg('<g fill="none" stroke="#d72b49"><circle cx="100" cy="100" r="92" stroke-width="8"/><circle cx="100" cy="100" r="80" stroke-width="2.5"/></g>'+star(100,40)+star(80,45)+star(120,45)+'<text x="100" y="119" text-anchor="middle" font-size="39" font-weight="900" letter-spacing="-2" fill="#d72b49">투표완료</text><path d="M62 136h76" stroke="#d72b49" stroke-width="3" stroke-linecap="round"/>'+star(100,155),'0 0 200 200')
 s.setAttribute('class','doneStamp')
 return s
}
export function avatar(c){
 const a=c.avatar||{},get=k=>Math.abs(Number(a[k])||0)%(options[k].length-1)|0
 const ink='#3b253e',h=hair[get('dye')],s=skin[get('skin')],m=get('hair'),f=get('face'),i=get('item'),color=palette[Math.abs(c.color||0)%8]||palette[0]
 const E=(x,y,rx,ry,fill,stroke=ink)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}"/>`
 const P=(d,fill='none',stroke=ink)=>`<path d="${d}" fill="${fill}" stroke="${stroke}"/>`
 const pair=x=>x+'<g transform="translate(120 0) scale(-1 1)">'+x+'</g>'
 const bow=P('M0 0Q-19-19-16 6Q-14 15 0 4Q17 17 16 3Q16-18 0 0Z','#ff769d')+E(0,2,4,4,'#ffe387')
 const at=(x,y,z,t)=>`<g transform="translate(${x} ${y}) scale(${z})">${t}</g>`
 const star=P('M0-11 3-4 11-3 5 3 7 11 0 7-7 11-5 3-11-3-3-4Z','#ffe269')
 const heart=P('M0 10C-26-9-5-15 0-6C6-15 25-9 0 10Z','#ff7297')
 const flower=(n,fill)=>Array.from({length:n},(_,j)=>`<g transform="rotate(${360*j/n})">${E(0,-6,5,6,fill)}</g>`).join('')+E(0,0,4,4,'#ffda58')
 const deco=[P('M0-14Q1-2 10 0Q1 2 0 14Q-2 2-10 0Q-1-2 0-14','#fff','white'),heart,flower(5,'white'),star,P('M-10 2Q-13-6-6-5Q0-17 7-5Q17-3 11 4H-10','white'),E(0,0,7,7,'#fff'),bow,flower(4,'#89dfa5')][get('back')]
 const extras=['','',E(86,37,22,29,h)+E(95,72,14,29,h),pair(E(21,73,16,29,h)),E(60,21,23,18,h),'',pair(E(28,25,18,17,h)),pair(E(27,79,19,24,h)+E(26,96,16,17,h)),E(60,25,28,18,h),E(93,71,18,36,h),pair(E(24,77,12,13,h)+E(24,93,11,12,h)+E(24,108,8,10,h))][m]
 const eye=E(45,66,3.7,5.5,ink)+E(44,64,1.4,1.6,'white','none')+P('M41 63l-2-2')
 const shut=P('M39 67q5-9 11 0')
 const bangs=['M25 61Q15 20 60 20T95 61L84 51 83 56H62L59 47 57 56H36L35 49Z','M25 65Q13 19 60 20Q100 14 96 64Q80 58 72 39Q56 58 25 65Z','M24 65Q14 17 60 19Q103 16 96 65Q66 53 60 36Q54 55 24 65Z','M25 64Q17 17 60 20Q102 17 95 61L76 50 77 56Q65 53 61 38L59 55Q52 55 50 43L45 54L39 55 39 48Z']
 const accessory=['',at(30,35,1,bow),P('M21 50C21 3 97 3 99 50Q64-7 21 50','#ffa2b2'),pair(E(45,67,13,12,'none'))+P('M58 66h4'),at(32,47,.85,star),at(32,45,.9,flower(5,'white')),P('M16 64C8-5 112-5 104 64','none','#8862ab')+pair(E(19,66,9,14,'#bfabff')),at(87,46,.8,heart),P('M39 30 36 9 50 18 60 4 70 18 84 9 81 30Z','#ffe06a'),P('M29 42l12 6m-14 0 12 6','none','#ffcc52'),P('M21 43C-2 11 78-9 91 23Z','#ef7999'),at(87,34,1,bow)][i]
 const shape=get('shape')
 return svg(`<rect width="120" height="120" rx="27" fill="${color}"/><g stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
 ${at(14,21,.72,deco)+at(103,28,.65,deco)+at(13,100,.65,deco)+at(108,90,.63,deco)+extras}
 ${[0,1,7,8].includes(m)?P('M20 53H100V'+(m===0?85:111)+'Q60 103 20 '+(m===0?85:111)+'Z',h):''}
 ${E(60,56,41,39,h)+P('M26 122Q30 94 60 94T94 122', '#fff9f0')+pair(P('M39 101L52 96 60 106 50 114Z',color))+at(60,109,.46,bow)}
 ${pair(E(26,69,7,8,s))}
 <g transform="translate(60 65) scale(${[1,.92,1.05,.98,.87,1][shape]} ${[1,1.06,.96,1,1.08,.95][shape]}) translate(-60 -65)">
 ${shape===5?P('M26 42H94V74Q94 98 65 98H55Q26 98 26 74Z',s):shape===3?P('M26 38H94V70Q94 88 60 101Q26 88 26 70Z',s):E(60,64,35,34,s)}</g>
 ${P(bangs[get('bang')],h)+pair(P('M36 36l5-4m1 5 5-4','none','#ffffff66'))}
 ${pair(E(36,77,7,4,'#ff789481','none'))}
 ${f===1?shut+at(30,0,1,eye):pair([2,4].includes(f)?shut:eye)}
 ${[1,2].includes(f)?P('M52 77Q60 79 68 77Q60 96 52 77Z','#ff8297'):f===3?E(60,80,3,4,'#ff9ba8'):f===5?P('M52 78q4 6 8 0q4 6 8 0'):P('M54 78q6 7 12 0')}
 ${accessory}</g>`)
}
export function box(n=0){
 let slips=''
 for(let i=0;i<Math.min(n,45);i++)slips+=`<rect x="${47+i*47%133}" y="${169-Math.floor(i/4)*7}" width="60" height="23" rx="3" transform="rotate(${i*31%29-14} ${80+i*47%133} 169)" fill="#fffaf1" stroke="#71587a" stroke-width="2"/>`
 return svg(`<g stroke="#422c54" stroke-width="5" stroke-linejoin="round"><ellipse cx="140" cy="207" rx="130" ry="11" stroke="none" fill="#29153933"/>
 <rect x="32" y="62" width="216" height="142" rx="14" fill="#9ee5d2"/>${slips}
 <rect x="32" y="62" width="216" height="142" rx="14" fill="#d7fff958"/>
 <path d="M37 37H243L257 68V87H23V68Z" fill="#88dccf"/><path d="M37 37H243L257 68H23Z" fill="#d3fff1"/><path d="M70 53H210" stroke-width="8" stroke-linecap="round"/>
 <path d="M24 110Q140 134 256 110V135Q140 153 24 135Z" fill="#c6acff"/>
 <path d="M134 128L96 172 118 170 125 185 142 141 166 183 170 164 188 166 146 124Z" fill="#ff90b3"/>
 <path d="M140 120Q75 67 88 140Q95 163 140 132Q198 170 192 111Q188 88 140 120Z" fill="#ffadc6"/>
 <rect x="127" y="112" width="26" height="26" rx="10" fill="#ffe696"/><path d="M48 95V102M48 151V182" stroke="white" stroke-linecap="round" stroke-width="8"/></g>`,'0 0 280 222')
}
export function tally(n){
 const strokes=['M6 6L42 5','M24 6L23 41','M24 21L39 20','M11 19L10 41','M4 42L45 41']
 return svg(strokes.slice(0,n).map((d,j)=>'<path class="'+(j===n-1?'latest':'')+'" d="'+d+'" stroke="currentColor" stroke-width="4.6" stroke-linecap="round" pathLength="1"/>').join(''),'0 0 50 50')
}
