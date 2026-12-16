// 5. 외우기 (#/memo)
// ① 간격 반복 카드(낱말·왕과 인물·문화유산, 1·3·7·14·30일)
// ② 함정 OX
// ③ 연표 순서 맞추기(끌기 + ▲▼ 버튼)
// ④ 누구일까요(단서를 열수록 점수 감소)
// ⑤ 헷갈리는 짝 분류하기
// ⑥ 왕·인물 / 문화유산 / 비교 자료 사전

import { loadProgress, saveProgress } from '../api.js?v=2';
import { ERAS, resolveEra, eraEmblemSvg } from '../motifs.js?v=2';
import { esc, todayStr, recordStudyActivity, toast } from '../ui.js?v=2';

const SRS_INTERVALS = [1, 3, 7, 14, 30];

function addDays(ymd, days) {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  return todayStr(dt);
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 모든 SRS 카드 풀 생성 (낱말 · 왕과 인물 · 문화유산)
function buildSrsDeck(content) {
  const cards = [];
  for (const u of (content.units || [])) {
    const era = resolveEra(u.id).name;
    (u.keywords || []).forEach((k) => {
      cards.push({
        id: `kw_${u.id}_${k.w}`,
        cat: '낱말',
        era,
        front: k.w,
        sub: u.title,
        back: k.d,
        extra: '',
      });
    });
  }
  (content.kings || []).forEach((k) => {
    cards.push({
      id: `king_${k.name}`,
      cat: '왕과 인물',
      era: resolveEra(k.era).name,
      front: k.name,
      sub: `${k.era} · ${k.group}`,
      back: (k.did || []).join(' '),
      extra: k.clue?.length ? `사료 단서: ${k.clue.join(', ')}` : '',
    });
  });
  (content.heritage || []).forEach((h) => {
    cards.push({
      id: `her_${h.name}`,
      cat: '문화유산',
      era: resolveEra(h.era).name,
      front: h.name,
      sub: `${h.era} · ${h.kind}`,
      back: h.point || '',
      extra: h.confuse ? `헷갈림 주의: ${h.confuse}` : '',
    });
  });
  return cards;
}

// 연도 문자열에서 정확한 정렬용 숫자 연도 추출 (모호한 범위 제외)
function parseStrictYear(yStr) {
  const s = String(yStr || '').trim();
  if (/~|세기|전후|약|만 년/.test(s)) return null;
  const bc = s.match(/기원전\s*(\d+)/);
  if (bc) return -Number(bc[1]);
  const ad = s.match(/^(\d{3,4})(년|\.\d|$)/);
  if (ad) return Number(ad[1]);
  return null;
}

function buildTimelineEvents(units) {
  const seenYears = new Set();
  const list = [];
  for (const u of units) {
    const era = resolveEra(u.id);
    for (const t of (u.timeline || [])) {
      const yNum = parseStrictYear(t.y);
      if (yNum === null || seenYears.has(yNum)) continue;
      seenYears.add(yNum);
      list.push({
        id: `${u.id}_${yNum}`,
        yearNum: yNum,
        yearLabel: String(t.y),
        event: t.e,
        eraName: era.name,
        eraId: era.id,
      });
    }
  }
  return list.sort((a, b) => a.yearNum - b.yearNum);
}

export async function renderMemo(container, { content, query }) {
  const initialTab = query.get('tab') || 'srs';
  let activeTab = ['srs', 'ox', 'timeline', 'who', 'pair', 'dict'].includes(initialTab) ? initialTab : 'srs';

  container.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">외우기 & 사전</h1>
        <p class="page-desc">간격 반복 카드부터 함정 OX, 연표 순서, 인물 추리, 짝 분류까지 놀이처럼 머리에 새겨요.</p>
      </div>
    </div>

    <div class="tabs-bar" role="tablist" aria-label="외우기 활동 선택">
      <button type="button" class="tab-btn" role="tab" data-memo-tab="srs">간격 반복 카드</button>
      <button type="button" class="tab-btn" role="tab" data-memo-tab="ox">함정 OX</button>
      <button type="button" class="tab-btn" role="tab" data-memo-tab="timeline">연표 순서</button>
      <button type="button" class="tab-btn" role="tab" data-memo-tab="who">누구일까요</button>
      <button type="button" class="tab-btn" role="tab" data-memo-tab="pair">헷갈리는 짝</button>
      <button type="button" class="tab-btn" role="tab" data-memo-tab="dict">사전 찾아보기</button>
    </div>

    <div id="memo-stage"></div>
  `;

  const stage = container.querySelector('#memo-stage');

  const updateTabUI = () => {
    container.querySelectorAll('[data-memo-tab]').forEach(btn => {
      const on = btn.dataset.memoTab === activeTab;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', String(on));
    });
  };

  // ---------------- ① 간격 반복 카드 (1·3·7·14·30일) ----------------
  const allSrsCards = buildSrsDeck(content);
  let srsCat = '전체';
  let srsEra = '전체';

  async function mountSrs() {
    const prog = await loadProgress();
    const today = todayStr();
    const srsMap = prog.srs || {};

    const filtered = allSrsCards.filter(c =>
      (srsCat === '전체' || c.cat === srsCat) &&
      (srsEra === '전체' || c.era === srsEra)
    );

    const dueList = filtered.filter(c => {
      const st = srsMap[c.id];
      return st && st.due <= today;
    });
    const newList = filtered.filter(c => !srsMap[c.id]);
    const queue = [...dueList, ...shuffle(newList)].slice(0, 30);
    let idx = 0;
    let flipped = false;

    const draw = () => {
      const card = queue[idx];
      const st = card ? srsMap[card.id] : null;
      const curBox = st ? st.box : 0;
      const nextDays = SRS_INTERVALS[Math.min(SRS_INTERVALS.length - 1, st ? curBox + 1 : 0)];

      stage.innerHTML = `
        <div class="panel" style="margin-bottom:16px;">
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-bottom:10px;">
            <div class="chip-row">
              ${['전체', '낱말', '왕과 인물', '문화유산'].map(cat => `
                <button type="button" class="chip ${srsCat === cat ? 'is-active' : ''}" data-srs-cat="${cat}">${cat}</button>
              `).join('')}
            </div>
            <span class="badge badge-celadon tnum">오늘 복습 ${dueList.length}장 · 새 카드 ${newList.length}장</span>
          </div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <label for="srs-era-sel" style="font-size:0.86rem;font-weight:700;">시대</label>
            <select id="srs-era-sel" class="input" style="max-width:220px;">
              <option value="전체">전체 시대</option>
              ${ERAS.map(e => `<option value="${esc(e.name)}" ${srsEra === e.name ? 'selected' : ''}>${esc(e.name)}</option>`).join('')}
            </select>
            <span class="muted-note">복습 간격: 1일 → 3일 → 7일 → 14일 → 30일</span>
          </div>
        </div>

        ${card ? `
          <div class="srs-stage">
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.86rem;color:var(--ink-muted);">
              <span class="badge">${esc(card.cat)} · ${esc(card.era)}</span>
              <span class="tnum">${idx + 1} / ${queue.length}</span>
            </div>

            <button type="button" class="flip-card srs-card ${flipped ? 'is-flipped' : ''}" id="srs-flip-btn" aria-pressed="${flipped}">
              <span class="flip-inner">
                <span class="flip-face flip-front">
                  <span class="badge badge-celadon">${esc(card.sub)}</span>
                  <span class="srs-word">${esc(card.front)}</span>
                  <span class="flip-hint">카드를 누르거나 스페이스바를 눌러 뜻을 확인해요 ↻</span>
                </span>
                <span class="flip-face flip-back">
                  <span class="badge badge-ok">${esc(card.front)}</span>
                  <p style="font-size:1rem;font-weight:600;color:var(--ink);line-height:1.65;">${esc(card.back)}</p>
                  ${card.extra ? `<p class="muted-note" style="margin-top:4px;">${esc(card.extra)}</p>` : ''}
                </span>
              </span>
            </button>

            <div class="grid-2">
              <button type="button" class="btn btn-outline-danger" id="srs-again" ${!flipped ? 'disabled' : ''}>
                다시 볼래요 (1일 뒤)
              </button>
              <button type="button" class="btn btn-primary" id="srs-good" ${!flipped ? 'disabled' : ''}>
                알겠어요 (${nextDays}일 뒤 복습)
              </button>
            </div>
          </div>
        ` : `
          <div class="state-box">
            <div class="state-seal">完</div>
            <h3 class="state-title">이 조건의 카드를 오늘 모두 마쳤어요!</h3>
            <p class="state-body">다른 시대나 분류를 골라 계속 공부하거나, 내일 다시 복습해 보세요.</p>
            <button type="button" class="btn btn-primary" id="srs-reset-filter">전체 카드로 보기</button>
          </div>
        `}
      `;

      stage.querySelectorAll('[data-srs-cat]').forEach(b => {
        b.addEventListener('click', () => { srsCat = b.dataset.srsCat; mountSrs(); });
      });
      stage.querySelector('#srs-era-sel')?.addEventListener('change', (e) => {
        srsEra = e.target.value;
        mountSrs();
      });
      stage.querySelector('#srs-reset-filter')?.addEventListener('click', () => {
        srsCat = '전체';
        srsEra = '전체';
        mountSrs();
      });

      const flipBtn = stage.querySelector('#srs-flip-btn');
      flipBtn?.addEventListener('click', () => {
        flipped = !flipped;
        flipBtn.classList.toggle('is-flipped', flipped);
        flipBtn.setAttribute('aria-pressed', String(flipped));
        stage.querySelector('#srs-again').disabled = !flipped;
        stage.querySelector('#srs-good').disabled = !flipped;
      });

      const gradeCard = async (known) => {
        const cur = await loadProgress();
        cur.srs = cur.srs || {};
        const prev = cur.srs[card.id];
        const nextBox = known
          ? (prev ? Math.min(SRS_INTERVALS.length - 1, prev.box + 1) : 0)
          : 0;
        const interval = known ? SRS_INTERVALS[nextBox] : 1;
        cur.srs[card.id] = {
          box: nextBox,
          interval,
          due: addDays(today, interval),
          reviews: (prev?.reviews || 0) + 1,
          last: today,
        };
        await saveProgress(cur);
        await recordStudyActivity({ memo: 1 });
        srsMap[card.id] = cur.srs[card.id];
        idx += 1;
        flipped = false;
        if (idx >= queue.length) {
          toast('오늘 카드 한 묶음을 끝냈어요!', 'success');
          mountSrs();
        } else {
          draw();
        }
      };

      stage.querySelector('#srs-again')?.addEventListener('click', () => gradeCard(false));
      stage.querySelector('#srs-good')?.addEventListener('click', () => gradeCard(true));
    };

    draw();
  }

  // ---------------- ② 함정 OX ----------------
  function mountOx() {
    const pool = [];
    for (const u of (content.units || [])) {
      const era = resolveEra(u.id).name;
      for (const t of (u.traps || [])) {
        pool.push({ era, unitTitle: u.title, text: t.wrong, isTrue: false, right: t.right, why: t.why });
        pool.push({ era, unitTitle: u.title, text: t.right, isTrue: true, right: t.right, why: t.why });
      }
    }
    const deck = shuffle(pool);
    let idx = 0;
    let streak = 0;
    let solved = 0;
    let correct = 0;
    let answered = null; // null | { pick, ok }

    const draw = () => {
      const item = deck[idx % deck.length];
      stage.innerHTML = `
        <div class="srs-stage">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <span class="badge badge-celadon">${esc(item.era)} · ${esc(item.unitTitle)}</span>
            <span class="badge tnum">연속 정답 ${streak} · 누적 ${correct}/${solved}</span>
          </div>

          <div class="panel" style="padding:26px 22px;">
            <p style="font-family:var(--font-serif);font-size:1.18rem;font-weight:700;line-height:1.6;margin-top:8px;">
              “${esc(item.text)}”
            </p>

            <div class="ox-actions">
              <button type="button" class="ox-btn is-o" data-ox="true" ${answered ? 'disabled' : ''}>O 맞아요</button>
              <button type="button" class="ox-btn is-x" data-ox="false" ${answered ? 'disabled' : ''}>X 함정이에요</button>
            </div>

            ${answered ? `
              <div class="panel ${answered.ok ? 'panel-accent' : 'panel-seal'}" style="margin-top:16px;">
                <strong>${answered.ok ? '정확해요! 함정에 속지 않았어요.' : '아차! 이런 함정이 숨어 있었어요.'}</strong>
                <p style="margin-top:6px;font-weight:700;">바른 말: ${esc(item.right)}</p>
                <p style="margin-top:4px;font-size:0.9rem;color:var(--ink-2);">${esc(item.why)}</p>
                <button type="button" class="btn btn-primary" id="ox-next" style="margin-top:12px;">다음 문장 →</button>
              </div>
            ` : ''}
          </div>
        </div>
      `;

      stage.querySelectorAll('[data-ox]').forEach(btn => {
        btn.addEventListener('click', async () => {
          const pick = btn.dataset.ox === 'true';
          const ok = pick === item.isTrue;
          solved += 1;
          if (ok) { correct += 1; streak += 1; } else { streak = 0; }
          answered = { pick, ok };
          await recordStudyActivity({ memo: 1 });
          draw();
        });
      });

      stage.querySelector('#ox-next')?.addEventListener('click', () => {
        idx += 1;
        answered = null;
        draw();
      });
    };
    draw();
  }

  // ---------------- ③ 연표 순서 맞추기 (끌기 + ▲▼ 버튼) ----------------
  const allEvents = buildTimelineEvents(content.units || []);

  function mountTimeline() {
    let eraFilter = '전체';
    let currentItems = [];
    let checked = false;
    let dragFrom = null;

    const newRound = () => {
      const pool = eraFilter === '전체'
        ? allEvents
        : allEvents.filter(e => e.eraName === eraFilter);
      const source = pool.length >= 4 ? pool : allEvents;
      const picked = shuffle(source).slice(0, 4);
      // 이미 정답 순서라면 한 번 더 섞기
      const sortedIds = picked.slice().sort((a, b) => a.yearNum - b.yearNum).map(x => x.id).join(',');
      let shuffled = shuffle(picked);
      if (shuffled.map(x => x.id).join(',') === sortedIds) {
        shuffled = [shuffled[1], shuffled[0], shuffled[3], shuffled[2]];
      }
      currentItems = shuffled;
      checked = false;
      draw();
    };

    const moveItem = (from, to) => {
      if (checked || to < 0 || to >= currentItems.length || from === to) return;
      const next = currentItems.slice();
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      currentItems = next;
      draw();
    };

    const draw = () => {
      const answerOrder = currentItems.slice().sort((a, b) => a.yearNum - b.yearNum);
      const allCorrect = checked && currentItems.every((it, i) => it.id === answerOrder[i].id);

      stage.innerHTML = `
        <div class="srs-stage">
          <div class="panel" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
            <div>
              <strong>먼저 일어난 일(위)부터 나중 일(아래)로 놓아 보세요.</strong>
              <p class="muted-note">카드를 끌어 옮기거나 오른쪽 ▲ ▼ 버튼을 눌러 순서를 바꿀 수 있어요.</p>
            </div>
            <select id="tl-era-sel" class="input" style="max-width:200px;" aria-label="시대 선택">
              <option value="전체">전 시대 섞기</option>
              ${ERAS.filter(e => allEvents.filter(ev => ev.eraName === e.name).length >= 4)
                .map(e => `<option value="${esc(e.name)}" ${eraFilter === e.name ? 'selected' : ''}>${esc(e.name)}</option>`).join('')}
            </select>
          </div>

          <div class="order-list" id="tl-order-list">
            ${currentItems.map((it, i) => {
              const isPosOk = checked && it.id === answerOrder[i].id;
              const cls = checked ? (isPosOk ? 'is-correct' : 'is-wrong') : '';
              return `
                <div class="order-item ${cls}" draggable="${!checked}" data-tl-idx="${i}">
                  <span class="order-idx tnum">${i + 1}</span>
                  <div class="order-text">
                    <div>${esc(it.event)}</div>
                    <div class="muted-note" style="font-size:0.8rem;">
                      ${esc(it.eraName)}${checked ? ` · <strong>${esc(it.yearLabel)}</strong>` : ''}
                    </div>
                  </div>
                  <div class="order-controls">
                    <button type="button" data-move-up="${i}" aria-label="${esc(it.event)} 위로 이동" ${checked || i === 0 ? 'disabled' : ''}>▲</button>
                    <button type="button" data-move-down="${i}" aria-label="${esc(it.event)} 아래로 이동" ${checked || i === currentItems.length - 1 ? 'disabled' : ''}>▼</button>
                  </div>
                </div>`;
            }).join('')}
          </div>

          ${checked ? `
            <div class="panel ${allCorrect ? 'panel-accent' : 'panel-seal'}">
              <strong>${allCorrect ? '완벽한 연표 감각이에요! 순서를 모두 맞혔어요.' : '아쉽지만 괜찮아요! 바른 순서를 확인해 보세요.'}</strong>
              <ol class="core-points" style="margin-top:8px;">
                ${answerOrder.map(it => `<li><strong class="tnum">${esc(it.yearLabel)}</strong> — ${esc(it.event)}</li>`).join('')}
              </ol>
            </div>
          ` : ''}

          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            ${!checked
              ? `<button type="button" class="btn btn-primary" id="tl-check">순서 채점하기</button>`
              : `<button type="button" class="btn btn-primary" id="tl-next">새 문제 뽑기 →</button>`}
            <button type="button" class="btn btn-ghost" id="tl-shuffle">다른 사건으로 바꾸기</button>
          </div>
        </div>
      `;

      stage.querySelector('#tl-era-sel').addEventListener('change', (e) => {
        eraFilter = e.target.value;
        newRound();
      });

      stage.querySelectorAll('[data-move-up]').forEach(b => {
        b.addEventListener('click', () => moveItem(Number(b.dataset.moveUp), Number(b.dataset.moveUp) - 1));
      });
      stage.querySelectorAll('[data-move-down]').forEach(b => {
        b.addEventListener('click', () => moveItem(Number(b.dataset.moveDown), Number(b.dataset.moveDown) + 1));
      });

      // 드래그 앤 드롭 지원
      stage.querySelectorAll('[data-tl-idx]').forEach(el => {
        el.addEventListener('dragstart', () => {
          dragFrom = Number(el.dataset.tlIdx);
          el.classList.add('is-dragging');
        });
        el.addEventListener('dragend', () => {
          el.classList.remove('is-dragging');
          dragFrom = null;
        });
        el.addEventListener('dragover', (e) => e.preventDefault());
        el.addEventListener('drop', (e) => {
          e.preventDefault();
          const dropTo = Number(el.dataset.tlIdx);
          if (dragFrom !== null) moveItem(dragFrom, dropTo);
        });
      });

      stage.querySelector('#tl-check')?.addEventListener('click', async () => {
        checked = true;
        await recordStudyActivity({ memo: 1 });
        draw();
      });
      stage.querySelector('#tl-next')?.addEventListener('click', newRound);
      stage.querySelector('#tl-shuffle')?.addEventListener('click', newRound);
    };

    newRound();
  }

  // ---------------- ④ 누구일까요 (단서를 열수록 점수 감소) ----------------
  function mountWho() {
    const kings = content.kings || [];
    let totalScore = 0;
    let round = 0;
    let target = null;
    let clues = [];
    let openCount = 1;
    let choices = [];
    let picked = null;

    // 단서에 정답 이름이 그대로 나오면 ○○로 가려요
    const hideName = (text) => {
      const bare = target.name.replace(/\(.*?\)/g, '').trim();
      const names = [bare, ...bare.split(/[·,\s]+/), ...(target.name.match(/\(([^)]+)\)/)?.[1].split(/[·,]/) || [])]
        .map((n) => n.trim()).filter((n) => n.length >= 2 && !['대왕', '왕후', '장군', '선생', '스님', '대사', '국사'].includes(n))
        .sort((a, b) => b.length - a.length);
      return names.reduce((t, n) => t.split(n).join('○○'), text);
    };

    const nextQuestion = () => {
      round += 1;
      target = kings[Math.floor(Math.random() * kings.length)];
      // 단서 목록 구성 (구체적 사료 단서 + 업적)
      clues = [
        ...(target.did || []).map(d => d),
        ...(target.clue?.length ? [`사료 핵심 낱말: ${target.clue.join(', ')}`] : []),
        `활동 시대: ${target.era} (${target.group})`,
      ].map(hideName);
      openCount = 1;
      picked = null;

      // 같은 시대 위주로 3명의 오답 후보 선택
      const sameEra = shuffle(kings.filter(k => k.name !== target.name && resolveEra(k.era).id === resolveEra(target.era).id));
      const others = shuffle(kings.filter(k => k.name !== target.name && !sameEra.includes(k)));
      const distractors = [...sameEra, ...others].slice(0, 3);
      choices = shuffle([target, ...distractors]);
      draw();
    };

    const draw = () => {
      const potentialPts = Math.max(20, 100 - (openCount - 1) * 20);
      const canOpenMore = !picked && openCount < clues.length;

      stage.innerHTML = `
        <div class="srs-stage">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <span class="badge badge-celadon tnum">${round}번째 추리 · 맞히면 +${potentialPts}점</span>
            <span class="badge badge-gold tnum">누적 점수 ${totalScore}점</span>
          </div>

          <div class="panel">
            <h2 class="section-title">이 설명에 해당하는 왕·인물은 누구일까요?</h2>
            <p class="muted-note" style="margin-top:4px;">단서를 하나 더 열 때마다 받을 수 있는 점수가 20점씩 줄어들어요.</p>

            <div class="clue-stack">
              ${clues.slice(0, openCount).map((c, i) => `
                <div class="clue-box">
                  <strong style="color:var(--celadon);margin-right:6px;">단서 ${i + 1}</strong>
                  <span>${esc(c)}</span>
                </div>
              `).join('')}
            </div>

            ${canOpenMore ? `
              <button type="button" class="btn btn-secondary btn-sm" id="who-more-clue">
                단서 하나 더 열기 (${openCount}/${clues.length} · −20점)
              </button>
            ` : ''}

            <div class="grid-2" style="margin-top:16px;">
              ${choices.map(ch => {
                let cls = 'btn btn-ghost';
                if (picked) {
                  if (ch.name === target.name) cls = 'btn btn-primary';
                  else if (ch.name === picked) cls = 'btn btn-seal';
                }
                return `<button type="button" class="${cls}" data-who-pick="${esc(ch.name)}" ${picked ? 'disabled' : ''}>${esc(ch.name)}</button>`;
              }).join('')}
            </div>

            ${picked ? `
              <div class="panel ${picked === target.name ? 'panel-accent' : 'panel-seal'}" style="margin-top:16px;">
                <strong>${picked === target.name ? `정답! ${esc(target.name)} (+${potentialPts}점)` : `아쉬워요! 정답은 「${esc(target.name)}」이에요.`}</strong>
                <p class="muted-note" style="margin-top:6px;">${esc(target.era)} · ${esc(target.group)}</p>
                <ul class="core-points" style="margin-top:8px;">
                  ${(target.did || []).map(d => `<li>${esc(d)}</li>`).join('')}
                </ul>
                <button type="button" class="btn btn-primary" id="who-next" style="margin-top:12px;">다음 인물 추리 →</button>
              </div>
            ` : ''}
          </div>
        </div>
      `;

      stage.querySelector('#who-more-clue')?.addEventListener('click', () => {
        openCount = Math.min(clues.length, openCount + 1);
        draw();
      });

      stage.querySelectorAll('[data-who-pick]').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (picked) return;
          picked = btn.dataset.whoPick;
          if (picked === target.name) totalScore += potentialPts;
          await recordStudyActivity({ memo: 1 });
          draw();
        });
      });

      stage.querySelector('#who-next')?.addEventListener('click', nextQuestion);
    };

    nextQuestion();
  }

  // ---------------- ⑤ 헷갈리는 짝 분류하기 ----------------
  function mountPair() {
    const compares = content.compare || [];
    let pairIdx = Math.floor(Math.random() * compares.length);
    let cards = [];
    let picks = {};
    let graded = false;

    const loadPair = (i) => {
      pairIdx = ((i % compares.length) + compares.length) % compares.length;
      const comp = compares[pairIdx];
      const buckets = ['a', 'b', ...(comp.c ? ['c'] : [])];
      const raw = [];
      buckets.forEach(bk => {
        (comp[bk]?.points || []).forEach((pt, idx) => {
          raw.push({ id: `${bk}_${idx}`, answer: bk, text: pt });
        });
      });
      cards = shuffle(raw);
      picks = {};
      graded = false;
      draw();
    };

    const draw = () => {
      const comp = compares[pairIdx];
      const buckets = ['a', 'b', ...(comp.c ? ['c'] : [])];
      const allPicked = cards.every(c => picks[c.id]);
      const okCount = graded ? cards.filter(c => picks[c.id] === c.answer).length : 0;

      stage.innerHTML = `
        <div class="panel" style="margin-bottom:16px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
          <div>
            <span class="badge badge-celadon tnum">${pairIdx + 1} / ${compares.length}</span>
            <h2 class="section-title" style="margin-top:4px;">${esc(comp.title)}</h2>
            <p class="muted-note">아래 설명이 어느 쪽에 해당하는지 눌러서 분류해 보세요.</p>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-ghost btn-sm" id="pair-prev">← 이전 짝</button>
            <button type="button" class="btn btn-ghost btn-sm" id="pair-rand">무작위</button>
            <button type="button" class="btn btn-ghost btn-sm" id="pair-next">다음 짝 →</button>
          </div>
        </div>

        <div class="pair-buckets">
          ${buckets.map(bk => {
            const assigned = cards.filter(c => picks[c.id] === bk);
            return `
              <div class="pair-bucket">
                <h4>${esc(comp[bk].name)} (${assigned.length})</h4>
                ${assigned.length ? `
                  <ul class="core-points" style="font-size:0.86rem;">
                    ${assigned.map(c => `
                      <li style="${graded ? (c.answer === bk ? 'color:var(--ok);font-weight:700;' : 'color:var(--seal);text-decoration:line-through;') : ''}">
                        ${esc(c.text)}
                      </li>
                    `).join('')}
                  </ul>
                ` : `<p class="muted-note" style="font-size:0.82rem;">아직 분류한 설명이 없어요.</p>`}
              </div>`;
          }).join('')}
        </div>

        <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:16px;">
          ${cards.map(c => {
            const chosen = picks[c.id];
            const isOk = graded && chosen === c.answer;
            const isBad = graded && chosen !== c.answer;
            return `
              <div class="pair-item-card" style="${isOk ? 'border-color:var(--ok);background:var(--ok-soft);' : isBad ? 'border-color:var(--seal);background:var(--seal-soft);' : ''}">
                <p style="font-weight:600;">${esc(c.text)}</p>
                <div class="chip-row">
                  ${buckets.map(bk => `
                    <button type="button" class="chip ${chosen === bk ? 'is-active' : ''}"
                      data-pair-card="${c.id}" data-pair-bucket="${bk}" ${graded ? 'disabled' : ''}>
                      ${esc(comp[bk].name)}
                    </button>
                  `).join('')}
                  ${isBad ? `<span class="badge badge-ok">정답: ${esc(comp[c.answer].name)}</span>` : ''}
                </div>
              </div>`;
          }).join('')}
        </div>

        ${graded ? `
          <div class="panel panel-gold" style="margin-bottom:14px;">
            <strong>구별 요령 (${okCount}/${cards.length}개 정답)</strong>
            <p style="margin-top:6px;">${esc(comp.tip)}</p>
          </div>
        ` : ''}

        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          ${!graded
            ? `<button type="button" class="btn btn-primary" id="pair-grade" ${!allPicked ? 'disabled' : ''}>분류 채점하기</button>`
            : `<button type="button" class="btn btn-primary" id="pair-go-next">다음 헷갈리는 짝 →</button>`}
        </div>
      `;

      stage.querySelectorAll('[data-pair-card]').forEach(btn => {
        btn.addEventListener('click', () => {
          picks[btn.dataset.pairCard] = btn.dataset.pairBucket;
          draw();
        });
      });

      stage.querySelector('#pair-grade')?.addEventListener('click', async () => {
        graded = true;
        await recordStudyActivity({ memo: 1 });
        draw();
      });
      stage.querySelector('#pair-prev')?.addEventListener('click', () => loadPair(pairIdx - 1));
      stage.querySelector('#pair-next')?.addEventListener('click', () => loadPair(pairIdx + 1));
      stage.querySelector('#pair-go-next')?.addEventListener('click', () => loadPair(pairIdx + 1));
      stage.querySelector('#pair-rand')?.addEventListener('click', () => loadPair(Math.floor(Math.random() * compares.length)));
    };

    loadPair(pairIdx);
  }

  // ---------------- ⑥ 사전처럼 찾아보기 (왕·인물 / 문화유산 / 비교 자료) ----------------
  let dictSub = 'kings';
  let dictSearch = '';
  let dictEra = '전체';

  function mountDict() {
    const kings = content.kings || [];
    const heritage = content.heritage || [];
    const compare = content.compare || [];

    const draw = (listOnly = false) => {
      const q = dictSearch.trim().toLowerCase();
      let listHtml = '';

      if (dictSub === 'kings') {
        const items = kings.filter(k =>
          (dictEra === '전체' || resolveEra(k.era).name === dictEra) &&
          (!q || `${k.name} ${k.era} ${(k.did || []).join(' ')} ${(k.clue || []).join(' ')}`.toLowerCase().includes(q))
        );
        listHtml = items.length ? `
          <div class="grid-2">
            ${items.map(k => {
              const e = resolveEra(k.era);
              return `
                <article class="panel era-themed" style="--era-light:${e.color};--era-dark:${e.darkColor};--era-soft-light:${e.soft};--era-soft-dark:${e.darkSoft};">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
                    <h3 style="font-size:1.1rem;">${esc(k.name)}</h3>
                    <span class="era-tag">${eraEmblemSvg(e, 16)} ${esc(k.era)} · ${esc(k.group)}</span>
                  </div>
                  <ul class="core-points" style="font-size:0.9rem;margin-bottom:10px;">
                    ${(k.did || []).map(d => `<li>${esc(d)}</li>`).join('')}
                  </ul>
                  ${k.clue?.length ? `<div class="chip-row">${k.clue.map(c => `<span class="badge badge-celadon">${esc(c)}</span>`).join('')}</div>` : ''}
                </article>`;
            }).join('')}
          </div>` : `<p class="muted-note" style="text-align:center;padding:24px;">찾는 왕이나 인물이 없어요.</p>`;
      } else if (dictSub === 'heritage') {
        const items = heritage.filter(h =>
          (dictEra === '전체' || resolveEra(h.era).name === dictEra) &&
          (!q || `${h.name} ${h.era} ${h.kind} ${h.point} ${h.confuse}`.toLowerCase().includes(q))
        );
        listHtml = items.length ? `
          <div class="grid-2">
            ${items.map(h => {
              const e = resolveEra(h.era);
              return `
                <article class="panel era-themed" style="--era-light:${e.color};--era-dark:${e.darkColor};--era-soft-light:${e.soft};--era-soft-dark:${e.darkSoft};">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
                    <h3 style="font-size:1.06rem;">${esc(h.name)}</h3>
                    <span class="era-tag">${esc(h.era)} · ${esc(h.kind)}</span>
                  </div>
                  <p style="font-size:0.92rem;color:var(--ink-2);margin-bottom:8px;">${esc(h.point)}</p>
                  ${h.confuse ? `<p style="font-size:0.84rem;color:var(--seal);background:var(--seal-soft);padding:8px 10px;border-radius:8px;"><strong>구별 포인트:</strong> ${esc(h.confuse)}</p>` : ''}
                </article>`;
            }).join('')}
          </div>` : `<p class="muted-note" style="text-align:center;padding:24px;">찾는 문화유산이 없어요.</p>`;
      } else {
        const items = compare.filter(c => {
          if (!q) return true;
          const blob = [c.title, c.tip, c.a?.name, ...(c.a?.points || []), c.b?.name, ...(c.b?.points || []), c.c?.name, ...(c.c?.points || [])].join(' ').toLowerCase();
          return blob.includes(q);
        });
        listHtml = items.length ? `
          <div style="display:flex;flex-direction:column;gap:14px;">
            ${items.map(c => {
              const cols = ['a', 'b', ...(c.c ? ['c'] : [])];
              return `
                <article class="panel">
                  <h3 style="font-size:1.12rem;margin-bottom:12px;">${esc(c.title)}</h3>
                  <div class="pair-buckets" style="margin-bottom:10px;">
                    ${cols.map(bk => `
                      <div class="pair-bucket" style="min-height:auto;">
                        <h4>${esc(c[bk].name)}</h4>
                        <ul class="core-points" style="font-size:0.88rem;">
                          ${(c[bk].points || []).map(p => `<li>${esc(p)}</li>`).join('')}
                        </ul>
                      </div>
                    `).join('')}
                  </div>
                  <p style="font-size:0.88rem;padding:10px 12px;border-radius:8px;background:var(--gold-soft);"><strong>핵심 구별:</strong> ${esc(c.tip)}</p>
                </article>`;
            }).join('')}
          </div>` : `<p class="muted-note" style="text-align:center;padding:24px;">찾는 비교 자료가 없어요.</p>`;
      }

      if (listOnly) { stage.querySelector('#dict-list').innerHTML = listHtml; return; }
      stage.innerHTML = `
        <div class="panel" style="margin-bottom:16px;display:flex;flex-direction:column;gap:12px;">
          <div class="chip-row">
            <button type="button" class="chip ${dictSub === 'kings' ? 'is-active' : ''}" data-dict-sub="kings">왕·인물 (${kings.length})</button>
            <button type="button" class="chip ${dictSub === 'heritage' ? 'is-active' : ''}" data-dict-sub="heritage">문화유산 (${heritage.length})</button>
            <button type="button" class="chip ${dictSub === 'compare' ? 'is-active' : ''}" data-dict-sub="compare">비교 자료 (${compare.length})</button>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;">
            <input type="search" id="dict-search-input" class="input" style="flex:1 1 240px;"
              value="${esc(dictSearch)}" placeholder="이름·업적·사료 낱말로 찾아보세요">
            ${dictSub !== 'compare' ? `
              <select id="dict-era-sel" class="input" style="max-width:200px;" aria-label="시대 필터">
                <option value="전체">전체 시대</option>
                ${ERAS.map(e => `<option value="${esc(e.name)}" ${dictEra === e.name ? 'selected' : ''}>${esc(e.name)}</option>`).join('')}
              </select>
            ` : ''}
          </div>
        </div>
        <div id="dict-list">${listHtml}</div>
      `;

      stage.querySelectorAll('[data-dict-sub]').forEach(b => {
        b.addEventListener('click', () => { dictSub = b.dataset.dictSub; draw(); });
      });
      const inp = stage.querySelector('#dict-search-input');
      inp.addEventListener('input', () => {
        dictSearch = inp.value;
        draw(true); // 입력 칸은 그대로 두고 목록만 (한글이 끊기지 않게)
      });
      stage.querySelector('#dict-era-sel')?.addEventListener('change', (e) => {
        dictEra = e.target.value;
        draw();
      });
    };

    draw();
  }

  const mountActive = () => {
    updateTabUI();
    if (activeTab === 'srs') mountSrs();
    else if (activeTab === 'ox') mountOx();
    else if (activeTab === 'timeline') mountTimeline();
    else if (activeTab === 'who') mountWho();
    else if (activeTab === 'pair') mountPair();
    else mountDict();
  };

  container.querySelectorAll('[data-memo-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.memoTab;
      mountActive();
    });
  });

  // 스페이스바로 카드 뒤집기 (SRS 탭)
  const onKeyDown = (e) => {
    if (activeTab !== 'srs') return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return;
    if (e.code === 'Space') {
      const btn = stage.querySelector('#srs-flip-btn');
      if (btn) { e.preventDefault(); btn.click(); }
    }
  };
  document.addEventListener('keydown', onKeyDown);

  mountActive();
  return () => document.removeEventListener('keydown', onKeyDown);
}
