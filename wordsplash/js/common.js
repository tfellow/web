/* MY Word Splash · 시작·로그인·연결 표시 (Claude, 2026-12-29) */
import * as api from './api.js?v=2'
import {main, div, btn, link, el, put, scenery, pico, HERO, note} from './ui.js?v=2'
import {KINDS, SHARES, CLUES} from './rules.js?v=2'
export const brand = () => div('brand', el('b', '', 'MY Word Splash'), el('span', '', '함께 하는 워드서치 · 크로스워드'))
export const logo = () => div('logo', div('eyebrow', '함께 하는 워드서치 · 크로스워드'), el('h1', '', el('span', 'w1', 'MY Word'), el('span', 'w2', ...[...'Splash'].map((c, i) => { const s = el('i', '', c); s.style.setProperty('--k', i); return s }))))
export const logout = () => btn('로그아웃', async () => { await api.signOut(); location.href = location.pathname }, 'small ghost')
export function connection() { const e = div('connection'); api.onConnection(s => { e.className = 'connection ' + s; put(e, s === 'online' ? '' : s === 'offline' ? '인터넷 끊김' : '연결 중…') }); return e }
export async function boot(teacher, ready) {
  // 첫 화면 그림에는 이미 주인공이 있어서, 기다리는 동안에는 빈 화실 배경을 써요
  scenery('studio'); if (!teacher && matchMedia('(orientation:landscape)').matches) new Image().src = `img/title-${HERO}.webp`
  main.replaceChildren(div('loading', pico('think'), '물감을 섞고 있어요…'))
  let user; try { ({user} = await api.init()) } catch (e) { note(e.message); main.replaceChildren(div('loading', pico('wow'), e.message, btn('다시 열기', () => location.reload(), 'primary'))); return }
  const go = u => {
    if (u && (!teacher || u.isTeacher)) return ready(u)
    if (u && teacher) return location.replace('index.html')
    scenery('title'); main.replaceChildren(div('page splash', logo(), div('panel stack', el('h2', '', teacher ? '선생님 화면이에요' : '낱말을 찾아 판을 칠해요!'), btn('로그인하고 시작하기', async () => {
      const p = await api.signIn(); if (!p) return
      if (p.isTeacher && !teacher && !location.search.includes('join')) location.href = 'teacher.html'; else if (!p.isTeacher && teacher) location.href = 'index.html'; else go(p)
    }, 'primary big'), link('설명서', 'guide.html', 'ghost'))))
  }
  go(user)
}
/** 판 소개: 워드서치 · 반 전체가 한 판 · 우리말 뜻 · 낱말 22개 */
export const about = s => s.kind ? [KINDS[s.kind].name, SHARES[s.share].name, CLUES[s.clue], '낱말 ' + s.size + '개', s.minutes ? s.minutes + '분' : '시간 제한 없음'] : []
export function rulesOf(s) {
  return [s.kind === 'search' ? '글자를 손가락으로 쭉 그어 낱말을 찾아요. 첫 글자와 끝 글자를 차례로 눌러도 돼요.' : '칸을 누르고 풀이를 읽은 뒤 영어로 써요. 만나는 글자가 힌트예요.',
    s.share === 'all' ? '먼저 찾으면 내 물감으로 칠해져요.' + (s.echo ? ` 친구가 먼저 찾아도 ${s.echo}초 안에 찾으면 덤 +2점!` : '') : s.share === 'team' ? '팀마다 똑같은 판을 하나씩 받아요. 팀원이 찾은 것은 바로 보여요. 판을 다 채우면 보너스!' : '모두 자기 판을 끝까지 채워요. 판을 다 채우면 보너스!',
    '점수는 글자 수만큼, ⭐ 황금 낱말은 두 배예요.']
}
