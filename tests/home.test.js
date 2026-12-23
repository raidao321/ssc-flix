import test from 'node:test';
import assert from 'node:assert/strict';
import * as portal from '../src/portal.js';
import {demoQuestions} from '../src/core.js';

function makePaper(exam,year,date,shift){
 return ['Maths','Reasoning','English','General Awareness'].map((subject,i)=>({
  id:`${exam}-${date}-${shift}-${i}`,exam,year,date,shift,tier:'Tier I',kind:'PYQ',
  subject,chapter:subject+' Ch 1',prompt:`${exam} ${subject} prompt ${i}`,
  options:['A','B','C','D'],correct:0,
  ...(i===0?{hi:{prompt:'हिन्दी प्रश्न',options:['क','ख','ग','घ']}}:{})
 }));
}

test('homePage renders real exam cards, real preparation metrics, real featured tests, and footer without fake labels',()=>{
 const cgl=makePaper('SSC CGL','2025','2025-09-10','Shift 1');
 const gd=makePaper('SSC GD','2025','2025-02-04','Shift 1');
 const allQs=[...cgl,...gd];
 const done=[{
  id:'att-1',title:'SSC CGL 2025',status:'completed',mode:'exam',
  positive:2,negative:0.5,started:100,completed:200,
  questions:cgl,answers:[0,1,0,null]
 }];
 const ui={tab:'full',status:'all',year:'',subject:'',gain:2,loss:0.5};
 const featured=portal.featuredTests(allQs,ui,'',{done,live:[]});
 assert.equal(featured.length,4);
 assert.equal(featured[0].kindLabel,'full');
 assert.equal(featured[1].kindLabel,'full');
 assert.equal(featured[2].kindLabel,'sectional');
 const html=portal.homePage({
  exam:'',allQs,qs:allQs,done,live:[],ui,prog:{streak:3},featured,showAllExams:false
 });
 // Hero & Your Preparation real metrics
 assert.match(html,/Prepare Smarter\./);
 assert.match(html,/Your Preparation/);
 assert.match(html,/38%/); // 3 of 8 unique questions attempted
 assert.match(html,/<b>1<\/b><small>Tests<\/small>/);
 assert.match(html,/<b>67%<\/b><small>Accuracy<\/small>/); // 2 correct / 3 answered
 assert.match(html,/<b>3d<\/b><small>Streak<\/small>/);
 // Exam cards contain only real exams present in bank
 assert.match(html,/SSC CGL/);
 assert.match(html,/SSC GD/);
 assert.doesNotMatch(html,/SSC MTS|SSC CHSL/);
 // Zero fake marketing badges or ranks
 assert.doesNotMatch(html,/\bFREE\b|\bPREMIUM\b|\bRANK\b|\bK attempts\b/i);
 assert.doesNotMatch(html,/#\d{1,5}(?![0-9a-f])/i);
 // Featured cards show EN / HI and real button actions
 assert.match(html,/EN \/ HI/);
 assert.match(html,/View Result/);
 assert.match(html,/Start Test/);
 // Footer Product & Support links
 assert.match(html,/Product/);
 assert.match(html,/Support/);
 assert.match(html,/Help &amp; Support/);
 assert.match(html,/Mistake Notebook/);
});

test('Home navigation, exam card selection, featured modal, and footer tab links work end to end',async()=>{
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
  if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',hidden:false,classList:{add(){},remove(){},toggle(){}},setAttribute(){},querySelector(){return {focus(){}};}});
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
  // Default route is Home with Home nav active
  assert.match(appHtml(),/class="on"[^>]*data-action="go:home"/);
  assert.match(appHtml(),/Your Preparation/);
  assert.match(appHtml(),/Featured Tests/);

  // Clicking Start Test on featured card opens Test settings modal
  await click('start-featured:0');
  assert.match(element('#overlay').innerHTML,/Test settings/);
  await click('close');

  // Clicking Explore Exam on SSC GD scopes globally and opens Tests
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

  // Scoped exam with zero matching questions renders clean Home empty state
  await handlers.change({target:{id:'target-exam',value:'SSC MTS'}});
  location.hash='#home';win.hashchange();
  assert.match(appHtml(),/No tests available for SSC MTS/);
  assert.match(appHtml(),/Show All Exams/);
 }finally{globalThis.setInterval=interval;}
});
