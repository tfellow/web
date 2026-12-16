// 힌트 퀴즈: 제한 시간을 힌트 수로 나눠 하나씩 열고, 적게 보고 맞힐수록 점수가 높아요.
export const opened=(q,ms)=>Math.min(q.clues.length,1+Math.floor(Math.max(0,ms)*q.clues.length/(1000*q.timeLimit)))
export const worth=(q,n)=>Math.round(1000*(q.clues.length-n+1)/q.clues.length)
// 화면에 보인 점수 그대로 받도록, 답이 서버에 닿는 시간(0.4초)을 빼고 계산해요.
export const seen=(q,ms)=>opened(q,ms-400)
// 게임 모드(각자 빨리 풀기)에서는 쉬운 힌트 3개를 한꺼번에 보여 주는 객관식으로 바꿔요. 서버 채점은 그대로예요.
export const asQuiz=q=>{
 if(q.type!=='hint')return q
 const {clues,...rest}=q
 return {...rest,type:'quiz',text:[...clues.slice(-3),q.text].join('\n')}
}
