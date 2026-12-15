import test from 'node:test';
import assert from 'node:assert/strict';
import {scopedQuestions,scopedAttempts,examOptions} from '../src/scope.js';
test('exam scope includes only matching questions and complete single-exam attempts',()=>{
 const qs=[{id:'g',exam:'SSC GD'},{id:'c',exam:'SSC CGL'},{id:'d',exam:'SSC GD',deleted:true}];
 const attempts=[{id:'g',questions:[qs[0]]},{id:'c',questions:[qs[1]]},{id:'mixed',questions:qs.slice(0,2)},{id:'deleted',questions:[qs[0]],deleted:true}];
 assert.deepEqual(scopedQuestions(qs,' ssc  gd ').map(q=>q.id),['g']);
 assert.deepEqual(scopedAttempts(attempts,'SSC GD').map(a=>a.id),['g']);
 assert.deepEqual(scopedAttempts(attempts,'').map(a=>a.id),['g','c','mixed']);
 assert.equal(examOptions(qs).filter(x=>x.toLowerCase()==='ssc gd').length,1);
});
