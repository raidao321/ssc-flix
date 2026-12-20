import test from 'node:test';
import assert from 'node:assert/strict';
import {renderMathText} from '../src/math.js';
import {paperImage} from '../src/portal.js';

test('stacked fractions and nested radicals in real CGL algebra and simplification',()=>{
 const x=renderMathText('Simplify: √(1 + x/121) + (√3 + 1)/(√3 − 1)');
 assert.equal((x.match(/<mfrac>/g)||[]).length,2);
 assert.equal((x.match(/<msqrt>/g)||[]).length,3);
 assert.match(x,/<mfrac><mrow><mi>x<\/mi><\/mrow><mrow><mn>121<\/mn>/);
});
test('mixed, vulgar and nested fractions and powers',()=>{
 const x=renderMathText('3 2/7 × (x² + y³)/(2xy) + 16⅔%');
 assert.equal((x.match(/<mfrac>/g)||[]).length,3);
 assert.equal((x.match(/<msup>/g)||[]).length,2);
 assert.match(x,/<mn>3<\/mn><mfrac>/);
});
test('units, dates, ordinary words and unsafe HTML stay literal',()=>{
 assert.equal(renderMathText('10 km/h on 01/10/2026 and/or'), '10 km/h on 01/10/2026 and/or');
 assert.equal(renderMathText('<img src=x onerror=alert(1)>'),'&lt;img src=x onerror=alert(1)&gt;');
 assert.equal(renderMathText('1/2/3'),'1/2/3');
});
test('bilingual prompt and option math render while other subjects stay text',()=>{
 const q={subject:'Maths',prompt:'यदि x = 1/2 है',options:['√2/3','2','3','4']};
 assert.match(paperImage(q,0),/यदि.*<mfrac>/);
 assert.match(paperImage(q,1),/<msqrt>/);
 assert.equal(paperImage({...q,subject:'English'},1),'√2/3');
});
test('original scans still use the PDF image rather than converted text',()=>{
 const q={subject:'Maths',prompt:'1/2',options:['A','B','C','D'],paperImages:['UklGRABC',null,null,null,null],sourceText:'scan-v1'};
 assert.match(paperImage(q,0),/data:image\/webp;base64,UklGRABC/);
 assert.doesNotMatch(paperImage(q,0),/<math /);
});
test('restored algebra products, fractional powers and aleph symbols render as MathML',()=>{
 const p=renderMathText('(2ak)/(k² + 1) + (p²)/(qr) + (q²)/(rp)');
 assert.equal((p.match(/<mfrac>/g)||[]).length,3);
 assert.match(renderMathText('(6.25)^(3/2)'),/<msup>.*<mfrac>/);
 assert.match(renderMathText('2^(ℵ₀)'),/<msup>.*<msub>/);
 assert.match(renderMathText('cos²(α + β)'),/<msup>.*mathvariant="normal">cos/);
});
test('CGL trigonometric fractions, geometry ratios, dot products and prose parentheses',()=>{
 for(const s of ['(sec² θ − cosec² θ)/(sec² θ + cosec² θ)','(AD)/(DB)','(sec A ⋅ csc A)/(tan A + cot A)','(Use π = (22)/(7))','(5,13/3)']) assert.match(renderMathText(s),/<mfrac>/,s);
});
