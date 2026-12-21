/* MY Planet · 옷 입히기 엔진 (Claude)
 * 그림 조각은 parts.json (캐릭터 층: head·body·torso·hands, 꼬리, 아이템). 아이템은 파란색으로 그려 두고 dye()가 고른 색으로 바꿔요.
 * 그림 원본과 자르는 스크립트: ★Claude★/MY Planet/옷 입히기 원본 (cut.py, cut2.py, page.html).
 * 상태(who, wear)는 app.js 에 있어요. 저장 모양: { chr: "rabbit", wear: { hat: ["beret", 0], top: ["tee", 3], ... } }
 */
let P=null;
// 캐릭터마다 다른 자리: hat [가운데 x, 아래쪽 y, 크기], eye [가운데 x, y, 두 눈 사이], bow [x, y, 크기]
// tail [꼬리 뿌리 x, y, 크기]: 꼬리는 몸 뒤에 그려요
const CH={
 mouse:{n:'쥐',hat:[0,430,.76],eye:[2,481,159],bow:[95,330,.7],tail:[40,850,.8]},
 ox:{n:'소',hat:[0,405,.8],eye:[-1,477,160],bow:[95,322,.7],tail:[40,850,.8]},
 tiger:{n:'호랑이',hat:[0,408,.78],eye:[2,476,173],bow:[104,318,.72],tail:[40,850,.8]},
 rabbit:{n:'토끼',hat:[0,428,.76],eye:[0,477,154],bow:[62,338,.72],tail:[70,830,.5]},
 dragon:{n:'용',hat:[0,410,.8],eye:[0,470,165],bow:[95,320,.72],tail:[40,885,.95]},
 snake:{n:'뱀',hat:[0,395,.78],eye:[0,466,170],bow:[95,325,.72],tail:[40,885,.9]},
 snake2:{n:'똬리 뱀',hat:[0,395,.78],eye:[0,466,170],bow:[95,325,.72],only:['hat','face','neck']},
 horse:{n:'말',hat:[0,392,.76],eye:[-5,482,158],bow:[90,305,.7],tail:[40,850,.85]},
 sheep:{n:'양',hat:[0,372,.82],eye:[2,479,170],bow:[100,300,.72],tail:[70,830,.5]},
 monkey:{n:'원숭이',hat:[0,388,.8],eye:[-3,476,165],bow:[95,310,.72],tail:[40,850,.85]},
 rooster:{n:'닭',hat:[0,410,.76],eye:[0,483,153],bow:[90,330,.7],tail:[30,840,.8]},
 dog:{n:'개',hat:[0,415,.8],eye:[0,481,158],bow:[95,335,.72],tail:[45,840,.7]},
 pig:{n:'돼지',hat:[0,415,.78],eye:[-2,477,166],bow:[95,335,.72],tail:[60,835,.5]},
 girl:{n:'사람',hat:[0,440,1],eye:[0,488,144],bow:[128,352,.74]},
 girl2:{n:'사람 2',hat:[0,432,.92],eye:[0,486,146],bow:[110,345,.72]}};
// 아이템: [이름, 갈래, 가로 배율, 세로 배율, 위아래 옮기기, 반소매면 1, 색을 못 바꾸면 1, 손을 옮길 거리]. 안경은 셋째가 두 알 사이 거리. 갈래: set은 위아래가 하나인 옷
const IT={beret:['베레모','hat'],bucket:['버킷햇','hat'],cap:['야구 모자','hat'],bow:['리본 핀','hat'],
 glasses:['동그란 안경','face'],square:['네모 안경','face',208],cateye:['고양이 눈 안경','face',196],heart:['하트 안경','face',208],star:['별 안경','face',212],flower:['꽃 안경','face',202],sunglass:['선글라스','face',211],scarf:['목도리','neck',1,1,134],
 tee:['줄무늬 티','top',1.26,.9,-2,1],cardigan:['카디건','top',1.18,1,-2],hoodie:['후드 티','top',1.18,1,-2],sweater:['하트 스웨터','top',1.18,.9,0,0,0,[24,20]],vest:['니트 조끼','top',1.18,.9,0,0,0,[24,20]],shirt:['셔츠','top',1.18,.9,0,0,0,[24,20]],sailor:['세일러 블라우스','top',1.18,.9,0,0,0,[24,20]],varsity:['야구 점퍼','top',1.18,.9,0,0,0,[24,20]],denimjk:['청재킷','top',1.18,.9,0,0,0,[24,20]],puffer:['패딩','top',1.18,.9,0,0,0,[24,20]],
 utop1:['하복 윗옷','top',1.15,.84,12,1,1],utop2:['동복 재킷','top',1,.86,12,0,1,[2,24]],uskirt1:['하복 치마','skirt',1,.86,10,0,1],uskirt2:['동복 치마','skirt',1,.86,10,0,1],
 skirt:['주름치마','skirt',1.32,1.05,-4],check:['체크치마','skirt',1.15,.92,0],tier:['층층 치마','skirt',1.15,.92,0],denimskirt:['청치마','skirt',1.15,.92,0],tutu:['튀튀','skirt',1.15,.92,0],
 jeans:['청바지','pants',1.1,.82,14],shorts:['반바지','pants',1.02,.95,14],jogger:['조거 바지','pants',1.05,.82,14],wide:['통바지','pants',1.05,.84,14],
 dress:['앞치마 원피스','set',1.1,1.02,-2],summer:['꽃무늬 원피스','set',1.1,1.02,-2,1],gown:['공주 드레스','set',1.1,1.02,-2],hanbok:['치마 한복','set',1.1,1,-2],hanbok2:['바지 한복','set',1.12,.91,0],overall:['멜빵바지','set',1.12,.91,0],pajama:['별 잠옷','set',1.12,.91,0],onesie:['동물 잠옷','set',1.12,.91,8],raincoat:['비옷','set',1.1,1.02,-2],space:['우주복','set',1.12,.91,0],
 strap:['구두','shoes',1.36,1.2,0],boots:['장화','shoes',1.42,1.2,0],sneakers:['운동화','shoes',1.34,1.2,0]};
const TAB=[['hat','🎩 모자·리본'],['face','👓 안경'],['neck','🧣 목도리'],['top','👕 윗옷'],['skirt','🩰 치마'],['pants','👖 바지'],['set','👗 한 벌 옷'],['uni','🏫 교복'],['shoes','👟 신발']];
const COL=[['빨강','#e2504c'],['주황','#f39a3f'],['노랑','#f7cf4a'],['초록','#6bb35a'],['민트','#7fd6bb'],['하늘','#6cb0f0'],['남색','#46518f'],['보라','#a98be0'],['분홍','#f59ab5'],['갈색','#9b6a49'],['검정','#4d4a52'],['하양','#f6f1e6']];
// 함께 입을 수 없는 갈래: 고르면 저절로 벗어요
const OFF={set:['top','skirt','pants'],top:['set'],skirt:['set','pants'],pants:['set','skirt'],};
const puton=(t,v)=>{(OFF[t]||[]).forEach(k=>delete wear[k]);wear[t]=v};

const load=d=>new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.src='data:image/webp;base64,'+d});
const mk=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const memo={};
const UNI=[['하복','utop1','uskirt1'],['동복','utop2','uskirt2']];
// 파란색으로 그린 부분만 고른 색으로 바꿔요. 단추, 레이스, 테두리는 그대로 남아요
function dye(k,c){
  const id=k+c;if(memo[id])return memo[id];
  const im=P.item[k].img,v=mk(im.width,im.height),x=v.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);if(IT[k][6])return memo[id]=v;
  const d=x.getImageData(0,0,v.width,v.height),a=d.data,t=[1,3,5].map(i=>parseInt(COL[c][1].substr(i,2),16));
  for(let i=0;i<a.length;i+=4){
    if(!a[i+3])continue;const r=a[i],g=a[i+1],b=a[i+2],m=Math.min(1,Math.max(0,(b-r-8)/62));if(!m)continue;
    const s=(r*.3+g*.5+b*.2)/138,base=Math.min(r,g,b)*.9;
    for(let j=0;j<3;j++){const n=s<=1?t[j]*(.12+.88*s):t[j]+(255-t[j])*Math.min(1,(s-1)*1.1);a[i+j]=n*m+(1-m)*Math.min(a[i+j],base+30)}
  }
  x.putImageData(d,0,0);return memo[id]=v;
}
const W=500,H=820,Y0=130,M=34;
// 윗옷 밑단의 너비와 높이
const hems={};
function hem(k){
  if(hems[k])return hems[k];
  const q=P.item[k],[,,sx,sy,dy]=IT[k],v=mk(q.w,q.h),x=v.getContext('2d',{willReadFrequently:true});x.drawImage(q.img,0,0);
  const a=x.getImageData(0,Math.round(q.h*.93),q.w,1).data,c=Math.round(-q.x);let l=c,g=c;while(l>0&&a[l*4-1]>60)l--;while(g<q.w-1&&a[g*4+7]>60)g++;
  return hems[k]={y:Math.round(q.y+dy+q.h*sy),w:(g-l)*sx};
}
// 치마와 바지: 윗옷과 함께 입으면 밑단 너비에서 시작해 아래로 퍼지게 한 줄씩 너비를 맞춰요
function bottom(x,k,im,top){
  const q=P.item[k],[,s,sx,sy,dy]=IT[k],h=Math.round(q.h*sy),y0=Math.round(q.y+dy);
  if(!top){x.drawImage(im,q.x*sx,y0,q.w*sx,h);return}
  const e=hem(top),v=mk(q.w,h),z=v.getContext('2d',{willReadFrequently:true});z.drawImage(im,0,0,q.w,h);
  const d=z.getImageData(0,0,q.w,h).data,wide=r=>{let l=0,g=q.w-1;while(l<g&&d[(r*q.w+l)*4+3]<60)l++;while(g>l&&d[(r*q.w+g)*4+3]<60)g--;return Math.max(1,(g-l)*sx)};
  const H=Math.max(1,Math.min(h-2,e.y-4-y0)),W0=Math.max(196,e.w-5),a=W0/wide(H),end=s==='skirt'?Math.min(1,300/(q.w*sx)):1;
  for(let r=0;r<h;r++){
    const u=Math.max(0,(r-H)/(h-H)),c=r<=H?Math.min(a,(W0-6)/wide(r)):a+(Math.max(end,Math.min(a,1))-a)*u*(2-u);
    x.drawImage(v,0,r,q.w,1,-q.w*sx*c/2,y0+r,q.w*sx*c,1);
  }
}
function render(c,out,wr=wear,s=1){
  if(CH[c].only)wr=Object.fromEntries(Object.entries(wr).filter(([k])=>CH[c].only.includes(k)));
  const v=mk(Math.round((W+2*M)*s),Math.round((H+M)*s)),x=v.getContext('2d'),C=CH[c],L=P.char[c],T=wr.set||wr.top,B=wr.skirt||wr.pants;x.scale(s,s);x.translate(M+W/2,M/2-Y0);
  const lay=(k,dx=0,dy=0)=>x.drawImage(L[k].img,-L[k].img.width/2+dx,Y0+dy);
  if(C.tail){const t=P.tail[c],[a,b]=C.tail,z=Math.min(C.tail[2],(W/2+M-6-a)/t.w);x.drawImage(t.img,a,b-t.h*z,t.w*z,t.h*z)}
  const put=(k,col)=>{const p=P.item[k],[,s,sx=1,sy=1,dy=0]=IT[k],im=dye(k,col);
    if(s==='shoes'){const h=p.h*sy;x.drawImage(im,-p.w*sx/2,937-h,p.w*sx,h)}
    else if(k==='bow'){const[a,b,z]=C.bow;x.drawImage(im,a-p.w*z/2,b-p.h*z/2,p.w*z,p.h*z)}
    else if(s==='hat'){const[a,b,z]=C.hat;x.drawImage(im,a-p.w*z/2,b-p.h*z,p.w*z,p.h*z)}
    else if(s==='face'){const[a,b,e]=C.eye,z=e/(IT[k][2]||159);x.drawImage(im,a-p.w*z/2,b-p.h*z/2,p.w*z,p.h*z)}
    else x.drawImage(im,p.x*sx,p.y+dy,p.w*sx,p.h*sy)};
  const long=T&&!IT[T[0]][5];lay(long?'torso':'body');
  if(wr.shoes)put(...wr.shoes);
  if(B)bottom(x,B[0],dye(...B),T&&T[0]);
  if(long)[-1,1].forEach(s=>{x.save();x.beginPath();x.rect(s<0?-W:0,0,W,2000);x.clip();const h=IT[T[0]][7]||[13,16];lay('hands',s*h[0],h[1]);x.restore()});else lay('hands');
  if(T)put(...T);if(wr.neck)put(...wr.neck);lay('head');if(wr.face)put(...wr.face);if(wr.hat)put(...wr.hat);
  // 스티커처럼 크림색 테두리를 둘러요
  const o=mk(v.width,v.height),y=o.getContext('2d');const st=s<1?12:24,ow=Math.max(2.5,8*s);for(let i=0;i<st;i++)y.drawImage(v,Math.cos(i*2*Math.PI/st)*ow,Math.sin(i*2*Math.PI/st)*ow);
  y.globalCompositeOperation='source-in';y.fillStyle='#fff9ea';y.fillRect(0,0,o.width,o.height);y.globalCompositeOperation='source-over';y.drawImage(v,0,0);
  if(out){out.width=o.width;out.height=o.height;out.getContext('2d').drawImage(o,0,0)}return o;
}

// 서버에서 받은 꾸미기를 확인해요: 없는 캐릭터·아이템·색은 버려요
function cleanLook(o){
  const chr=o&&CH[o.chr]?o.chr:'rabbit',w={};
  const src=o&&o.wear&&typeof o.wear==='object'?o.wear:{};
  for(const t in src){const v=src[t];if(!Array.isArray(v)||!IT[v[0]])continue;const k=v[0],s=IT[k][1],c=+v[1];if(s!==t||!(c>=0&&c<COL.length))continue;w[t]=[k,c|0]}
  if(w.set){delete w.top;delete w.skirt;delete w.pants}if(w.skirt)delete w.pants;
  return {chr,wear:w};
}
async function loadParts(url){
  const r=await fetch(url);if(!r.ok)throw new Error('parts '+r.status);P=await r.json();
  const j=[];for(const c in P.char)for(const k in P.char[c])j.push(load(P.char[c][k]).then(i=>P.char[c][k]={img:i}));
  for(const k in P.tail)j.push(load(P.tail[k].d).then(i=>{P.tail[k].img=i;delete P.tail[k].d}));
  for(const k in P.item)j.push(load(P.item[k].d).then(i=>{P.item[k].img=i;delete P.item[k].d}));
  await Promise.all(j);
}
