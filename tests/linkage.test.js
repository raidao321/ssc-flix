import test from 'node:test';
import assert from 'node:assert/strict';
import {validateImport,groupQuestions,makeAttempt} from '../src/core.js';
import {pyqGroups} from '../src/pyq.js';
import {classifyQuestion} from '../src/classify.js';
import {parseQuestionText} from '../src/pdf.js';
const paper={exam:'SSC CHSL',year:'2025',tier:'Tier-I',date:'2025-11-12',shift:'1'};
const items=[
 {...paper,prompt:'Find 20 percent of 150.',options:['10','20','30','40'],correct:'C'},
 {...paper,prompt:'Choose the synonym of brief.',options:['Long','Short','Late','Wide'],correct:'B'},
 {...paper,prompt:'Which house is the lower house of Parliament?',options:['Rajya Sabha','Lok Sabha','Assembly','Council'],correct:'B'},
 {...paper,prompt:'Find the next number: 2, 4, 8.',options:['10','12','16','20'],correct:'C'}
];
test('one mixed paper feeds all views using the same question IDs',()=>{
 const {valid:qs,errors}=validateImport(JSON.stringify(items),'json');
 assert.deepEqual(errors,[]);assert.equal(new Set(qs.map(q=>q.id)).size,4);
 assert.ok(qs.every(q=>q.classificationReview));
 const full=pyqGroups(qs,'full'),sections=pyqGroups(qs,'sectional'),chapters=groupQuestions(qs,'chapter');
 assert.equal(full.length,1);assert.equal(sections.length,4);assert.equal(chapters.length,4);
 const ids=groups=>groups.flatMap(g=>g.questions.map(q=>q.id)).sort();
 assert.deepEqual(ids(full),ids(sections));assert.deepEqual(ids(full),ids(chapters));
 assert.deepEqual(ids(full),qs.map(q=>q.id).sort());
 const attempt=makeAttempt(qs,{title:'Custom',mode:'practice',positive:2,negative:0.5});
 assert.deepEqual(attempt.questions.map(q=>q.id),qs.map(q=>q.id));
});
test('classification suggestions are reviewable, explicit labels retained, unknowns recoverable',()=>{
 assert.equal(classifyQuestion('Find 20 percent of 150').chapter,'Percentage');
 assert.equal(classifyQuestion('Unfamiliar prompt').chapter,'Unclassified');
 assert.deepEqual(classifyQuestion('Find 20 percent of 150','Maths','My chapter'),
  {subject:'Maths',chapter:'My chapter',classificationReview:false});
});
test('correcting labels or reordering options does not import a duplicate',()=>{
 const first=validateImport(JSON.stringify(items),'json').valid;
 const edited={...items[0],subject:'Maths',chapter:'Percentages',options:[...items[0].options].reverse(),correct:'B'};
 const result=validateImport(JSON.stringify([edited]),'json',first);
 assert.equal(result.valid.length,0);assert.match(result.errors[0],/duplicate/);
});
test('numbered paper accepts trailing answer key and rejects ambiguous keys',()=>{
 const source='SSC CHSL\n1. Find 20 percent of 150.\nA. 10\nB. 20\nC. 30\nD. 40\n2. Choose the synonym of brief.\n(A) Long\n(B) Short\n(C) Late\n(D) Wide\nAnswer Key\n1. C 2. B';
 const parsed=parseQuestionText(source,paper);assert.deepEqual(parsed.errors,[]);
 assert.equal(parsed.rows.length,2);assert.equal(parsed.rows[0].correct,'C');
 const ambiguous=parseQuestionText(source+'\n1. A',paper);
 assert.equal(ambiguous.rows.length,1);assert.match(ambiguous.errors[0],/ambiguous/);
});
