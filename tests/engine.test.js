import test from 'node:test';
import assert from 'node:assert/strict';
import {modules,levels,generate,choices,median,quizScore,normalizedError,trackingScore,targetAt,reactionScore} from '../public/engine.js';
let seed=42;const rng=()=>((seed=(1664525*seed+1013904223)>>>0)/2**32);
test('all quiz generators have four unique answers, one correct, explanations, across levels',()=>{for(const m of modules.filter(m=>m.kind==='quiz'))for(const level of Object.keys(levels))for(let i=0;i<120;i++){const q=generate(m.id,level,rng,i);assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert.equal(q.options.filter(a=>a===q.answer).length,1);assert.ok(q.explanation)}});
test('heading matches dial, normalized wraparound',()=>{for(let i=0;i<50;i++){const q=generate('instruments','medium',rng,0);assert.equal(q.answer,String(q.visual.value).padStart(3,'0')+'°');assert.ok(q.visual.value>=0&&q.visual.value<360)}});
test('speed, altitude and vertical rate units match displayed values',()=>{for(const [i,unit] of [[1,' kt'],[2,' ft'],[3,' ft/min']])for(let k=0;k<40;k++){const q=generate('instruments','hard',rng,i);assert.equal(q.answer,q.visual.value+unit)}});
test('attitude answer uses explicit pitch/bank labels',()=>{for(let i=0;i<20;i++){const q=generate('instruments','easy',rng,4);assert.equal(q.answer,q.visual.pitch+', '+q.visual.bank)}});
test('memory pattern is preserved exactly',()=>{const q=generate('memory','hard',rng);assert.equal(q.answer,q.memorize);assert.equal(q.memorize.split(' ').length,6)});
test('line length ratio exact and time estimate consistent',()=>{const q=generate('estimate','medium',rng,0);assert.equal(q.answer,(q.visual.long/q.visual.short)+'×');const r=generate('estimate','medium',rng,1);assert.equal(r.answer,r.interval/1000+' seconds')});
test('median empty, singleton, odd and even values',()=>{assert.equal(median([]),null);assert.equal(median([8]),8);assert.equal(median([9,1,3]),3);assert.equal(median([8,1,3,5]),4)});
test('quiz scores omit incorrect response times and count timeout',()=>{assert.deepEqual(quizScore([{correct:true,ms:100},{correct:false,ms:10,timeout:true},{correct:true,ms:300}]),{attempted:3,correct:2,accuracy:67,medianMs:200,misses:1});assert.equal(quizScore([]).accuracy,null)});
test('reaction scores distinguish early and missed trials',()=>{assert.deepEqual(reactionScore([{type:'early'},{type:'miss'},{type:'hit',ms:220}]),{correct:1,attempted:3,medianMs:220,misses:1,falseStarts:1});assert.equal(reactionScore([]).medianMs,null)});
test('normalized tracking error and target boundaries',()=>{assert.equal(normalizedError(0,0,0,0),0);assert.equal(normalizedError(0,0,1,1),1);assert.equal(trackingScore([]),null);assert.equal(trackingScore([0,.5,1]),50);for(let t=0;t<100;t+=.1){let {x,y}=targetAt(t,1.4);assert.ok(x>=0&&x<=1&&y>=0&&y<=1)}});
test('choice builder rejects insufficient distractors',()=>assert.throws(()=>choices('1',['1','2','2'])));
test('spatial variations and numeric ratios produce the expected question families',()=>{assert.match(generate('spatial','easy',rng,1).prompt,/face/);assert.equal(generate('spatial','hard',rng,2).visual.type,'marked');assert.match(generate('numbers','medium',rng,1).prompt,/A:B/);assert.match(generate('numbers','medium',rng,2).prompt,/next/)});
import {speedTiming,responseBeforeDeadline} from '../public/engine.js';
test('every CPSS module has a shorter task-appropriate timed challenge, ordered by difficulty',()=>{
 for(const m of modules){
  const windows=['easy','medium','hard'].map(l=>speedTiming(m.id,l));
  if(m.kind==='quiz'||m.kind==='reaction'){
   const ms=windows.map(x=>x.answerMs);assert.ok(ms[0]>ms[1]&&ms[1]>ms[2]);assert.ok(ms.every((x,i)=>x<levels[['easy','medium','hard'][i]].seconds*1000));
  } else {assert.ok(windows.every(x=>x.duration===30&&x.speedMultiplier>1));assert.ok(windows[0].cueMs>windows[1].cueMs&&windows[1].cueMs>windows[2].cueMs)}
 }
});
test('timed response at or after deadline is a miss even if browser timer is delayed',()=>{assert.equal(responseBeforeDeadline(749,750),true);assert.equal(responseBeforeDeadline(750,750),false);assert.equal(responseBeforeDeadline(900,750),false);assert.equal(responseBeforeDeadline(-1,750),false)});
