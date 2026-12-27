/* 새 이야기의 소리는 구글 드라이브에 있어요 (깃허브 저장소가 커지지 않게).
   파일 id 는 data/<id>.json 의 au.g = [쉬운 영어, 풍부한 영어] 에 있어요.
   KEY 는 '링크가 있는 누구나 보기'로 둔 드라이브 파일을 읽기만 하는 열쇠예요. 구글 클라우드에서 Drive API 와 이 사이트 주소로만 쓸 수 있게 묶어 둬요 */
const KEY = 'AIzaSyDPle4VT3V8xucM8v0pGSiUko0ZGVaKojA'
const from = id => globalThis.__voiceBase ? globalThis.__voiceBase + id : `https://www.googleapis.com/drive/v3/files/${id}?alt=media&key=${KEY}`
export const ready = () => !!(KEY || globalThis.__voiceBase)
const mem = new Map()
/** 파일을 한 번 받아 두고 주소를 돌려줘요. 다시 들을 때는 기기에 남은 것을 써요 */
export function sound(id) {
  if (!mem.has(id)) mem.set(id, get(id).catch(e => { mem.delete(id); throw e }))
  return mem.get(id)
}
async function get(id) {
  const box = await globalThis.caches?.open('story-voice').catch(() => null), k = new URL('voice/' + id, location.href.split('#')[0]).href
  let r = await box?.match(k)
  if (!r) {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 20000)
    r = await fetch(from(id), {signal: stop.signal}).finally(() => clearTimeout(t))
    if (!r.ok) throw Error('소리 ' + r.status)
    r = new Response(await r.blob(), {headers: {'Content-Type': 'audio/mpeg'}}); box?.put(k, r.clone()).catch(() => {})
  }
  return URL.createObjectURL(await r.blob())
}
