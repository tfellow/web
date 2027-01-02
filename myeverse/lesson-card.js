/* 첫 화면 맨 위 '오늘의 수업' 카드 (Claude, 2027-01-02). 앱: lesson/ (8번)
 * 선생님이 지금 우리 반에 수업을 열어 두었을 때만 보여요. 수업이 없으면 첫 화면은 그대로예요.
 * 서버 함수 tl_front (lesson/supabase_tl.sql)가 볼 수 있는 사람과 반을 정해요: 학생에게 아직 열지 않았으면 학생에게는 아무것도 오지 않아요.
 * app.js 가 로그인 상태를 알 때마다 mvLesson(로그인한 사람, 서버)을 불러요.
 */
(() => {
  'use strict';
  let client = null, user = '', asked = 0;
  function draw(data) {
    document.getElementById('lesson-now')?.remove();
    if (!data) return;
    const teacher = !!data.admin, list = data.lessons || [], name = x => `${x.grade}학년 ${x.class_no}반`;
    const card = Object.assign(document.createElement('a'), { id: 'lesson-now', className: 'lesson-now', href: teacher ? `../lesson/#/teacher${list.length === 1 ? `/${list[0].id}` : ''}` : '../lesson/' });
    const art = Object.assign(new Image(64, 64), { src: './assets/lesson.jpg', alt: '' }), text = document.createElement('span'), title = document.createElement('strong'), more = document.createElement('small'), go = document.createElement('b');
    if (teacher) {
      title.textContent = list.length > 1 ? `오늘의 수업이 ${list.length}개 반에 열려 있어요` : `${name(list[0])} 오늘의 수업이 열려 있어요`;
      more.textContent = (list.length > 1 ? list.map(name).join(', ') : list[0].title) + (data.shown ? '' : ' (지금은 선생님에게만 보여요)');
      go.textContent = '현황 보기';
    } else {
      title.textContent = data.done >= data.n ? '오늘의 수업을 모두 마쳤어요' : '지금 우리 반 수업이 열렸어요';
      more.textContent = `${data.title} · 활동 ${data.n}개 가운데 ${data.done}개 마침`;
      go.textContent = data.done >= data.n ? '다시 보기' : data.done ? '이어서 하기' : '들어가기';
    }
    text.append(title, more); card.append(art, text, go);
    document.querySelector('.today')?.prepend(card);
  }
  async function ask() {
    const me = user; asked = Date.now();
    if (!me) return draw(null);
    try {
      const { data, error } = await client.rpc('tl_front');
      if (me === user && !error) draw(data);
    } catch (error) { console.warn(error); }
  }
  window.mvLesson = (id, auth) => { if (id === user && asked) return; user = id; client = auth; ask(); };
  // 기다리는 동안 선생님이 수업을 열 수 있어서, 화면으로 돌아오면 다시 물어요
  document.addEventListener('visibilitychange', () => { if (!document.hidden && user && Date.now() - asked > 10000) ask(); });
  addEventListener('pageshow', event => { if (event.persisted && user) ask(); });
})();
