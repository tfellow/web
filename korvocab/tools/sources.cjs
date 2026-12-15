// node sources.cjs <국립국어원 전체 시트에서 추출한 [표제어,등급숫자,동형어번호,...] JSON>
// 김광해(2003) 등급 적용 예는 서울대 국어교육연구소(2023) 표 2의 20개 표제어로 한정.
const fs=require('node:fs'),path=require('node:path');
const rows=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const pool=new Function(['bank','items'].map(n=>fs.readFileSync(path.join(__dirname,'..',n+'.js'),'utf8')).join('\n')+';return pool')();
const kim={};
['개인 위하다 있다 경우','정보 이용 놀다 서비스','소프트웨어 수집 회원 관리','동의 제공 가입 방침','이용자 삭제 대리인 로그인'].forEach((s,i)=>s.split(' ').forEach(w=>kim[w]=i+1));
const forms={침착하게:'침착하다',함축하다:'함축',고찰하다:'고찰',귀결되다:'귀결',유보:'유보하다'};
// 같은 철자의 다른 뜻과 잘못 연결하지 않도록 문맥별 번호를 지정.
const senses={수용:6,동기:6,배제하다:2,유의하다:2,상호:4,합의:1,재고:1,역설:2,수집:1,관리:4,부치다:2,가설:4};
const skip=new Set(['상정','대우','오롯이']);
const results={};
for(const {word} of pool){
 const base=forms[word]||word;
 const matches=skip.has(base)?[]:rows.filter(r=>r[0]===base&&(senses[base]===undefined||r[2]===senses[base]));
 if(matches.length>1)throw Error('Select sense '+base);
 const m=matches[0];
 if(m||kim[word])results[word]=[m?Number(m[1]):0,kim[word]||0,forms[word]||'',m?m[2]:0];
}
console.log('NIKL / Kim / both',...[0,1,2].map(i=>Object.values(results).filter(a=>i===2?a[0]&&a[1]:a[i]).length));
fs.writeFileSync(path.join(__dirname,'..','reference.js'),'// 국립국어원(2023) 등급, 김광해 체계 적용 예, 대조한 관련어, 국립국어원 동형어 번호. 0은 등급 미확인.\nconst reference='+JSON.stringify(results)+';\n');
