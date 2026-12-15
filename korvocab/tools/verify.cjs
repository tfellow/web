const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
// node korvocab/tools/verify.cjs
const js=['bank','items','reference','art','engine'].map(n=>fs.readFileSync(path.join(__dirname,'..',n+'.js'),'utf8')).join('\n');
let seed=47;
const math=Object.create(Math);
math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const {pool,draw,measure,byId,reference,levelGuide}=new Function('Math',js+';return {pool,draw,measure,byId,reference,levelGuide}')(math);
assert.equal(levelGuide.length,20);
levelGuide.forEach(([skill,...words],i)=>{
 assert.ok(skill&&words.length===2);
 for(const word of words)assert.ok(pool.some(q=>q.word===word&&q.difficulty===i+1),word);
});
assert.equal(pool.length,200);
assert.equal(new Set(pool.map(q=>q.word)).size,200);
assert.equal(new Set(pool.map(q=>q.difficulty)).size,20);
assert.equal(Object.values(reference).filter(([n,k])=>n&&k).length,19);
for(const q of pool){
 assert.ok(q.word&&q.hint&&q.difficulty>=1&&q.difficulty<=20&&q.area>=0&&q.area<5);
 if(q.type!==4)assert.ok(q.focus,q.word);
 if([5,1].includes(q.type))assert.equal(q.focus,q.choices[0]);
 assert.equal(new Set(q.choices).size,4);
 assert.ok(q.choices.every(s=>s&&s.trim()===s));
}
const levels=new Set(),seen=new Set();
let recent=[];
for(let run=0;run<2000;run++){
 const answers=[];
 for(let stage=0;stage<3;stage++){
  const chunk=draw(answers,recent);
  assert.equal(chunk.length,10);
  const items=chunk.map(a=>byId.get(a.id));
  if(!stage){
   assert.equal(new Set(items.map(q=>q.type===6?2:q.type)).size,6);
   assert.ok(Math.max(...items.slice(0,2).map(q=>q.difficulty))<=9);
  }
  for(let i=0;i<5;i++)assert.equal(items.filter(q=>q.area===i).length,2);
  for(const a of chunk){
   seen.add(a.id);assert.equal(new Set(a.order).size,4);
   const p=.25+.73/(1+Math.exp((byId.get(a.id).difficulty-(1+run%20))/2));
   a.pick=run===0?1:run===1?0:math.random()<p?0:1;answers.push(a);
  }
 }
 recent=answers.map(a=>a.id);
 assert.equal(new Set(recent).size,30);
 const {level,lo,hi}=measure(answers);
 assert.ok(1<=lo&&lo<=level&&level<=hi&&hi<=20);
 if(run===0)assert.equal(level,1);
 if(run===1)assert.equal(level,20);
 levels.add(level);
}
assert.equal(levels.size,20);
assert.equal(seen.size,200);
console.log('OK: 200 items, 20 levels reached, 2000 simulated sessions');
