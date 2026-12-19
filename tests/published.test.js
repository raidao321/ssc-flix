import test from 'node:test';
import assert from 'node:assert/strict';
import {database} from './private-db.js';
import * as cloud from '../src/cloud.js';
test('no anonymous access, no workspace for a different authenticated user',async()=>{
 database({},false);
 await assert.rejects(cloud.authorize(),/cannot open/);
 assert.equal(cloud.currentUser(),undefined);
 await assert.rejects(cloud.read('tb_questions'),/Sign in/);
});
test('authenticated pages include all 1200 questions, history writes are idempotent',async()=>{
 database({questions:Array.from({length:1200},(_,id)=>({id})),attempts:[]});
 await cloud.authorize();
 assert.equal((await cloud.read('tb_questions')).length,1200);
 const result={id:'r1',status:'completed',answers:[0],updated_at:new Date().toISOString()};
 await cloud.write('tb_attempts',[result]);
 await cloud.write('tb_attempts',[result]);
 assert.deepEqual(await cloud.read('tb_attempts'),[result]);
});
