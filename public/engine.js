export const modules=[
{id:'instruments',name:'Instrument literacy',category:'Visual literacy',icon:'◉',description:'Read single instruments and combine readings on original six-instrument panels.',kind:'quiz'},
{id:'panel-instruments',name:'Multi-instrument interpretation',category:'Visual literacy',icon:'▤',description:'Combine two or three readings across a six-instrument educational panel.',kind:'quiz'},
{id:'spatial',name:'Spatial reasoning',category:'Cognitive',icon:'◇',description:'Mentally rotate shapes and interpret relative directions.',kind:'quiz'},
{id:'numbers',name:'Numerical reasoning',category:'Cognitive',icon:'±',description:'Solve short arithmetic, ratios and number patterns.',kind:'quiz'},
{id:'memory',name:'Visual memory',category:'Cognitive',icon:'▦',description:'Remember symbols or mixed letters and digits; recognize a sequence or absent character.',kind:'quiz'},
{id:'color',name:'Color interference',category:'Attention',icon:'◈',description:'Switch between identifying printed words and ink colors.',kind:'quiz'},
{id:'estimate',name:'Size & time estimation',category:'Cognitive',icon:'↔',description:'Compare line lengths and estimate an interval without a countdown.',kind:'quiz'},
{id:'reaction',name:'Reaction & vigilance',category:'Psychomotor',icon:'⚡',description:'Respond to a visual signal; measure timing, false starts and misses.',kind:'reaction'},
{id:'tracking',name:'Pursuit tracking',category:'Psychomotor',icon:'◎',description:'Keep a cursor close to a moving abstract target.',kind:'tracking'},
{id:'dual',name:'Divided attention',category:'Attention',icon:'⊕',description:'Follow a target while responding to occasional cues; scores remain separate.',kind:'tracking'}];
export const levels={easy:{questions:6,seconds:35,memory:4,speed:.65},medium:{questions:8,seconds:25,memory:3,speed:1},hard:{questions:10,seconds:18,memory:2,speed:1.4}};
// Independent practice targets, intentionally not official test norms.
const speedWindows={
  instruments:[10,7,5],'panel-instruments':[15,10,7],spatial:[10,7,5],numbers:[15,10,7],
  memory:[6,4,3],color:[5,3,2],estimate:[8,5,3]
};
const levelIndex=l=>['easy','medium','hard'].indexOf(l);
export function speedTiming(id,l){
  const i=levelIndex(l);if(i<0)throw Error('Unknown level');
  const quiz=speedWindows[id];
  if(quiz)return {answerMs:quiz[i]*1000};
  if(id==='reaction')return {answerMs:[1000,750,550][i]};
  if(id==='tracking'||id==='dual')return {duration:30,speedMultiplier:[1.15,1.25,1.35][i],cueMs:[1100,850,650][i]};
  throw Error('Unknown module');
}
export function responseBeforeDeadline(elapsedMs,limitMs){return Number.isFinite(elapsedMs)&&elapsedMs>=0&&elapsedMs<limitMs}
export const colors=[['Red','#b91c1c'],['Blue','#1749ba'],['Green','#137047'],['Purple','#7834a0']];
export function rngInt(min,max,rng=Math.random){return min+Math.floor(rng()*(max-min+1))}
export function shuffle(a,rng=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){const j=rngInt(0,i,rng);[a[i],a[j]]=[a[j],a[i]]}return a}
export function choices(answer,alternatives,rng=Math.random){const unique=[...new Set(alternatives)].filter(x=>x!==answer);if(unique.length<3)throw Error('Need three distractors');return shuffle([answer,...shuffle(unique,rng).slice(0,3)],rng)}
const q=(prompt,answer,alts,explanation,extra,rng)=>({prompt,answer,options:choices(answer,alts,rng),explanation,...extra});
const bearing=n=>String((n+360)%360).padStart(3,'0')+'°';
export function generate(id,level='medium',rng=Math.random,index=0){
const diff={easy:1,medium:2,hard:3}[level]||2;
if(id==='panel-instruments'){const base=generate('instruments',level,rng,5),g=base.visual.gauges,[h,sp,alt,v]=g;const hd=bearing(h.value),speed=sp.value+' kt',height=alt.value+' ft',climb=v.value>0?'Climbing':v.value<0?'Descending':'Level vertical speed';if(index%3===0)return base;if(index%3===1)return q('Read indicated airspeed and pressure altitude together.',speed+' · '+height,[speed+' · '+(alt.value+200)+' ft',(sp.value+20)+' kt · '+height,(sp.value-10)+' kt · '+(alt.value-100)+' ft'],'Read '+speed+' indicated airspeed and '+height+' pressure altitude.',{visual:base.visual},rng);return q('Read heading, indicated airspeed and vertical motion.',hd+' · '+speed+' · '+climb,[bearing(h.value+30)+' · '+speed+' · '+climb,hd+' · '+(sp.value+10)+' kt · '+climb,hd+' · '+speed+' · '+(climb==='Climbing'?'Descending':'Climbing')],'Heading '+hd+', indicated airspeed '+speed+', vertical motion '+climb.toLowerCase()+'.',{visual:base.visual},rng)}
if(id==='instruments'){
switch(index%6){
case 0:{let n=rngInt(0,35,rng)*10;return q('What heading is shown?',bearing(n),[-90,-30,30,90,180].map(x=>bearing(n+x)),'Heading is measured clockwise from north (000°). The fixed upper index points to '+bearing(n)+'.',{visual:{type:'heading',value:n}},rng)}
case 1:{let n=rngInt(4,16,rng)*10;return q('What indicated airspeed is shown?',n+' kt',[-20,-10,10,20,40].map(x=>n+x+' kt'),'Read the pointer against the speed scale; kt means knots, not ground speed.',{visual:{type:'speed',value:n}},rng)}
case 2:{let n=rngInt(10,35,rng)*100;return q('What pressure altitude is displayed?',n+' ft',[-500,-100,100,500,1000].map(x=>n+x+' ft'),'The illustrated digital readout represents pressure altitude in feet, referenced to standard pressure (1013.25 hPa / 29.92 inHg).',{visual:{type:'altitude',value:n}},rng)}
case 3:{let n=rngInt(-3,3,rng)*500;return q('What vertical speed is displayed?',n+' ft/min',[-500,0,500,1000,-1000,1500,-1500].map(x=>x+' ft/min'),'Positive means climbing, negative means descending. The scale is feet per minute.',{visual:{type:'vsi',value:n}},rng)}
case 5:{let heading=rngInt(0,35,rng)*10,speed=rngInt(5,15,rng)*10,altitude=rngInt(10,35,rng)*100,vsi=rngInt(-3,3,rng)*500,pitch=vsi>=0?'nose up':'nose down',bank=rngInt(0,1,rng)?'right bank':'left bank';let turn=bank==='right bank'?'Right':'Left',rate=vsi>0?'Climbing':vsi<0?'Descending':'Level vertical speed';let answer=bearing(heading)+' · '+rate;return q('Read the heading and vertical-speed instruments together.',answer,[bearing(heading)+' · '+(rate==='Climbing'?'Descending':'Climbing'),bearing(heading+30)+' · '+rate,bearing(heading-30)+' · '+rate,bearing(heading+60)+' · Level vertical speed'],'Heading '+bearing(heading)+'; vertical speed '+vsi+' ft/min indicates '+rate.toLowerCase()+'.',{visual:{type:'panel',gauges:[{type:'heading',value:heading},{type:'speed',value:speed},{type:'altitude',value:altitude},{type:'vsi',value:vsi},{type:'attitude',pitch,bank},{type:'turn',value:turn}]}},rng)}
default:{let pitch=rngInt(0,1,rng)?'nose up':'nose down',bank=rngInt(0,1,rng)?'right bank':'left bank';let a=pitch+', '+bank;return q('What attitude is represented by the fixed aircraft symbol relative to the horizon?',a,['nose up, right bank','nose up, left bank','nose down, right bank','nose down, left bank'],'The aircraft symbol is fixed. Nose-up puts the horizon below it. The horizon slopes opposite the aircraft bank; a right bank makes it slope up toward the right.',{visual:{type:'attitude',pitch,bank}},rng)}
}}
if(id==='spatial'&&index%3===1){let dirs=['North','East','South','West'],n=rngInt(0,3,rng),turn=rngInt(0,1,rng)?1:-1;return q('You face '+dirs[n]+'. After turning '+(turn===1?'right':'left')+' by 90°, which way are you facing?',dirs[(n+turn+4)%4],dirs,'A right turn is clockwise; a left turn is anticlockwise.',{},rng)}
if(id==='spatial'&&index%3===2){let n=rngInt(0,3,rng),steps=rngInt(1,3,rng),dirs=['Top','Right','Bottom','Left'];return q('Rotate the marked square '+steps*90+'° clockwise. Where will the dot end up?',dirs[(n+steps)%4],dirs,'Each quarter turn moves the dot one side clockwise.',{visual:{type:'marked',rotation:n*90}},rng)}
if(id==='spatial'){let n=rngInt(0,3,rng),steps=rngInt(1,3,rng),dirs=['Up','Right','Down','Left'],a=dirs[(n+steps)%4];return q('Rotate the arrow '+steps*90+'° clockwise. Which direction will it point?',a,dirs,'Clockwise rotation advances one direction per 90°.',{visual:{type:'arrow',rotation:n*90}},rng)}
if(id==='numbers'&&index%3===1){let a=rngInt(2,8,rng),b=rngInt(2,8,rng),k=rngInt(3,7,rng),ans=b*k;return q('A:B = '+a+':'+b+'. If A = '+a*k+', find B.',String(ans),[ans+b,ans-b,ans+1,ans+2].map(String),'Scale both ratio terms by '+k+'.',{},rng)}
if(id==='numbers'&&index%3===2){let a=rngInt(2,12,rng),step=rngInt(2,8,rng),seq=Array.from({length:4},(_,i)=>a+step*i),ans=a+4*step;return q('What comes next? '+seq.join(', ')+', ?',String(ans),[ans-step,ans+step,ans+1,ans+2].map(String),'Each term increases by '+step+'.',{},rng)}
if(id==='numbers'){let a=rngInt(3,9*diff,rng),b=rngInt(2,8,rng),c=rngInt(2,7,rng),ans=a*b+c;return q('Calculate: '+a+' × '+b+' + '+c,String(ans),[ans-b,ans+b,(a+c)*b,ans+c,ans+1].map(String),'Multiply first ('+a+' × '+b+' = '+a*b+'), then add '+c+'.',{},rng)}
if(id==='memory'&&index%2===1){let pool='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'.split(''),letters=shuffle(pool.filter(x=>/[A-Z]/.test(x)),rng).slice(0,diff+1),digits=shuffle(pool.filter(x=>/[0-9]/.test(x)),rng).slice(0,2),arr=shuffle([...letters,...digits],rng),absent=shuffle(pool.filter(x=>!arr.includes(x)),rng)[0],shown=arr.join(' ');return q('Which character did NOT appear?',absent,arr,'The original characters were '+shown+'.',{memorize:shown},rng)}
if(id==='memory'){let tokens=['●','■','▲','◆','✚','★'],arr=Array.from({length:diff+3},()=>tokens[rngInt(0,5,rng)]),a=arr.join(' '),alts=[];for(let i=0;i<4;i++){let y=[...arr];y[i]=tokens[(tokens.indexOf(y[i])+1)%tokens.length];alts.push(y.join(' '))}return q('Which sequence matches the one you saw?',a,alts,'The original sequence was '+a+'.',{memorize:a},rng)}
if(id==='color'){let ink=rngInt(0,3,rng),word=(ink+rngInt(1,3,rng))%4,byWord=index%2===1;return q(byWord?'Rule: WORD — choose the printed word.':'Rule: COLOR — choose the ink color.',colors[byWord?word:ink][0],colors.map(x=>x[0]),byWord?'The word was '+colors[word][0]+'. Ignore its ink color.':'The ink was '+colors[ink][0]+'. Ignore the word itself.',{visual:{type:'color',word:colors[word][0],ink:colors[ink][1]}},rng)}
if(id==='estimate'){if(index%2===1){let ms=rngInt(2,5,rng)*1000;return q('How long did the shape remain visible?',ms/1000+' seconds',[1,2,3,4,5,6].map(x=>x+' seconds'),'The measured presentation was '+ms/1000+' seconds (browser scheduling may vary).',{interval:ms},rng)}let short=rngInt(25,55,rng),factor=rngInt(2,4,rng);return q('Approximately how many times as long is line B as line A?',factor+'×',['1×','2×','3×','4×','5×'],'Line B is exactly '+factor+' times line A in this drawing.',{visual:{type:'lines',short,long:short*factor}},rng)}
throw Error('Unknown module')
}
export function median(values){if(!values.length)return null;let a=[...values].sort((a,b)=>a-b),i=Math.floor(a.length/2);return a.length%2?a[i]:(a[i-1]+a[i])/2}
export function quizScore(entries){let correct=entries.filter(e=>e.correct);return {attempted:entries.length,correct:correct.length,accuracy:entries.length?Math.round(correct.length/entries.length*100):null,medianMs:median(correct.map(e=>e.ms)),misses:entries.filter(e=>e.timeout).length}}
export function normalizedError(x,y,tx,ty){return Math.hypot(x-tx,y-ty)/Math.SQRT2}
export function trackingScore(samples){return samples.length?100*samples.reduce((a,b)=>a+b,0)/samples.length:null}
export function targetAt(seconds,speed=1){return {x:.5+.34*Math.sin(seconds*speed*1.3),y:.5+.32*Math.sin(seconds*speed*1.73+.8)}}
export function reactionScore(trials){let hits=trials.filter(x=>x.type==='hit');return {correct:hits.length,attempted:trials.length,medianMs:median(hits.map(x=>x.ms)),misses:trials.filter(x=>x.type==='miss').length,falseStarts:trials.filter(x=>x.type==='early').length}}
