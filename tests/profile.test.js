import test from 'node:test';
import assert from 'node:assert/strict';
import * as portal from '../src/portal.js';
import {demoQuestions} from '../src/core.js';

test('header renders avatar button and dropdown menu items next to theme button',()=>{
 const html=portal.header({
  page:'tests',exam:'SSC CGL',exams:['SSC CGL'],dark:false,saved:true,
  user:{name:'Rohan Sharma',email:'rohan@example.com',avatar:''},profileOpen:false
 });
 const headerPart=html.split('</header>')[0];
 assert.match(headerPart,/data-action="nav-menu"[\s\S]*class="brand brand-mark"[\s\S]*<select id="target-exam"/);
 assert.doesNotMatch(headerPart,/>Testbank</);
 assert.match(headerPart,/id="target-exam"[\s\S]*<nav aria-label="Main">/);
 assert.match(html,/class="nav-backdrop" data-action="close-nav" hidden/);
 assert.match(html,/id="nav-drawer"[^>]*aria-hidden="true"[\s\S]*Home[\s\S]*Tests[\s\S]*History[\s\S]*Workspace/);
 assert.doesNotMatch(html,/data-sync|Synced|Sync pending/);
 assert.match(html,/class="row tools"><button[^>]*data-action="theme"[\s\S]*class="profile-menu-wrap"[\s\S]*data-action="profile-menu"/);
 assert.match(html,/<span>R<\/span>/);
 assert.match(html,/id="profile-dropdown"[^>]*hidden/);
 for(const label of ['Profile','Preferences','Help &amp; Support','Sign out']){
  assert.ok(html.includes(label),'Expected menu item: '+label);
 }
 assert.equal(portal.safeAvatar('javascript:alert(1)'),'');
 assert.equal(portal.safeAvatar('https://example.com/a.png'),'');
 assert.equal(portal.safeAvatar('data:image/webp;base64,UklGRh4='),'data:image/webp;base64,UklGRh4=');
});

test('profile menu, profile page, password actions and help page work end to end',async()=>{
 const calls=[];
 const storage=new Map();
 globalThis.sessionStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 sessionStorage.setItem('testbank.private.session',JSON.stringify({
  access:'test-token',user:{id:'owner-1',email:'owner@example.com'},expires:Date.now()+100000
 }));
 const questions=demoQuestions().map(q=>({...q,exam:'SSC CGL'}));
 globalThis.fetch=async(url,init)=>{
  const {pathname}=new URL(url);
  calls.push({pathname,method:init.method||'GET',body:init.body?JSON.parse(init.body):null,auth:init.headers.Authorization});
  if(pathname==='/auth/v1/user'&&init.method==='PUT')return Response.json({id:'owner-1',email:'owner@example.com'});
  if(pathname==='/auth/v1/recover'&&init.method==='POST')return Response.json({});
  if(pathname.endsWith('rpc/tb_is_owner'))return Response.json(true);
  if(pathname.endsWith('rpc/tb_question_catalog'))return Response.json(questions.map(q=>[q.id,'2026-01-01',false,q]));
  return Response.json([]);
 };
 const handlers={},win={},store=new Map(),elements=new Map();
 const attrs=new Map();
 function element(id){
  if(!elements.has(id))elements.set(id,{
   innerHTML:'',textContent:'',hidden:false,disabled:false,
   classList:{add(){},remove(){},toggle(){}},
   setAttribute(k,v){attrs.set(id+':'+k,v);},
   removeAttribute(k){attrs.delete(id+':'+k);},
   querySelector(){return {focus(){},disabled:false,textContent:''};}
  });
  return elements.get(id);
 }
 globalThis.localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 globalThis.document={hidden:false,body:element('body'),querySelector:element,addEventListener:(k,f)=>handlers[k]=f};
 globalThis.window={addEventListener:(k,f)=>win[k]=f,scrollTo(){}};
 let hash='';globalThis.location={get hash(){return hash;},set hash(v){hash=v?'#'+String(v).replace(/^#/,''):'';},protocol:'http:'};
 const interval=globalThis.setInterval;globalThis.setInterval=()=>0;
 try{
  await import('../src/app.js?profile-test');
  const appHtml=()=>element('#app').innerHTML;
  assert.match(appHtml(),/data-action="profile-menu"/);
  assert.match(appHtml(),/<span>O<\/span>/);

  const click=async(action,extra={})=>handlers.click({target:{closest:sel=>sel==='.profile-menu-wrap'?extra.insideWrap||null:{dataset:{action}}}});
  // Open menu and close with Escape
  await click('profile-menu',{insideWrap:{}});
  assert.equal(element('#profile-dropdown').hidden,false);
  assert.equal(attrs.get('[data-action="profile-menu"]:aria-expanded'),'true');
  handlers.keydown({key:'Escape'});
  assert.equal(element('#profile-dropdown').hidden,true);
  assert.equal(attrs.get('[data-action="profile-menu"]:aria-expanded'),'false');

  // Reopen menu and close via outside click
  await click('profile-menu',{insideWrap:{}});
  assert.equal(element('#profile-dropdown').hidden,false);
  await handlers.click({target:{closest:()=>null}});
  assert.equal(element('#profile-dropdown').hidden,true);

  // Open mobile nav drawer, close with Escape, reopen and close via backdrop
  await click('nav-menu');
  assert.equal(element('.nav-backdrop').hidden,false);
  assert.equal(attrs.get('[data-action="nav-menu"]:aria-expanded'),'true');
  assert.equal(attrs.get('#nav-drawer:aria-hidden'),'false');
  handlers.keydown({key:'Escape'});
  assert.equal(element('.nav-backdrop').hidden,true);
  assert.equal(attrs.get('[data-action="nav-menu"]:aria-expanded'),'false');
  assert.equal(attrs.get('#nav-drawer:aria-hidden'),'true');
  await click('nav-menu');
  assert.equal(element('.nav-backdrop').hidden,false);
  await click('close-nav');
  assert.equal(element('.nav-backdrop').hidden,true);

  // Navigate to #profile
  location.hash='#profile';win.hashchange();
  const profileHtml=appHtml();
  assert.match(profileHtml,/Edit Profile/);
  assert.match(profileHtml,/owner@example\.com/);
  assert.match(profileHtml,/readonly disabled/);
  assert.match(profileHtml,/Account &amp; Security/);
  assert.match(profileHtml,/id="password-form"/);
  assert.match(profileHtml,/Send reset email/);
  assert.match(profileHtml,/owner-1/);
  assert.match(profileHtml,/Private owner/);
  assert.match(profileHtml,/data-sync/);
  assert.match(profileHtml,/Help &amp; Support/);
  assert.match(profileHtml,/Sign out/);

  // Verify Settings also shows live sync status
  location.hash='#settings';win.hashchange();
  assert.match(appHtml(),/Private account[\s\S]*data-sync/);
  location.hash='#profile';win.hashchange();

  // Update full name and verify header avatar initial updates
  const NativeFormData=globalThis.FormData;
  globalThis.FormData=class{constructor(){this.data=new Map([['fullName','Rohan Verma']]);}get(k){return this.data.get(k);}has(k){return this.data.has(k);}};
  try{
   await handlers.submit({target:{id:'profile-form'},preventDefault(){}});
  }finally{globalThis.FormData=NativeFormData;}
  assert.match(appHtml(),/Rohan Verma/);
  assert.match(appHtml(),/<span>R<\/span>/);

  // Update password calls PUT /auth/v1/user
  globalThis.FormData=class{constructor(){this.data=new Map([['password','NewSecret123'],['confirm','NewSecret123']]);}get(k){return this.data.get(k);}has(k){return this.data.has(k);}};
  try{
   await handlers.submit({target:{id:'password-form',reset(){},querySelector(){return {disabled:false,textContent:'Update password'};}},preventDefault(){}});
  }finally{globalThis.FormData=NativeFormData;}
  const pwCall=calls.find(c=>c.pathname==='/auth/v1/user'&&c.method==='PUT');
  assert.ok(pwCall,'Expected PUT /auth/v1/user call');
  assert.equal(pwCall.auth,'Bearer test-token');
  assert.deepEqual(pwCall.body,{password:'NewSecret123'});

  // Send reset email calls POST /auth/v1/recover
  await click('reset-password',{insideWrap:{}});
  const recoverCall=calls.find(c=>c.pathname==='/auth/v1/recover'&&c.method==='POST');
  assert.ok(recoverCall,'Expected POST /auth/v1/recover call');
  assert.deepEqual(recoverCall.body,{email:'owner@example.com'});

  // Navigate to #help
  location.hash='#help';win.hashchange();
  const helpHtml=appHtml();
  assert.match(helpHtml,/Getting Started/);
  assert.match(helpHtml,/Keyboard Shortcuts/);
  assert.match(helpHtml,/Frequently Asked Questions/);
  assert.match(helpHtml,/1\.0\.0/);
  assert.match(helpHtml,/Install Testbank/);
 }finally{globalThis.setInterval=interval;}
});
