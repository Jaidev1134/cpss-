import {cognitiveModules,drillConfig,generateCognitive,spaceQuestionOrder} from './cognitive-engine.js';
import {quizScore,responseBeforeDeadline} from './engine.js';
import {evaluationHTML} from './evaluation.js';
export {cognitiveModules};
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const figures=(n,cells,small=false)=>{
 const selected=Array.isArray(cells)?new Set(cells):null;
 return '<div class="cg-figure'+(small?' compact':'')+'" style="--n:'+n+'">'+Array.from({length:n*n},(_,i)=>{let label=selected?'':cells[i]||'',marked=selected?selected.has(i):!!label;return '<span class="cg-cell'+(marked?' filled':'')+'">'+esc(label)+'</span>'}).join('')+'</div>';
};
const fig=(f,small=false)=>figures(f.n,f.cells,small);
const isAudio=m=>m.id==='auditory-discrimination';
export function createCognitive({view,navigate,setCleanup,save,renderHistory,read,returnMenu}){
 function setup(m){
  view.innerHTML='<section class="panel"><div class="eyebrow">Additional cognitive skills</div><h1>'+esc(m.name)+'</h1><p>'+esc(m.description)+'</p><p class="small">Original independent practice, not an official test. Use mouse/touch or numbered keys; binary choices also support F/J. Timed challenge accepts only the first response and moves on automatically.</p><div class="settings"><label>Difficulty<select id="cg-level"><option value="easy">Easy</option><option value="medium" selected>Medium</option><option value="hard">Hard</option></select></label><label>Mode<select id="cg-mode"><option value="timed">Timed challenge</option><option value="practice">Relaxed practice</option></select></label></div><p id="cg-info" class="small"></p><div class="toolbar"><button class="primary" id="cg-begin">Start exercise</button><button class="secondary" id="cg-back">Back</button></div></section>';
  const level=view.querySelector('#cg-level'),mode=view.querySelector('#cg-mode'),info=view.querySelector('#cg-info');
  function update(){const c=drillConfig(m.id,level.value,mode.value);info.textContent=c.count+' rounds · '+(mode.value==='timed'?c.limitMs/1000+' s per response':'no response deadline')+(isAudio(m)?' · headphones optional, comfortable volume':'')}
  level.onchange=mode.onchange=update;update();view.querySelector('#cg-back').onclick=()=>navigate(returnMenu);
  view.querySelector('#cg-begin').onclick=async()=>{const l=level.value,k=mode.value;let audio=null;
   if(isAudio(m)){try{audio=new (window.AudioContext||window.webkitAudioContext)();await audio.resume()}catch{info.textContent='Audio unavailable. Check your browser audio settings.';return}}
   navigate(()=>play(m,l,k,audio));
  };
 }
 function play(m,level,mode,audio){
  const c=drillConfig(m.id,level,mode),timed=mode==='timed',entries=[],review=[],spaceOrder=m.id==='space-perception'?spaceQuestionOrder(c.count):[];let index=0,closed=false,timer,tick,answer=null,input=null,binary=false;
  view.innerHTML='<section class="panel exercise-panel"><div class="bar exercise-top"><button class="secondary" id="cg-exit">Exit</button><span>'+esc(m.name)+' · '+level+'</span></div><div id="cg-area"></div></section>';
  const area=view.querySelector('#cg-area');
  function clear(){clearTimeout(timer);clearInterval(tick);answer=null}
  function key(e){if(!answer||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;let i=/^[1-4]$/.test(e.key)?Number(e.key)-1:binary&&e.key.toLowerCase()==='f'?0:binary&&e.key.toLowerCase()==='j'?1:-1;if(i>=0){e.preventDefault();answer(i,'keyboard')}}
  document.addEventListener('keydown',key);
  function cleanup(){closed=true;clear();document.removeEventListener('keydown',key);if(audio)audio.close().catch(()=>{})}
  setCleanup(cleanup);
  view.querySelector('#cg-exit').onclick=()=>{if(confirm('Leave this unfinished exercise?'))navigate(()=>setup(m))};
  function finish(){cleanup();setCleanup(()=>{});const score=quizScore(entries),record={module:m.id,section:'ssb',protocol:'cognitive-v3-compact',level,mode,input:input||'no response',time:new Date().toISOString(),score},past=read(),stored=save(record);
   view.innerHTML='<section class="panel"><div class="eyebrow">Session complete</div><h1>'+esc(m.name)+'</h1><p>'+level+' · '+mode+' · '+(stored?'Saved on this browser.':'Storage unavailable.')+'</p><div class="metrics">'+[['Attempts',score.attempted],['Correct',score.correct],['Accuracy',score.accuracy+'%'],['Misses',score.misses],['Median correct response',score.medianMs===null?'—':Math.round(score.medianMs)+' ms']].map(([k,v])=>'<div class="metric">'+k+'<strong>'+v+'</strong></div>').join('')+'</div>'+evaluationHTML(record,past)+'<h2>Answer review</h2>'+review.map(x=>'<div class="feedback">'+x+'</div>').join('')+'<div class="toolbar"><button class="primary" id="cg-again">Practice again</button><button class="secondary" id="cg-return">Back to SSB practice</button><button class="secondary" id="cg-history">History</button></div></section>';
   view.querySelector('#cg-again').onclick=()=>navigate(()=>setup(m));view.querySelector('#cg-return').onclick=()=>navigate(returnMenu);view.querySelector('#cg-history').onclick=()=>navigate(renderHistory);window.scrollTo(0,0);
  }
  function next(){clear();if(closed)return;if(index===c.count){finish();return}
   const q=generateCognitive(m.id,level,Math.random,spaceOrder[index]);binary=q.options.length===2;const header='<div class="bar"><span>Round '+(index+1)+' / '+c.count+'</span><strong class="cg-clock"></strong></div><div class="progress"><i style="width:'+index/c.count*100+'%"></i></div>';
   const optionHTML=o=>q.patternOptions?figures(q.n,o.split(',').map(Number),true):esc(o);
   function present(){
    if(closed)return;area.innerHTML=header+'<h2>'+esc(q.prompt)+'</h2>'+'<div class="cg-question-layout'+(q.figure?' has-figure':'')+'">'+(q.figure?'<div class="cg-figure-wrap">'+fig(q.figure)+'</div>':'')+(q.text?'<div class="cg-stimulus">'+esc(q.text)+'</div>':'')+'<div class="choices'+(q.patternOptions?' pattern-choices':'')+'">'+q.options.map((o,i)=>'<button class="choice cg-option" data-cg="'+i+'" aria-label="Option '+(i+1)+(q.patternOptions?'':': '+esc(o))+'"><span class="small">'+(i+1)+(q.options.length===2?(i===0?' / F':' / J'):'')+'</span> '+optionHTML(o)+'</button>').join('')+'</div></div><div class="cg-feedback"></div>';
    let done=false,started=performance.now();const buttons=area.querySelectorAll('[data-cg]'),clock=area.querySelector('.cg-clock');
    function commit(i,kind){
     if(closed||done||i>=q.options.length)return;const elapsed=performance.now()-started;
     if(timed&&!responseBeforeDeadline(elapsed,c.limitMs))i=-1;
     done=true;clear();if(i>=0&&kind)input=input&&input!==kind?'mixed':kind;
     const correct=q.options[i]===q.answer;entries.push({correct,timeout:i<0,ms:timed?Math.min(elapsed,c.limitMs):elapsed});
     const chosen=i<0?'Timed out':q.patternOptions?'<div>Selected pattern:'+optionHTML(q.options[i])+'</div>':esc(q.options[i]);
     const solution=q.patternOptions?optionHTML(q.answer):esc(q.answer);
     review.push('<strong>Round '+(index+1)+' · '+esc(q.prompt)+'</strong><br>Your answer: '+chosen+'<br>Correct: '+solution+'<br>'+esc(q.explanation));
     buttons.forEach(b=>b.disabled=true);
     if(timed){clock.textContent=i<0?'Time up':'Recorded';index++;timer=setTimeout(next,180)}
     else{area.querySelector('.cg-feedback').innerHTML='<div class="feedback">'+(correct?'Correct. ':'Not quite. ')+esc(q.explanation)+'</div><button class="primary" id="cg-next">Continue</button>';area.querySelector('#cg-next').onclick=()=>{index++;next()}}
    }
    answer=(i,kind)=>{if(i>=0&&i<q.options.length)commit(i,kind)};
    buttons.forEach(b=>b.onclick=e=>commit(Number(b.dataset.cg),e.detail===0?'keyboard':e.pointerType||'pointer'));
    if(timed){const update=()=>{let left=Math.max(0,c.limitMs-(performance.now()-started));clock.textContent=(left/1000).toFixed(1)+'s';if(left<=0)commit(-1)};tick=setInterval(update,50);timer=setTimeout(()=>commit(-1),c.limitMs);update()}
   }
   if(q.memoryFigure||q.memoryText){const manual=m.id==='map-memory'&&!timed;area.innerHTML=header+'<h2>Memorize this</h2>'+(q.memoryFigure?'<div class="cg-map">'+fig(q.memoryFigure)+'</div>':'<div class="cg-stimulus">'+esc(q.memoryText)+'</div>')+(manual?'<p>Study the map as long as you need.</p><button class="primary" id="cg-ready">Ready · Show question</button>':'<p>It disappears automatically.</p>');if(manual)area.querySelector('#cg-ready').onclick=present;else timer=setTimeout(present,q.observeMs)}
   else if(q.tones){area.innerHTML=header+'<h2>Listen to both tones…</h2><p>Answer after the second tone.</p>';try{const t=audio.currentTime+.05;q.tones.forEach((hz,i)=>{const osc=audio.createOscillator(),gain=audio.createGain(),start=t+i*.5;osc.frequency.value=hz;gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(.09,start+.025);gain.gain.exponentialRampToValueAtTime(.001,start+.28);osc.connect(gain).connect(audio.destination);osc.start(start);osc.stop(start+.3)});timer=setTimeout(present,900)}catch{area.innerHTML='<p>Audio playback failed. Exit and try again.</p>'}}
   else present();
  }
  next();
 }
 return {setup};
}
