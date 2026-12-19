import test from 'node:test';
import assert from 'node:assert/strict';
import {addEdition,readEdition,untouched,publicPath} from '../src/published.js';
import {publicQuestions,syncCollection} from '../src/cloud.js';
import {catalogue} from '../src/portal.js';

const sample=Array.from({length:475},(_,i)=>({
 id:crypto.randomUUID(),exam:'SSC CHSL',subject:'Maths',year:'2025',tier:'Tier 1',chapter:'Algebra',
 date:'2025-11-'+String(1+Math.floor(i/25)).padStart(2,'0'),shift:'1',num:51+i%25,page:i+1,
 prompt:'Test '+i,options:['A','B','C','D'],correct:0,explanation:'',user_id:'private'
}));
test('anonymous requests use only the published table and a publishable key',async t=>{
 t.mock.method(globalThis,'fetch',async(url,init)=>{
  assert.equal(new URL(url).pathname,'/rest/v1/tb_published_questions');
  assert.ok(init.headers.apikey);assert.equal(init.headers.Authorization,undefined);
  assert.equal(init.method,'GET');
  return new Response(JSON.stringify(sample));
 });
 const rows=await publicQuestions();
 assert.equal(rows.length,475);assert.equal(rows[0].user_id,undefined);
 assert.ok(rows.every(untouched));
 assert.equal(catalogue(rows,{tab:'papers',subject:'Maths'},'SSC CHSL').list.length,19);
 assert.ok(!publicPath.includes('user_id'));
});
test('rejects partial or malformed responses before saving a local edition',()=>{
 assert.throws(()=>readEdition(sample.slice(1)));
 assert.throws(()=>readEdition([...sample.slice(0,-1),sample[0]]));
 assert.throws(()=>readEdition([{...sample[0],correct:9},...sample.slice(1)]));
});
test('guest setup preserves private copies, prior choices and bookmarks',()=>{
 const rows=readEdition(sample);
 const state=addEdition({questions:[],attempts:[]},rows);
 assert.equal(state.prefs.targetExam,'SSC CHSL');
 const old={...rows[0],bookmarked:true,prompt:'Edited'},deleted={...rows[1],deleted:true};
 const local=addEdition({questions:[old,deleted],attempts:[],prefs:{targetExam:'SSC GD'}},rows);
 assert.equal(local.questions.length,475);assert.equal(local.questions[0],old);
 assert.equal(local.questions[1],deleted);assert.equal(local.prefs.targetExam,'SSC GD');
 assert.equal(addEdition(local,rows).questions.length,475);
});
test('legacy HTML scans keep their local IDs and share a paper with newly added questions',()=>{
 const rows=readEdition(sample);
 const local=addEdition({questions:[{...rows[0],id:'scan',tier:'',hasScan:true}],attempts:[]},rows);
 assert.equal(local.questions.length,475);
 assert.equal(local.questions[0].id,'scan');assert.equal(local.questions[0].tier,'Tier 1');
});
test('optional sync uploads only personal changes, retaining the rest locally',async t=>{
 const session={user:{id:'example'},access:'token',expires:Date.now()+3600000};
 globalThis.localStorage={getItem:()=>JSON.stringify(session)};
 t.after(()=>{delete globalThis.localStorage;});
 const rows=readEdition(sample);
 const sent=[];
 t.mock.method(globalThis,'fetch',async(url,init)=>{
  if(init.method==='GET')return new Response('[]');
  sent.push(...JSON.parse(init.body));return new Response('');
 });
 rows[4]={...rows[4],bookmarked:true,updated_at:'2026-12-19T00:00:00Z'};
 const merged=await syncCollection('tb_questions',rows);
 assert.equal(merged.length,475);assert.equal(sent.length,1);assert.equal(sent[0].id,rows[4].id);
});

const expanded=sample.concat(Array.from({length:242},(_,i)=>({
 ...sample[i],id:crypto.randomUUID(),page:201+Math.floor(i/3),
 date:i<225?'2025-11-'+(22+Math.floor(i/25)):'2025-11-21',num:51+i%25
})));
test('the new download contains 28 complete sections and only the known partial section',async t=>{
 t.mock.method(globalThis,'fetch',async url=>{
  const limit=Number(new URL(url).searchParams.get('limit'));
  return new Response(JSON.stringify(expanded.slice(0,limit)));
 });
 const rows=await publicQuestions();
 assert.equal(rows.length,717);
 const papers=catalogue(rows,{tab:'papers',subject:'Maths'},'SSC CHSL').list;
 assert.equal(papers.filter(r=>r.questions.length===25).length,28);
 assert.deepEqual(papers.filter(r=>r.questions.length!==25).map(r=>[r.date,r.questions.length]),[['2025-11-21',17]]);
 assert.throws(()=>readEdition(expanded.slice(0,-1)));
 assert.throws(()=>readEdition(expanded.map(q=>q.date==='2025-11-21'?{...q,shift:'2'}:q)));
});
test('an offline copy gains 242 questions once and retains history, preferences and local edits',()=>{
 const before=addEdition({questions:[],attempts:[{id:'past'}],prefs:{targetExam:'SSC GD'}},readEdition(sample));
 before.questions[0]={...before.questions[0],bookmarked:true,updated_at:'2026-12-19T01:00:00Z'};
 before.questions[1]={...before.questions[1],deleted:true,updated_at:'2026-12-19T02:00:00Z'};
 const rows=readEdition(expanded);
 const after=addEdition(before,rows);
 assert.notEqual(after.publishedEdition,before.publishedEdition);
 assert.equal(after.publishedEdition,rows[0].edition);
 assert.equal(after.questions.length,717);
 assert.equal(after.questions[0].bookmarked,true);
 assert.equal(after.questions[1].deleted,true);
 assert.equal(after.questions.filter(untouched).length,715);
 assert.equal(after.prefs.targetExam,'SSC GD');
 assert.equal(after.attempts[0].id,'past');
 assert.equal(addEdition(after,rows).questions.length,717);
});

const current=expanded.concat(Array.from({length:237},(_,i)=>({
 ...sample[i],id:crypto.randomUUID(),page:301+Math.floor(i/3),
 date:i<8?'2025-11-21':i>=233?'2025-11-12':'2025-11-0'+(1+Math.floor((i-8)/25)),
 shift:i<8?'1':i>=233?'3':'2',num:51+(i+17)%25
})));
test('the third snapshot completes November 21 and starts November 12 shift 3',async t=>{
 t.mock.method(globalThis,'fetch',async url=>{
  const params=new URL(url).searchParams;
  assert.equal(params.get('order'),'page.asc,num.asc');
  return new Response(JSON.stringify(current.slice(0,Number(params.get('limit')))));
 });
 const rows=await publicQuestions();
 assert.equal(rows.length,954);
 for(const initial of [[],sample,expanded]){
  const previous={questions:initial.length?readEdition(initial):[],attempts:[]};
  const state=addEdition(previous,rows);
  assert.equal(state.publishedEdition,'chsl-maths-2025-v3');
  assert.equal(state.questions.length,954);
  assert.ok(state.questions.every(untouched));
  assert.equal(addEdition(state,rows).questions.length,954);
  const papers=catalogue(state.questions,{tab:'papers',subject:'Maths'},'SSC CHSL').list;
  assert.equal(papers.filter(r=>r.questions.length===25).length,38);
  assert.deepEqual(papers.filter(r=>r.questions.length!==25).map(r=>[r.date,r.questions[0].shift,r.questions.length]),[['2025-11-12','3',4]]);
  assert.deepEqual(papers.find(r=>r.date==='2025-11-21').questions.map(q=>q.num),Array.from({length:25},(_,i)=>51+i));
 }
 assert.throws(()=>readEdition(current.slice(0,-1)));
 assert.throws(()=>readEdition(current.map(q=>q.shift==='3'?{...q,shift:'4'}:q)));
});

const complete=current.concat(Array.from({length:246},(_,i)=>({
 ...sample[i],id:crypto.randomUUID(),page:401+Math.floor(i/3),
 date:i<21?'2025-11-12':'2025-11-1'+Math.floor((i-21)/25),
 shift:i<21?'3':'2',num:51+(i+4)%25
})));
test('guests load both pages, finish the last partial shift and keep local progress',async t=>{
 const ranges=[];
 t.mock.method(globalThis,'fetch',async url=>{
  const params=new URL(url).searchParams;
  const offset=Number(params.get('offset')),limit=Number(params.get('limit'));
  ranges.push([offset,limit]);
  return new Response(JSON.stringify(complete.slice(offset,offset+limit)));
 });
 const rows=await publicQuestions();
 assert.deepEqual(ranges,[[0,1000],[1000,200]]);
 const old=readEdition(current);
 old[953]={...old[953],bookmarked:true};
 const state=addEdition({questions:old,attempts:[{id:'saved'}]},rows);
 assert.equal(state.publishedEdition,'chsl-maths-2025-v4');
 assert.equal(state.questions.length,1200);
 assert.equal(state.questions[953].bookmarked,true);
 assert.equal(state.attempts[0].id,'saved');
 assert.equal(addEdition(state,rows).questions.length,1200);
 const papers=catalogue(state.questions,{tab:'papers',subject:'Maths'},'SSC CHSL').list;
 assert.equal(papers.length,48);
 for(const paper of papers)assert.deepEqual(paper.questions.map(q=>q.num),Array.from({length:25},(_,i)=>51+i));
});
test('a missing or repeated second page cannot replace the offline copy',async t=>{
 let repeat=false;
 t.mock.method(globalThis,'fetch',async url=>{
  const offset=Number(new URL(url).searchParams.get('offset'));
  return new Response(JSON.stringify(offset?(repeat?complete.slice(0,200):[]):complete.slice(0,1000)));
 });
 await assert.rejects(publicQuestions());
 repeat=true;
 await assert.rejects(publicQuestions());
});
