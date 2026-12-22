/* MY Planet 2.0 · 옷 입히기 엔진 (Claude)
 * 그림 조각은 parts2.json: char.girl / char.boy = { w, h, body(같은 몸 1장), heads[8](얼굴·머리카락) },
 *   item.girl / item.boy = { 옷 이름: { s: 칸, x, y, d: 그림, e: 지우개(맨몸에서 지울 곳) } }.
 * 옷은 파란색으로 그려 두고 dye()가 고른 색으로 바꿔요. 크림색 단추·줄무늬, 금색 단추는 그대로 남아요.
 * 그림 원본과 자르는 스크립트: ★Claude★/MY Planet/2.0 작업 (cut_chars.py, cut_items_fast.py, page3.html).
 * 저장 모양: { chr: "g0"(여자 0번 머리) | "b7"(남자 7번 = 선생님), wear: { top: ["hoodie", 3], tie: ["tie", 6], ... } }
 */
let P=null;
const GN={g:'girl',b:'boy'};
const HN={girl:['긴 생머리','단발','포니테일','숏컷','반묶음 웨이브','땋은 머리','앞머리 단발','똥머리'],
  boy:['투블럭','쉼표 머리','짧은 머리','곱슬 파마','가르마 앞머리','덥수룩 머리','올린 머리','선생님']};
const CH={};
for(const p in GN)HN[GN[p]].forEach((n,h)=>CH[p+h]={n,g:GN[p],h});
const NM={girl:{hoodie:'후드티',cardigan:'카디건',blouse:'블라우스',sweat:'맨투맨',denimjk:'청재킷',puffer:'패딩',stripe:'줄무늬 티',vest:'니트 조끼',pleats:'주름치마',longskirt:'롱스커트',jeans:'와이드 청바지',jogger:'트레이닝 바지',shirtdress:'셔츠 원피스',pinafore:'멜빵 원피스',hanbok:'한복',knitdress:'니트 원피스',blazer:'교복 재킷',summer:'하복 블라우스',check:'체크 치마',slacks:'와이드 슬랙스',loafers:'로퍼+니삭스',boots:'앵클 부츠',mary:'메리제인',hightop:'하이탑',beret:'베레모',bucket:'버킷햇',cap:'야구 모자',beanie:'비니',round:'동그란 안경',square:'네모 안경',sunglass:'선글라스',scarf:'목도리'},
  boy:{hoodie:'후드티',sweat:'맨투맨',shirt:'셔츠',dshirt:'와이셔츠',checkl:'체크 셔츠(긴팔)',checks:'체크 셔츠(반팔)',vest:'니트 조끼',denimjk:'청재킷',puffer:'패딩',varsity:'야구 점퍼',blazer:'교복 재킷',summer:'하복 셔츠',track:'트레이닝 재킷',jeans:'청바지',slacks:'슬랙스',jogger:'트레이닝 바지',cargo:'카고 바지',hanbok:'한복',tie:'넥타이',bowtie:'나비넥타이',suitjk:'정장 재킷',suitopen:'열린 정장 재킷',suitvest:'정장 조끼',cardi:'카디건',loafers:'로퍼',dress:'구두',boots:'워커',hightop:'하이탑',slipper:'슬리퍼',cap:'야구 모자',beanie:'비니',bucket:'버킷햇',phones:'헤드폰',round:'동그란 안경',square:'네모 안경',sunglass:'선글라스',scarf:'목도리'}};
const TAB=[['top','👕 윗옷'],['bottom','👖 아래옷'],['one','👗 한 벌 옷'],['tie','👔 넥타이'],['outer','🧥 겉옷'],['shoes','👟 신발'],['hat','🧢 모자'],['face','👓 안경'],['neck','🧣 목도리']];
// 그리는 순서 (뒤에 있을수록 위에 보여요)
const ORDER=['shoes','bottom','one','top','tie','outer','HEAD','neck','face','hat'];
// 함께 입을 수 없는 칸: 고르면 저절로 벗어요
const OFF={one:['top','bottom'],top:['one'],bottom:['one']};
const COL=[['남색','#3e4a7a'],['하늘','#7fb0e0'],['크림','#efe6d2'],['하양','#f7f5f0'],['회색','#8d9098'],['검정','#3a3940'],['빨강','#b9473f'],['카멜','#c08a55'],['노랑','#e6c35c'],['올리브','#7e8551'],['민트','#8ec8b4'],['분홍','#e6a1b3'],['보라','#9a87c8'],['갈색','#78553f']];
// 처음 고를 때의 색
const DEF={hoodie:0,cardigan:6,blouse:3,sweat:4,denimjk:1,puffer:5,stripe:0,vest:0,pleats:4,longskirt:9,jeans:1,jogger:5,shirtdress:1,pinafore:0,hanbok:11,knitdress:2,blazer:0,summer:3,check:4,slacks:5,loafers:5,boots:13,mary:5,hightop:3,beret:6,bucket:2,cap:0,beanie:8,round:7,square:5,sunglass:5,scarf:6,shirt:3,varsity:0,cargo:9,dshirt:3,checkl:0,checks:1,slipper:4,tie:6,bowtie:6,suitjk:0,suitopen:4,cardi:7,suitvest:4,track:0,dress:5,phones:5};
// 한 번에 입히기
const LOOKS={
  suit:{girl:{top:['blouse',3],bottom:['slacks',0],shoes:['loafers',5]},boy:{top:['dshirt',3],tie:['tie',6],outer:['suitjk',0],bottom:['slacks',0],shoes:['dress',5]}},
  uni:{girl:{top:['blazer',0],bottom:['check',4],shoes:['loafers',5]},boy:{top:['blazer',0],bottom:['slacks',4],shoes:['dress',5]}}};
const DEFAULT_LOOK={chr:'g0',wear:{top:['cardigan',6],bottom:['pleats',4],shoes:['loafers',5]}};
const puton=(t,v)=>{(OFF[t]||[]).forEach(k=>delete wear[k]);wear[t]=v};
const itemsOf=(g,slot)=>Object.keys(P.item[g]).filter(k=>P.item[g][k].s===slot);

const loadImg=d=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=d});
const mk=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const memo={};
// 파란색으로 그린 부분만 고른 색으로 바꿔요
function dye(g,k,c){
  const id=g+k+c;if(memo[id])return memo[id];
  const im=P.item[g][k].img,v=mk(im.width,im.height),x=v.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);
  const d=x.getImageData(0,0,v.width,v.height),a=d.data,t=[1,3,5].map(i=>parseInt(COL[c][1].substr(i,2),16));
  for(let i=0;i<a.length;i+=4){
    if(!a[i+3])continue;const r=a[i],gg=a[i+1],b=a[i+2],m=Math.min(1,Math.max(0,(b-r-10)/60));if(!m)continue;
    const s=(r*.3+gg*.5+b*.2)/138,base=Math.min(r,gg,b)*.9;
    for(let j=0;j<3;j++){const n=s<=1?t[j]*(.1+.9*s):t[j]+(255-t[j])*Math.min(1,(s-1)*1.1);a[i+j]=n*m+(1-m)*Math.min(a[i+j],base+30)}
  }
  x.putImageData(d,0,0);return memo[id]=v;
}
// 캐릭터 c(예: "g0")에 옷 wr을 입혀 그려요. out이 있으면 거기에 그려요
function render(c,out,wr=wear,s=1){
  const ch=CH[c]||CH.g0,g=ch.g,C=P.char[g],v=out||mk(1,1);
  v.width=Math.round(C.w*s);v.height=Math.round(C.h*s);
  const x=v.getContext('2d');x.setTransform(s,0,0,s,0,0);x.clearRect(0,0,C.w,C.h);
  x.drawImage(C.body.img,0,0);
  // 옷이 맨몸보다 좁은 곳(구두 옆의 운동화 등)은 지워요
  x.globalCompositeOperation='destination-out';
  for(const t in wr){const it=P.item[g][wr[t][0]];if(it&&it.e)x.drawImage(it.e.img,it.e.x,it.e.y)}
  x.globalCompositeOperation='source-over';
  for(const L of ORDER){
    if(L==='HEAD'){x.drawImage(C.heads[ch.h].img,0,0);continue}
    const w=wr[L],it=w&&P.item[g][w[0]];if(it)x.drawImage(dye(g,w[0],w[1]),it.x,it.y);
  }
  return v;
}
// 남자↔여자를 바꿀 때: 그쪽에 없는 옷은 벗어요
function fitWear(c,w){
  const g=CH[c].g,o={};
  for(const t in w){const it=P.item[g][w[t][0]];if(it&&it.s===t)o[t]=w[t]}
  if(o.one){delete o.top;delete o.bottom}
  return o;
}
// 서버에서 받은 꾸미기를 확인해요: 없는 캐릭터·옷·색은 버려요 (1.0 동물 캐릭터면 처음 모습으로)
function cleanLook(o){
  if(!o||!CH[o.chr])return {chr:DEFAULT_LOOK.chr,wear:JSON.parse(JSON.stringify(DEFAULT_LOOK.wear))};
  const g=CH[o.chr].g,w={},src=o.wear&&typeof o.wear==='object'?o.wear:{};
  for(const t in src){const v=src[t];if(!Array.isArray(v))continue;const it=P.item[g][v[0]],c=+v[1];if(!it||it.s!==t||!(c>=0&&c<COL.length))continue;w[t]=[v[0],c|0]}
  if(w.one){delete w.top;delete w.bottom}
  return {chr:o.chr,wear:w};
}
async function loadParts(url){
  const r=await fetch(url);if(!r.ok)throw new Error('parts '+r.status);P=await r.json();
  const j=[];
  for(const g in P.char){const C=P.char[g];j.push(loadImg(C.body).then(i=>C.body={img:i}));C.heads.forEach((d,n)=>j.push(loadImg(d).then(i=>C.heads[n]={img:i})))}
  for(const g in P.item)for(const k in P.item[g]){const it=P.item[g][k];
    j.push(loadImg(it.d).then(i=>{it.img=i;delete it.d}));
    if(it.e)j.push(loadImg(it.e.d).then(i=>{it.e.img=i;delete it.e.d}))}
  await Promise.all(j);
}
