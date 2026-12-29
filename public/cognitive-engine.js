import {rngInt,shuffle,choices} from './engine.js';

// Original general cognitive exercises; practice settings, not official test formats or norms.
export const cognitiveModules=[
 {id:'space-perception',name:'Space Perception',description:'Judge relative positions on a symbol grid.',limits:[5,4,3]},
 {id:'visualisation',name:'Visualisation',description:'Mentally rotate asymmetric patterns.',limits:[10,7,5]},
 {id:'form-perception',name:'Form Perception',description:'Identify exact shape matches among near-matches.',limits:[8,5,3]},
 {id:'perceptual-speed',name:'Perceptual Speed',description:'Compare symbol strings rapidly.',limits:[3,2,1.5]},
 {id:'map-memory',name:'Map Memory',description:'Remember landmarks on an abstract neighbourhood grid.',limits:[7,5,4]},
 {id:'working-memory',name:'Working Memory',description:'Remember a character sequence and reverse it.',limits:[8,6,4]},
 {id:'selection-attention',name:'Selective Attention',description:'Report the centre arrow while ignoring distractors.',limits:[2.5,1.8,1.2]},
 {id:'auditory-discrimination',name:'Auditory Discrimination',description:'Distinguish two simple tones by pitch.',limits:[3,2,1.5]}
];
export function drillConfig(id,level,mode){
 const m=cognitiveModules.find(x=>x.id===id),d=['easy','medium','hard'].indexOf(level);
 if(!m||d<0)throw Error('Unknown drill');
 return {count:mode==='practice'?6:[10,12,15][d],limitMs:m.limits[d]*1000,observeMs:[4000,3000,2500][d],d};
}
const pick=(a,rng)=>a[rngInt(0,a.length-1,rng)];
const range=n=>Array.from({length:n},(_,i)=>i);
function q(prompt,answer,options,explanation,extra={}){return {prompt,answer,options,explanation,...extra}}
function rotate(pattern,n,turns=1){let a=[...pattern];for(let i=0;i<turns;i++)a=a.map(k=>(k%n)*n+n-1-Math.floor(k/n));return a.sort((a,b)=>a-b)}
const key=p=>p.join(',');
const grid=(n,cells)=>({n,cells});
const binary=['Same','Different'];
function patternVariants(n,d,rng){
 for(let attempt=0;attempt<100;attempt++){
  let a=shuffle(range(n*n),rng).slice(0,5+d).sort((a,b)=>a-b);
  const rots=range(4).map(t=>rotate(a,n,t));
  if(new Set(rots.map(key)).size===4)return rots;
 }
 return range(4).map(t=>rotate([0,1,2,4,8,9],n,t));
}
export function spaceQuestionOrder(count,rng=Math.random){return shuffle(Array.from({length:count},(_,i)=>i%2===0),rng)}
export function generateCognitive(id,level,rng=Math.random,reverseSpace){
 const {d,observeMs}=drillConfig(id,level,'timed');
 if(id==='space-perception'){
  const n=5;
  const dirs=[['North',-1,0],['East',0,1],['South',1,0],['West',0,-1],['North-east',-1,1],['South-east',1,1],['South-west',1,-1],['North-west',-1,-1]];
  const set=d===0?dirs.slice(0,4):dirs, [,dr,dc]=pick(set,rng),dist=rngInt(1,2,rng);
  const validOrigins=range(n*n).filter(i=>{const r=Math.floor(i/n)+dr*dist,c=i%n+dc*dist;return r>=0&&r<n&&c>=0&&c<n});
  const origin=pick(validOrigins,rng),target=origin+dist*(dr*n+dc);
  const reversed=reverseSpace??(rng()<.5),asked=reversed?'A':'B',anchor=reversed?'B':'A',sign=reversed?-1:1;
  const answer=dirs.find(([,r,c])=>r===dr*sign&&c===dc*sign)[0];
  return q('Which direction is '+asked+' from '+anchor+'?',answer,choices(answer,set.map(x=>x[0]),rng),asked+' is '+answer+' of '+anchor+'.',{figure:grid(n,{[origin]:'A',[target]:'B'})});
 }
 if(id==='visualisation'){
  const n=4,rots=patternVariants(n,d,rng),turns=d===0?1:rngInt(1,3,rng),answer=key(rots[turns]);
  return q('Choose the pattern after a '+turns*90+'° clockwise rotation.',answer,shuffle(rots.map(key),rng),'Rotate each marked cell '+turns*90+'° around the centre. The marked-cell positions move together.',{figure:grid(n,rots[0]),patternOptions:true,n});
 }
 if(id==='form-perception'){
  const n=4,base=patternVariants(n,d,rng)[0],answer=key(base),alternatives=[];
  for(const remove of base)for(const replacement of range(n*n).filter(x=>!base.includes(x))){
   const changed=base.filter(x=>x!==remove).concat(replacement).sort((a,b)=>a-b);
   alternatives.push(key(changed));
  }
  return q('Which pattern is identical to the reference?',answer,choices(answer,[...alternatives],rng),'The exact match preserves every filled cell in the same position.',{figure:grid(n,base),patternOptions:true,n});
 }
 if(id==='perceptual-speed'){
  const alphabet='ABDEFGHKMNPRST3456789',n=[4,6,8][d],a=Array.from({length:n},()=>pick(alphabet,rng)),same=rng()<.5,b=[...a];
  if(!same){const i=rngInt(0,n-1,rng);b[i]=pick([...alphabet].filter(x=>x!==b[i]),rng)}
  return q('Are the symbol strings identical?',same?'Same':'Different',binary,same?'Every position matches.':'At least one position contains a different symbol.',{text:a.join(' ')+'   |   '+b.join(' ')});
 }
 if(id==='map-memory'){
  const n=d===2?5:4,labels=['Library','Park','Cafe','School','Museum','Clinic'].slice(0,4+d),positions=shuffle(range(n*n),rng).slice(0,labels.length),i=rngInt(0,labels.length-1,rng),answer=labels[i],cell=positions[i],cells=Object.fromEntries(positions.map((k,j)=>[k,labels[j]]));
  return q('Which landmark was at row '+(Math.floor(cell/n)+1)+', column '+(cell%n+1)+'?',answer,choices(answer,labels,rng),'The landmark there was '+answer+'.',{memoryFigure:grid(n,cells),observeMs});
 }
 if(id==='working-memory'){
  const poolDigits=[...'0123456789'],letters=[...'ABCDEFGHJKLMNPQRSTUVWXYZ'],symbols=[...'@#%&$!?+'];
  const categories=d===0?[poolDigits]:d===1?[poolDigits,letters]:[poolDigits,letters,symbols];
  const n=d===0?rngInt(3,4,rng):d===1?rngInt(4,5,rng):rngInt(5,6,rng);
  const required=categories.map(pool=>pick(pool,rng));
  const fillers=shuffle(categories.flat().filter(x=>!required.includes(x)),rng).slice(0,n-required.length);
  const sequence=shuffle(required.concat(fillers),rng),rev=[...sequence].reverse(),answer=rev.join(' ');
  const alternatives=[];for(let i=0;i<n-1;i++){let a=[...rev];[a[i],a[i+1]]=[a[i+1],a[i]];alternatives.push(a.join(' '))}
  alternatives.push(sequence.join(' '),[...rev.slice(1),rev[0]].join(' '));
  return q('Select the sequence in reverse order.',answer,choices(answer,alternatives,rng),'Read the remembered sequence from last character to first.',{memoryText:sequence.join(' '),observeMs});
 }
 if(id==='selection-attention'){
  const centre=rng()<.5?'←':'→',opposite=centre==='←'?'→':'←',n=d===2?pick([5,7,9],rng):[5,7][d],flank=range(n).map((_,i)=>i===(n-1)/2?centre:rng()<.25?centre:opposite);
  return q('Which way does the centre arrow point?',centre==='←'?'Left':'Right',['Left','Right'],'Ignore the surrounding arrows; the middle arrow points '+(centre==='←'?'left':'right')+'.',{text:flank.join(' ')});
 }
 if(id==='auditory-discrimination'){
  const f=pick([330,440,550,660],rng),same=rng()<.5,delta=[.25,.15,.08][d],g=same?f:Math.round(f*(1+(rng()<.5?-delta:delta)));
  return q('Are the two pitches the same or different?',same?'Same':'Different',binary,same?'Both tones had the same frequency.':'The two tones had different frequencies.',{tones:[f,g]});
 }
 throw Error('Unknown drill');
}
