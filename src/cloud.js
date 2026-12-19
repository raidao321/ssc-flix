import {publishedCount,publicPath,readEdition,untouched} from './published.js?v=18';
import {config} from './config.js';
const SESSION='testbank.session.v1';
function session(){try{return JSON.parse(localStorage.getItem(SESSION)||'null');}catch{return null;}}
function save(s){if(s) localStorage.setItem(SESSION,JSON.stringify(s)); else localStorage.removeItem(SESSION);}
export function currentUser(){return session()?.user??null;}
async function request(path,{method='GET',body,token,headers={},timeout=20000}={}){
  const response=await fetch(config.supabaseUrl+path,{method,headers:{
    apikey:config.publishableKey,...(token?{Authorization:'Bearer '+token}:{}),
    ...(body!==undefined?{'Content-Type':'application/json'}:{}),...headers
  },...(body!==undefined?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(timeout)});
  const raw=await response.text(); let data;
  try{data=raw?JSON.parse(raw):null;}catch{data=null;}
  if(!response.ok) throw Error(data?.msg||data?.message||data?.error_description||data?.error||'Request failed ('+response.status+').');
  return data;
}
export async function publicQuestions(){
  // Keep the previous offline edition intact until every page passes validation.
  const rows=[];
  while(rows.length<publishedCount){
    const limit=Math.min(1000,publishedCount-rows.length);
    const page=await request(publicPath+'&offset='+rows.length+'&limit='+limit,{timeout:15000});
    if(!Array.isArray(page)||page.length>limit)throw Error('Invalid question page');
    rows.push(...page);
    if(page.length<limit)break;
  }
  return readEdition(rows);
}
function record(data){
  if(!data?.access_token) return null;
  const s={access:data.access_token,refresh:data.refresh_token,expires:Date.now()+Number(data.expires_in||3600)*1000,user:{id:data.user.id,email:data.user.email}};
  save(s); return s.user;
}
export async function signIn(email,password,signup=false){
  const data=await request(signup?'/auth/v1/signup':'/auth/v1/token?grant_type=password',{method:'POST',body:{email,password}});
  return record(data);
}
let refreshing;
async function access(){
  let s=session(); if(!s) throw Error('Sign in to sync your workspace.');
  if(s.expires<Date.now()+60000){
    if(!refreshing) refreshing=request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:s.refresh}}).then(data=>{record(data);return session();}).finally(()=>{refreshing=null;});
    s=await refreshing;
  }
  return s.access;
}
export async function signOut(){
  try{if(session()) await request('/auth/v1/logout?scope=local',{method:'POST',token:await access()});}
  finally{save(null);}
}
export async function syncCollection(table,items){
  const user=currentUser(); if(!user) throw Error('Sign in to sync.');
  const token=await access(); const remote=[];
  for(let offset=0;;offset+=500){
    const rows=await request('/rest/v1/'+table+'?select=id,data,updated_at&user_id=eq.'+encodeURIComponent(user.id)+'&order=id.asc&limit=500&offset='+offset,{token});
    remote.push(...rows); if(rows.length<500) break;
  }
  const merged=new Map(remote.map(r=>[r.id,{...r.data,id:r.id,updated_at:r.updated_at}]));
  for(const item of items.filter(x=>!x.demo)){
    const old=merged.get(item.id);
    if(!old || Date.parse(item.updated_at)>Date.parse(old.updated_at)) merged.set(item.id,item);
  }
  // An untouched public copy needs no private cloud record.
  const result=[...merged.values()].filter(q=>!untouched(q));
  for(let i=0;i<result.length;i+=100){
    const body=result.slice(i,i+100).map(item=>({user_id:user.id,id:item.id,data:item,updated_at:item.updated_at}));
    await request('/rest/v1/'+table+'?on_conflict=user_id,id',{method:'POST',body,token,headers:{Prefer:'resolution=merge-duplicates,return=minimal'}});
  }
  return [...items.filter(x=>x.demo),...merged.values()];
}
