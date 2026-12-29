import test from 'node:test';
import assert from 'node:assert/strict';
import {cognitiveModules,drillConfig,generateCognitive} from '../public/cognitive-engine.js';
let seed=123456;const rng=()=>((seed=(1664525*seed+1013904223)>>>0)/2**32);
test('eight new cognitive drills have unique IDs and difficulty-based hard deadlines',()=>{assert.equal(cognitiveModules.length,8);assert.equal(new Set(cognitiveModules.map(m=>m.id)).size,8);for(const m of cognitiveModules){let configs=['easy','medium','hard'].map(l=>drillConfig(m.id,l,'timed'));assert.ok(configs[0].limitMs>configs[1].limitMs&&configs[1].limitMs>configs[2].limitMs);assert.deepEqual(configs.map(x=>x.count),[10,12,15]);assert.equal(drillConfig(m.id,'medium','practice').count,6)}});
test('fresh generated drills always have exactly one correct choice',()=>{for(const m of cognitiveModules)for(const l of ['easy','medium','hard'])for(let i=0;i<150;i++){const q=generateCognitive(m.id,l,rng);assert.ok(q.explanation);assert.ok([2,4].includes(q.options.length));assert.equal(new Set(q.options).size,q.options.length);assert.equal(q.options.filter(x=>x===q.answer).length,1)}});
test('pattern options all differ; form match exactly equals reference',()=>{for(let i=0;i<100;i++){const f=generateCognitive('form-perception','hard',rng);assert.equal(f.answer,f.figure.cells.join(','));const v=generateCognitive('visualisation','hard',rng);assert.notEqual(v.answer,v.figure.cells.join(','));assert.ok(v.options.every(a=>a.split(',').length===v.figure.cells.length));}});
test('memory and auditory answers agree with stimuli',()=>{for(let i=0;i<100;i++){const w=generateCognitive('working-memory','hard',rng);assert.equal(w.answer,w.memoryText.split(' ').reverse().join(' '));const m=generateCognitive('map-memory','hard',rng);assert.ok(Object.values(m.memoryFigure.cells).includes(m.answer));const a=generateCognitive('auditory-discrimination','hard',rng);assert.equal(a.answer,a.tones[0]===a.tones[1]?'Same':'Different');const f=generateCognitive('selection-attention','hard',rng);assert.equal(f.answer,f.text.split(' ')[Math.floor(f.text.split(' ').length/2)]==='←'?'Left':'Right')}});

import {spaceQuestionOrder} from '../public/cognitive-engine.js';
test('space perception mixes both question orientations and both anchor locations',()=>{
 for(const n of [6,10,12,15]){const order=spaceQuestionOrder(n,rng);assert.equal(order.length,n);assert.ok(order.includes(true)&&order.includes(false));assert.ok(Math.abs(order.filter(Boolean).length-order.filter(x=>!x).length)<=1)}
 const origins=new Set(),targets=new Set(),directions={ '-1,0':'North','0,1':'East','1,0':'South','0,-1':'West','-1,1':'North-east','1,1':'South-east','1,-1':'South-west','-1,-1':'North-west'};
 for(const l of ['easy','medium','hard'])for(const reversed of [false,true])for(let i=0;i<120;i++){
  const q=generateCognitive('space-perception',l,rng,reversed),labels=q.figure.cells;
  const a=Number(Object.keys(labels).find(k=>labels[k]==='A')),b=Number(Object.keys(labels).find(k=>labels[k]==='B'));
  assert.ok(a!==b&&a>=0&&a<25&&b>=0&&b<25);origins.add(a);targets.add(b);
  const from=reversed?b:a,to=reversed?a:b,dr=Math.sign(Math.floor(to/5)-Math.floor(from/5)),dc=Math.sign(to%5-from%5);
  assert.equal(q.answer,directions[dr+','+dc]);assert.equal(q.prompt,reversed?'Which direction is A from B?':'Which direction is B from A?')
 }
 assert.ok(origins.size>10&&targets.size>10)
});

test('space perception timed challenge gives 5, 4 and 3 seconds',()=>{assert.deepEqual(['easy','medium','hard'].map(l=>drillConfig('space-perception',l,'timed').limitMs),[5000,4000,3000])});

test('working memory increases character variety but never exceeds six',()=>{let lengths=[new Set(),new Set(),new Set()];for(const [d,l] of ['easy','medium','hard'].entries())for(let i=0;i<150;i++){const q=generateCognitive('working-memory',l,rng),s=q.memoryText.split(' ');lengths[d].add(s.length);assert.ok(s.length<=[4,5,6][d]&&s.length>=[3,4,5][d]);assert.ok(s.some(x=>/^\d$/.test(x)));if(d===0) assert.ok(s.every(x=>/^\d$/.test(x)));else assert.ok(s.some(x=>/^[A-Z]$/.test(x)));if(d===2)assert.ok(s.some(x=>/[^0-9A-Z]/.test(x)));else assert.ok(s.every(x=>/^[0-9A-Z]$/.test(x)));assert.equal(q.answer,[...s].reverse().join(' '))}assert.ok(lengths.every(x=>x.size===2))});
test('flanker hard varies odd 5, 7 and 9 arrows while other levels retain their counts',()=>{const counts=new Set();for(let i=0;i<200;i++){for(const [l,expected] of [['easy',5],['medium',7],['hard',null]]){const q=generateCognitive('selection-attention',l,rng),arrows=q.text.split(' ');if(expected)assert.equal(arrows.length,expected);else{assert.ok([5,7,9].includes(arrows.length));counts.add(arrows.length)}assert.equal(q.answer,arrows[(arrows.length-1)/2]==='←'?'Left':'Right')}}assert.deepEqual([...counts].sort(),[5,7,9])});
