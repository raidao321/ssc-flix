import test from 'node:test';
import assert from 'node:assert/strict';
import {database} from './private-db.js';
import {read,write,loadDiagrams} from '../src/cloud.js';

test('one catalogue read, selective diagrams, safe question and history writes',async()=>{
 const paperImages=['picture',null,null,null,null];
 const db=database({questions:Array.from({length:2375},(_,id)=>({id:String(id),prompt:'Text',...(id<2?{paperImages}:{})})),attempts:[]});
 const fetchMock=globalThis.fetch, calls=[];
 globalThis.fetch=(url,init)=>{calls.push([url,init.body]);return fetchMock(url,init);};
 const rows=await read('tb_questions');
 assert.equal(rows.length,2375);
 assert.equal(calls.length,1);
 assert.equal(rows[0].paperImages,undefined);
 await assert.rejects(write('tb_questions',[rows[0]]),/Load diagrams/);
 await loadDiagrams([rows[0],rows[0],rows[2]]);
 await loadDiagrams([rows[0]]);
 assert.equal(calls.length,2);
 assert.deepEqual(JSON.parse(calls[1][1]),{ids:['0']});
 assert.deepEqual(rows[0].paperImages,paperImages);
 assert.equal(rows[1].diagramsPending,true);
 await write('tb_questions',[{...rows[0],bookmarked:true}]);
 assert.deepEqual(db.questions[0].paperImages,paperImages);
 await write('tb_attempts',[{id:'result',questions:rows.slice(0,2)}]);
 for(const q of db.attempts[0].questions){
  assert.equal(q.paperRef,true);
  assert.equal(q.paperImages,undefined);
  assert.equal(q.diagramsPending,undefined);
 }
});
test('missing images can be retried without dropping their references',async()=>{
 const db=database({questions:[{id:'1',paperImages:[]}],attempts:[]});
 const rows=await read('tb_questions');
 await assert.rejects(loadDiagrams(rows),/Diagram unavailable/);
 assert.equal(rows[0].diagramsPending,true);
 db.questions[0].paperImages=[null,'a','b','c','d'];
 await loadDiagrams(rows);
 assert.deepEqual(rows[0].paperImages,db.questions[0].paperImages);
 assert.equal(rows[0].diagramsPending,undefined);
});
