// Independent coordination exercises and transparent practice-only scoring.
import {median,normalizedError,trackingScore,rngInt,shuffle} from './engine.js';
export const motorModules=[
 {id:'axis-coordination',name:'Dual-axis coordination',category:'Psychomotor',icon:'⊞',description:'Control two independent sliders at once to follow drifting markers.'},
 {id:'interception',name:'Moving target interception',category:'Psychomotor',icon:'◌',description:'Reach moving abstract targets before they leave the field.'},
 {id:'dynamic-size',name:'Dynamic size judgment',category:'Perception',icon:'◯',description:'Judge the instant a changing shape matches a reference.'},
 {id:'symbol-search',name:'Visual search & recall',category:'Attention',icon:'▧',description:'Memorize an abstract symbol and find its matches among near-neighbours.'}
];
export const motorIds=new Set(['tracking','dual',...motorModules.map(x=>x.id)]);
const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
export const motorConfig=(level)=>({easy:{speed:.65,tolerance:.10,cueWindow:2000,interceptCount:4,searchCount:12},medium:{speed:1,tolerance:.075,cueWindow:1500,interceptCount:5,searchCount:18},hard:{speed:1.4,tolerance:.05,cueWindow:1100,interceptCount:6,searchCount:24}}[level]);
export function drift(t,speed=1,phase=0){return {x:.5+.36*Math.sin(t*speed*1.1+phase),y:.5+.32*Math.sin(t*speed*1.53+.7+phase)}}
export function moveAxis(value,direction,dt,sensitivity=1){return clamp(value+clamp(direction,-1,1)*Math.max(0,Math.min(dt,.1))*.65*sensitivity)}
export function precisionMetrics(samples,tolerance){
 const errors=samples.map(s=>normalizedError(s.x,s.y,s.tx,s.ty));
 return {samples:errors.length,trackingErrorPct:trackingScore(errors),precisionPct:errors.length?100*errors.filter(e=>e<=tolerance).length/errors.length:null}
}
export function targetRadius(t,config,phase=0){return .84+.38*Math.sin(t*1.3*config.speed+phase)}
export function sizeTrial(rng=Math.random){return {from:rng()<.5?.55:1.45,duration:3.5+rng()*2.5}}
export function sizeRatio(t,trial){const p=clamp(t/trial.duration);return trial.from+(2-trial.from*2)*p}
export function sizeMetrics(samples){let answered=samples.filter(x=>!x.timeout),ok=answered.filter(x=>x.error<=x.tolerance);return {attempted:samples.length,correct:ok.length,misses:samples.length-answered.length,accuracy:samples.length?Math.round(100*ok.length/samples.length):null,sizeErrorPct:answered.length?100*answered.reduce((a,b)=>a+b.error,0)/answered.length:null,medianMs:median(ok.map(x=>x.ms))}}
export function searchBoard(count,rng=Math.random){
 const glyphs=['⊕','⊗','⊙','⊘','⊚','⊖','⊛','⊜'];
 const target=glyphs[rngInt(0,glyphs.length-1,rng)],hits=Math.max(3,Math.round(count/4));
 const rest=glyphs.filter(g=>g!==target);
 const cells=shuffle([...Array(hits).fill(target),...Array.from({length:count-hits},()=>rest[rngInt(0,rest.length-1,rng)])],rng);
 return {target,cells,hits};
}
export function searchMetrics(boards){
 let h=0,m=0,f=0,cr=0,rt=[];for(const b of boards){for(let i=0;i<b.cells.length;i++){const right=b.cells[i]===b.target,selected=b.selected.has(i);if(right&&selected)h++;else if(right)m++;else if(selected)f++;else cr++}rt.push(...b.times)}
 return {hits:h,misses:m,falseAlarms:f,correctRejections:cr,accuracy:h+m+f?Math.round(100*h/(h+m+f)):null,medianMs:median(rt)};
}
export function summarizeRounds(rounds){
 if(!rounds.length)return {score:{},best:0,spread:null};
 // Best is a transparent per-drill metric, not a CPSS pass score.
 const metric=s=>s.trackingErrorPct!=null?-s.trackingErrorPct:s.accuracy!=null?s.accuracy:s.hits!=null?s.hits:-Infinity;
 const ranked=rounds.map(metric),best=ranked.indexOf(Math.max(...ranked));
 const valid=ranked.filter(Number.isFinite),score={...rounds[best],rounds:rounds.length,roundSpread:valid.length>1?Math.max(...valid)-Math.min(...valid):null};
 return {score,best:best+1,spread:score.roundSpread};
}
