// PDF.js is loaded only when a PDF is selected.
export async function extractPDF(file) {
  const pdfjs=await import('../vendor/pdfjs/pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc=new URL('../vendor/pdfjs/pdf.worker.min.mjs',import.meta.url).href;
  const doc=await pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false}).promise;
  try{
    if(doc.numPages>150) throw Error('Split PDFs into at most 150 pages.');
    const pages=[];
    for(let n=1;n<=doc.numPages;n++){
      const page=await doc.getPage(n), content=await page.getTextContent();
      const lines=[];
      for(const item of content.items){
        if(!('str' in item)||!item.str.trim())continue;
        const x=item.transform[4], y=item.transform[5];
        let line=lines.find(l=>Math.abs(l.y-y)<2);
        if(!line){line={y,items:[]};lines.push(line);}
        line.items.push({x,text:item.str});
      }
      pages.push(lines.sort((a,b)=>b.y-a.y).map(l=>l.items.sort((a,b)=>a.x-b.x).map(i=>i.text).join(' ')).join('\n'));
    }
    return pages.join('\n');
  }finally{await doc.destroy();}
}
// Numbered questions can have inline answers or a trailing numbered answer key.
export function parseQuestionText(text,metadata){
 const source=String(text||'').replace(/\r\n?/g,'\n');
 const keyHeading=/^[ \t]*(?:answer\s*key|answers)[ \t]*[:\-]?[ \t]*$/im;
 const split=source.search(keyHeading);
 const body=split<0?source:source.slice(0,split);
 const keyText=split<0?'':source.slice(split).replace(keyHeading,'');
 const keys=new Map(), conflicting=new Set();
 for(const m of keyText.matchAll(/(?:^|\s)(\d+)[.)\-:]\s*\(?([A-D])\)?(?=\s|$)/gi)){
  const number=Number(m[1]),answer=m[2].toUpperCase();
  if(keys.has(number)&&keys.get(number)!==answer)conflicting.add(number);
  keys.set(number,answer);
 }
 const starts=[...body.matchAll(/^[ \t]*(?:Q\.?[ \t]*)?(\d+)[.)][ \t]+/gim)];
 const counts=new Map();for(const m of starts)counts.set(Number(m[1]),(counts.get(Number(m[1]))||0)+1);
 const rows=[],errors=[];
 if(!starts.length&&body.trim())errors.push('No numbered questions found.');
 for(let i=0;i<starts.length;i++){
  const m=starts[i],number=Number(m[1]),block=body.slice(m.index+m[0].length,starts[i+1]?.index??body.length).trim();
  const optionLine=/^[ \t]*(?:\(([A-D])\)|([A-D])[.)])[ \t]+/gim;
  const options=[...block.matchAll(optionLine)];
  if(options.length!==4||options.some((o,j)=>(o[1]||o[2]).toUpperCase()!=='ABCD'[j])){
   errors.push('Question '+number+': expected four separate A–D options.');continue;
  }
  let tail=block.slice(options[3].index+options[3][0].length);
  const inline=tail.match(/\n\s*(?:Correct\s+)?(?:Answer|Ans)\s*[:.\-]\s*(?:Option\s*)?\(?([A-D])\)?\b/i);
  const answer=inline?.[1].toUpperCase()||(!conflicting.has(number)&&counts.get(number)===1?keys.get(number):null);
  if(!answer){errors.push('Question '+number+': missing or ambiguous answer key.');continue;}
  let explanation='';
  if(inline){
   const rest=tail.slice(inline.index+inline[0].length);
   explanation=rest.match(/\s*\n\s*Explanation\s*[:.\-]\s*([\s\S]*)/i)?.[1].trim()||'';
   tail=tail.slice(0,inline.index);
  }else{
   // Remove a standalone section heading before the next numbered question.
   tail=tail.replace(/\n\s*(?:General Awareness|General Intelligence(?: and Reasoning)?|Quantitative Aptitude|Elementary Mathematics|English(?: Language(?: and Comprehension)?)?)\s*$/i,'');
  }
  const values=options.map((o,j)=>j===3?tail.trim():block.slice(o.index+o[0].length,options[j+1].index).trim());
  if(values.some(v=>!v)){errors.push('Question '+number+': an option is empty.');continue;}
  rows.push({...metadata,prompt:block.slice(0,options[0].index).trim(),options:values,correct:answer,explanation});
 }
 return {rows,errors};
}
