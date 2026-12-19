import {database} from './private-db.js';
import test from 'node:test';
import assert from 'node:assert/strict';
test('management excludes file import and supports bulk label changes and deletion',async()=>{
 const handlers={},win={},store=new Map(),els=new Map();
 function el(id){if(!els.has(id))els.set(id,{innerHTML:'',textContent:'',classList:{add(){},remove(){},toggle(){}},querySelector(){return {focus(){}};}});return els.get(id);}
 const q={id:'q1',exam:'SSC GD',year:'2025',shift:'1',subject:'Maths',chapter:'Ratio',prompt:'Sample',options:['a','b','c','d'],correct:0,classificationReview:true};
 const db=database({questions:[q],attempts:[]});
 globalThis.localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)};
 globalThis.document={hidden:false,body:el('body'),querySelector:el,addEventListener:(k,f)=>handlers[k]=f};
 globalThis.window={addEventListener:(k,f)=>win[k]=f,scrollTo(){}};
 globalThis.location={hash:'#dashboard',protocol:'http:'};
 const interval=globalThis.setInterval;globalThis.setInterval=()=>0;
 const click=action=>handlers.click({target:{closest:()=>({dataset:{action}})}});
 const state=()=>db;
 try{
  await import('../src/app.js');
  for(const route of ['dashboard','pyqs','chapters','custom','history','notebook','settings']){
   location.hash='#'+route;win.hashchange();
   assert.doesNotMatch(el('#app').innerHTML,/data-action="(?:import|add)"/);
  }
  location.hash='#management';win.hashchange();
  assert.doesNotMatch(el('#app').innerHTML,/data-action="import|type="file/);
  assert.match(el('#app').innerHTML,/data-action="add"/);
  await click('manage-select');await click('manage-edit');
  assert.match(el('#overlay').innerHTML,/Edit selected labels/);
  const FD=globalThis.FormData;
  globalThis.FormData=class extends Map{constructor(){super([['chapter','Percentage'],['verified','on']]);}};
  try{await handlers.submit({target:{id:'manage-label-form'},preventDefault(){}});}finally{globalThis.FormData=FD;}
  await new Promise(setImmediate);assert.equal(state().questions[0].chapter,'Percentage');assert.equal(state().questions[0].classificationReview,false);
  assert.equal(state().questions[0].id,'q1');
  await click('manage-select');await click('manage-delete');
  assert.equal(state().questions[0].deleted,undefined);
  await click('confirm-manage-delete');await new Promise(setImmediate);assert.equal(state().questions[0].deleted,true);
 }finally{globalThis.setInterval=interval;}
});
