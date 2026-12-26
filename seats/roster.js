(function (make) {
  'use strict';
  if (typeof module !== 'undefined' && module.exports) module.exports = make(require('./seats-engine.js'));
  if (typeof window !== 'undefined') window.SeatRoster = make(window.SeatEngine);
})(function (engine) {
  'use strict';
  const clean = s => s.trim().replace(/\s+/g,' ');
  const numberHeader = /^(번호|출석번호|출석 번호|순번|연번|번)$/;
  const idHeader = /^학번$/;
  const nameHeader = /^(이름|성명|학생명|학생 이름|학생이름|학생성명|성 명|이 름)$/;
  const heading = s => numberHeader.test(s) || nameHeader.test(s) || /^(학년|반|학번|성별|성별구분|생년월일|비고)$/.test(s);
  const numberOnly = /^(\d+)\s*(?:번|[.)])?$/;
  const numbered = /^(\d+)(?:\s*(?:번|[.)])\s*|\s+)(.*)$/;
  const gender = /^(남|여|남자|여자|남학생|여학생|[MF])$/i;
  // 이름이 될 수 없는 줄: 표 제목(1학년 2반 명렬표)과 맨 아래 합계
  const title = /명렬|명단|명부|담임|재적|^\d+\s*학년\s*\d+\s*반$/;
  const total = /^(계|합계|총계|소계|총원|총인원|인원|남학생 수|여학생 수)(\s*[:：]?\s*\d+\s*명?)?$/;
  const hangul = (parts,max) => parts.every(p=>new RegExp(`^[가-힣]{2,${max}}$`).test(p));
  // 이름 뒤에 붙은 성별과 괄호 성별은 떼어요. (외자 이름 '김 여'가 남도록 앞부분이 두 글자 이상일 때만)
  const bare = name => {
    const t=clean(name).replace(/\s*[(（](남|여|남자|여자|M|F)[)）]$/i,'');
    const m=t.match(/^(.{2,})\s(남|여|남자|여자|남학생|여학생|M|F)$/i);
    return m?m[1]:t;
  };

  function parse(text) {
    const lines = text.replace(/﻿/g,'').replace(/[　 ]/g,' ').split(/\r\n?|\n/).filter(s=>s.trim());
    const rows = [];
    const vertical = lines.some(s=>numberOnly.test(clean(s)));
    let columns, pending, ambiguous = false, double = false;
    const add = (number,name) => rows.push({number, name:bare(name)});
    const flush = () => { if (pending != null) add(pending,''); pending = null; };
    for (const raw of lines) {
      const line = clean(raw);
      const tab = raw.includes('\t'), comma = !tab && /[,，]/.test(raw);
      const cells = (tab?raw:raw.trim()).split(tab?'\t':comma?/[,，]/:/\s+/).map(clean);
      const nameCol = cells.findIndex(v=>nameHeader.test(v));
      const findNo = test => cells.findIndex(v=>test.test(v));
      const noCol = findNo(numberHeader)>=0 ? findNo(numberHeader) : findNo(idHeader);
      if (nameCol>=0 && cells.length>1 && (tab || noCol>=0 || cells.every(heading))) {
        // 한 장에 두 벌로 나란히 놓인 표는 이름 칸이 여러 개예요. 번호 칸은 이름 칸 바로 앞쪽에서 찾아요.
        const sets=[];
        let from=0;
        cells.forEach((v,k)=>{
          if(!nameHeader.test(v)) return;
          let n=-1;
          for(let i=from;i<k;i++) if(numberHeader.test(cells[i])) n=i;
          if(n<0) for(let i=from;i<k;i++) if(idHeader.test(cells[i])) n=i;
          sets.push({n,k});from=k+1;
        });
        if(sets.length===1 && sets[0].n<0) sets[0].n=noCol;
        columns = {sets,tab,comma,count:cells.length};
        continue;
      }
      const words = cells.filter(Boolean);
      if (heading(line) || words.every(heading) || title.test(line) ||
        total.test(line) || (total.test(words[0]) && words.slice(1).every(w=>/^\d+\s*명?$/.test(w)))) continue;
      if (tab || (columns && columns.comma===comma && !columns.tab && cells.length>1)) {
        flush();
        const at = i=>cells[i]||'';
        let sets = columns?.sets;
        if (!sets) {
          // 제목 줄이 없으면 숫자나 성별이 아닌 첫 칸을 이름으로, 그 바로 앞 숫자를 번호로 읽어요.
          const plain = v => v && !numberOnly.test(v) && !gender.test(v) && !/^\d[\d.\-/ ]+$/.test(v);
          const before = k => { for(let i=k-1;i>=0;i--) { if(numberOnly.test(at(i))) return i; if(plain(at(i))) break; } return -1; };
          sets=[];
          cells.forEach((v,k)=>{ if(plain(v) && (!sets.length || before(k)>sets.at(-1).k)) sets.push({n:before(k),k}); });
          if (!sets.length) { if(words.some(w=>numberOnly.test(w))) add(words.find(w=>numberOnly.test(w)).replace(numberOnly,'$1'),''); continue; }
        }
        if (sets.length>1) double=true;
        for (const {n,k} of sets) {
          const num = at(n);
          // 공백으로 구분한 표에서는 이름 칸 안에 있는 공백도 살려요.
          const name=!tab&&!comma&&sets.length===1 ? cells.slice(k,Math.max(k+1,cells.length-columns.count+k+1)).join(' ') : at(k);
          if (sets.length>1 && !num && !name) continue;
          if (!num && !name && sets.length===1 && !words.length) continue;
          add(num ? num.replace(numberOnly,'$1') : null,name);
        }
        continue;
      }
      if (numberOnly.test(line)) {
        flush(); pending = line.match(numberOnly)[1]; continue;
      }
      if (pending != null && !numbered.test(line)) {
        add(pending,line); pending=null; continue;
      }
      flush();
      if (comma && numberOnly.test(cells[0])) {
        add(cells[0].replace(numberOnly,'$1'),cells.slice(1).find(c=>c&&!gender.test(c)&&!numberOnly.test(c))||''); continue;
      }
      for (const item of comma ? cells.filter(Boolean) : [line]) {
        // 한 줄에 '1 김하늘 2 이바다'처럼 번호와 이름이 되풀이돼요.
        const run=[...item.matchAll(/(?:^|\s)(\d+)\s*(?:번|[.)])?\s*([^\d\s][^\d]*)(?=\s|$)/g)];
        if (run.length>1 && run.map(m=>m[0]).join('').trim()===item) {
          run.forEach(m=>add(m[1],m[2])); continue;
        }
        const school = item.match(/^\d{1,2}\s+\d{1,2}\s+(\d{1,2})\s+(\D.*)$/);
        if (school) { add(school[1],school[2]); continue; }
        const match = item.match(numbered), parts=item.split(' ');
        const last = item.match(/^(\D*[^\d\s])\s+(\d{1,2})\s*번?$/);
        if (match) add(match[1],match[2]);
        else if (last) add(last[2],last[1]);
        else if (!comma && parts.length>1) {
          const many = lines.length===1 ? hangul(parts,5) : hangul(parts,4) && (parts.length>2 || parts.every(p=>p.length===3));
          if (many || lines.length===1) ambiguous=true;
          if (many) parts.forEach(p=>add(null,p)); else add(null,item);
        } else if (!(gender.test(item) && rows.length && vertical)) add(null,item);
      }
    }
    flush();
    // 학번(10101)처럼 긴 숫자는 끝 두 자리가 출석 번호예요. 겹치거나 0이 되면 1부터 새로 매겨요.
    const nums = rows.filter(r=>r.number!=null);
    if (nums.length && nums.every(r=>/^\d{4,}$/.test(r.number))) {
      const tails = nums.map(r=>Number(r.number.slice(-2)));
      const ok = tails.every(Boolean) && new Set(tails).size===tails.length;
      nums.forEach((r,i)=>{ r.number = ok ? String(tails[i]) : null; });
    }
    const taken = new Set(rows.map(r=>Number(r.number)));
    let next=1;
    for (const row of rows) {
      if (row.number==null) {
        while (taken.has(next)) next++;
        row.number=next++;
      } else if (/^\d+$/.test(row.number)) row.number=Number(row.number);
    }
    // 두 벌 표는 왼쪽·오른쪽을 번갈아 읽으니 번호순으로 놓아요.
    if (double && rows.every(r=>Number.isInteger(r.number))) rows.sort((a,b)=>a.number-b.number);
    return {rows, ambiguous};
  }

  const validText = (s,max) => typeof s==='string' && s.length<=max && !/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(s);
  const integer = (n,min,max) => Number.isInteger(n) && n>=min && n<=max;
  function calendarDay(value) {
    if (typeof value!=='string'||!/^\d{4}-\d\d-\d\d$/.test(value)) return false;
    const date=new Date(value+'T00:00:00Z');
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0,10)===value;
  }
  function issues(rows) {
    const seen=new Set(), bad=new Map();
    rows.forEach(({number,name},i)=>{
      if (!integer(number,1,999)) bad.set(i,'번호는 1부터 999까지 써 주세요.');
      else if (seen.has(number)) bad.set(i,number+'번이 겹쳐요.');
      else if (!validText(name,60) || !name.trim()) bad.set(i,'이름을 1~60자로 써 주세요.');
      seen.add(number);
    });
    return {bad, message:rows.length>40?'한 반에 40명까지 넣을 수 있어요.':bad.values().next().value||''};
  }

  // 직접 고친 줄의 식별자를 우선하고, 다시 붙인 줄은 정확히 일치하는 학생부터 연결해요.
  function reconcile(old, rows) {
    const used=new Set(), taken=new Set(old.map(p=>p.id));
    const out=rows.map(({number,name})=>({number,name:clean(name)}));
    function claim(test) {
      out.forEach((r,i)=>{
        if (r.id) return;
        const p=old.find(p=>!used.has(p.id) && test(p,r,i));
        if (p) {r.id=p.id; used.add(p.id);}
      });
    }
    claim((p,r,i)=>p.id===rows[i].id);
    claim((p,r)=>p.name===r.name && p.number===r.number);
    const unique=(a,name)=>a.filter(p=>p.name===name).length===1;
    claim((p,r)=>p.name===r.name && unique(old,p.name) && unique(out,p.name));
    let next=1;
    for (const r of out) if (!r.id) {
      while (taken.has('s'+next)) next++;
      r.id='s'+next++;
    }
    return out.sort((a,b)=>a.number-b.number);
  }

  function updateClass(group,rows) {
    group.students=reconcile(group.students,rows);
    const ids=new Set(group.students.map(p=>p.id));
    const keep=id=>ids.has(id);
    for (const s of [group.current,...group.history,...group.saved].filter(Boolean)) {
      s.assign=s.assign.map(id=>keep(id)?id:null);
      s.locked=s.locked.filter(i=>s.assign[i]!=null);
    }
    group.away=group.away.filter(keep);
    group.rules.front=group.rules.front.filter(keep);
    for (const k of ['pairs','apart']) group.rules[k]=group.rules[k].filter(([a,b])=>keep(a)&&keep(b));
  }

  function empty() { return {version:1,active:0,dark:false,sound:true,classes:[]}; }
  const printDefaults = {style:'fresh',side:'student',portrait:false,numbers:true,roster:'side',
    checks:0,title:'',date:true,groups:true,hide:true};
  function newClass(name) {
    return {name,students:[],current:null,history:[],saved:[],away:[],day:'',exclude:false,
      rules:{pairs:[],apart:[],front:[],fair:true,recent:2},view:{numbers:true,teacher:false},print:{...printDefaults}};
  }

  // 브라우저 저장본과 파일 모두 같은 형식만 허용해요. 배치를 만들기 전에 크기부터 확인해요.
  const maxBytes=5*1024*1024;
  function decode(raw) {
    function check(ok) { if(!ok) throw Error('MY Seats 파일을 확인해 주세요.'); }
    function keys(obj,required,optional=[]) {
      check(obj && typeof obj==='object' && !Array.isArray(obj) &&
        required.every(k=>Object.hasOwn(obj,k)) && Object.keys(obj).every(k=>required.includes(k)||optional.includes(k)));
    }
    const array=(a,max,min=0)=>Array.isArray(a)&&integer(a.length,min,max);
    const bool=x=>typeof x==='boolean';
    const distinct=a=>new Set(a).size===a.length;
    check(typeof raw==='string' && raw.length<=maxBytes);
    const state=JSON.parse(raw.replace(/^\ufeff/,''));
    keys(state,Object.keys(empty()));
    check(state.version===1 && bool(state.sound) && bool(state.dark) && array(state.classes,200) &&
      integer(state.active,0,Math.max(0,state.classes.length-1)));
    for (const g of state.classes) {
      keys(g,Object.keys(newClass('')));
      check(validText(g.name,30)&&g.name.trim()&&array(g.students,40,1));
      for(const p of g.students) {
        keys(p,['id','number','name']);
        check(typeof p.id==='string' && /^s[1-9]\d{0,5}$/.test(p.id));
      }
      const ids=new Set(g.students.map(p=>p.id));
      check(ids.size===g.students.length && !issues(g.students).message);
      const idList=a=>array(a,40)&&distinct(a)&&a.every(id=>ids.has(id));
      check(idList(g.away)&&bool(g.exclude)&&(g.day===''||calendarDay(g.day)));
      const {rules:r,view:v,print:p}=g;
      keys(r,['front','pairs','apart','recent','fair']);
      check(idList(r.front)&&integer(r.recent,0,3)&&bool(r.fair));
      for(const pairs of [r.pairs,r.apart]) {
        check(array(pairs,780));
        const seen=new Set();
        for(const a of pairs) {
          check(array(a,3,3)&&idList(a.slice(0,2))&&['mate','far'].includes(a[2]));
          const key=a.slice(0,2).sort().join(':');
          check(!seen.has(key));seen.add(key);
        }
      }
      keys(v,['numbers','teacher']);check(bool(v.numbers)&&bool(v.teacher));
      keys(p,Object.keys(printDefaults));
      check(['fresh','plain','warm'].includes(p.style)&&['teacher','student','both'].includes(p.side)&&
        ['none','side','page'].includes(p.roster)&&integer(p.checks,0,5)&&validText(p.title,36)&&
        [p.portrait,p.numbers,p.date,p.groups,p.hide].every(bool));
      check(array(g.history,10)&&array(g.saved,12));
      for(const s of [...(g.current===null?[]:[g.current]),...g.history,...g.saved]) {
        keys(s,['config','n','assign','labels','off','locked','since','name']);
        const c=s.config;
        keys(c,['type','widths','size','rows','solo','remainder','dx','dy','reverse'],['custom']);
        check(integer(s.n,1,40)&&['groups','rows','u'].includes(c.type)&&array(c.widths,7,1)&&
          c.widths.every(w=>integer(w,1,4))&&integer(c.size,2,6)&&integer(c.rows,0,40)&&
          ['join','alone'].includes(c.solo)&&['even','small','spread'].includes(c.remainder)&&
          integer(c.dx,0,c.widths.length-1)&&integer(c.dy,0,39)&&bool(c.reverse)&&(!('custom' in c)||bool(c.custom)));
        const l=engine.buildLayout(c,s.n),n=l.seats.length;
        check(c.dy<l.rows && array(s.assign,n,n)&&idList(s.assign.filter(x=>x!==null)));
        const indices=a=>array(a,n)&&distinct(a)&&a.every(i=>integer(i,0,n-1));
        check(indices(s.off)&&indices(s.locked)&&s.off.every(i=>s.assign[i]===null)&&s.locked.every(i=>s.assign[i]!=null));
        check(validText(s.since,16)&&calendarDay(s.since.slice(0,10))&&/^ (?:[01]\d|2[0-3]):[0-5]\d$/.test(s.since.slice(10))&&
          validText(s.name,32)&&array(s.labels,20));
        for(const t of s.labels) {
          keys(t,['name','color']);check(validText(t.name,12)&&integer(t.color,0,6));
        }
      }
    }
    return state;
  }
  return {parse,issues,reconcile,updateClass,empty,newClass,printDefaults,decode,maxBytes,validText};
});
