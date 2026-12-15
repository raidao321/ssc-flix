import test from 'node:test';
import assert from 'node:assert/strict';
import {pyqGroups,filterPyqs,dateShiftKey,dateShiftLabel,paperTitle,matchingAttempt} from '../src/pyq.js';
import {validateImport} from '../src/core.js';
const base={exam:'SSC CGL',year:'2025',tier:'Tier-I',date:'2025-09-01',shift:'1',subject:'Maths'};
const qs=[{...base,id:'a'},{...base,id:'b',subject:'English'},{...base,id:'c',shift:'2'},{...base,id:'d',tier:'Tier-II'},{...base,id:'e',year:'2024',date:'2024-09-01'}];
test('full and sectional papers retain date, tier and shift identity',()=>{
 const full=pyqGroups(qs), sectional=pyqGroups(qs,'sectional');
 assert.equal(full.length,4);assert.equal(sectional.length,5);
 assert.equal(full.find(g=>g.questions.length===2).subjects.length,2);
 const filtered=filterPyqs(full,{year:'2025',tier:'Tier-I',dateShift:dateShiftKey(base)});
 assert.equal(filtered.length,1);assert.match(dateShiftLabel(base),/1 Sept.*Shift 1/);
 assert.match(paperTitle(filtered[0]),/SSC CGL.*2025.*Tier-I/);
});
test('legacy labels and matching completed exam attempts',()=>{
 const g=pyqGroups([{id:'x',exam:'SSC GD',year:'2024',shift:'Sample',subject:'GK'}])[0];
 const attempts=[{mode:'practice',status:'completed',questions:g.questions,completed:30},
  {mode:'exam',status:'active',questions:g.questions},{mode:'exam',status:'completed',questions:g.questions,completed:10}];
 assert.equal(matchingAttempt(g,attempts),attempts[2]);assert.equal(dateShiftLabel(g),'Sample');
});
test('import retains paper metadata',()=>{
 const r=validateImport('exam,year,tier,date,shift,subject,chapter,prompt,option_a,option_b,option_c,option_d,correct\nSSC CGL,2025,Tier-I,2025-09-01,1,Maths,Ratio,Question,1,2,3,4,A','csv',[]);
 assert.equal(r.errors.length,0);assert.equal(r.valid[0].tier,'Tier-I');assert.equal(r.valid[0].date,'2025-09-01');
});
