import {database} from './private-db.js';
import test from 'node:test';
import assert from 'node:assert/strict';
test('private app renders and completes a practice session',async()=>{
 const db=database({questions:(await import('../src/core.js')).demoQuestions().map(q=>({...q,exam:'SSC CHSL'})),attempts:[]});
 const handlers={},win={},store=new Map(),elements=new Map();
 function element(id){
  if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',classList:{add(){},remove(){},toggle(){}},querySelector(){return {focus(){}};}});
  return elements.get(id);
 }
 globalThis.localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 globalThis.document={hidden:false,body:element('body'),querySelector:element,addEventListener:(k,f)=>handlers[k]=f};
 globalThis.window={addEventListener:(k,f)=>win[k]=f,scrollTo(){}};
 let hash='';globalThis.location={get hash(){return hash;},set hash(v){hash=v?'#'+String(v).replace(/^#/,''):'';},protocol:'http:'};
 const interval=globalThis.setInterval;globalThis.setInterval=()=>0;
 try{
  await import('../src/app.js');
  assert.match(element('#app').innerHTML,/Overview/);
  location.hash='#full';win.hashchange();assert.match(element('#app').innerHTML,/Sectional PYQs/);assert.doesNotMatch(element('#app').innerHTML,/Full PYQ/);assert.match(element('#app').innerHTML,/pyq-year/);
  location.hash='#sectional';win.hashchange();assert.match(element('#app').innerHTML,/pyq-subject/);assert.match(element('#app').innerHTML,/Sectional/);
  location.hash='#shifts';win.hashchange();assert.match(element('#app').innerHTML,/PYQ tests/);
  location.hash='#custom';win.hashchange();assert.match(element('#app').innerHTML,/Sectional PYQs/);assert.doesNotMatch(element('#app').innerHTML,/Custom test/);
  const click=async action=>handlers.click({target:{closest:()=>({dataset:{action}})}});
  await click('group:shift:0:practice');assert.match(element('#overlay').innerHTML,/Test settings/);
  const NativeFormData=globalThis.FormData;
  globalThis.FormData=class{constructor(){this.data=new Map(Object.entries({title:'Sample',mode:'practice',minutes:'30',positive:'2',negative:'.5',sectionMinutes:'0'}));}get(k){return this.data.get(k);}has(k){return this.data.has(k);}};
  try{await handlers.submit({target:{id:'test-form'},preventDefault(){}});}finally{globalThis.FormData=NativeFormData;}
  win.hashchange();assert.match(element('#app').innerHTML,/PRACTICE MODE/);
  await click('answer:0');await click('mark-next');await click('submit');await click('finish');win.hashchange();
  assert.match(element('#app').innerHTML,/Subject breakdown/);
  await new Promise(setImmediate);assert.equal(store.has('testbank.workspace.v1'),false);const state=db;assert.equal(state.attempts[0].status,'completed');assert.equal(state.attempts[0].answers[0],0);
  location.hash='#notebook';win.hashchange();assert.match(element('#app').innerHTML,/Mistake notebook/);
 }finally{globalThis.setInterval=interval;}
});
