export function estimate(word,pos,words){
  const match=words.find(v=>v.word.toLowerCase()===word.toLowerCase())
  if(match)return match.lv
  return Math.min(6,Math.max(1,Math.ceil(word.replace(/\s/g,'').length/2)-1+Number(word.includes(' '))+Number(/adj|adv/.test(pos))))
}
