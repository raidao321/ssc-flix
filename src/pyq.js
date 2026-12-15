// PYQ identity includes the paper and date so different shifts stay separate.
const clean=v=>String(v??'').trim();
export function paperMeta(q){
 const date=clean(q.date), year=clean(q.year)||(/^\d{4}-\d{2}-\d{2}/.test(date)?date.slice(0,4):'');
 return {exam:clean(q.exam),year,tier:clean(q.tier),date,shift:clean(q.shift)};
}
export function pyqGroups(questions,kind='full'){
 const groups=new Map();
 for(const q of questions){
  const m=paperMeta(q), subject=clean(q.subject);
  if((kind==='sectional'||kind==='subject')&&!subject)continue;
  const parts=kind==='subject'?[m.exam,subject]:[m.exam,m.year,m.tier,m.date,m.shift,...(kind==='sectional'?[subject]:[])];
  const key=JSON.stringify(parts);
  if(!groups.has(key))groups.set(key,{key,...m,...(kind==='subject'?{year:'',tier:'',date:'',shift:''}:{}),subject:kind==='sectional'||kind==='subject'?subject:'',questions:[],subjects:[]});
  const g=groups.get(key);g.questions.push(q);if(subject&&!g.subjects.includes(subject))g.subjects.push(subject);
 }
 return [...groups.values()].sort((a,b)=>b.year.localeCompare(a.year)||b.date.localeCompare(a.date)||a.exam.localeCompare(b.exam)||a.tier.localeCompare(b.tier)||a.shift.localeCompare(b.shift)||a.subject.localeCompare(b.subject));
}
export function dateLabel(date,year=''){
 if(!date)return '';
 const d=new Date(date+'T12:00:00Z');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(d.getTime()))return date;
 return new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',...(date.slice(0,4)!==year?{year:'numeric'}:{}),timeZone:'UTC'}).format(d);
}
export function shiftLabel(shift){
 if(!shift)return '';
 return /^\d+$/.test(shift)?'Shift '+shift:shift;
}
export const dateShiftKey=g=>JSON.stringify([g.date,g.shift]);
export function dateShiftLabel(g){
 return [dateLabel(g.date,g.year),shiftLabel(g.shift)].filter(Boolean).join(' · ')||'Unspecified';
}
export function paperTitle(g){
 return [g.exam,g.year,g.tier,[dateLabel(g.date,g.year),shiftLabel(g.shift)].filter(Boolean).join(' · '),g.subject].filter(Boolean).join(' · ');
}
export function filterPyqs(groups,filters){
 return groups.filter(g=>(!filters.exam||g.exam===filters.exam)&&(!filters.year||g.year===filters.year)&&
  (!filters.tier||g.tier===filters.tier)&&(!filters.dateShift||dateShiftKey(g)===filters.dateShift)&&
  (!filters.subject||g.subject===filters.subject));
}
export function matchingAttempt(group,attempts){
 const ids=group.questions.map(q=>q.id).sort().join(',');
 return attempts.filter(a=>a.status==='completed'&&a.mode==='exam'&&
  a.questions.map(q=>q.id).sort().join(',')===ids)
  .sort((a,b)=>(b.completed||b.started)-(a.completed||a.started))[0];
}
