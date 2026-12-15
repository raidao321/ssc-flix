// Exam scope is shared by every catalogue and by the snapshots used for statistics.
export const examKey=value=>String(value??'').trim().replace(/\s+/g,' ').toLowerCase();
export function scopedQuestions(questions,exam=''){
 const key=examKey(exam);
 return questions.filter(q=>!q.deleted&&(!key||examKey(q.exam)===key));
}
export function scopedAttempts(attempts,exam=''){
 const key=examKey(exam);
 return attempts.filter(a=>!a.deleted&&(!key||(a.questions?.length>0&&a.questions.every(q=>examKey(q.exam)===key))));
}
export function examOptions(questions,selected=''){
 const labels=new Map();
 for(const name of ['SSC GD','SSC CGL','SSC CHSL','SSC MTS','SSC CPO','SSC Selection Post',...questions.map(q=>q.exam),selected]){
  const key=examKey(name);if(key&&!labels.has(key))labels.set(key,String(name).trim());
 }
 return [...labels.values()];
}
