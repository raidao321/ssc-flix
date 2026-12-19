// Only this reviewed edition is offered on first visit. Private uploads are never published here.
const previous='chsl-maths-2025-v1';
export const edition='chsl-maths-2025-v2';
export const exam='SSC CHSL';
export const publishedAt='2026-12-01T00:00:00.000Z';
export const untouched=q=>(q.edition===edition||q.edition===previous)&&q.updated_at===publishedAt;
const fields=['id','exam','year','tier','subject','chapter','date','shift','num','page','prompt','options','correct','explanation'];
export const publicPath='/rest/v1/tb_published_questions?select='+fields.join(',')+
 '&exam=eq.SSC%20CHSL&subject=eq.Maths&year=eq.2025&tier=eq.Tier%201&order=date.asc,shift.asc,num.asc&limit=717';

export function readEdition(rows){
 const ids=new Set(),papers=new Map();
 for(const q of rows){
  const key=q.date+'|'+q.shift;
  if(q.exam!==exam||q.subject!=='Maths'||q.year!=='2025'||q.tier!=='Tier 1'||
     !/^[0-9a-f-]{36}$/i.test(q.id)||ids.has(q.id)||!q.prompt||!q.chapter||
     !Array.isArray(q.options)||q.options.length!==4||!q.options.every(o=>typeof o==='string'&&o.trim())||
     !Number.isInteger(q.correct)||q.correct<0||q.correct>3||q.num!==(papers.get(key)||50)+1){
   throw Error('Invalid published question');
  }
  ids.add(q.id);papers.set(key,q.num);
 }
 // Accept the previous complete download during rollout, but keep it eligible for refresh.
 const legacy=rows.length===475;
 const partial='2025-11-21|1';
 if(papers.size!==(legacy?19:29)||(!legacy&&papers.get(partial)!==67)||
    [...papers].some(([key,last])=>last!==(!legacy&&key===partial?67:75))){
  throw Error('Incomplete question set');
 }
 return rows.map(row=>({...Object.fromEntries(fields.map(k=>[k,row[k]])),kind:'PYQ',edition:legacy?previous:edition,updated_at:publishedAt}));
}

// Keep local edits, deletion records, bookmarks and scan IDs. Earlier HTML imports
// use PDF page and question numbers, with no tier and one incorrect shift date.
export function addEdition(state,rows){
 const ids=new Set(state.questions.map(q=>q.id));
 const pageKey=q=>q.page+'/'+q.num;
 const byPage=new Map(rows.map(q=>[pageKey(q),q]));
 const local=state.questions.map(q=>{
  if(!q.hasScan||q.exam!==exam||q.year!=='2025'||q.subject!=='Maths')return q;
  const source=byPage.get(pageKey(q));
  if(!source||source.prompt!==q.prompt||source.shift!==q.shift)return q;
  ids.add(source.id);
  return {...q,tier:q.tier||source.tier,date:source.date};
 });
 const extra=rows.filter(q=>!ids.has(q.id));
 const prefs=state.prefs||{};
 const first=prefs.targetExam===undefined&&!state.attempts.length&&local.every(q=>q.demo||q.exam===exam);
 return {...state,questions:local.concat(extra),publishedEdition:rows[0].edition,
  prefs:first?{...prefs,targetExam:exam,subject:'Maths'}:prefs};
}
