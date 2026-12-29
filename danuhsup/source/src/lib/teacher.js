// 선생님 캐릭터: 선생님이 MY Planet 에서 꾸민 아바타 (가슴 위). 학생 홈 "선생님 한마디", 단원 테스트 결과 화면에서 사용
// 그림을 앱에 넣어 두지 않고 서버(ds_teacher_look)에서 지금 아바타를 받아 와 그려요 (assets/mv-face.js).
// 그래서 선생님이 MY Planet 에서 아바타를 바꾸면 여기도 저절로 바뀌어요. 마지막 그림은 기기에 남겨 두어 바로, 인터넷이 없어도 보여요.
import { S } from './state.js';
import { ls } from './util.js';

const KEY = 'ds.teacherFace';
const MOOD = { smile: '🙂', happy: '😊', laugh: '😆', surprise: '😮', worried: '🥺' };
let src = ls.get(KEY, ''), asked = 0, asking = null, known = false;

// kind: 'wave' = 한마디 옆 상반신, 그 밖에는 동그란 얼굴 + 표정 이모지
export function teacherImg(kind = 'smile') {
  refreshTeacher();
  return `<span class="tchar ${kind === 'wave' ? 'tbust' : 'tface'} ${state()}"><img ${src ? `src="${src}"` : ''} alt="선생님" draggable="false">${MOOD[kind] ? `<i aria-hidden="true">${MOOD[kind]}</i>` : ''}</span>`;
}
// 그림을 기다리는 동안은 자리만 비워 두고(wait), 아바타가 없으면 칸을 없애요(none)
const state = () => src ? '' : known ? 'none' : 'wait';
function paint() {
  document.querySelectorAll('.tchar').forEach(t => {
    const s = state(), img = t.querySelector('img');
    t.classList.toggle('wait', s === 'wait'); t.classList.toggle('none', s === 'none');
    if (src && img.getAttribute('src') !== src) img.src = src;
  });
}
// 학생은 10분, 교사는 5초에 한 번까지만 서버에 물어봐요. now = 바로 (한마디를 올린 뒤)
export function refreshTeacher(now = false) {
  if (asking && !now) return asking;
  if (!now && Date.now() - asked < (S.user?.role === 'teacher' ? 5e3 : 6e5)) return Promise.resolve();
  asked = Date.now();
  const mine = asking = (async () => {
    try {
      const look = await S.store.teacherLook?.();
      const next = look ? await window.mvFace.url(look) : '';
      if (asking !== mine) return;
      src = next; ls.set(KEY, src);
    } catch (e) { // 인터넷이 끊겼으면 마지막 그림을 그대로 쓰고, 다음 화면에서 다시 물어봐요
      console.warn('선생님 캐릭터', e);
      if (asking === mine) asked = 0;
    }
    if (asking !== mine) return;
    known = true; asking = null; paint();
  })();
  return mine;
}
// MY Planet 에서 아바타를 바꾸고 이 탭으로 돌아왔을 때
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.user && document.querySelector('.tchar')) refreshTeacher(); });

// 테스트 점수에 따른 선생님 표정과 한마디
export function teacherReaction(p) {
  if (p === 100) return ['laugh', '만점! 선생님이 정말 감동했어요 👏'];
  if (p >= 80) return ['happy', '아주 잘했어요! 이대로만 하면 돼요.'];
  if (p >= 60) return ['smile', '좋아요! 틀린 단어만 한 번 더 보면 완벽해요.'];
  if (p >= 40) return ['surprise', '어? 조금 헷갈렸나 봐요. 다시 연습해 볼까요?'];
  return ['worried', '괜찮아요, 처음엔 다 어려워요. 같이 다시 해 봐요!'];
}
