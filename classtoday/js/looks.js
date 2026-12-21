export const looks = [
  { id: 'tori', name: '창가의 토리', line: '창가의 참새 토리', dark: false },
  { id: 'berry', name: '딸기우유 토끼', line: '딸기 카페의 베리', dark: false },
  { id: 'star', name: '별빛 고양이', line: '별이 빛나는 방의 별이', dark: true },
  { id: 'bakery', name: '곰돌이 빵집', line: '아침 빵집의 모카', dark: false },
  { id: 'cloud', name: '몽실 구름 양', line: '구름 위의 몽실', dark: false },
  { id: 'sea', name: '바다 해달', line: '조개를 품은 퐁이', dark: false },
  { id: 'ribbon', name: '리본 다이어리', line: '다이어리 속 리리', dark: false },
]
export const findLook = id => looks.find(x => x.id === id) || looks[0]
const body = document.body
const personal = body.matches('.index, .guide')
// 다른 반을 연 탭끼리 마지막 테마 캐시를 갱신해도 자료를 다시 요청하지 않아요.
export const appearanceKey = key => ['myct.look', 'myct.classLook', 'myct.classColor'].includes(key)
function read(key) {
  try { return localStorage.getItem(key) } catch { return null }
}
function store(key, value) {
  try {
    if (value) localStorage.setItem(key, value)
    else localStorage.removeItem(key)
  } catch {}
}
let own = personal ? read('myct.look') : null
let saved = { look: read('myct.classLook'), theme: read('myct.classColor') }
let sheet
const current = () => findLook(own ?? saved.look)
export const selected = () => own == null ? '' : findLook(own).id
export const classLook = () => findLook(saved.look)
export const pic = (file, id = body.dataset.look) =>
  (id === 'tori' ? 'assets/' : 'looks/' + id + '/') + file + '.webp'

function refresh(img) {
  img.src = pic(img.dataset.picture)
  if (img.classList.contains('bird')) img.alt = findLook(body.dataset.look).line
}
export function picture(img, file, alt = '') {
  img.dataset.picture = file
  img.alt = alt
  refresh(img)
  return img
}
export function preview(id, color) {
  if (id === 'tori') body.dataset.theme = color || '햇살'
  else delete body.dataset.theme
  if (body.dataset.look === id) return
  const initial = !body.dataset.look
  body.dataset.look = id
  sheet?.remove()
  body.classList.remove('lookPending')
  if (id !== 'tori') {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.media = 'screen'
    link.href = 'looks/' + id + '/theme.css'
    sheet = link
    if (initial) body.classList.add('lookPending')
    link.onload = link.onerror = () => {
      if (link === sheet) body.classList.remove('lookPending')
    }
    document.head.append(link)
  }
  document.querySelectorAll('img[data-picture]').forEach(refresh)
}
function apply() {
  preview(current().id, saved.theme)
}
export function choose(id) {
  own = id || null
  store('myct.look', own)
  apply()
}
export function theme(c) {
  saved = { look: findLook(c.look).id, theme: c.theme || '햇살' }
  store('myct.classLook', saved.look)
  store('myct.classColor', saved.theme)
  apply()
}
if (personal) addEventListener('storage', e => {
  if (e.key === 'myct.look' || e.key === null) {
    own = read('myct.look')
    apply()
  }
})
apply()
