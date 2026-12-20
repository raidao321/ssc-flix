import {scoreAttempt} from './core.js';
import {touchAttempt} from './history.js';

export const dayKey = value => {
 const d=new Date(value);
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
};
export const accuracy = s => s.correct+s.wrong ? Math.round(100*s.correct/(s.correct+s.wrong)) : null;
export const duration = ms => {
 const s=Math.max(0,Math.round((ms||0)/1000));
 return Math.floor(s/60)+'m '+String(s%60).padStart(2,'0')+'s';
};
export function summary(a) {
 const s=scoreAttempt(a), times=a.times||[], elapsed=times.reduce((n,t)=>n+(t||0),0);
 return {...s,accuracy:accuracy(s),maximum:a.questions.length*a.positive,
   lost:s.wrong*a.negative,rate:a.questions.length?Math.round(100*(s.correct+s.wrong)/a.questions.length):0,
   elapsed,average: a.questions.length ? elapsed/a.questions.length : 0,
   timed:times.some(t=>t>0)};
}
export function breakdown(a,key) {
 const groups=new Map();
 a.questions.forEach((q,i)=>{
  const label=key==='chapter'?[q.subject,q.chapter].filter(Boolean).join(' · ')||'Uncategorised':q[key]||'Uncategorised';
  if(!groups.has(label))groups.set(label,{label,total:0,correct:0,wrong:0,blank:0,elapsed:0});
  const g=groups.get(label);g.total++;g.elapsed+=a.times?.[i]||0;
  if(a.answers[i]==null)g.blank++;
  else if(a.answers[i]===q.correct)g.correct++;
  else g.wrong++;
 });
 return [...groups.values()].map(g=>({...g,accuracy:accuracy(g),score:g.correct*a.positive-g.wrong*a.negative}));
}
export function notebook(attempts, questions) {
 const map=new Map(questions.map(q=>[q.id,{q,seen:0,wrong:0,blank:0,slow:0,correct:0,elapsed:0}]));
 for(const a of attempts.filter(x=>x.status==='completed')){
  a.questions.forEach((q,i)=>{
   const row=map.get(q.id);if(!row)return;
   row.seen++;const t=a.times?.[i]||0;row.elapsed+=t;
   if(t>=60000)row.slow++;
   if(a.answers[i]==null)row.blank++;
   else if(a.answers[i]===q.correct)row.correct++;
   else row.wrong++;
  });
 }
 return [...map.values()];
}
export function progress(attempts, now=Date.now()) {
 const done=attempts.filter(a=>a.status==='completed').sort((a,b)=>(a.completed||a.started)-(b.completed||b.started));
 const days=new Map(), subjects=new Map(), chapters=new Map();
 for(const a of done){
  const day=dayKey(a.completed||a.started);
  const d=days.get(day)||{questions:0,tests:0};d.tests++;d.questions+=a.answers.filter(x=>x!=null).length;days.set(day,d);
  for(const [map,key] of [[subjects,'subject'],[chapters,'chapter']]){
   for(const g of breakdown(a,key)){
    const v=map.get(g.label)||{label:g.label,correct:0,wrong:0,blank:0,total:0};
    for(const k of ['correct','wrong','blank','total'])v[k]+=g[k];map.set(g.label,v);
   }
  }
 }
 let streak=0;const d=new Date(now);d.setHours(12,0,0,0);
 if(!days.get(dayKey(d))?.questions)d.setDate(d.getDate()-1);
 while(days.get(dayKey(d))?.questions){streak++;d.setDate(d.getDate()-1);}
 const ranks=map=>[...map.values()].map(g=>({...g,accuracy:accuracy(g)})).filter(g=>g.accuracy!==null).sort((a,b)=>a.accuracy-b.accuracy);
 return {done,days,streak,today:days.get(dayKey(now))?.questions||0,subjects:ranks(subjects),chapters:ranks(chapters)};
}
export function localized(q,lang='en'){
 if(lang!=='hi'||!q.hi?.prompt||!Array.isArray(q.hi.options)||q.hi.options.length!==4||q.hi.options.some(x=>!x))return q;
 return {...q,prompt:q.hi.prompt,options:q.hi.options,explanation:q.hi.explanation||q.explanation};
}
export function shuffle(items, random=Math.random){
 const out=[...items];
 for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
 return out;
}
export function smartSelect(rows,settings,random=Math.random){
 const pool=rows.filter(({q,seen,wrong,blank,slow})=>{
  if(['exam','year','shift','subject','chapter','difficulty'].some(k=>settings[k]&&q[k]!==settings[k]))return false;
  switch(settings.source||'all'){
   case 'all':return true;
   case 'wrong':return wrong>0;
   case 'blank':return blank>0;
   case 'bookmarked':return !!q.bookmarked;
   case 'unseen':return seen===0;
   case 'slow':return slow>0;
   default:return false;
  }
 });
 return shuffle(pool,random).slice(0,Math.max(0,Math.floor(Number(settings.count)||0))).map(r=>r.q);
}
// Section deadlines follow wall time even when the app is closed.
export function nextSection(a, now=Date.now(), automatic=false){
 if(!a.sections||a.sectionIndex>=a.sections.length-1)return false;
 const previous=a.deadline;
 a.sectionIndex++;
 const section=a.sections[a.sectionIndex];
 a.index=section.start;
 a.deadline=(automatic?previous:now)+section.minutes*60000;
 touchAttempt(a);
 return true;
}
export function advanceClock(a, now=Date.now()){
 let changed=false;
 while(a.status==='active'&&a.deadline&&now>=a.deadline){
  changed=true;
  if(nextSection(a,now,true))continue;
  a.status='completed';a.completed=a.deadline;touchAttempt(a);
 }
 return changed;
}
