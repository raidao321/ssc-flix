// History stores every started attempt. Keep only the mutable progress in the
// emergency browser checkpoint; the cloud keeps the complete question snapshots.
export const historyTime=a=>Number(a.completed||Date.parse(a.updated_at)||a.started||0);
export function historyView(attempts,filter='all',page=0,pageSize=25){
 const rows=attempts.filter(a=>!a.deleted&&['active','completed'].includes(a.status));
 const completed=rows.filter(a=>a.status==='completed').length;
 const counts={all:rows.length,completed,pending:rows.length-completed};
 const filtered=rows.filter(a=>filter==='completed'?a.status==='completed':filter==='pending'?a.status==='active':true)
  .sort((a,b)=>historyTime(b)-historyTime(a)||String(b.id).localeCompare(String(a.id)));
 const pages=Math.max(1,Math.ceil(filtered.length/pageSize));
 page=Math.min(pages-1,Math.max(0,page));
 return {counts,rows:filtered.slice(page*pageSize,(page+1)*pageSize),page,pages,total:filtered.length};
}
export const attemptCheckpoint=rows=>rows.map(a=>({...a,questions:a.questions.map(q=>q.id)}));
const newer=(a,b)=>Date.parse(a.updated_at)>Date.parse(b.updated_at);
export function recoverAttempts(cloudRows,checkpoints,bank){
 const rows=new Map(cloudRows.map(a=>[a.id,a]));
 for(const row of checkpoints){
  if(!/^[0-9a-f-]{36}$/i.test(row.id)||!row.questions?.length)continue;
  const existing=rows.get(row.id);
  if(existing&&(!newer(row,existing)||existing.deleted||existing.status==='completed'&&row.status==='active'&&!row.deleted))continue;
  const ids=row.questions.map(q=>q.id||q);
  // Prefer existing question snapshots over editable bank questions.
  const questions=ids.map((id,i)=>existing?.questions[i]?.id===id?existing.questions[i]:bank.get(id));
  if(!questions.every(Boolean))continue;
  rows.set(row.id,{...row,questions,updated_at:row.updated_at||new Date().toISOString()});
 }
 return [...rows.values()];
}
// Distinct writes within one millisecond must still have distinct versions.
export function touchAttempt(a){
 a.updated_at=new Date(Math.max(Date.now(),(Date.parse(a.updated_at)||0)+1)).toISOString();
 return a.updated_at;
}
