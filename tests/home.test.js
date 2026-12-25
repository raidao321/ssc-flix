import test from 'node:test';
import assert from 'node:assert/strict';
import * as portal from '../src/portal.js';

function makePaper(exam,year,date,shift){
 return ['Maths','Reasoning','English','General Awareness'].map((subject,i)=>({
  id:`${exam}-${date}-${shift}-${i}`,exam,year,date,shift,tier:'Tier I',kind:'PYQ',
  subject,chapter:subject+' Ch 1',prompt:`${exam} ${subject} prompt ${i}`,
  options:['A','B','C','D'],correct:0,
  ...(i===0?{hi:{prompt:'हिन्दी प्रश्न',options:['क','ख','ग','घ']}}:{})
 }));
}

test('homePage renders editorial hero, 3-col exam cards, FAQ, live stats, and 4-col footer without test cards or fake labels',()=>{
 const cgl=makePaper('SSC CGL','2025','2025-09-10','Shift 1');
 const gd=makePaper('SSC GD','2025','2025-02-04','Shift 1');
 const allQs=[...cgl,...gd];
 const done=[{
  id:'att-1',title:'SSC CGL 2025',status:'completed',mode:'exam',
  positive:2,negative:0.5,started:100,completed:200,
  questions:cgl,answers:[0,1,0,null]
 }];
 const ui={tab:'full',status:'all',year:'',subject:'',gain:2,loss:0.5};
 const html=portal.homePage({
  exam:'',allQs,qs:allQs,done,allDone:done,ui,prog:{streak:3},showAllExams:false
 });
 // Hero without Your Preparation card, with Explore Exams primary and Attempt a Free Mock outlined
 assert.match(html,/Mock Tests for SSC Exams/);
 assert.match(html,/class="primary" data-action="scroll-exams"[^>]*>Explore Exams /);
 assert.match(html,/class="hero-outline" data-action="attempt-free-mock"[^>]*>Attempt a Free Mock</);
 assert.doesNotMatch(html,/EXAM WORKSPACE|Choose an exam|Browse Tests|Your Preparation|prep-card|prep-scope|prep-badge|home-hero-grid/);
 assert.match(html,/2 papers/);
 assert.match(html,/Detailed solutions/);
 assert.match(html,/English \+ Hindi/);
 // Exam cards contain only real exams present in bank with pure typographic layout (no icons)
 assert.match(html,/Choose your exam/);
 assert.match(html,/SSC CGL/);
 assert.match(html,/SSC GD/);
 assert.match(html,/Combined Graduate Level · Tier I · Tier II/);
 assert.match(html,/class="exam-card-title"/);
 assert.match(html,/Explore /);
 assert.match(html,/1 paper/);
 assert.match(html,/4 questions/);
 assert.doesNotMatch(html,/SSC MTS|SSC CHSL|exam-series|exam-card-foot|exam-icon|exam-card-id|TIER I/);
 // Full-bleed stats & footer bands
 assert.match(html,/class="home-stats-band"/);
 assert.match(html,/class="site-footer-band"/);
 // No Featured Tests or Newly Added Tests section on Home
 assert.doesNotMatch(html,/Featured Tests|Newly Added Tests|featured-grid/);
 // Zero fake marketing badges, third-party names or ranks (allow only requested "Attempt a Free Mock" label)
 const htmlWithoutFreeMockBtn=html.replace(/Attempt a Free Mock|attempt-free-mock/g,'');
 assert.doesNotMatch(htmlWithoutFreeMockBtn,/\bFREE\b|\bPREMIUM\b|\bRANK\b|\bK attempts\b|MockTestZone|no login/i);
 assert.doesNotMatch(html,/#\d{1,5}(?![0-9a-f])/i);
 // FAQ accordion
 assert.match(html,/Frequently asked questions/);
 assert.match(html,/class="faq-item"/);
 assert.match(html,/Can I pause a test and resume it later\?/);
 // Centered live 3-stat strip
 assert.match(html,/<b>2<\/b><span>papers in bank<\/span>/);
 assert.match(html,/<b>1<\/b><span>test completed<\/span>/);
 assert.match(html,/<b>3<\/b><span>questions answered<\/span>/);
 // Footer Platform, Exams & Support columns
 assert.match(html,/Platform/);
 assert.match(html,/<h4>Exams<\/h4>/);
 assert.match(html,/Support/);
 assert.match(html,/Help &amp; Support/);
 assert.match(html,/Mistake Notebook/);
});

test('Home navigation, exam card selection, footer exam and tab links work end to end',async()=>{
 const cgl=makePaper('SSC CGL','2025','2025-09-10','Shift 1');
 const gd=makePaper('SSC GD','2025','2025-02-04','Shift 1');
 const questions=[...cgl,...gd];
 const storage=new Map();
 globalThis.sessionStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 sessionStorage.setItem('testbank.private.session',JSON.stringify({
  access:'test-token',user:{id:'owner-home',email:'home@example.com'},expires:Date.now()+100000
 }));
 globalThis.fetch=async(url)=>{
  const {pathname}=new URL(url);
  if(pathname.endsWith('rpc/tb_is_owner'))return Response.json(true);
  if(pathname.endsWith('rpc/tb_question_catalog'))return Response.json(questions.map(q=>[q.id,'2026-01-01',false,q]));
  return Response.json([]);
 };
 const handlers={},win={},store=new Map(),elements=new Map();
 function element(id){
  if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',hidden:false,classList:{add(){},remove(){},toggle(){}},setAttribute(){},removeAttribute(){},querySelector(){return {focus(){}};}});
  return elements.get(id);
 }
 globalThis.localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 globalThis.document={hidden:false,body:element('body'),querySelector:element,querySelectorAll:()=>[],addEventListener:(k,f)=>handlers[k]=f};
 globalThis.window={addEventListener:(k,f)=>win[k]=f,scrollTo(){}};
 let hash='';globalThis.location={get hash(){return hash;},set hash(v){hash=v?'#'+String(v).replace(/^#/,''):'';},protocol:'http:'};
 const interval=globalThis.setInterval;globalThis.setInterval=()=>0;
 try{
  await import('../src/app.js?home-test');
  const appHtml=()=>element('#app').innerHTML;
  const click=async action=>handlers.click({target:{closest:sel=>sel==='.profile-menu-wrap'?null:{dataset:{action}}}});
  // Default route is Home with Home nav active, no Your Preparation card, Explore Exams & Attempt a Free Mock visible
  let scrolledExams=false;
  element('#home-exams').scrollIntoView=()=>{scrolledExams=true;};
  assert.match(appHtml(),/class="on"[^>]*data-action="go:home"/);
  assert.doesNotMatch(appHtml(),/Your Preparation|Featured Tests|Newly Added Tests|exam-icon/);
  assert.match(appHtml(),/data-action="scroll-exams"[^>]*>Explore Exams /);
  assert.match(appHtml(),/Attempt a Free Mock/);
  assert.match(appHtml(),/Frequently asked questions/);
  assert.match(appHtml(),/papers in bank/);

  // Clicking Explore Exams scrolls smoothly down to #home-exams without leaving Home
  await click('scroll-exams');
  assert.equal(scrolledExams,true);
  assert.equal(location.hash,'');

  // Clicking Attempt a Free Mock opens the quick setup modal for the first available full-length paper
  await click('attempt-free-mock');
  const overlayHtml=()=>element('#overlay').innerHTML;
  assert.match(overlayHtml(),/Test settings/);
  assert.match(overlayHtml(),/SSC CGL/);
  assert.match(overlayHtml(),/Start test/);
  await click('close-modal');

  // Clicking Explore on SSC GD scopes globally and opens Tests
  await click('pick-exam:SSC GD');win.hashchange();
  assert.equal(JSON.parse(store.get('testbank.preferences.owner-home')).targetExam,'SSC GD');
  assert.equal(location.hash,'#tests');
  assert.match(appHtml(),/class="on"[^>]*data-action="go:tests"/);
  assert.match(appHtml(),/SSC GD/);

  // Clicking footer Sectional link navigates to Tests -> Sectional tab
  location.hash='#home';win.hashchange();
  await click('home-tab:sectional');win.hashchange();
  assert.equal(location.hash,'#tests');
  assert.match(appHtml(),/data-action="tab:sectional"[^>]*aria-pressed="true"/);

  // Scoped exam with zero matching questions still shows exam cards, FAQ, live stats, and Attempt a Free Mock falls back to bank
  await handlers.change({target:{id:'target-exam',value:'SSC MTS'}});
  location.hash='#home';win.hashchange();
  assert.match(appHtml(),/Choose your exam/);
  assert.match(appHtml(),/SSC CGL/);
  assert.match(appHtml(),/<b>2<\/b><span>papers in bank<\/span>/);
  await click('attempt-free-mock');
  assert.match(overlayHtml(),/Test settings/);
  assert.match(overlayHtml(),/SSC CGL|SSC GD/);
 }finally{globalThis.setInterval=interval;}
});
