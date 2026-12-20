export const groups=['계절','다꾸','하늘','간식','덕질','동화']
export const themes=`picnic 벚꽃소풍 ffe6ef d05b84 24 0 1
sea 여름바다 d9f5ff 2381ae 32 1 5
maple 단풍편지 ffebcd b45331 33 2 7
snow 첫눈 e1eaff 6465b2 34 3 3
check 핑크체크 ffdfe7 d34b66 13 4 0
cream 크림일기 fff0cd b57836 14 5 4
retro 추억문방구 d9f3e8 347f73 42 6 2
lace 리본레이스 ffe7f1 b95382 36 7 9
night 별자리밤 24254a ffc654 26 8 11
aurora 오로라 173950 74eed9 28 9 8
cloud 무지개구름 e8eaff 7862bd 29 10 6
moon 달토끼 423067 ffd373 27 11 10
cake 딸기케이크 ffe6e1 c14b65 17 12 2
tea 버블티카페 f9e6cb a46039 15 13 0
jelly 젤리가게 ffe6f6 b55593 20 14 5
fish 붕어빵 ffedd0 b45827 23 15 1
album 최애앨범 eee4ff 7952b7 43 16 7
live 응원봉 411e51 ff96d8 44 17 11
neon 네온오락실 17204b 63eeff 45 18 8
photo 한컷사진 e0f2ff 4778ab 46 19 3
forest 비밀의숲 e1f2d7 49814e 49 20 4
pearl 인어의방 dafbfa 397598 50 21 6
magic 마법도서관 41273b ffc269 47 22 9
space 우주우체국 152345 91cdff 52 23 10`.split('\n').map((s,i)=>{
 const [id,name,b,a,m,p,pet]=s.split(' ')
 return {id,i,name,bg:'#'+b,accent:'#'+a,m:+m,p:+p,pet:+pet,dark:[8,9,11,17,18,22,23].includes(i),url:'assets/'+i+'.webp'}
})
export const themeOf=id=>themes.find(t=>t.id===id)||themes[0]
export const papers='벚꽃줄노트 물결편지 뜯은종이 눈꽃엽서 체크메모 크라프트 수첩 리본액자 별빛카드 홀로그램 구름쪽지 달편지 생크림 카페영수증 말풍선 쿠키 포토카드 공연티켓 카세트 즉석사진 잎사귀 진주편지지 마법두루마리 항공우편'.split(' ')
export const badges='웃음버튼 친절대장 든든한친구 아이디어뱅크 분위기메이커 노력왕 패션센스 노래요정 그림천재 운동에이스 따뜻한말장인 믿음직한사람 끈기대장 정리요정 다정한눈빛 빛나는미소'.split(' ')
export const hearts=['마음 보내기','고마워','감동이야','나도!','보고 싶을 거야','최고야']
export const fonts=['Gaegu','Gamja Flower','Hi Melody','Poor Story','Nanum Pen Script','Dongle','Single Day','Gowun Dodum','Noto Sans KR']
export const fontNames='개구 감자꽃 하이멜로디 서툰이야기 나눔손글씨 동글 싱글데이 고운돋움 또박또박'.split(' ')
export const sizes=[24,23,24,20,26,30,22,17,17]
export const inks=['#442e32','#923347','#693687','#23487d','#1b584d','#804014']
export const pens=[...inks,'#f76d92','#ffa52f','#49bdb4','#7a99ef']
export const shades='fff8f8 f0fbff fff5dd f4f6ff fff3f6 fff2d6 effff7 fff4fb f4f2ff edfbff faf6ff fffbe2 fff5f0 fff9ea ffeef9 fff1db f5edff fff1fa eff6ff ffffff f4ffe9 eafffc fff2dc f1f6ff'.split(' ').map(x=>'#'+x)
export const stickerGroups=['우체국 친구들','달콤 간식','반짝반짝','취미','자연','마스킹 테이프']
export const stickerNames='소미 모카 삐오 꽃소미 하트모카 별삐오 잠든소미 윙크모카 노래삐오 리본소미 달모카 왕관삐오 딸기 체리 토스트 버블티 아이스크림 케이크 푸딩 사탕 젤리 쿠키 도넛 붕어빵 벚꽃 하트 별 달 빛 무지개 왕관 다이아 조개 단풍 눈사람 반짝이 리본 편지 연필 가방 선물 풍선 팔레트 음반 응원봉 게임기 사진 책 새싹 버섯 진주 해 로켓 나비 행성 구름 튤립 데이지 잎 네잎클로버 분홍체크 파랑줄무늬 노랑땡땡이 민트사선 보라별 복숭아체크 하늘하트 녹색격자'.split(' ')
const colors=['#ff99ae','#a6dcff','#ffda72','#96e7cb','#ccb5ff','#ffbe93','#9fedef','#bcdf82']
const edge='#613e38',milk='#fff9ed'
function tools(c){
 c.lineJoin=c.lineCap='round'
 function draw(f,s=edge,w=3){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
 function oval(x,y,r,h,f,s,w){c.beginPath();c.ellipse(x,y,r,h,0,0,7);draw(f,s,w)}
 function rect(x,y,a,b,r,f,s,w){c.beginPath();c.roundRect(x,y,a,b,r);draw(f,s,w)}
 function path(d,f,s=edge,w=3){const p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}}
 function turn(x,y,a,fn,scale=1){c.save();c.translate(x,y);c.rotate(a);c.scale(scale,scale);fn();c.restore()}
 function repeat(n,fn){for(let i=0;i<n;i++)fn(i)}
 return {oval,rect,path,turn,repeat}
}
export function charm(c,id,x,y,size,angle=0){
 const {oval:o,rect:r,path:p,turn:t,repeat:n}=tools(c)
 const [pink,blue,gold,mint,lilac,tan,sky,leaf]=colors,red='#ff6577',brown='#d99258'
 const heart='M50 86 Q-5 48 14 24 Q30 6 50 29 Q72 5 87 25 Q105 48 50 86Z'
 const star='M50 7 L64 34 93 38 71 59 76 89 50 75 23 89 29 59 7 38 37 34Z'
 function face(k=0){for(let i of [-1,1]){
 o(50+i*23,61,7,4,'#ff9d97',null)
 if(k===6||k===7&&i===1)p('M'+(45+i*16)+' 54q5 -6 10 0',null)
 else{o(50+i*16,53,4,5,edge,null);o(49+i*16,51,1.4,1.4,'white',null)}
 }
 if(k%3===2)o(50,60,7,4,'#ffac37')
 else {if(k%3===1)o(50,56,5,3,edge,null);p('M44 61Q50 69 56 61',null)}}
 t(x,y,angle*Math.PI/180,()=>{
 c.translate(-50,-50)
 if(id<12){
 const k=id%3,f=[milk,'#f1b47d',gold][k]
 if(k===1)for(let a of [23,77]){o(a,30,16,16,f);o(a,31,9,9,'#cf815f',null)}
 if(k===2)p('M45 31Q29 3 49 20Q67 -1 57 30',gold)
 o(50,55,42,33,f)
 if(k===0){p('M16 61l-10 -3m12 9 -9 3m74 -8 11 -3m-12 9 9 2',null)
 if(id===0){p('M18 32Q11 14 42 12Q65 9 65 26Q41 38 18 32Z','#53628f');p('M38 13l-5 -7',null)}}
 face(id)
 if(id>2)charm(c,[24,25,26,55,36,43,36,27,30][id-3],id===11?50:75,23,42,14)
 }else if(id>=60){
 r(2,33,96,34,2,colors[id-60],null)
 c.save();c.clip()
 n(10,i=>{let a=i*13
 if([60,65,67].includes(id)){r(a,31,5,39,0,'#ffffff80',null);if(i<3)r(0,34+i*13,99,5,0,'#ffffff80',null)}
 else if(id===61||id===63)p('M'+a+' 30l-18 43',null,milk,5)
 else if(id===62)o(a,44+i%2*12,4,4,milk,null)
 else charm(c,id===64?26:25,a*1.6,50,17)})
 c.restore()
 }else{
 let a=colors[id%8]
 switch(id){
 case 12:p('M15 42Q13 19 50 26Q93 21 84 51Q50 126 15 42Z',red);p('M49 30L21 12 45 18 53 6 59 18 80 14 61 30 51 41Z',leaf);n(7,i=>o(31+i%3*18+(i===6?19:0),45+Math.floor(i/3)*12,2,3,milk,null));break
 case 13:p('M24 65Q53 45 57 14L75 63',null);p('M56 19Q27 1 19 29Q40 40 56 19Z',leaf);o(26,67,20,20,red);o(72,63,20,21,pink);break
 case 14:p('M18 45C-8 2 106 1 82 45V87H18Z',tan);r(24,34,52,46,8,milk,null);face();break
 case 15:p('M48 35L64 6',null,edge,7);p('M18 27H82L74 89H26Z',tan);r(12,24,76,11,5,milk);n(5,i=>o(33+9*i,72+i%2*8,4,4,edge,null));face();break
 case 16:p('M22 43H78L50 94Z',tan);p('M36 52l19 18m7 -16 -19 17',null,brown);o(50,34,31,25,pink);o(52,12,9,9,red);break
 case 17:p('M10 42L71 24Q90 25 90 44V81H10Z',milk);r(11,55,78,12,2,pink);o(58,25,15,15,red);break
 case 18:o(50,78,44,11,milk);p('M10 76L25 24Q50 13 75 24L90 76Q50 89 10 76Z',gold);o(50,26,26,10,brown);face();break
 case 19:p('M33 48L6 22V78L37 57M65 48L94 22V78L65 57',blue);o(50,50,28,28,pink);p('M28 65Q60 62 64 27',null,milk,8);break
 case 20:o(27,29,17,17,mint);o(73,29,17,17,mint);r(16,26,68,61,26,mint);face();break
 case 21:case 22:o(50,50,40,40,tan);if(id===22){o(50,45,36,32,pink);o(50,50,15,14,milk)}n(8,i=>t(50,50,i*.785,()=>o(27,0,4,6,id===21?edge:milk,null)));break
 case 23:p('M65 40L94 23 90 50 94 76 65 62',tan);o(40,50,34,28,gold);o(24,47,4,4,edge);p('M35 29Q56 50 35 72M53 35l10 10 -10 10 9 9',null,brown);break
 case 24:case 57:case 59:n(id===59?4:id===24?5:8,i=>t(50,50,i*6.283/(id===59?4:id===24?5:8),()=>o(0,-21,id===57?11:20,22,id===24?pink:id===57?milk:leaf)));o(50,50,11,11,gold);break
 case 25:p(heart,red);p('M23 37q0 -10 10 -10',null,milk,6);break
 case 26:p(star,gold);face();break
 case 27:p('M64 9A41 41 0 1 0 90 66Q31 73 64 9Z',gold);charm(c,28,74,32,38);break
 case 28:case 35:p('M48 6Q50 45 88 49Q52 55 47 94Q43 55 8 49Q42 46 48 6Z',id===28?gold:sky);o(80,19,7,7,pink);break
 case 29:n(4,i=>p('M'+(10+i*9)+' 66a'+(40-i*9)+' '+(44-i*9)+' 0 0 1 '+(80-18*i)+' 0',null,[pink,gold,mint,blue][i],10));o(18,69,16,12,milk);o(82,69,16,12,milk);break
 case 30:p('M18 78L7 28 35 49 50 12 65 49 93 28 82 78Z',gold);r(17,73,66,10,5,tan);o(50,58,7,9,pink);break
 case 31:p('M6 41L26 16H74L94 41 50 87Z',sky);p('M6 41H94M25 17L50 86 75 17M33 41L50 16 67 41',null,'#53749a',2);break
 case 32:p('M50 86Q-8 53 14 34Q14 15 33 19Q50 3 68 19Q88 15 87 36Q108 56 50 86Z',pink);p('M15 35L50 85 33 19M87 36L50 85 68 19',null,milk);break
 case 33:p('M50 94V73L10 63 21 54 7 30 34 40 29 19 42 26 50 5 62 31 76 20 69 43 93 32 81 55 90 63 50 73Z','#ff945a');break
 case 34:o(50,70,34,24,milk);o(50,36,27,26,milk);r(20,52,60,11,6,red);o(40,35,3,3,edge);o(60,35,3,3,edge);o(48,43,6,3,tan);break
 case 36:p('M47 52L22 90 39 84 45 94 52 60 67 92 73 79 88 83 57 45',red);p('M50 43Q-2 -9 9 61Q17 83 50 50Q103 90 90 27Q86 5 50 43Z',pink);o(50,46,12,13,pink);break
 case 37:r(6,21,88,59,6,milk);p('M9 26L50 58 91 26M8 77L39 48M91 77L61 48',null);charm(c,25,50,54,39);break
 case 38:p('M9 91L16 60 68 8 92 32 39 84Z',gold);p('M15 60L39 84 9 91Z',milk);p('M60 16L83 39 93 29 70 6Z',pink);break
 case 39:case 40:r(33,10,34,34,12,milk);r(15,24,70,65,12,id===39?blue:mint);if(id===39)r(23,52,54,28,8,milk);else{r(44,24,12,65,2,pink);charm(c,36,50,21,46)}break
 case 41:p('M48 62q32 28 -12 31',null);o(50,39,31,33,lilac);face();break
 case 42:p('M55 8C-10 5 -8 97 48 87Q66 84 56 69Q45 51 78 55Q111 31 55 8Z',milk);n(4,i=>o(27+i*14,60-Math.sin(i*.8)*33,7,7,colors[i]));break
 case 43:o(50,50,43,43,'#49436c');o(50,50,33,33,null,lilac);o(50,50,19,19,pink);o(50,50,5,5,milk);break
 case 44:r(43,40,14,54,7,milk);o(50,38,32,32,pink);t(50,38,0,()=>{c.translate(-50,-50);p(star,gold)},.6);break
 case 45:r(9,24,82,55,20,lilac);p('M21 50h21M31 40v20',null,edge,7);o(62,55,6,6,pink);o(77,44,6,6,blue);break
 case 46:r(8,21,84,59,11,blue);r(16,14,24,12,3,milk);o(57,50,22,22,milk);o(57,50,14,14,'#535879');o(52,44,4,4,milk,null);break
 case 47:p('M7 20Q30 10 50 28Q70 10 93 20V78Q72 68 50 86Q28 68 7 78Z',milk);p('M50 28V86M18 34l20 6m-20 9 20 6m24 -15 20 -6m-20 21 20 -6',null,brown);break
 case 48:case 56:p('M50 90V37M48 68Q9 71 8 32Q50 33 48 68M52 56Q51 15 91 18Q90 55 52 56Z',leaf);if(id===56)p('M27 12L41 22 51 6 60 21 74 12Q76 50 50 51Q26 49 27 12Z',pink);break
 case 49:r(27,39,46,52,20,milk);p('M8 46Q21 -26 88 34Q109 64 8 46Z',red);o(36,25,8,7,milk,null);o(66,33,7,6,milk,null);break
 case 50:o(50,55,35,36,lilac);o(40,43,15,16,milk,null);charm(c,28,77,23,35);break
 case 51:n(10,i=>t(50,50,i*.628,()=>p('M35 0h9',null,brown,5)));o(50,50,30,30,gold);face();break
 case 52:p('M34 52L12 91 52 71Z',gold);p('M21 57Q28 9 91 10Q90 72 44 78Z',milk);o(61,41,12,12,blue);p('M57 14L87 43 93 9Z',pink);break
 case 53:p('M50 46C-5 -34 -1 60 24 55C3 80 39 98 50 61C69 106 95 72 75 55C105 46 98 -22 50 46Z',lilac);r(46,37,8,30,5,tan);break
 case 54:o(50,50,33,33,lilac);t(50,50,-.43,()=>o(0,0,47,11,null,gold,6));break
 case 55:p('M22 76C-4 74 0 41 23 41C30 3 78 14 76 39C99 37 105 76 77 76Z',milk);face();break
 case 58:p('M17 87Q-3 30 87 9Q90 81 17 87L68 30Z',leaf);break
 }
 }
 },size/100)
}

export function sticker(id,size=52){
 const el=document.createElement('canvas')
 el.width=el.height=size*2;el.style.width=size+'px';el.setAttribute('aria-hidden','true')
 charm(el.getContext('2d'),id,size,size,size*1.97)
 return el
}
export const clamp=(n,a,b,f=a)=>Number.isFinite(n)?Math.min(b,Math.max(a,Math.round(n))):f
const list=v=>Array.isArray(v)?v:[]
export function clean(input,id='',theme=themes[0]){
 const s=input||{},h=Array.from(String(id)).reduce((x,y)=>(x*31+y.charCodeAt(0))%65521,0)
 const p=clamp(s.p,0,23,[theme.p,(theme.p+1)%24,(theme.p+4)%24,(theme.p+10)%24][h%4])
 const items=Array.isArray(s.items)?s.items:[[h%3?theme.m:theme.pet,868,841,51,10],[60+(h%8),530,67,78,(h%3-1)*6]]
 return {p,font:clamp(s.font,0,8,Math.floor(h/4)%8),ink:clamp(s.ink,0,5),size:clamp(s.size,0,2,1),
 badges:[...new Set(list(s.badges).filter(i=>Number.isInteger(i)&&badges[i]))].slice(0,2),
 items:items.filter(Array.isArray).slice(0,8).map(([i,x,y,z,a])=>[clamp(i,0,67),clamp(x,0,1000),clamp(y,0,1000),clamp(z,22,125,50),clamp(a,-180,180)]),
 lines:list(s.lines).filter(l=>Array.isArray(l)&&typeof l[2]==='string'&&/^(?:[0-9a-z]{4}){1,1400}$/.test(l[2])).slice(0,160).map(([i,w,d])=>[clamp(i,0,9),clamp(w,1,9),d])}
}
export const fontFor=i=>'"'+fonts[i]+'", "'+['휴먼편지체','휴먼옛체','휴먼매직체','휴먼둥근헤드라인','휴먼편지체','휴먼엑스포','휴먼매직체','바탕','맑은 고딕'][i]+'", sans-serif'
// Google Fonts sends Korean faces in many small pieces. Draw handwriting only when every piece
// for this text has arrived, or one sentence ends up mixing two fonts. Until then the plain font shows.
const sample='함께한날고마워',plainFont='"Noto Sans KR", "맑은 고딕", "Apple SD Gothic Neo", sans-serif'
const arrived=new Set(),blocked=new Set(),listed=new Set(),sheets=[]
// One small font list per family, requested when a letter first uses it.
function sheet(i){
 return sheets[i]??=new Promise(done=>{
 if(typeof document==='undefined')return done()
 const el=document.createElement('link')
 el.rel='stylesheet';el.onload=()=>{listed.add(i);done()};el.onerror=()=>{blocked.add(i);done()}
 el.href='https://fonts.googleapis.com/css2?family='+fonts[i].replaceAll(' ','+')+'&display=swap'
 document.head.append(el)
 })
}
sheet(8)
export const listFonts=()=>fonts.forEach((_,i)=>sheet(i))
const face=i=>'24px "'+fonts[i]+'"'
function fontReady(i,text){
 return blocked.has(i)||arrived.has(i+text)||listed.has(i)&&document.fonts.check(face(i),text+sample)
}
export async function loadFont(i,text){
 await sheet(i)
 if(blocked.has(i))return true
 try{await document.fonts.load(face(i),text+sample)}catch{return false}
 arrived.add(i+text);return true
}
export function loadNotes(notes,theme,limit=12000){
 const all=Promise.all(notes.map(n=>{const i=clean(n.style,n.id,theme).font;return fontReady(i,n.body)||loadFont(i,n.body)}))
 return Promise.race([all,new Promise(done=>setTimeout(done,limit))])
}
export function layout(c,text,width){
 const lines=[]
 for(const para of text.split('\n')){
 let line=''
 for(const ch of para){if(line&&c.measureText(line+ch).width>width&&!/[.,!?♡~。]/.test(ch)){
 const gap=line.lastIndexOf(' ')
 if(gap>0&&gap>=line.length*.64){lines.push(line.slice(0,gap));line=line.slice(gap+1)}
 else{lines.push(line);line=''}
 }
 if(ch!==' '||line)line+=ch}
 lines.push(line)
 }
 return lines
}
export const W=340
export function paint(el,n,theme=themes[0],selected=-1,scale=2,plain=false){
 const s=clean(n.style,n.id,theme),{p,font,size}=s,a=themes[p].accent
 const c=el.getContext('2d'),text=n.body||'여기에 마음을 담아 보세요.'
 const job=el.job={},ready=fontReady(font,text),family=ready?fontFor(font):plainFont
 if(!ready){
 const again=force=>{if(el.job===job){el.force=force;paint(el,n,theme,selected,scale,plain)}}
 loadFont(font,text).then(ok=>ok&&again(false))
 // While typing, keep the last picture for a moment instead of flashing another font.
 if(el.drawn&&!el.force){setTimeout(()=>again(true),250);return el}
 }else el.force=false
 el.drawn=true
 const ratio=[.88,1,1.22][size]
 c.font='32px '+family
 const metrics=c.measureText(sample)
 const height=metrics.actualBoundingBoxAscent+metrics.actualBoundingBoxDescent
 const normalized=height?Math.min(32,32*18.5/height,32*22*6/metrics.width):sizes[font]
 const type=(normalized*ratio)+'px '+family
 c.font=type
 const lines=layout(c,text,270)
 const lh=[27,32,39][size],start=66,H=Math.max(258,start+lines.length*lh+72+(s.badges.length?30:0))
 el.width=W*scale;el.height=H*scale;c.scale(scale,scale)
 el.className='paper'
 el.setAttribute('role','img');el.setAttribute('aria-label',[text,...s.badges.map(i=>badges[i]),n.from].filter(Boolean).join(' · '))
 const {rect:r,path:d,oval:o,repeat:times}=tools(c)
 const base=shades[p],light='#ffffff',tone=themes[p].dark?'#8272ad':a
 r(5,7,330,H-22,[8,28,1,18,6,2,10,23,15,12,44,30,26,4,35,40,20,9,16,1,34,38,9,2][p],base,'#6b443520',1.5)
 c.save();c.clip()
 if([0,4,5,6,13,23].includes(p)){
 times(Math.ceil(H/lh),i=>d('M6 '+(start+lh-1+i*lh)+'h328',null,tone+'33',1))
 }
 if([4,6,9,16,18,20].includes(p)){
 times(21,i=>r(i*17,0,p===4?8:1,H,0,tone+'14',null))
 times(Math.ceil(H/17),i=>r(0,i*17,W,p===4?8:1,0,tone+'14',null))
 }
 if([7,12,21].includes(p)){
 for(let x of [13,327])times(Math.ceil(H/14),i=>o(x,i*14,6,6,light,tone+'55',1))
 }
 if([8,11,16,22].includes(p)){
 r(15,18,310,H-44,12,null,tone+'80',1.6)
 times(12,i=>charm(c,i%2?28:35,22+i%2*296,34+Math.floor(i/2)*(H-73)/5,15))
 }
 if(p===1||p===3||p===15)times(18,i=>o(10+i*19,9+(p===1?Math.sin(i)*5:0),10,11,tone+'55',null))
 if(p===5||p===17||p===19||p===18){
 r(6,H-66,328,51,0,p===19?'#fff':tone+'22',null)
 if(p===18){r(102,27,136,26,12,'#645276',null);for(let x of [118,222])o(x,40,9,9,milk)}
 if(p===17){c.setLineDash([3,4]);d('M7 '+(H-68)+'h328',null,tone,1.6);c.setLineDash([])}
 }
 if(p===19){r(20,18,300,H-90,3,'#f3f7ff','#b3d8ee',1.5)}
 if(p===15)times(18,i=>o(i*18+12,H-25,3,3,'#c79661',null))
 if(p===2||p===5)times(12,i=>o(17,33+i*24,4,4,'#cb9b6744',null))
 if(p===22)for(const j of [12,H-27])r(7,j-4,326,9,4,'#e9be89','#cca776',1)
 if(p===20)for(const x of [15,325])times(Math.floor(H/32),i=>o(x,22+i*32,5,10,'#91c87588',null))
 if(p===23)times(13,i=>{for(let x of [10,330])r(x-4,10+i*27,8,17,0,i%2?'#ff9090':'#85b4e5',null)})
 c.restore()
 if(p===10)times(7,i=>o(37+i*44,31,29,23,base,null))
 if(p===14)d('M51 '+(H-20)+'l-9 20 45 -20',base,null)
 if([2,6,13,17].includes(p)){
 c.globalCompositeOperation='destination-out'
 if(p===17)for(let x of [5,335])o(x,H-68,12,12,'black',null)
 else times(17,i=>o(10+i*20,p===6?23:H-15,6,p===2?4+i%5:6,'black',null))
 c.globalCompositeOperation='source-over'
 }
 charm(c,n.teacher?30:themes[p].m,43,39,37,-11)
 charm(c,themes[p].pet,304,37,22,12)   // 보는 사람의 테마가 아니라 편지지를 따른다. 받은 편지도 쓴 그대로 보인다.
 if(n.teacher){c.font='bold 13px sans-serif';c.fillStyle='#824427';c.fillText('선생님의 편지',67,49)}
 c.font=type;c.textBaseline='middle';c.fillStyle=inks[s.ink]
 lines.forEach((l,i)=>c.fillText(l,35,start+lh*(i+.47),270))
 c.font='bold 13px sans-serif'
 s.badges.forEach((b,i)=>{r(33+i*121,H-100,115,25,13,light,tone+'66',1);c.fillStyle=inks[s.ink];c.fillText('✦ '+badges[b],41+i*121,H-87,100)})
 c.fillStyle=inks[s.ink];c.font='bold 15px sans-serif';c.fillText(n.from?'From. '+n.from:'♡',35,H-43,214)
 if(!plain){
 for(const [i,w,l] of s.lines){
 c.beginPath();for(let j=0;j<l.length;j+=4){
 const x=parseInt(l.slice(j,j+2),36)*W/1000,y=parseInt(l.slice(j+2,j+4),36)*H/1000
 c.lineTo(x,y);if(!j)c.lineTo(x+.1,y)
 }
 c.lineWidth=w;c.strokeStyle=pens[i];c.stroke()
 }
 s.items.forEach(([i,x,y,z,a],j)=>{
 const margin=z*(i>=60?.22:.51),edgeY=y<=75?y*.258:y>=830?H-(1000-y)*.258:y*H/1000
 const X=Math.min(W-z/2,Math.max(z/2,x*W/1000)),Y=Math.min(H-margin,Math.max(margin,edgeY))
 charm(c,i,X,Y,z,a)
 if(selected===j){c.setLineDash([4,3]);r(X-z/2,Y-z/2,z,z,8,null,'#aa295e',2);c.setLineDash([])}
 })
 }
 return el
}
export function paper(n,t,scale=2){
 return paint(document.createElement('canvas'),n,t,-1,scale)
}
