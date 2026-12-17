export function wrapScan(img){
 if(!img.isConnected||img.closest(".zoom"))return
 const box=img.parentNode,w=img.naturalWidth,h=img.naturalHeight
 const limit=Math.floor(box.clientWidth/1.12)
 if(w<=limit||limit<140)return
 let c=document.createElement('canvas'),ctx=c.getContext('2d')
 c.width=w;c.height=h;ctx.drawImage(img,0,0)
 let pix=ctx.getImageData(0,0,w,h).data
 const dark=(x,y)=>pix[(y*w+x)*4]<178
 let lines=[],top=-1
 for(let y=0;y<=h;y++){
  let ink=false
  for(let x=0;x<w&&y<h;x++)if(dark(x,y)){ink=true;break}
  if(ink&&top<0)top=y
  if(!ink&&top>=0){lines.push([top,y]);top=-1}
 }
 if(!lines.length||lines.some(([t,b])=>b-t<10))return
 let parts=[]
 for(let [t,b] of lines){
  let blank=Array.from({length:w},(_,x)=>{for(let y=t;y<b;y++)if(dark(x,y))return false;return true})
  let x=0
  while(x<w){
   while(blank[x])x++
   if(x>=w)break
   let end=Math.min(w,x+limit)
   if(end<w)while(end>x&&!(blank[end]&&blank[end-1]&&blank[end-2]))end--
   if(end<=x)return
   let y=Math.max(0,t-1)
   parts.push([x,y,end-x,Math.min(h,b+1)-y])
   x=end
  }
 }
 c.width=limit;c.height=parts.reduce((s,a)=>s+a[3]+7,0)
 let y=0
 for(let [l,t,d,k] of parts){ctx.drawImage(img,l,t,d,k,0,y,d,k);y+=k+7}
 c.style.width='100%';c.setAttribute('aria-label',img.alt);img.replaceWith(c)
}

// The offline app embeds JSON arrays. Never evaluate scripts from an imported file.
export function readOfflineBank(raw){
 const bankLine=raw.match(/^const bank=(\[.*\]),scans=(\[.*\]);?\s*$/m);
 const practiceLine=raw.match(/^const practice=(\[.*\]);?\s*$/m);
 if(!bankLine||!practiceLine||!raw.includes("date:'2025-11-'+q.day"))throw Error('Choose the CHSL 2025 Testbank HTML file.');
 const bank=JSON.parse(bankLine[1]),scans=JSON.parse(bankLine[2]),practice=JSON.parse(practiceLine[1]);
 const subjects=['Maths','Reasoning','English','General Awareness'];
 if(bank.length!==scans.length||bank.length+practice.length>2000)throw Error('The question bank and scans do not match.');
 const rows=[...bank,...practice].map((q,index)=>{
  const pyq=index<bank.length;
  return {exam:pyq?'SSC CHSL':'SSC '+q.exam,subject:pyq?'Maths':subjects[q.sub],chapter:q.topic,
   prompt:q.q,options:q.o,correct:q.key,explanation:q.why||'',year:pyq?'2025':'',
   date:pyq?'2025-11-'+String(q.day).padStart(2,'0'):'',shift:pyq?q.shift:'',kind:pyq?'PYQ':'Practice',
   num:pyq?Number(q.num):null,page:pyq?Number(q.page):null};
 });
 for(const pair of scans){
  if(!Array.isArray(pair)||pair.length!==2||pair.some(set=>!Array.isArray(set)||set.length!==5||
   set.some(img=>typeof img!=='string'||!/^UklGR[A-Za-z0-9+/]+=*$/.test(img))))throw Error('Invalid question scans in the selected file.');
 }
 return {rows,scans};
}

let db;
function connect(){
 if(!db)db=new Promise((resolve,reject)=>{
  const request=indexedDB.open('testbank-question-scans',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('scans');
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error);
 });
 return db;
}
export async function storeScans(records){
 const database=await connect();
 return new Promise((resolve,reject)=>{
  const tx=database.transaction('scans','readwrite'),store=tx.objectStore('scans');
  if(records===null)store.clear();
  else for(const [key,pair] of records)store.put(pair,key);
  tx.oncomplete=()=>resolve();
  tx.onabort=()=>reject(tx.error);
 });
}
export async function showScans(id,lang,zoom){
 const imgs=[...document.querySelectorAll('[data-scan]')];
 if(!imgs.length)return;
 try{
  const database=await connect();
  const pair=await new Promise((resolve,reject)=>{
   const request=database.transaction('scans').objectStore('scans').get(id);
   request.onsuccess=()=>resolve(request.result);
   request.onerror=()=>reject(request.error);
  });
  if(!pair)throw Error('Missing scans');
  for(const img of imgs){
   if(!img.isConnected)continue;
   img.onload=()=>{
    if(zoom)img.style.width=img.naturalWidth*1.55+'px';
    else if(img.closest('.prompt'))wrapScan(img);
   };
   img.src='data:image/webp;base64,'+pair[lang==='hi'?1:0][Number(img.dataset.scan)];
  }
 }catch{
  for(const img of imgs)if(img.isConnected)img.replaceWith('Scan unavailable on this device. Select English to view text.');
 }
}
