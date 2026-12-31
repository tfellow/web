/* MY Planet 2.0 · 옷 입히기 엔진 (Claude)
 * 그림 조각은 parts2.json: char.girl / char.boy = { w, h, body(같은 몸 1장), heads(얼굴·머리카락, 여자 10 · 남자 8) },
 *   item.girl / item.boy = { 옷 이름: { s: 칸, x, y, d: 그림, e: 지우개(맨몸에서 지울 곳), z: 그림이 몇 배로 큰지(넥타이 3배), f: 1이면 색이 정해진 옷(교복), o: 때에 따라 덮는 그림, t: 1이면 정수리에 서는 머리핀, p: 학생증의 사진 칸 [x,y,너비,높이], h·n: 후드티의 모자 그림과 모자 아랫선 } }.
 * 옷은 파란색으로 그려 두고 dye()가 고른 색으로 바꿔요. 크림색 단추·줄무늬, 금색 단추는 그대로 남아요.
 * 그림 원본과 자르는 스크립트: ★Claude★/MY Planet/2.0 작업 (cut_chars.py, cut_items_fast.py, page3.html).
 * 2026-12-22: 머리 색(hair 칸, 11가지)도 바꿀 수 있어요. 몸은 맨발이고 양말(socks)·신발(shoes)을 따로 입어요. 애완동물은 parts2.json pet 에 (색 바꾸기 없음).
 * 저장 모양: { chr: "g0"(여자 0번 머리) | "b7"(남자 7번 = 선생님), wear: { top: ["hoodie", 3], socks: ["crew", 3], pet: ["cat", 0], ... } }
 */
let P=null;
const GN={g:'girl',b:'boy'};
const HN={girl:['긴 생머리','단발','포니테일','숏컷','반묶음 웨이브','땋은 머리','앞머리 단발','똥머리','선생님 (웨이브)','선생님 (올림머리)'],
  boy:['투블럭','쉼표 머리','짧은 머리','곱슬 파마','가르마 앞머리','덥수룩 머리','올린 머리','선생님']};
const CH={};
for(const p in GN)HN[GN[p]].forEach((n,h)=>CH[p+h]={n,g:GN[p],h});
const NM={girl:{hoodie:'후드티',cardigan:'카디건',blouse:'블라우스',sweat:'맨투맨',denimjk:'청재킷',puffer:'패딩',stripe:'줄무늬 티',vest:'니트 조끼',pleats:'주름치마',longskirt:'롱스커트',jeans:'와이드 청바지',jogger:'트레이닝 바지',pantsuit:'바지 정장',tweed:'트위드 정장',office:'오피스 원피스',trench:'트렌치코트',shirtdress:'셔츠 원피스',pinafore:'멜빵 원피스',hanbok:'한복',knitdress:'니트 원피스',win:'우리 학교 동복',sum:'우리 학교 하복',gymwin:'겨울 체육복',gymsum:'여름 체육복',saemaul:'새마을 유니폼',wintop:'우리 학교 동복 상의',winvest:'우리 학교 교복 조끼',winbot:'우리 학교 동복 치마',sumtop:'우리 학교 하복 상의',sumbot:'우리 학교 하복 치마',gwtop:'겨울 체육복 상의',gwbot:'겨울 체육복 하의',gstop:'여름 체육복 상의',gsbot:'여름 체육복 하의',ballgown:'공주 드레스',evening:'이브닝 드레스',party:'파티 드레스',lace:'레이스 드레스',star:'별빛 드레스',flower:'꽃 드레스',velvet:'벨벳 드레스',royal:'로열 드레스',dangui:'당의 한복',saekdong:'색동 한복',flowerhb:'꽃자수 한복',baeja:'털배자 한복',dailyhb:'생활한복',wonsam:'궁중 원삼',blazer:'교복 재킷',summer:'하복 블라우스',check:'체크 치마',slacks:'와이드 슬랙스',crew:'양말',knee:'무릎 양말',ankle:'발목 양말',stripesock:'줄무늬 양말',tights:'타이츠',sneakers:'운동화',loafers:'로퍼',boots:'앵클 부츠',mary:'메리제인',hightop:'하이탑',sandal:'샌들',slipper:'슬리퍼',kkotsin:'꽃신',danghye:'당혜',gomusin:'고무신',furshoe:'털 꽃신',pumps:'정장 구두',ribbonflat:'리본 플랫 슈즈',strap:'스트랩 구두',oxford:'옥스퍼드 구두',indoor:'학생용 실내화',clog:'구멍 실내화',idcard:'학생증',dcoat:'더블코트',duffle:'떡볶이 코트',gvest:'할머니 조끼',lpad:'롱패딩',lcoat:'롱코트',snap:'똑딱핀',bobby:'실핀',ribbonpin:'리본 핀',checkbow:'체크 리본 핀',heartpin:'하트 핀',starpin:'별 핀',flowerpin:'꽃 핀',butterfly:'나비 핀',pearl:'진주 핀',claw:'집게핀',bearpin:'곰돌이 핀',snowpin:'눈꽃 핀',cherry:'체리 핀',berry:'딸기 핀',tangerine:'귤 핀',clover:'네잎클로버 핀',rainbow:'무지개 핀',sprout:'새싹 핀',beret:'베레모',bucket:'버킷햇',cap:'야구 모자',beanie:'비니',round:'동그란 안경',square:'네모 안경',sunglass:'선글라스',cateye:'캣아이 안경',halfrim:'반테 안경',heart:'하트 선글라스',scarf:'목도리',strawhat:'밀짚모자',fedora:'중절모',newsboy:'빵모자',visor:'선캡',pompom:'방울 털모자',trapper:'귀마개 털모자',sailor:'마린 모자',earmuffs:'귀마개',crown:'왕관',flowercrown:'꽃 화관',bunny:'토끼 귀 머리띠',catear:'고양이 귀 머리띠',santa:'산타 모자',gradcap:'학사모',witch:'마법사 모자',partyhat:'파티 모자',gat:'갓',bokgeon:'복건',ikseon:'익선관',jokduri:'족두리',ayam:'아얌',baetssi:'배씨댕기 머리띠',ribbonband:'리본 머리띠',headscarf:'두건',checkmuf:'체크 목도리',stripemuf:'줄무늬 목도리',snood:'넥워머',furmuf:'털 목도리',silk:'실크 스카프',neckerchief:'삼각 스카프',cable:'긴 꽈배기 목도리',shawl:'숄',denimskirt:'청치마',tiered:'티어드 스커트',tutu:'튤 스커트',button:'단추 플레어스커트',sailorskirt:'마린 주름치마',bowskirt:'리본 스커트',denimshorts:'청 반바지',culottes:'치마바지',flare:'나팔 청바지',widebelt:'와이드 슬랙스',overall:'카고 청바지',tullelong:'롱 튤 스커트'},
  boy:{hoodie:'후드티',sweat:'맨투맨',shirt:'셔츠',dshirt:'와이셔츠',checkl:'체크 셔츠(긴팔)',checks:'체크 셔츠(반팔)',vest:'니트 조끼',denimjk:'청재킷',puffer:'패딩',varsity:'야구 점퍼',blazer:'교복 재킷',summer:'하복 셔츠',track:'트레이닝 재킷',jeans:'청바지',slacks:'슬랙스',jogger:'트레이닝 바지',cargo:'카고 바지',hanbok:'한복',tie:'넥타이',bowtie:'나비넥타이',suitjk:'정장 재킷',suitopen:'열린 정장 재킷',suitvest:'정장 조끼',cardi:'카디건',win:'우리 학교 동복',sum:'우리 학교 하복',gymwin:'겨울 체육복',gymsum:'여름 체육복',saemaul:'새마을 유니폼',wintop:'우리 학교 동복 상의',winvest:'우리 학교 교복 조끼',winbot:'우리 학교 동복 바지',sumtop:'우리 학교 하복 상의',sumbot:'우리 학교 하복 바지',gwtop:'겨울 체육복 상의',gwbot:'겨울 체육복 하의',gstop:'여름 체육복 상의',gsbot:'여름 체육복 하의',three:'스리피스 정장',double:'더블 정장',tux:'턱시도',checksuit:'체크 정장',turtle:'터틀넥 정장',longcoat:'롱코트 정장',tailcoat:'연미복',prince:'왕자 예복',dopo:'선비 도포',gonryong:'곤룡포',kwaeja:'쾌자 한복',cheollik:'무관 철릭',magoja:'마고자 한복',dailyhb:'생활한복',crew:'양말',ankle:'발목 양말',stripesock:'줄무늬 양말',sneakers:'운동화',loafers:'로퍼',dress:'구두',boots:'워커',hightop:'하이탑',runner:'러닝화',sandal:'샌들',rainboots:'장화',slipper:'슬리퍼',taesahye:'태사혜',mokhwa:'목화(긴 신)',gomusin:'고무신',jipsin:'짚신',wingtip:'윙팁 구두',monk:'버클 구두',chelsea:'첼시 부츠',tassel:'태슬 로퍼',indoor:'학생용 실내화',clog:'구멍 실내화',idcard:'학생증',dcoat:'더블코트',duffle:'떡볶이 코트',gvest:'할머니 조끼',lpad:'롱패딩',lcoat:'롱코트',snap:'똑딱핀',bobby:'실핀',ribbonpin:'리본 핀',checkbow:'체크 리본 핀',heartpin:'하트 핀',starpin:'별 핀',flowerpin:'꽃 핀',butterfly:'나비 핀',pearl:'진주 핀',claw:'집게핀',bearpin:'곰돌이 핀',snowpin:'눈꽃 핀',cherry:'체리 핀',berry:'딸기 핀',tangerine:'귤 핀',clover:'네잎클로버 핀',rainbow:'무지개 핀',sprout:'새싹 핀',cap:'야구 모자',beanie:'비니',bucket:'버킷햇',phones:'헤드폰',round:'동그란 안경',square:'네모 안경',sunglass:'선글라스',cateye:'캣아이 안경',halfrim:'반테 안경',heart:'하트 선글라스',scarf:'목도리',strawhat:'밀짚모자',fedora:'중절모',newsboy:'빵모자',visor:'선캡',pompom:'방울 털모자',trapper:'귀마개 털모자',sailor:'마린 모자',earmuffs:'귀마개',crown:'왕관',flowercrown:'꽃 화관',bunny:'토끼 귀 머리띠',catear:'고양이 귀 머리띠',santa:'산타 모자',gradcap:'학사모',witch:'마법사 모자',partyhat:'파티 모자',gat:'갓',bokgeon:'복건',ikseon:'익선관',jokduri:'족두리',ayam:'아얌',baetssi:'배씨댕기 머리띠',ribbonband:'리본 머리띠',headscarf:'두건',checkmuf:'체크 목도리',stripemuf:'줄무늬 목도리',snood:'넥워머',furmuf:'털 목도리',silk:'실크 스카프',neckerchief:'삼각 스카프',cable:'긴 꽈배기 목도리',shawl:'숄',widejeans:'와이드 청바지',checkpants:'체크 바지',corduroy:'코듀로이 바지',sidestripe:'줄무늬 트레이닝 바지',denimshorts:'청 반바지',cargoshorts:'카고 반바지',basket:'농구 반바지',chino:'면 반바지',checkshorts:'체크 반바지',sweatshorts:'트레이닝 반바지',beach:'여름 반바지',linen:'줄무늬 반바지'}};
const TAB=[['top','👕 윗옷'],['bottom','👖 아래옷'],['one','👗 한 벌 옷'],['tie','👔 넥타이'],['outer','🧥 겉옷'],['socks','🧦 양말'],['shoes','👟 신발'],['hat','🧢 모자'],['pin','🎀 머리핀'],['face','👓 안경'],['neck','🧣 목도리'],['card','🪪 학생증'],['hair','💇 머리 색'],['pet','🐾 애완동물']];
// 애완동물: 이름, 그림 높이(캐릭터 키 990 기준)
// 머리 색: 이름, 색 (원래 머리의 밝고 어두운 결은 그대로 두고 색만 바꿔요)
const HAIR={black:['검정','#3b302c'],dark:['흑갈색','#553828'],brown:['갈색','#82522d'],light:['밝은 갈색','#b07a44'],blond:['금발','#e2b864'],silver:['은발','#c8c8d4'],red:['빨강','#a8352f'],pink:['분홍','#e88fab'],purple:['보라','#8f6cc6'],blue:['파랑','#4b70c2'],mint:['민트','#5fbca8']};
const PET={cat:['치즈 고양이',150],tuxcat:['턱시도 고양이',155],puppy:['강아지',150],poodle:['푸들',150],rabbit:['토끼',130],hamster:['햄스터',72],hedgehog:['고슴도치',72],turtle:['거북이',66]};
// 캔버스 양옆 여백 (오른쪽 발 옆에 애완동물이 앉아요)
const PAD=50;
// 캔버스 위쪽 여백: 높은 모자가 들어갈 자리예요. 어떤 모자를 써도 캐릭터 크기와 자리가 똑같아요
const TOP=52;
// 머리 위를 덮지 않는 모자(띠·왕관·귀마개 등). 나머지 모자는 모자 위로 나온 머리카락을 지워요
const OPEN=['visor','earmuffs','phones','flowercrown','crown','bunny','catear','partyhat','jokduri','baetssi','ribbonband'];
// 그리는 순서 (뒤에 있을수록 위에 보여요)
const ORDER=['socks','shoes','bottom','one','top','tie','outer','card','HEAD','neck','face','hat','pin'];
// 캐릭터마다 두 눈의 한가운데 (안경을 눈에 맞춰 씌워요)
const EYE={g0:[181,114],g1:[180.5,115],g2:[180.5,115],g3:[180.5,115],g4:[182.5,121],g5:[182,121],g6:[181,121],g7:[181,122],g8:[181,113],g9:[181,113],b0:[181,107],b1:[181,107],b2:[181,107.5],b3:[180,107],b4:[181.5,105.5],b5:[181,105.5],b6:[180.5,106],b7:[182,105]};
// 머리핀을 꽂는 자리 [옆머리 x, y, 정수리 x, y]. 모자를 쓰면 모자 위에 꽂아요. 새싹 핀(그림에 t:1)만 정수리에 서고, 모자와 함께 쓰지 않아요
const PIN={g0:[214,73,181,35],g1:[212,72,181,35],g2:[208,61,172,42],g3:[212,70,181,33],g4:[217,69,181,33],g5:[213,71,181,37],g6:[214,72,181,36],g7:[208,63,181,15],g8:[211,64,181,33],g9:[207,62,181,33],b0:[211,62,182,31],b1:[216,55,180,29],b2:[209,55,180,31],b3:[213,60,181,30],b4:[211,64,181,31],b5:[213,62,181,27],b6:[207,50,181,30],b7:[209,56,181,29]};
const topPin=(g,k)=>!!(P.item[g][k]&&P.item[g][k].t);
// 함께 입을 수 없는 칸: 고르면 저절로 벗어요
const OFF={one:['top','bottom','tie','outer'],top:['one'],bottom:['one'],tie:['one'],outer:['one']};
// 윗옷 가운데 재킷·패딩처럼 걸치는 옷: 겉옷과 겹쳐 입을 수 없고, 앞이 잠긴 옷과 깃 없는 옷(NOTIE)에는 넥타이도 못 매요
const JACKET=['denimjk','puffer','varsity','blazer','track','wintop','gwtop'],NOTIE=['puffer','varsity','blazer','track','hoodie','sweat','denimjk','saemaul','wintop','winvest','sumtop','gwtop','gstop'];
// 넥타이를 매기 좋은 깃 있는 윗옷 (넥타이를 고르면 이 가운데 가진 옷을 함께 입혀요)
const COLLAR=['dshirt','shirt','summer','checkl','checks','vest'];
// 소매가 긴 겉옷: 안에 입은 옷이 소매·어깨 밖으로 나오지 않게 가려요
const SLEEVED=['suitjk','suitopen','cardi','dcoat','duffle','lpad','lcoat'];
// 한 벌 옷(교복, 원피스)이나 재킷 위에도 걸칠 수 있는 겉옷
const COAT=['dcoat','duffle','gvest','lpad','lcoat'],LONG=['dcoat','lpad','lcoat'],coat=w=>!!w.outer&&COAT.includes(w.outer[0]);
// 소매가 아주 넓은 옷: 짧은 떡볶이 코트 안에는 못 입어요
const WIDE=['wonsam','dopo','gonryong'];
const ROBE=['dopo','gonryong','kwaeja','cheollik'];
const COL=[['남색','#3e4a7a'],['하늘','#7fb0e0'],['크림','#efe6d2'],['하양','#f7f5f0'],['회색','#8d9098'],['검정','#3a3940'],['빨강','#b9473f'],['카멜','#c08a55'],['노랑','#e6c35c'],['올리브','#7e8551'],['민트','#8ec8b4'],['분홍','#e6a1b3'],['보라','#9a87c8'],['갈색','#78553f']];
// 처음 고를 때의 색
const DEF={lpad:5,lcoat:7,snap:6,bobby:8,ribbonpin:6,checkbow:0,heartpin:11,starpin:8,flowerpin:3,butterfly:1,claw:2,bearpin:13,snowpin:1,indoor:3,clog:3,idcard:0,dcoat:7,duffle:2,gvest:12,pantsuit:0,tweed:2,office:12,trench:7,hoodie:0,cardigan:6,blouse:3,sweat:4,denimjk:1,puffer:5,stripe:0,vest:0,pleats:4,longskirt:9,jeans:1,jogger:5,shirtdress:1,pinafore:0,hanbok:11,knitdress:2,blazer:0,summer:3,check:4,slacks:5,loafers:5,boots:13,mary:5,hightop:3,beret:6,bucket:2,cap:0,beanie:8,round:7,square:5,sunglass:5,cateye:6,halfrim:5,heart:11,scarf:6,shirt:3,varsity:0,cargo:9,dshirt:3,checkl:0,checks:1,slipper:4,tie:6,bowtie:6,suitjk:0,suitopen:4,cardi:7,suitvest:4,track:0,dress:5,phones:5,crew:3,knee:0,ankle:3,stripesock:0,tights:5,sneakers:3,sandal:7,runner:4,rainboots:8,three:0,double:4,tux:5,checksuit:13,turtle:7,longcoat:5,tailcoat:5,prince:3,ballgown:11,evening:6,party:12,lace:1,star:0,flower:10,velvet:13,royal:3,dangui:10,saekdong:6,flowerhb:11,baeja:12,dailyhb:0,wonsam:9,dopo:1,gonryong:6,kwaeja:0,cheollik:6,magoja:9,kkotsin:11,danghye:6,gomusin:3,furshoe:12,pumps:5,ribbonflat:2,strap:6,oxford:13,taesahye:5,mokhwa:5,jipsin:7,wingtip:13,monk:5,chelsea:7,tassel:13,strawhat:6,fedora:13,newsboy:7,visor:3,pompom:6,trapper:13,sailor:0,earmuffs:11,bunny:11,catear:5,santa:6,gradcap:5,witch:12,partyhat:8,bokgeon:0,ayam:6,baetssi:6,ribbonband:11,headscarf:6,checkmuf:6,stripemuf:0,snood:4,furmuf:2,silk:1,neckerchief:6,cable:2,shawl:7,denimskirt:1,tiered:2,tutu:11,button:7,sailorskirt:0,bowskirt:6,denimshorts:1,culottes:2,flare:0,widebelt:5,overall:1,tullelong:12,widejeans:0,checkpants:4,corduroy:13,sidestripe:5,cargoshorts:9,basket:6,chino:7,checkshorts:0,sweatshorts:4,beach:1,linen:3};
// 기본 아바타 (2026-12-31 선생님 결정): 단발머리에 우리 학교 교복 조끼(교표)와 동복 치마. 아바타를 만들지 않은 학생은 어느 앱에서나 이 모습이고, MY Planet 의 처음 모습도 이거예요.
// 얼굴만 보여 주는 assets/mv-face.js 의 BASIC 과 늘 같게 고쳐요. 기본 옷(공짜)으로만 입혀요. 상점이 열려 있으면 가진 옷만 저장되기 때문이에요
const DEFAULT_LOOK={chr:'g1',wear:{top:['winvest',0],bottom:['winbot',0],socks:['crew',3],shoes:['loafers',5]}};
const puton=(t,v)=>{(OFF[t]||[]).forEach(k=>{if(!(t==='outer'?COAT.includes(v[0]):k==='outer'&&coat(wear)))delete wear[k]});wear[t]=v;noClash(wear,t)};
// 겹쳐 입을 수 없는 옷 정리: 방금 고른 칸(t)을 남기고, 저장된 꾸미기를 읽을 때는 겉옷과 윗옷을 남겨요
function noClash(w,t){
  if(w.one)for(const k of OFF.one)if(k!=='outer'||!coat(w))delete w[k];
  if(w.one&&w.outer&&w.outer[0]==='duffle'&&WIDE.includes(w.one[0]))delete w[t==='one'?'outer':'one'];
  const has=l=>w.top&&l.includes(w.top[0]);
  if(w.outer&&!coat(w)&&has(JACKET))delete w[t==='top'?'outer':'top'];
  if(w.tie&&has(NOTIE))delete w[t==='tie'?'top':'tie'];
  if(w.hat&&w.pin&&(topPin('girl',w.pin[0])||topPin('boy',w.pin[0])))delete w[t==='pin'?'hat':'pin'];
  return w;
}
const itemsOf=(g,slot)=>slot==='hair'?Object.keys(HAIR):slot==='pet'?Object.keys(PET).filter(k=>P.pet[k]):Object.keys(P.item[g]).filter(k=>P.item[g][k].s===slot).sort((a,b)=>['one','top','bottom'].includes(slot)?(P.item[g][b].f||0)-(P.item[g][a].f||0):0);
// 색이 정해진 옷(교복)은 색을 바꿀 수 없어요
const fixed=(g,k)=>!!(P.item[g][k]&&P.item[g][k].f);
// 고른 옷(또는 애완동물)의 그림: 애완동물은 색을 바꾸지 않아요
const look=(g,slot,k,c)=>slot==='pet'?P.pet[k].img:dye(g,k,c);

const loadImg=d=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=d});
const mk=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const memo={};
// 파란색으로 그린 부분만 고른 색으로 바꿔요
// o 가 'o'나 'h'이면 덮는 그림(it.o)이나 후드 모자(it.h)를 물들여요
function dye(g,k,c,o){
  if(P.item[g][k].f)return P.item[g][k].img;
  const id=g+k+c+(o?'+'+o:'');if(memo[id])return memo[id];
  const im=(o?P.item[g][k][o]:P.item[g][k]).img,v=mk(im.width,im.height),x=v.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);
  const d=x.getImageData(0,0,v.width,v.height),a=d.data,t=[1,3,5].map(i=>parseInt(COL[c][1].substr(i,2),16));
  for(let i=0;i<a.length;i+=4){
    if(!a[i+3])continue;const r=a[i],gg=a[i+1],b=a[i+2],m=Math.min(1,Math.max(0,(b-r-10)/60));if(!m)continue;
    const s=(r*.3+gg*.5+b*.2)/138,base=Math.min(r,gg,b)*.9;
    for(let j=0;j<3;j++){const n=s<=1?t[j]*(.1+.9*s):t[j]+(255-t[j])*Math.min(1,(s-1)*1.1);a[i+j]=n*m+(1-m)*Math.min(a[i+j],base+30)}
  }
  x.putImageData(d,0,0);return memo[id]=v;
}
// 캐릭터 c(예: "g0")에 옷 wr을 입혀 그려요. out이 있으면 거기에 그려요
// 머리 색 바꾸기: 머리카락 부분(hair 그림)만 골라 밝기 결을 살려 새 색을 입혀요
const hairMemo={};
function hairHead(c,k){
  const key=c+'/'+k;if(hairMemo[key])return hairMemo[key];
  const ch=CH[c],C=P.char[ch.g],H=C.hair&&C.hair[ch.h],head=C.heads[ch.h].img;
  const v=mk(C.w,C.h),x=v.getContext('2d');x.drawImage(head,0,0);
  if(!H||!H.img)return hairMemo[key]=v;
  const w=H.img.width,h=H.img.height,m=mk(w,h),mx=m.getContext('2d');mx.drawImage(H.img,0,0);
  const M=mx.getImageData(0,0,w,h).data,D=x.getImageData(H.x,H.y,w,h),d=D.data,T=HAIR[k][1].match(/\w\w/g).map(n=>parseInt(n,16));
  for(let i=0;i<d.length;i+=4){const a=M[i]/255;if(!a)continue;
    const f=(.3*d[i]+.59*d[i+1]+.11*d[i+2])/H.b;
    for(let j=0;j<3;j++){const t=T[j],o=f<=1?t*f:t+(255-t)*Math.min(1,(f-1)*.32);d[i+j]=d[i+j]*(1-a)+Math.min(255,o)*a}}
  x.putImageData(D,H.x,H.y);return hairMemo[key]=v;
}
// 겉옷 k 를 입었을 때 안쪽 옷(top)과 맨몸(body)이 보여도 되는 곳. 겉옷에 덮인 곳과 앞섶(가운데)만 남겨요
const coverMemo={};
function cover(g,k){
  if(coverMemo[g+k])return coverMemo[g+k];
  const C=P.char[g],it=P.item[g][k],W=C.w,H=C.h,o=mk(W,H),q=o.getContext('2d',{willReadFrequently:true}),zz=it.z||1;q.drawImage(it.img,it.x,it.y,it.img.width/zz,it.img.height/zz);
  const A=q.getImageData(0,0,W,H).data,on=(x,y)=>A[(y*W+x)*4+3]>230,last=[];let hem=0;
  for(let x=0;x<W;x++){last[x]=-1;for(let y=0;y<H;y++)if(on(x,y))last[x]=y;if(Math.abs(x-C.cx)<50)hem=Math.max(hem,last[x])}
  // 겉옷이 없는 양옆 세로줄은 가장 가까운 소매 끝을 따라요
  const l=last.findIndex(v=>v>=0),r=W-1-[...last].reverse().findIndex(v=>v>=0);
  const make=ok=>{const m=mk(W,H),z=m.getContext('2d'),D=z.createImageData(W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(on(x,y)||ok(x,y,Math.abs(x-C.cx)))D.data[(y*W+x)*4+3]=255;z.putImageData(D,0,0);return m};
  // 긴 코트의 밑단(세로줄마다). 코트보다 넓은 치마는 밑단 모서리에서 비스듬히 퍼져 나와요
  const long=LONG.includes(k),a=last.findIndex(v=>v>hem-40),z2=W-1-[...last].reverse().findIndex(v=>v>hem-40),line=x=>x<a?last[a]+(a-x)*1.3:x>z2?last[z2]+(x-z2)*1.3:last[x];
  const sl=Math.max(...last.slice(l,l+30)),sr=Math.max(...last.slice(r-29,r+1));   // 짧은 코트의 소매 끝 높이
  return coverMemo[g+k]={hem,l:a,r:z2,
    top:make((x,y,d)=>d<50&&y<=hem),
    // 긴 코트: 맨몸은 지우개(e)로만 지우고, 아래옷과 한 벌 옷은 코트 밑단 아래로 나온 곳도 보여요
    body:long?null:make((x,y,d)=>d<50||y>last[Math.min(r,Math.max(l,x))]),
    low:long?make((x,y)=>y>line(x)-3):null,one:make((x,y,d)=>d<50&&y<=hem||y>(long?line(x):x<l+20?sl:x>r-20?sr:last[x])-3)};
}
// 모자 k 를 썼을 때 모자 위와 바로 옆으로 나온 머리카락을 지울 곳
const trimMemo={};
function trim(g,k){
  if(trimMemo[g+k])return trimMemo[g+k];
  const W=P.char[g].w,H=220,it=P.item[g][k],z=it.z||1,o=mk(W,H+TOP),q=o.getContext('2d',{willReadFrequently:true});q.drawImage(it.img,it.x,it.y+TOP,it.img.width/z,it.img.height/z);
  const A=q.getImageData(0,0,W,H+TOP).data,f=[];for(let x=0;x<W;x++){f[x]=-1;for(let y=0;y<H+TOP;y++)if(A[(y*W+x)*4+3]>150){f[x]=y;break}
    // 마법사 모자는 휘어진 끝 아래의 빈 곳도 챙 바로 위까지 지워요
    if(k==='witch'&&f[x]>=0){let y=H+TOP-1;while(A[(y*W+x)*4+3]<=150)y--;while(y>0&&A[(y*W+x)*4+3]>150)y--;f[x]=y+1}}
  const l=f.findIndex(v=>v>=0)+3,r=W-4-[...f].reverse().findIndex(v=>v>=0),m=mk(W,H),c=m.getContext('2d'),D=c.createImageData(W,H);
  for(let x=0;x<W;x++){const n=(x<l?f[l]+(l-x)*.8:x>r?f[r]+(x-r)*.8:f[x]<0?-TOP:f[x])+2-TOP;for(let y=0;y<H&&y<n+1;y++)D.data[(y*W+x)*4+3]=255*Math.min(1,Math.max(0,n-y+.5))}
  c.putImageData(D,0,0);return trimMemo[g+k]=m;
}
// 그림 im 에서 m 에 해당하는 곳만 남겨요
function cut(C,im,ix,iy,m,z=1){const v=mk(C.w,C.h),x=v.getContext('2d');x.drawImage(im,ix,iy,im.width/z,im.height/z);x.globalCompositeOperation='destination-in';x.drawImage(m,0,0);return v}
// 숄을 두르면 어깨는 숄 모양을 따라가요: 숄이 가장 넓은 곳까지, 숄 밖으로 나온 옷과 몸을 지워요
const wrapMemo={};
function wrap(g){
  if(wrapMemo[g])return wrapMemo[g];
  const C=P.char[g],it=P.item[g].shawl,z=it.z||1,v=mk(C.w,C.h),x=v.getContext('2d',{willReadFrequently:true});x.drawImage(it.img,it.x,it.y,it.img.width/z,it.img.height/z);
  const D=x.getImageData(0,0,C.w,C.h),A=D.data,e=[],on=(a,y)=>A[(y*C.w+a)*4+3]>150;let Y=0,best=0;
  for(let y=0;y<C.h;y++){let l=0,r=C.w-1;while(l<C.w&&!on(l,y))l++;while(r>0&&!on(r,y))r--;e[y]=[l,r];if(r-l>best){best=r-l;Y=y}}
  // 가장 넓은 곳 바로 아래도 조금 지워요 (반팔 소매 끝)
  const Z=Math.min(C.h-1,Y+16);for(let y=Y+1;y<=Z;y++)e[y]=e[Y];
  const m=x.createImageData(C.w,C.h);
  for(let y=Math.floor(it.y)-30;y<=Z;y++)for(let a=0;a<C.w;a++)if(Math.abs(a-C.cx)>85&&(a<e[y][0]+2||a>e[y][1]-2))m.data[(y*C.w+a)*4+3]=255;
  x.putImageData(m,0,0);return wrapMemo[g]=v;
}
// 학생증: 목줄은 옷 모양 안쪽에만 그리고(목둘레 높이가 옷마다 달라요), 사진 칸에는 그 캐릭터의 증명사진을 넣어요
function idCard(x,c,g,w,it,wr){
  const C=P.char[g],i=dye(g,w[0],w[1]),[X,Y,W,H]=it.p,k=W/150;
  x.save();x.globalCompositeOperation='source-atop';x.drawImage(i,it.x,it.y,i.width/it.z,i.height/it.z);x.globalCompositeOperation='source-over';
  x.beginPath();x.rect(X,Y,W,H);x.clip();x.fillStyle='#dfe8f4';x.fillRect(X,Y,W,H);
  const ox=X-(C.cx-75)*k,oy=Y-24*k,h=wr.hair&&HAIR[wr.hair[0]]?hairHead(c,wr.hair[0]):C.heads[CH[c].h].img;
  for(const m of [C.body.img,h])x.drawImage(m,ox,oy,m.width*k,m.height*k);
  x.restore();
}
// 후드티 위에 겉옷을 입으면 모자와 끈을 겉옷 밖으로 꺼내요: 모자 자리의 겉옷은 빼고 그린 다음, 모자를 위에 다시 그려요
// 롱패딩은 제 모자가 후드보다 넓어서, 후드 모양만큼만 빼고 양옆의 패딩 모자는 남겨요
function hoodTop(im,ix,iy,n,up){
  const v=mk(im.width,im.height),q=v.getContext('2d',{willReadFrequently:true});q.drawImage(im,0,0);const A=q.getImageData(0,0,v.width,v.height).data,o=[];
  for(let x=Math.ceil(n[0][0])+2;x<=n[n.length-1][0]-2;x++){let y=0;while(y<v.height-1&&!(A[(y*v.width+Math.round(x-ix))*4+3]>150))y++;o.push([x,y+iy+2])}
  const m=o.length>>1,pk=l=>l.reduce((a,b)=>b[1]<a[1]?b:a)[0],l=pk(o.slice(0,m)),r=pk(o.slice(m));   // 목이 나오는 가운데는 위까지 비워요
  return o.map(([x,y])=>[x,x>l&&x<r?up:y]);
}
function overHood(x,g,w,it,h,c){
  const i=dye(g,w[0],w[1]),z=it.z||1,n=h.n,r=n[n.length-1];
  const up=w[0]==='lpad'?hoodTop(h.h.img,h.h.x,h.h.y,n,-TOP).reverse():[[r[0],-TOP],[n[0][0],-TOP]];
  x.save();x.beginPath();x.rect(-PAD,-TOP,P.char[g].w+2*PAD,P.char[g].h+TOP);n.concat(up).forEach((p,j)=>j?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.clip('evenodd');
  x.drawImage(i,it.x,it.y,i.width/z,i.height/z);x.restore();x.drawImage(dye(g,'hoodie',c,'h'),h.h.x,h.h.y);
}
function render(c,out,wr=wear,s=1){
  const ch=CH[c]||CH.g0,g=ch.g,C=P.char[g],v=out||mk(1,1);
  v.width=Math.round((C.w+2*PAD)*s);v.height=Math.round((C.h+TOP)*s);
  const x=v.getContext('2d');x.clearRect(0,0,v.width,v.height);x.setTransform(s,0,0,s,PAD*s,TOP*s);
  const ow=wr.outer&&SLEEVED.includes(wr.outer[0])&&P.item[g][wr.outer[0]]?cover(g,wr.outer[0]):null;
  x.imageSmoothingQuality='high';
  x.drawImage(ow&&ow.body?cut(C,C.body.img,0,0,ow.body):C.body.img,0,0);
  // 옷이 맨몸보다 좁은 곳(반바지 옆 등)은 지워요
  x.globalCompositeOperation='destination-out';
  for(const t in wr){const it=t!=='pet'&&P.item[g][wr[t][0]];if(!it||!it.e)continue;
    // 긴 코트를 입으면 안쪽 옷의 지우개는 코트 밑단 아래에만 써요 (손은 맨몸의 손이 보여요)
    const in_=ow&&ow.low&&['top','one','bottom'].includes(t);if(in_){x.save();x.beginPath();x.rect(0,ow.hem-20,C.w,C.h);x.clip()}
    x.drawImage(it.e.img,it.e.x,it.e.y);if(in_)x.restore()}
  x.globalCompositeOperation='source-over';
  for(const L of ORDER){
    if(L==='HEAD'){
      if(wr.neck&&wr.neck[0]==='shawl'&&P.item[g].shawl){x.globalCompositeOperation='destination-out';x.drawImage(wrap(g),0,0);x.globalCompositeOperation='source-over'}
      let i=wr.hair&&HAIR[wr.hair[0]]?hairHead(c,wr.hair[0]):C.heads[ch.h].img;const k=wr.hat&&wr.hat[0];
      if(k&&P.item[g][k]&&!OPEN.includes(k)){const t=mk(C.w,C.h),y=t.getContext('2d');y.drawImage(i,0,0);y.globalCompositeOperation='destination-out';y.drawImage(trim(g,k),0,0);i=t}
      x.drawImage(i,0,0);continue}
    const w=wr[L],it=w&&P.item[g][w[0]];if(!it)continue;
    // 긴 코트보다 아주 조금 긴 치마는 밑단이 지저분하게 삐져나오지 않게 코트 안에 감춰요
    if(ow&&ow.low&&L!=='outer'&&['one','bottom'].includes(L)&&it.y+it.img.height/(it.z||1)<ow.hem+34){if(L==='one')x.drawImage(cut(C,dye(g,w[0],w[1]),it.x,it.y,ow.top,it.z),0,0)}
    else if(L==='top'&&ow)x.drawImage(cut(C,dye(g,w[0],w[1]),it.x,it.y,ow.top,it.z),0,0);
    else if(ow&&(L==='one'||L==='bottom'&&ow.low)){
      // 도포·곤룡포·쾌자·철릭은 롱패딩·롱코트보다 조금만 길어서, 밑단이 코트 옆으로 뾰족하게 나오지 않게 코트 너비만큼만 보여요
      const m=cut(C,dye(g,w[0],w[1]),it.x,it.y,L==='one'?ow.one:ow.low,it.z),q=ow.hem>740&&ROBE.includes(w[0])?ow.l+3:0,W=q?ow.r-3-q:C.w;x.drawImage(m,q,0,W,C.h,q,0,W,C.h)}
    // 앞이 잠긴 겉옷 아래로 넥타이 끝이 나오지 않게 윗부분만 그려요
    else if(L==='tie'&&wr.outer&&['suitjk','suitvest',...COAT].includes(wr.outer[0])){const i=dye(g,w[0],w[1]),z=it.z||1,h=Math.min(i.height/z,330-it.y);x.drawImage(i,0,0,i.width,h*z,it.x,it.y,i.width/z,h)}
    else if(L==='outer'&&wr.top&&P.item[g][wr.top[0]]&&P.item[g][wr.top[0]].h)overHood(x,g,w,it,P.item[g][wr.top[0]],wr.top[1]);
    else if(L==='card')idCard(x,c,g,w,it,wr);
    else if(L==='face'){const i=dye(g,w[0],w[1]),e=EYE[c]||EYE.g0;x.drawImage(i,e[0]+it.x,e[1]+it.y,i.width/it.z,i.height/it.z)}   // x,y는 눈 한가운데부터의 거리
    else if(L==='pin'){const i=dye(g,w[0],w[1]),a=PIN[c]||PIN.g0,o=it.t?2:0;x.drawImage(i,a[o]+it.x,a[o+1]+it.y,i.width/it.z,i.height/it.z)}   // x,y는 꽂는 자리부터의 거리
    else{const i=dye(g,w[0],w[1]),z=it.z||1;x.drawImage(i,it.x,it.y,i.width/z,i.height/z)}
    // 덮는 그림(o): 하복 셔츠에 그려진 넥타이는 다른 넥타이를 매면 가리고, 슬리퍼·샌들의 발가락은 양말을 신으면 양말 색으로 가려요
    // 실내화는 양말이 신발 밖으로 비치는 곳도 지워요
    const se=L==='socks'&&wr.shoes&&['indoor','clog'].includes(wr.shoes[0])&&P.item[g][wr.shoes[0]]&&P.item[g][wr.shoes[0]].e;
    if(se){x.globalCompositeOperation='destination-out';x.drawImage(se.img,se.x,se.y);x.globalCompositeOperation='source-over'}
    const u=it.o&&(L==='top'?wr.tie&&w[1]:L==='shoes'?wr.socks&&wr.socks[1]:undefined);
    if(typeof u==='number')x.drawImage(dye(g,w[0],u,'o'),it.o.x,it.o.y);
  }
  // 애완동물은 오른발 옆 바닥에 앉아요
  const p=wr.pet&&P.pet[wr.pet[0]];
  if(p){const z=PET[wr.pet[0]][1]/p.h,w=p.w*z,h=p.h*z;x.drawImage(p.img,C.cx+150-w/2,972-h,w,h)}
  return v;
}
// 남자↔여자를 바꿀 때: 그쪽에 없는 옷은 벗어요
function fitWear(c,w){
  const g=CH[c].g,o={};
  for(const t in w){const it=P.item[g][w[t][0]];if(it&&it.s===t)o[t]=w[t]}
  if(w.pet)o.pet=w.pet;
  if(w.hair)o.hair=w.hair;
  return noClash(o);
}
// 서버에서 받은 꾸미기를 확인해요: 없는 캐릭터·옷·색은 버려요 (1.0 동물 캐릭터면 처음 모습으로)
function cleanLook(o){
  if(!o||!CH[o.chr])return {chr:DEFAULT_LOOK.chr,wear:JSON.parse(JSON.stringify(DEFAULT_LOOK.wear))};
  const g=CH[o.chr].g,w={},src=o.wear&&typeof o.wear==='object'?o.wear:{};
  for(const t in src){const v=src[t];if(!Array.isArray(v))continue;
    if(t==='pet'){if(P.pet[v[0]]&&PET[v[0]])w.pet=[v[0],0];continue}
    if(t==='hair'){if(HAIR[v[0]])w.hair=[v[0],0];continue}
    const it=P.item[g][v[0]],c=+v[1];if(!it||it.s!==t||!(c>=0&&c<COL.length))continue;w[t]=[v[0],c|0]}
  return {chr:o.chr,wear:noClash(w)};
}
async function loadParts(url){
  const r=await fetch(url);if(!r.ok)throw new Error('parts '+r.status);P=await r.json();
  const j=[];
  for(const g in P.char){const C=P.char[g];j.push(loadImg(C.body).then(i=>C.body={img:i}));C.heads.forEach((d,n)=>j.push(loadImg(d).then(i=>C.heads[n]={img:i})));
    (C.hair||[]).forEach(m=>j.push(loadImg(m.d).then(i=>{m.img=i;delete m.d})))}
  for(const g in P.item)for(const k in P.item[g]){const it=P.item[g][k];
    j.push(loadImg(it.d).then(i=>{it.img=i;delete it.d}));
    for(const q of [it.e,it.o,it.h])if(q)j.push(loadImg(q.d).then(i=>{q.img=i;delete q.d}))}
  for(const k in P.pet||{}){const p=P.pet[k];j.push(loadImg(p.d).then(i=>{p.img=i;delete p.d}))}
  P.pet=P.pet||{};
  await Promise.all(j);
}
