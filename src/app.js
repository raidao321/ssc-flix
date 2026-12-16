import {scopedQuestions,scopedAttempts,examOptions,examKey} from './scope.js';
import {uid,stamp,escapeHTML as esc,signature,validateImport,groupQuestions,scoreAttempt,makeAttempt,demoQuestions} from './core.js';
import * as cloud from './cloud.js';
import {buildFullTest} from './catalog.js';
import {pyqGroups,filterPyqs,dateShiftKey,dateShiftLabel,paperTitle,matchingAttempt} from './pyq.js';
import {progress,summary,notebook,localized,nextSection,advanceClock} from './insights.js';
import {progressPanel,resultPanel,reviewRows,notebookPanel} from './study-ui.js?v=11';

const STORAGE='testbank.workspace.v1';
function load(){
  try {const v=JSON.parse(localStorage.getItem(STORAGE)); if(v && Array.isArray(v.questions)&&Array.isArray(v.attempts)) return v;} catch{}
  return {questions:demoQuestions(),attempts:[],name:'My workspace'};
}
let managedSelection=new Set(), reviewOnly=false, bankExpanded=false;
let listPage=0, notebookTab='wrong', timing=null, lastCheckpoint=0, previewPage=0;
let pyqFilters={exam:'',year:'',tier:'',dateShift:'',subject:''}, sectionScope='paper';
const prefs=()=>state.prefs||{lang:'en',goal:25};
function applyTheme(){
 const theme=prefs().theme||'dark';
 const resolved=theme==='system'?(typeof matchMedia==='function'&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):theme;
 if(document.documentElement){document.documentElement.dataset.theme=resolved;document.querySelector('meta[name=theme-color]')?.setAttribute('content',resolved==='dark'?'#1c1f29':'#ffffff');}
}
const setPref=(key,value)=>{state.prefs={...prefs(),[key]:value};persist();};
let chapterBranch='', chapterYear='', state=load(), route='', menu=false, modal=null, filters={search:'',exam:'',subject:'',chapter:'',year:''}, importText='', importFormat='csv', preview=null, activeId=null, syncBusy=false;
const app=document.querySelector('#app'), overlay=document.querySelector('#overlay');
const icons={
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 moon:'<path d="M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z"/>',
 star:'<path d="m12 3 2.8 5.8 6.4.9-4.6 4.5 1.1 6.3-5.7-3-5.7 3 1.1-6.3-4.6-4.5 6.4-.9Z"/>',
 edit:'<path d="m16 4 4 4M4 20l4-1L21 6l-4-4L4 15Z"/>',
 maths:'<path d="M3 7h8M7 3v8M14 7h7M4 15l6 6m-6 0 6-6m4 2h7m-7 3h7"/>',
 reasoning:'<path d="M12 3 3 8l9 5 9-5-9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
 gk:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
 english:'<path d="M3 19 9 5l6 14m-10-5h8m3-3c6-3 5 2 5 8m0-5c-8 0-5 8 0 4"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 bank:'<path d="M4 5h6a3 3 0 0 1 3 3v12a4 4 0 0 0-4-2H4zM20 5h-4a3 3 0 0 0-3 3v12a4 4 0 0 1 4-2h3z"/>',
 layers:'<path d="m12 3 9 5-9 5-9-5 9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
 chapter:'<path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5"/>',
 sliders:'<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="8" cy="18" r="2" fill="currentColor"/>',
 history:'<path d="M3 12a9 9 0 1 0 3-7L3 8M3 3v5h5M12 7v5l4 2"/>',
 settings:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="3" fill="currentColor"/><circle cx="15" cy="17" r="3" fill="currentColor"/>',
 upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>',
 arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
 play:'<path d="m8 4 12 8-12 8z"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 plus:'<path d="M12 4v16M4 12h16"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 cloud:'<path d="M7 18a5 5 0 0 1-1-10 7 7 0 0 1 13 3 4 4 0 0 1-1 7z"/>',
 flag:'<path d="M5 21V4m0 0c5-4 8 4 15 0v10c-7 4-10-4-15 0"/>'
};
const icon=(name,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]||''}</svg>`;
const nav=[['dashboard','grid','Overview'],['pyqs','layers','PYQs'],['chapters','chapter','Chapter tests'],['history','history','Test history'],['notebook','chapter','Mistake notebook'],['management','bank','Question Management'],['settings','settings','Settings']];
const targetExam=()=>prefs().targetExam||'';
const allQuestions=()=>state.questions.filter(q=>!q.deleted);
const allAttempts=()=>state.attempts.filter(a=>!a.deleted);
const questions=()=>scopedQuestions(state.questions,targetExam());
const questionYear=q=>String(q.year||(/^\d{4}-\d{2}-\d{2}/.test(q.date)?q.date.slice(0,4):''));
const attempts=()=>scopedAttempts(state.attempts,targetExam());
const active=()=>attempts().filter(a=>a.status==='active');
function persist(){
 try{localStorage.setItem(STORAGE,JSON.stringify(state));return true;}
 catch{toast('Could not save on this device. Export a backup in Settings and free up space.');return false;}
}
function toast(message){const el=document.querySelector('#toast');el.textContent=message;el.classList.add('visible');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('visible'),3500);}
const btn=(label,action,kind='secondary',ic='')=>`<button class="btn ${kind}" data-action="${action}">${ic?icon(ic,17):''}${label}</button>`;
const empty=(title,desc,action='')=>`<div class="empty"><div class="empty-icon">${icon('bank',24)}</div><h3>${title}</h3><p>${desc}</p>${action}</div>`;
const heading=(eyebrow,title,desc,actions='')=>`<div class="page-heading"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p>${desc}</p></div><div class="heading-actions">${actions}</div></div>`;
function shell(content){
 const title=nav.find(n=>n[0]===route)?.[2]||(route==='review'?'Results':'Assessment');
 const dark=document.documentElement?.dataset?.theme==='dark';
 const inTest=route==='assessment'&&!!activeId;
 const mobileLinks=nav.slice(0,4).map(([id,ic],i)=>`<a href="#${id}" ${id===route?'aria-current="page"':''}>${icon(ic)}${['Home','PYQs','Chapters','History'][i]}</a>`).join('');
 const user=cloud.currentUser();
 app.innerHTML=`<div class="layout ${inTest?'taking-test':''}">
 <aside id="navigation" class="sidebar ${menu?'open':''}">
 <a class="brand" href="#dashboard"><span class="brand-mark">T<span>.</span></span><span>Testbank<small>SSC workspace</small></span></a>
 <button class="icon-btn drawer-close" data-action="menu" aria-label="Close navigation">${icon('close')}</button>
 <div class="nav-label">WORKSPACE</div><nav>${nav.map(([id,ic,label],i)=>`${id==='history'?'<div class="nav-label second">ACTIVITY</div>':id==='management'?'<div class="nav-label second">MANAGE</div>':''}<a href="#${id}" class="nav-item ${route===id?'current':''}" ${route===id?'aria-current="page"':''}>${icon(ic)}<span>${label}</span></a>`).join('')}</nav>
 <div class="side-bottom"><span class="status-dot"></span><div>Personal workspace<small>Saved on this device</small></div></div>
 </aside>
 ${menu?'<button class="scrim" data-action="menu" aria-label="Close navigation"></button>':''}
 <div class="main-area"><header class="topbar"><button class="icon-btn mobile-menu" data-action="menu" aria-label="Open navigation" aria-controls="navigation" aria-expanded="${menu}">${icon('menu')}</button><div class="target-exam"><label for="target-exam">Target exam</label><select id="target-exam"><option value="">All exams</option>${examOptions(allQuestions(),targetExam()).map(x=>`<option value="${esc(x)}" ${x===targetExam()?'selected':''}>${esc(x)}</option>`).join('')}</select></div>
 <span class="breadcrumb">Workspace <span>/</span> <strong>${esc(title)}</strong></span>
 <button class="icon-btn theme-toggle" data-action="theme" aria-label="Switch to ${dark?'light':'dark'} mode">${icon(dark?'sun':'moon',19)}</button>
 <button class="account" data-action="account" aria-label="Account settings"><span class="avatar">${user?esc((user.email||'U')[0].toUpperCase()):'W'}</span><span>${user?'Account':'Local workspace'}</span></button></header>
 <main id="main" class="${route==='assessment'||route==='review'?'test-screen':''}">${content}</main></div>
 ${inTest?'':`<nav class="bottom-nav" aria-label="Quick navigation">${mobileLinks}<button data-action="menu" aria-controls="navigation" aria-expanded="${menu}">${icon('menu')}More</button></nav>`}</div>`;
}
function dashboard(){
 const qs=questions(), history=attempts(), stats=progress(history), last=active().sort((a,b)=>b.started-a.started)[0];
 const total=stats.subjects.reduce((n,x)=>n+x.correct+x.wrong,0);
 const correct=stats.subjects.reduce((n,x)=>n+x.correct,0);
 const avg=total?Math.round(100*correct/total)+'%':'—';
 const goal=prefs().goal||25, rate=Math.min(100,100*stats.today/goal);
 const date=new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
 const counters=[['bank',qs.length,'Questions','management'],['layers',pyqGroups(qs,'sectional').length,'Sectional tests','pyqs'],['chapter',chapterGroups().length,'Chapter tests','chapters'],['check',avg,'Avg. accuracy','history']];
 const collections=[['layers','Sectional PYQs','Choose a year, paper or shift.','pyqs'],['chapter','Chapter tests','Focus on one subject and topic.','chapters']];
 return `<div class="overview-title"><h1>Overview</h1><span>${date}</span></div>
 <section class="hero">
 <div class="hero-copy"><div class="hero-kicker">${last?'IN PROGRESS':esc(targetExam()||'All exams')}</div>
 <h2>${last?esc(last.title):qs.length?'Choose your practice':'Start your question bank'}</h2>
 <p>${last?last.answers.filter(x=>x!=null).length+' of '+last.questions.length+' answered · '+(last.deadline?'Timer running':'Practice'):qs.length?stats.streak+' day streak · '+stats.done.length+(stats.done.length===1?' test completed':' tests completed'):'Add questions to create sectional and chapter tests.'}</p>
 ${last?btn('Resume test','resume:'+last.id,'light','play'):qs.length?btn('Browse PYQs','go:pyqs','light','arrow'):btn('Question Management','go:management','light','bank')}</div>
 <div class="goal-dial"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="53"/><circle cx="60" cy="60" r="53" pathLength="100" stroke-dasharray="${rate} 100" transform="rotate(-90 60 60)"/></svg><strong>${stats.today} <small>/ ${goal}</small></strong><span>Daily goal</span></div></section>
 <div class="stats overview-stats">${counters.map(([ic,n,l,r])=>`<a href="#${r}" class="stat"><span class="stat-icon">${icon(ic,19)}</span><strong>${n}</strong><span>${l}</span></a>`).join('')}</div>
 <div class="section-head"><h2>Test collections</h2></div>
 <div class="collection-grid">${collections.map(([ic,t,d,r])=>`<a href="#${r}" class="collection"><span class="collection-icon">${icon(ic,23)}</span><div><h3>${t}</h3><p>${d}</p></div>${icon('arrow',19)}</a>`).join('')}</div>
 ${progressPanel(history,stats)}
 ${qs.some(q=>q.demo)?'<p class="footnote">Demo questions are included. <a href="#management">Manage questions</a></p>':''}`;
}
const quantity=(n,label='question')=>n+' '+label+(n===1?'':'s');
function unique(key,qs=questions()){return [...new Set(qs.map(q=>key==='year'?questionYear(q):q[key]).filter(Boolean))].sort();}
function selectField(id,label,values,value,placeholder='All'){
 return `<label class="field"><span>${label}</span><select id="${id}"><option value="">${placeholder}</option>${values.map(v=>`<option value="${esc(v)}" ${v===value?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`;
}
function matching(){
 return questions().filter(q=>(route!=='management'||!reviewOnly||q.classificationReview)&&(!filters.exam||q.exam===filters.exam)&&(!filters.year||questionYear(q)===filters.year)&&(!filters.subject||q.subject===filters.subject)&&(!filters.chapter||q.chapter===filters.chapter)&&(!filters.search||[q.prompt,q.exam,q.subject,q.chapter,q.shift].join(' ').toLowerCase().includes(filters.search.toLowerCase())));
}
function resetBank(){
 filters={search:'',exam:'',subject:'',chapter:'',year:''};
 managedSelection.clear();reviewOnly=false;bankExpanded=false;listPage=0;
}
function bank(){
 const f=filters;
 const activeFilters=[f.exam,f.year,f.subject,f.chapter,reviewOnly].filter(Boolean).length;
 const actions=btn('Add question','add','secondary','plus')+btn('Import questions','import','primary','upload');
 const total=questions().length, pending=questions().filter(q=>q.classificationReview).length;
 return `${heading('CONTENT MANAGEMENT','Question Management','Edit the questions shared by your tests.',actions)}
 <div class="management-summary"><span><strong>${total}</strong> Questions</span><span><strong>${pending}</strong> Labels to review</span>
 <button class="btn secondary" data-action="export-questions">Export questions</button>
 ${questions().some(q=>q.demo)?btn('Remove demo questions','remove-demo'):''}</div>
 <div class="panel filters"><label class="field search-field"><span>Search</span><input type="search" id="search" placeholder="Search questions or topics" value="${esc(f.search)}"></label>
 <button class="btn secondary filter-toggle" data-action="toggle-bank" aria-expanded="${bankExpanded}" aria-controls="bank-options">${icon('sliders',16)} Filters${activeFilters?' ('+activeFilters+')':''}</button>
 <div id="bank-options" class="bank-options ${bankExpanded?'expanded':''}">
 ${targetExam()?'':selectField('exam','Exam',unique('exam'),f.exam)}${selectField('year','Year',unique('year').reverse(),f.year)}${selectField('subject','Subject',unique('subject'),f.subject)}${selectField('chapter','Chapter',unique('chapter'),f.chapter)}
 <label class="check-line"><input type="checkbox" id="review-only" ${reviewOnly?'checked':''}> Labels to review</label>${btn('Reset filters','reset-bank','ghost')}</div></div>
 <div class="section-head bank-heading"><h2>Questions <span class="count" id="result-count"></span></h2>
 <div id="management-toolbar" class="management-toolbar"></div></div><div id="question-list"></div>`;
}
function managementToolbar(){
 const el=document.querySelector('#management-toolbar');if(!el||route!=='management')return;
 const n=managedSelection.size;
 if(!n){el.innerHTML=btn('Select filtered','manage-select');return;}
 el.innerHTML=`<span>${n} selected</span><button class="btn secondary" data-action="manage-select">Select filtered</button>
 <button class="btn secondary" data-action="manage-clear" ${n?'':'disabled'}>Clear</button>
 <button class="btn secondary" data-action="manage-edit" ${n?'':'disabled'}>Edit labels</button>
 <button class="btn danger" data-action="manage-delete" ${n?'':'disabled'}>Delete selected</button>`;
}
function renderList(){
 const el=document.querySelector('#question-list'); if(!el)return;
 const qs=matching(); document.querySelector('#result-count').textContent=qs.length;
 managementToolbar();
 // Render a bounded list for fast browsing on large banks.
 const limit=50;
 listPage=Math.max(0,Math.min(listPage,Math.ceil(qs.length/limit)-1));
 el.innerHTML=qs.length?`<div class="question-list">${qs.slice(listPage*limit,(listPage+1)*limit).map((q,i)=>`<article class="question-row">
 <input class="pick" type="checkbox" data-manage-pick="${q.id}" aria-label="Select question ${listPage*limit+i+1} for management" ${managedSelection.has(q.id)?'checked':''}>
 <div class="question-body"><div class="tags"><span>${esc(q.exam)}</span><span>${esc(q.subject)}</span><span>${esc(q.chapter)}</span>${q.difficulty?`<span>${esc(q.difficulty)}</span>`:''}${q.classificationReview?'<span>Labels to review</span>':''}</div><h3>${esc(q.prompt)}</h3>
 <small>${esc([questionYear(q),q.tier,q.date,q.shift].filter(Boolean).join(' · '))}</small></div>
 <div class="row-tools"><button class="icon-btn" data-action="bookmark:${q.id}" aria-label="Toggle bookmark" aria-pressed="${!!q.bookmarked}">${icon('star',18)}</button><button class="icon-btn" data-action="edit-q:${q.id}" aria-label="Edit question">${icon('edit',17)}</button><button class="icon-btn delete" data-action="delete-q:${q.id}" aria-label="Delete question">${icon('close',17)}</button></div></article>`).join('')}</div>
 ${qs.length>limit?`<div class="pagination"><button class="btn secondary" data-action="page:-1" ${listPage===0?'disabled':''}>Previous</button><span>Page ${listPage+1} of ${Math.ceil(qs.length/limit)}</span><button class="btn secondary" data-action="page:1" ${(listPage+1)*limit>=qs.length?'disabled':''}>Next</button></div>`:''}`:empty('No questions found','Change the filters or import questions for this exam.',btn('Reset filters','reset-bank'));
}
function chapterBranchOf(subject){
 const value=String(subject||'').trim().toLowerCase();
 if(/math|quant/.test(value))return 'maths';
 if(/reason|general intelligence/.test(value))return 'reasoning';
 if(/english|language/.test(value))return 'english';
 if(/general awareness|general knowledge|general science|\bgk\b|\bgs\b/.test(value))return 'gk';
 return 'other';
}
function chapterGroups(year=''){
 const groups=new Map();
 for(const q of questions()){
  const y=questionYear(q);if(year&&y!==year)continue;
  const parts=[q.exam,q.subject,q.chapter],key=JSON.stringify([...parts,y]);
  if(!groups.has(key))groups.set(key,{key,parts,year:y,questions:[]});
  groups.get(key).questions.push(q);
 }
 return [...groups.values()].sort((a,b)=>b.year.localeCompare(a.year)||a.parts.join().localeCompare(b.parts.join()));
}
function chapterYearFilter(years){return `<label class="field chapter-year-filter"><span>Year</span><select id="chapter-year"><option value="">All years</option>${years.map(y=>`<option value="${esc(y)}" ${y===chapterYear?'selected':''}>${esc(y)}</option>`).join('')}</select></label>`;}
function chapterCatalogue(){
 const years=unique('year').sort().reverse(),groups=chapterGroups(chapterYear),branches=[['maths','Maths'],['reasoning','Reasoning'],['english','English'],['gk','GK']];
 if(!chapterBranch)return `${heading('CHAPTER TESTS','Choose a subject','Pick a section to browse its chapter tests.')}
 <div class="chapter-filters">${chapterYearFilter(years)}</div>
 <div class="branch-grid">${branches.map(([key,label])=>{const rows=groups.filter(g=>chapterBranchOf(g.parts[1])===key),count=rows.reduce((n,g)=>n+g.questions.length,0);return `<button class="branch-card" data-action="chapter-branch:${key}"><span class="collection-icon">${icon(key,22)}</span><strong>${label}</strong><span>${quantity(rows.length,'chapter test')} · ${quantity(count)}</span><span class="text-link">View chapters ${icon('arrow',16)}</span></button>`}).join('')}${groups.some(g=>chapterBranchOf(g.parts[1])==='other')?`<button class="branch-card" data-action="chapter-branch:other"><span class="collection-icon">${icon('bank')}</span><strong>Other</strong><span>Additional topics</span><span class="text-link">View chapters ${icon('arrow',16)}</span></button>`:''}</div>`;
 const label=branches.find(([key])=>key===chapterBranch)?.[1]||'Other',list=groups.filter(g=>chapterBranchOf(g.parts[1])===chapterBranch);
 return `${heading('CHAPTER TESTS',label,'Choose a chapter to practice.',btn('All subjects','chapter-branch:all','secondary'))}<div class="chapter-filters">${chapterYearFilter(years)}</div>
 <div class="group-grid">${list.map(g=>`<article class="group-card"><span class="collection-icon">${icon('chapter',22)}</span><div class="tags"><span>${esc(g.parts[0])}</span><span>${esc(g.parts[1])}</span>${g.year?`<span>${esc(g.year)}</span>`:''}</div><h3>${esc(g.parts[2]||'Unspecified chapter')}</h3><p>${quantity(g.questions.length)}</p><div class="card-actions"><button class="btn primary" data-action="chapter-group:${encodeURIComponent(g.key)}:practice">Practice</button><button class="btn secondary" data-action="chapter-group:${encodeURIComponent(g.key)}:exam">${icon('clock',16)} Exam</button></div></article>`).join('')||empty('No chapters yet','Questions in this subject will appear when imported.')}</div>`;
}
function pyqSelect(id,label,options,value,placeholder){
 return `<label class="field"><span>${label}</span><select id="${id}"><option value="">${placeholder}</option>
 ${options.map(([v,l])=>`<option value="${esc(v)}" ${v===value?'selected':''}>${esc(l)}</option>`).join('')}</select></label>`;
}
function pyqList(kind){
 if(kind==='subject'){
  const papers=filterPyqs(pyqGroups(questions(),'sectional'),pyqFilters);
  return pyqGroups(papers.flatMap(g=>g.questions),'subject');
 }
 return pyqGroups(questions(),kind);
}
function pyqCatalogue(){
 const kind='sectional', f=pyqFilters;
 const all=pyqList(kind);
 const inExam=g=>!f.exam||g.exam===f.exam;
 const years=[...new Set(all.filter(inExam).map(g=>g.year).filter(Boolean))].sort().reverse();
 const inYear=g=>inExam(g)&&(!f.year||g.year===f.year);
 const tiers=[...new Set(all.filter(inYear).map(g=>g.tier).filter(Boolean))].sort();
 const inTier=g=>inYear(g)&&(!f.tier||g.tier===f.tier);
 const dates=[...new Map(all.filter(inTier).map(g=>[dateShiftKey(g),dateShiftLabel(g)])).entries()].filter(([k,v])=>v!=='Unspecified');
 const subjects=[...new Set(all.filter(inTier).map(g=>g.subject).filter(Boolean))].sort();
 const displayKind=kind==='sectional'&&sectionScope==='subject'?'subject':kind;
 const listing=displayKind==='subject'?pyqList('subject'):all;
 const visible=displayKind==='subject'?listing:filterPyqs(all,{...f,subject:kind==='sectional'?f.subject:''});
 const completed=new Map();
 for(const a of attempts()){
  if(a.status!=='completed'||a.mode!=='exam')continue;
  const key=a.questions.map(q=>q.id).sort().join(',');
  if(!completed.has(key)||completed.get(key).completed<a.completed)completed.set(key,a);
 }
 const indices=new Map(listing.map((g,i)=>[g.key,i]));
 return `${heading('PREVIOUS YEAR QUESTIONS','PYQ tests','Practise one shift or combine papers by subject.',btn('Build full test','build-full','secondary','plus'))}
 <div class="section-head"><h2>Sectional PYQs <span class="count">${visible.length}</span></h2></div>
 <div class="pyq-filters">
 ${pyqSelect('pyq-year','Year',years.map(x=>[x,x]),f.year,'All Years')}
 ${pyqSelect('pyq-tier','Tier / Paper',tiers.map(x=>[x,x]),f.tier,'All Tiers')}
 ${pyqSelect('pyq-date','Date / Shift',dates,f.dateShift,'All Dates & Shifts')}
 ${kind==='sectional'?pyqSelect('pyq-subject','Subject',subjects.map(x=>[x,x]),f.subject,'All Subjects'):''}
 ${kind==='sectional'?`<label class="field"><span>Section view</span><select id="pyq-scope"><option value="paper" ${sectionScope==='paper'?'selected':''}>By paper</option><option value="subject" ${sectionScope==='subject'?'selected':''}>Across papers</option></select></label>`:''}
 ${Object.values(f).some(Boolean)?'<button class="btn secondary" data-action="reset-pyq">Clear filters</button>':''}</div>
 ${visible.length?`<div class="pyq-grid">${visible.map(g=>{
   const i=indices.get(g.key), result=completed.get(g.questions.map(q=>q.id).sort().join(','));
   const minutes=result?.sections?result.sections.reduce((n,s)=>n+s.minutes,0):result?.deadline?Math.max(1,Math.round((result.deadline-result.started)/60000)):kind==='full'?60:15;
   const positive=result?.positive??2, score=result?summary(result):null;
   return `<article class="pyq-card">
    <div class="pyq-meta">${esc([g.exam,g.year,g.tier,displayKind==='subject'?'Across papers':dateShiftLabel(g)!=='Unspecified'?dateShiftLabel(g):''].filter(Boolean).join(' · '))}</div>
    <h2>${esc(g.subject)}</h2><p class="pyq-stats">${quantity(g.questions.length)} · ${minutes} min · ${Number((g.questions.length*positive).toFixed(2))} marks</p>
    ${kind==='full'&&g.subjects.length<2?'<p class="muted">Single-subject import</p>':''}
    ${result?`<p class="pyq-completed">✓ Completed · ${score.score} / ${score.maximum} · ${score.accuracy==null?'—':score.accuracy+'%'} accuracy${result.deadline&&result.completed===result.deadline?' · Time expired':''}</p>`:''}
    <div class="pyq-actions">${result?
     `<button class="btn secondary" data-action="review:${result.id}">View Result</button><button class="btn ghost" data-action="pyq-retry:${displayKind}:${i}">↻ Reattempt</button>`:
     `<button class="btn primary" data-action="pyq-details:${displayKind}:${i}">View Details ${icon('arrow',16)}</button>`}</div></article>`;
 }).join('')}</div>`:empty('No matching PYQs','Try clearing the filters or import questions with exam and year labels.',btn('Clear filters','reset-pyq'))}`;
}
function pyqDetails(kind,index,retry=false){
 const g=pyqList(kind)[Number(index)];if(!g)return;
 if(retry){configure(g.questions,'Retry · '+paperTitle(g),'exam',{minutes:kind==='full'?60:15});return;}
 const result=matchingAttempt(g,attempts());
 openModal('PYQ details',`<div class="stack"><h3>${esc(paperTitle(g))}</h3>
 <p class="muted">${quantity(g.questions.length)} · ${quantity(g.subjects.length,'subject')}</p>
 <div class="metric-list">${g.subjects.map(subject=>`<div><span>${esc(subject)}</span><strong>${quantity(g.questions.filter(q=>q.subject===subject).length)}</strong></div>`).join('')}</div>
 <p class="muted">Exam mode starts with an editable ${kind==='full'?'60':'15'}-minute limit and 2 marks per correct answer. Check the paper coverage and adjust the settings before starting.</p>
 <div class="card-actions">${btn(result?'Reattempt exam':'Start exam','pyq-start:'+kind+':'+index+':exam','primary','play')}
 ${btn('Practice','pyq-start:'+kind+':'+index+':practice')}</div></div>`);
}
function fullBuilder(){
 const exams=unique('exam').sort((a,b)=>Number(a==='Demo')-Number(b==='Demo'));
 if(!exams.length){toast('Import questions first.');return;}
 openModal('Build a full test',`<form id="full-form" class="stack"><p class="muted">Sample questions from at least two subjects. Set each subject’s question count, or use 0 to exclude it.</p>
 <label class="field"><span>Exam</span><select id="full-exam" name="exam">${exams.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select></label>
 <label class="field"><span>Year</span><select id="full-year" name="year"><option value="">All years</option>${unique('year',questions().filter(q=>q.exam===exams[0])).sort().reverse().map(y=>`<option value="${esc(y)}">${esc(y)}</option>`).join('')}</select></label>
 <div id="full-quotas"></div><button class="btn primary">Configure test</button></form>`);
 renderQuotas(exams[0],'');
}
function renderQuotas(exam,year=''){
 const el=document.querySelector('#full-quotas');if(!el)return;
 const pool=questions().filter(q=>q.exam===exam&&(!year||questionYear(q)===year));
 const subjects=unique('subject',pool);
 el.innerHTML=subjects.map((subject,i)=>{
  const n=pool.filter(q=>q.subject===subject).length;
  return `<label class="field quota"><span>${esc(subject)} · ${n} available</span><input name="quota-${i}" data-subject="${esc(subject)}" type="number" min="0" max="${n}" value="${Math.min(25,n)}" required></label>`;
 }).join('');
}
function historyPage(){
 const list=attempts().slice().sort((a,b)=>b.started-a.started);
 return `${heading('ACTIVITY','Test history','Resume active tests and review completed attempts.')}
 ${list.length?`<div class="question-list">${list.map(a=>{const s=scoreAttempt(a);return `<article class="history-row"><div><div class="tags"><span>${a.mode==='exam'?'Exam':'Practice'}</span><span>${a.status==='active'?'In progress':'Completed'}</span></div><h3>${esc(a.title)}</h3><small>${new Date(a.started).toLocaleString()} · ${quantity(a.questions.length)} ${a.status==='completed'?' · Score '+s.score:''}</small></div><div class="card-actions"><button class="btn secondary" data-action="${a.status==='active'?'resume':'review'}:${a.id}">${a.status==='active'?'Resume':'Review'}</button><button class="icon-btn" data-action="delete-a:${a.id}" aria-label="Delete attempt">${icon('close',17)}</button></div></article>`;}).join('')}</div>`:empty('No attempts yet','Your test results will appear here.',btn('Explore tests','go:pyqs','primary','arrow'))}`;
}
function settings(){
 const u=cloud.currentUser();
 return `${heading('WORKSPACE','Settings','Manage your account, sync and local data.')}
 <section class="panel settings-panel"><h2>Cloud sync</h2><p>Sync your personal bank and completed attempts to your Supabase account. Sync combines this device’s data with the signed-in account.</p>
 ${u?`<div class="account-line"><strong>${esc(u.email)}</strong><div class="card-actions">${btn(syncBusy?'Syncing…':'Sync now','sync','primary','cloud')}${btn('Sign out','signout')}</div></div>`:`<form id="auth-form" class="stack"><label class="field"><span>Email</span><input name="email" type="email" autocomplete="email" required></label><label class="field"><span>Password</span><input name="password" type="password" minlength="6" autocomplete="current-password" required></label><div class="card-actions"><button class="btn primary" name="intent" value="signin">Sign in</button><button class="btn secondary" name="intent" value="signup">Create account</button></div></form>`}</section>
 <section class="panel settings-panel"><h2>Study preferences</h2>
 <form id="prefs-form" class="stack"><label class="field"><span>Daily question goal</span><input name="goal" type="number" min="1" max="2000" value="${prefs().goal||25}" required></label>
 <label class="field"><span>Appearance</span><select name="theme">${[["dark","Dark"],["light","Light"],["system","System"]].map(([v,l])=>`<option value="${v}" ${(prefs().theme||'dark')===v?'selected':''}>${l}</option>`).join('')}</select></label>
 <label class="field"><span>Question language</span><select name="lang"><option value="en" ${prefs().lang!=='hi'?'selected':''}>English</option><option value="hi" ${prefs().lang==='hi'?'selected':''}>Hindi when available</option></select></label><button class="btn primary">Save preferences</button></form></section>
 <section class="panel settings-panel"><h2>Local workspace</h2><p>Export a backup of all exams, questions and attempts. Removing demo questions leaves your own imports intact.</p><div class="card-actions">${btn('Export backup','export')}${btn('Reset local workspace','reset')}</div></section>
 <section class="panel settings-panel"><h2>Install app</h2><p>Use your browser’s install or Add to Home Screen option. The app shell and local tests work offline after the first visit. Cloud sync requires a connection.</p>${btn('Install Testbank','install','secondary','plus')}</section>`;
}
function finishButton(a){
 return a.sections&&a.sectionIndex<a.sections.length-1?btn('Finish section','section-next','primary','check'):btn('Submit test','submit','primary','check');
}
function palette(a){
 const section=a.sections?.[a.sectionIndex];
 const answered=a.answers.filter(x=>x!=null).length;
 return `<p class="muted">${answered} of ${a.questions.length} answered · ${a.marked.filter(Boolean).length} marked</p>
 <div class="goal-track"><i style="width:${100*answered/a.questions.length}%"></i></div>
 <div class="palette-grid">${a.questions.map((_,i)=>{
  const here=i===a.index,done=a.answers[i]!=null,marked=a.marked[i];
  const locked=section&&(i<section.start||i>section.end);
  return `<button class="palette-btn ${here?'here':''} ${done?'answered':''} ${marked?'marked':''} ${marked&&done?'both':''}" aria-label="Question ${i+1}, ${done?'answered':'unanswered'}${marked?', marked':''}" ${here?'aria-current="step"':''} data-action="jump:${i}" ${locked?'disabled':''}>${i+1}</button>`;
 }).join('')}</div>
 <div class="legend"><span>● Answered</span><span>● Marked</span><span>● Answered + marked</span></div>
 <div class="card-actions">${finishButton(a)}${btn(document.fullscreenElement?'Exit full screen':'Full screen','fullscreen','ghost')}</div>`;
}
function revealCurrent(){
 const current=(modal?overlay:document).querySelector('.palette-btn.here'), grid=current?.parentElement;
 if(grid)grid.scrollTop=current.offsetTop-(grid.clientHeight-current.offsetHeight)/2;
}
function assessment(review=false){
 const a=attempts().find(x=>x.id===activeId);
 if(!a) return empty('Test unavailable','This attempt could not be found.',btn('Go to history','go:history'));
 if(a.status==='completed'&&!review){route='review';return assessment(true);}
 if(review&&a.status==='active')route='assessment';
 const q=localized(a.questions[a.index],prefs().lang);
 if(review && a.status==='completed'){
  const bookmarks=new Set(questions().filter(x=>x.bookmarked).map(x=>x.id));
  return `${heading('RESULTS',esc(a.title),'Performance and answer review.',btn('Test history','go:history'))}
  ${resultPanel(a,attempts())}<div class="section-head"><h2>Answer review</h2>${languageButton()}</div>
  ${reviewRows(a,prefs().lang,id=>bookmarks.has(id))}`;
 }
 if(a.deadline && Date.now()>=a.deadline){advanceClock(a);persist();return assessment(review);}
 const section=a.sections?.[a.sectionIndex];
 const lastQuestion=a.index===(section?.end??a.questions.length-1);
 const saved=questions().find(x=>x.id===q.id)?.bookmarked;
 return `${heading(a.mode==='exam'?'EXAM MODE':'PRACTICE MODE',esc(a.title),section?esc(section.name):'',btn('Save &amp; exit','go:history'))}
 <div class="runner"><section class="panel exam-panel">
 <div class="runner-top"><strong>Q ${a.index+1} / ${a.questions.length}</strong>${languageButton()}<span class="timer" id="timer">${icon('clock',16)} <b>${a.deadline?timeLeft(a.deadline):'Untimed'}</b></span></div>
 ${prefs().lang==='hi'&&!a.questions[a.index].hi?'<p class="muted">Hindi translation unavailable for this question.</p>':''}
 <h2 tabindex="-1" class="prompt">${esc(q.prompt)}</h2><div class="options">${q.options.map((o,i)=>`<button class="option ${a.answers[a.index]===i?'chosen':''}" data-action="answer:${i}" aria-pressed="${a.answers[a.index]===i}"><span>${'ABCD'[i]}</span>${esc(o)}</button>`).join('')}</div>
 ${a.mode==='practice'&&a.answers[a.index]!=null?`<div role="status" class="feedback ${a.answers[a.index]===q.correct?'correct':'incorrect'}"><strong>${a.answers[a.index]===q.correct?'Correct':'Incorrect'}</strong><p>Answer: ${esc(q.options[q.correct])}. ${esc(q.explanation)}</p></div>`:''}
 <div class="question-tools">
 <button class="btn ghost" data-action="clear-answer" ${a.answers[a.index]==null?'disabled':''}>Clear</button>
 <button class="btn ghost" data-action="bookmark:${q.id}" aria-pressed="${!!saved}">${icon('star',16)} ${saved?'Saved':'Bookmark'}</button>
 <button class="btn ghost" aria-pressed="${!!a.marked[a.index]}" data-action="${a.marked[a.index]?'unmark':'mark-next'}">${icon('flag',16)} ${a.marked[a.index]?'Unmark':lastQuestion?'Mark':'Mark &amp; next'}</button></div>
 <div class="runner-actions"><button class="btn secondary" data-action="prev" ${a.index===(section?.start??0)?'disabled':''}>Previous</button>
 <button class="btn secondary open-palette" data-action="palette" aria-label="Question palette and submission">${icon('grid',18)}<span>Questions</span></button>
 ${lastQuestion?finishButton(a):btn('Save &amp; next','next','primary','arrow')}</div></section>
 <aside class="panel palette"><h3>Question palette</h3>${palette(a)}</aside></div>`;
}
function languageButton(){return btn(prefs().lang==='hi'?'English':'हिंदी','language','ghost');}
function timeLeft(deadline){
 const n=Math.max(0,Math.ceil((deadline-Date.now())/1000));
 return String(Math.floor(n/3600)).padStart(2,'0')+':'+String(Math.floor(n%3600/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
}
function finish(a){flushTiming(false);a.status='completed';a.completed=Date.now();a.updated_at=stamp();persist();closeModal();go('review/'+a.id);}
function render(){
 flushTiming();
 const available=managedSelection.size?new Set(questions().map(q=>q.id)):null;
 for(const id of managedSelection)if(!available.has(id))managedSelection.delete(id);
 const raw=location.hash.slice(1)||'dashboard'; const [path,id]=raw.split('/');
 if(path==='bank')location.hash='management';
 if(['full','sectional','shifts','custom'].includes(path)){
  location.hash='pyqs';
 }
 route=path==='bank'?'management':['full','sectional','shifts','custom'].includes(path)?'pyqs':
  ['dashboard','management','pyqs','chapters','history','notebook','settings','assessment','review'].includes(path)?path:'dashboard';
 activeId=id||null; menu=false;document.body.classList.remove('drawer-open');
 let content;
 switch(route){
 case 'management':content=bank();break;
 case 'pyqs':content=pyqCatalogue();break;
 case 'chapters':content=chapterCatalogue();break;
 case 'history':content=historyPage();break;
 case 'notebook':content=notebookPanel(notebook(attempts(),questions()),notebookTab);break;
 case 'settings':content=settings();break;
 case 'assessment':content=assessment();break;
 case 'review':content=assessment(true);break;
 default:content=dashboard();
 }
 shell(content);
 if(route==='management') renderList();
 if(route==='assessment')revealCurrent();
 beginTiming();
}
function go(r){closeModal();if(location.hash==='#'+r) render();else location.hash=r;}
function openModal(title,content){
 modal={title,trigger:modal?.trigger||document.activeElement};overlay.innerHTML=`<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="modal-head"><h2 id="modal-title">${title}</h2><button class="icon-btn" data-action="close" aria-label="Close dialog">${icon('close')}</button></div>${content}</section></div>`;
 document.body.classList.add('modal-open');overlay.querySelector('input,textarea,select,button')?.focus();
}
function closeModal(){
 const trigger=modal?.trigger;
 modal=null;overlay.innerHTML='';document.body.classList.remove('modal-open');
 if(trigger?.isConnected)trigger.focus({preventScroll:true});
}
function configure(qs,title,mode,defaults={}){
 if(!qs.length){toast('Select at least one question.');return;}
 openModal('Test settings',`<form id="test-form" class="stack">
 <p class="muted">${quantity(qs.length)} · ${esc(title)}</p>
 <label class="field"><span>Test name</span><input name="title" value="${esc(title)}" required maxlength="120"></label>
 <label class="field"><span>Mode</span><select name="mode"><option value="practice" ${mode==='practice'?'selected':''}>Practice with explanations</option><option value="exam" ${mode==='exam'?'selected':''}>Timed exam</option></select></label>
 <div class="stack exam-settings" ${mode==='exam'?'':'hidden'}>
 <label class="field"><span>SSC preset</span><select id="preset"><option value="">Custom settings</option><option value="cgl">SSC CGL Tier I · editable</option><option value="chsl">SSC CHSL Tier I · editable</option><option value="gd">SSC GD · editable</option></select></label>
 <div class="form-grid"><label class="field"><span>Total minutes</span><input name="minutes" type="number" min="1" max="1440" value="${defaults.minutes||30}" required></label>
 <label class="field"><span>Minutes per subject</span><input name="sectionMinutes" type="number" min="0" max="1440" value="0" required></label></div>
 <p class="muted">Set minutes per subject to 0 to use total time. The timer keeps running after you leave.</p></div>
 <div class="form-grid"><label class="field"><span>Marks per correct</span><input name="positive" type="number" min="0" max="100" step="0.01" value="2" required></label>
 <label class="field"><span>Penalty per wrong</span><input name="negative" type="number" min="0" max="100" step="0.01" value="0.5" required></label></div>
 <details><summary>Test instructions</summary><p class="muted">Choose one option per question. Save &amp; next moves forward. Mark for review flags a question. Clear response removes your answer. Blank questions carry no penalty. Timed sections lock when their time expires. Check the current exam pattern before using a preset.</p></details>
 <label class="check-line"><input type="checkbox" name="shuffle"> Shuffle question order</label>
 <button class="btn primary" type="submit">${icon('play',17)} Start test</button></form>`);
 modal.questions=qs;
}
function importModal(){
 importText='';importFormat='csv';preview=null;previewPage=0;
 openModal('Import questions',`<div class="stack">
 <p class="muted">Import a shift or a full year of one subject. Check suggested chapters before saving.</p>
 <p class="muted">Upload CSV, JSON or a text-based PDF. PDF extraction supports numbered questions with separate A–D options and inline answers or a numbered Answer Key. Review the extracted text before importing.</p>
 <label class="field"><span>File</span><input id="import-file" type="file" accept=".csv,.json,.pdf,text/csv,application/json,application/pdf"></label>
 <label class="field"><span>Format</span><select id="import-format"><option value="csv">CSV</option><option value="json">JSON</option><option value="text">Numbered text / PDF</option></select></label>
 <div id="text-metadata" hidden><p class="muted">Enter the paper details. Leave subject and chapter blank for mixed papers to suggest labels per question.</p><div class="form-grid">
 ${[['exam','Exam'],['year','Year'],['tier','Tier / Paper'],['date','Date (YYYY-MM-DD)'],['shift','Shift'],['subject','Subject'],['chapter','Chapter']].map(([k,l])=>`<label class="field"><span>${l}</span><input id="meta-${k}" value="${esc(k==='exam'?targetExam():'')}" placeholder="${l}"></label>`).join('')}
 </div></div>
 <label class="field"><span>Question data</span><textarea id="import-data" rows="7" placeholder="Paste CSV or JSON here"></textarea></label>
 <button class="btn secondary" data-action="template">Download CSV template</button>
 <button class="btn secondary" data-action="validate">Validate preview</button><div id="preview"></div></div>`);
}
function showPreview(){
 previewPage=0;
 if(importFormat==='text'){
  const meta=Object.fromEntries(['exam','year','tier','date','shift','subject','chapter'].map(k=>[k,document.querySelector('#meta-'+k).value.trim()]));
  if(!meta.exam){toast('Enter the exam name for text imports.');return;}
  import('./pdf.js').then(({parseQuestionText})=>{
   const parsed=parseQuestionText(importText,meta);
   preview=validateImport(JSON.stringify(parsed.rows),'json',allQuestions());preview.errors.unshift(...parsed.errors);displayPreview();
  }).catch(err=>toast(err.message));
  return;
 }
 preview=validateImport(importText,importFormat,allQuestions());displayPreview();
}
function displayPreview(){
 const el=document.querySelector('#preview');
 const pageSize=25, start=previewPage*pageSize, pages=Math.ceil(preview.valid.length/pageSize);
 const reviewCount=preview.valid.filter(q=>q.classificationReview).length;
 el.innerHTML=`<div class="feedback"><strong>${preview.valid.length} valid · ${preview.errors.length} issues</strong>
 ${preview.errors.length?`<ul>${preview.errors.slice(0,8).map(e=>`<li>${esc(e)}</li>`).join('')}</ul>`:''}
 ${preview.valid.length?`<details open><summary>Review and edit imported questions</summary>
 <p class="muted">${reviewCount} questions have suggested or missing labels. Check the subject and chapter, then mark verified. Unclassified questions remain available in the question bank.</p>
 <div class="preview-list">${preview.valid.slice(start,start+pageSize).map((q,offset)=>{const i=start+offset;return `<div class="preview-row"><details><summary>${i+1}. ${esc(q.prompt)}</summary><div class="stack">
 <label class="field"><span>Question</span><textarea data-preview-index="${i}" data-preview-key="prompt">${esc(q.prompt)}</textarea></label>
 ${q.options.map((o,j)=>`<label class="field"><span>Option ${'ABCD'[j]}</span><input data-preview-index="${i}" data-preview-key="option_${j}" value="${esc(o)}"></label>`).join('')}
 <label class="field"><span>Correct option</span><select data-preview-index="${i}" data-preview-key="correct">${[...'ABCD'].map((l,j)=>`<option value="${j}" ${q.correct===j?'selected':''}>${l}</option>`).join('')}</select></label>
 <label class="field"><span>Explanation</span><textarea data-preview-index="${i}" data-preview-key="explanation">${esc(q.explanation)}</textarea></label>
 </div></details><div class="form-grid">
 ${[['exam','Exam'],['year','Year'],['tier','Tier / Paper'],['date','Date (YYYY-MM-DD)'],['shift','Shift'],['subject','Subject'],['chapter','Chapter']].map(([k,l])=>`<label class="field"><span>${l}</span><input data-preview-index="${i}" data-preview-key="${k}" value="${esc(q[k])}"></label>`).join('')}
 </div><label class="check-line"><input type="checkbox" data-preview-index="${i}" data-preview-key="verified" ${!q.classificationReview?'checked':''}> Labels verified</label></div>`;}).join('')}</div>
 ${pages>1?`<div class="pagination"><button class="btn secondary" data-action="preview-page:-1" ${previewPage===0?'disabled':''}>Previous</button><span>Page ${previewPage+1} of ${pages}</span><button class="btn secondary" data-action="preview-page:1" ${previewPage+1>=pages?'disabled':''}>Next</button></div>`:''}</details><button class="btn primary" data-action="commit-import">Import valid questions</button>`:''}</div>`;
}
function addModal(q=null){
 openModal(q?'Edit question':'Add a question',`<form id="add-form" class="stack">
 <div class="form-grid">${[['exam','Exam'],['year','Year'],['tier','Tier / Paper'],['date','Date (YYYY-MM-DD)'],['shift','Shift'],['subject','Subject'],['chapter','Chapter']].map(([n,l])=>`<label class="field"><span>${l}</span><input name="${n}" value="${esc(q?.[n]||(n==='exam'?targetExam():''))}" ${['exam','subject','chapter'].includes(n)?'required':''}></label>`).join('')}</div>
 <label class="field"><span>Question</span><textarea name="prompt" required>${esc(q?.prompt||'')}</textarea></label>
 ${[...'ABCD'].map((l,i)=>`<label class="field"><span>Option ${l}</span><input name="option_${l.toLowerCase()}" value="${esc(q?.options?.[i]||'')}" required></label>`).join('')}
 <label class="field"><span>Correct option</span><select name="correct">${[...'ABCD'].map((l,i)=>`<option ${q?.correct===i?'selected':''}>${l}</option>`).join('')}</select></label>
 <label class="field"><span>Explanation</span><textarea name="explanation">${esc(q?.explanation||'')}</textarea></label>
 <label class="field"><span>Difficulty</span><select name="difficulty"><option value="">Unspecified</option>${['easy','medium','hard'].map(d=>`<option ${q?.difficulty===d?'selected':''}>${d}</option>`).join('')}</select></label>
 <details><summary>Hindi translation (optional)</summary><div class="stack">
 <label class="field"><span>Hindi question</span><textarea name="prompt_hi">${esc(q?.hi?.prompt||'')}</textarea></label>
 ${[...'ABCD'].map((l,i)=>`<label class="field"><span>Hindi option ${l}</span><input name="option_${l.toLowerCase()}_hi" value="${esc(q?.hi?.options?.[i]||'')}"></label>`).join('')}
 <label class="field"><span>Hindi explanation</span><textarea name="explanation_hi">${esc(q?.hi?.explanation||'')}</textarea></label></div></details>
 <button class="btn primary">Save question</button></form>`);
 if(q)modal.editId=q.id;
}
function download(name,content,type){
 const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function deleteItem(kind,id){
 const list=kind==='q'?state.questions:state.attempts, item=list.find(x=>x.id===id);
 if(!item)return;
 openModal(kind==='q'?'Delete question?':'Delete attempt?',`<p>This removes it from your workspace. Synced deletions are shared on the next sync.</p><div class="card-actions">${btn('Cancel','close')} ${btn('Delete','confirm-delete:'+kind+':'+id,'danger')}</div>`);
}
function updateAttempt(fn){
 const a=attempts().find(x=>x.id===activeId&&x.status==='active');if(!a)return;
 if(a.deadline&&Date.now()>=a.deadline){expire();if(a.status==='completed')go('review/'+a.id);else render();return;}
 const index=a.index;
 flushTiming(false);fn(a);a.updated_at=stamp();persist();
 render();
 if(a.index!==index){
  window.scrollTo(0,0);
  document.querySelector('.prompt')?.focus?.({preventScroll:true});
 }else if(a.answers[index]!=null){
  document.querySelector('.option.chosen')?.focus?.({preventScroll:true});
 }
}
let installPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;});
document.addEventListener('click',async e=>{
 const target=e.target.closest('[data-action]');
 if(!target){if(menu&&e.target.closest('a')?.hash===(location.hash||'#dashboard'))render();return;}
 const [action,...args]=target.dataset.action.split(':');
 try{
 switch(action){
 case 'toggle-bank':
  bankExpanded=!bankExpanded;
  document.querySelector('#bank-options').classList.toggle('expanded',bankExpanded);
  target.setAttribute('aria-expanded',String(bankExpanded));break;
 case 'reset-bank':resetBank();render();break;
 case 'theme':setPref('theme',document.documentElement.dataset.theme==='dark'?'light':'dark');applyTheme();render();break;
 case 'menu':{
  menu=!menu;
  const drawer=document.querySelector('.sidebar');
  drawer.classList.toggle('open',menu);
  document.body.classList.toggle('drawer-open',menu);
  document.querySelectorAll('[aria-controls="navigation"]').forEach(x=>x.setAttribute('aria-expanded',String(menu)));
  if(menu){
   const shade=document.createElement('button');shade.className='scrim';shade.dataset.action='menu';shade.setAttribute('aria-label','Close navigation');
   drawer.after(shade);drawer.querySelector('.drawer-close').focus();
  }else{document.querySelector('.scrim')?.remove();document.querySelector('.mobile-menu').focus();}
  break;
 }
 case 'page':listPage=Math.max(0,listPage+Number(args[0]));renderList();document.querySelector('#management-toolbar').scrollIntoView();break;
 case 'go':go(args[0]);break;
 case 'account':go('settings');break;
 case 'close':closeModal();break;
 case 'chapter-branch':chapterBranch=args[0]==='all'?'':args[0];render();window.scrollTo(0,0);break;
 case 'chapter-group':{const key=decodeURIComponent(args[0]),g=chapterGroups(chapterYear).find(x=>x.key===key);if(g)configure(g.questions,g.parts.filter(Boolean).join(' · ')+(g.year?' · '+g.year:''),args[1]);break;}
 case 'manage-select':for(const q of matching())managedSelection.add(q.id);renderList();break;
 case 'manage-clear':managedSelection.clear();renderList();break;
 case 'manage-edit':{
  if(!managedSelection.size)break;
  openModal('Edit selected labels',`<form id="manage-label-form" class="stack"><p class="muted">Update ${managedSelection.size} questions. Leave any field blank to keep its existing value.</p>
  <div class="form-grid">${[['exam','Exam'],['year','Year'],['tier','Tier / Paper'],['date','Date (YYYY-MM-DD)'],['shift','Shift'],['subject','Subject'],['chapter','Chapter']].map(([k,l])=>`<label class="field"><span>${l}</span><input name="${k}"></label>`).join('')}</div>
  <label class="check-line"><input type="checkbox" name="verified"> Mark labels verified</label><button class="btn primary">Save labels</button></form>`);break;
 }
 case 'manage-delete':
  if(managedSelection.size)openModal('Delete selected questions?',`<p>Delete ${managedSelection.size} questions from future tests? Existing results remain available.</p><div class="card-actions">${btn('Cancel','close')} ${btn('Delete questions','confirm-manage-delete','danger')}</div>`);break;
 case 'confirm-manage-delete':
  for(const q of state.questions)if(managedSelection.has(q.id)){q.deleted=true;q.updated_at=stamp();}
  managedSelection.clear();persist();closeModal();render();toast('Questions deleted.');break;
 case 'export-questions':download('testbank-questions.json',JSON.stringify(questions(),null,2),'application/json');break;
 case 'import':importModal();break;
 case 'add':addModal();break;
 case 'template':download('testbank-import-template.csv','exam,year,tier,date,shift,subject,chapter,prompt,option_a,option_b,option_c,option_d,correct,explanation\nSSC CGL,2025,Tier-I,2025-09-01,1,Quantitative Aptitude,Percentage,What is 10% of 50?,5,10,15,20,A,Multiply 50 by 0.1.\n','text/csv');break;
 case 'validate':showPreview();break;
 case 'preview-page':if(preview){previewPage=Math.max(0,Math.min(Math.ceil(preview.valid.length/25)-1,previewPage+Number(args[0])));displayPreview();}break;
 case 'commit-import':
  if(!preview?.valid.length)break;
  if(preview.valid.some(q=>!q.exam.trim()||!q.subject.trim()||!q.chapter.trim()||!q.prompt.trim()||q.options.some(o=>!o.trim())||new Set(q.options.map(o=>o.toLowerCase())).size!==4)){toast('Each question needs labels, a prompt and four distinct options.');break;}
  {const seen=new Set(allQuestions().map(signature));for(const q of preview.valid){const k=signature(q);if(seen.has(k)){toast('Duplicate labels or questions in preview. Edit the labels and try again.');return;}seen.add(k);}}
  {const outside=targetExam()&&preview.valid.some(q=>examKey(q.exam)!==examKey(targetExam()));
  state.questions.push(...preview.valid);
  if(!persist()){state.questions.splice(-preview.valid.length);return;}
  resetBank();toast('Imported '+preview.valid.length+' questions.'+(outside?' Switch target exam to view other exams.':''));closeModal();go('management');break;}
 case 'build-full':fullBuilder();break;
 case 'reset-pyq':pyqFilters={exam:'',year:'',tier:'',dateShift:'',subject:''};render();break;
 case 'pyq-details':pyqDetails(args[0],args[1]);break;
 case 'pyq-retry':pyqDetails(args[0],args[1],true);break;
 case 'pyq-start':{
  const g=pyqList(args[0])[Number(args[1])];if(g)configure(g.questions,paperTitle(g),args[2],{minutes:args[0]==='full'?60:15});break;
 }
 case 'group':{
  const g=groupQuestions(questions(),args[0])[Number(args[1])];if(g)configure(g.questions,g.parts.filter(Boolean).join(' · '),args[2]);break;}
 case 'notebook-tab':notebookTab=args[0];render();break;
 case 'notebook-practice':{
  const rows=notebook(attempts(),questions()).filter(r=>notebookTab==='wrong'?r.wrong:notebookTab==='blank'?r.blank:notebookTab==='bookmarked'?r.q.bookmarked:notebookTab==='slow'?r.slow:r.wrong>=2);
  configure(rows.map(r=>r.q),'Revision · '+notebookTab,'practice');break;
 }
 case 'bookmark':{
  const q=questions().find(x=>x.id===args[0]);if(!q){toast('This question is no longer in the bank.');break;}
  q.bookmarked=!q.bookmarked;q.updated_at=stamp();persist();render();toast(q.bookmarked?'Bookmarked.':'Bookmark removed.');break;
 }
 case 'retry':{
  const a=attempts().find(x=>x.id===activeId);if(!a)break;
  const qs=a.questions.filter((q,i)=>args[0]==='full'||(args[0]==='wrong'&&a.answers[i]!=null&&a.answers[i]!==q.correct)||(args[0]==='blank'&&a.answers[i]==null));
  configure(qs,'Retry · '+a.title,args[0]==='full'?a.mode:'practice');break;
 }
 case 'language':setPref('lang',prefs().lang==='hi'?'en':'hi');render();break;
 case 'section-next':{
  openModal('Finish this section?',`<p>You cannot return to this section after continuing.</p><div class="card-actions">${btn('Cancel','close')} ${btn('Continue','confirm-section','primary')}</div>`);break;
 }
 case 'confirm-section':{
  const a=attempts().find(x=>x.id===activeId);if(!a)break;flushTiming();const previous=a.sectionIndex;advanceClock(a);
  if(a.sectionIndex!==previous&&a.status==='active'){persist();closeModal();render();break;}
  if(a.status==='completed'){finish(a);break;}if(nextSection(a)){persist();closeModal();render();}break;
 }
 case 'fullscreen':try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else toast('Full screen is unavailable on this device.');target.textContent=document.fullscreenElement?'Exit full screen':'Full screen';}catch{toast('Full screen is unavailable on this device.');}break;
 case 'resume':go('assessment/'+args[0]);break;
 case 'review':go('review/'+args[0]);break;
 case 'answer':updateAttempt(a=>{a.answers[a.index]=Number(args[0]);});break;
 case 'prev':updateAttempt(a=>{a.index=Math.max(0,a.index-1);});break;
 case 'next':updateAttempt(a=>{a.index=Math.min(a.questions.length-1,a.index+1);});break;
 case 'palette':{
  const a=attempts().find(x=>x.id===activeId);
  if(a){openModal('Question palette',`<div class="palette">${palette(a)}</div>`);revealCurrent();}
  break;
 }
 case 'jump':{
  closeModal();
  updateAttempt(a=>{
   const index=Number(args[0]),section=a.sections?.[a.sectionIndex];
   if(index>=(section?.start??0)&&index<=(section?.end??a.questions.length-1))a.index=index;
  });break;
 }
 case 'clear-answer':updateAttempt(a=>{a.answers[a.index]=null;});break;
 case 'unmark':updateAttempt(a=>{a.marked[a.index]=false;});break;
 case 'mark-next':updateAttempt(a=>{a.marked[a.index]=true;const end=a.sections?.[a.sectionIndex]?.end??a.questions.length-1;a.index=Math.min(end,a.index+1);});break;
 case 'submit':{
  const a=attempts().find(x=>x.id===activeId);if(a)openModal('Submit test?',`<p>${scoreAttempt(a).blank} questions are unanswered.</p><div class="card-actions">${btn('Keep working','close')} ${btn('Submit now','finish','primary')}</div>`);break;}
 case 'finish':{const a=attempts().find(x=>x.id===activeId);if(a)finish(a);break;}
 case 'edit-q':addModal(questions().find(q=>q.id===args[0]));break;
 case 'delete-q':deleteItem('q',args[0]);break;
 case 'delete-a':deleteItem('a',args[0]);break;
 case 'confirm-delete':{
  const item=(args[0]==='q'?state.questions:state.attempts).find(x=>x.id===args[1]);if(item){item.deleted=true;item.updated_at=stamp();persist();}closeModal();render();toast('Deleted.');break;}
 case 'remove-demo':
  openModal('Remove demo questions?',`<p>Your imported questions will be kept. Existing test attempts remain available.</p><div class="card-actions">${btn('Cancel','close')} ${btn('Remove demos','confirm-demo','danger')}</div>`);break;
 case 'confirm-demo':{const ids=new Set(questions().filter(q=>q.demo).map(q=>q.id));state.questions=state.questions.filter(q=>!ids.has(q.id));}persist();closeModal();render();toast('Demo questions removed.');break;
 case 'reset':openModal('Reset local workspace?',`<p>This permanently clears this device’s local questions and attempts. Export a backup first if needed. Cloud data is retained.</p><div class="card-actions">${btn('Cancel','close')} ${btn('Reset local data','confirm-reset','danger')}</div>`);break;
 case 'confirm-reset':state={questions:demoQuestions(),attempts:[],name:'My workspace'};resetBank();pyqFilters={};chapterYear='';chapterBranch='';persist();closeModal();go('dashboard');toast('Local workspace reset.');break;
 case 'export':download('testbank-backup.json',JSON.stringify(state,null,2),'application/json');break;
 case 'sync':{
  if(syncBusy)break;
  const user=cloud.currentUser();
  if(!user)throw Error('Sign in to sync.');
  if(state.accountId&&state.accountId!==user.id)throw Error('This workspace is linked to another account. Export and reset the local workspace first.');
  state.accountId=user.id;persist();
  syncBusy=true;target.disabled=true;target.textContent='Syncing…';
  try{
   const q=await cloud.syncCollection('tb_questions',state.questions);state.questions=q;persist();
   const a=await cloud.syncCollection('tb_attempts',state.attempts.filter(x=>x.status==='completed'||x.deleted));state.attempts=[...state.attempts.filter(x=>x.status==='active'&&!x.deleted),...a];persist();toast('Sync complete.');
  }finally{syncBusy=false;render();}break;}
 case 'signout':await cloud.signOut();render();toast('Signed out. Local data remains on this device.');break;
 case 'install':if(installPrompt){await installPrompt.prompt();installPrompt=null;}else toast('Use your browser’s Install or Add to Home Screen menu.');break;
 }
 }catch(err){toast(err.message||'Something went wrong.');}
});
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.dataset.previewKey&&preview?.valid[t.dataset.previewIndex]){
  const q=preview.valid[t.dataset.previewIndex], k=t.dataset.previewKey;
  if(k==='verified'){q.classificationReview=!t.checked;return;}
  if(k.startsWith('option_'))q.options[Number(k.slice(7))]=t.value.trim();
  else q[k]=k==='correct'?Number(t.value):t.value.trim();
  return;
 }
 if(t.id==='search'){managedSelection.clear();filters.search=t.value;listPage=0;renderList();}
 if(t.id==='import-data'){importText=t.value;preview=null;document.querySelector('#preview').innerHTML='';}
});
document.addEventListener('change',async e=>{
 const t=e.target;
 if(t.id==='pyq-scope'){sectionScope=t.value;render();return;}
 if(t.id==='review-only'){managedSelection.clear();reviewOnly=t.checked;listPage=0;render();return;}
 if(t.dataset?.managePick){if(t.checked)managedSelection.add(t.dataset.managePick);else managedSelection.delete(t.dataset.managePick);managementToolbar();return;}
 if(t.id==='target-exam'){
  flushTiming();setPref('targetExam',t.value);
  pyqFilters={exam:'',year:'',tier:'',dateShift:'',subject:''};
  resetBank();chapterYear='';chapterBranch='';
  closeModal();
  if(route==='assessment'||route==='review')go('dashboard');else render();
  return;
 }
 if(['pyq-year','pyq-tier','pyq-date','pyq-subject'].includes(t.id)){
  const key={'pyq-year':'year','pyq-tier':'tier','pyq-date':'dateShift','pyq-subject':'subject'}[t.id];
  pyqFilters[key]=t.value;
  if(key==='year'){pyqFilters.tier='';pyqFilters.dateShift='';pyqFilters.subject='';}
  if(key==='tier'){pyqFilters.dateShift='';pyqFilters.subject='';}
  render();return;
 }
 if(t.id==='chapter-year'){chapterYear=t.value;render();return;}
 if(t.id==='full-exam'){
  const years=unique('year',questions().filter(q=>q.exam===t.value)).sort().reverse();
  const yearSelect=document.querySelector('#full-year');yearSelect.innerHTML=`<option value="">All years</option>${years.map(y=>`<option value="${esc(y)}">${esc(y)}</option>`).join('')}`;
  renderQuotas(t.value,'');return;
 }
 if(t.id==='full-year'){renderQuotas(document.querySelector('#full-exam').value,t.value);return;}
 if(t.name==='mode'&&t.form?.id==='test-form'){
  const timed=t.value==='exam', fields=t.form.querySelector('.exam-settings');
  fields.hidden=!timed;
  for(const input of fields.querySelectorAll('input,select'))input.disabled=!timed;
  t.form.elements.minutes.disabled=!timed||Number(t.form.elements.sectionMinutes.value)>0;
  return;
 }
 if(t.name==='sectionMinutes'&&t.form?.id==='test-form'){t.form.elements.minutes.disabled=Number(t.value)>0;return;}
 if(t.id==='preset'){
  const form=t.closest('form'), presets={cgl:[60,2,0.5,15],chsl:[60,2,0.5,15],gd:[60,2,0.25,15]};
  const v=presets[t.value];if(!v){form.elements.sectionMinutes.value=0;form.elements.minutes.disabled=false;return;}
  if(v){for(const [k,n] of Object.entries({minutes:v[0],positive:v[1],negative:v[2],sectionMinutes:v[3]}))form.elements[k].value=n;form.elements.mode.value='exam';form.elements.minutes.disabled=v[3]>0;}return;
 }
 if(['exam','year','subject','chapter'].includes(t.id)){managedSelection.clear();filters[t.id]=t.value;listPage=0;render();return;}
 if(t.id==='import-format'){importFormat=t.value;preview=null;document.querySelector('#preview').innerHTML='';document.querySelector('#text-metadata').hidden=importFormat!=='text';}
 if(t.id?.startsWith('meta-')){preview=null;document.querySelector('#preview').innerHTML='';}
 if(t.id==='import-file'&&t.files[0]){
  const file=t.files[0];
  if(file.size>5*1024*1024){toast('File must be under 5 MB.');return;}
  try{
   if(file.name.toLowerCase().endsWith('.pdf')){
    toast('Extracting PDF text…');
    const {extractPDF}=await import('./pdf.js');importText=await extractPDF(file);importFormat='text';
    if(!importText.trim())throw Error('No selectable text found. Scanned PDFs require OCR first.');
   }else{importText=await file.text();importFormat=file.name.toLowerCase().endsWith('.json')?'json':'csv';}
   document.querySelector('#text-metadata').hidden=importFormat!=='text';
   document.querySelector('#import-data').value=importText;document.querySelector('#import-format').value=importFormat;
   preview=null;document.querySelector('#preview').innerHTML='';if(importFormat!=='text')showPreview();
  }catch(err){toast(err.message);}
 }
});
document.addEventListener('submit',async e=>{
const form=e.target;if(!['test-form','add-form','auth-form','prefs-form','full-form','manage-label-form'].includes(form.id))return;
 e.preventDefault();const fd=new FormData(form);
 try{
 if(form.id==='manage-label-form'){
  const changes=Object.fromEntries([...fd].filter(([k,v])=>k!=='verified'&&String(v).trim()).map(([k,v])=>[k,String(v).trim()]));
  if(!Object.keys(changes).length&&!fd.has('verified'))throw Error('Enter a label or mark labels verified.');
  const updates=questions().filter(q=>managedSelection.has(q.id)).map(q=>({...q,...changes,...(fd.has('verified')?{classificationReview:false}:{}),updated_at:stamp()}));
  const others=new Set(allQuestions().filter(q=>!managedSelection.has(q.id)).map(signature));
  for(const q of updates){const key=signature(q);if(others.has(key))throw Error('These labels would create duplicate questions in a paper.');others.add(key);}
  const byId=new Map(updates.map(q=>[q.id,q]));state.questions=state.questions.map(q=>byId.get(q.id)||q);
  managedSelection.clear();persist();closeModal();render();toast('Question labels updated.');return;
 }
 if(form.id==='full-form'){
  const quotas=[...form.querySelectorAll('[data-subject]')].map(input=>({subject:input.dataset.subject,count:Number(input.value)}));
  const year=fd.get('year'),pool=questions().filter(q=>q.exam===fd.get('exam')&&(!year||questionYear(q)===year));
  const result=buildFullTest(pool,fd.get('exam'),quotas);
  if(result.error)throw Error(result.error);
  configure(result.questions,'Full test · '+fd.get('exam')+(year?' · '+year:''),'exam',{minutes:60});return;
 }
 if(form.id==='prefs-form'){setPref('goal',Number(fd.get('goal')));setPref('lang',fd.get('lang'));setPref('theme',fd.get('theme')||'dark');applyTheme();toast('Preferences saved.');return;}
 if(form.id==='test-form'){
  let qs=[...modal.questions];
  if(fd.has('shuffle'))for(let i=qs.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[qs[i],qs[j]]=[qs[j],qs[i]];}
  const a=makeAttempt(qs,{title:fd.get('title').trim(),mode:fd.get('mode'),minutes:Number(fd.get('minutes')),positive:Number(fd.get('positive')),negative:Number(fd.get('negative')),sectionMinutes:Number(fd.get('sectionMinutes'))});
  state.attempts.push(a);if(!persist()){state.attempts.pop();return;}go('assessment/'+a.id);
 }else if(form.id==='add-form'){
  const editId=modal?.editId;
  const r=validateImport(JSON.stringify([Object.fromEntries(fd)]),'json',allQuestions().filter(q=>q.id!==editId));
  if(!r.valid.length)throw Error(r.errors[0]);
  const previous=state.questions;
  state.questions=editId?previous.map(q=>q.id===editId?{...q,...r.valid[0],hi:r.valid[0].hi,id:editId}:q):[...previous,r.valid[0]];
  if(!persist()){state.questions=previous;return;}
  if(!editId)resetBank();closeModal();go('management');toast('Question saved.');
 }else{
  const submitter=e.submitter; if(submitter)submitter.disabled=true;
  try{
   const u=await cloud.signIn(fd.get('email'),fd.get('password'),submitter?.value==='signup');
   render();toast(u?'Signed in. Use Sync now to combine your workspace.':'Check your email to confirm your account, then sign in.');
  }finally{if(submitter)submitter.disabled=false;}
 }
 }catch(err){toast(err.message||'Request failed.');}
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(modal)closeModal();else if(menu)document.querySelector('[data-action="menu"]')?.click();}
 if(menu&&e.key==='Tab'){
  const links=document.querySelectorAll('.sidebar a,.sidebar button');
  if(e.shiftKey&&document.activeElement===links[0]){e.preventDefault();links[links.length-1].focus();}
  else if(!e.shiftKey&&document.activeElement===links[links.length-1]){e.preventDefault();links[0].focus();}
 }
 if(modal&&e.key==='Tab'){
  const all=[...overlay.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea,a[href]')].filter(x=>x.getClientRects().length);
  if(!all.length)return;
  if(e.shiftKey&&document.activeElement===all[0]){e.preventDefault();all.at(-1).focus();}
  else if(!e.shiftKey&&document.activeElement===all.at(-1)){e.preventDefault();all[0].focus();}
 }
});
function flushTiming(save=true){
 if(!timing)return;
 const t=timing;timing=null;
 const a=state.attempts.find(x=>x.id===t.id);
 if(!a)return;
 const delta=Math.max(0,Math.min(Date.now(),t.until||Infinity)-t.at);
 if(delta){a.times||=Array(a.questions.length).fill(0);a.times[t.index]=(a.times[t.index]||0)+delta;a.updated_at=stamp();if(save)persist();}
}
function beginTiming(){
 const a=attempts().find(x=>x.id===activeId&&x.status==='active');
 if(route==='assessment'&&a&&!document.hidden){timing={id:a.id,index:a.index,at:Date.now(),until:a.deadline};lastCheckpoint=Date.now();}
}
function expire(){
 const due=allAttempts().some(a=>a.status==='active'&&a.deadline&&Date.now()>=a.deadline);
 if(!due)return false;
 flushTiming();let changed=false;
 for(const a of allAttempts().filter(a=>a.status==='active'))if(advanceClock(a))changed=true;
 if(changed)persist();return changed;
}
window.addEventListener('hashchange',()=>{closeModal();listPage=0;expire();render();window.scrollTo(0,0);});
setInterval(()=>{
 if(expire()){
  const a=attempts().find(x=>x.id===activeId);
  if(route==='assessment'&&a?.status==='completed'){closeModal();go('review/'+activeId);}
  else if(route==='assessment'||route==='history'||route==='dashboard'){closeModal();render();}
 }
 if(timing&&Date.now()-lastCheckpoint>=5000){flushTiming();beginTiming();}
 if(route==='assessment'){
  const a=attempts().find(x=>x.id===activeId), t=document.querySelector('#timer b');
  if(a?.deadline&&t)t.textContent=timeLeft(a.deadline);
 }
},1000);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){flushTiming();return;}
 if(expire()){
  if(route==='assessment'&&attempts().find(a=>a.id===activeId)?.status==='completed')go('review/'+activeId);else render();
 }else beginTiming();
});
window.addEventListener('pagehide',flushTiming);
applyTheme();
if(typeof matchMedia==='function')matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',applyTheme);
expire();render();
if('serviceWorker' in navigator && location.protocol!=='file:')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(console.warn));
