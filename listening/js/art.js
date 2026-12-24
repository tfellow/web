export const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
let serial=0
const ink='#28364b', cream='#fff9e9', mint='#9eddd4', coral='#f78475', honey='#ffce64'
const path=(d,f='none',w=3)=>`<path d="${d}" fill="${f}" stroke-width="${w}"/>`
const dot=(x,y,r,f=ink,w=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke-width="${w}"/>`
const group=(x,y,k,art)=>`<g transform="translate(${x} ${y}) scale(${k})">${art}</g>`
const star='M0 -24 7 -8 24 -7 11 5 15 22 0 13 -15 22 -11 5 -24 -7 -7 -8Z'
const heart='M0 22 C-44 -7 -14 -32 0 -14 C14 -32 44 -7 0 22Z'
const flower=Array.from({length:6},(_,i)=>`<g transform="rotate(${60*i})">${dot(0,-13,9,cream,2)}</g>`).join('')+dot(0,0,8,honey,2)
function face(cat){
 const fur=cat?honey:'#bf8256'
 return (cat?path('M-20 0 -20 -22 -5 -13H5L20 -22V0',fur):
 dot(-15,-13,9,fur,3)+dot(15,-13,9,fur,3)+dot(-15,-13,5,coral)+dot(15,-13,5,coral))+
 path('M-20 -5 Q-16 -16 0 -16 Q16 -16 20 -5 C33 28 -33 28 -20 -5',fur)+
 dot(-9,0,2.6)+dot(9,0,2.6)+dot(0,8,8,cream)+dot(0,5,2.5)+path('M0 6Q-1 12 -5 9 M0 6Q1 12 5 9','none',2)+
 (cat?path('M-14 5L-26 3M-14 9L-25 12M14 5L26 3M14 9L25 12','none',2):'')
}
const decals={bear:face(false),cat:face(true),flower,star:path(star,honey),
 pocket:path('M-19 -16H19V9L0 20 -19 9Z','#85b7ed')+path('M-19 -8H19')+dot(0,0,3),
 ribbon:path('M-3 0L-17 21 -7 18 -3 23 1 2 9 23 12 17 21 19 5 0',coral)+path('M0 0Q-29 -30 -22 12Q-19 18 0 3Q29 27 22 -13Q19 -18 0 0Z',coral)+dot(0,1,7,honey,3),
 button:dot(0,0,21,honey,3)+dot(0,0,15,cream,2)+[-5,5].map(x=>dot(x,5,3)+dot(x,-5,3)).join('')}
const motifs={stripes:'<rect width="9" height="22" fill="#3f8791" stroke="none"/>',
 checks:'<path fill="#599ca5" stroke="none" d="M0 0h11v11H0ZM11 11h11v11H11Z"/>',
 dots:dot(11,11,4.4,'#36718b'),stars:group(11,11,.36,path(star,ink)),hearts:group(11,11,.38,path(heart,coral)),flowers:group(11,11,.43,flower)}
// Silhouette, rear hardware, foreground details, label center and scale
const objects={
 mug:['M20 35Q20 27 30 27H99Q108 27 108 36V98Q108 122 86 122H43Q20 122 20 98Z',path('M102 44C155 34 151 100 103 101V88C133 85 136 52 102 58Z',mint),path('M22 38Q62 44 106 38'),64,76,1],
 tshirt:['M50 14Q70 32 90 14L116 24 137 55 112 70 103 57V126H37V57L28 70 3 55 24 24Z','',path('M43 18Q70 52 97 18M38 117H102M10 48L32 61M130 48L108 61'),70,71,.84],
 bag:['M22 43H118L129 118Q130 126 120 126H20Q10 126 11 118Z',path('M41 48C41 -4 99 -4 99 48','none',10)+path('M41 48C41 -4 99 -4 99 48', 'none',5).replace('<path','<path stroke="#dc9b57"'),dot(41,51,5,honey,2)+dot(99,51,5,honey,2),70,83,1],
 cap:['M10 93Q10 26 64 26Q111 26 116 94Z',dot(64,26,7,coral,3),path('M10 93Q72 82 116 91L136 106Q106 122 74 103Z',mint)+path('M64 27Q32 35 32 89'),76,60,.78],
 phonecase:['M45 6H95Q109 6 109 20V120Q109 134 95 134H45Q31 134 31 120V20Q31 6 45 6Z','',path('M43 14H65V42H39V18Z',cream)+dot(47,22,5)+dot(57,34,5),70,81,.96],
 umbrella:['M6 77Q13 20 70 20Q127 20 134 77Q116 65 101 79Q70 65 39 79Q21 65 6 77Z',path('M70 13V114Q70 138 90 125L94 115','none',7),path('M70 20Q44 25 39 78M70 20Q96 25 101 78','none',2),70,49,.68],
 pouch:['M22 35H118L130 102Q130 114 118 114H22Q10 114 10 102Z','',path('M22 43H118M113 43L125 60 132 54 117 40Z',honey),70,78,.9],
 cake:['M14 44Q70 24 126 44V103Q70 131 14 103Z',path('M5 108Q70 145 135 108L126 98H14Z',mint),path('M14 44Q70 13 126 44V59Q117 69 109 56Q100 74 90 59H50Q38 73 30 55Q19 68 14 58Z',cream)+dot(70,26,10,coral,3)+path('M70 17Q71 9 80 7'),70,85,.77],
 card:['M11 22H129V118H11Z','',path('M17 29H123V111H17Z','none',1),70,70,1.15]
}
export function pic({obj,shape,pat,deco,word}){
 const id='art'+(++serial)
 const outline=({heart,star,round:'M0 -23A23 23 0 1 1 0 23A23 23 0 1 1 0 -23',square:'M-18 -22H18Q22 -22 22 -18V18Q22 22 18 22H-18Q-22 22 -22 18V-18Q-22 -22 -18 -22Z'})[shape || (obj==='cushion'?'square':'round')]
 const free=['plate','clock','cushion'].includes(obj)||['card','pouch','cake'].includes(obj)&&shape
 const [d,back,front,x,y,k]=free?[outline,obj==='pouch'?path('M118 42C142 46 140 92 122 96','none',10)+path('M118 42C142 46 140 92 122 96','none',5).replace('<path','<path stroke="#dc9b57"'):'',obj==='cake'?`<g stroke="${cream}" stroke-dasharray="0.1 3.6">${group(70,70,2.3,path(outline,'none',3.4))}</g>`+dot(70,20,8,coral,3):'',70,obj==='pouch'?82:72,1]:objects[obj]
 const edge=free?group(70,70,2.65,path(d,'inherit',1.35)):path(d,'inherit',3.6)
 const icon=Object.hasOwn(decals,deco)?decals[deco]:''
 const badge=!free&&shape?path(outline,cream,2.6):''
 const clock=obj==='clock'?Array.from({length:12},(_,i)=>`<g transform="rotate(${i*30} 70 70)">${dot(70,shape==='star'||shape==='heart'?46:22,2.8)}</g>`).join('')+path('M50 54L70 70 94 51','none',5)+dot(70,70,5,coral,2):''
 return `<svg viewBox="0 0 140 140" aria-hidden="true" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round">
 <defs><clipPath id="${id}"><path d="${d}"${free?' transform="translate(70 70) scale(2.65)"':''}/></clipPath><pattern id="p${id}" width="22" height="22" patternUnits="userSpaceOnUse"${free?' patternTransform="scale(.4)"':''}><rect width="22" height="22" fill="#d6f1ef" stroke="none"/>${Object.hasOwn(motifs,pat)?motifs[pat]:''}</pattern></defs>
 <ellipse cx="70" cy="131" rx="49" ry="5" fill="#e4eaf0" stroke="none"/>${back}
 <g fill="url(#p${id})">${edge}</g><g clip-path="url(#${id})"><path d="M0 0Q0 143 140 92V140H0" fill="${ink}" opacity=".12" stroke="none"/>
 ${free?`<g transform="translate(70 70) scale(2.29)" stroke-dasharray="${obj==='cushion'?'1 2':'none'}">${path(d,'none',.75)}</g>`:''}${free&&obj==='pouch'?path('M0 38H140','none',11)+path('M0 38H140','none',6).replace('<path','<path stroke="'+honey+'"')+dot(100,38,6,coral,3):''}</g>${front}${clock}
 ${group(x,obj==='clock'?88:y,k*(obj==='clock'?.63:1),group(0,word?-7:0,word?.82:1,badge+group(0,0,badge?.52:1,icon))+
 (word?`<text y="${icon||badge?30:5}" text-anchor="middle" stroke="white" stroke-width="5" paint-order="stroke" fill="${ink}" font-family="Arial" font-size="14" font-weight="bold" textLength="${Math.min(66,String(word).length*10)}" lengthAdjust="spacingAndGlyphs">${esc(word)}</text>`:''))}
 </svg>`
}
