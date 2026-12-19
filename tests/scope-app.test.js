import {database} from './private-db.js';
import test from 'node:test';
import assert from 'node:assert/strict';
test('global target selector scopes pages and persists across navigation',async()=>{
 const handlers={},win={},store=new Map(),els=new Map();
 function el(id){if(!els.has(id))els.set(id,{innerHTML:'',textContent:'',classList:{add(){},remove(){},toggle(){}},querySelector(){return {focus(){}};}});return els.get(id);}
 const q=(id,exam,prompt)=>({id,exam,prompt,subject:'Maths',chapter:'Ratio',options:['a','b','c','d'],correct:0});
 const gd=q('gd','SSC GD','GD unique prompt'),cgl=q('cgl','SSC CGL','CGL unique prompt');
 const attempt=(id,q)=>({id,title:id,questions:[q],answers:[0],mode:'exam',status:'completed',positive:2,negative:0.5,started:1,completed:2});
 const db=database({questions:[gd,cgl],attempts:[attempt('GD result',gd),attempt('CGL result',cgl)]});
 globalThis.localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 globalThis.document={hidden:false,body:el('body'),querySelector:el,addEventListener:(k,f)=>handlers[k]=f};
 globalThis.window={addEventListener:(k,f)=>win[k]=f,scrollTo(){}};
 globalThis.location={hash:'#dashboard',protocol:'http:'};
 const interval=globalThis.setInterval;globalThis.setInterval=()=>0;
 try{
  await import('../src/app.js');
  await handlers.change({target:{id:'target-exam',value:'SSC GD'}});
  assert.equal(JSON.parse(store.get('testbank.preferences.owner')).targetExam,'SSC GD');
  for(const route of ['dashboard','bank','pyqs','pyqs/sectional','chapters','management','history','notebook','settings']){
   location.hash='#'+route;win.hashchange();
   assert.match(el('#app').innerHTML,/id="target-exam"/);
   assert.doesNotMatch(el('#app').innerHTML,/CGL unique prompt|CGL result/);
   if(route==='bank'||route==='management'){
    assert.match(el('#question-list').innerHTML,/GD unique prompt/);
    assert.doesNotMatch(el('#question-list').innerHTML,/CGL unique prompt/);
   }
   if(route==='history')assert.match(el('#app').innerHTML,/GD result/);
  }
  await handlers.change({target:{id:'target-exam',value:''}});
  location.hash='#history';win.hashchange();assert.match(el('#app').innerHTML,/CGL result/);
 }finally{globalThis.setInterval=interval;}
});
