/* 옛 MY Kahoot(Firebase my-kahoot-smy)의 퀴즈 세트를 MY Quiz Battle로 가져와요 (Claude, 2026-12-15)
 * 선생님이 한 번 누르면: 옛 앱과 같은 Google 로그인 창 → teacherData/quizSets 읽기 → 새 형식으로 바꿔 저장.
 * 이미 가져온 세트(같은 id)는 건너뛰어요. 옛 앱의 자료는 그대로 남아요.
 */
import {fromLegacy} from './legacy.js'
import {listSets, saveSet, listCategories, saveCategory} from './api.js'

const CFG = {apiKey: 'AIzaSyDE-zsT6njzKpoGLl3Izw0CxPcpDepcO4g', authDomain: 'my-kahoot-smy.firebaseapp.com',
  databaseURL: 'https://my-kahoot-smy-default-rtdb.firebaseio.com', projectId: 'my-kahoot-smy'}
const V = '10.12.2'
const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(Error('프로그램을 불러오지 못했어요.')); document.head.append(s) })
const list = v => Array.isArray(v) ? v.filter(Boolean) : v && typeof v === 'object' ? Object.values(v).filter(Boolean) : []

export async function importOldQuizSets() {
  if (!window.firebase?.database) {
    await load(`https://www.gstatic.com/firebasejs/${V}/firebase-app-compat.js`)
    await load(`https://www.gstatic.com/firebasejs/${V}/firebase-auth-compat.js`)
    await load(`https://www.gstatic.com/firebasejs/${V}/firebase-database-compat.js`)
  }
  const app = firebase.apps.find(a => a.name === 'legacy') || firebase.initializeApp(CFG, 'legacy')
  const auth = app.auth()
  if (!auth.currentUser) await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider())
  const data = (await app.database().ref('teacherData/quizSets').once('value')).val()
  const old = list(data).map(s => ({...s, questions: list(s.questions)})).filter(s => s.questions.length)
  if (!old.length) return {added: 0, skipped: 0, total: 0}
  const have = new Set((await listSets()).map(s => s.id))
  let cat = (await listCategories()).find(c => c.name === '옛 MY Kahoot')
  if (!cat) cat = await saveCategory({name: '옛 MY Kahoot', color: '#8461ff', order: 99})
  let added = 0, skipped = 0
  for (const s of old) {
    const id = 'kahoot_' + String(s.id || s.title).replace(/[^\w-]/g, '_').slice(0, 60)
    if (have.has(id)) { skipped++; continue }
    const questions = s.questions.map((q, i) => fromLegacy(q, 'q' + (i + 1)))
    await saveSet({id, title: s.title || '옛 퀴즈', categoryId: cat.id, description: '옛 MY Kahoot에서 가져옴', color: '#8461ff', questions})
    added++
  }
  await auth.signOut().catch(() => {})
  return {added, skipped, total: old.length}
}
