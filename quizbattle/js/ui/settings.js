import {pop,button,on,$,each,sim,toast,whoOpts} from './shared.js'
import * as audio from '../audio/engine.js'
import {isMock} from '../api.js'
export const defaults=()=>({random:false,mix:false,show:true,auto:false,seconds:5,board:true,late:true,early:true,music:true,sfx:true,volume:40,mixEach:true,showId:false,showName:false,showNick:true,teamCount:2,rocketTeam:false,bots:true,...JSON.parse(localStorage.getItem('qb_prefs')||'{}')})
export function settings(s,after=()=>{}){
 const labels={random:'문제 순서 섞기',mix:'보기 순서 섞기',show:'학생 화면에 문제 표시',mixEach:'학생마다 보기 순서 다르게',early:'모두 답하면 바로 공개',auto:'자동 진행',board:'문제 사이 순위표',late:'늦게 들어오기 허용',music:'배경음악',sfx:'효과음'}
 const d=pop(`<h2>게임 설정</h2><div class="checks">${Object.entries(labels).map(([k,v])=>`<label><input type="checkbox" data-opt="${k}" ${s[k]?'checked':''}> ${v}</label>`).join('')}</div>
 <h3>순위에 보일 이름 (여러 개 고를 수 있어요)</h3><div class="row whoSet">${Object.entries(whoOpts).map(([k,v])=>`<label><input type="checkbox" data-opt="${k}" ${s[k]?'checked':''}> ${v}</label>`).join('')}</div>
 <p>선생님 화면(칠판)의 순위표와 시상식에 나와요. 학생 기기에는 친구 이름이 나오지 않아요.</p>
 <div class="stack"><label>자동 진행 간격 (초)<input id="seconds" type="number" min="1" max="60" value="${s.seconds}"></label>
 <label>음량<input type="range" id="level" value="${s.volume}"></label>${button('apply','설정 저장','primary big')}${isMock?button('network','연결 끊김 테스트 · 3초'):''}</div>`)
 on('#network',()=>sim({action:'network'}))
 on('#apply',()=>{
  if(![...d.querySelectorAll('.whoSet input')].some(el=>el.checked))return toast('순위에 보일 이름을 하나는 골라 주세요.')
  eachValue();s.seconds=Math.max(1,Math.min(60,+$('#seconds').value));s.volume=+$('#level').value
  persist(s);d.close();after()
 })
 function eachValue(){d.querySelectorAll('[data-opt]').forEach(el=>s[el.dataset.opt]=el.checked)}
}
export function persist(s){localStorage.setItem('qb_prefs',JSON.stringify(s));audio.configure(s)}