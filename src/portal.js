import {renderMathText} from './math.js?v=26';
import {escapeHTML as esc,scoreAttempt} from './core.js';
import {summary,breakdown,localized,shuffle} from './insights.js';
import {paperMeta,shiftLabel} from './pyq.js';
import {examKey} from './scope.js';
import {ic,logo,logoMark,art} from './visuals.js?v=19';
import {historyView} from './history.js';

export const subjects=['Maths','Reasoning','English','General Awareness'];
export function subjectOf(q){
 const s=q.subject?.trim()||'Unclassified';
 if(/math|quant|numerical|arithmetic/i.test(s))return subjects[0];
 if(/reason|general intelligence|logical ability/i.test(s))return subjects[1];
 if(/english/i.test(s))return subjects[2];
 if(/general awareness|general knowledge|general science|\bgk\b|\bgs\b|\bga\b/i.test(s))return subjects[3];
 return s;
}
const kinds=q=>q.demo||q.kind==='Practice'?'Practice':q.kind==='PYQ'?'PYQ':'Imported';
const parts=(...xs)=>xs.filter(Boolean).join(' · ');
const button=(text,action,cls='',attrs='')=>`<button type="button" class="${cls}" data-action="${esc(action)}" ${attrs}>${text}</button>`;
const option=(value,label,current)=>`<option value="${esc(value)}" ${value===current?'selected':''}>${esc(label)}</option>`;
const quantity=n=>n+(n===1?' question':' questions');
const marks=(n,gain)=>Number((n*gain).toFixed(2));
const pad=n=>String(n).padStart(2,'0');
export const fmt=ms=>{const seconds=Math.max(0,Math.floor(ms/1000));return pad(Math.floor(seconds/60))+':'+pad(seconds%60);};
const mode=a=>a.mode==='practice'?'Practice':'Exam';
const dateStyles=[false,true].map(long=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:long?'long':'short',year:'numeric',timeZone:'UTC'}));
const dateText=(date,long=false)=>{
 const d=new Date(date+'T00:00:00Z');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(+d))return date;
 return dateStyles[Number(long)].format(d);
};
export const theme=dark=>button(ic(dark?'sun':'moon',19),'theme','theme',`aria-label="Switch to ${dark?'light':'dark'} mode" title="Switch theme"`);
export function safeAvatar(src){
 return typeof src==='string'&&/^data:image\/(webp|jpeg|png|gif);base64,[A-Za-z0-9+/=]+$/.test(src)?src:'';
}
export function profileName(user){
 const name=user?.name?.trim();
 if(name)return name;
 const email=user?.email?.trim();
 return email?email.split('@')[0]:'Account';
}
export function profileInitial(user){
 const label=(user?.name||user?.email||'').trim();
 return label?label.charAt(0).toUpperCase():'U';
}
export function avatarInner(user){
 const src=safeAvatar(user?.avatar);
 return src?`<img src="${esc(src)}" alt="">`:`<span>${esc(profileInitial(user))}</span>`;
}
const close=()=>button(ic('close'),'hide-sheet','flat mob','aria-label="Close panel"');
export function header({page,exam,exams,dark,saved,user=null,profileOpen=false,navOpen=false}){
 const history=['history','review'].includes(page);
 const workspaceActive=!history&&page!=='tests'&&page!=='home';
 const name=profileName(user);
 const email=user?.email||'';
 const profileMenu=user?`<div class="profile-menu-wrap">${button(avatarInner(user),'profile-menu','avatar-btn',`aria-haspopup="menu" aria-expanded="${Boolean(profileOpen)}" aria-label="Account menu" title="${esc(name)}"`)}
 <div class="profile-dropdown" id="profile-dropdown" role="menu" aria-label="Account menu" ${profileOpen?'':'hidden'}>
 <div class="profile-dropdown-head"><div class="avatar-sm" aria-hidden="true">${avatarInner(user)}</div><div class="profile-dropdown-meta"><strong>${esc(name)}</strong>${email?`<small>${esc(email)}</small>`:''}</div></div>
 <hr>
 <button type="button" class="menu-item" role="menuitem" data-action="go:profile">${ic('user',16)}<span>Profile</span></button>
 <button type="button" class="menu-item" role="menuitem" data-action="go:settings">${ic('settings',16)}<span>Preferences</span></button>
 <button type="button" class="menu-item" role="menuitem" data-action="go:help">${ic('help',16)}<span>Help &amp; Support</span></button>
 <hr>
 <button type="button" class="menu-item danger" role="menuitem" data-action="signout">${ic('logout',16)}<span>Sign out</span></button>
 </div></div>`:'';
 const drawer=`<div class="nav-backdrop" data-action="close-nav" ${navOpen?'':'hidden'}></div>
 <aside class="nav-drawer${navOpen?' open':''}" id="nav-drawer" aria-label="Navigation menu" aria-hidden="${!navOpen}" ${navOpen?'':'inert'}>
 <div class="nav-drawer-head">${logo}${button(ic('close',20),'close-nav','icon-btn','aria-label="Close menu"')}</div>
 <nav class="nav-drawer-links" aria-label="Mobile">
 ${button(ic('home',19)+'<span>Home</span>','go:home',page==='home'?'on':'',page==='home'?'aria-current="page"':'')}
 ${button(ic('tests',19)+'<span>Tests</span>','go:tests',page==='tests'?'on':'',page==='tests'?'aria-current="page"':'')}
 ${button(ic('history',19)+'<span>History</span>','go:history',history?'on':'',history?'aria-current="page"':'')}
 ${button(ic('settings',19)+'<span>Workspace</span>','workspace',workspaceActive?'on':'','aria-label="Workspace menu" title="Question Management, progress and settings"')}
 </nav></aside>`;
 return `<header><div class="wrap between mainnav"><div class="row brandbar">${button(ic('menu',20),'nav-menu','icon-btn menu-btn mob',`aria-controls="nav-drawer" aria-expanded="${Boolean(navOpen)}" aria-label="Open menu"`)}${logoMark}
 <select id="target-exam" aria-label="Target exam">${option('','All exams',exam)}${exams.map(e=>option(e,e,exam)).join('')}</select>
 <nav aria-label="Main">
 ${button(ic('home')+'Home','go:home',page==='home'?'on':'')}
 ${button(ic('tests')+'Tests','go:tests',page==='tests'?'on':'')}
 ${button(ic('history')+'History','go:history',history?'on':'')}
 ${button(ic('settings',19)+'<span>Workspace</span>','workspace',workspaceActive?'on':'','aria-label="Workspace menu" title="Question Management, progress and settings"')}
 </nav></div>
 <div class="row tools">${theme(dark)}${profileMenu}</div></div></header>${drawer}`;
}

const idKey=qs=>qs.map(q=>q.id).sort().join(',');
const activeLabel=a=>a.paused?'Paused':a.deadline?'Timer running':'In progress';
export function countLabel(tab,n){
 const word=tab==='full'?['paper','papers']:tab==='sectional'?['sectional','sectionals']:tab==='chapters'?['chapter','chapters']:['test','tests'];
 return n+' '+word[n===1?0:1];
}
// Question objects stay in the shared bank. Only a started test takes a snapshot.
export function catalogue(qs,ui,exam,{done=[],live=[]}={}){
 if(ui.tab==='papers')ui.tab='full';
 if(!['all','unattempted','paused','attempted'].includes(ui.status))ui.status='all';
 const years=[...new Set(qs.map(q=>paperMeta(q).year).filter(Boolean))].sort().reverse();
 if(!years.includes(ui.year))ui.year='';
 const counts=new Map();
 for(const q of qs){const s=subjectOf(q);counts.set(s,(counts.get(s)||0)+1);}
 if(ui.subject&&!counts.get(ui.subject))ui.subject='';
 const full=ui.tab==='full',sectional=ui.tab==='sectional',chapter=ui.tab==='chapters',mixed=ui.tab==='mixed';
 const pool=qs.filter(q=>(full||!ui.subject||subjectOf(q)===ui.subject)&&(!ui.year||paperMeta(q).year===ui.year));
 const activeList=Array.isArray(live)?live:live?[live]:[];
 const activeByKey=new Map();
 for(const a of activeList){
  const key=idKey(a.questions||[]),prev=activeByKey.get(key);
  if(!prev||(a.started||0)>(prev.started||0))activeByKey.set(key,a);
 }
 const doneByKey=new Map();
 for(const a of done){
  const key=idKey(a.questions||[]),prev=doneByKey.get(key);
  if(!prev||((a.completed||a.started||0)>(prev.completed||prev.started||0)))doneByKey.set(key,a);
 }
 const groups=new Map();
 for(const q of pool){
  const {year,tier,date,shift}=paperMeta(q),kind=kinds(q),sub=subjectOf(q);
  const key=JSON.stringify(chapter?[q.exam,sub,q.chapter]:sectional?[q.exam,year,date,shift,tier,kind,sub]:[q.exam,year,date,shift,tier,kind]);
  if(!groups.has(key)){
   const shiftName=shiftLabel(shift);
   const name=chapter?q.chapter||'Unclassified':kind==='Practice'?'Practice set':parts(date?dateText(date):year,shiftName)||'Imported questions';
   const title=parts(!exam&&q.exam,name);
   const subtitle=chapter?sub:kind==='Practice'?parts('Original questions',sectional?sub:'All subjects'):parts(sectional&&!ui.subject?sub:'',shiftName,kind,tier);
   const sort=chapter?name:parts(date||'z'+year,shift,tier,sectional?sub:'');
   groups.set(key,{key,title,subtitle,date:chapter?'':date,sort,questions:[],coreSubjects:new Set()});
  }
  const group=groups.get(key);
  group.questions.push(q);
  if(subjects.includes(sub))group.coreSubjects.add(sub);
 }
 let allList=[...groups.values()];
 if(full)allList=allList.filter(g=>subjects.every(s=>g.coreSubjects.has(s)));
 allList.sort((a,b)=>a.sort.localeCompare(b.sort,'en',{numeric:true}));
 const statusCounts={all:allList.length,unattempted:0,paused:0,attempted:0};
 for(const g of allList){
  const key=idKey(g.questions);
  g.live=activeByKey.get(key)||null;
  g.last=doneByKey.get(key)||null;
  g.status=g.live?'paused':g.last?'attempted':'unattempted';
  statusCounts[g.status]++;
 }
 const list=!mixed&&ui.status!=='all'?allList.filter(g=>g.status===ui.status):allList;
 const selected=mixed?{title:(ui.subject||'All subjects')+' · Mixed',questions:pool}:list.find(row=>row.key===ui.pick)||list[0];
 ui.pick=selected?.key||'';
 const sizes=[5,10,15,20,25,50,100].filter(n=>n<pool.length).concat(pool.length);
 if(!sizes.includes(ui.count))ui.count=Math.min(25,pool.length);
 const size=mixed?ui.count:selected?.questions.length||0;
 if(!ui.minutes)ui.minutes=Math.min(360,Math.max(1,size));
 return {years,counts,pool,list,allList,statusCounts,selected,size,sizes};
}
export function mix(pool,count){
 const bySubject=new Map();
 for(const q of pool){
  const s=subjectOf(q);
  if(!bySubject.has(s))bySubject.set(s,[]);
  bySubject.get(s).push(q);
 }
 let blocks=[...bySubject.values()].map(b=>shuffle(b)),out=[];
 while(out.length<count&&blocks.length){
  for(const block of shuffle(blocks))if(out.length<count)out.push(block.pop());
  blocks=blocks.filter(block=>block.length);
 }
 return shuffle(out);
}
export function setup(ui,model){
 const {selected,size}=model;
 if(!size)return '';
 const exam=ui.mode==='exam';
 const live=selected.live;
 const resumeBlock=live?`<div class="resume-box gap"><small>${live.answers.filter(x=>x!=null).length} of ${live.questions.length} answered · ${activeLabel(live)}</small>${button('Resume '+ic('arrow'),'resume:'+live.id,'wide primary')}</div><hr>`:'';
 return `<div class="between sheet-head"><h2>Test settings</h2>${close()}<span class="desk">${ic('settings',20)}</span></div>
 <div><h3>${esc(selected.title)}</h3><div class="sub">${quantity(size)} &nbsp; · &nbsp; ${marks(size,ui.gain)} marks</div></div><hr>
 ${resumeBlock}
 <div><div class="label">Test mode</div><div class="seg">${['Exam','Practice'].map((m,i)=>button(ic(i?'pen':'clock',16)+m,'mode:'+m.toLowerCase(),exam===(i===0)?'on':'',`aria-pressed="${exam===(i===0)}"`)).join('')}</div>
 <small>${exam?'Timed test with answers after submission.':'Untimed with instant answer feedback.'}</small></div>
 ${exam?`<div class="between label">Duration<div class="step">${button('−','minutes:-1','','aria-label="Decrease minutes"')}<input id="minute" type="number" min="1" max="360" aria-label="Minutes" value="${ui.minutes}">min${button('+','minutes:1','','aria-label="Increase minutes"')}</div></div>`:''}
 <div class="between label scoring"><label>Correct <select id="gain" aria-label="Marks per correct answer">${[1,2,3,4].map(v=>option(v,'+'+v,ui.gain)).join('')}</select></label>
 <label>Wrong <select id="loss" aria-label="Penalty per wrong answer">${[0,.25,.5,1].map(v=>option(v,v?'−'+v:'0',ui.loss)).join('')}</select></label></div>
 ${live?button('Start new test '+ic('arrow'),'begin','wide plain'):button('Start test '+ic('arrow'),'begin','wide primary')}`;
}
export function dock(ui,model){
 const stateHint=model.selected.live?activeLabel(model.selected.live):mode(ui);
 return `<div><b>${esc(model.selected.title)}</b><small>${quantity(model.size)} · ${stateHint}</small></div>${button(model.selected.live?'Resume / Set up':'Set up '+ic('arrow'),'show-sheet','primary')}`;
}
const languagesOf=qs=>qs.some(q=>q.hi)?'English, Hindi':'English';
const cardStats=(qs,gain=2)=>{
 const count=qs.length;
 return {count,mins:Math.min(360,Math.max(1,count)),totalMarks:marks(count,gain)};
};
function formatCardTitle(t,tab){
 const first=t.questions[0]||{};
 const {year,tier,date,shift}=paperMeta(first);
 const shiftName=shiftLabel(shift);
 const sub=subjectOf(first);
 const kind=kinds(first);
 if(tab==='chapters')return parts(first.exam,first.chapter||'Unclassified',sub);
 if(kind==='Practice')return parts(first.exam,tab==='sectional'?sub:'','Practice set');
 const head=[first.exam,year,tier].filter(Boolean).join(' ');
 const prefix=tab==='sectional'&&sub?(head?head+' - '+sub:sub):head||t.title;
 if(date){
  const held=parts(dateText(date),shiftName);
  return prefix+(held?' (Held On: '+held+')':'');
 }
 return parts(prefix,shiftName)||t.title;
}
export function testsPage({qs,done,live,activeAttempts,ui,model,exam,saved,warning=''}){
 const {list,years,pool,counts,statusCounts={all:list.length,unattempted:0,paused:0,attempted:0},sizes,size}=model;
 const activeList=activeAttempts||(Array.isArray(live)?live:live?[live]:[]);
 const banner=Array.isArray(live)?live[0]:live||activeList[0];
 const seen=new Set();
 for(const a of done)a.questions.forEach((q,i)=>{if(a.answers[i]!=null)seen.add(q.id);});
 const n=qs.filter(q=>seen.has(q.id)).length;
 const percent=qs.length?Math.round(100*n/qs.length):0;
 const scores=new Map();
 for(const a of done){const key=idKey(a.questions);if(!scores.has(key))scores.set(key,a);}
 const extra=[...counts.keys()].filter(s=>!subjects.includes(s));
 const tabs=[['full','Full-Length','date'],['sectional','Sectional','grid'],['chapters','Chapters','book'],['mixed','Mixed','mix']];
 const searchMeta=ui.tab==='full'?['full-length papers','Find a date or shift']:ui.tab==='sectional'?['sectional papers','Find a date, shift or subject']:['chapters','Find a chapter'];
 const gain=ui.gain??2;
 const renderStats=({count,mins,totalMarks},partial=false)=>`<div class="card-meta"><span>${ic('clock',15)}${mins} ${mins===1?'Min':'Mins'}</span><span>${ic('doc',15)}${totalMarks} Marks</span><span>${ic('help',15)}${count} ${count===1?'Question':'Questions'}</span>${partial?'<span class="partial-tag">Partial</span>':''}</div>`;
 const mixedStats=cardStats(pool.slice(0,ui.count),gain);
 const mixedCard=`<article class="card test-card mixed-card"><div class="card-body"><h3>${esc((ui.subject||'All subjects')+' · Mixed test')}</h3>${renderStats(mixedStats)}<div class="card-lang">${ic('lang',15)}<span>${languagesOf(pool)}</span><span class="card-note">Randomly sampled from ${quantity(pool.length)} without replacement</span></div><label class="mixed-inline"><span>Questions</span><select id="mixed-count" aria-label="Question count">${sizes.map(v=>option(v,v,ui.count)).join('')}</select></label></div><div class="card-actions">${button('Start Now','start-mixed','primary cta')}</div></article>`;
 const content=ui.tab==='mixed'?mixedCard:
 list.map((t,i)=>{
  const last=t.last||scores.get(idKey(t.questions));
  const title=formatCardTitle(t,ui.tab);
  const partial=t.questions[0].kind==='PYQ'&&ui.tab==='sectional'&&t.questions.length<25;
  const stats=cardStats(t.questions,gain);
  const langs=languagesOf(t.questions);
  const badge=t.live?`<span class="attempt-status paused">${activeLabel(t.live)}</span>`:last?`<span class="attempt-status completed">Attempted</span>`:'';
  const note=t.live?`${t.live.answers.filter(x=>x!=null).length}/${t.live.questions.length} answered`:last?`Score: ${scoreAttempt(last).score}/${marks(last.questions.length,last.positive)} marks`:'';
  const actions=t.live?`${button('Resume','resume:'+t.live.id,'primary cta')}${button('Reattempt','start-card:'+i,'plain cta-secondary')}`:
   last?`${button('View Result','review:'+last.id,'primary cta')}${button('Reattempt','start-card:'+i,'plain cta-secondary')}`:
   button('Start Now','start-card:'+i,'primary cta');
  return `<article class="card test-card" data-card="${i}"><div class="card-body"><div class="card-title-row"><h3>${esc(title)}</h3>${badge}</div>${renderStats(stats,partial)}<div class="card-lang">${ic('lang',15)}<span>${langs}</span>${note?`<span class="card-note">· ${esc(note)}</span>`:''}</div></div><div class="card-actions">${actions}</div></article>`;
 }).join('');
 const statusFilter=ui.status&&ui.status!=='all'?ui.status:'all';
 const emptyStatusLabel=statusFilter==='unattempted'?'No unattempted tests':statusFilter==='paused'?'No paused tests':'No attempted tests';
 const emptyState=statusFilter!=='all'&&statusCounts.all>0?`<div class="card pad gap"><h3>${emptyStatusLabel}</h3><p>Switch back to All to see the rest of your tests in this view.</p><div class="line">${button('Show all','status:all','plain')}</div></div>`:
 ui.tab==='full'?`<div class="card pad gap"><h3>No complete full-length papers</h3><p>Only shifts with all 4 subjects appear here. Try Sectional papers or choose another year.</p><div class="line">${ui.year?button('Clear year','clear-year'):''}${button('Browse Sectional','tab:sectional','plain')}</div></div>`:
 `<div class="card pad gap"><h3>No matching questions</h3><p>${ui.year?'Choose another year or subject.':'Choose another subject or add questions for this exam.'}</p><div class="line">${ui.year?button('Clear year','clear-year'):ui.subject?button('All subjects','subject:0'):''}</div></div>`;
 const options=['',...subjects,...extra];
 const subjectChips=ui.tab==='full'?'':`<div class="subject-chips" id="pyq-subject" role="group" aria-label="Subject filter">${options.map((s,k)=>{
  const total=k?counts.get(s)||0:qs.length;
  const active=ui.subject===s;
  const disabled=k>0&&total===0;
  return button(`<span>${esc(s||'All subjects')}</span><span class="chip-count">${total}</span>`,'subject:'+k,'subject-chip'+(active?' on':''),`aria-pressed="${active}"${disabled?' disabled':''}`);
 }).join('')}</div>`;
 const statusOptions=[['all','All'],['unattempted','Unattempted'],['paused','Paused'],['attempted','Attempted']];
 const statusPills=ui.tab==='mixed'?'':`<div class="status-pills" id="status-filter" role="group" aria-label="Attempt status filter">${statusOptions.map(([key,label])=>{
  const active=statusFilter===key;
  return button(`<span>${label}</span><span class="chip-count">${statusCounts[key]||0}</span>`,'status:'+key,'status-pill'+(active?' on':''),`aria-pressed="${active}"`);
 }).join('')}</div>`;
 const sectionLabel=tabs.find(([key])=>key===ui.tab)?.[1]||'Full-Length';
 const sectionCount=ui.tab==='mixed'?quantity(pool.length)+' available':countLabel(ui.tab,list.length);
 return `<main class="wrap tests" aria-label="Tests overview">${warning}<section class="hero" aria-label="Overview">${art}
 <div class="eyebrow">PERSONAL TEST BANK</div><h1>${esc(exam||'All exams')}</h1>
 <div class="meta">${[['book',4+extra.length+' subjects'],['tests',quantity(qs.length)],['history',done.length+' completed']].map(([k,v])=>`<span>${ic(k,17)}${v}</span>`).join('')}</div>
 <div class="coverage"><div class="track"><div style="width:${percent}%"></div></div><small>${n} of ${qs.length} attempted${n?` · <strong>${percent}%</strong>`:''}</small></div></section>
 ${banner?`<div class="between notice"><div><b>${esc(banner.title)}</b><small>${banner.answers.filter(x=>x!=null).length} of ${banner.questions.length} answered · ${activeLabel(banner)}</small></div>${button('Resume '+ic('arrow'),'resume:'+banner.id,'primary')}</div>`:''}
 <section class="catalogue-single" aria-label="PYQ tests"><div class="catalog-tools"><div class="between catalog"><div class="tabs">${tabs.map(([key,label,icon])=>button(ic(icon)+label,'tab:'+key,ui.tab===key?'on':'',`aria-pressed="${ui.tab===key}"`)).join('')}</div>
 <select id="pyq-year" aria-label="Paper year" ${years.length?'':'hidden'}>${option('','All years',ui.year)}${years.map(y=>option(y,y,ui.year)).join('')}</select></div>
 ${subjectChips}
 ${statusPills}
 ${ui.tab!=='mixed'&&list.length>=12?`<label class="catalog-search">${ic('search',17)}<input type="search" id="find-test" aria-label="Search ${searchMeta[0]}" placeholder="${searchMeta[1]}" autocomplete="off"><span id="match-count" aria-live="polite">${countLabel(ui.tab,list.length)}</span></label>`:''}</div>
 <div class="catalog-heading"><h2>${sectionLabel}</h2><small id="section-count">${sectionCount}</small></div>
 <div id="list" class="test-cards">${size?content:emptyState}</div>
 <div id="no-test" hidden class="card pad gap"><h3>No matches</h3><div>${button('Clear search','clear-search','plain')}</div></div>
 </section></main>`;
}

const examCatalogMeta={
 'ssc cgl':{desc:'Combined Graduate Level',tiers:'Tier I · Tier II',icon:'target',order:1},
 'ssc chsl':{desc:'Combined Higher Secondary Level',tiers:'Tier I · Tier II',icon:'book',order:2},
 'ssc mts':{desc:'Multi-Tasking Staff',tiers:'Paper I',icon:'shield',order:3},
 'ssc gd':{desc:'General Duty Constable',tiers:'CBT',icon:'check',order:4},
 'ssc cpo':{desc:'Central Police Organisation',tiers:'Paper I · Paper II',icon:'flag',order:5},
 'ssc selection post':{desc:'Phase Examination',tiers:'Matric · Inter · Grad',icon:'grid',order:6}
};
export function examSummaries(allQs){
 const map=new Map();
 for(const q of allQs){
  if(q.deleted||!q.exam)continue;
  const key=examKey(q.exam);
  if(!key)continue;
  if(!map.has(key)){
   const meta=examCatalogMeta[key];
   map.set(key,{key,name:q.exam.trim(),desc:meta?.desc||'Exam Question Bank',tiers:meta?.tiers||'',icon:meta?.icon||'tests',order:meta?.order??99,questions:0,papers:new Set()});
  }
  const entry=map.get(key);
  entry.questions++;
  const {year,date,shift,tier}=paperMeta(q);
  entry.papers.add(JSON.stringify([year,date,shift,tier,kinds(q)]));
 }
 return [...map.values()].map(e=>({...e,paperCount:e.papers.size})).sort((a,b)=>a.order-b.order||a.name.localeCompare(b.name,'en'));
}
export function featuredTests(qs,ui,exam,{done=[],live=[]}={}){
 const fullModel=catalogue(qs,{...ui,tab:'full',status:'all',year:'',subject:''},exam,{done,live});
 const out=[];
 const seenIds=new Set();
 const push=list=>{
  for(const row of list){
   if(out.length>=4)return;
   const key=idKey(row.questions);
   if(seenIds.has(key))continue;
   seenIds.add(key);
   out.push(row);
  }
 };
 push(fullModel.list.map(t=>({...t,kindLabel:'full'})));
 if(out.length<4){
  const secModel=catalogue(qs,{...ui,tab:'sectional',status:'all',year:'',subject:''},exam,{done,live});
  push(secModel.list.map(t=>({...t,kindLabel:'sectional'})));
 }
 return out;
}
const homeFaqs=[
 ['How do I start a mock test on Testbank?','Pick your target exam above or open the Tests tab to browse Full-Length, Sectional, Chapter and Shift papers. Choose timed exam or practice mode in the quick settings dialog to begin.'],
 ['Can I pause a test and resume it later?','Yes. Every active attempt saves automatically as you answer and switch questions. You can resume any paused or in-progress test from the Tests tab or History whenever you return.'],
 ['Are questions available in English and Hindi?','Papers that include Hindi translations support instant English/Hindi switching inside the test runner and answer review. English-only papers remain clearly readable in English.'],
 ['How do I switch between different exams?','Use the exam selector beside the logo in the top header, or click Explore on any exam card on this page. All pages—Tests, History and Progress—scope to the exam you select.'],
 ['Will I see explanations and track weak topics after submitting?','Yes. After submitting any test, you get score breakdowns, accuracy by subject and chapter, full question-by-question review with saved solutions, and a Mistake Notebook for targeted revision.'],
 ['How are my tests and progress saved?','Your attempts, preferences, bookmarks and question bank stay saved in your private synced workspace. Check live sync status any time under Profile or Preferences.'],
 ['Can I add or edit my own questions in the bank?','Open Workspace in the navigation menu to access Question Management. You can import papers, update labels, organize chapters and remove duplicate or unwanted questions.'],
 ['Does Testbank work offline and on mobile phones?','Yes. Install Testbank to your home screen for quick app-like access. On phones, navigation lives cleanly in the top-left menu drawer while your test runner adapts for comfortable thumb control.']
];
function heroHeading(exams){
 if(!exams.length)return 'Mock Tests for Your Exams';
 if(exams.length===1)return `Mock Tests for ${exams[0].name}`;
 const allSsc=exams.every(e=>/^SSC\b/i.test(e.name));
 if(allSsc)return 'Mock Tests for SSC Exams';
 const names=exams.slice(0,3).map(e=>e.name);
 if(names.length===2)return `Mock Tests for ${names[0]} & ${names[1]}`;
 return `Mock Tests for ${names.slice(0,-1).join(', ')} & ${names.at(-1)}`;
}
export function homePage({exam,allQs,qs,done=[],allDone=null,ui,prog,showAllExams=false}){
 const exams=examSummaries(allQs);
 const visibleExams=showAllExams?exams:exams.slice(0,6);
 const totalPapers=exams.reduce((n,e)=>n+e.paperCount,0);
 const hasHindi=allQs.some(q=>!q.deleted&&q.hi);
 const workspaceDone=Array.isArray(allDone)?allDone:done;
 const totalAnswered=workspaceDone.reduce((n,a)=>n+(a.answers||[]).filter(v=>v!=null).length,0);
 const seen=new Set();
 let totalCorrect=0,totalWrong=0,scoreSum=0,maxSum=0;
 const bySub=new Map(subjects.map(s=>[s,{correct:0,wrong:0}]));
 for(const a of done){
  const s=scoreAttempt(a);
  totalCorrect+=s.correct;totalWrong+=s.wrong;
  scoreSum+=s.score;maxSum+=a.questions.length*a.positive;
  a.questions.forEach((q,i)=>{
   if(a.answers[i]!=null)seen.add(q.id);
   const sub=subjectOf(q);
   const bucket=bySub.get(sub);
   if(!bucket||a.answers[i]==null)return;
   if(a.answers[i]===q.correct)bucket.correct++;else bucket.wrong++;
  });
 }
 const attemptedCount=qs.filter(q=>seen.has(q.id)).length;
 const overallPct=qs.length?Math.round(100*attemptedCount/qs.length):0;
 const avgScorePct=maxSum>0?Math.round(100*Math.max(0,scoreSum)/maxSum):null;
 const overallAcc=totalCorrect+totalWrong?Math.round(100*totalCorrect/(totalCorrect+totalWrong)):null;
 const activeKey=examKey(exam);
 const subjectRows=subjects.map(label=>{
  const {correct,wrong}=bySub.get(label);
  const acc=correct+wrong?Math.round(100*correct/(correct+wrong)):null;
  const cls=acc==null?'':acc<65?'low':'';
  return `<div class="prep-row"><div class="between"><span>${esc(label)}</span><b>${acc==null?'—':acc+'%'}</b></div><div class="prep-bar"><i class="${cls}" style="width:${acc??0}%"></i></div></div>`;
 }).join('');
 const examCards=visibleExams.length?visibleExams.map((item,idx)=>{
  const active=activeKey&&activeKey===item.key;
  const pLabel=item.paperCount+(item.paperCount===1?' paper':' papers');
  const qLabel=item.questions+(item.questions===1?' question':' questions');
  const metaLine=item.tiers?`${item.desc} · ${item.tiers}`:item.desc;
  return `<article class="exam-card${active?' active':''}">
  <div class="exam-card-id">
   <span class="exam-icon tone-${idx%4}">${ic(item.icon,19)}</span>
   <div class="exam-card-title"><h3>${esc(item.name)}</h3>${active?'<span class="exam-selected-tag">Selected</span>':''}</div>
  </div>
  ${button('Explore '+ic('arrow',14),'pick-exam:'+item.name,'exam-explore')}
  <div class="exam-card-meta"><span>${pLabel}</span><span aria-hidden="true">·</span><span>${qLabel}</span></div>
  <p class="exam-desc">${esc(metaLine)}</p>
  </article>`;
 }).join(''):`<div class="card pad gap home-empty"><h3>No exams in your bank yet</h3><p>Add questions in Question Management to populate your exam dashboard.</p><div class="line">${button('Open Question Management','go:management','primary')}</div></div>`;
 const footerExamLinks=exams.length?exams.slice(0,6).map(e=>`<button type="button" data-action="pick-exam:${esc(e.name)}">${esc(e.name)}</button>`).join(''):`<button type="button" data-action="explore-all-exams">Browse Tests</button>`;
 const faqItems=homeFaqs.map(([q,a])=>`<details class="faq-item"><summary><span>${esc(q)}</span><span class="faq-plus" aria-hidden="true"></span></summary><p>${esc(a)}</p></details>`).join('');
 return `<main class="home-page" aria-label="Home overview">
 <div class="wrap home-main">
  <section class="home-hero" aria-label="Welcome and preparation summary">
   <div class="home-hero-grid">
    <div class="home-hero-copy">
     <h1>${esc(heroHeading(exams))}</h1>
     <p>Practice previous-year papers, sectional drills and topic chapters with realistic timers, saved progress and weak-area insights.</p>
     <div class="home-ctas">
      ${button('Browse Tests '+ic('arrow',15),'explore-all-exams','primary')}
     </div>
     <div class="home-checks">
      <span>${ic('check',15)}${totalPapers.toLocaleString('en-IN')} ${totalPapers===1?'paper':'papers'}</span>
      <span>${ic('check',15)}Detailed solutions</span>
      <span>${ic('check',15)}${hasHindi?'English + Hindi':'Timed exam mode'}</span>
     </div>
    </div>
    <div class="prep-card">
     <div class="between prep-head"><h3>Your Preparation</h3><span class="prep-scope">${esc(exam||'All exams')}</span></div>
     <div class="prep-row prep-overall"><div class="between"><span>Overall Progress</span><b>${overallPct}%</b></div><div class="prep-bar"><i style="width:${overallPct}%"></i></div></div>
     <div class="prep-subjects">${subjectRows}</div>
     <div class="prep-stats">
      <div><b>${done.length}</b><small>Tests</small></div>
      <div><b>${avgScorePct==null?'—':avgScorePct+'%'}</b><small>Avg Score</small></div>
      <div><b>${overallAcc==null?'—':overallAcc+'%'}</b><small>Accuracy</small></div>
      <div><b>${prog?.streak||0}d</b><small>Streak</small></div>
     </div>
    </div>
   </div>
  </section>

  <section id="home-exams" class="home-section" aria-label="Choose your exam">
   <div class="between home-section-head">
    <div><h2>Choose your exam</h2><p class="sub">Pick an exam to open its papers, sectionals and chapters.</p></div>
    ${exams.length>6?button((showAllExams?'Show fewer':'View all exams')+' '+ic('chevron',15),'home-toggle-exams','plain'):''}
   </div>
   <div class="exam-grid">${examCards}</div>
  </section>

  <section class="home-section home-faq" aria-label="Frequently asked questions">
   <div class="home-section-head"><h2>Frequently asked questions</h2><p class="sub">Quick answers about tests, saving progress and your bank.</p></div>
   <div class="faq-stack">${faqItems}</div>
  </section>
 </div>

 <section class="home-stats-band" aria-label="Workspace statistics">
  <div class="wrap home-stats">
   <div class="home-stats-grid">
    <div><b>${totalPapers.toLocaleString('en-IN')}</b><span>${totalPapers===1?'paper in bank':'papers in bank'}</span></div>
    <div><b>${workspaceDone.length.toLocaleString('en-IN')}</b><span>${workspaceDone.length===1?'test completed':'tests completed'}</span></div>
    <div><b>${totalAnswered.toLocaleString('en-IN')}</b><span>${totalAnswered===1?'question answered':'questions answered'}</span></div>
   </div>
   <small>Live totals from your Testbank workspace</small>
  </div>
 </section>

 <footer class="site-footer-band">
  <div class="wrap site-footer">
   <div class="footer-grid">
    <div class="footer-brand">${logo}<p>Your personal workspace for previous-year papers, realistic mock tests and focused revision.</p></div>
    <div class="footer-links"><h4>Platform</h4>
     <button type="button" data-action="go:home">Home</button>
     <button type="button" data-action="explore-all-exams">Tests</button>
     <button type="button" data-action="home-tab:full">Full-Length</button>
     <button type="button" data-action="home-tab:sectional">Sectional</button>
     <button type="button" data-action="go:history">History</button>
    </div>
    <div class="footer-links"><h4>Exams</h4>
     ${footerExamLinks}
    </div>
    <div class="footer-links"><h4>Support</h4>
     <button type="button" data-action="go:profile">Profile</button>
     <button type="button" data-action="go:settings">Preferences</button>
     <button type="button" data-action="go:help">Help &amp; Support</button>
     <button type="button" data-action="go:notebook">Mistake Notebook</button>
    </div>
   </div>
   <div class="between footer-bottom"><small>© 2026 Testbank. All rights reserved.</small><small>Personal Exam Practice Workspace</small></div>
  </div>
 </footer>
 </main>`;
}

export const elapsed=a=>(a.times||[]).reduce((sum,t)=>sum+t,0);
const status=(a,i,review)=>{
 const answered=a.answers[i]!=null;
 if(review)return answered?(a.answers[i]===a.questions[i].correct?'done':'skip'):'';
 if(a.marked[i])return answered?'marked':'flag';
 return answered?'done':a.seen?.[i]?'skip':'';
};
export function legend(a,review=false){
 const labels=review?{done:'Correct',skip:'Wrong','':'Skipped'}:{done:'Answered',skip:'Unanswered',flag:'Marked',marked:'Marked + done','':'Unvisited'};
 const counts={};
 a.questions.forEach((q,i)=>{const k=status(a,i,review);counts[k]=(counts[k]||0)+1;});
 return `<div class="legend">${Object.entries(labels).map(([k,label])=>`<span><i class="${k}"></i><b>${counts[k]||0}</b> ${label}</span>`).join('')}</div>`;
}
export function indices(a,filter='All'){
 return a.questions.map((_,i)=>i).filter(i=>filter==='All'||(filter==='Marked'?a.marked[i]:status(a,i,true)===({Correct:'done',Wrong:'skip',Skipped:''})[filter]));
}
function promptText(value,math=false){
 const render=math?renderMathText:esc;
 const [lead,...rows]=String(value).split('\n');
 if(!rows.length||!rows.every(row=>/^([0-9?]+ \| )+[0-9?]+$/.test(row)))return render(value);
 return render(lead)+'<table class="number-grid" aria-label="Number grid"><tbody>'+rows.map(row=>'<tr>'+row.split(' | ').map(cell=>'<td>'+esc(cell)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
}
export function paperImage(q,n,zoom=false){
 const src=q.paperImages?.[n];
 const text=n?q.options[n-1]:q.prompt;
 const math=subjectOf(q)==='Maths';
 if(!src)return n?(math?renderMathText(text):esc(text)):promptText(text,math);
 const mixed=q.sourceText==='text-v1';
 const description=mixed&&!n?q.chapter+' diagram':text;
 return `${mixed&&!n?promptText(text,math):''}<span class="scanbox ${zoom?'zoom':''}"><img class="scan" src="data:image/webp;base64,${esc(src)}" alt="${esc(description)}" loading="lazy"></span>`;
}
export function questionPage({a,i,review,filter,dark,lang,zoom,bookmarked}){
 const original=a.questions[i],ans=a.answers[i],marked=a.marked[i],practice=a.mode==='practice';
 const reveal=review||practice&&ans!=null;
 const q=localized(original,lang),section=!review&&a.sections?.[a.sectionIndex];
 const shown=indices(a,review?filter:'All'),index=shown.indexOf(i);
 const last=section?i===section.end:index===shown.length-1;
 const moreSections=section&&a.sectionIndex<a.sections.length-1;
 const finish=review?'review:'+a.id:moreSections?'section-next':'submit';
 const prev=button(ic('back')+' Prev','prev','',index===0||section&&i===section.start?'disabled':'');
 const next=button((last?(review?'Results':moreSections?'Finish section':'Finish'):review||practice?'Next':'Save &amp; next')+' '+ic('arrow',16),last?finish:'next','primary');
 const position=review&&filter!=='All'?(index+1)+'/'+shown.length:(i+1)+'/'+a.questions.length;
 const jump=button(ic('grid')+' '+position,'show-sheet','flat palette-opener',`aria-label="Question palette, ${position}" aria-haspopup="dialog"`);
 const submit=button(review?'View results':moreSections?'Finish section':'Submit test',finish,'wide plain');
 const answered=a.answers.filter(v=>v!=null).length;
 const fullscreen=typeof document!=='undefined'&&document.fullscreenElement;
 const fullscreenButton=typeof document!=='undefined'&&document.fullscreenEnabled?button(ic(fullscreen?'shrink':'expand',18),'fullscreen','flat desk',`title="${fullscreen?'Exit full screen':'Full screen'}" aria-label="${fullscreen?'Exit full screen':'Full screen'}"`):'';
 const top=review?button(ic('back')+' Results','review:'+a.id,'flat'):`<div class="row"><span class="inline timer">${ic('clock')}<span id="clock">${fmt(practice?elapsed(a):a.deadline-Date.now()+999)}</span></span>${button(ic('pause')+' Pause','pause','flat')}</div>`;
 const filters=review?`<select id="review-filter" aria-label="Review filter">${['All','Correct','Wrong','Skipped','Marked'].map(f=>{
  const n=indices(a,f).length;return n?option(f,f+' ('+n+')',filter):'';
 }).join('')}</select>`:'';
 const kind=kinds(q);
 const source=kind==='Practice'?'Original practice question':parts(q.date?dateText(q.date):q.year,shiftLabel(q.shift),kind==='PYQ'?parts(q.num&&'Q. '+q.num,q.page&&'p. '+q.page):kind);
 const formats=[['en','English']];
 if(q.hi)formats.push(['hi','हिन्दी']);
 const math=subjectOf(q)==='Maths';
 const scan=Array.isArray(q.paperImages)&&q.paperImages.length===5&&(q.sourceText==='text-v1'||!(lang==='hi'&&q.hi));
 const image=n=>paperImage(q,n,zoom);
 const label=review?'Answer review':mode(a)+' mode';
 return `<header class="runner-header"><div class="wrap between examnav">${logo}
 <div class="runner-progress desk"><div class="track"><div style="width:${100*(review?index+1:answered)/shown.length}%"></div></div>
 <small>${review?(index+1)+' of '+shown.length+' in review':answered+' of '+a.questions.length+' answered'}</small></div>
 <div class="row tools">${top}${fullscreenButton}${theme(dark)}</div></div>
 <div class="track mob" aria-hidden="true"><div style="width:${100*(review?index+1:answered)/shown.length}%"></div></div></header>
 <main class="wrap exam" aria-label="${label.toUpperCase()}">
 <div class="between exam-title"><div><h3>${esc(a.title)}</h3><small>${label} · ${esc(q.exam)} · ${esc(subjectOf(q))}${section?' · Section '+(a.sectionIndex+1)+' of '+a.sections.length:''}</small></div><div class="row title-tools">${filters}${review?'':button(moreSections?'Finish section':'Submit',finish,'plain mob')}</div></div>
 <div class="layout"><section class="card question"><div class="between question-head"><div class="row"><h3>Question ${i+1}</h3><span class="pill plus">+${a.positive}</span><span class="pill minus">−${a.negative}</span></div>
 ${formats.length>1?`<select aria-label="Question format" id="question-format">${formats.map(([v,l])=>option(v,l,lang)).join('')}</select>`:''}</div>
 <div class="source between"><div class="sub">${esc(source)}</div>
 ${bookmarked==null?'':button(ic('bookmark',19),'bookmark:'+q.id,'flat save-question',`aria-label="Bookmark" aria-pressed="${bookmarked}" title="${bookmarked?'Remove bookmark':'Bookmark'}"`)}</div>
 ${scan?`<div class="between"><small>${zoom?'Scroll sideways for wide questions.':'Original figure'}</small>${button(zoom?'Fit width':'Enlarge','zoom','flat')}</div>`:''}
 <div tabindex="-1" class="prompt">${scan?image(0):promptText(q.prompt,math)}</div><div class="opts">
 ${q.options.map((o,j)=>button(`<span>${'ABCD'[j]}</span>${scan&&q.paperImages[j+1]?image(j+1):'<span>'+(math?renderMathText(o):esc(o))+'</span>'}${reveal&&j===q.correct?'<b>✓</b>':reveal&&j===ans?'<b>✕</b>':ans===j?'<b>'+ic('check',20)+'</b>':''}`,'answer:'+j,'choice '+(reveal?(j===q.correct?'right':j===ans?'wrong':''):ans===j?'on':''),`aria-pressed="${j===ans}" ${reveal?'disabled':''}`)).join('')}</div>
 ${reveal?`<div class="review" role="status"><b class="${ans===q.correct?'good':ans==null?'':'bad'}">${ans===q.correct?'Correct · +'+a.positive:ans==null?'Skipped · 0':'Incorrect · −'+a.negative}</b> &nbsp; Your answer: ${ans==null?'—':'ABCD'[ans]} &nbsp; Key: ${'ABCD'[q.correct]}<small>${esc(q.chapter)} · ${fmt(a.times?.[i]||0)} spent ${marked?'· Marked for review':''}</small>${q.explanation?'<p class="sub">'+(math?renderMathText(q.explanation):esc(q.explanation))+'</p>':''}</div>`:''}
 <div class="foot">${review?'':`<div class="between question-tools">${button(ic('flag',16)+(marked?'Unmark':'Mark for review'),'mark',marked?'flag':'flat')}
 ${review||practice?'':button('Clear response','clear-answer','flat',ans==null?'disabled':'')}</div>`}<div class="between desk nav-buttons">${prev}${next}</div></div></section>
 <aside class="panel card palette" aria-label="Question palette"><div class="between sheet-head"><h3>Question palette</h3>${close()}</div>${legend(a,review)}<hr>
 <div class="nums">${shown.map(j=>button(j+1,'jump:'+j,status(a,j,review)+(j===i?' current':''),`aria-label="Question ${j+1}" ${j===i?'aria-current="step"':''} ${section&&(j<section.start||j>section.end)?'disabled':''}`)).join('')}</div>
 ${submit}<small>${review?'Review the key and your choice for each question.':practice?'First choice counts. Use the palette to revisit questions.':'Selections save immediately. Marked answers count towards your score.'}</small>
 </aside></div>
 <div class="dock mob between">${prev}${jump}${next}</div></main>`;
}
const showSubject=a=>{const set=new Set(a.questions.map(subjectOf));return set.size===1?[...set][0]:'All subjects';};
const totalMarks=a=>scoreAttempt(a).score+' / '+marks(a.questions.length,a.positive)+' marks';
export function results(a,details){
 const s=summary(a);
 const timedOut=a.timeout||a.deadline&&a.deadline===a.completed;
 const single=new Set(a.questions.map(subjectOf)).size===1;
 const rows=breakdown(a,'chapter').map(r=>`<div class="topic-row"><div class="between"><span>${esc(single?r.label.split(' · ').at(-1):r.label)}</span><b>${r.correct} / ${r.total} correct</b></div>
 <div class="track"><div style="width:${100*r.correct/r.total}%"></div><i style="width:${100*r.wrong/r.total}%"></i></div></div>`).join('');
 return `<main class="wrap gap results">
 <div class="between">${button(ic('back')+' History','go:history','flat')+button('All tests','go:tests','plain')}</div>
 <div class="hero"><div class="eyebrow">${timedOut?'TIME UP':'TEST COMPLETE'} · ${mode(a).toUpperCase()}</div><h1>${totalMarks(a)}</h1>${esc(a.title)} · ${fmt(s.elapsed)} taken</div>
 <div class="card pad gap"><div class="stats"><div><small>Correct</small><b class="good">${s.correct}</b></div><div><small>Wrong</small><b class="bad">${s.wrong}</b></div><div><small>Skipped</small><b>${s.blank}</b></div><div><small>Accuracy</small><b>${s.accuracy==null?'—':s.accuracy+'%'}</b></div></div><hr>
 <div class="line">${button('Review answers '+ic('arrow'),'solutions:'+a.id,'primary')}${s.correct<a.questions.length?button('Retry wrong &amp; skipped','retry:missed'):''}</div>
 <small>+${a.positive} correct · −${a.negative} wrong · 0 skipped. ${esc([...new Set(a.questions.map(q=>q.exam))].join(', '))} · ${[...new Set(a.questions.map(kinds))].join(' + ')}</small></div>
 <section class="card pad gap breakdown"><h2>Chapter breakdown</h2>${rows}</section>
 <details class="card pad"><summary>Subject breakdown and more options</summary><div class="gap details-body">${details}
 <div class="line">${button('Mistake notebook','go:notebook','plain')}</div></div></details></main>`;
}
export function historyPage(exam,done,live,filter='all',page=0){
 const view=historyView([...done,...live],filter,page);
 const row=a=>{
  const active=a.status==='active',answered=a.answers.filter(x=>x!=null).length,total=a.questions.length;
  const label=active?(a.paused?'Paused':a.deadline?'Timer running':'In progress'):'Completed';
  return `<article class="history card pad between"><div class="history-info"><div class="history-title"><h3>${esc(a.title)}</h3><span class="attempt-status ${active?'pending':'completed'}">${label}</span></div>
  <small>${esc(showSubject(a))} · ${new Date(a.completed||a.started).toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'})} · ${mode(a)}</small>
  <small>${answered} of ${total} answered · ${fmt(elapsed(a))} elapsed</small>${active?`<div class="history-progress" role="progressbar" aria-label="Questions answered" aria-valuenow="${answered}" aria-valuemin="0" aria-valuemax="${total}"><span style="width:${total?answered/total*100:0}%"></span></div>`:''}</div>
  <div class="history-actions row">${!active?`<b class="history-score">${totalMarks(a)}</b>`:''}${button((active?'Resume':'Results')+' '+ic('arrow'),(active?'resume:':'review:')+a.id,active?'primary':'plain')}${button(ic('trash',17),'delete-a:'+a.id,'flat delete','aria-label="Delete attempt" title="Delete attempt"')}</div></article>`;
 };
 const tabs=[['all','All tests'],['completed','Completed tests'],['pending','Pending tests']].map(([key,label])=>button(esc(label)+` <span class="history-count">${view.counts[key]}</span>`,'history-filter:'+key,filter===key?'on':'',`aria-pressed="${filter===key}"`)).join('');
 const empty=filter==='pending'?['No pending tests','Unfinished and paused attempts will appear here.']:filter==='completed'?['No completed tests','Submit a test to see your results here.']:['No test history yet','Start a test to save your progress here.'];
 return `<main class="wrap history-page"><h1>Test history</h1><p class="sub">${esc(exam||'All exams')} · ${view.counts.all} saved attempts</p>
 <div class="history-filters tabs" role="group" aria-label="Filter test history">${tabs}</div>
 <div class="history-list">${view.rows.map(row).join('')||`<div class="history card pad gap"><h3>${empty[0]}</h3><p>${empty[1]}</p>${button('Browse tests','go:tests','primary')}</div>`}</div>
 ${view.pages>1?`<div class="history-pagination between"><small>Page ${view.page+1} of ${view.pages} · ${view.total} attempts</small><div class="row">${button('Previous','history-page:'+(view.page-1),'plain',view.page===0?'disabled':'')}${button('Next','history-page:'+(view.page+1),'plain',view.page===view.pages-1?'disabled':'')}</div></div>`:''}</main>`;
}
