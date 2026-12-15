'use strict';
/* ================= guided course ================= */
const STEPS=[
  {s:'Setup',t:'Check your gear',min:3,show:['tools'],focus:null,goal:'Verify that what you hear is calibrated properly.',
   todo:['Put on your IEMs or headset at low volume.','Press <b>Left</b>, <b>Center</b>, and <b>Right</b>. Sound should match each side.','Using IEMs? Try different ear tips until bass feels full and sealed.'],
   checks:['play','chan:test','tools:seal']},
  {s:'Frequency map',t:'Learn bass, mids, and treble',min:3,show:['tonality','map'],focus:['flat','vshape','dull'],goal:'See on the graph where each sound region lives.',
   todo:['Press <b>Play track</b> and watch the live spectrum move.','Bass sits on the left, vocals in the middle, shimmer on the right.','Compare <b>V-shape</b> and <b>Dull</b>, then return to <b>Flat</b>.','Blind check: pass one <button type="button" class="mq-go" data-mq="map">quick ear check</button>.'],
   checks:['play','eq:any','eq:vshape&eq:dull','mq:map']},
  {s:'Low-mids',t:'Muddy and boxy',min:3,show:['map'],focus:['flat','warm','muddy','boxy'],goal:'Tell warm, muddy, and boxy apart.',
   todo:['Select <b>Flat</b> and listen to vocals and bass.','Select <b>Warm</b>: fuller yet clear. Then <b>Muddy</b>: veiled and blurred.','Select <b>Boxy</b>: vocals sound closed-in, like inside a box.','Blind check: pass one <button type="button" class="mq-go" data-mq="map">quick ear check</button>.'],
   checks:['eq:flat','eq:warm&eq:muddy','eq:boxy','mq:map']},
  {s:'Treble',t:'Shouty, piercing, sibilance',min:4,show:['map'],focus:['flat','shouty','piercing','sibilance','clear','dull'],goal:'Spot sharp peaks in the upper mids and treble.',
   todo:['<b>Shouty</b>: vocals push forward aggressively.','<b>Piercing</b>: hi-hats stab sharply.','<b>Sibilance</b>: "s" sounds turn to sharp hiss. Then try <b>Detail &amp; clarity</b> and <b>Dull</b>.','Blind check: pass one <button type="button" class="mq-go" data-mq="map">quick ear check</button>.'],
   checks:['eq:shouty','eq:piercing','eq:sibilance','mq:map']},
  {s:'Vocals & timbre',t:'Vocals and timbre',min:4,show:['vocals','timbre'],focus:null,goal:'Hear vocal regions and harmonic color.',
   todo:['Vocals: press <b>Play vocals</b>, then isolate <b>Presence</b> and <b>Sibilance</b>.','Timbre: switch waveform presets and compare their character.','Toggle the <b>response peak</b> and hear how the tone shifts.','Blind check: pass one <button type="button" class="mq-go" data-mq="vocals">vocal ear check</button> and one <button type="button" class="mq-go" data-mq="timbre">timbre ear check</button>.'],
   checks:['vox:play','tim:preset','tim:peak','mq:vocals&mq:timbre']},
  {s:'Transients',t:'Punch and transients',min:5,show:['technicality','punch'],focus:null,goal:'Distinguish crisp attack from blunt, and balanced decay from sluggish.',
   todo:['Kick: compare <b>Punchy</b> vs <b>Boomy</b>.','Transient lab: select <b>Blunt attack</b>, then <b>Decay too long</b>.','Try <b>Decay too short</b> and <b>Ringing decay</b>.','Blind check: pass one <button type="button" class="mq-go" data-mq="punch">transient ear check</button>.'],
   checks:['kick:preset','tr:blunt&tr:long','tr:short&tr:ring','mq:punch']},
  {s:'Stage',t:'Soundstage and separation',min:4,show:['stage'],focus:null,goal:'Separate stage size from instrument clarity. This lab uses the synth track so instruments can move.',
   todo:['Select <b>Wide concert</b>.','Select <b>Wide but messy</b>.','Lower <b>Separation</b> and hear the pads mask the vocals.','Blind check: pass one <button type="button" class="mq-go" data-mq="stage">stage ear check</button>.'],
   checks:['stage:hall','stage:mess','stage:sep','mq:stage']},
  {s:'Drivers & cups',t:'Drivers and cup design',min:5,show:['enclosure','driver'],focus:null,goal:'Learn how physical hardware shapes the sound.',
   todo:['Switch between <b>Closed-back</b> and <b>Open-back</b> with room noise turned up.','Explore each driver type below.'],
   checks:['enc:switch','drv:switch']},
  {s:'Coherence',t:'Driver coherence',min:4,show:['coherence'],focus:null,goal:'Hear what happens when drivers fall out of alignment.',
   todo:['Select <b>0.2 ms late</b>: notice vocals hollow out.','Return to <b>Aligned</b>.','Toggle <b>Invert treble driver polarity</b> to hear severe crossover cancellation.','Blind check: pass one <button type="button" class="mq-go" data-mq="coherence">coherence ear check</button>.'],
   checks:['xo:late','xo:ok','xo:pol','mq:coherence']},
  {s:'Practice',t:'Test your gear',min:5,show:['checklist'],focus:null,goal:'Apply everything with your own ears.',
   todo:['Load <b>your own track</b> that you know well.','Check off every point that sounds clean on your device.','Save a snapshot in the checklist (or exit to open the glossary).'],
   checks:['source:custom','ck:check','ck:save']},
  {s:'Final test',t:'Blind ear test',min:5,show:['quiz'],focus:null,goal:'Prove it: name EQ colorations you cannot see. Terms you miss come back a few rounds later.',
   todo:['Press <b>Next question</b> and listen. Press <b>Compare Flat</b> to hear what changed.','Get <b>5 answers right</b>. Wrong answers do not count against you.'],
   checks:['quiz:ok|quiz:miss','quiz:ok*5']}
];
const SEC_IDS=['quiz','tonality','map','vocals','timbre','technicality','punch','stage','enclosure','driver','coherence','multipoint','pricing','tools','checklist','glossary'];
const St=Object.assign({step:0,done:[],tasks:[]},store.get('lab-audio-steps',{}),{course:false});
/* pad or trim saved progress so adding steps or missions keeps what the learner already finished */
if(!Array.isArray(St.done))St.done=[];
St.done=STEPS.map((_,i)=>!!St.done[i]);
if(!Array.isArray(St.tasks))St.tasks=[];
St.tasks=STEPS.map((s,i)=>{const t=Array.isArray(St.tasks[i])?St.tasks[i]:[];return s.todo.map((_,j)=>!!t[j])});
STEPS.forEach((s,i)=>{if(St.done[i]&&!St.tasks[i].every(Boolean))St.done[i]=false});
St.step=clamp(+St.step||0,0,STEPS.length-1);
const stSave=()=>store.set('lab-audio-steps',{step:St.step,done:St.done,tasks:St.tasks});
/* mission checks: 'a&b' needs every key, 'a|b' any key, 'k*N' the key N times (all since entering the step) */
let heard=new Map(),earRun=0;
const ckPart=p=>{const m=/^(.+)\*(\d+)$/.exec(p);return m?(heard.get(m[1])||0)>=+m[2]:heard.has(p)};
const ckMet=ck=>ck.split('&').every(a=>a.split('|').some(ckPart));
/* blind checks (micro-quiz and final quiz) only complete by passing them, never by ticking the box */
const isEar=ck=>/(^|[&|])(mq|quiz):/.test(ck);
const stepReady=i=>(St.tasks[i]||[]).every(Boolean);
function courseFocus(){return St.course&&STEPS[St.step]?STEPS[St.step].focus:null}
const stepOf=id=>{const i=STEPS.findIndex(s=>s.show.includes(id));return i<0?0:i};
const CHECK='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const strip=$('#stepStrip'),dots=$('#cbSteps');
STEPS.forEach((s,i)=>{
  const b=document.createElement('button');b.className='sp';b.setAttribute('role','listitem');
  b.innerHTML='<span class="n"></span><span class="l">'+s.s+'</span>';
  b.addEventListener('click',()=>stStart(i));strip.appendChild(b);
  const d=document.createElement('button');d.className='cb-dot';d.title='Step '+(i+1)+': '+s.s;d.setAttribute('aria-label','Step '+(i+1)+', '+s.s);
  d.innerHTML='<span></span>';d.addEventListener('click',()=>stGo(i));dots.appendChild(d);
});
let moved=[];
function mv(node,to){moved.push({node,parent:node.parentNode,next:node.nextSibling});to.appendChild(node)}
function restore(){
  $$('.course-opt-hidden').forEach(el=>el.classList.remove('course-opt-hidden'));
  while(moved.length){const m=moved.pop();m.parent.insertBefore(m.node,m.next&&m.next.parentNode===m.parent?m.next:null)}
}
function buildCourse(s){
  const L=$('#cLeft'),R=$('#cRight');
  L.textContent='';R.textContent='';
  const lb=$('#labBias');if(St.step===0&&lb)lb.classList.add('course-opt-hidden');
  mv($('#stepCard'),L);
  const more=document.createElement('details');more.className='more';
  more.innerHTML='<summary>Read full explanation</summary>';
  L.appendChild(more);
  s.show.forEach(id=>{
    const sec=document.getElementById(id);
    if(sec.classList.contains('cat')){mv(sec,more);return}
    const labs=$$('.lab',sec);
    if(!labs.length){mv(sec,R);return}
    $$('.sec-head',sec).forEach(n=>mv(n,more));
    $$('.prose',sec).forEach(n=>mv(n,more));
    labs.forEach(n=>mv(n,R));
    sec.hidden=true;
  });
  [L,R].forEach(p=>p.scrollTop=0);
}
function sizes(){
  const r=document.documentElement.style;
  const tb=$('#topBar');
  r.setProperty('--bar',($('#courseBar').hidden?64:$('#courseBar').offsetHeight)+'px');
  r.setProperty('--tp',$('.transport').offsetHeight+'px');
  r.setProperty('--top',(tb&&!document.body.classList.contains('course')?tb.offsetHeight:54)+'px');
}
window.addEventListener('resize',sizes);
if('ResizeObserver' in window){
  const ro=new ResizeObserver(sizes);
  if($('.transport'))ro.observe($('.transport'));
  if($('#topBar'))ro.observe($('#topBar'));
}
function stApply(){
  heard=new Map();earRun=0;
  restore();$('#cLeft').textContent='';$('#cRight').textContent='';
  const s=STEPS[St.step],c=St.course;
  document.body.classList.toggle('course',c);
  SEC_IDS.forEach(id=>{const el=document.getElementById(id);if(el)el.hidden=c&&!s.show.includes(id)});
  $$('#termChips .chip').forEach(b=>b.hidden=c&&!!s.focus&&!s.focus.includes(b.dataset.k));
  $$('#termChips .chip-group').forEach(g=>{g.hidden=$$('.chip',g).every(b=>b.hidden)});
  $('#courseBar').hidden=$('#stepCard').hidden=$('#stepFoot').hidden=!c;
  const n=St.done.filter(Boolean).length;
  const np=$('#navProg');if(np)np.textContent=n+'/'+STEPS.length;
  $$('.sp',strip).forEach((b,i)=>{b.classList.toggle('done',!!St.done[i]);$('.n',b).innerHTML=St.done[i]?CHECK:String(i+1)});
  const sl=$('#stepList');
  if(sl){
    sl.innerHTML='';
    STEPS.forEach((st,i)=>{
      const done=!!St.done[i],cur=i===St.step&&n>0&&!done;
      const b=document.createElement('button');b.type='button';
      b.className='step-item'+(done?' done':'')+(cur?' cur':'');
      b.innerHTML='<div class="si-top"><span class="si-num">'+(done?'✓ ':'')+'Step '+(i+1)+' · '+st.s+'</span><span class="si-meta">'+st.min+' min</span></div><strong>'+st.t+'</strong><p>'+st.goal+'</p>';
      b.addEventListener('click',()=>stStart(i));
      sl.appendChild(b);
    });
  }
  $('#stStart').textContent=n===0?'Start guided course':n>=STEPS.length?'Repeat guided course':'Continue from step '+(St.step+1);
  if(!c){sizes();return}
  $$('.cb-dot',dots).forEach((b,i)=>{b.classList.toggle('cur',i===St.step);b.classList.toggle('done',!!St.done[i]&&i!==St.step);$('span',b).innerHTML=St.done[i]&&i!==St.step?CHECK.replace(/18/g,'12'):String(i+1);if(i===St.step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
  $('#cbTitle').textContent='Step '+(St.step+1)+' of '+STEPS.length+': '+s.s;
  $('#cbProg').style.width=((St.step+1)/STEPS.length*100)+'%';
  const pb=$('.cb-prog');
  if(pb){
    pb.setAttribute('aria-valuemin','0');
    pb.setAttribute('aria-valuemax',String(STEPS.length));
    pb.setAttribute('aria-valuenow',String(St.step+1));
    pb.setAttribute('aria-valuetext','Step '+(St.step+1)+' of '+STEPS.length+': '+s.s);
  }
  const last=St.step===STEPS.length-1;
  $('#cbPrev').disabled=St.step===0;
  const tDone=St.tasks[St.step]||Array(s.todo.length).fill(false);
  const doneCnt=tDone.filter(Boolean).length;
  $('#stepCard').innerHTML='<div class="sc-head"><span class="meta">Step '+(St.step+1)+' of '+STEPS.length+', about '+s.min+' min</span><span class="todo-prog" id="scTaskProg">'+doneCnt+' / '+s.todo.length+' missions</span></div><h2>'+s.t+'</h2><p class="goal">'+s.goal+'</p><ol class="todo">'+s.todo.map((x,idx)=>'<li class="'+(tDone[idx]?'is-done':'')+(isEar(s.checks[idx])?' is-ear':'')+'"><label class="todo-check"><input type="checkbox" data-ti="'+idx+'"'+(tDone[idx]?' checked':'')+(isEar(s.checks[idx])?' disabled title="Completes when you pass the blind check"':'')+'><span>'+x+'</span></label></li>').join('')+'</ol>';
  $$('#stepCard input[data-ti]').forEach(cb=>cb.addEventListener('change',()=>{
    const idx=+cb.dataset.ti;St.tasks[St.step][idx]=cb.checked;stSave();syncStepTasks();
  }));
  $('#stepFoot').innerHTML='<button class="btn" id="sfPrev"'+(St.step===0?' disabled':'')+'>Back</button><span class="sf-mid">Step '+(St.step+1)+' of '+STEPS.length+'</span><button class="btn primary" id="sfNext"></button>';
  $('#sfPrev').addEventListener('click',stPrev);$('#sfNext').addEventListener('click',stNext);
  const wh=$('#wsHeading');if(wh){wh.hidden=false;wh.textContent='Guided course — Step '+(St.step+1)+': '+s.t;}
  buildCourse(s);sizes();syncStepTasks();
  if(s.show.includes('quiz')&&typeof quizEnsureInit==='function')quizEnsureInit();
  if(typeof refreshPlots==='function')refreshPlots();
}
function syncStepTasks(){
  if(!St.course)return;
  const s=STEPS[St.step],tDone=St.tasks[St.step]||[];
  const cnt=tDone.filter(Boolean).length;
  const prog=$('#scTaskProg');if(prog)prog.textContent=cnt+' / '+s.todo.length+' missions';
  $$('#stepCard li').forEach((li,idx)=>{
    const on=!!tDone[idx];li.classList.toggle('is-done',on);
    const cb=$('input[data-ti]',li);if(cb&&cb.checked!==on)cb.checked=on;
  });
  const allDone=cnt>=s.todo.length,last=St.step===STEPS.length-1;
  /* Next only counts the step as done when every mission passed; otherwise it says Skip */
  const cb=$('#cbNext');cb.classList.toggle('cb-ready',allDone);
  cb.textContent=last?(allDone?'Finish':'Exit'):(allDone?'Next':'Skip');
  cb.title=allDone?'':'Missions left: '+(s.todo.length-cnt)+'. Skipping does not mark this step done.';
  const sf=$('#sfNext');
  if(sf){sf.classList.toggle('cb-ready',allDone);sf.textContent=last?(allDone?'Finish guided course':'Exit without finishing'):(allDone?'Next: step '+(St.step+2):'Skip to step '+(St.step+2));sf.title=cb.title}
}
function coursePing(key){
  if(!St.course)return;
  const s=STEPS[St.step];if(!s||!s.checks)return;
  heard.set(key,(heard.get(key)||0)+1);
  let changed=false;
  s.checks.forEach((ck,idx)=>{
    if(!St.tasks[St.step][idx]&&ckMet(ck)){St.tasks[St.step][idx]=true;changed=true}
  });
  /* test out: three blind checks right in a row clears the whole step */
  if(/^mq:/.test(key))earRun++;else if(/^mqx:/.test(key))earRun=0;
  if(earRun>=3&&s.checks.some(isEar)&&!stepReady(St.step)){
    St.tasks[St.step]=St.tasks[St.step].map(()=>true);changed=true;
    if(typeof showToast==='function')showToast('Three right in a row: you tested out of this step.');
  }
  if(changed){stSave();syncStepTasks()}
}
function stPage(dir){
  window.scrollTo({top:0,behavior:'instant'});
  $$('.cpane').forEach(p=>p.scrollTop=0);
  const m=$('main');m.classList.remove('pgf','pgb');void m.offsetWidth;m.classList.add(dir<0?'pgb':'pgf');
}
function stStart(i){
  claim('__step');resetAll();
  document.body.classList.remove('nav-open');
  if(typeof i==='number')St.step=i;
  else if(St.done.every(Boolean)){St.step=0;St.tasks=STEPS.map(s=>s.todo.map(()=>false))} /* Repeat starts over */
  St.course=true;stSave();stApply();stPage(1);
}
function stExit(){
  claim('__step');resetAll();St.course=false;stSave();stApply();
  if(typeof wsOpen==='function')wsOpen('path',{fromCourseExit:true});
}
function stGo(i){
  const dir=i>=St.step?1:-1;
  claim('__step');resetAll();St.step=clamp(i,0,STEPS.length-1);stSave();stApply();stPage(dir);
}
function stPrev(){if(St.step>0)stGo(St.step-1)}
function stNext(){
  if(stepReady(St.step))St.done[St.step]=true;
  if(St.step===STEPS.length-1){stSave();stExit()}else stGo(St.step+1);
}
/* mission links open the matching blind check and bring it into view */
$('#stepCard').addEventListener('click',e=>{
  const b=e.target.closest('.mq-go');if(!b)return;
  e.preventDefault();
  const d=document.getElementById('mq-'+b.dataset.mq);if(!d)return;
  if(!d.open)d.open=true;
  d.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
});
$('#cbPrev').addEventListener('click',stPrev);$('#cbNext').addEventListener('click',stNext);$('#cbExit').addEventListener('click',stExit);
$('#stStart').addEventListener('click',()=>stStart());
$('#heroStart').addEventListener('click',()=>stStart());
if($('#tbCourse'))$('#tbCourse').addEventListener('click',()=>stStart());
/* links pointing to a hidden section: jump to the step containing it */
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');if(!a||!St.course)return;
  const id=a.getAttribute('href').slice(1),el=id&&document.getElementById(id);
  if(!el||!el.hidden)return;
  e.preventDefault();if(stepOf(id)!==St.step)stGo(stepOf(id));
});
stApply();
