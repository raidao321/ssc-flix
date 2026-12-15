import test from 'node:test';
import assert from 'node:assert/strict';
import {demoQuestions} from '../src/core.js';
import {fullPapers,sectionalPapers,buildFullTest} from '../src/catalog.js';
test('catalogues group by paper or subject',()=>{
 const qs=demoQuestions();
 assert.equal(fullPapers(qs).length,1);
 assert.equal(fullPapers(qs)[0].subjects.length,4);
 assert.equal(sectionalPapers(qs).length,4);
 const extra={...qs[0],shift:'2'};
 assert.equal(sectionalPapers([...qs,extra],true).length,5);
 assert.equal(sectionalPapers([...qs,extra],false).length,4);
});
test('full test samples requested subject counts without replacement',()=>{
 const qs=demoQuestions();
 const result=buildFullTest(qs,'Demo',[{subject:'Quantitative Aptitude',count:2},{subject:'English',count:1}],()=>0);
 assert.equal(result.questions.length,3);
 assert.equal(new Set(result.questions.map(q=>q.id)).size,3);
 assert.equal(result.questions.filter(q=>q.subject==='English').length,1);
});
test('full test reports missing subjects and shortages',()=>{
 const qs=demoQuestions();
 assert.match(buildFullTest(qs,'Demo',[{subject:'English',count:1}]).error,/two subjects/);
 assert.match(buildFullTest(qs,'Demo',[{subject:'English',count:10},{subject:'Reasoning',count:1}]).error,/only 2/);
});
