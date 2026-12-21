// 문항을 크게 바꾸거나 채점 방식을 바꾸면 1씩 올려요. 결과와 함께 저장돼서 통계에서 구분할 수 있어요.
const BANK_VER=2;
const scale=['초등 저학년','초등 중학년','초등 고학년 기초','초등 고학년 심화','중등 입문','중등 기초','중등 기본','중등 발전','중등 심화','중등 상위','고등 입문','고등 기초','고등 기본','고등 발전','고등 심화','수능 기본','수능 심화','고난도 비문학','대학 교양','고급 학술'];
// 설명과 예시는 말숲 문항의 난이도를 안내하며 검사 점수에는 사용하지 않는다.
const levelGuide=[
 ['일상에서 자주 쓰는 행동과 감정의 이름을 알아요.','출발','기쁨'],
 ['짧은 문장을 읽고 누가 어떤 행동을 했는지 파악해요.','양보','거절'],
 ['상황을 단서로 인물의 마음과 태도를 짐작해요.','보람','배려'],
 ['글의 핵심을 간추리고 주장을 뒷받침하는 내용을 찾아요.','요약','근거'],
 ['인물의 행동에 어떤 이유가 있고 의견이 왜 부딪히는지 읽어 내요.','동기','갈등'],
 ['글에서 두 대상을 견주거나 부족한 점을 채우는 표현을 알아요.','대조','보완'],
 ['글쓴이의 의견과 그 의견에 반대하는 주장을 구별해요.','견해','반박'],
 ['여러 단서로 결론을 짐작하고 앞뒤가 맞지 않는 부분을 찾아요.','추론','모순'],
 ['구체적인 사례에서 공통점을 찾고 결론에 이르는 과정을 읽어요.','일반화','도출'],
 ['글쓴이가 직접 말하지 않은 뜻이나 주장의 바탕을 파악해요.','시사하다','전제'],
 ['비슷한 사례를 연결해 생각하고 두 현상이 함께 변하는 관계를 읽어요.','유추','상관관계'],
 ['추상적인 말의 뜻을 문맥 속에서 파악하고 서로 얽힌 관계를 설명해요.','상충하다','불가분'],
 ['주장을 뒤집는 근거나 겉보기와 다른 표현의 뜻을 찾아요.','반증','역설'],
 ['복잡한 현상의 원인을 설명하는 방식과 그 안에 숨은 속성을 파악해요.','환원하다','내재하다'],
 ['주장에 힘을 싣는 근거가 직접적인지 간접적인지 구별해요.','논거','방증'],
 ['글의 관점과 여러 사례에서 원리를 이끌어 내는 방식을 파악해요.','미시적','귀납'],
 ['반드시 그래야 한다는 판단과 전제에서 결론을 이끌어 내는 논리를 읽어요.','당위성','연역'],
 ['논증에서 근거가 결론을 되풀이하는지 살피고 판단의 기준을 비교해요.','순환논증','상대주의'],
 ['연구에서 결론이 성립하는 조건과 결과에 영향을 주는 다른 요인을 구별해요.','필요조건','교란변수'],
 ['연구자가 추상적인 개념을 어떻게 측정하고 인과관계를 검토하는지 이해해요.','조작적 정의','내적 타당도']
];
const band=l=>Math.floor((l-1)/4);
const badge=l=>levels[band(l)]+' '+['Ⅰ','Ⅱ','Ⅲ','Ⅳ'][(l-1)%4];
const label=l=>'Lv.'+l+' '+badge(l);
const correct=a=>a.pick===0;
const shuffle=list=>{
 const out=[...list];
 for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[j],out[i]]=[out[i],out[j]]}
 return out;
};
// 문맥과 오답 난도를 반영한 편집 레벨을 바탕으로 두 연구의 대조 자료를 보조 지표로 사용.
// 습득 시기와 전문성의 구간을 맞춘 말숲 내부 기준. 미확인 어휘는 임의의 등급을 대입하지 않는다.
for(const q of pool){
 const [n,k]=reference[q.word]||[];
 const base=q.difficulty;
 const adjust=(n?0.15*([0,1,2,4,6,10][n]-base):0)+(k?0.2*([0,1,2,4,8,13][k]-base):0);
 q.editorial=base;
 q.difficulty=Math.max(1,Math.min(20,base+Math.max(-1,Math.min(1,Math.round(adjust)))));
}
// 실력 l인 학생이 난이도 d인 문항을 맞힐 확률. 찍기 25%, 실수 2%를 가정한 학습용 모형.
const chance=(d,l)=>.25+.73/(1+Math.exp((d-l)/2));
function measure(answers){
 const count=answers.filter(correct).length;
 // 20개 후보에 같은 사전 가중치에서 출발.
 const weights=scale.map((_,i)=>answers.reduce((w,a)=>{
   const d=byId.get(a.id).difficulty;
   const p=chance(d,i+1);
   return w*(correct(a)?p:1-p);
 },1));
 const sum=weights.reduce((a,b)=>a+b,0);
 function quantile(t){
  let v=0;
  for(let i=0;i<20;i++){v+=weights[i];if(v>=sum*t)return i+1}
  return 20;
 }
 const level=weights.indexOf(Math.max(...weights))+1;
 return {count,level,center:quantile(.5),lo:Math.min(level,quantile(.1)),hi:Math.max(level,quantile(.9))};
}
const prepare=q=>({id:q.id,pick:null,order:shuffle([0,1,2,3])});
function draw(answers,recent=[]){
 const used=new Set(answers.map(a=>a.id));
 const center=measure(answers).center, stage=answers.length/10;
 const types=new Map(),selected=[];
 // 첫 묶음에는 6가지 유형을 모두 배치. 이후에는 중심 주변의 가까운 미출제 문항을 고른다.
 const slots=[[0,3,[2,6]],[0,12],[1,6,[3]],[1,15],[2,5],[2,14,[5]],[3,6,[0]],[3,12,[1]],[4,9,[4]],[4,17]];
 for(const [area,anchor,required] of slots){
   const direction=selected.some(q=>q.area===area)?1:-1;
   const target=stage===0?anchor+(Math.random()-.5)*5:center+direction*(stage===1?3:1)+(Math.random()-.5)*2;
   const candidates=pool.filter(q=>q.area===area&&!used.has(q.id)&&
    (stage||!required||required.includes(q.type)));
   let best,loss=Infinity;
   for(const q of candidates){
     const cost=Math.abs(q.difficulty-target)+Math.random()*(stage===2?1.7:3.5)+
       .55*(types.get(q.type)||0)+(recent.includes(q.id)?1.65:0);
     if(cost<loss){best=q;loss=cost}
   }
   used.add(best.id);selected.push(best);types.set(best.type,(types.get(best.type)||0)+1);
 }
 if(stage===0){
   const ranked=shuffle(selected).sort((a,b)=>a.difficulty-b.difficulty);
   return [...ranked.slice(0,2),...shuffle(ranked.slice(2))].map(prepare);
 }
 return shuffle(selected).map(prepare);
}
