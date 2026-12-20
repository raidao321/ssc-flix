// Render the original plain-text mathematics without evaluating it or injecting HTML.
// Native MathML works offline and does not need a third-party script or font download.
import {escapeHTML as esc} from './core.js';

const supers='⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿ';
const vulgar={'½':[1,2],'⅓':[1,3],'⅔':[2,3],'¼':[1,4],'¾':[3,4],'⅕':[1,5],'⅖':[2,5],'⅗':[3,5],'⅘':[4,5],'⅙':[1,6],'⅚':[5,6],'⅛':[1,8],'⅜':[3,8],'⅝':[5,8],'⅞':[7,8]};
const subs='₀₁₂₃₄₅₆₇₈₉₊₋';
const decode=(s,chars)=>[...s].map(c=>'0123456789+−n'[chars.indexOf(c)]).join('');
const mathFunctions=new Set(["sin","cos","tan","cot","sec","csc","cosec","log","ln"]);
const isVariable=s=>/^(?:[A-Za-zα-ωΑ-Ωℵ]|[xyzabc]{2,3}|ak|pq|qr|rp|mn|uv|LMN|AD|DB|px|kxy)$/u.test(s)||mathFunctions.has(s);
const isNumber=s=>/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(s);
const isSup=s=>[...s].every(c=>supers.includes(c));
const isSub=s=>[...s].every(c=>subs.includes(c));
const isMath=s=>Object.hasOwn(vulgar,s)||isNumber(s)||isVariable(s)||isSup(s)||isSub(s)||/^[+−\-×÷*/^_=<>≤≥≠≈±∓√∛∜()[\]{}|%°∞∑∏π…·⋅:,]$/u.test(s);
const row=items=>'<mrow>'+items.join('')+'</mrow>';
const op=s=>'<mo>'+esc(s==='-'?'−':s==='*'?'×':s)+'</mo>';
const atom=s=>isNumber(s)?'<mn>'+esc(s)+'</mn>':mathFunctions.has(s)?'<mi mathvariant="normal">'+esc(s)+'</mi>':isVariable(s)?[...s].map(c=>'<mi>'+esc(c)+'</mi>').join(''):op(s);
const groups={'(':')','[':']','{':'}'};
const closing=new Set(Object.values(groups));
const breaks=new Set(['+','−','-','×','÷','*','=','<','>','≤','≥','≠','≈','±','∓',':','|','…','⋅','·',',']);

function format(tokens){
 let i=0;
 function readAtom(){
  const t=tokens[i++];
  if(!t)throw Error('Incomplete expression');
  let html,inner;
  if(groups[t.s]){
   const v=readRow(groups[t.s]);
   if(tokens[i]?.s!==groups[t.s])throw Error('Unmatched group');
   i++;
   inner=v;
   html=row([op(t.s),v,op(groups[t.s])]);
  }else if(['√','∛','∜'].includes(t.s)){
   const a=readAtom();
   const v=a.inner||a.html;
   html=t.s==='√'?'<msqrt>'+v+'</msqrt>':'<mroot>'+v+'<mn>'+(t.s==='∛'?3:4)+'</mn></mroot>';
  }else if(Object.hasOwn(vulgar,t.s)){
   const [n,d]=vulgar[t.s];html='<mfrac><mn>'+n+'</mn><mn>'+d+'</mn></mfrac>';
  }else if(isNumber(t.s)||isVariable(t.s)||t.s==='∞'){
   html=atom(t.s);
  }else throw Error('Expected operand');
  while(i<tokens.length){
   const s=tokens[i].s;
   if(isSup(s)||isSub(s)){
    i++;
    const tag=isSup(s)?'msup':'msub',v=decode(s,isSup(s)?supers:subs);
    html='<'+tag+'>'+row([html])+row([...v].map(atom))+'</'+tag+'>';inner=undefined;
   }else if(s==='^'||s==='_'){
    i++;const v=readAtom();const tag=s==='^'?'msup':'msub';
    html='<'+tag+'>'+row([html])+(v.inner||row([v.html]))+'</'+tag+'>';inner=undefined;
   }else break;
  }
  return {html,inner,start:t.start,end:tokens[i-1].end,number:isNumber(t.s)&&i===tokens.indexOf(t)+1};
 }
 function readRow(end){
  let parts=[],term=[];
  const flush=()=>{parts.push(...term.map(t=>t.html));term=[];};
  while(i<tokens.length&&tokens[i].s!==end){
   const t=tokens[i],s=t.s;
   if(closing.has(s))throw Error('Unexpected closing group');
   if(s==='/'){
    if(!term.length)throw Error('Missing numerator');
    // A space between two numbers denotes a mixed fraction, e.g. 3 1/2.
    let cut=0;
    for(let j=1;j<term.length;j++)if(term[j].number&&term[j-1].end<term[j].start)cut=j;
    let num=term.splice(cut);
    i++;
    const den=[readAtom()];
    while(i<tokens.length&&!closing.has(tokens[i].s)&&!breaks.has(tokens[i].s)&&tokens[i].s!=='/'&&(isNumber(tokens[i].s)||isVariable(tokens[i].s)||groups[tokens[i].s]||['√','∛','∜'].includes(tokens[i].s))&&tokens[i].start===den[den.length-1].end)den.push(readAtom());
    if(tokens[i]?.s==='/')throw Error('Ambiguous chained division');
    const operand=a=>a.length===1?(a[0].inner||row([a[0].html])):row(a.map(x=>x.html));
    term.push({html:'<mfrac>'+operand(num)+operand(den)+'</mfrac>',start:num[0].start,end:den[den.length-1].end});
   }else if(breaks.has(s)||s==='%'||s==='°'){
    flush();parts.push(op(s));i++;
   }else term.push(readAtom());
  }
  flush();return row(parts);
 }
 const result=readRow();
 if(i!==tokens.length)throw Error('Incomplete expression');
 return result;
}

const tokenPattern=/\d+(?:\.\d+)?|\.\d+|[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿ]+|[₀₁₂₃₄₅₆₇₈₉₊₋]+|\p{L}+(?:\p{M}+)??|\s+|./gu;
const features=/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞\/√∛∜^_⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ₀₁₂₃₄₅₆₇₈₉≤≥≠≈±]/u;
const unit=/^(?:m\/s|cm\/s|km\/h|g\/cm|kg\/m|m\/min|m\/h|s\/m)$/i;

export function renderMathText(value){
 const src=String(value??'');
 let out='',run=[],cursor=0;
 // Dates, URLs and ordinary units retain their original text.
 const protectedRanges=[...src.matchAll(/https?:\/\/[^\s]+|\b\d{1,4}\/\d{1,2}\/\d{1,4}\b|\b(?:km|cm|mm|kg|m|g|L)\/(?:sec|min|hour|hr|h|s|cm|m|kg|L)\b/gi)].map(m=>[m.index,m.index+m[0].length]);
 const flush=()=>{
  if(!run.length)return;
  const start=run[0].start,end=run[run.length-1].end,raw=src.slice(start,end);
  out+=esc(src.slice(cursor,start));
  if(!features.test(raw)||unit.test(raw)||protectedRanges.some(([a,b])=>a<end&&b>start))out+=esc(raw);
  else {
   // Punctuation around prose is kept when it is not a balanced math group.
   let a=0,b=run.length;
   while(a<b&&(closing.has(run[a].s)||run[a].s===':'))a++;
   while(b>a&&(groups[run[b-1].s]||run[b-1].s===':'))b--;
   // Prose parentheses may straddle a word such as "(Use π = 22/7)".
   const balance=()=>run.slice(a,b).reduce((n,t)=>n+(groups[t.s]?1:closing.has(t.s)?-1:0),0);
   while(b>a&&closing.has(run[b-1].s)&&balance()<0)b--;
   while(b>a&&groups[run[a].s]&&balance()>0)a++;
   try{
    const inner=run.slice(a,b);
    if(!inner.length)throw Error('Empty math');
    const html=format(inner);
    out+=esc(src.slice(start,inner[0].start))+'<math class="question-math" aria-label="'+esc(src.slice(inner[0].start,inner.at(-1).end))+'">'+html+'</math>'+esc(src.slice(inner.at(-1).end,end));
   }catch{
    // Keep ambiguous text exactly as entered instead of changing its meaning.
    out+=esc(raw);
   }
  }
  cursor=end;run=[];
 };
 for(const m of src.matchAll(tokenPattern)){
  const s=m[0],start=m.index,end=start+s.length;
  if(/^\s+$/.test(s)){if(s.includes('\n'))flush();continue;}
  if(isMath(s)&&!protectedRanges.some(([a,b])=>a<end&&b>start))run.push({s,start,end});
  else flush();
 }
 flush();
 return out+esc(src.slice(cursor));
}
