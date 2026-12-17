import {school} from './api.js'
import {btn,div,small,h,icon,run} from './ui.js'

// The API owns the sign-in control. Mount its container before rendering it.
export function signIn(show,done){
 const slot=div('schoolButton')
 show(slot)
 const fail=err=>run(()=>{throw err})
 return school.renderButton(slot,()=>{if(slot.isConnected)return run(done)},fail)
}
export function roomButtons(rooms,enter){
 const phase={setup:'준비',open:'진행 중',revealed:'공개 완료',closed:'마침'}
 return rooms.map(r=>btn([div('',h('b','',r.title),small(phase[r.phase]+' · '+r.endDate+'까지 · '+r.roomCode)),icon('arrow')],()=>enter(r.roomCode),'schoolRoom'))
}
export function switchAccount(back){
 return btn('학교 계정 로그아웃',async()=>{await school.signOut();await back()},'bare','exit')
}
