const groups=[
'fire friend real hour our loved school rain sun snow sea ice cream dream sky light cold warm hot day night moon star cloud bright heart home house door floor leaf leaves tree green red blue white black pink dark gold soft sweet kind brave strong shy tall small big short long deep round fast slow loud fun smile laugh run jump play sing dance read write hope love feel hear smell see eat sleep cry cook swim cat dog bird fish pet bear fox mouse horse world spring fall wind street book desk pen class lunch food rice cake bread milk cup tea sports game ball team sound song train bus car time life place space earth air light child boy girl name word line eyes face hands feet head touch walk talk shine grow bloom great nice cute safe wet dry wild free cool clean clear warm pure strange school king thing and my your you they we she he me in on by with this that is are it like makes',
'every quiet poem orange people little wanted science being seeing rhythm winter summer autumn morning evening water ocean flower forest river garden mountain window rainy snowy sunny cloudy city kitchen music soccer happy lovely funny gentle pretty noisy lonely peaceful silent playful sleepy hungry angry friendly tiny yellow purple silver golden special simple careful helpful smiling laughing running jumping playing singing dancing reading writing hoping loving lying swimming cooking eating sleeping crying looking talking walking shining falling rising moving flying floating blowing growing blooming melting drawing painting waiting watching listening teacher student pencil paper story magic lucky dinner mother father sister brother baby puppy kitten rabbit exam feeling beauty picture table coffee candy birthday classroom playground football baseball basketball rainbow sunshine moonlight starlight snowflake raindrop friendship today again always sometimes nature open welcome away around inside under above across because before after never really',
'chocolate family beautiful favorite different idea area animal wonderful colorful excited exciting happiness butterfly holiday afternoon tomorrow yesterday together remember banana computer potato tomato elephant delicious amazing important museum energy umbrella adventure everyone everything anything somebody suddenly quietly carefully easily',
'education information invitation watermelon interesting conversation'
].map(x=>x.split(' '))
export const dictionary=Object.fromEntries(groups.flatMap((a,i)=>a.map(w=>[w,i+1])))
Object.assign(dictionary,{usually:4,comfortable:3,violin:3,piano:3,radio:3,video:3,lion:2,everywhere:3,glowing:2,flowing:2,flying:2,playing:2,trying:2,lying:2,doing:2,going:2,showing:2,crying:2,create:2,animals:3,imagination:5,basketball:3,listening:3,evening:2,excited:3})
export const words=s=>s.match(/[a-z0-9가-힣]+(?:[-’'][a-z0-9가-힣]+)*/gi)||[]
export function syllables(s){
 let w=s.toLowerCase().replace(/['’]/g,'')
 if(w.includes('-'))return w.split('-').reduce((a,b)=>a+syllables(b),0)
 if(Object.hasOwn(dictionary,w))return dictionary[w]
 // Separate productive endings before counting vowel groups.
 if(w.endsWith('ing')&&!w.endsWith('thing')){
  const stem=w.slice(0,-3)
  if(/[aeiouy]/.test(stem))return syllables(stem)+1
 }
 if(/(ches|shes|[sxz]es|[cg]es)$/.test(w))return syllables(w.slice(0,-2))+1
 if(/[^s]s$/.test(w)&&w.length>3)return syllables(w.slice(0,-1))
 if(/[td]ed$/.test(w)&&w.length>4){
  const stem=w.slice(0,-2)
  return syllables(Object.hasOwn(dictionary,stem+'e')?stem+'e':stem)+1
 }
 if(/ed$/.test(w)&&w.length>4)return syllables(w.slice(0,-2))
 const suffix=w.match(/^(.{3,}?)(ly|ful|less|ment)$/)
 if(suffix)return syllables(suffix[1])+1
 const compound=w.match(/^(home|some|base|cup|moon|out|time|class|sun|rain|snow|book|bed|play|school|life|side|tooth|note|foot|star|day|sea|house|tea|cake)(work|thing|one|times|ball|cake|light|side|room|shine|bow|man|case|ground|time|walk|brush|book|fish|house|cup|mate|board|yard|shop|bag|day|rise|set|coat|fall|flake|mark|shelf|store|door|boat|shell|made|town|dream)$/)
 if(compound)return syllables(compound[1])+syllables(compound[2])
 if(!/[^aeiouy]le$|ee$/.test(w))w=w.replace(/e$/,'')
 return Math.max(1,(w.match(/[aeiouy]+/g)||[]).length)
}
export const ing=w=>/^[a-z]{2,}ing$/i.test(w)&&!/^(sing|king|thing|morning|spring|evening|nothing|something|everything|anything|ceiling|wedding|during|bring|swing|ring|string)$/i.test(w)
export function makeIng(w){
 if(/ie$/i.test(w))return w.slice(0,-2)+'ying'
 if(/[^ey]e$/i.test(w)&&!/^be$/i.test(w))return w.slice(0,-1)+'ing'
 if(/^(run|sit|swim|stop|shop|cut|get|put|begin|win|hit|plan|hug|drop|skip|clap|hop|chat|jog|forget)$/i.test(w))w+=w.at(-1)
 return w+'ing'
}
export const targets=[2,4,6,8,2]
export function check(p,i){
 let a=words(p.lines[i]),sy=p.form==='syllable',n=sy?targets[i]:[1,2,3,4,1][i]
 let counts=a.map(w=>p.style?.beats?.[w.toLowerCase()]||syllables(w))
 let m=sy?counts.reduce((x,y)=>x+y,0):a.length
 let hint=!sy&&i===2&&a.some(w=>!ing(w))?' -ing 동작을 찾아봐요.':!sy&&n===1&&m===2?' 두 낱말짜리 명사도 좋아요.':''
 if(i===4&&a.length&&a.join(' ').toLowerCase()===words(p.lines[0]).join(' ').toLowerCase())hint=' 첫 줄과 다른 이름을 붙여 볼까요?'
 return {a,counts,ok:m===n&&!hint,text:(sy?'약 ':'')+m+'/'+n+(sy?'음절':' 낱말')+hint}
}
