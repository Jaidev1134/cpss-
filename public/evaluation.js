const finite=Number.isFinite;
const rate=(n,d)=>finite(n)&&finite(d)&&d>0?100*n/d:null;
const metric=(id,label,value,unit,better,context='')=>({id,label,value,unit,better,context});
export function measures(s={}){const out=[];
 if(finite(s.accuracy))out.push(metric('accuracy','Accuracy',s.accuracy,'%',1,'Correct answers out of all recorded items.'));
 if(finite(s.precisionPct))out.push(metric('precision','Time in target zone',s.precisionPct,'%',1,'Percentage of sampled positions within the difficulty tolerance.'));
 if(finite(s.sizeErrorPct))out.push(metric('sizeError','Mean size error',s.sizeErrorPct,'%',-1,'Mean absolute relative size error across responses.'));
 if(finite(s.trackingErrorPct))out.push(metric('tracking','Mean tracking error',s.trackingErrorPct,'%',-1,'Mean distance as a percentage of the normalized diagonal; lower is better.'));
 if(finite(s.cueWrongKeys))out.push(metric('cueWrong','Incorrect cue responses',s.cueWrongKeys,'',-1,'Matched the wrong cue while one was active.'));
 if(finite(s.cueSignals)){out.push(metric('cueHit','Cue hit rate',rate(s.cueHits,s.cueSignals),'%',1,'Hit cues divided by presented cues.'));out.push(metric('cueFalse','Cue false presses',s.cueFalseStarts,'',-1,'Responses outside a valid cue.'));}
 if(finite(s.hits)&&finite(s.misses)){const targets=s.hits+s.misses+(s.wrongKeys||0);out.push(metric('hitRate','Target hit rate',rate(s.hits,targets),'%',1,'Correct target responses divided by target opportunities.'));const falseN=s.falseAlarms??s.falsePositives;out.push(metric('falseRate','False-response rate',rate(falseN,falseN+(s.correctRejections||0)),'%',-1,'False responses divided by non-target opportunities.'));if(finite(s.wrongKeys))out.push(metric('wrongKeys','Wrong keys',s.wrongKeys,'',-1,'Target responded to using an incorrect key.'));}
 if(!finite(s.accuracy)&&finite(s.correct)&&finite(s.attempted))out.push(metric('reactionHit','Successful trials',rate(s.correct,s.attempted),'%',1,'Hits divided by all trials, including misses and early starts.'));
 if(finite(s.falseStarts))out.push(metric('early','False starts',s.falseStarts,'',-1,'Early responses before a signal.'));
 if(finite(s.perfectRounds)&&finite(s.rounds))out.push(metric('perfectPatterns','Perfect pattern rate',rate(s.perfectRounds,s.rounds),'%',1,'Patterns reconstructed without missing or extra cells.'));
 if(finite(s.seconds))out.push(metric('elapsed','Elapsed response time',s.seconds,'s',-1,'Time spent responding; shorter is useful only when accuracy remains comparable.'));
 if(finite(s.medianMs))out.push(metric('rt','Median correct response',s.medianMs,'ms',-1,'Only successful responses; interpret alongside accuracy and hits.'));
 if(finite(s.cueMedianMs))out.push(metric('cueRT','Median correct cue response',s.cueMedianMs,'ms',-1,'Only successfully answered cues.'));
 return out.filter(x=>finite(x.value));}
export function comparable(a,b){return !!b&&a.module===b.module&&String(a.level)===String(b.level)&&a.mode===b.mode&&a.input===b.input&&(a.section||'cpss')===(b.section||'cpss')&&(a.protocol||'legacy')===(b.protocol||'legacy');}
export function evaluate(record,history=[]){const s=record.score||{},matching=history.filter(h=>comparable(record,h)&&h.time!==record.time).sort((a,b)=>String(b.time).localeCompare(String(a.time)));const metrics=measures(s).map(m=>{const values=matching.map(h=>measures(h.score).find(x=>x.id===m.id)?.value).filter(finite);return {...m,previous:values[0]??null,best:values.length?(m.better>0?Math.max(...values):Math.min(...values)):null};});let advice=[];
 if(finite(s.accuracy)){if(s.accuracy<80)advice.push('Review missed items, then repeat this drill in practice mode without rushing.');else if(s.accuracy<100)advice.push('Repeat the same level and focus on the specific mistakes in the answer review.');else advice.push('All answers correct: try a repeat in timed mode or, if already timed, the next available level.');if(s.misses>0)advice.push('Some items were unanswered or timed out. Practise steady pacing rather than spending all the time on one item.');}
 if(finite(s.trackingErrorPct)){advice.push('Follow the moving target smoothly rather than making large corrections; retry the same control and difficulty.');if((s.cueMisses||0)>0||(s.cueFalseStarts||0)>0||(s.cueWrongKeys||0)>0)advice.push('Practice tracking alone first, then divide attention between target and cue; respond only while the cue is active.');}
 if((s.falseStarts||0)>0)advice.push('Wait for the actual GO cue, even if you expect it soon. Build consistent responses before increasing speed.');
 if((s.falseAlarms||s.falsePositives||0)>0)advice.push('Slow down and confirm that each stimulus meets the rule before responding. Aim to reduce false responses first.');
 if((s.misses||0)>0&&!finite(s.accuracy))advice.push('Repeat at this difficulty and check why targets were missed; scan systematically or stay attentive during pauses.');
 if((s.wrongKeys||0)>0)advice.push('Rehearse the two response mappings before restarting; keep the mapping consistent.');
 const accuracy=metrics.find(x=>['accuracy','hitRate','reactionHit','cueHit'].includes(x.id)),rt=metrics.find(x=>x.id==='rt'||x.id==='cueRT'||x.id==='elapsed');
 if(accuracy?.previous!=null&&rt?.previous!=null){if(accuracy.value<accuracy.previous&&rt.value<rt.previous)advice.push('You answered faster than last time, but hit rate fell. Prioritize accuracy over speed.');else if(accuracy.value>=accuracy.previous&&rt.value<rt.previous)advice.push('Compared with your last matching session, responses were faster without lower accuracy. Repeat to confirm this progress.');else if(accuracy.value>accuracy.previous&&rt.value>rt.previous)advice.push('Accuracy improved while response time increased. Keep the accuracy and gradually reduce time.');}
 if(record.module==='grid-recall')advice.push('Group adjacent highlighted cells into a mental pattern rather than remembering individual cells.');
 if(record.module==='visual-nback'||record.module==='audio-nback')advice.push('Keep only the last N stimuli in mind and update the sequence after each new one.');
 if(record.module==='subtract')advice.push('Break subtraction into tens and units; check the running value after each step.');
 if(record.module?.startsWith('passage-'))advice.push('Organize the passage mentally by who, what, where, when and numbers rather than rereading randomly.');
 const cognitiveAdvice={
 'space-perception':'Use the anchor as your origin, then check vertical and horizontal position separately.',
 'visualisation':'Track one distinctive corner or edge as the pattern turns, then verify the other cells.',
 'form-perception':'Scan the same row or column in each option; a single moved cell makes it different.',
 'perceptual-speed':'Compare short groups of symbols from left to right. Increase speed only when mistakes stay low.',
 'map-memory':'Divide the abstract grid into regions and associate each landmark with its location.',
 'working-memory':'Group characters in short chunks and reverse the sequence from last character to first.',
 'selection-attention':'Fix your attention on the centre arrow; ignore the directions of neighbouring arrows.',
 'auditory-discrimination':'Listen to pitch rather than loudness; use a comfortable volume and the same headphones or speakers.'
 };if(cognitiveAdvice[record.module])advice.push(cognitiveAdvice[record.module]);
 if(record.module==='cancellation')advice.push('Scan the grid row by row in one direction, checking each symbol once.');
 if(!advice.length)advice.push('Repeat the same exercise under the same settings to establish a stable baseline, then consider increasing difficulty.');
 return {metrics,comparableCount:matching.length,advice};}
const escape=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const format=(v,u)=>v==null?'—':(Math.round(v*10)/10)+(u==='%'?'%':u?' '+u:'');
export function evaluationHTML(record,history){const e=evaluate(record,history);return '<section class="feedback" aria-label="Practice evaluation"><h2>Practice evaluation</h2><p class="small">'+(e.comparableCount?e.comparableCount+' previous matching session(s).':'No previous matching sessions yet. This is your baseline.')+' Same module, level, mode and recorded input only; use the same physical device and conditions. Personal best is not an official benchmark.</p>'+e.metrics.map(m=>'<p><strong>'+escape(m.label)+': '+format(m.value,m.unit)+'</strong><br><span class="small">'+escape(m.context)+(m.previous!==null?' Previous: '+format(m.previous,m.unit)+' · Previous personal best: '+format(m.best,m.unit):'')+'</span></p>').join('')+'<h3>What to practise next</h3><ul>'+e.advice.map(a=>'<li>'+escape(a)+'</li>').join('')+'</ul><p class="small">Advice uses transparent practice-only heuristics (an 80% accuracy split for choosing review vs repeat), not official scoring, norms or selection prediction. Lower response times are useful only if accuracy/hit rate remains comparable.</p></section>';}
