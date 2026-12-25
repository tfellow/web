'use strict';
// 앱 번호를 누르면 큰 QR코드 창이 떠요 (전자칠판에 띄우면 학생이 휴대폰·태블릿 카메라로 찍어 들어와요).
// - 교사용 목록: 로그인하지 않아도 눌러요.
// - 학생용 목록: 선생님(관리자) 계정으로 로그인했을 때만 눌러요. 학생에게는 번호가 그냥 글자라서 누르면 앱이 열려요.
//   선생님인지는 app.js가 서버(is_admin)에 물어보고 mvSetTeacher로 알려 줘요. 화면 편의일 뿐, 권한과는 상관없어요.
// QR 주소는 늘 학생이 들어갈 주소예요: 카드의 data-qr → 같은 앱의 학생용 카드 주소 → 그 카드의 주소.
(() => {
  const KEY = 'mv_teacher_v1'; // 다음에 열 때 로그인 확인을 기다리지 않고 바로 단추로 보여 주려고 기억해요
  const root = document.getElementById('app-sections');
  const cards = [...root.querySelectorAll('.app-card[data-no]')];
  const nameOf = card => card.querySelector('h5').textContent.trim();
  const addressOf = card => card.dataset.qr
    || (cards.find(c => c.dataset.app === card.dataset.app && c.dataset.role === 'student') || card).querySelector('h5 a').href;

  function setButton(card, on) {
    const old = card.querySelector('.app-no');
    if (!old || (old.tagName === 'BUTTON') === on) return;
    const el = document.createElement(on ? 'button' : 'span');
    el.className = 'app-no';
    el.append(...old.childNodes);
    if (on) {
      el.type = 'button';
      el.title = 'QR코드 크게 보기';
      el.setAttribute('aria-haspopup', 'dialog');
      el.setAttribute('aria-label', `${card.dataset.no}번 ${nameOf(card)} QR코드 크게 보기`);
    }
    old.replaceWith(el);
  }
  function setTeacher(on) {
    cards.forEach(card => setButton(card, on || card.dataset.role === 'teacher'));
    document.documentElement.classList.toggle('mv-teacher', on);
  }
  window.mvSetTeacher = on => {
    try { on ? localStorage.setItem(KEY, '1') : localStorage.removeItem(KEY); } catch (_) {}
    setTeacher(on);
  };
  let remembered = false;
  try { remembered = localStorage.getItem(KEY) === '1' && Object.keys(localStorage).some(k => /^sb-.*-auth-token$/.test(k)); } catch (_) {}
  setTeacher(remembered);

  let dialog = null;
  function makeDialog() {
    dialog = document.createElement('dialog');
    dialog.className = 'qr-dialog';
    dialog.setAttribute('aria-labelledby', 'qr-title');
    dialog.innerHTML = `<div class="dialog-heading"><h2 id="qr-title"><b></b><span></span></h2><button type="button" class="close-button" aria-label="QR코드 창 닫기">×</button></div>
      <svg role="img"><path shape-rendering="crispEdges"/></svg><p class="qr-address"></p>`;
    // × 단추나 창 바깥(어두운 곳)을 누르면 닫혀요
    dialog.addEventListener('click', event => {
      const box = dialog.getBoundingClientRect();
      const outside = event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
      if (event.target.closest('.close-button') || (event.target === dialog && outside)) dialog.close();
    });
    document.body.append(dialog);
  }
  async function show(card) {
    const address = addressOf(card);
    let matrix;
    try {
      const { encode } = await import('../qr/qr-engine.js?v=1');
      ({ matrix } = encode(address, { level: 'L' })); // 칸이 적을수록 멀리서도 잘 찍혀요
    } catch (_) {
      alert('QR코드를 만들지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.');
      return;
    }
    if (!dialog) makeDialog();
    if (dialog.open) return;
    const size = matrix.length + 8; // 둘레에 4칸을 비워요
    const svg = dialog.querySelector('svg');
    svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
    svg.setAttribute('aria-label', `${nameOf(card)} QR코드`);
    svg.firstChild.setAttribute('d', matrix.flatMap((row, y) => row.map((on, x) => on ? `M${x + 4} ${y + 4}h1v1h-1z` : '')).join(''));
    dialog.querySelector('h2 b').textContent = card.dataset.no;
    dialog.querySelector('h2 span').textContent = nameOf(card);
    dialog.querySelector('.qr-address').textContent = address.replace(/^https?:\/\//, '').replace(/\/$/, '');
    dialog.showModal();
  }
  root.addEventListener('click', event => {
    const button = event.target.closest('button.app-no');
    if (button) show(button.closest('.app-card'));
  });
})();
