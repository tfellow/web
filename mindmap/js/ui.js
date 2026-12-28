/* 두 화면 묶음(편집기 · 홈과 교사)이 함께 쓰는 작은 도구 (Claude, 2026-12-29). 고치지 않는다. */
// h('button.btn.navy', {onclick, title}, '글', 다른 요소 …) : 글은 언제나 글자로만 들어간다(innerHTML 없음)
export function h(tag, props, ...kids) {
  const [name, ...cls] = tag.split('.'), el = document.createElement(name || 'div')
  if (cls.length) el.className = cls.join(' ')
  if (props && (typeof props !== 'object' || props.nodeType || Array.isArray(props))) { kids.unshift(props); props = null }
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v)
    else if (k === 'class') el.classList.add(...String(v).split(' ').filter(Boolean))
    else if (k === 'style') for (const [a, b] of Object.entries(v)) a.startsWith('--') ? el.style.setProperty(a, b) : (el.style[a] = b)
    else if (k in el && !/^(list|form|role)$/.test(k) && !k.startsWith('aria')) el[k] = v
    else el.setAttribute(k, v === true ? '' : v)
  }
  el.append(...kids.flat(9).filter((x) => x !== null && x !== undefined && x !== false))
  return el
}
export function toast(text, { action, onaction, ms = 3200 } = {}) {
  document.querySelector('.toast')?.remove()
  const t = h('div.toast', { role: 'status' }, text, action && h('button', { type: 'button', onclick: () => { t.remove(); onaction?.() } }, action))
  document.body.append(t)
  setTimeout(() => t.remove(), action ? Math.max(ms, 6000) : ms)
}
// 창. body는 요소나 (close) => 요소. Esc와 바깥 누르기로 닫히고, 닫히면 누르던 단추로 돌아간다. 결과를 Promise로 준다
export function dialog(title, body, { wide = false, sheet = false, onclose } = {}) {
  return new Promise((ok) => {
    const from = document.activeElement
    const close = (v) => { if (!d.isConnected) return; d.close(); d.remove(); from?.focus?.(); onclose?.(v); ok(v) }
    const d = h('dialog.dlg' + (wide ? '.wide' : '') + (sheet ? '.sheet' : ''), { 'aria-label': title })
    d.append(h('div.dlg-top', h('h2', title), h('button.x', { type: 'button', 'aria-label': '닫기', onclick: () => close() }, '✕')), h('div.dlg-body', typeof body === 'function' ? body(close) : body))
    d.addEventListener('cancel', (e) => { e.preventDefault(); close() })
    d.addEventListener('pointerdown', (e) => { if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close() } })
    document.body.append(d)
    d.showModal()
  })
}
export const confirm = (title, text, yes = '네', { danger = false } = {}) => dialog(title, (close) => h('div', h('p', text), h('div.row.end', h('button.btn', { type: 'button', onclick: () => close(false) }, '아니요'), h('button.btn' + (danger ? '.red' : '.navy'), { type: 'button', onclick: () => close(true) }, yes)))).then((v) => v === true)
export async function guard(btn, job) { // 두 번 누르기를 막고, 오류는 말로 알려 준다
  if (btn?.disabled) return
  if (btn) btn.disabled = true
  try { return await job() } catch (e) { toast(e.message || '잠시 뒤 다시 해 주세요.') } finally { if (btn) btn.disabled = false }
}
export async function copy(text) { try { await navigator.clipboard.writeText(text) } catch { const t = h('textarea', { value: text }); document.body.append(t); t.select(); document.execCommand('copy'); t.remove() } toast('복사했어요.') }
