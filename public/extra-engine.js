// Original, independent general aptitude exercises.
export const extraModules=[
 ['folding','Paper Folding','Imagine folds and predict hole positions.',40,30],
 ['classification','Figure Classification','Find the figure that breaks the shared rule.',40,30],
 ['rapid-match','Rapid Visual Matching','Find the exact matching pattern among five choices.',40,3],
 ['english','English Aptitude','Mixed grammar, usage and sentence completion.',60,20],
 ['route','Route & Distance','Explore an abstract neighborhood road network.',8,90],
 ['alphabet-map','Alphabet Mapping','Trace a unique route between lettered entrances, avoiding blocked roads and identifying numbered huts.',30,60],
 ['picture-memory','Picture & Word Memory','Count letters while observing pictures; then recognize previously seen items.',20,4],
 ['cue-letter','Cue–Target Letters','Respond to a target only immediately after its cue.',60,1],
 ['target-letter','Target Letter Vigilance','Spot a specified letter in a changing stream.',600,1],
 ['formation','Figure Formation','Find the piece that cannot belong to the target.',24,8],
 ['word-audio','Auditory Word Recall','Hear four words and identify three that reappear.',18,8]
].map(([id,name,description,count,seconds])=>({id,name,description,count,seconds}));
export const range=n=>Array.from({length:n},(_,i)=>i);
export const rand=(n,r=Math.random)=>Math.floor(r()*n);
export const pick=(a,r=Math.random)=>a[rand(a.length,r)];
export function mix(a,r=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){let j=rand(i+1,r);[a[i],a[j]]=[a[j],a[i]]}return a}
export function opts(answer,pool,n=4,r=Math.random){return mix([answer,...mix([...new Set(pool)].filter(x=>x!==answer),r).slice(0,n-1)],r)}
const key=a=>[...a].sort((a,b)=>a-b).join(',');
export function fold(r=Math.random){
 const n=8,steps=1+rand(3,r),axes=Array.from({length:steps},()=>pick(['L','R','U','D'],r));
 let x=0,y=0,w=n,h=n,history=[];
 for(const a of axes){history.push({a,x,y,w,h});if(a==='L'){w/=2;x+=w}else if(a==='R'){w/=2}else if(a==='U'){h/=2;y+=h}else{h/=2}}
 const hole=(y+rand(h,r))*n+x+rand(w,r);
 let s=[hole];
 for(const {a,x,y,w,h} of history.reverse())s=[...s,...s.map(i=>{let c=i%n,b=Math.floor(i/n);return a==='L'||a==='R'?b*n+2*x+w-1-c:(2*y+h-1-b)*n+c})];
 const answer=key(s), alternatives=[];
 for(const v of s)for(let i=0;i<n*n;i++)if(!s.includes(i))alternatives.push(key(s.filter(x=>x!==v).concat(i)));
 return {prompt:'Unfold the punched paper. Which pattern results?',steps:axes,hole,region:{x,y,w,h},answer,options:opts(answer,alternatives,4,r),explanation:'Reflect each hole across every fold, in reverse order.',visual:'fold'};
}
export function pattern(r=Math.random){
 const n=4, cells=mix(range(n*n),r).slice(0,4+rand(4,r)),answer=key(cells),alternatives=[];
 for(const v of cells)for(let i=0;i<n*n;i++)if(!cells.includes(i))alternatives.push(key(cells.filter(x=>x!==v).concat(i)));
 return {prompt:'Which option exactly matches the reference?',reference:answer,n,answer,options:opts(answer,alternatives,5,r),visual:'pattern',explanation:'Every marked cell must be in the identical position.'};
}
export function classification(r=Math.random){
 const shapes=['triangle','square','pentagon','hexagon'],colors=['blue','amber','green','purple'],marks=['dot','line','cross','ring'],feature=rand(3,r),common=rand(4,r),odd=(common+1+rand(3,r))%4,answer=rand(4,r);
 const options=range(4).map(i=>{const a=[rand(4,r),rand(4,r),rand(4,r)];a[feature]=i===answer?odd:common;return JSON.stringify({shape:shapes[a[0]],color:colors[a[1]],mark:marks[a[2]]})});
 // Make non-rule features distinct so no competing 3+1 pattern exists.
 for(let f=0;f<3;f++)if(f!==feature){let p=mix(range(4),r);for(let i=0;i<4;i++){let o=JSON.parse(options[i]);o[['shape','color','mark'][f]]=[shapes,colors,marks][f][p[i]];options[i]=JSON.stringify(o)}}
 return {prompt:'Which figure does not belong?',answer:options[answer],options,visual:'figure',explanation:'Three figures share the same '+['shape','color','centre mark'][feature]+'.'};
}
const grammar=[
 ['Neither of the keys ___ in the drawer.','is',['are','were being','have']],
 ['By next Friday, she ___ the report.','will have finished',['finish','has finish','will finishing']],
 ['The book ___ I borrowed is on the table.','that',['whose','whom','when']],
 ['Choose the correctly punctuated sentence.','After lunch, we left.',['After lunch we, left.','After, lunch we left.','After lunch we left,']],
 ['The committee ___ its decision yesterday.','announced',['announce','announcing','will announce']],
 ['He is interested ___ astronomy.','in',['on','at','with']],
 ['If I ___ more time, I would join.','had',['have','has','will have']],
 ['The equipment ___ ready for use.','is',['are','were','have']],
 ['Choose the correct comparative.','This path is shorter.',['This path is more short.','This path is shortest than.','This path is shortlier.']],
 ['She spoke ___ enough for everyone to hear.','clearly',['clear','clearness','clearest']],
 ['The children ___ playing outside now.','are',['is','was','has']],
 ['There are ___ apples on this plate than that one.','fewer',['less','little','fewest']],
 ['Choose the correct sentence.','I have never seen it.',['I has never seen it.','I never have saw it.','I have never saw it.']],
 ['The team arrived ___ the station.','at',['on','into','with']],
 ['I prefer tea ___ coffee.','to',['than','from','over than']],
 ['The letter was written ___ Maya.','by',['with','from by','over']],
 ['You ___ take an umbrella if it rains.','should',['shall to','must to','ought']],
 ['She has lived here ___ 2022.','since',['for','by','during']],
 ['Each of the students ___ a notebook.','has',['have','having','are']],
 ['The bus left before we ___.','arrived',['arrive','arriving','will arrive']]
];
const subjects=['The child','The driver','The engineer','The librarian','The teacher','The athlete','The gardener','The musician','The painter','The baker'];
const verbs=[['walks','walk','walked','walking','to the park every morning'],['checks','check','checked','checking','the schedule every day'],['writes','write','wrote','writing','a note every evening'],['carries','carry','carried','carrying','a bag every day'],['visits','visit','visited','visiting','the library every week'],['finishes','finish','finished','finishing','work at six every day'],['reads','read','readed','reading','a book every evening'],['cleans','clean','cleaned','cleaning','the room every Friday'],['makes','make','made','making','tea every afternoon'],['opens','open','opened','opening','the door every morning']];
export function english(r=Math.random,i=0){
 let row;
 if(i<grammar.length)row=grammar[i];else{let j=i-grammar.length,subject=subjects[j%subjects.length],v=verbs[Math.floor(j/subjects.length)%verbs.length];row=[subject+' ___ '+v[4]+'.',v[0],v.slice(1,4)]}
 let [prompt,answer,a]=row;return{prompt,answer,options:opts(answer,a,4,r),explanation:'Correct usage: '+answer}
}
export const wordBank=['anchor','basket','candle','dragon','envelope','feather','garden','hammer','island','jacket','kettle','ladder','marble','needle','orange','pencil','quartz','ribbon','saddle','ticket','umbrella','violin','window','yogurt','zebra','bridge','camera','flower','globe','helmet','lantern','mirror','notebook','pillow','rocket','spoon','tunnel','wallet','apple','bucket','castle','diamond','engine','forest','guitar','harbor','insect','jungle','lemon','magnet','napkin','ocean','pebble','radish','silver','temple','valley','whistle','zipper','balloon','clock','dolphin','eagle','fountain','grape','house','ink','jar','kite','leaf','moon','nest','owl','plane','queen','rope','shell','train','vase'];
export function auditory(r=Math.random){const a=mix(wordBank,r).slice(0,13),heard=a.slice(0,4),answer=mix(heard,r).slice(0,3);return{heard,answer,options:mix([...answer,...a.slice(4)],r)}}
export const icons=['🍎','🚲','🎸','🔑','☂️','🐢','🏠','🌻','⚽','🍋','🦋','🌙','🧸','🐟','🍇','🚗','🕰️','🎈','🌵','📚','🦉','🥕','🦀','🚂','✈️','🪁','🍉','🧩','⛵','🎨','🐝','🪴','🦜','🌈','💡','🧲','🐈','☕','🥁','🎺','🚀','🦒','🍄','🧤','🎲','🍓','⏰','🎁'];
export function pictureSession(n,r=Math.random){
 const words=mix(wordBank,r).slice(0,n),images=mix(icons,r).slice(0,n*2),wordCount=n/2;
 const study=range(wordCount).map(i=>{const word=words[i],letter=pick([...word],r);return{word,letter,answer:[...word].filter(x=>x===letter).length,icons:images.slice(i*2,i*2+2)}});
 let recall=mix([...range(n).map(i=>({kind:'picture',value:images[i],yes:true})),...range(wordCount).map(i=>({kind:'word',value:words[i],yes:true})),...range(n).map(i=>({kind:'picture',value:images[n+i],yes:false})),...range(wordCount).map(i=>({kind:'word',value:words[wordCount+i],yes:false}))],r);
 return{study,recall}
}
export function letters(paired,n,r=Math.random){const alphabet=[...'ABCDEFGHJKLMNPQRSTUVWXYZ'],cue=pick(alphabet,r),target=pick(alphabet.filter(x=>x!==cue),r),items=[];for(let i=0;i<n;i++){let letter;if(paired&&items[i-1]?.letter===cue&&r()<.5)letter=target;else if(r()<.15)letter=paired?cue:target;else letter=pick(alphabet,r);items.push({letter,yes:letter===target&&(!paired||items[i-1]?.letter===cue)})}return{cue,target,items}}
export function routeSet(r=Math.random,count=10){
 const n=5,idx=(x,y)=>y*n+x,edges=[],nodes=range(n*n),edgeKey=(a,b)=>Math.min(a,b)+'-'+Math.max(a,b);
 for(const a of nodes){if(a%n<n-1)edges.push([a,a+1]);if(a<n*(n-1))edges.push([a,a+n])}
 const blocked=new Set(mix(edges,r).slice(0,6+rand(4,r)).map(e=>edgeKey(...e)));
 const connected=a=>{const queue=[a],dist={[a]:0};for(let i=0;i<queue.length;i++){let v=queue[i];for(const [u,w] of edges){if(blocked.has(edgeKey(u,w)))continue;let b=v===u?w:v===w?u:-1;if(b>=0&&dist[b]==null){dist[b]=dist[v]+1;queue.push(b)}}}return dist};
 const pairs=[];for(const origin of nodes){const dist=connected(origin);for(const v of nodes)if(dist[v]>=2)pairs.push({origin,target:v,distance:dist[v]})}
 if(pairs.length<count)return routeSet(r,count);
 return mix(pairs,r).slice(0,count).map(({origin,target,distance},i)=>{
  const mode=i%3,dr=Math.abs(Math.floor(origin/n)-Math.floor(target/n)),dc=Math.abs(origin%n-target%n),direct=dr+dc;
  const answer=String(mode===0?distance:mode===1?distance*100:distance-direct);
  const pool=range(26).map(j=>String(mode===1?j*100:j));
  const prompt=mode===0?'Minimum open road segments from A to B?':mode===1?'Each segment is 100 m. Shortest distance from A to B (m)?':'How many extra segments versus the direct grid distance?';
  return{prompt,n,edges,blocked:[...blocked],origin,target,answer,options:opts(answer,pool,4,r),visual:'route',explanation:'The shortest open route uses '+distance+' segments; unobstructed grid distance is '+direct+' segments.'}
 })
}
export function route(r=Math.random){return routeSet(r,1)[0]}
// Original 26-entrance road mapping; a spanning tree guarantees one open route.
export function alphabetMapSet(r=Math.random,count=10){
 const w=7,h=8,n=w*h,edgeKey=(a,b)=>Math.min(a,b)+'-'+Math.max(a,b),edges=[],boundary=[];
 const node=(x,y)=>y*w+x;
 for(const a of range(n)){const x=a%w,y=Math.floor(a/w);if(x<w-1)edges.push([a,a+1]);if(y<h-1)edges.push([a,a+w]);}
 for(let x=0;x<w;x++)boundary.push(node(x,h-1));
 for(let y=h-2;y>=0;y--)boundary.push(node(w-1,y));
 for(let x=w-2;x>=0;x--)boundary.push(node(x,0));
 for(let y=1;y<h-1;y++)boundary.push(node(0,y));
 const labels=Object.fromEntries(boundary.map((v,i)=>[v,String.fromCharCode(65+i)]));
 const parent=range(n),root=a=>{while(parent[a]!==a)a=parent[a];return a},adj=range(n).map(()=>[]),blocked=[];
 for(const [a,b] of mix(edges,r)){const x=root(a),y=root(b);if(x===y){blocked.push(edgeKey(a,b));continue}parent[x]=y;adj[a].push(b);adj[b].push(a)}
 const huts=mix(range((w-1)*(h-1)),r).slice(0,9).map((v,i)=>{const x=v%(w-1),y=Math.floor(v/(w-1)),a=node(x,y);return{number:i+1,x,y,sides:[edgeKey(a,a+1),edgeKey(a,a+w),edgeKey(a+1,a+w+1),edgeKey(a+w,a+w+1)]}});
 function path(a,b){const q=[a],prev=new Map([[a,-1]]);for(let i=0;i<q.length;i++){if(q[i]===b)break;for(const k of adj[q[i]])if(!prev.has(k)){prev.set(k,q[i]);q.push(k)}}let route=[];for(let k=b;k!==-1;k=prev.get(k))route.unshift(k);return route;}
 const candidates=[];
 for(const a of boundary)for(const b of boundary){if(a===b)continue;const p=path(a,b),used=new Set(p.slice(1).map((v,i)=>edgeKey(v,p[i]))),passed=huts.filter(x=>x.sides.some(e=>used.has(e))).map(x=>String(x.number)),others=huts.map(x=>String(x.number)).filter(v=>!passed.includes(v));if(passed.length&&others.length>=3)candidates.push({a,b,p,passed,others});}
 if(candidates.length<count)return alphabetMapSet(r,count);
 return mix(candidates,r).slice(0,count).map(({a,b,p,passed,others})=>{const answer=pick(passed,r);return{visual:'alphabet-map',w,h,edges,blocked,labels,huts,origin:a,target:b,route:p,passed,answer,options:opts(answer,others,4,r),prompt:'From '+labels[a]+' to '+labels[b]+', which numbered hut touches the unique open route?',explanation:'The route from '+labels[a]+' to '+labels[b]+' passes alongside hut '+answer+'. Other choices do not touch that route.'}})
}
export function formation(r=Math.random){
 const n=4,all=range(n*n),w=2+rand(2,r),h=2+rand(2,r),target=all.filter(i=>i%n<w+1&&Math.floor(i/n)<h+1),cut=1+rand(w-1,r),cutY=1+rand(h-1,r),split=[target.filter(i=>i%n<cut),target.filter(i=>i%n>=cut&&Math.floor(i/n)<cutY),target.filter(i=>i%n>=cut&&Math.floor(i/n)>=cutY)];
 const rotate=(a,t)=>{let b=a;for(let i=0;i<t;i++)b=b.map(k=>(k%n)*n+n-1-Math.floor(k/n));return b};
 const normalize=a=>{const x=Math.min(...a.map(k=>k%n)),y=Math.min(...a.map(k=>Math.floor(k/n)));return a.map(k=>k-x-y*n)};
 const turns=rand(4,r),partition=split.map(a=>rotate(a,turns)),pieces=partition.map(a=>key(normalize(rotate(a,rand(4,r))))),max=Math.max(...partition.map(x=>x.length));
 if(new Set(pieces).size!==3)return formation(r);
 const extra=key(normalize(mix(all,r).slice(0,Math.min(16,max+1))));
 return{prompt:'Which piece is not needed to form the target silhouette? Pieces may be rotated or moved.',n,reference:key(partition.flat()),partition,answer:extra,options:mix([...pieces,extra],r),visual:'formation',explanation:'The other three pieces exactly cover the target. The unused piece cannot replace any of them without changing the total area.'}
}
export function question(id,r=Math.random,i=0){return ({folding:()=>fold(r),classification:()=>classification(r),'rapid-match':()=>pattern(r),english:()=>english(r,i),route:()=>route(r),formation:()=>formation(r)})[id]()}

