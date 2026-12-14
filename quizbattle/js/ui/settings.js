import {pop,button,on,$,each,sim} from './shared.js'
import * as audio from '../audio/engine.js'
import {isMock} from '../api.js'
export const defaults=()=>({random:false,mix:false,show:true,mask:false,auto:false,seconds:5,board:true,late:true,early:true,music:true,sfx:true,volume:40,mixEach:true,teamCount:2,rocketTeam:false,bots:true,...JSON.parse(localStorage.getItem('qb_prefs')||'{}')})
export function settings(s,after=()=>{}){
 const labels={random:'문제 순서 섞기',mix:'보기 순서 섞기',show:'학생 화면에 문제 표시',mask:'이름 가리기',mixEach:'학생마다 보기 순서 다르게',early:'모두 답하면 바로 공개',auto:'자동 진행',board:'문제 사이 순위표',late:'늦게 들어오기 허용',music:'배경음악',sfx:'효과음'}
 const d=pop(`<h2>게임 설정</h2><div class="checks">${Object.entries(labels).map(([k,v])=>`<label><input type="checkbox" data-opt="${k}" ${s[k]?'checked':''}> ${v}</label>`).join('')}</div>
 <div class="stack"><label>자동 진행 간격 (초)<input id="seconds" type="number" min="1" max="60" value="${s.seconds}"></label>
 <label>음량<input type="range" id="level" value="${s.volume}"></label>${button('apply','설정 저장','primary big')}${isMock?button('network','연결 끊김 테스트 · 3초'):''}</div>`)
 on('#network',()=>sim({action:'network'}))
 on('#apply',()=>{
  eachValue();s.seconds=Math.max(1,Math.min(60,+$('#seconds').value));s.volume=+$('#level').value
  persist(s);d.close();after()
 })
 function eachValue(){d.querySelectorAll('[data-opt]').forEach(el=>s[el.dataset.opt]=el.checked)}
}
export function persist(s){localStorage.setItem('qb_prefs',JSON.stringify(s));audio.configure(s)}