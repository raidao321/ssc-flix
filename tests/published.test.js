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
