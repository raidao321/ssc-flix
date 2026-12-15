import {groupQuestions} from './core.js';
import {shuffle} from './insights.js';

// Imported papers retain their exam/year/shift identity.
export function fullPapers(questions) {
 return groupQuestions(questions,'shift').map(g=>({...g,subjects:[...new Set(g.questions.map(q=>q.subject).filter(Boolean))]}));
}
export function sectionalPapers(questions,byShift=false) {
 const groups=new Map();
 for(const q of questions){
  if(!q.subject)continue;
  const parts=byShift?[q.exam,q.year,q.shift,q.subject]:[q.exam,q.subject];
  const key=JSON.stringify(parts);
  if(!groups.has(key))groups.set(key,{key,parts,questions:[]});
  groups.get(key).questions.push(q);
 }
 return [...groups.values()].sort((a,b)=>a.parts.join().localeCompare(b.parts.join()));
}
// Sample without replacement. Report shortages so a requested paper never silently shrinks.
export function buildFullTest(questions,exam,quotas,random=Math.random) {
 const requested=quotas.filter(x=>x.count>0);
 if(requested.length<2)return {questions:[],error:'Choose at least two subjects for a full test.'};
 const result=[];
 for(const {subject,count} of requested){
  if(!Number.isInteger(count)||count<1)return {questions:[],error:'Use whole question counts.'};
  const pool=questions.filter(q=>q.exam===exam&&q.subject===subject);
  if(pool.length<count)return {questions:[],error:subject+' has only '+pool.length+' available questions.'};
  result.push(...shuffle(pool,random).slice(0,count));
 }
 return {questions:result};
}
