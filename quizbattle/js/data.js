export const avatars = [...'🐳🐣🦊🐼🐸🐙🐰🐯🐧🦄🐝🐨🐥🐬🐢🦁🐱🦉🐹🦖']
export const modes = {classic:'클래식',team:'팀 대결',rocket:'로켓 레이스',tug:'줄다리기',survival:'서바이벌','arcade-rocket':'로켓 레이스','arcade-treasure':'보물 캐기','arcade-tower':'탑 쌓기','arcade-island':'반딧불 섬'}
export const types = {quiz:'객관식',truefalse:'O / X',type:'단답형',puzzle:'순서 맞추기',poll:'설문',slider:'숫자 슬라이더',hint:'힌트 퀴즈'}
export const times = [5,10,20,30,45,60,90,120,240]
export const okTime = v=>Number.isInteger(+v)&&+v>=5&&+v<=300 // 문항 시간은 5~300초 가운데 아무 초나
export const colors = ['#8461ff','#078caa','#db537d','#c5711f','#328870','#5568db']
export const shuffle = a => {
  a = a.slice()
  for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]}
  return a
}
export const classKey = p=>p.grade+'-'+p.classNum
export const uid = ()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9)
export const mean = a=>a.reduce((n,v)=>n+v,0)/(a.length||1)
export const pct = (n,d)=>Math.round(100*n/(d||1))
