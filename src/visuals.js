const paths={tests:'M5 3h14v18H5z M9 8h6M9 12h6M9 16h4',history:'M3 11a9 9 0 1 1 2 7 M3 5v6h6M12 7v6l4 2',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',check:'M4 12l5 5L20 6',arrow:'M4 12h16m-6-6 6 6-6 6',back:'M20 12H4m6-6-6 6 6 6',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',mix:'M3 6h3c5 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',date:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16',settings:'M3 7h4m5 0h9M3 17h9m5 0h4M7 5h5v4H7zM12 15h5v4h-5z',flag:'M5 21V4q3-3 8 0t7 0v10q-3 3-7 0t-8 0',pause:'M8 5v14m8-14v14',close:'M6 6l12 12M6 18 18 6',save:'M4 4h13l3 3v13H4zM8 4v6h8V4M8 20v-6h8v6',target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',pen:'M4 16 16 4l4 4L8 20H4zM13 7l4 4'};
function ic(k,n=18){return `<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`}
const logoMark=`<div class="brand brand-mark" role="img" aria-label="Testbank"><svg width="35" height="36" viewBox="0 0 36 36" aria-hidden="true"><rect x="1" y="1" width="34" height="34" fill="#007968" rx="10"/><path fill="white" d="M7 10q6-1 10 2v15q-4-3-10-2zM29 10q-6-1-10 2v15q4-3 10-2z"/><path stroke="#007968" stroke-width="2.5" d="m11 16 5 5L27 9" fill="none"/><path stroke="#ffce5e" stroke-width="3" d="m20 17 8-9" fill="none"/></svg></div>`
const logo=`<div class="brand"><svg width="35" height="36" viewBox="0 0 36 36" aria-hidden="true"><rect x="1" y="1" width="34" height="34" fill="#007968" rx="10"/><path fill="white" d="M7 10q6-1 10 2v15q-4-3-10-2zM29 10q-6-1-10 2v15q4-3 10-2z"/><path stroke="#007968" stroke-width="2.5" d="m11 16 5 5L27 9" fill="none"/><path stroke="#ffce5e" stroke-width="3" d="m20 17 8-9" fill="none"/></svg>Testbank</div>`
const art=`<svg aria-hidden="true" viewBox="0 0 450 185">
<g stroke="#288c78" fill="none" stroke-width="1.6"><path stroke-dasharray="5 6" d="M13 110q28-57 64-46t2-14Q60 71 150 72M322 135q59 2 86-41t-16-29q-16 14 30 22"/><circle cx="350" cy="37" r="5"/><path d="m102 128 6 6m-6 0 6-6M384 114l8 8m-8 0 8-8M123 21v18m-9-9h18"/></g>
<g transform="translate(124 60) rotate(-15)" stroke="#173f40" stroke-width="2.4" stroke-linejoin="round">
<path d="M0 6h132v101H0z" fill="#75baa5"/><path d="M0 0h132v99H0z" fill="#fffdf4"/><path d="M21 0v99" stroke="#ef956d" stroke-width="1.4"/>
<path d="M0 18h132M0 34h132M0 50h132M0 66h132M0 82h132" stroke="#bbd6c9" stroke-width="1.4"/>
<path d="M-5 10H7m-12 15H7m-12 15H7m-12 15H7m-12 15H7m-12 15H7" stroke-width="4" stroke-linecap="round"/>
<path d="M35 77 56 25 87 77Z" fill="#ffdc75"/><path d="M48 68l10-23 13 23Z" fill="#ffffef"/></g>
<g transform="translate(239 12) rotate(12)" stroke="#143c3b" stroke-width="2.6"><rect y="6" width="102" height="139" rx="14" fill="#196459"/><rect width="102" height="139" rx="14" fill="#48bca2"/><rect x="11" y="13" width="80" height="32" rx="5" fill="#ecfff1"/>
<text x="82" y="36" text-anchor="end" fill="#143c3b" stroke="none" font-family="monospace" font-size="19">3.14</text>
${Array.from({length:15},(_,i)=>`<rect x="${11+i%4*21}" y="${55+Math.floor(i/4)*19}" rx="4" width="16" height="${i==11?34:15}" fill="${i==11||i==3?'#ffce61':i%4==3?'#164943':'#fffdf3'}" stroke-width="1.8"/>`).join('')}
<path d="M78 99h8m-4-4v8" stroke-width="2"/></g>
<g transform="translate(361 46) rotate(24)" stroke="#153d3d" stroke-width="2.2" stroke-linejoin="round"><path fill="#ffcd52" d="M0 0h15v95l-7 19-8-19z"/><path fill="#fff1c6" d="M0 94h15l-7 20z"/><path fill="#153d3d" d="M5 106h6l-3 8z"/><rect y="-6" width="15" height="18" rx="4" fill="#f9947e"/><path d="M0 9h15v7H0z" fill="white"/><path d="M5 17v76" stroke="#fff3b1"/></g>
<path fill="#ffce54" stroke="#214240" stroke-width="1.6" d="m65 92 4 12 12 4-12 4-4 12-4-12-12-4 12-4zM395 19l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/></svg>`
Object.assign(paths,{moon:'M21 13a9 9 0 1 1-10-10 8 8 0 0 0 10 10Z',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',upload:'M3 14v6h18v-6M12 16V3M6 9l6-6 6 6',math:'M3 7h7M6.5 3.5v7M14 7h7M4 15l5 5m0-5-5 5m10-4h7m-7 4h7',reason:'M7 3 2 11l10 10 10-10-5-8zM2 11h20M7 3l5 18 5-18',globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20z'})
Object.assign(paths,{
 bookmark:'M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z',
 trash:'M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7m4-7v7',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',
 expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 shrink:'M9 4v5H4m11-5v5h5m0 6h-5v5m-6 0v-5H4',
 doc:'M7 3h8l4 4v14H7z M14 3v5h5 M10 12h6 M10 16h6',
 help:'M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20 M9.3 9.3a2.8 2.8 0 0 1 5.4.9c0 1.8-2.7 2.2-2.7 3.8 M12 17.5h.01',
 lang:'M4 5h8 M8 3v2 M6 5c0 4 2.5 7 6 9 M11 5c-1 4-3.5 7-7 9 M13 19l3.5-9 3.5 9 M14.2 16h4.6',
 user:'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 logout:'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9',
 shield:'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
 key:'M21 2l-2 2m-7.6 7.6a5.5 5.5 0 1 1-7.8 7.8 5.5 5.5 0 0 1 7.8-7.8zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4',
 home:'M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1z',
 chevron:'M9 6l6 6-6 6',
 menu:'M4 6h16M4 12h16M4 18h16',
 layers:'M12 3 3 8l9 5 9-5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5'
});
export {ic,logo,logoMark,art};
