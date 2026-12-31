(function () {
  'use strict';
  const E = window.SeatEngine, root = document.getElementById('view-seats');
  const $ = (s, base = root) => base.querySelector(s);
  const all = (s, base = root) => [...base.querySelectorAll(s)];
  const esc = escapeHtml;
  const copy = obj => JSON.parse(JSON.stringify(obj));
  const list = a => Array.isArray(a) ? a : [];
  const sum = arr => arr.reduce((a, b) => a + b, 0);
  const range = n => Array.from({length: n}, (_, i) => i);
  const pad = n => String(n).padStart(2,'0');
  const date = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  const now = () => { const d = new Date(); return date(d)+' '+pad(d.getHours())+':'+pad(d.getMinutes()); };
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const palette = ['#207966','#3369b4','#aa562a','#9a4775','#7254a3','#177289','#84621f'];
  const shapes = [[2,2,2],[2,3,2],[3,3],[2,2],[1,1,1,1,1]];
  const starters = [{widths:shapes[0]}, {widths:shapes[1]}, {type:'groups',size:4}, {type:'groups',size:3}];
  const defaults = { type:'rows', widths:[2,2,2], solo:'join', remainder:'even', size:4, rows:0 };
  const printDefaults = {style:'fresh', side:'teacher', portrait:false, numbers:true, roster:'side',
    checks:0, title:'', date:true, groups:true, hide:true};
  const icons = {
    dice:'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3 M8 8h.3m7.4 0h.3m-4 4h.3M8 16h.3m7.4 0h.3',
    view:'M4 11a8 8 0 0 1 14-4l2 2m0-5v5h-5M20 13A8 8 0 0 1 6 17l-2-2m0 5v-5h5',
    print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
    full:'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5',
    more:'M4 6h9m4 0h3M4 12h3m4 0h9M4 18h9m4 0h3M14 4v4M9 10v4m6 2v4',
    shape:'M3 4h7v6H3zM14 4h7v6h-7zM3 14h7v6H3zM14 14h7v6h-7z',
    book:'M3 5q4-2 9 0 5-2 9 0v15q-4-2-9 0-5-2-9 0zM12 5v15',
    lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',
    person:'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M3 21v-2a7 5 0 0 1 14 0v2m0-11h5',
    undo:'M9 5 3 11l6 6m-6-6h11q7 0 7 8', redo:'M15 5l6 6-6 6m6-6H10q-7 0-7 8',
    close:'M6 6l12 12M18 6 6 18', arrow:'M5 12h14m-6-6 6 6-6 6',
    swap:'M3 8h17l-5-5m6 13H4l5 5', check:'M4 12l5 5L20 6',
    star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
    hand:'M7 13V5a1.6 1.6 0 0 1 3 0v6-8a1.6 1.6 0 0 1 3 0v8-7a1.6 1.6 0 0 1 3 0v8-5a1.6 1.6 0 0 1 3 0v8a7 7 0 0 1-13 4l-4-6q0-3 3-2l3 4'
  };
  const icon = name => `<svg class="seat-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
  const btn = (act, label, val='', cls='', extra='') =>
    `<button type="button" class="btn btn-secondary seat-btn ${cls}" data-act="${act}" data-val="${esc(val)}" ${extra}>${label}</button>`;
  const tool = (act, name, label, cls='', extra='') => btn(act,icon(name)+`<span>${esc(label)}</span>`,'',cls,`title="${esc(label)}" aria-label="${esc(label)}" ${extra}`);
  const primary = (act,label,val='',extra='') => btn(act,label,val,'seat-primary',extra).replace('btn-secondary','btn-eussuk');
  const choice = (act,label,val,on) => btn(act,label,val,'seat-choice',`aria-pressed="${!!on}"`);
  const toggle = (field,label,on) => `<label class="seat-toggle"><input type="checkbox" data-field="${field}" ${on?'checked':''}><span>${label}</span></label>`;
  const select = (field,label,value,items) => `<label class="seat-line">${label}<select data-field="${field}">${items.map(([v,t])=>`<option value="${esc(v)}" ${String(v)===String(value)?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
  const box = ({x,y,w,h}) => `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
  function labelFor(c) {
    if(c.type==='groups') return `${c.size}명 모둠`;
    if(c.type==='u') return 'ㄷ자형';
    const split=c.widths.length-(c.dx||0);
    return c.widths.slice(split).concat(c.widths.slice(0,split)).join('·');
  }
  let cls, raw, db, roster, byId, signature, layout, scores, mode, panel, modal, popup, toastTimer;
  // MY Planet 얼굴: 켰을 때만 서버에서 받아요 (이 브라우저에 MYeVerse 선생님 로그인이 있어야 해요)
  let looks=null, looksNote='';
  function loadLooks() {
    if(looks || looksNote==='wait') return;
    looksNote='wait';
    Promise.resolve().then(()=>window.mvFace.rpc('pl_class_looks')).then(rows=>{
      looks=new Map(rows.map(r=>[[r.g,r.c,String(r.name||'').trim()].join('|'),window.mvFace.code(r)]));looksNote='';
    }).catch(e=>{
      console.warn(e);
      looksNote=e.code==='login'?'MYeVerse 첫 화면에서 선생님 계정으로 로그인한 뒤 새로고침해 주세요.':'얼굴을 불러오지 못했어요. 잠시 뒤 다시 켜 주세요.';
    }).then(()=>{ if(current()&&!show) paint(); });
  }
  // 반 이름("1학년 3반", "2026-1-3")과 학생 이름이 모두 맞으면 그 학생의 얼굴, 아직 없으면 기본 교복 아바타
  function lookFor(p) {
    if(!looks || !p) return '';
    const n=String(cls.name||'').trim().replace(/^\d{4}\s*(?:년\s*)?[-./_\s]?\s*/,'');
    const g=+cls.grade || +(n.match(/(\d)\s*학년/)||n.match(/^(\d)\s*-\s*\d+/)||[])[1];
    const c=+(n.match(/(\d+)\s*반/)||n.match(/^\d\s*-\s*(\d+)/)||[])[1];
    if(!g || !c) return '';
    return looks.get([g,c,String(p.name||'').trim()].join('|'))||window.mvFace.basic||'';
  }
  let selected, undo, redo, draft, pending, show, pairStart, ruleTab, full, drag, lastDay;
  const current = () => db.current;
  const build = s => E.buildLayout(s.config, s.n);
  const absences = () => db.day===date()?db.away:[];
  const unseated = () => roster.filter(s=>!current()?.assign.includes(s.id));
  const zoneName = (s,z) => s.config.type==='groups'?s.labels[z]?.name || `${z+1}모둠`:`${z+1}분단`;
  const zoneColor = (s,z) => palette[(s.config.type==='groups'?s.labels[z]?.color:null) ?? z%palette.length];
  const activeRoster = () => roster.filter(s=>!db.exclude || !absences().includes(s.id));
  // 책상째 옮긴 배치나 되살린 배치는 짝이 같아요. 짝이 같은 배치는 한 번으로 세고, 지금 배치와 같은 것은 비교에서 빼요.
  const pairKey = r => r.pairs.map(p=>p.slice().sort().join('+')).sort().join('|');
  function memory(includeCurrent=false) {
    const now=current()?E.record(build(current()),current().assign):null, seen=new Set(), out=[];
    if(now && !includeCurrent) seen.add(pairKey(now));
    for(const r of [...(includeCurrent && now?[now]:[]),...db.history.map(s=>E.record(build(s),s.assign))]) {
      const key=pairKey(r);
      if(seen.has(key)) continue;
      seen.add(key);out.push(r);
      if(out.length===3) break;
    }
    return out;
  }
  const check = (s,rules=db.rules,h=memory()) => E.arrange({layout:build(s),students:roster,rules,history:h,assign:s.assign,off:s.off}).violations;

  // 해석할 수 있는 속성만 사용해요. 열람과 명렬 대조만으로 저장하지 않아요.
  function readData() {
    let data;
    try { data=JSON.parse(raw); } catch { data=null; }
    if (!data || data.version!==1) data={};
    const ids = new Map(roster.map(s=>[s.id,s.id]));
    const used = new Set(list(data.people).filter(s=>ids.has(s?.id)).map(s=>s.id));
    for(const s of list(data.people)) {
      if(!s || ids.has(s.id)) continue;
      const match=roster.find(t=>!used.has(t.id) && String(t.number)===String(s.number) && t.name===s.name);
      if(match){ids.set(s.id,match.id); used.add(match.id);}
    }
    const remap = a => [...new Set(list(a).map(id=>ids.get(id)).filter(id=>id!=null))];
    function restore(s) {
      if(!s || !Array.isArray(s.assign) || !s.config || !Number.isInteger(s.n) || s.n<1 || s.n>40) return null;
      const l=build(s);
      const config={...defaults,...s.config,type:l.type};
      if(!Array.isArray(config.widths) || !config.widths.length || config.widths.some(w=>!Number.isInteger(w)||w<1||w>4) ||
        ![2,3,4,5,6].includes(config.size) || ['dx','dy','rows'].some(k=>config[k]!=null && !Number.isInteger(config[k]))) return null;
      const seen=new Set(), off=list(s.off).filter(i=>l.seats[i]);
      const assign=l.seats.map(({id:i})=>{
        const id=ids.get(s.assign[i]);
        if(id==null || off.includes(i) || seen.has(id)) return null;
        seen.add(id);
        return id;
      });
      const labels=list(s.labels).map(v=>({name:String(v?.name||'').slice(0,12),color:palette[v?.color]?Number(v.color):undefined}));
      return {config,n:s.n,assign,labels,off,locked:list(s.locked).filter(i=>assign[i]!=null),
        since:String(s.since||''), boundary:list(s.boundary), name:String(s.name||'')};
    }
    const r=data.rules||{};
    const pairs = a => list(a).filter(p=>Array.isArray(p)&&remap(p.slice(0,2)).length===2)
      .map(([a,b,k])=>[ids.get(a),ids.get(b),k==='far'?'far':'mate']);
    const print={...printDefaults,...data.print};
    // 예전 기본값(명렬표 안 넣기, 학생용)이 저장된 반은 새 기본값(배치도 옆에, 교사용)으로 한 번만 바꿔요. 그 뒤에 고른 값은 그대로 둬요.
    if(!(print.v>=2) && print.roster==='none') print.roster='side';
    if(!(print.v>=3)){ if(print.side==='student') print.side='teacher'; print.v=3; }
    print.title=typeof print.title==='string'?print.title.slice(0,36):'';
    print.checks=Number.isInteger(print.checks)&&print.checks>=0&&print.checks<=5?print.checks:0;
    return {version:1,current:restore(data.current),history:list(data.history).map(restore).filter(Boolean).slice(0,10),
      saved:list(data.saved).map(restore).filter(Boolean).slice(0,12),
      rules:{pairs:pairs(r.pairs),apart:pairs(r.apart),front:remap(r.front),fair:r.fair!==false,
        recent:[0,1,2,3].includes(r.recent)?r.recent:2,balance:!!r.balance},
      view:{numbers:true,points:false,faces:false,instant:false,teacher:false,basis:'since',...data.view},
      print,day:data.day,away:remap(data.away),exclude:!!data.exclude};
  }
  function persist() {
    if(cls!==getCurrentClass() || raw!==cls.seating) { render(); return false; }
    db.people=roster.map(({id,number,name})=>({id,number,name}));
    const next=JSON.stringify(db);
    if(next!==raw){ cls.seating=raw=next; saveState(); }
    return true;
  }
  function fresh(s) {
    const since=now();
    return {...copy(s),since,boundary:list(cls.history).filter(h=>h.timestamp===since).map(h=>h.id),name:''};
  }
  const samePlan = (a,b) => JSON.stringify([a.config,a.assign])===JSON.stringify([b.config,b.assign]);
  // keep: 저장한 배치로 돌아가거나 책상째 옮길 때는 모둠 점수를 이어서 세요.
  function commit(s,keep=false) {
    if(current()) db.history=[current(),...db.history.filter(h=>!samePlan(h,current()))].slice(0,10);
    db.current=keep && s.since?{...copy(s),name:''}:fresh(s);
    undo=[];redo=[];selected=null;pending=null;panel='';
    closeDialog(); persist(); paint();
  }
  function change(fn) {
    undo.push(copy(current()));
    if(undo.length>50) undo.shift();
    redo=[]; fn(current());selected=null;persist();paint();
  }
  function reset() {
    stopShow();closeDialog();closePopup();
    if(full) fullscreen(false);
    cls=null;signature=null;mode='score';panel='';undo=[];redo=[];selected=null;pending=null;
  }
  function render() {
    const c=getCurrentClass();
    if(!c) return;
    const students=list(c.students).slice().sort((a,b)=>+a.number- +b.number);
    const sig=JSON.stringify(students.map(s=>[s.id,s.name,s.number]));
    const reload=c!==cls || c.seating!==raw || sig!==signature;
    if(reload) reset();
    roster=students; cls=c; signature=sig; raw=c.seating;
    byId=new Map(roster.map(s=>[s.id,s]));
    if(reload){
      try { db=readData(); } catch { const bad=raw; raw=null; db=readData(); raw=bad; }
      paint();
    } else if(current()) refreshScores(true);
  }

  // 하나의 좌표계를 교실, 공개 무대, 작은 그림, 종이에 같이 써요.
  function mapRoom(l,W,H,{teacher=false,tags=true,mini=false,paper=false}={}) {
    const group=l.type==='groups';
    const cols=l.cols, rows=l.rows;
    const aisle=(l.type==='u'?0:Math.min(W/cols*(group?.135:.17),H*.14));
    const unit=(W-aisle*(cols-1))/sum(l.widths);
    const label=tags && l.type!=='u' ? (paper?Math.min(H/(group?rows:1)*.15,40):44) : 0;
    const band=(H-(group?0:label))/rows;
    const gap=Math.min(band*(group?.09:.19),unit*.37);
    const seatGap=mini?Math.min(unit*.09,2):paper?3:3;
    const rects=[], badges=[];
    const turn = rect=>teacher?E.rotate(rect,W,H):rect;
    const left=c=>sum(l.widths.slice(0,c))*unit+c*aisle;
    if(!group && label) l.widths.forEach((w,z)=>badges.push({...turn({x:left(z),y:0,w:w*unit,h:label}),z}));
    for(const b of l.blocks) {
      const totalWidth=l.widths[b.col]*unit;
      const remaining=l.blocks.filter(t=>t.row===b.row).length;
      const offset=group?(cols-remaining)*(unit*l.widths[0]+aisle)/2:0;
      const x=left(b.col)+offset;
      const y=band*b.row+(group?0:label);
      if(group && label) badges.push({...turn({x,y,w:totalWidth,h:label}),z:b.zone});
      const w=group?Math.min(totalWidth/Math.max(...b.parts),unit*1.2):unit;
      const available=band-gap-(group?label:0);
      const h=Math.min(available/b.parts.length,w*(paper?2:1.4));
      const inset=(available-h*b.parts.length)/2;
      for(const i of b.ids) {
        const s=l.seats[i];
        const r=turn({x:x+(totalWidth-b.parts[s.y]*w)/2+s.x*w+seatGap/2,
          y:y+(group?label:0)+gap/2+inset+s.y*h+seatGap/2,w:w-seatGap,h:h-seatGap});
        rects[i]={...r,top:group&&b.parts.length>1&&(teacher?s.y===1:s.y===0)};
      }
    }
    return {rects,badges};
  }
  function diagram(l,w=164,h=96) {
    const {rects}=mapRoom(l,w,h-12,{mini:true,tags:false});
    return `<svg viewBox="0 0 ${w} ${h}" class="seat-map" aria-hidden="true">
      <rect x="${w*.31}" width="${w*.38}" height="6" rx="3" fill="#286959"/>
      ${rects.map(({x,y,w,h},i)=>`<rect x="${x}" y="${y+12}" width="${Math.max(.5,w)}" height="${Math.max(.8,h)}" rx="${Math.min(3,h/4)}" fill="${palette[l.seats[i].zone%7]}" fill-opacity=".76"/>`).join('')}</svg>`;
  }
  const plant = `<svg viewBox="0 0 86 95" aria-hidden="true"><g stroke="#367652" stroke-width="3" fill="none"><path d="M42 74Q42 38 22 23M44 72Q47 35 67 19M44 67L42 14"/></g>
    <path fill="#40956c" d="M42 40Q20 24 40 1Q56 11 42 40M46 57Q55 31 84 37Q71 59 46 57M37 63Q13 66 1 42Q27 37 37 63"/>
    <path fill="#78af59" d="M35 42Q12 38 9 12Q35 16 35 42M52 38Q49 13 73 9Q74 31 52 38"/>
    <path fill="#cb734a" d="M21 68H66L60 93H27Z"/><rect x="18" y="63" width="51" height="9" rx="3" fill="#eda671"/><path d="M32 77l2 9" stroke="#ffd4a1" stroke-width="4" stroke-linecap="round"/></svg>`;
  const chalk = `<svg viewBox="0 0 380 60" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M18 41Q35 12 59 31T91 38Q110 23 91 23T96 43Q113 49 124 31" stroke="#fff9" stroke-width="1.8" stroke-dasharray="4 6"/>
    <path d="m120 24 31-13-12 26-6-10-9 7 3-8-7-2 31-13-18 16" stroke="#fff9" stroke-width="1.6"/>
    <path stroke="#ffe18b" stroke-width="2" d="m275 13 3 10 10 4-10 3-3 10-4-10-10-3 10-4zM246 30v10m-5-5h10M301 11v10m-5-5h10"/>
    <path d="M320 56h15m5 0h9" stroke="#fff" stroke-width="4"/></svg>`;
  function scenery(teacher=false) {
    return `<div class="seat-wall ${teacher?'seat-south':''}" aria-hidden="true">
      <div class="seat-board">${chalk}<b>칠 판</b></div><i class="seat-podium">교탁</i>
      <i class="seat-clock"></i><i class="seat-plant">${plant}</i></div>
      <i class="seat-window ${teacher?'seat-right':''}"><b>창가</b></i>
      <i class="seat-hall ${teacher?'':'seat-right'}"><b>복도</b></i>`;
  }
  function welcome() {
    const n=roster.length;
    return `<div class="seat-room seat-welcome">${scenery()}<div class="seat-intro">
      <h2>${n?'우리 반, 어디에 앉을까요?':'아직 교실이 비어 있어요'}</h2>
      <p>${n?`${esc(cls.name)} ${n}명이 앉을 자리 모양을 골라요.`:'학생 관리에서 우리 반 명렬을 먼저 등록해 주세요.'}</p>
      ${n?`<div class="seat-starts">${starters.map((c,i)=>btn('start',diagram(E.buildLayout({...defaults,...c},n))+`<b>${labelFor(c)}</b>`,i,'seat-start')).join('')}</div>
      ${tool('custom','shape','다른 모양 만들기','seat-subtle')}`:btn('roster','학생 등록하기')}
    </div></div>`;
  }


  function toolbar() {
    const edit=mode==='edit';
    return `<div class="seat-bar"><div class="seat-switch">
      ${tool('score','star','점수 주기','',`aria-pressed="${!edit}"`)}
      ${tool('edit','hand','자리 옮기기','',`aria-pressed="${edit}"`)}</div>
      ${primary('shuffle',icon('dice')+'자리 바꾸기')}
      <div class="seat-tools">
      ${tool('view','view',db.view.teacher?'선생님이 본 모습':'학생이 본 모습','seat-direction')}
      ${tool('print','print','인쇄')}
      ${tool('full','full',full?'전체 화면 닫기':'전체 화면','seat-square')}
      ${tool('more','more','더 보기','',`aria-expanded="${!!panel}"`)}</div></div>`;
  }
  function footer() {
    const s=current(), missing=unseated(), edit=mode==='edit';
    const pick=selected?.i, id=s.assign[pick], fixed=s.locked.includes(pick);
    const problems=check(s).length;
    return `<div class="seat-foot">${edit?`
      ${tool('undo','undo','되돌리기','seat-square',undo.length?'':'disabled')}
      ${tool('redo','redo','다시 하기','seat-square',redo.length?'':'disabled')}
      ${pick!=null?`${tool('lock','lock',fixed?'고정 풀기':'자리 고정','',id==null?'disabled':'')}
      ${btn('off',s.off.includes(pick)?'책상 켜기':'책상 끄기','', '',fixed?'disabled':'')}`:''}
      <span class="seat-hint">${fixed?'고정을 풀면 옮길 수 있어요.':selected?'옮길 자리를 눌러 주세요.':'두 자리를 누르거나 끌어서 옮겨요.'}</span>`:
      `${btn('custom',icon('shape')+esc(labelFor(s.config))+' · '+s.assign.filter(x=>x!=null).length+'명')}
       ${tool('away','person','오늘 빠진 학생'+(absences().length?' '+absences().length+'명':''))}`}
      ${missing.length?btn('missing','자리 없는 학생 '+missing.length+'명','','seat-warn'):''}
      <span class="seat-fill"></span>
      ${!edit?tool('rules','lock',problems?`조건 ${problems}개를 못 지켰어요 · 선생님만 보기`:'조건 모두 반영됨',problems?'seat-warn':''):''}
      </div>`;
  }
  function paint() {
    closePopup();
    const old=$('.seat-scroll'), scroll=[old?.scrollLeft||0,old?.scrollTop||0];
    const aside=$('.seat-side'), top=aside?.scrollTop||0;
    if(!current()) {
      layout=null;
      root.innerHTML=welcome();
      return;
    }
    layout=build(current());
    root.innerHTML=`${toolbar()}<div class="seat-content"><div class="seat-main">
      <div class="seat-room"><div class="seat-scroll"><div class="seat-interior">
      ${scenery(db.view.teacher)}<div class="seat-floor"></div></div></div></div>
      ${footer()}</div>${panel?sidePanel():''}</div>`;
    fit();
    $('.seat-scroll').scrollTo(...scroll);
    if(panel) $('.seat-side').scrollTop=top;
    refreshScores();
  }
  function fit() {
    if(!layout || !$('.seat-floor')) return;
    const viewport=$('.seat-scroll'), room=$('.seat-interior');
    const group=layout.type==='groups', wall=Math.max(68,Math.min(108,viewport.clientHeight*.16));
    const extra=Math.min(130,Math.max(52,viewport.clientWidth*.095));
    const across=sum(layout.widths);
    const minW=across*(group?82:76)+extra;
    const minH=wall+(group?layout.rows*153:layout.rows*60+48)+12;
    room.style.cssText=`width:max(100%,${minW}px);height:max(100%,${minH}px);--seat-wall:${wall}px;--seat-edge:${extra/2}px`;
    const floor=$('.seat-floor');
    const W=floor.clientWidth,H=floor.clientHeight;
    if(!W || !H) return;
    const {rects,badges}=mapRoom(layout,W,H,{teacher:db.view.teacher});
    const s=current(), edit=mode==='edit';
    if(db.view.faces) loadLooks();
    floor.innerHTML=badges.map(b=>`<div class="seat-zone" style="${box(b)};--seat-ink:${zoneColor(s,b.z)}">
      ${btn('zone',`<span>${esc(zoneName(s,b.z))}</span>${group?'<b></b>':''}`,b.z,'seat-tag')}</div>`).join('')+
      rects.map((r,i)=>{
        const p=byId.get(s.assign[i]),off=s.off.includes(i),fixed=s.locked.includes(i);
        const z=layout.seats[i].zone;
        const classes=[r.top?'seat-facing':'',edit?'seat-movable':'',p?'':'seat-vacant',off?'seat-off':'',
          absences().includes(p?.id)?'seat-away':'',selected?.i===i?'seat-picked':''].join(' ');
        const label=(p?`${db.view.numbers?p.number+'번 ':''}${p.name}`:off?'꺼진 책상':'빈자리')+(fixed?' 고정':'');
        const inset=db.view.numbers || fixed || db.view.points, tiny=inset && r.h<62;
        const look=db.view.faces?lookFor(p):'', head=look?Math.round(Math.min(r.h*.56,r.w*.56)):0;
        const size=Math.min(r.h*(look?.27:tiny?.42:.49),r.w/(textUnits(p?.name||'빈자리')+.46),64);
        return `<button type="button" class="seat-desk ${classes}${tiny?' seat-tiny':''}" data-act="desk" data-val="${i}" aria-label="${esc(label)}"
          style="${box(r)};--seat-ink:${zoneColor(s,z)};--seat-size:${size}px;--seat-lift:${look?r.h*.58:tiny?r.h*.3:inset?Math.min(9,r.h*.09):0}px;--seat-small:${tiny?10:Math.min(16,Math.max(10,r.h*.17))}px">
          ${look?`<mv-face class="seat-face" look="${esc(look)}" size="${head}"></mv-face>`:''}${p?`<span class="seat-meta">${db.view.numbers?`<b>${esc(p.number)}</b>`:''}${fixed?icon('lock'):''}
          ${db.view.points?'<em></em>':''}</span><strong>${esc(p.name)}</strong>`:`<small>${off?(edit?'켜기 ＋':'사용 안 함'):'빈자리'}</small>`}</button>`;
      }).join('');
    refreshScores();
  }
  function textUnits(text) {
    return Math.max(2.7,sum([...String(text)].map(c=>{
      if(/[MWmw]/.test(c)) return 1.08;
      if(/[a-z0-9]/.test(c)) return .67;
      return /[A-Z]/.test(c) ? .85 : 1;
    })));
  }
  function zoneIds(z) {
    return layout.seats.filter(p=>p.zone===z).map(p=>current().assign[p.id]).filter(id=>id!=null && !absences().includes(id));
  }
  function refreshScores(animate=false) {
    if(!layout) return;
    const cancel=$('[data-act="rewardUndo"]');
    if(cancel) cancel.disabled=!cls.history?.length;
    const old=scores, s=current(), basis=db.view.basis;
    scores=new Map(roster.map(p=>[p.id,[+p.visibleEussuk||0,+p.visibleMeossuk||0]]));
    const totals=new Map();
    if(layout.type==='groups' && basis!=='all') for(const h of list(cls.history)) {
      if(h.type!=='eussuk' || (basis==='today'? !String(h.timestamp).startsWith(date()) :
        h.timestamp<s.since || (h.timestamp===s.since && s.boundary.includes(h.id)))) continue;
      totals.set(h.studentId,(totals.get(h.studentId)||0)+(+h.count||1));
    }
    if(layout.type==='groups') {
      const points=layout.blocks.map(b=>sum(b.ids.map(i=>basis==='all'?scores.get(s.assign[i])?.[0]||0:totals.get(s.assign[i])||0)));
      const max=Math.max(...points);
      all('.seat-tag').forEach(el=>{
        const value=points[+el.dataset.val];
        const crown=value===max && max ? '<svg class="seat-crown" viewBox="0 0 24 20" role="img" aria-label="1등"><path d="m2 5 6 4 4-7 4 7 6-4-3 12H5Z" fill="#ffd462" stroke="#99550d" stroke-width="1.5" stroke-linejoin="round"/><path d="M5 14h14" stroke="#99550d"/></svg>' : '';
        $('b',el).innerHTML=crown+value+'점';
      });
    }
    all('.seat-desk').forEach(el=>{
      const id=s.assign[+el.dataset.val],v=scores.get(id),before=old?.get(id);
      if(!v) return;
      if($('em',el)) $('em',el).textContent='★ '+v[0];
      const d=before?Math.max(0,v[0]-before[0])+Math.max(0,v[1]-before[1]):0;
      if(animate && d) {
        if(!motion.matches) el.animate([{transform:'scale(1)'},{transform:'translateY(-7px) scale(1.07)'},{transform:'none'}],{duration:520});
        const dot=document.createElement('i');dot.className='seat-pop';dot.textContent='+'+d;el.append(dot);
        setTimeout(()=>dot.remove(),1200);
      }
    });
  }
  function sidePanel() {
    const groups=layout.type==='groups',v=db.view;
    return `<aside class="seat-side"><div class="seat-line"><h3>자리 도구</h3>${tool('more','close','닫기','seat-square')}</div>
      ${tool('custom','shape','자리 모양 바꾸기')}
      ${tool('rules','lock','학생 조건')}
      ${tool('away','person','오늘 빠진 학생')}
      ${tool('slight','swap','살짝 바꾸기')}
      ${tool('saved','book','저장한 배치와 지난 자리')}
      <h4>자리 카드</h4>
      ${toggle('numbers','번호 보이기',v.numbers)}${toggle('points','으쓱 점수 보이기',v.points)}
      ${toggle('faces','캐릭터 얼굴 보이기',v.faces)}
      ${v.faces?`<p class="seat-note">${looksNote==='wait'?'얼굴을 불러오고 있어요…':looksNote || 'MY Planet에서 만든 얼굴이에요. 아직 만들지 않은 학생은 기본 교복 얼굴이에요. 얼굴을 보면 순위표의 닉네임이 누구인지 알 수 있어요. 학생들이 보는 칠판에서는 꺼 두는 게 좋아요.'}</p>`:''}
      ${toggle('instant','한 번에 바로 주기',v.instant)}
      ${tool('rewardUndo','undo','방금 준 점수 취소','',cls.history?.length?'':'disabled')}
      ${groups?`<h4>모둠 점수판</h4>
      ${select('basis','기준',v.basis,[['since','이 자리로 바꾼 뒤'],['today','오늘'],['all','전체']])}
      ${btn('labels','이름과 색 바꾸기')}`:''}
      </aside>`;
  }
  function closePopup() { popup?.remove();popup=null; }
  function reward(ids,type) {
    closePopup();
    if(!ids.length) return;
    if(!Array.isArray(cls.history)) cls.history=[];
    if(type==='pick') openGiveCardModalWithTargets(ids,'eussuk');
    else if(ids.length===1) giveQuickRecentCardToStudent(ids[0],type);
    else giveQuickRecentCards(ids,type);
  }
  function menu(anchor,ids,label) {
    closePopup();
    if(!ids.length) return notice('점수를 줄 학생이 없어요.');
    if(db.view.instant) return reward(ids,'eussuk');
    popup=document.createElement('div');popup.className='seat-popup';
    popup.innerHTML=`<b>${esc(label)}</b>${['eussuk','meossuk'].map(t=>btn('give',
      (t==='eussuk'?'⭐ 으쓱 +1':'🌧️ 머쓱')+`<small>${esc(getRecentCardForType(t)?.title)}</small>`,t)).join('')}
      ${btn('give','카드 골라 주기','pick')}`;
    popup.targets=ids; popup.anchor=anchor;
    root.append(popup);
    const b=anchor.getBoundingClientRect(),w=popup.offsetWidth,h=popup.offsetHeight;
    popup.style.left=Math.max(6,Math.min(innerWidth-w-6,b.right+w+8<innerWidth?b.right+8:b.left-w-8))+'px';
    popup.style.top=Math.max(6,Math.min(innerHeight-h-6,b.top))+'px';
    $('button',popup).focus({preventScroll:true});
  }
  function notice(text) {
    let el=$('.seat-notice',document);
    if(!el){el=document.createElement('div');el.className='seat-notice';el.setAttribute('role','status');document.body.append(el);}
    el.textContent=text;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.remove(),2500);
  }
  function swap(i) {
    const s=current();
    if(!selected || selected.i===i || s.off.includes(i) || s.locked.includes(i) ||
        s.locked.includes(selected.i) || s.off.includes(selected.i)) {
      selected=selected?.i===i?null:{i};paint();return;
    }
    const pick=selected;
    change(s=>{
      if(pick.i==null) s.assign[i]=pick.id;
      else [s.assign[pick.i],s.assign[i]]=[s.assign[i],s.assign[pick.i]];
    });
  }
  function pointerDown(e) {
    if(mode!=='edit' || e.button!==0 || modal) return;
    const desk=e.target.closest('.seat-desk');
    if(!desk) return;
    const i=+desk.dataset.val,s=current();
    if(s.locked.includes(i)||!byId.has(s.assign[i])) return;
    drag={desk,i,x:e.clientX,y:e.clientY,id:e.pointerId};
  }
  function pointerMove(e) {
    if(!drag || drag.id!==e.pointerId) return;
    if(!drag.ghost) {
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7) return;
      const g=drag.ghost=drag.desk.cloneNode(true);
      g.classList.add('seat-ghost');root.append(g);drag.desk.setPointerCapture(e.pointerId);
    }
    const g=drag.ghost;
    g.style.left=e.clientX-g.offsetWidth/2+'px';g.style.top=e.clientY-g.offsetHeight/2+'px';
    const sc=$('.seat-scroll'), r=sc.getBoundingClientRect();
    if(e.clientX<r.left+36||e.clientX>r.right-36) sc.scrollBy(e.clientX<r.left+36?-16:16,0);
    const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('.seat-desk');
    drag.hit?.classList.remove('seat-drop');drag.hit=hit;hit?.classList.add('seat-drop');
  }
  function pointerUp(e) {
    if(!drag) return;
    const {ghost,i,hit}=drag;
    drag=null;
    if(!ghost) return;
    ghost.remove();hit?.classList.remove('seat-drop');
    if(e.type==='pointercancel') return;
    const ignore=ev=>{ev.preventDefault();ev.stopImmediatePropagation();};
    window.addEventListener('click',ignore,{once:true,capture:true});
    setTimeout(()=>window.removeEventListener('click',ignore,true),100);
    if(hit && !current().locked.includes(+hit.dataset.val) && !current().off.includes(+hit.dataset.val)) {
      selected={i};swap(+hit.dataset.val);
    }
  }


  let returnFocus;
  function closeDialog() {
    if(!modal) return;
    closeModal('seat-dialog');
    modal.remove();modal=null;
    if(returnFocus?.isConnected) returnFocus.focus({preventScroll:true});
  }
  function dialog(title,body,foot='',style='',keep=false) {
    const top=keep?$('.seat-body',modal)?.scrollTop:0;
    const focus=keep?document.activeElement:null;
    if(!modal) {
      returnFocus=document.activeElement;
      modal=document.createElement('div');
      modal.id='seat-dialog';
      document.body.append(modal);
    }
    modal.className='modal-backdrop seat-modal '+style;
    modal.innerHTML=`<div class="modal-dialog seat-dialog" role="dialog" aria-modal="true" aria-labelledby="seat-title">
      <div class="seat-heading"><h2 id="seat-title">${title}</h2>${tool('close','close','닫기','seat-square')}</div>
      <div class="seat-body">${body}</div>${foot?`<div class="seat-bottom">${foot}</div>`:''}</div>`;
    openModal(modal.id);
    $('.seat-body',modal).scrollTop=top||0;
    const target=focus&&all('button,input,select',modal).find(el=>el.dataset.act && el.dataset.act===focus.dataset.act && el.dataset.val===focus.dataset.val || el.dataset.field && el.dataset.field===focus.dataset.field);
    (target || $('button',modal)).focus({preventScroll:true});
  }
  function startConfig(cfg,quick=false) {
    draft={...defaults,...copy(cfg),dx:0,dy:0,reverse:false};
    if(!quick) return configure();
    const l=E.buildLayout(draft,activeRoster().length);
    dialog(labelFor(draft),`<div class="seat-preview">${diagram(l)}<b>${esc(E.summarize(l).text)}</b></div>`,
      btn('custom','모양 다듬기')+btn('ordered','번호순으로 앉히기')+primary('mix',icon('dice')+'섞어서 앉히기'));
  }
  const stepper=(key,label,value,lo,hi)=>`<div class="seat-line"><span>${label}</span><div class="seat-row">
    ${btn('minus','−',key,'',`aria-label="${label} 줄이기" ${value<=lo?'disabled':''}`)}<b>${value}</b>
    ${btn('plus','＋',key,'',`aria-label="${label} 늘리기" ${value>=hi?'disabled':''}`)}</div></div>`;
  function configure(keep=false) {
    const c=draft,n=activeRoster().length,l=E.buildLayout(c,n);
    const g=c.type==='groups',row=c.type==='rows';
    const min=E.buildLayout({...c,rows:0},n).rows;
    dialog('자리 모양 바꾸기',`<div class="seat-options">${['분단형','모둠형','ㄷ자형'].map((v,i)=>choice('shape',v,['rows','groups','u'][i],c.type===['rows','groups','u'][i])).join('')}</div>
      <div class="seat-setup"><div>${row?`
      <h4>분단마다 몇 명씩 앉을까요?</h4>
      <div class="seat-row">${shapes.map((w,i)=>choice('width',w.join('·')+(i===4?' 시험':''),i,w.join()==c.widths.join())).join('')}</div>
      <details ${c.custom?'open':''}><summary>직접 만들기</summary>
      ${stepper('cols','분단 수',c.widths.length,1,7)}
      ${c.widths.map((v,i)=>stepper(i,`${i+1}분단`,v,1,4)).join('')}</details>
      ${stepper('rows','줄 수',l.rows,min,40)}
      ${choice('autoRows','학생 수에 맞추기','',!c.rows)}
      ${l.singles?`<h4>혼자 남는 학생은 어떻게 앉을까요?</h4><div class="seat-row">
        ${choice('solo','혼자 앉기','alone',c.solo==='alone')}${choice('solo','옆 짝에 붙어 3명이 앉기','join',c.solo==='join')}</div>`:''}`:
      g?`<h4>몇 명씩 모일까요?</h4><div class="seat-options">${[4,3].map(k=>choice('size',k+'명씩',k,c.size===k)).join('')}</div>
        <div class="seat-row">${[2,5,6].map(k=>choice('size',k+'명씩',k,c.size===k)).join('')}</div>
        ${n%c.size && n>c.size?`<h4>남는 학생은 어떻게 앉을까요?</h4><div class="seat-stack">
        ${choice('remainder','작은 모둠으로 두기','small',c.remainder==='small')}
        ${choice('remainder','다른 모둠에 한 명씩 넣기','spread',c.remainder==='spread')}
        ${choice('remainder','모둠 크기를 고르게','even',c.remainder==='even')}</div>
        ${n%c.size===1?`<p class="seat-note">작은 모둠에 한 명만 남아요. 혼자 앉지 않도록 다른 모둠과 나눠 앉아요.</p>`:''}`:''}`:
        '<h4>서로 마주 보고 이야기해요</h4><p>교실 가운데를 비우고 양쪽과 뒤쪽에 책상을 놓아요.</p>'}
      ${current()?.locked.length||current()?.off.length?'<p class="seat-note">모양을 새로 만들면 자리 고정이 풀리고 꺼 둔 책상도 초기화돼요.</p>':''}</div>
      <div class="seat-preview">${diagram(l)}<b>${esc(E.summarize(l).text)}</b>
      ${l.seats.length>n?`<small>빈자리 ${l.seats.length-n}개가 생겨요.</small>`:''}</div></div>`,
      btn('ordered','번호순으로 앉히기')+primary('mix',icon('dice')+'섞어서 앉히기'),'seat-wide',keep);
  }
  function adjust(key,d) {
    draft.custom=!!$('details[open]',modal);
    if(key==='rows') draft.rows=E.buildLayout(draft,activeRoster().length).rows+d;
    else {
      draft.rows=0;
      if(key==='cols') d>0?draft.widths.push(2):draft.widths.pop();
      else draft.widths[+key]+=d;
    }
    configure(true);
  }
  function makePlan(cfg,ordered=false,source=null) {
    const students=activeRoster(),n=students.length;
    if(!n) {notice('앉을 학생이 없어요. 오늘 빠진 학생을 확인해 주세요.');return;}
    const s=source?copy(source):{n,config:copy(cfg),locked:[],off:[],labels:[],assign:[]};
    if(source && n!==s.n && !s.locked.length && !s.off.length) {
      s.n=n;
      s.config.dy=0;
    }
    const l=build(s);
    if(l.seats.length-s.off.length<n) {
      dialog('자리가 모자라요','<p>꺼 둔 책상을 켜거나, 모양을 새로 만들어 모두 앉을 자리를 마련해 주세요.</p>',btn('close','돌아가기')+primary('custom','모양 바꾸기'));
      return;
    }
    if(ordered) {
      s.assign=l.seats.map((_,i)=>students[i]?.id??null);
      commit(s);
      return;
    }
    s.locked=s.locked.filter(i=>students.some(p=>s.assign[i]===p.id));
    const locks=Object.fromEntries(s.locked.map(i=>[i,s.assign[i]]));
    const result=E.arrange({layout:l,students,locks,off:s.off,rules:db.rules,history:memory(true)});
    s.assign=result.assign;
    pending=s;
    const group=l.type==='groups';
    dialog('어떻게 공개할까요?',`<div class="seat-center"><p>지금 자리는 정하기 전까지 그대로예요.</p>
      <div class="seat-options seat-methods">${[['all','한 번에', 'star'],['one','한 명씩','person'],['zone',group?'모둠마다':l.type==='u'?'줄마다':'분단마다','shape']]
      .map(([v,t,i])=>btn('reveal',icon(i)+t,v)).join('')}</div>
      ${result.violations.length?btn('private',`조건 ${result.violations.length}개를 못 지켰어요 · 선생님만 보기`,'','seat-warn'):'<p>조건 모두 반영됨</p>'}
      ${absences().length?`<p>오늘 빠진 학생 ${absences().length}명${db.exclude?'은 빼고 섞었어요.':'도 함께 섞었어요.'}</p>`:''}</div>`,btn('close','취소')+btn('remix','다시 섞기'));
  }
  function studentChips(act,selectedIds=[],students=roster) {
    return `<div class="seat-chips">${students.map(p=>choice(act,`<small>${esc(p.number)}</small>${esc(p.name)}`,p.id,selectedIds.includes(p.id))).join('')}</div>`;
  }
  function away(keep=false) {
    dialog('오늘 빠진 학생',`<p>이름을 누르면 오늘 하루만 점수를 줄 때 빼요.</p>
      ${studentChips('absence',absences())}${toggle('exclude','자리 바꿀 때도 빼고 섞기',db.exclude)}`,
      primary('close','확인'),'seat-wide',keep);
  }
  function gate(review=false) {
    dialog('🔒 학생 조건','<p>전자칠판에 화면이 비치고 있나요? 학생 이름이 나오는 창이에요.</p>',
      btn('close','취소')+primary('openRules','열기',review?'review':''));
  }
  const describe = (kind,ids) => ids.map(id=>esc(byId.get(id)?.name)).join(' · ')+' — '+
    ({pair:'짝으로 앉히기',apart:'떨어져 앉히기',front:'앞자리에 앉히기',recent:'지난 짝 피하기'})[kind];
  function warnings(r,l) {
    const notes=new Set();
    const capacity=Math.max(0,...E.neighbours(l).map(a=>a.mates.length));
    const paired=new Map();
    for(const [a,b] of r.pairs){
      if(r.apart.some(p=>p.includes(a)&&p.includes(b))) notes.add('같은 두 학생에게 짝이 되는 조건과 안 되는 조건이 함께 있어요.');
      for(const id of [a,b]) paired.set(id,(paired.get(id)||0)+1);
    }
    for(const [id,v] of paired) if(v>capacity) notes.add(`${esc(byId.get(id)?.name)} 학생은 지금 모양에서 짝을 ${capacity}명까지만 정할 수 있어요.`);
    if(r.front.length>l.seats.filter(s=>s.front).length) notes.add('앞자리가 모자라요.');
    return [...notes];
  }
  function rulesPanel(keep=false,review=false) {
    const s=review?pending:current(),l=build(s);
    const r=draft,tab=ruleTab,lines=check(s,r,memory(review)).map(v=>describe(v.kind,v.ids));
    const notes=warnings(r,l);
    const tabs=[['pairs','짝궁으로 만들 학생'],['apart','짝궁이 되면 안 되는 학생'],['front','앞자리가 필요한 학생']];
    dialog('🔒 학생 조건',`<div class="seat-options">${tabs.map(([k,t])=>choice('ruleTab',t+' '+r[k].length,k,k===tab)).join('')}</div>
      <p>${tab==='front'?(l.type==='groups'?'앞쪽 모둠':'앞 1~2줄')+'에 앉을 학생을 모두 골라요.':'이름을 두 번 톡톡 눌러 한 쌍씩 만들어요.'}</p>
      ${studentChips('pair',tab==='front'?r.front:[pairStart])}
      ${tab==='front'?'':r[tab].map(([a,b,k],i)=>`<div class="seat-line"><strong>${esc(byId.get(a)?.name)} · ${esc(byId.get(b)?.name)}</strong>
        ${tab==='apart'?select('far-'+i,'',k,[['mate','짝만 안 되게'],['far','멀리 떨어지게']]):''}
        ${btn('removePair','지우기',i)}</div>`).join('')}
      ${notes.length?`<p class="seat-note" role="alert">${notes.join('<br>')}</p>`:''}
      <div class="seat-ruleopts">
      ${select('recent','지난 짝과 다시 안 앉기',r.recent,[[0,'안 함'],[1,'최근 1번'],[2,'최근 2번'],[3,'최근 3번']])}
      ${toggle('fair','자리 골고루',r.fair)}
      ${l.type==='groups'?toggle('balance','으쓱 점수가 고르게 섞인 모둠',r.balance):''}</div>
      ${lines.length?`<div class="seat-note"><b>${review?'새 자리':'지금 자리'}에서 못 지킨 조건</b><p>${lines.join('<br>')}</p></div>`:''}`,
      btn('close','취소')+primary('saveRules',review?'저장하고 다시 섞기':'조건 저장',review?'review':''),'seat-wide',keep);
    modal.dataset.review=review?'1':'';
  }
  function pickRule(id) {
    const arr=draft[ruleTab];
    if(ruleTab==='front') draft.front=arr.includes(id)?arr.filter(x=>x!==id):arr.concat(id);
    else if(pairStart==null) pairStart=id;
    else {
      if(pairStart!==id && !arr.some(p=>p.includes(id)&&p.includes(pairStart))) arr.push([pairStart,id,'mate']);
      pairStart=null;
    }
    rulesPanel(true,!!modal.dataset.review);
  }
  function labelEditor() {
    dialog('모둠 이름과 색',layout.blocks.map((b,i)=>`<div class="seat-line">
      <label>${i+1}모둠 <input aria-label="${i+1}모둠 이름" maxlength="12" data-name="${i}" value="${esc(zoneName(current(),i))}"></label>
      <select aria-label="${i+1}모둠 색" data-color="${i}" style="border-left:12px solid ${zoneColor(current(),i)}">
      ${['초록','파랑','주황','분홍','보라','청록','황토'].map((t,k)=>`<option value="${k}" ${zoneColor(current(),i)===palette[k]?'selected':''}>${t}</option>`).join('')}</select></div>`).join(''),
      btn('close','취소')+primary('saveLabels','저장'));
  }
  const slightMove = dir=>E.move(layout,current().assign,dir,current().locked,current().off);
  function slight() {
    dialog('살짝 바꾸기',`<p>짝은 그대로 두고 책상을 함께 옮겨요.</p><div class="seat-stack">
      ${[['side','분단 한 칸씩 옆으로'],['back','한 줄씩 뒤로'],['flip','앞뒤 뒤집기']].map(([v,t])=>{
        const {reason}=slightMove(v);
        return btn('move',t,v,'',reason?'disabled':'')+(reason?`<small>${reason}</small>`:'');
      }).join('')}</div>`);
  }
  function saved() {
    function rows(a,type) {
      return a.map((s,i)=>`<div class="seat-line">
        ${btn('recall',diagram(build(s),90,54)+`<span>${esc(s.name||s.since)}<small>${esc(labelFor(s.config))} · ${s.assign.filter(Boolean).length}명</small></span>`,type+i,'seat-entry')}
        ${type==='s'?btn('delete','지우기',i):''}</div>`).join('')||'<p>아직 없어요.</p>';
    }
    dialog('저장한 배치와 지난 자리',`<div class="seat-line">
      <input id="seat-save" aria-label="배치 이름" maxlength="32" placeholder="평소 자리, 시험 대형…">
      ${primary('save','지금 자리 저장','',db.saved.length>=12?'disabled':'')}</div>
      <h4>저장한 배치 ${db.saved.length} / 12</h4>${rows(db.saved,'s')}
      <h4>지난 자리 ${db.history.length} / 10</h4>${rows(db.history,'h')}`);
  }
  function recall(val) {
    const s=(val[0]==='s'?db.saved:db.history)[+val.slice(1)];
    dialog(esc(s.name||s.since),`<div class="seat-past">${sheet(s,{...printDefaults,roster:'none',style:'fresh',title:s.name||s.since,date:false},false)}</div>`,
      btn('saved','목록으로')+primary('restore','이 자리로 되살리기',val),'seat-wide');
  }


  function fullscreen(on) {
    full=on;
    root.classList.toggle('seat-full',on);
    if(on && !document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(()=>{});
    else if(!on && document.fullscreenElement===document.documentElement) document.exitFullscreen().catch(()=>{});
  }
  function stopShow() {
    if(!show) return;
    clearInterval(show.timer);clearTimeout(show.finish);
    show.el.remove();show=null;
  }
  function reveal(method) {
    closeDialog();stopShow();
    const l=build(pending), order=l.seats.filter(s=>pending.assign[s.id]!=null);
    const batches=new Map();
    for(const {id,zone,row} of order) {
      const k=method==='one'?id:method==='zone'?(l.type==='u'?row:zone):0;
      if(!batches.has(k)) batches.set(k,[]);
      batches.get(k).push(id);
    }
    const el=document.createElement('div');
    el.className='seat-show';
    el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','새 자리 공개');
    el.innerHTML=`<div class="seat-stars"></div><div class="seat-showhead">
      <div><small>${esc(cls.name)} · 새 자리 공개</small><h2 aria-live="polite">내 자리는 어디일까요?</h2></div>
      <div class="seat-count"></div>${tool('cancel','close','취소','seat-square')}</div>
      <div class="seat-progress"><i></i></div>
      <div class="seat-theater"><div class="seat-lightboard">${db.view.teacher?'교 탁':'칠 판'}</div><div class="seat-cards"></div></div>
      <div class="seat-actions">${btn('skip','건너뛰기')}${btn('next','공개하기 '+icon('arrow'),'','seat-gold')}
      ${method!=='all'?btn('auto','자동 넘기기'):''}</div>`;
    document.body.append(el);
    show={el,l,batches:[...batches.values()],step:0,done:false,opened:new Set(),order,method};
    drawStage();
    $('[data-act="next"]',el).focus();
    if(method==='all') {
      el.getBoundingClientRect();
      advance();
    }
  }
  function drawStage() {
    const {el,l,opened,order}=show,base=$('.seat-cards',el);
    $('.seat-theater',el).classList.toggle('seat-invert',db.view.teacher);
    const {rects}=mapRoom(l,base.clientWidth,base.clientHeight,{tags:false,teacher:db.view.teacher});
    $('.seat-count',el).textContent=`${opened.size} / ${order.length}명`;
    base.innerHTML=rects.map((r,i)=>{
      const p=byId.get(pending.assign[i]);
      if(!p) return '';
      const size=Math.min(r.w/(textUnits(p.name)+.7),r.h*.45,68);
      return `<div class="seat-flip ${opened.has(i)?'seat-open':''}" data-i="${i}" style="${box(r)};--seat-size:${size}px;--seat-ink:${zoneColor(pending,l.seats[i].zone)}">
        <div class="seat-cardback"><svg viewBox="0 0 90 70" aria-hidden="true"><path d="M45 4 52 24 70 34 52 42 45 65 37 43 19 34 37 26Z" fill="#ffdc82"/>
        <path d="M13 6l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM76 41l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#8ee8ef"/></svg></div>
        <div class="seat-cardface">${opened.has(i)?esc(p.name):''}</div></div>`;
    }).join('');
  }
  function advance(skip=false) {
    if(!show || show.done || show.ending) return;
    const s=show,{el,batches,l}=s;
    const batch=skip?batches.slice(s.step).flat():batches[s.step];
    s.step=skip?batches.length:s.step+1;
    const delay=skip || motion.matches?0:Math.min(85,1100/batch.length);
    batch.forEach((i,k)=>{
      const card=$(`[data-i="${i}"]`,el);
      $('.seat-cardface',card).textContent=byId.get(pending.assign[i]).name;
      card.style.transitionDelay=k*delay+'ms';
      card.classList.add('seat-open');
      s.opened.add(i);
      if(!skip && delay && k) setTimeout(()=>{if(show===s&&!s.done) playSound('tick');},k*delay);
    });
    const seat=l.seats[batch[0]];
    const headline=s.method==='one'?byId.get(pending.assign[batch[0]]).name+' 학생의 자리예요':
      s.method==='zone'?(l.type==='u'?(seat.row+1)+'번째 줄':zoneName(pending,seat.zone))+' 공개!':'새 자리를 공개해요!';
    $('h2',el).textContent=headline;
    $('.seat-count',el).textContent=`${s.opened.size} / ${s.order.length}명`;
    $('.seat-progress i',el).style.width=(100*s.opened.size/s.order.length)+'%';
    $('[data-act="next"]',el).innerHTML='다음 '+icon('arrow');
    playSound('flip');
    if(s.step===batches.length) {
      s.ending=true;clearInterval(s.timer);
      s.finish=setTimeout(()=>{
        s.done=true;
        $('h2',el).textContent='우리 반 새 자리예요!';
        $('.seat-actions',el).innerHTML=btn('cancel','취소')+btn('remix','다시 섞기')+btn('confirm','이 자리로 정하기','','seat-gold');
        $('[data-act="confirm"]',el).focus();
        playSound('fanfare');
        if(!motion.matches) launchConfetti();
      },skip||motion.matches?0:batch.length*delay+520);
    }
  }
  function autoNext(b) {
    if(show.timer){clearInterval(show.timer);show.timer=null;b.textContent='자동 넘기기';}
    else {b.textContent='잠깐 멈추기';show.timer=setInterval(()=>advance(),1600);advance();}
  }

  // 종이 한 장 전체를 벡터로 그려 미리보기와 인쇄본이 같은 좌표를 사용해요.
  function sheet(s,o,teacher,roll=false) {
    const W=o.portrait?840:1188,H=o.portrait?1188:840;
    const warm=o.style==='warm',plain=o.style==='plain';
    const ink=plain?'#111':warm?'#573924':'#172f46',accent=plain?'#111':warm?'#336452':'#186c63';
    const rect=(x,y,w,h,r,fill,border='none',sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${border}" stroke-width="${sw}"/>`;
    const text=(x,y,v,size,color=ink,weight=700,anchor='middle',font='')=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" dominant-baseline="central" ${font}>${esc(v)}</text>`;
    const line=(x,y,a,b,color=ink,sw=1)=>`<path d="M${x} ${y} L${a} ${b}" stroke="${color}" stroke-width="${sw}"/>`;
    const title=(o.title.trim()||cls.name+' 자리표')+(roll?' · 명렬표':'');
    const handwriting=`font-family="Jua, Malgun Gothic, sans-serif"`;
    const titleSize=Math.min(44,(W-365)/textUnits(title));
    let svg=`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(title)}" viewBox="0 0 ${W} ${H}" font-family="Pretendard, Malgun Gothic, sans-serif">
      ${rect(0,0,W,H,0,'white')}`;
    if(warm) {
      svg+=rect(6,6,W-12,H-12,23,'#fffbef','#ad7545',3)+rect(14,14,W-28,H-28,18,'none','#edcc95',1.5);
      svg+=`<g transform="translate(36 26) scale(.73)">${plant.slice(plant.indexOf('<g'),-6)}</g>`;
      svg+=line(40,108,W-40,108,'#c98d57',2);
    } else if(plain) {
      svg+=line(18,94,W-18,94,ink,3)+line(18,101,W-18,101);
    } else {
      svg+=rect(5,7,W-10,91,25,'#e1f5ed')+`<g transform="translate(33 21) rotate(-8 32 31)">
        <path d="M1 22 69 2 44 61 31 37 16 47 19 31Z" fill="#217d70"/><path d="M19 31 69 2 31 37" fill="#a7e4d1"/>
        <circle cx="6" cy="51" r="4" fill="#ffb353"/><circle cx="58" cy="44" r="5" fill="#efa155"/></g>`;
    }
    svg+=text(plain?22:112,53,title,titleSize,ink,800,'start',warm?handwriting:'');
    if(o.date) svg+=text(W-202,54,date().replaceAll('-','. '),20,ink,600,'end');
    svg+=rect(W-178,31,139,46,plain?0:22,plain?'white':accent,accent,1.5)+
      text(W-108,54,roll?'출석 확인':teacher?'교사용':'학생용',22,plain?ink:'white');
    const side=o.roster==='side',top=128,x=warm?36:20;
    const height=H-top-(warm?38:22);
    const rollWidth=side?Math.max(W*.255,180+o.checks*24):0;
    const width=W-2*x-rollWidth-(side?22:0);
    function rosterTable(left,y,w,h,entries) {
      const checks=+o.checks, row=h/(entries.length+1);
      const size=Math.min(roll?28:20,row*.67);
      const no=Math.min(w*.19, 74), rest=w-no, name=checks?rest* Math.max(.44,1-checks*.13):rest;
      const col=(rest-name)/(checks||1);
      const stroke=plain?'#333':warm?'#b78a55':'#94b8b8';
      svg+=rect(left,y,w,row,0,plain?'white':warm?'#ffeab9':'#d9f2eb')+
        text(left+no/2,y+row/2,'번호',Math.min(size,no*.4))+
        text(left+no+name/2,y+row/2,'이름',size);
      entries.forEach((p,i)=>{
        const cy=y+row*(i+1.5);
        if(!plain&&i%2===1) svg+=rect(left,cy-row/2,w,row,0,warm?'#fff3d8':'#f1f8fa');
        const label=p.name+(!o.hide&&absences().includes(p.id)?' (결석)':'');
        svg+=text(left+no/2,cy,p.number,Math.min(size,no*.42),ink,500)+
          text(left+no+name/2,cy,label,Math.min(size,name/(textUnits(label)+.2)))+
          line(left,cy-row/2,left+w,cy-row/2,stroke);
      });
      svg+=rect(left,y,w,h,0,'none',stroke,1.5)+line(left+no,y,left+no,y+h,stroke);
      for(let i=0;i<checks;i++) {
        const cx=left+no+name+i*col;
        svg+=line(cx,y,cx,y+h,stroke);
      }
    }
    if(roll) {
      const columns=!o.portrait&&roster.length>18?2:1;
      const count=Math.ceil(roster.length/columns),cw=(W-2*x-22*(columns-1))/columns;
      for(let j=0;j<columns;j++) {
        const part=roster.slice(j*count,(j+1)*count);
        rosterTable(x+j*(cw+22),top,cw,height*(part.length+1)/(count+1),part);
      }
    } else {
      if(side) rosterTable(W-x-rollWidth,top,rollWidth,height,roster);
      const l=build(s),board=warm?74:58;
      const bw=width*(warm?.61:.48),bx=x+(width-bw)/2,by=teacher?top+height-board:top;
      if(warm) {
        svg+=rect(bx-4,by,bw+8,board-4,8,'#c78f5b','#97623c',2)+rect(bx+2,by+6,bw-4,board-16,4,'#305c4e')+
          `<g fill="none" stroke-linecap="round" transform="translate(${bx+6} ${by+4}) scale(${(bw-12)/380} .95)">${chalk.slice(chalk.indexOf('>')+1,-6)}</g>`+
          rect(bx+bw*.8,by+board-17,bw*.12,8,2,'#f6ce86');
      } else {
        svg+=rect(bx,by,bw,board-6,plain?0:15,plain?'white':'#245769',plain?'#111':'none',2);
        if(!plain) svg+=text(bx+29,by+25,'✦',23,'#ffda80')+text(bx+bw-29,by+25,'✦',23,'#ffda80');
      }
      svg+=text(x+width/2,by+board/2-3,teacher?'교 탁':'칠 판',27,plain?ink:'white',700,'middle',warm?handwriting:'');
      svg+=text(x+4,by+board/2-3,teacher?'복도':'창가',16,accent,600,'start')+text(x+width-4,by+board/2-3,teacher?'창가':'복도',16,accent,600,'end');
      const area=height-board-12,origin=top+(teacher?0:board+12);
      const {rects,badges}=mapRoom(l,width,area,{teacher,paper:true,tags:l.type!=='groups'||o.groups});
      for(const b of badges) {
        const v=zoneName(s,b.z);
        svg+=text(x+b.x+b.w/2,origin+b.y+b.h/2,v,Math.min(22,b.h*.78,b.w/(textUnits(v)+.3)),plain?ink:warm?accent:zoneColor(s,b.z));
      }
      for(const [i,r] of rects.entries()) {
        if(s.off.includes(i)) continue;
        const p=byId.get(s.assign[i]),z=l.seats[i].zone,col=zoneColor(s,z);
        const X=x+r.x,Y=origin+r.y,w=r.w,h=r.h;
        if(warm) {
          const depth=Math.min(5,h*.08);
          svg+=rect(X,Y+depth,w,h-depth,8,'#b27544')+rect(X,Y,w,h-depth,8,'#ffe1a9','#b7804d',1.5);
          for(const t of [.13,.8]) svg+=`<path d="M${X+w*.07} ${Y+h*t} q${w*.16} ${h*.07} ${w*.27} 0 t${w*.55} 0" stroke="#f3c88c" fill="none" stroke-width="2"/>`;
        } else if(plain) svg+=rect(X,Y,w,h,0,'white',ink,1.6);
        else {
          svg+=`<g fill-opacity=".105">${rect(X,Y,w,h,Math.min(w,h)*.15,col,col,1.3)}</g>`;
          svg+=rect(X+w*.32,Y+h*.04,w*.36,Math.min(6,h*.055),3,col);
        }
        if(!p) continue;
        const num=o.numbers, absent=!o.hide && absences().includes(p.id);
        const font=Math.min((w*.93)/textUnits(p.name),h*(num||absent?.49:.68));
        const info=Math.min(19,h*.22,w/(absent?6:3));
        if(num||absent) svg+=text(X+w/2,Y+h*.22,(num?p.number+'번':'')+(absent?' 결석':''),info,plain||warm?ink:col,600);
        svg+=text(X+w/2,Y+h*(num||absent?.60:.49),p.name,font,ink,800,'middle',warm?handwriting:'');
      }
    }
    return svg+'</svg>';
  }
  function paperDoc() {
    const o=draft,s=current();
    const pages=[];
    if(o.side!=='teacher') pages.push(sheet(s,o,false));
    if(o.side!=='student') pages.push(sheet(s,o,true));
    if(o.roster==='page') pages.push(sheet(s,{...o,roster:'none'},false,true));
    return `<!doctype html><html lang="ko"><meta charset="utf-8"><title>${esc(o.title||cls.name+' 자리표')}</title>
      <style>@import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css');
      @import url('https://fonts.googleapis.com/css2?family=Jua&display=swap');
      @page{size:A4 ${o.portrait?'portrait':'landscape'};margin:7mm}
      *{box-sizing:border-box;print-color-adjust:exact;-webkit-print-color-adjust:exact}
      body{margin:0;background:#dce2e8;padding:12px}svg{display:block;width:min(100%,calc((100vh - 24px)*${o.portrait?840/1188:1188/840}));margin-inline:auto;background:white;box-shadow:0 3px 12px #192c4430}
      svg+svg{margin-top:14px;break-before:page}
      @media print{body{padding:0;background:white}svg,svg+svg{margin:0;width:${o.portrait?195.8:282.8}mm;height:${o.portrait?282.8:195.8}mm;box-shadow:none;break-inside:avoid}}
      </style><body>${pages.join('')}</body></html>`;
  }
  function preview() {
    const frame=$('iframe',modal);
    frame.srcdoc=paperDoc();
  }
  function printPanel() {
    draft=copy(db.print);
    const o=draft;
    dialog('인쇄',`<div class="seat-printform">
      <label>제목<input data-field="title" maxlength="36" placeholder="${esc(cls.name)} 자리표" value="${esc(o.title||cls.name+' 자리표')}"></label>
      ${select('side','보는 방향',o.side,[['student','학생용 (칠판 위)'],['teacher','교사용 (교탁 아래)'],['both','둘 다 (2쪽)']])}
      ${select('portrait','종이',+o.portrait,[[0,'A4 가로'],[1,'A4 세로']])}
      <h4>꾸밈</h4><div class="seat-row">${[['fresh','산뜻하게'],['plain','단정하게'],['warm','포근하게']].map(([v,t])=>choice('style',t,v,o.style===v)).join('')}</div>
      ${select('roster','명렬표',o.roster,[['none','안 넣기'],['side','배치도 옆에'],['page','따로 한 쪽']])}
      ${select('checks','빈 확인 칸',o.checks,range(6).map(k=>[k,k+'개']))}
      ${toggle('numbers','번호 넣기',o.numbers)}${toggle('date','날짜 넣기',o.date)}
      ${layout.type==='groups'?toggle('groups','모둠 이름 넣기',o.groups):''}
      ${toggle('hide','오늘 빠진 학생 표시 안 함',o.hide)}</div><iframe title="종이 미리보기"></iframe>`,
      btn('close','닫기')+primary('doPrint',icon('print')+'인쇄하기'),'seat-print');
    preview();
  }
  function printNow() {
    const frame=document.createElement('iframe');
    frame.className='seat-hidden';frame.title='자리표 인쇄';
    frame.onload=async()=>{
      const win=frame.contentWindow;
      await win.document.fonts.ready;
      win.onafterprint=()=>setTimeout(()=>frame.remove(),500);
      win.focus();win.print();
    };
    frame.srcdoc=paperDoc();
    document.body.append(frame);
  }


  function fieldChange(e) {
    const el=e.target,key=el.dataset.field;
    if(el.hasAttribute('data-color')) el.style.borderLeftColor=palette[+el.value];
    if(!key || !cls || state.currentView!=='seats' || !(root.contains(el)||modal?.contains(el))) return;
    const value=el.type==='checkbox'?el.checked:el.value;
    if(key==='exclude'){db.exclude=value;persist();return;}
    if(modal?.classList.contains('seat-print')) {
      draft[key]=key==='portrait'?!!+value:key==='checks'?+value:value;
      db.print=copy(draft);persist();preview();return;
    }
    if(modal?.dataset.review!=null){
      if(key.startsWith('far-')) draft.apart[+key.slice(4)][2]=value;
      else draft[key]=key==='recent'?+value:value;
      rulesPanel(true,!!modal.dataset.review);return;
    }
    if(key==='faces' && looksNote!=='wait') looksNote='';
    if(key in db.view){ db.view[key]=value;persist();paint(); }
  }
  function onClick(e) {
    const b=e.target.closest('[data-act]');
    if(popup && !popup.contains(e.target)) closePopup();
    if(!cls || state.currentView!=='seats') return;
    if(e.target===modal){closeDialog();return;}
    if(!b) {
      if(show && show.el.contains(e.target)) advance();
      return;
    }
    if(!root.contains(b) && !modal?.contains(b) && !show?.el.contains(b)) return;
    if(cls!==getCurrentClass() || raw!==cls.seating) {render();return;}
    const act=b.dataset.act,v=b.dataset.val,i=+v,s=current(),review=!!modal?.dataset.review;
    const id=roster.find(p=>String(p.id)===v)?.id;
    switch(act) {
      case 'close':closeDialog();break;
      case 'roster':openClassSetupModal('edit');break;
      case 'start':startConfig(starters[i],true);break;
      case 'custom':startConfig(s?.config||draft?.widths&&draft||defaults);break;
      case 'shape':draft.type=v;configure(true);break;
      case 'width':draft.widths=shapes[i].slice();draft.rows=0;draft.custom=false;configure(true);break;
      case 'size':draft.size=i;configure(true);break;
      case 'autoRows':draft.rows=0;configure(true);break;
      case 'solo':case 'remainder':draft[act]=v;draft.rows=0;configure(true);break;
      case 'minus':case 'plus':adjust(v,act==='minus'?-1:1);break;
      case 'ordered':case 'mix':makePlan(draft,act==='ordered');break;
      case 'shuffle':makePlan(s.config,false,s);break;
      case 'score':case 'edit':mode=act;selected=null;panel='';paint();break;
      case 'more':panel=panel?'':'tools';paint();break;
      case 'view':db.view.teacher=!db.view.teacher;persist();paint();break;
      case 'full':fullscreen(!full);paint();break;
      case 'desk':
        if(mode==='edit') swap(i);
        else if(absences().includes(s.assign[i])) notice('오늘 빠진 학생이에요.');
        else if(byId.has(s.assign[i])) menu(b,[s.assign[i]],byId.get(s.assign[i]).name);
        else notice('자리 옮기기에서 책상을 바꿀 수 있어요.');
        break;
      case 'zone':if(mode==='score') menu(b,zoneIds(i),zoneName(s,i));else if(layout.type==='groups') labelEditor();break;
      case 'give':if(popup) reward(popup.targets,v);break;
      case 'rewardUndo':undoLastRewardAction();break;
      case 'lock':change(s=>{const k=selected.i;s.locked=s.locked.includes(k)?s.locked.filter(x=>x!==k):s.locked.concat(k);});break;
      case 'off':change(s=>{const k=selected.i;s.assign[k]=null;s.off=s.off.includes(k)?s.off.filter(x=>x!==k):s.off.concat(k);});break;
      case 'undo':case 'redo':{
        const a=act==='undo'?undo:redo,b=act==='undo'?redo:undo;
        if(a.length){b.push(s);db.current=a.pop();selected=null;persist();paint();}
        break;
      }
      case 'missing':dialog('자리 없는 학생','<p>학생을 고른 뒤 앉힐 자리를 눌러요. 이미 앉아 있던 학생은 이 목록으로 옮겨요.</p>'+studentChips('place',[],unseated()),btn('custom','책상 더 놓기'));break;
      case 'place':closeDialog();mode='edit';selected={id};panel='';paint();break;
      case 'away':away();break;
      case 'absence':{
        const a=absences();db.day=date();db.away=a.includes(id)?a.filter(x=>x!==id):a.concat(id);
        persist();paint();away(true);break;
      }
      case 'private':case 'rules':gate(act==='private');break;
      case 'openRules':draft=copy(db.rules);pairStart=null;ruleTab='pairs';rulesPanel(false,!!v);break;
      case 'ruleTab':pairStart=null;ruleTab=v;rulesPanel(true,review);break;
      case 'pair':pickRule(id);break;
      case 'removePair':draft[ruleTab].splice(i,1);rulesPanel(true,review);break;
      case 'saveRules':db.rules=draft;persist();closeDialog();paint();if(v)makePlan(pending.config,false,pending);break;
      case 'labels':labelEditor();break;
      case 'saveLabels':
        s.labels=all('[data-name]',modal).map((el,j)=>({name:el.value.trim(),color:+$(`[data-color="${j}"]`,modal).value}));
        persist();closeDialog();paint();break;
      case 'slight':slight();break;
      case 'move':{
        const result=slightMove(v);
        if(!result.reason)commit({...s,config:result.layout.config,assign:result.assign,off:result.off},true);
        break;
      }
      case 'saved':saved();break;
      case 'save':{
        const name=$('#seat-save',modal).value.trim();
        if(!name) return notice('배치 이름을 적어 주세요.');
        if(db.saved.length<12){db.saved.unshift({...copy(s),name});persist();saved();}
        break;
      }
      case 'delete':dialog('저장한 배치 지우기',`<p>‘${esc(db.saved[i].name)}’ 배치를 지울까요?</p>`,btn('saved','취소')+primary('erase','지우기',i));break;
      case 'erase':db.saved.splice(i,1);persist();saved();break;
      case 'recall':recall(v);break;
      case 'restore':commit((v[0]==='s'?db.saved:db.history)[+v.slice(1)],true);break;
      case 'reveal':reveal(v);break;
      case 'auto':autoNext(b);break;
      case 'next':case 'skip':advance(act==='skip');break;
      case 'confirm':stopShow();commit(pending);break;
      case 'remix':stopShow();makePlan(pending.config,false,pending);break;
      case 'cancel':stopShow();pending=null;break;
      case 'print':printPanel();break;
      case 'doPrint':printNow();break;
      case 'style':draft.style=v;db.print=copy(draft);persist();all('[data-act="style"]',modal).forEach(t=>t.setAttribute('aria-pressed',String(t===b)));preview();break;
    }
  }
  function keydown(e) {
    if(state.currentView!=='seats') return;
    if(e.key==='Escape') {
      if(show) {stopShow();pending=null;}
      else if(modal) closeDialog();
      else if(popup) {popup.anchor.focus();closePopup();}
      else if($('#modal-give-card.open',document)) closeModal('modal-give-card');
      else if(panel||selected) {panel='';selected=null;paint();}
      else if(full){fullscreen(false);paint();}
      return;
    }
    const layer=modal||show?.el||popup;
    if(layer && e.key==='Tab') {
      const items=all('button:not(:disabled),input,select',layer);
      if(e.shiftKey && document.activeElement===items[0]) {e.preventDefault();items.at(-1)?.focus();}
      else if(!e.shiftKey && document.activeElement===items.at(-1)){e.preventDefault();items[0]?.focus();}
    }
    if(show && !show.done && [' ','ArrowRight','PageDown'].includes(e.key)) {
      e.preventDefault();if(!e.repeat) advance();
    }
    if((e.ctrlKey||e.metaKey) && ['z','y'].includes(e.key.toLowerCase()) && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && (show||modal||mode==='edit')) {
      e.preventDefault();e.stopImmediatePropagation();
      if(!layer) $(`[data-act="${e.shiftKey||e.key.toLowerCase()==='y'?'redo':'undo'}"]`)?.click();
    }
  }
  root.addEventListener('pointerdown',pointerDown);
  window.addEventListener('pointermove',pointerMove);
  window.addEventListener('pointerup',pointerUp);
  window.addEventListener('pointercancel',pointerUp);
  document.addEventListener('click',onClick);
  document.addEventListener('change',fieldChange);
  document.addEventListener('input',e=>{if(modal && e.target.dataset.field==='title')fieldChange(e);});
  window.addEventListener('keydown',keydown,true);
  document.addEventListener('fullscreenchange',()=>{
    if(full && !document.fullscreenElement){fullscreen(false);paint();}
  });
  new ResizeObserver(()=>{if(root.clientWidth && cls) fit();}).observe(root);
  window.addEventListener('resize',()=>{closePopup();if(show)drawStage();});
  root.addEventListener('scroll',e=>{if(e.target.classList.contains('seat-scroll'))closePopup();},true);
  new MutationObserver(()=>{if(!root.classList.contains('active'))reset();}).observe(root,{attributes:true,attributeFilter:['class']});
  function midnight() {
    if(lastDay && lastDay!==date() && cls && state.currentView==='seats'){
      paint();
      if(modal && $('[data-act="absence"]',modal)) away(true);
    }
    lastDay=date();
  }
  midnight();setInterval(midnight,15000);
  document.addEventListener('visibilitychange',midnight);
  window.Seats={render,reset};

})();
