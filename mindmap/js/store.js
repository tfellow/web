/* 지도 한 장의 자료 (Claude, 2026-12-29): 바로 보이기, 저장, 친구와 함께 고치기, 되돌리기, 인터넷이 끊겨도 이어 쓰기. 고치지 않는다.
   base = 서버가 확인해 준 것, ops = 아직 확인받지 못한 내 변경, view = base 위에 ops를 얹은 것(화면은 view만 그린다) */
const FIELDS = ['parent', 'link', 'pos', 'side', 'text', 'note', 'emoji', 'color', 'mark', 'fix', 'seed', 'by', 'born']
const full = (x) => ({ id: x.id, parent: x.parent ?? null, link: x.link ?? null, pos: x.pos ?? 0, side: x.side ?? 0, text: x.text ?? '', note: x.note ?? '', emoji: x.emoji ?? '', color: x.color ?? 0, mark: x.mark ?? 0, fix: !!x.fix, seed: !!x.seed, by: x.by ?? 0, born: x.born ?? 0 })
const same = (a, b) => FIELDS.every((f) => a[f] === b[f])
export const WHY = {
  friend: '친구가 쓴 생각은 고칠 수 없어요.',
  branch: '친구의 생각이 이어져 있어서 지울 수 없어요.',
  fix: '선생님이 만든 틀이라 바꿀 수 없어요.',
  gone: '그 사이에 지워진 생각이에요.',
  loop: '자기 아래에 있는 생각 밑으로는 옮길 수 없어요.',
  full: '한 지도에는 생각을 600개까지 넣을 수 있어요.',
  empty: '생각을 한 글자라도 써 주세요.',
  bad: '바꾸지 못했어요. 다시 해 주세요.',
}
export const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => (b % 36).toString(36)).join('')

/* ---------- 순수 함수: 지도(Map id → 생각) 다루기 ---------- */
export const byPos = (a, b) => a.pos - b.pos || a.born - b.born || (a.id < b.id ? -1 : 1)
export function childrenOf(view) {
  const m = new Map()
  for (const x of view.values()) if (x.parent && !x.link) (m.get(x.parent) || m.set(x.parent, []).get(x.parent)).push(x)
  for (const l of m.values()) l.sort(byPos)
  return m
}
export function under(view, id, kids = childrenOf(view)) { // 이 생각과 그 아래 모두, 위에서부터
  const out = [id]
  for (let i = 0; i < out.length; i++) for (const c of kids.get(out[i]) || []) out.push(c.id)
  return out
}
function apply(base, ops, n) {
  if (!ops.length) return base
  const v = new Map(base)
  for (const o of ops) {
    const x = v.get(o.id)
    if (o.op === 'add') {
      if (x) continue
      let p = o.parent
      if (o.link ? !v.has(p) || !v.has(o.link) : !v.has(p)) { if (o.link) continue; p = 'root' }
      v.set(o.id, full({ ...o, parent: p, by: n, born: o.born }))
    } else if (o.op === 'set' && x) {
      const y = { ...x }
      for (const f of ['text', 'note', 'emoji', 'color', 'mark', 'pos', 'side', 'fix']) if (f in o) y[f] = o[f]
      if ('parent' in o && o.id !== 'root' && v.has(o.parent) && !under(v, o.id).includes(o.parent)) y.parent = o.parent
      v.set(o.id, y)
    } else if (o.op === 'del' && x && o.id !== 'root') {
      const ids = new Set(x.link ? [o.id] : under(v, o.id))
      for (const y of [...v.values()]) if (ids.has(y.id) || (y.link && (ids.has(y.parent) || ids.has(y.link)))) v.delete(y.id)
    } else if (o.op === 'back') {
      for (const y of o.keep || []) if (!v.has(y.id) && v.has(y.parent) && (!y.link || v.has(y.link))) v.set(y.id, y)
    }
  }
  return v
}

export class MapStore {
  constructor(id, { call, who = '', onChange = () => {}, onStatus = () => {}, onReject = () => {}, storage = globalThis.localStorage, doc = globalThis.document, slow = 1 } = {}) {
    Object.assign(this, { id, call, onChange, onStatus, onReject, storage, doc, slow })
    this.key = 'mm.out.' + who + '.' + id
    this.base = new Map(); this.view = new Map(); this.people = new Map(); this.here = []
    this.map = null; this.role = null; this.me = 0; this.rev = 0; this.status = 'loading'
    this.ops = []; this.sent = 0; this.undos = []; this.redos = []; this.quiet = 0; this.node = ''; this.group = null
    try { this.ops = JSON.parse(storage?.getItem(this.key) || '[]') } catch {}
    this.wake = () => (doc.hidden ? this.flush() : this.now())
    doc?.addEventListener('visibilitychange', this.wake)
    this.ready = this.now()
  }

  /* ---------- 읽기 ---------- */
  get root() { return this.view.get('root') }
  get kids() { return (this._kids ??= childrenOf(this.view)) } // Map 부모 id → 자식 배열(차례대로). 바뀌기 전까지 다시 계산하지 않는다
  get links() { return [...this.view.values()].filter((x) => x.link) }
  get editable() { return ['boss', 'edit', 'add'].includes(this.role) }
  get saved() { return !this.ops.length }
  under(id) { return under(this.view, id, this.kids) }
  person(n) { return this.people.get(n) || null }
  // 할 수 없으면 까닭(WHY의 이름)을, 할 수 있으면 ''를 돌려준다. what: edit | del | move
  cannot(id, what = 'edit') {
    const x = this.view.get(id)
    if (!x) return 'gone'
    if (!this.editable) return 'bad'
    if (id === 'root' && what !== 'edit') return 'bad'
    if (this.role === 'boss') return ''
    if (x.fix) return 'fix'
    if (this.role === 'add' && x.by !== this.me) return 'friend'
    if (what === 'del' && !x.link) for (const i of this.under(id)) {
      const y = this.view.get(i)
      if (y.fix) return 'fix'
      if (this.role === 'add' && y.by !== this.me) return 'branch'
    }
    return ''
  }

  /* ---------- 고치기 (모두 바로 화면에 보이고, 뒤에서 저장된다) ---------- */
  // 새 생각. at = {before: 형제 id} | {after: 형제 id} | {pos, side}. 돌려주는 값은 새 id, 못 하면 null
  add(parent, x = {}, at = {}) {
    if (!this.editable || !this.view.has(parent) || this.view.get(parent).link || !((x.text || '').trim() || x.emoji)) return null
    const id = newId()
    const top = parent === 'root'
    const side = top ? at.side || (at.before || at.after ? this.view.get(at.before || at.after)?.side : 0) || this.lighter() : 0
    this.do([{ op: 'add', id, parent, pos: at.pos ?? this.slot(parent, at), side, text: (x.text || '').trim().slice(0, 120), note: x.note || '', emoji: x.emoji || '', color: x.color ?? (top ? this.fresh() : 0), mark: x.mark || 0, born: Math.floor(Date.now() / 1000) }])
    return id
  }
  // 나무 모양으로 한꺼번에: [{text, note, emoji, children: [...]}]. 되돌리기 한 번에 모두 사라진다
  addTree(parent, list) {
    return this.batch(() => {
      const put = (p, l) => l.map((t) => { const id = this.add(p, t); if (id && t.children?.length) put(id, t.children); return id })
      return put(parent, list)
    })
  }
  set(id, patch) { // {text, note, emoji, color, mark}
    const x = this.view.get(id), why = this.cannot(id)
    if (why) return this.onReject(why), false
    const p = Object.fromEntries(Object.entries(patch).filter(([k, v]) => ['text', 'note', 'emoji', 'color', 'mark', 'fix'].includes(k) && v !== x[k]))
    if ('text' in p) { p.text = p.text.trim().slice(0, 120); if (!p.text && !(p.emoji ?? x.emoji) && !x.link) return this.onReject('empty'), false }
    if (Object.keys(p).length) this.do([{ op: 'set', id, ...p }])
    return true
  }
  move(id, parent, at = {}) { // 다른 생각 밑으로, 또는 형제 사이로
    const why = this.cannot(id, 'move') || (!this.view.has(parent) ? 'gone' : this.under(id).includes(parent) ? 'loop' : '')
    if (why) return this.onReject(why), false
    const o = { op: 'set', id, parent, pos: at.pos ?? this.slot(parent, at, id) }
    if (parent === 'root') {
      o.side = at.side || (at.before || at.after ? this.view.get(at.before || at.after)?.side : 0) || this.view.get(id).side || this.lighter()
      if (!this.view.get(id).color) o.color = this.fresh()
    }
    this.do([o])
    return true
  }
  del(id) { // 아래 생각과 이어진 선도 함께 지워진다
    const why = this.cannot(id, 'del')
    if (why) return this.onReject(why), false
    this.do([{ op: 'del', id }])
    return true
  }
  link(a, b, text = '') { // 두 생각을 잇는 선
    if (!this.editable || a === b || !this.view.has(a) || !this.view.has(b) || this.links.some((l) => (l.parent === a && l.link === b) || (l.parent === b && l.link === a))) return null
    const id = newId()
    this.do([{ op: 'add', id, parent: a, link: b, text: text.trim().slice(0, 40), born: Math.floor(Date.now() / 1000) }])
    return id
  }
  batch(fn) { // 여러 변경을 되돌리기 한 번으로 묶는다
    if (this.group) return fn()
    this.group = []
    let out
    try { out = fn() } finally {
      const g = this.group
      this.group = null
      if (g.length) this.keep(this.undos, { back: g.flatMap((e) => e.back).reverse(), mine: Object.assign({}, ...g.map((e) => e.mine)) })
    }
    return out
  }
  get canUndo() { return this.editable && this.undos.length > 0 }
  get canRedo() { return this.editable && this.redos.length > 0 }
  undo() { return this.step(this.undos, this.redos) }
  redo() { return this.step(this.redos, this.undos) }
  // 지금 고치고 있는 생각을 친구 화면에 알려 준다 ('' = 없음)
  focus(id = '') { if (this.node !== id) { this.node = id; if (this.shared) this.soon(400) } }
  // 모습·완성 표시. {look, shape, done}
  async save(patch) { Object.assign(this.map, patch); this.emit(new Set(), new Set(), true); await this.call('map.save', { map: this.id, ...patch }); await this.now() }

  /* ---------- 안에서 쓰는 것 ---------- */
  slot(parent, { before, after } = {}, skip) {
    const l = (this.kids.get(parent) || []).filter((x) => x.id !== skip)
    let i = before ? l.findIndex((x) => x.id === before) : after ? l.findIndex((x) => x.id === after) + 1 : l.length
    if (i < 0) i = l.length
    const a = l[i - 1]?.pos, b = l[i]?.pos
    const p = a === undefined ? (b === undefined ? 1 : b - 1) : b === undefined ? a + 1 : (a + b) / 2
    return Math.round(p * 1e9) / 1e9
  }
  lighter() { // 가지가 적은 쪽. 1 오른쪽, -1 왼쪽
    let n = 0
    for (const x of this.kids.get('root') || []) n += (x.side || 1) * this.under(x.id).filter((i) => !this.kids.get(i)?.length).length
    return n > 0 ? -1 : 1
  }
  fresh() { // 덜 쓴 가지 색 1~10
    const used = Array(11).fill(0)
    for (const x of this.kids.get('root') || []) used[x.color <= 10 ? x.color : 0]++
    let best = 1
    for (let i = 2; i <= 10; i++) if (used[i] < used[best]) best = i
    return best
  }
  do(ops, stack = this.undos) {
    const e = { back: [], mine: {} }
    for (const o of ops) {
      const x = this.view.get(o.id)
      if (o.op === 'add') e.back.unshift({ op: 'del', id: o.id })
      else if (o.op === 'set') { const p = { op: 'set', id: o.id }; for (const f in o) if (f !== 'op' && f !== 'id') { p[f] = x[f]; e.mine[o.id + '.' + f] = o[f] } e.back.unshift(p) }
      else if (o.op === 'del') { const ids = x.link ? [o.id] : this.under(o.id), s = new Set(ids), ls = this.links.filter((l) => !s.has(l.id) && (s.has(l.parent) || s.has(l.link))); e.back.unshift({ op: 'back', keep: [...ids.map((i) => this.view.get(i)), ...ls] }) }
      else if (o.op === 'back') for (const y of o.keep) if (!s2(o.keep, y.parent) || y.link) e.back.unshift({ op: 'del', id: y.id })
      this.ops.push(o)
      this.refresh()
    }
    if (this.group) this.group.push(e)
    else { this.keep(stack, e); if (stack === this.undos && !this.stepping) this.redos = [] }
    this.persist()
    this.quiet = 0
    this.soon(150)
  }
  keep(stack, e) { stack.push(e); if (stack.length > 100) stack.shift() }
  step(from, to) {
    if (!this.editable) return false
    while (from.length) {
      const e = from.pop(), ops = []
      for (const o of e.back) {
        const x = this.view.get(o.id)
        if (o.op === 'set') { // 그 사이 친구가 바꾼 것은 건드리지 않는다
          if (!x) continue
          const p = { op: 'set', id: o.id }
          for (const f in o) if (f !== 'op' && f !== 'id' && x[f] === e.mine[o.id + '.' + f]) p[f] = o[f]
          if ('parent' in p && !this.view.has(p.parent)) { delete p.parent; delete p.pos }
          if (Object.keys(p).length > 2) ops.push(p)
        } else if (o.op === 'del') { if (x && !this.cannot(o.id, 'del')) ops.push(o) }
        else ops.push(o)
      }
      if (!ops.length) continue
      this.stepping = true
      try {
        this.group = []
        this.do(ops)
      } finally {
        const g = this.group
        this.group = null
        this.stepping = false
        this.keep(to, { back: g.flatMap((q) => q.back), mine: Object.assign({}, ...g.map((q) => q.mine)) })
      }
      return true
    }
    return false
  }
  persist() {
    try {
      if (this.ops.length) this.storage?.setItem(this.key, JSON.stringify(this.ops))
      else this.storage?.removeItem(this.key)
    } catch {}
  }
  refresh(meta = false) { // view를 다시 만들고 달라진 것만 알린다
    const next = apply(this.base, this.ops, this.me), changed = new Set(), gone = new Set()
    if (next === this.base) { const c = new Map(); for (const [k, v] of next) c.set(k, v); this.swap(c, changed, gone) } else this.swap(next, changed, gone)
    if (changed.size || gone.size || meta) this.emit(changed, gone, meta)
  }
  swap(next, changed, gone) {
    for (const [id, x] of next) { const o = this.view.get(id); if (o && same(o, x)) next.set(id, o); else changed.add(id) }
    for (const id of this.view.keys()) if (!next.has(id)) gone.add(id)
    this.view = next
    this._kids = null
  }
  emit(changed, gone, meta) { this.onChange({ changed, gone, meta, first: !this.seen }); this.seen = true }
  say(s) { if (this.status !== s) { this.status = s; this.onStatus(s) } }
  get shared() { return !!this.map?.act && this.map.act.way !== 'solo' }
  soon(ms) { clearTimeout(this.timer); if (!this.stopped) { this.timer = setTimeout(() => this.now(), ms * this.slow); this.timer.unref?.() } }
  now() { return (this.busy ??= this.tick().finally(() => (this.busy = null))) }
  async flush() { while (this.ops.length && !this.stopped) { const n = this.ops.length; await this.now(); if (this.ops.length >= n && this.status !== 'ok') return false } return true }
  close() { this.flush(); this.stopped = 'closing'; clearTimeout(this.timer); this.doc?.removeEventListener('visibilitychange', this.wake) }
  async tick() {
    clearTimeout(this.timer)
    if (this.stopped === true) return
    const batch = this.rev || !this.ops.length ? this.ops.slice(0, 120) : [] // 처음에는 먼저 받아 온 뒤에 보낸다
    if (batch.length) this.say('saving')
    try {
      const r = await this.call('sync', { map: this.id, since: this.rev, pn: Math.max(0, ...this.people.keys()), node: this.node, ops: batch.map(({ keep, born, ...o }) => (o.op === 'back' ? { op: 'back', ids: keep.map((x) => x.id) } : o)) })
      this.ops.splice(0, batch.length)
      this.persist()
      let meta = this.role !== r.role
      this.role = r.role
      if (r.me) this.me = r.me
      if (JSON.stringify(r.here) !== JSON.stringify(this.here)) { this.here = r.here; meta = true }
      if (r.same) this.quiet++
      else {
        if (this.rev) this.quiet = 0
        for (const p of r.people || []) { this.people.set(p.n, p); meta = true }
        if (r.map) { this.map = r.map; meta = true }
        for (const x of r.nodes || []) x.dead ? this.base.delete(x.id) : this.base.set(x.id, full(x))
        this.rev = r.rev
      }
      this.refresh(meta)
      for (const w of new Set(r.no.map((x) => x.why))) this.onReject(w)
      if (this.ops.length) { this.say('saving'); this.soon(20) }
      else { this.say('ok'); this.soon(this.pause()) }
    } catch (e) {
      if (e.code === 'MM409') { this.ops = []; this.undos = []; this.redos = []; this.persist(); this.rev = 0; this.base = new Map(); this.onReject('closed', e.message); this.soon(100) } // 수업이 닫혔거나 잠겼다: 서버 것으로 되돌린다
      else if (e.code === 'MM400') { this.ops.splice(0, batch.length); this.persist(); this.refresh(); this.onReject('bad', e.message); this.soon(500) }
      else if (e.code === 'MM403') { this.say('gone'); this.stopped = true }
      else if (e.code === 'MM401') this.say('login')
      else { this.say('offline'); this.quiet += 1; this.soon(Math.min(15000, 1500 * 1.5 ** Math.min(this.quiet, 8))) }
    }
  }
  pause() { // 함께 쓰는 지도는 자주, 혼자 쓰는 지도는 가끔 본다. 화면을 안 보면 쉰다
    if (this.doc?.hidden) return 30000
    const [a, b, step] = this.shared ? [1400, 4000, 120] : this.map?.act || this.role === 'see' ? [3000, 10000, 400] : [15000, 60000, 5000]
    return Math.min(b, a + this.quiet * step) + Math.random() * 300
  }
}
const s2 = (list, id) => list.some((x) => x.id === id)
