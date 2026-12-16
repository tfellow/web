/** 자리의 번호는 seats 배열의 첨자예요. 학생은 항상 id로 참조해요. */
(function (make) {
  const api = make();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.SeatEngine = api;
})(function () {
  'use strict';
  const range = n => Array.from({ length: n }, (_, i) => i);
  const limit = (n, lo, hi) => Math.max(lo, Math.min(hi, Math.trunc(+n || 0)));
  const mod = (i, n) => (i % n + n) % n;

  // 마지막 줄에서 혼자 앉는 수, 비어 있는 책상 수 순으로 최소화해요.
  function tail(widths, count) {
    let best, cost = Infinity;
    function visit(i, left, row, penalty) {
      if (penalty >= cost) return;
      if (!left) {
        best = row.concat(widths.slice(i).map(() => 0));
        cost = penalty;
        return;
      }
      if (i === widths.length) return;
      const w = widths[i];
      for (let k = Math.min(w, left); k >= 0; k--) {
        visit(i + 1, left - k, row.concat(k), penalty + (k === 1 ? 100 : 0) + (k ? w - k : 0));
      }
    }
    visit(0, count, [], 0);
    return best;
  }

  function teams(n, k, mode) {
    const full = Math.floor(n / k), rem = n % k;
    if (!rem || !full) return full ? Array(full).fill(k) : [n];
    if (mode === 'small' && rem > 1) return [...Array(full).fill(k), rem];
    // 2명씩 나눈 뒤 한 명이 남을 때도 혼자인 모둠은 만들지 않아요.
    const count = mode === 'spread' || n < (full + 1) * 2 ? full : full + 1;
    return range(count).map(i => Math.floor(n / count) + +(i < n % count));
  }

  /**
   * @param {{type?:'rows'|'groups'|'u', widths?:number[], rows?:number,
   * solo?:'alone'|'join', size?:number, remainder?:'small'|'spread'|'even',
   * dx?:number, dy?:number, reverse?:boolean}} config 0줄이면 자동으로 맞춰요.
   * @param {number} n 인원
   * @returns {{type:string, n:number, cols:number, rows:number, blocks:Array,
   * seats:Array, widths:number[], config:Object, singles:number, adjusted:boolean}}
   * block은 한 줄의 짝 또는 한 모둠이에요. zone은 분단 또는 모둠 번호(0부터)예요.
   */
  function buildLayout(config = {}, n = 0) {
    n = limit(n, 0, 40);
    const type = ['groups', 'u'].includes(config.type) ? config.type : 'rows';
    const blocks = [], seats = [];
    let rows, cols, widths, singles = 0, adjusted = false;
    function add(row, col, size) {
      if (size) blocks.push({ row, col, size });
    }
    if (type === 'groups') {
      const k = limit(config.size || 4, 2, 6);
      const sizes = teams(n, k, config.remainder);
      adjusted = n > k && n % k === 1 && config.remainder === 'small';
      cols = Math.min(sizes.length, Math.ceil(Math.sqrt(sizes.length * 1.25)));
      if (sizes.length === 4) cols = 2;
      if (sizes.length === 7) cols = 4;
      rows = Math.ceil(sizes.length / cols);
      sizes.forEach((size, i) => add(Math.floor(i / cols), i % cols, size));
      widths = Array(cols).fill(Math.max(2, Math.ceil(Math.max(...sizes) / 2)));
    } else if (type === 'u') {
      cols = 3;
      const base = Math.min(n, n % 2 ? 7 : 6);
      const arm = (n - base) / 2;
      rows = Math.ceil(arm / 2) + 1;
      widths = [2, 3, 2];
      for (let i = 0; i < rows - 1; i++) {
        for (const c of [0, 2]) add(i, c, Math.min(arm - i * 2, 2));
      }
      const edge = Math.min(2, Math.floor(base / 3));
      add(rows - 1, 0, edge);
      add(rows - 1, 1, base - 2 * edge);
      add(rows - 1, 2, edge);
    } else {
      const w = Array.isArray(config.widths) && config.widths.length ?
        config.widths.slice(0, 7).map(x => limit(x, 1, 4)) : [2, 2, 2];
      const total = w.reduce((a, b) => a + b);
      const min = Math.max(1, Math.ceil(n / total));
      const lines = range(min - 1).map(() => w.slice());
      const last = tail(w, n ? n % total || total : 0);
      lines.push(last);
      const alone = w.includes(2) ? last.flatMap((v, i) => v === 1 ? [i] : []) : [];
      singles = alone.length;
      if (config.solo === 'join') {
        for (const i of alone) {
          const target = lines.slice().reverse().find(line => line.includes(2));
          if (!target) break;
          target[target.indexOf(2)]++;
          last[i] = 0;
        }
        if (!last.some(Boolean) && lines.length > 1) lines.pop();
      }
      if (config.rows) {
        while (lines.length < limit(config.rows, 1, 40)) lines.push(w.slice());
      }
      rows = lines.length;
      cols = w.length;
      widths = Array(cols);
      const column = c => mod(c + (+config.dx || 0), cols);
      w.forEach((v, c) => { widths[column(c)] = v; });
      lines.forEach((line, r) => line.forEach((size, c) => {
        const row = mod((config.reverse ? rows - r - 1 : r) + (+config.dy || 0), rows);
        add(row, column(c), size);
      }));
      blocks.sort((a, b) => a.row - b.row || a.col - b.col);
    }

    blocks.forEach((b, block) => {
      widths[b.col] = Math.max(widths[b.col], type === 'groups' ? 0 : b.size);
      b.zone = type === 'groups' ? block : b.col;
      b.parts = type === 'groups' && b.size === 5 ? [2, 3] : type === 'groups' && b.size > 2 ?
        [Math.ceil(b.size / 2), Math.floor(b.size / 2)] : [b.size];
      b.ids = [];
      b.parts.forEach((part, y) => {
        for (let x = 0; x < part; x++) {
          const id = seats.length;
          b.ids.push(id);
          seats.push({ id, block, zone: b.zone, row: b.row, col: b.col, x, y,
            key: [type, b.row, b.col, x, y].join('/'),
            front: b.row < (type === 'groups' ? Math.ceil(rows / 2) : 2),
            back: b.row === rows - 1 });
        }
      });
    });
    return { type, n, cols, rows, widths, blocks, seats, singles, adjusted, config: { ...config, type } };
  }

  /** 각 자리에서 짝이 되는 자리, 앞뒤·대각선을 포함한 가까운 자리를 돌려줘요. */
  function neighbours(layout) {
    const center = s => s.col + (layout.cols - layout.blocks.filter(b => b.row === s.row).length) / 2;
    const centers = layout.type === 'groups' ? layout.seats.map(center) : [];
    return layout.seats.map(a => {
      const mates = [], near = [];
      for (const b of layout.seats) {
        if (a.id === b.id) continue;
        const group = layout.type === 'groups';
        if (a.block === b.block && (group || Math.abs(a.x - b.x) === 1)) mates.push(b.id);
        if (Math.abs(a.row - b.row) > 1) continue;
        const delta = b.col - a.col;
        const touching = group && (a.row === b.row ? Math.abs(delta) <= 1 : Math.abs(centers[a.id] - centers[b.id]) < 1);
        if (group ? touching :
          !delta ? Math.abs(a.x - b.x) <= 1 :
          delta === 1 ? a.x === layout.blocks[a.block].size - 1 && !b.x :
          delta === -1 && b.x === layout.blocks[b.block].size - 1 && !a.x) near.push(b.id);
      }
      return { mates, near };
    });
  }

  /** 인쇄·화면에 공통으로 쓰는 직사각형의 180도 회전이에요. */
  function rotate({ x, y, w, h }, width, height) {
    return { x: width - x - w, y: height - y - h, w, h };
  }

  /** 실제로 만든 책상 묶음으로 설명을 계산해요. */
  function summarize(layout) {
    let left = layout.n;
    const sizes = layout.blocks.map(b => {
      const size = Math.min(left, b.size);
      left -= size;
      return size;
    }).filter(Boolean);
    const counts = sizes.reduce((o, s) => { o[s] = (o[s] || 0) + 1; return o; }, {});
    const desc = layout.type === 'groups' ? sizes.join('·') + '명씩' :
      [2, 3, 4, 1].filter(k => counts[k]).map(k =>
        (k === 1 ? '혼자' : k === 2 ? '짝' : k + '명 짝') + ' ' + counts[k]).join(' · ');
    return { sizes, counts, text: layout.n + '명 → ' + (desc || '빈 교실') };
  }

  /** 짝을 책상째 옮겨요. 폭과 빈칸이 다를 때도 학생이 겹치지 않아요. */
  function move(layout, assign, direction, locked = [], off = []) {
    const cfg = { ...layout.config };
    if (layout.type !== 'rows') return { reason: '분단형에서만 옮길 수 있어요.' };
    if (locked.length) return { reason: '고정한 자리를 먼저 풀어 주세요.' };
    const side = direction === 'side', flip = direction === 'flip';
    if ((side ? layout.cols : layout.rows) < 2) return { reason: side ? '분단이 하나예요.' : '한 줄만 있어요.' };
    if (side) cfg.dx = mod((cfg.dx || 0) + 1, layout.cols);
    else if (flip) {
      cfg.reverse = !cfg.reverse;
      cfg.dy = mod(-(cfg.dy || 0), layout.rows);
    } else cfg.dy = mod((cfg.dy || 0) + 1, layout.rows);
    const next = buildLayout(cfg, layout.n);
    const values = [], disabled = [];
    for (const b of layout.blocks) {
      const col = (b.col + +side) % layout.cols;
      const row = flip ? layout.rows - 1 - b.row : (b.row + +!side) % layout.rows;
      const dest = next.blocks.find(t => t.row === row && t.col === col);
      b.ids.forEach((id, i) => {
        values[dest.ids[i]] = assign[id] ?? null;
        if (off.includes(id)) disabled.push(dest.ids[i]);
      });
    }
    return { layout: next, assign: values, off: disabled };
  }

  function shuffle(a, rng) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /** 지난 배치를 위치와 짝 목록으로 줄여요. */
  function record(layout, assign) {
    const adj = neighbours(layout);
    const positions = [], pairs = [];
    layout.seats.forEach((s, i) => {
      if (assign[i] == null) return;
      positions.push([assign[i], s.key, s.back]);
      for (const j of adj[i].mates) if (j > i && assign[j] != null) pairs.push([assign[i], assign[j]]);
    });
    return { positions, pairs };
  }

  /**
   * @param {{layout:object,students:Array,rules?:{pairs?:Array,apart?:Array,front?:Array,
   * recent?:number,fair?:boolean,balance?:boolean},locks?:Object,off?:number[],absent?:Array,
   * history?:Array,rng?:Function,assign?:Array}} input
   * pairs는 [id,id], apart는 [id,id,'far'|'mate'], locks는 {자리번호:학생id}예요.
   * history는 최신 record부터 넣어요. assign을 넘기면 그 자리의 조건만 검사해요.
   * @returns {{assign:Array,violations:Array,score:number}} 작은 점수가 더 좋아요.
   */
  function arrange({ layout, students = [], rules = {}, locks = {}, off = [], absent = [],
    history = [], rng = Math.random, assign: fixed }) {
    const seats = layout.seats, m = seats.length;
    const people = students.filter(s => !absent.includes(s.id)), n = people.length;
    const index = new Map(people.map((s, i) => [s.id, i]));
    const adj = neighbours(layout);
    const rel = adj.map(({ mates, near }) => {
      const row = new Uint8Array(m);
      for (const j of near) row[j] = 1;
      for (const j of mates) row[j] = 2;
      return row;
    });
    const edges = range(n).map(() => []), links = [];
    const fronts = new Set((rules.front || []).map(id => index.get(id)).filter(i => i != null));
    function link([a, b, level], kind) {
      const i = index.get(a), j = index.get(b);
      if (i == null || j == null || i === j) return;
      const edge = { i, j, kind, far: level === 'far' };
      links.push(edge);
      edges[i].push(edge);
      edges[j].push(edge);
    }
    for (const p of rules.pairs || []) link(p, 'pair');
    for (const p of rules.apart || []) link(p, 'apart');
    const past = history.slice(0, rules.recent ?? 2);
    const previous = new Map((history[0]?.positions || []).map(([id, key, back]) => [id, { key, back }]));
    // 늘 짝궁으로 앉히는 두 학생은 지난 짝이어도 피하지 않아요.
    const seen = new Set((rules.pairs || []).map(([a, b]) => JSON.stringify([a, b].sort())));
    for (const h of past) for (const p of h.pairs || []) {
      const key = JSON.stringify(p.slice().sort());
      if (!seen.has(key)) link(p, 'recent');
      seen.add(key);
    }
    const strong = edges.map(list => list.filter(e => e.kind !== 'recent'));
    const pos = new Int32Array(n), seat = new Int32Array(m);
    const active = range(m).filter(i => !off.includes(i));
    const locked = new Set(), taken = new Set();
    const values = people.map(s => +s.visibleEussuk || 0);
    const mean = values.reduce((a, b) => a + b, 0) / (n || 1);
    const mix = layout.type === 'groups' && rules.balance;
    const totals = new Float64Array(layout.blocks.length);
    const scale = Math.max(1, ...values) ** 2;
    function put(i, s) {
      seat[s] = i;
      if (i >= 0) pos[i] = s;
    }
    function reset() {
      pos.fill(-1);
      seat.fill(-1);
      for (const s of active) {
        const i = index.get((fixed || locks)[s]);
        if (i == null || pos[i] >= 0) continue;
        put(i, s);
        taken.add(s);
        locked.add(i);
      }
    }
    reset();
    const free = active.filter(s => !taken.has(s));
    const ids = range(n).filter(i => !locked.has(i));
    function fails(e) {
      const a = pos[e.i], b = pos[e.j];
      if (a < 0 || b < 0) return false;
      return e.kind === 'pair' ? rel[a][b] !== 2 : rel[a][b] >= (e.far ? 1 : 2);
    }
    const preference = people.map(({ id }, i) => {
      const old = previous.get(id);
      return seats.map(s => (fronts.has(i) && !s.front ? 1000000 : 0) +
        (rules.fair !== false && old ? (s.key === old.key ? 8 : 0) +
          (old.back ? 4 * s.row / layout.rows : 0) : 0));
    });
    const penalty = e => fails(e) ? (e.kind === 'recent' ? 1000 : 100000000) : 0;
    function cost(i) {
      if (i < 0) return 0;
      let sum = preference[i][pos[i]];
      for (const e of edges[i]) sum += penalty(e);
      return sum;
    }
    function evaluate() {
      const violations = [];
      let score = 0;
      people.forEach(({ id }, i) => {
        const s = pos[i];
        if (s < 0) return;
        if (fronts.has(i) && !seats[s].front) violations.push({ kind: 'front', ids: [id] });
        score += preference[i][s];
      });
      for (const e of links) if (fails(e)) {
        score += penalty(e);
        violations.push({ kind: e.kind, ids: [people[e.i].id, people[e.j].id] });
      }
      if (mix) for (const v of totals) score += v * v / scale;
      return { assign: Array.from(seat, i => people[i]?.id ?? null), violations, score };
    }
    if (fixed) return evaluate();

    // 연결된 학생부터 가능한 자리가 적은 순으로 채워요.
    const constrained = ids.filter(i => strong[i].length || fronts.has(i));
    const needFront = ids.filter(i => fronts.has(i)).length;
    function seed(order, enforceFront, budget) {
      if (enforceFront && needFront > free.filter(s => seats[s].front).length) return false;
      const focus = shuffle(constrained.slice(), rng);
      function visit() {
        if (--budget < 0) return false;
        let who = -1, choices, priority = -1;
        for (const i of focus) {
          if (pos[i] >= 0 || (!enforceFront && !strong[i].length)) continue;
          const candidates = [];
          // 한 모둠의 빈자리는 강한 조건과 앞자리 여부가 모두 같아요.
          // 같은 선택을 자리 수만큼 반복하지 않고 모둠별로 한 번만 살펴요.
          const tried = layout.type === 'groups' ? new Set() : null;
          for (const s of order) {
            if (seat[s] >= 0 || (enforceFront && fronts.has(i) && !seats[s].front)) continue;
            if (tried) {
              if (tried.has(seats[s].block)) continue;
              tried.add(seats[s].block);
            }
            pos[i] = s;
            if (!strong[i].some(fails)) candidates.push(s);
            pos[i] = -1;
          }
          if (!candidates.length) return false;
          const weight = (m - candidates.length) * 100 + strong[i].length;
          if (weight > priority) { who = i; choices = candidates; priority = weight; }
        }
        if (who < 0) return true;
        for (const s of choices) {
          put(who, s);
          if (visit()) return true;
          pos[who] = seat[s] = -1;
          if (budget < 0) break;
        }
        return false;
      }
      return visit();
    }

    // 두 자리와 연결된 조건만 다시 계산해요. 두 당사자 사이의 관계는 뒤집어도 같아요.
    function improve(order) {
      totals.fill(0);
      if (mix) for (const s of active) if (seat[s] >= 0) totals[seats[s].block] += values[seat[s]] - mean;
      for (let pass = 0; pass < 9; pass++) {
        let changed = false;
        shuffle(order, rng);
        for (let x = 0; x < order.length; x++) {
          const a = order[x], g = seats[a].block;
          for (let y = x + 1; y < order.length; y++) {
            const b = order[y], h = seats[b].block, i = seat[a], j = seat[b];
            if (i === j) continue;
            const before = cost(i) + cost(j);
            if (!mix && before === 0) continue;
            put(i, b); put(j, a);
            const d = mix && g !== h ? (values[j] ?? mean) - (values[i] ?? mean) : 0;
            const change = cost(i) + cost(j) - before + 2 * d * (totals[g] - totals[h] + d) / scale;
            if (change < -1e-8) {
              totals[g] += d; totals[h] -= d;
              changed = true;
            } else { put(i, a); put(j, b); }
          }
        }
        if (!changed) break;
      }
    }
    let best, strict = true, relax = false, misses = 0;
    for (let attempt = 0; attempt < 10; attempt++) {
      reset();
      const order = shuffle(free.slice(), rng);
      if (!relax && !seed(order, strict, attempt < 2 ? 1000 : 200)) {
        // 첫 선택에 따라 탐색 한도에 걸려도 다른 순서로 다시 시도해요.
        if (++misses >= 3) {
          if (strict) strict = false;
          else relax = true;
          misses = 0;
        }
      }
      const rest = order.filter(s => seat[s] < 0);
      shuffle(ids, rng).filter(i => pos[i] < 0).slice(0, rest.length).forEach((i, k) => put(i, rest[k]));
      improve(order);
      const result = evaluate();
      if (!best || result.score < best.score) best = result;
      if (!best.score) break;
    }
    return best;
  }
  return { buildLayout, neighbours, summarize, arrange, rotate, move, record };
});
