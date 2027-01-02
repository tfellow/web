export const normalize = s => String(s ?? '').replace(/’/g,"'").toLowerCase().replace(/^[\s\p{P}]+|[\s\p{P}]+$/gu,'').replace(/\s+/g,' ')
const past = Object.fromEntries((
  'be:was have:had do:did go:went get:got give:gave come:came run:ran swim:swam sing:sang sit:sat cut:cut put:put set:set hit:hit hurt:hurt read:read write:wrote speak:spoke take:took leave:left shake:shook throw:threw fall:fell hang:hung stick:stuck make:made buy:bought bring:brought build:built break:broke bend:bent catch:caught choose:chose drink:drank drive:drove draw:drew eat:ate feel:felt find:found fly:flew forget:forgot freeze:froze grow:grew hear:heard hide:hid hold:held keep:kept know:knew lay:laid lead:led learn:learned lie:lay lose:lost mean:meant meet:met pay:paid ride:rode rise:rose say:said see:saw sell:sold send:sent shake:shook shoot:shot show:showed sleep:slept spend:spent spread:spread stand:stood steal:stole teach:taught tell:told think:thought understand:understood wear:wore win:won become:became bite:bit blow:blew cost:cost feed:fed fight:fought let:let ring:rang shut:shut wake:woke'
).split(' ').map(v=>v.split(':')))
const plural={person:'people',child:'children',man:'men',woman:'women',foot:'feet',tooth:'teeth',mouse:'mice',leaf:'leaves',wolf:'wolves',life:'lives',knife:'knives',half:'halves',wife:'wives',goose:'geese',fish:'fish',sheep:'sheep',deer:'deer',series:'series',have:'has',be:'is',go:'goes',do:'does',potato:'potatoes',tomato:'tomatoes'}
Object.assign(past,{spin:'spun',spring:'sprang',dig:'dug',deal:'dealt',shine:'shone',swing:'swung',tear:'tore',undergo:'underwent'})
export const irregular = past
function change(w,f) {
  const y=/[^aeiou]y$/.test(w)
  const stem=/^(?:[^aeiou]*[aeiou][bcdfghjklmnpqrstvz]|prefer|begin|admit|forget|refer|occur|control|regret|permit)$/.test(w)&&!/(?:fix|visit|open|cook|look|wait|rain|eat)$/.test(w) ? w+w.at(-1) : w.replace(/ic$/,'ick')
  if(f==='-s') return Object.hasOwn(plural,w)?plural[w]:y?w.slice(0,-1)+'ies':w+(/(ch|sh|[sxz])$/.test(w)?'es':'s')
  if(f==='-ed'||f==='irregular') return Object.hasOwn(past,w)?past[w]:y?w.slice(0,-1)+'ied':w.endsWith('e')?w+'d':stem+'ed'
  if(f==='-ing') return (/ie$/.test(w)?w.slice(0,-2)+'y':/[^eoy]e$/.test(w)&&!['be','dye','singe'].includes(w)?w.slice(0,-1):stem)+'ing'
  if(f==='-er'||f==='-est'){
    const adj={good:['better','best'],bad:['worse','worst'],far:['farther','farthest']}
    return adj[w]?.[+(f==='-est')]??(y?w.slice(0,-1)+'i':stem.replace(/e$/,''))+f.slice(1)
  }
  return w
}
export function inflect(word,form,noun=false){
  const parts=normalize(word.split(',')[0]).split(' ')
  const i=noun?parts.length-1:0
  parts[i]=change(parts[i],form)
  return parts.join(' ')
}
export function locate(sentence,answer){
  if(!sentence||!normalize(answer)) return null
  const src=answer.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/['’]/g,"['’]")
  const hits=[...sentence.matchAll(new RegExp(`(?<![a-z])${src}(?![a-z])`,'gi'))]
  if(hits.length!==1)return null
  const [{index,0:text}]=hits
  return [sentence.slice(0,index),text,sentence.slice(index+text.length)]
}
export function formOf(word,ans){
  for(const f of ['base','-s','-ing','-ed','-er','-est'])
    if([false,true].some(n=>inflect(word,f,n)===normalize(ans)))return f
  return null
}
export function detect(word,sentence,manual=''){
  const found = new Map()
  for(const w of word.split(/\s*,\s*/)){
    for(const f of ['base','-s','-ing','-ed',...(/^(big|small|short|long|tall|fast|high|low|old|young|nice|good|bad|happy|easy|hard|hot|cold|large|slow|early|late)$/i.test(w)?['-er','-est']:[])])
      for(const noun of [false,true]){
        if(noun&&f!=='-s')continue
        const a=inflect(w,f,noun)
        if(manual&&normalize(manual)!==a)continue
        const hit=locate(sentence,a)
        if(hit&&!found.has(a))found.set(a,{ans:hit[1],form:f})
      }
  }
  return found.size===1?[...found.values()][0]:{ans:'',form:'none'}
}
