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
// Accept numbered blocks with A–D options and an inline Answer: A line.
// Unrecognized blocks are retained as validation errors for manual review.
export function parseQuestionText(text,metadata){
  const blocks=text.trim().split(/\n(?=\s*\d+[.)]\s+)/).filter(Boolean);
  const rows=[], errors=[];
  for(let i=0;i<blocks.length;i++){
    const b=blocks[i].trim();
    const match=b.match(/^\s*\d+[.)]\s+([\s\S]*?)\n\s*A[.)]\s*([\s\S]*?)\n\s*B[.)]\s*([\s\S]*?)\n\s*C[.)]\s*([\s\S]*?)\n\s*D[.)]\s*([\s\S]*?)\n\s*(?:Answer|Ans)\s*[:.-]\s*([A-D])\b(?:\s*\n\s*Explanation\s*[:.-]\s*([\s\S]*))?\s*$/i);
    if(!match){errors.push('Block '+(i+1)+': expected a numbered question, A–D on separate lines, and Answer: A.');continue;}
    rows.push({...metadata,prompt:match[1].trim(),options:match.slice(2,6).map(s=>s.trim()),correct:match[6].toUpperCase(),explanation:match[7]?.trim()||''});
  }
  return {rows,errors};
}
