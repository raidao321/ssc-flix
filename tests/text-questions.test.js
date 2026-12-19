import test from 'node:test';
import assert from 'node:assert/strict';
import {paperImage} from '../src/portal.js';
test('diagrams supplement selectable prompts and leave plain options as text',()=>{
 const q={sourceText:'text-v1',prompt:'Count <triangles>',chapter:'Counting',options:['12','13','14','15'],paperImages:['img',null,null,null,null]};
 assert.match(paperImage(q,0),/^Count &lt;triangles&gt;.*<img/);
 assert.equal(paperImage(q,1),'12');
 delete q.paperImages;
 assert.equal(paperImage(q,0),'Count &lt;triangles&gt;');
});
test('numeric grids render as selectable table cells',()=>{
 const html=paperImage({prompt:'Find the missing number.\n12 | 8\n4 | ?'},0);
 assert.match(html,/<td>12<\/td><td>8<\/td>/);
 assert.match(html,/<td>4<\/td><td>\?<\/td>/);
});
