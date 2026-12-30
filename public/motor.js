import {motorConfig,motorIds,drift,moveAxis,precisionMetrics,sizeTrial,sizeRatio,sizeMetrics,searchBoard,searchMetrics,summarizeRounds} from './motor-engine.js';
import {median,rngInt} from './engine.js';
const clamp=x=>Math.max(0,Math.min(1,x));
const descriptions={
 tracking:'Follow the moving marker. Use smooth corrections instead of overshooting.',
 dual:'Track the moving marker and respond to the independent coloured cue using Q/E or the corresponding cue button.',
 'axis-coordination':'Follow both drifting markers at the same time: A/D for horizontal, J/L for vertical, or use the two touch sliders.',
 interception:'Move the cursor across the field and intercept targets before they escape. A hit scores once.',
 'dynamic-size':'Press Match (or Space) when the changing shape matches the reference in size. New shapes appear after each response.',
 'symbol-search':'Study a symbol, then select all matching symbols in the grid. Submit when ready. Wrong and missed selections are counted.'
};
export function motorSetup({view,m,navigate,back,begin}){
 view.innerHTML='<section class="panel"><div class="eyebrow">'+m.category+'</div><h1>'+m.name+'</h1><p>'+descriptions[m.id]+'</p><div class="settings"><label>Difficulty<select id="motor-level"><option value="easy">Easy</option><option value="medium" selected>Medium</option><option value="hard">Hard</option></select></label><label>Mode<select id="motor-mode"><option value="practice">Practice (self-paced)</option><option value="timed">Timed challenge</option></select></label>'+(['tracking','dual','interception','axis-coordination'].includes(m.id)?'<label>Control<select id="motor-input"><option value="pointer">Mouse / touch</option><option value="keyboard">Keyboard</option></select></label><label>Keyboard sensitivity<select id="motor-sensitivity"><option value=".65">Low</option><option value="1" selected>Standard</option><option value="1.6">High</option><option value="2.2">Very high</option></select></label>':'')+'</div><p class="small">Practice: start and finish whenever ready. Challenge: one self-paced familiarisation round, then three independent 60-second scored rounds. Independent practice metrics, not official norms. Keyboard sensitivity changes cursor speed; physical pedals are not simulated.</p><div class="toolbar"><button class="primary" id="motor-begin">Start exercise</button><button class="secondary" id="motor-back">Back</button></div></section>';
 view.querySelector('#motor-back').onclick=()=>navigate(back);
 view.querySelector('#motor-begin').onclick=()=>{const level=view.querySelector('#motor-level').value,mode=view.querySelector('#motor-mode').value,input=view.querySelector('#motor-input')?.value||'choice',sensitivity=Number(view.querySelector('#motor-sensitivity')?.value||1);navigate(()=>begin(level,mode,input,sensitivity))};
}
export function motorPlay({view,m,level,mode,input,sensitivity,setCleanup,onExit,onComplete}){
 const id=m.id,config=motorConfig(level),timed=mode==='timed',rounds=[];let round=timed?0:1,cleanupRound=()=>{},disposed=false;
 setCleanup(()=>{disposed=true;cleanupRound()});
 view.innerHTML='<section class="panel exercise-panel motor-panel"><div class="bar exercise-top"><button class="secondary" id="motor-exit">Exit</button><span>'+m.name+' · '+level+' · '+mode+'</span></div><div id="motor-body"></div></section>';
 view.querySelector('#motor-exit').onclick=()=>{if(confirm('Leave this unfinished exercise?'))onExit()};
 const body=view.querySelector('#motor-body');
 function ready(){if(disposed)return;const familiar=timed&&round===0;
 body.innerHTML='<h2>'+(familiar?'Familiarisation':timed?'Scored round '+round+' of 3':'Practice')+'</h2><p>'+descriptions[id]+'</p>'+(familiar?'<p class="small">Experiment with controls first. This round is not scored.</p>':'')+'<button class="primary" id="motor-start">Begin round</button>';
 body.querySelector('#motor-start').onclick=()=>run(familiar);
 }
 function run(familiar){
 const limit=timed&&!familiar?60:Infinity,phase=Math.random()*6.28;
 let start=performance.now(),last=start,raf,running=true,x=.5,y=.5,keys=new Set(),samples=[],lastSample=-1,cueAt=null,cueType=null,nextCue=2+Math.random()*2,cueHits=[],cueSignals=0,cueMisses=0,cueFalseStarts=0,cueWrongKeys=0,targets=[],hits=0,misses=0,hitTimes=[],spawnAt=0,sizeAttempts=[],sizeStarted=start,trial=sizeTrial(),shape=0,searchBoards=[],board=null,boardStart=start,boardReady=false;
 const isTrack=['tracking','dual','axis-coordination'].includes(id),isField=['tracking','dual','interception'].includes(id);
 body.innerHTML='<div class="bar"><strong id="motor-clock"></strong><span id="motor-live" aria-live="off"></span></div><div id="motor-game"></div><div class="toolbar"><button class="secondary" id="motor-finish">'+(familiar?'Finish familiarisation':'Finish practice')+'</button></div>';
 const game=body.querySelector('#motor-game'),clock=body.querySelector('#motor-clock'),live=body.querySelector('#motor-live'),finish=body.querySelector('#motor-finish');
 finish.hidden=Number.isFinite(limit);finish.onclick=()=>end();
 let area,marker,cursor,cue,sliderX,sliderY,axisX,axisY,changing,reference,matchButton;
 function pos(el,a,b){el.style.left=(a*100)+'%';el.style.top=(b*100)+'%'}
 if(isField){
 game.innerHTML='<div class="track motor-field" tabindex="0" aria-label="Movement practice field">'+(id!=='interception'?'<i class="target motor-marker"></i>':'<div class="motor-targets"></div>')+'<i class="cursor motor-cursor"></i></div>'+(id==='dual'?'<div class="motor-cues"><button class="secondary cue" data-cue="0">Blue · Q</button><button class="secondary cue" data-cue="1">Amber · E</button></div>':'')+'<p class="small">'+(input==='keyboard'?'Arrow keys move the cursor.':'Move mouse or drag on the field.')+'</p>';
 area=game.querySelector('.track');marker=game.querySelector('.motor-marker');cursor=game.querySelector('.motor-cursor');cue=[...game.querySelectorAll('[data-cue]')];pos(cursor,x,y);
 function pointer(e){if(input!=='pointer'||!running)return;const r=area.getBoundingClientRect();x=clamp((e.clientX-r.left)/r.width);y=clamp((e.clientY-r.top)/r.height)}
 area.addEventListener('pointerdown',e=>{area.setPointerCapture(e.pointerId);pointer(e)});area.addEventListener('pointermove',pointer);cue.forEach((b,i)=>b.onclick=()=>respondCue(i));
 area.focus();
 }else if(id==='axis-coordination'){
 game.innerHTML='<div class="motor-axes"><div><strong>Horizontal (A / D)</strong><div class="motor-axis"><i id="axis-x"></i></div><input id="slide-x" aria-label="Horizontal cursor" type="range" min="0" max="1000" value="500"></div><div><strong>Vertical (J / L)</strong><div class="motor-vertical"><div class="motor-axis motor-axis-v"><i id="axis-y"></i></div><input id="slide-y" aria-label="Vertical cursor" type="range" min="0" max="1000" value="500"></div></div></div><p class="small">Match both slider positions to their markers concurrently.</p>';
 sliderX=game.querySelector('#slide-x');sliderY=game.querySelector('#slide-y');axisX=game.querySelector('#axis-x');axisY=game.querySelector('#axis-y');if(input==='keyboard'){sliderX.tabIndex=sliderY.tabIndex=-1;sliderX.setAttribute('aria-disabled','true');sliderY.setAttribute('aria-disabled','true');sliderX.style.pointerEvents=sliderY.style.pointerEvents='none'}sliderX.oninput=()=>x=Number(sliderX.value)/1000;sliderY.oninput=()=>y=Number(sliderY.value)/1000;
 }else if(id==='dynamic-size'){
 game.innerHTML='<div class="motor-size"><div><strong>Reference</strong><div class="motor-shape" id="size-ref"></div></div><div><strong>Changing</strong><div class="motor-shape" id="size-dynamic"></div></div></div><button class="primary" id="size-match">Match (Space)</button>';
 changing=game.querySelector('#size-dynamic');reference=game.querySelector('#size-ref');matchButton=game.querySelector('#size-match');matchButton.onclick=match;setShape();
 }else{newBoard()}
 function setShape(){const radius=['50%','16%','0%'][shape%3];changing.style.borderRadius=reference.style.borderRadius=radius;changing.style.transform='scale('+trial.from+')'}
 function match(){if(!running)return;const now=performance.now(),elapsed=(now-sizeStarted)/1000;if(elapsed>=trial.duration){sizeAttempts.push({timeout:true});nextSize(now);return}const ratio=sizeRatio(elapsed,trial);sizeAttempts.push({error:Math.abs(ratio-1),tolerance:config.tolerance,ms:now-sizeStarted});nextSize(now)}
 function nextSize(now){sizeStarted=now;trial=sizeTrial();shape++;setShape()}
 function newBoard(){board={...searchBoard(config.searchCount),selected:new Set(),times:[]};boardReady=false;game.innerHTML='<div class="motor-memorize"><div class="small">Remember this symbol.</div><div class="motor-glyph">'+board.target+'</div><button class="primary" id="search-ready">Ready</button></div>';game.querySelector('#search-ready').onclick=reveal;boardStart=performance.now()}
 function reveal(){if(boardReady||!running)return;boardReady=true;boardStart=performance.now();game.innerHTML='<div class="motor-search" role="group" aria-label="Symbol choices">'+board.cells.map((s,i)=>'<button class="choice" data-cell="'+i+'" aria-pressed="false">'+s+'</button>').join('')+'</div><button class="primary" id="search-submit">Submit board</button>';game.querySelectorAll('[data-cell]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.cell);if(board.selected.has(i))return;board.selected.add(i);b.setAttribute('aria-pressed','true');b.disabled=true;if(board.cells[i]===board.target)board.times.push(performance.now()-boardStart)});game.querySelector('#search-submit').onclick=()=>{searchBoards.push(board);board=null;newBoard()}}
 function clearCue(){cueAt=null;cueType=null;cue.forEach(b=>b.classList.remove('hot','hot-blue'))}
 function respondCue(i){if(!running)return;if(cueAt===null){cueFalseStarts++;return}if(performance.now()-cueAt>=config.cueWindow){cueMisses++;clearCue();return}if(i!==cueType){cueWrongKeys++;clearCue();return}cueHits.push(performance.now()-cueAt);clearCue()}
 function kd(e){if(!running)return;const k=e.key.toLowerCase();if(input==='keyboard'&&(['a','d','j','l'].includes(k)||k.startsWith('arrow'))){e.preventDefault();keys.add(k)}if(!e.repeat&&id==='dual'&&['q','e'].includes(k)){e.preventDefault();respondCue(k==='q'?0:1)}if(e.code==='Space'&&!e.repeat&&id==='dynamic-size'){e.preventDefault();match()}}
 function ku(e){keys.delete(e.key.toLowerCase())}
 function blur(){keys.clear()}
 document.addEventListener('keydown',kd);document.addEventListener('keyup',ku);window.addEventListener('blur',blur);
 function release(){running=false;cancelAnimationFrame(raf);document.removeEventListener('keydown',kd);document.removeEventListener('keyup',ku);window.removeEventListener('blur',blur)}
 cleanupRound=release;
 function intercept(t,dt){
 if(t>=spawnAt){const el=document.createElement('i');el.className='motor-moving';area.querySelector('.motor-targets').append(el);targets.push({x:.10+Math.random()*.8,y:0,v:.10+config.speed*.07+Math.random()*.05,el,born:performance.now()});spawnAt=t+.85/config.speed}
 targets=targets.filter(o=>{o.y+=dt*o.v;pos(o.el,o.x,o.y);if(Math.hypot(x-o.x,y-o.y)<.075){hits++;hitTimes.push(performance.now()-o.born);o.el.remove();return false}if(o.y>1){misses++;o.el.remove();return false}return true});
 }
 function frame(now){if(!running)return;const t=(now-start)/1000,dt=Math.min(.1,(now-last)/1000);last=now;if(t>=limit){end();return}
 clock.textContent=Number.isFinite(limit)?Math.max(0,Math.ceil(limit-t))+'s':Math.floor(t)+'s elapsed';
 if(input==='keyboard'){const h=id==='axis-coordination'?(keys.has('d')?1:0)-(keys.has('a')?1:0):(keys.has('arrowright')?1:0)-(keys.has('arrowleft')?1:0),v=id==='axis-coordination'?(keys.has('l')?1:0)-(keys.has('j')?1:0):(keys.has('arrowdown')?1:0)-(keys.has('arrowup')?1:0);x=moveAxis(x,h,dt,sensitivity);y=moveAxis(y,v,dt,sensitivity)}
 if(isTrack){const p=drift(t,config.speed,phase);if(id==='axis-coordination'){axisX.style.left=p.x*100+'%';axisY.style.top=p.y*100+'%';sliderX.value=Math.round(x*1000);sliderY.value=Math.round(y*1000)}else{pos(marker,p.x,p.y);pos(cursor,x,y)}if(t-lastSample>=.05){samples.push({x,y,tx:p.x,ty:p.y});lastSample=t}
 if(id==='dual'){if(cueAt!==null&&now-cueAt>=config.cueWindow){cueMisses++;clearCue()}if(t>=nextCue&&cueAt===null&&t<limit-config.cueWindow/1000){cueAt=now;cueType=Math.random()<.5?0:1;cueSignals++;nextCue=t+3+Math.random()*3;cue[cueType].classList.add('hot',...(cueType===0?['hot-blue']:[]))}}}
 else if(id==='interception'){pos(cursor,x,y);intercept(t,dt);live.textContent=hits+' intercepted'}
 else if(id==='dynamic-size'){const elapsed=(now-sizeStarted)/1000;if(elapsed>=trial.duration){sizeAttempts.push({timeout:true});nextSize(now)}else changing.style.transform='scale('+sizeRatio(elapsed,trial)+')';live.textContent=sizeAttempts.length+' judgments'}
 else if(id==='symbol-search'&&Number.isFinite(limit)&&!boardReady&&now-boardStart>=3000)reveal();
 raf=requestAnimationFrame(frame)
 }
 function end(){if(!running)return;release();let score={};if(isTrack){score=precisionMetrics(samples,config.tolerance);if(id==='dual')Object.assign(score,{cueSignals,cueHits:cueHits.length,cueMisses:cueMisses+(cueAt!==null?1:0),cueFalseStarts,cueWrongKeys,cueMedianMs:median(cueHits)})}
 else if(id==='interception'){const n=hits+misses;score={hits,misses,correct:hits,attempted:n,accuracy:n?Math.round(100*hits/n):null,medianMs:median(hitTimes)}}
 else if(id==='dynamic-size')score=sizeMetrics(sizeAttempts);
 else {if(boardReady&&board)searchBoards.push(board);score=searchMetrics(searchBoards)}
 if(familiar){round=1;ready();return}
 rounds.push(score);if(!timed||round===3){onComplete(summarizeRounds(rounds),rounds);return}round++;ready();
 }
 raf=requestAnimationFrame(frame);
 }
 ready()
}
