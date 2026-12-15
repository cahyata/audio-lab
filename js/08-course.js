'use strict';
/* ================= guided course ================= */
const STEPS=[
  {s:'Setup',t:'Check your gear',min:3,show:['tools'],focus:null,goal:'Verify that what you hear is calibrated properly.',
   todo:['Put on your IEMs or headset at low volume and press <b>Play track</b>.','Play <b>Left</b>, <b>Center</b>, and <b>Right</b>, then confirm each came from the matching side.','Run the seal check and confirm the low tone is full in both ears. Using IEMs? Try other ear tips until it is.'],
   checks:['play','chan:ok','seal:ok']},
  {s:'Frequency map',t:'Learn bass, mids, and treble',min:3,show:['tonality','map'],focus:['flat','vshape','dull'],goal:'See on the graph where each sound region lives.',
   todo:['Press <b>Play track</b> and watch the live spectrum move.','Bass sits on the left, vocals in the middle, shimmer on the right.','Compare <b>V-shape</b> and <b>Dull</b>, then return to <b>Flat</b>.','Blind check: pass one <button type="button" class="mq-go" data-mq="map">quick ear check</button>.'],
   checks:['play','eq:any','eq:vshape&eq:dull','mq:map']},
  {s:'Low-mids',t:'Muddy and boxy',min:3,show:['map'],focus:['flat','warm','muddy','boxy'],goal:'Tell warm, muddy, and boxy apart.',
   todo:['Select <b>Flat</b> and listen to vocals and bass.','Select <b>Warm</b>: fuller yet clear. Then <b>Muddy</b>: veiled and blurred.','Select <b>Boxy</b>: vocals sound closed-in, like inside a box.','Blind check: pass one <button type="button" class="mq-go" data-mq="map">quick ear check</button>.'],
   checks:['eq:flat','eq:warm&eq:muddy','eq:boxy','mq:map']},
  {s:'Treble',t:'Shouty, piercing, sibilance',min:4,show:['map'],focus:['flat','shouty','piercing','sibilance','clear','dull'],goal:'Spot sharp peaks in the upper mids and treble.',
   todo:['<b>Shouty</b>: vocals push forward aggressively.','<b>Piercing</b>: hi-hats stab sharply.','<b>Sibilance</b>: "s" sounds turn to sharp hiss. Then try <b>Detail &amp; clarity</b> and <b>Dull</b>.','Blind check: pass one <button type="button" class="mq-go" data-mq="map">quick ear check</button>.'],
   checks:['eq:shouty','eq:piercing','eq:sibilance','mq:map']},
  {s:'Tonality review',t:'Mixed review',min:3,show:['map'],focus:null,goal:'Recall every tonal term from memory before moving on. The ear check now draws from the whole palette.',
   todo:['Open the <button type="button" class="mq-go" data-mq="map">quick ear check</button> and answer without looking at the graph.','Get <b>3 answers right</b>. Terms you miss come back two rounds later.'],
   checks:['mq:map|mqx:map','mq:map*3']},
  {s:'Vocals',t:'Vocal regions',min:3,show:['vocals'],focus:null,goal:'Hear where body, presence, and sibilance live in a voice.',
   todo:['Press <b>Play vocals</b>.','Isolate <b>Presence</b>, then <b>Sibilance</b>, and compare them.','Blind check: pass one <button type="button" class="mq-go" data-mq="vocals">vocal ear check</button>.'],
   checks:['vox:play','vox:pres&vox:sib','mq:vocals']},
  {s:'Timbre',t:'Timbre and harmonics',min:3,show:['timbre'],focus:null,goal:'Hear how harmonic balance gives an instrument its color.',
   todo:['Switch between at least <b>two waveform presets</b> and compare their character.','Toggle the <b>response peak</b> and hear how the tone shifts.','Blind check: pass one <button type="button" class="mq-go" data-mq="timbre">timbre ear check</button>.'],
   checks:['tim:preset*2','tim:peak','mq:timbre']},
  {s:'Transients',t:'Punch and transients',min:5,show:['technicality','punch'],focus:null,goal:'Distinguish crisp attack from blunt, and balanced decay from sluggish.',
   todo:['Kick: compare <b>Punchy</b> vs <b>Boomy</b>.','Transient lab: select <b>Blunt attack</b>, then <b>Decay too long</b>.','Try <b>Decay too short</b> and <b>Ringing decay</b>.','Blind check: pass one <button type="button" class="mq-go" data-mq="punch">transient ear check</button>.'],
   checks:['kick:preset','tr:blunt&tr:long','tr:short&tr:ring','mq:punch']},
  {s:'Stage',t:'Soundstage and separation',min:4,show:['stage'],focus:null,goal:'Separate stage size from instrument clarity. This lab uses the synth track so instruments can move.',
   todo:['Select <b>Wide concert</b>.','Select <b>Wide but messy</b>.','Lower <b>Separation</b> and hear the pads mask the vocals.','Blind check: pass one <button type="button" class="mq-go" data-mq="stage">stage ear check</button>.'],
   checks:['stage:hall','stage:mess','stage:sep','mq:stage']},
  {s:'Cup design',t:'Open, closed, and ANC',min:3,show:['enclosure'],focus:null,goal:'Hear how the housing trades isolation for air.',
   todo:['Turn room noise up and switch between <b>Closed-back</b> and <b>Open-back</b>.','Try <b>Closed + ANC</b> and listen to what happens to low rumble.'],
   checks:['enc:closed&enc:open','enc:anc']},
  {s:'Drivers',t:'Driver types',min:4,show:['driver'],focus:null,goal:'Learn the tendencies of each driver type, and why tuning matters more.',
   todo:['Open a driver type and read its strengths and trade-offs.','Compare at least <b>three</b> different driver types.'],
   checks:['drv:switch','drv:switch*3']},
  {s:'Coherence',t:'Driver coherence',min:4,show:['coherence'],focus:null,goal:'Hear what happens when drivers fall out of alignment.',
   todo:['Select <b>0.2 ms late</b>: notice vocals hollow out.','Return to <b>Aligned</b>.','Toggle <b>Invert treble driver polarity</b> to hear severe crossover cancellation.','Blind check: pass one <button type="button" class="mq-go" data-mq="coherence">coherence ear check</button>.'],
   checks:['xo:late','xo:ok','xo:pol','mq:coherence']},
  {s:'Practice',t:'Test your gear',min:5,show:['checklist'],focus:null,goal:'Apply everything with your own ears.',
   todo:['Load <b>your own track</b> that you know well.','Check off every point that sounds clean on your device.','Save a snapshot in the checklist.'],
   checks:['source:custom','ck:check','ck:save']},
  {s:'Final test',t:'Blind ear test',min:5,show:['quiz'],focus:null,goal:'Prove it: name EQ colorations you cannot see. Terms you miss come back a few rounds later.',
   todo:['Press <b>Next question</b> and listen. Press <b>Compare Flat</b> to hear what changed.','Get <b>5 answers right</b>. Wrong answers do not count against you.'],
   checks:['quiz:ok|quiz:miss','quiz:ok*5']}
];
const SEC_IDS=['quiz','tonality','map','vocals','timbre','technicality','punch','stage','enclosure','driver','coherence','multipoint','pricing','tools','checklist','glossary'];
/* progress is saved per step name, so reordering or splitting steps keeps what the learner finished */
const ST_LEGACY=['Setup','Frequency map','Low-mids','Treble','Vocals & timbre','Transients','Stage','Drivers & cups','Coherence','Practice','Final test'];
const stSaved=store.get('lab-audio-steps',{})||{};
function stLoad(saved){
  const names=Array.isArray(saved.names)?saved.names:ST_LEGACY;
  const oldDone=Array.isArray(saved.done)?saved.done:[],oldTasks=Array.isArray(saved.tasks)?saved.tasks:[];
  const r={done:[],tasks:[]};
  STEPS.forEach((s,i)=>{
    const j=names.indexOf(s.s),t=j>=0&&Array.isArray(oldTasks[j])&&oldTasks[j].length===s.todo.length?oldTasks[j]:[];
    r.tasks[i]=s.todo.map((_,k)=>!!t[k]);
    r.done[i]=j>=0&&!!oldDone[j]&&r.tasks[i].every(Boolean);
  });
  const cur=STEPS.findIndex(s=>s.s===names[+saved.step]);
  r.step=cur>=0?cur:0;
  return r;
}
const St=Object.assign({course:false,resume:!!stSaved.course},stLoad(stSaved));
const stSave=()=>store.set('lab-audio-steps',{step:St.step,done:St.done,tasks:St.tasks,names:STEPS.map(s=>s.s),course:St.course});
/* mission checks: 'a&b' needs every key, 'a|b' any key, 'k*N' the key N times (all since entering the step) */
let heard=new Map(),earRun=0;
const ckPart=p=>{const m=/^(.+)\*(\d+)$/.exec(p);return m?(heard.get(m[1])||0)>=+m[2]:heard.has(p)};
const ckMet=ck=>ck.split('&').every(a=>a.split('|').some(ckPart));
/* every mission key a check names, without the '*N' repeat count */
const ckKeys=ck=>ck.split(/[&|]/).map(p=>p.replace(/\*\d+$/,''));
/* blind checks (micro-quiz and final quiz) only complete by passing them, never by ticking the box */
const isEar=ck=>/(^|[&|])(mq|quiz):/.test(ck);
const stepReady=i=>(St.tasks[i]||[]).every(Boolean);
/* bold control names in a mission jump to that control in the lab pane */
function findControl(s,name){
  const want=name.trim().toLowerCase();if(!want)return null;
  /* in course mode the labs live in the right pane, outside their sections */
  const roots=[$('#cRight'),...s.show.map(id=>document.getElementById(id))];
  for(const sec of roots){
    if(!sec)continue;
    const hit=[...sec.querySelectorAll('button,.chip,label')].find(el=>{const t=el.textContent.trim().toLowerCase();return t===want||t.startsWith(want+' ')});
    if(hit)return hit;
  }
  return null;
}
function linkControls(s){
  $$('#stepCard .todo b').forEach(b=>{
    if(!findControl(s,b.textContent))return;
    const a=document.createElement('button');a.type='button';a.className='go-ctl';a.innerHTML=b.innerHTML;
    a.title='Show this control';b.replaceWith(a);
  });
}
function goControl(name){
  const el=findControl(STEPS[St.step],name);if(!el)return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({block:'center',behavior:reduce?'auto':'smooth'});
  el.classList.remove('ctl-flash');void el.offsetWidth;el.classList.add('ctl-flash');
  setTimeout(()=>el.classList.remove('ctl-flash'),1600);
}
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
  /* a one-line takeaway stays visible; it is a copy, so the sections themselves are not changed */
  const gist=s.show.map(id=>{const t=$('#'+id+' .tldr');return t?t.textContent.trim():''}).filter(Boolean);
  if(gist.length){const g=document.createElement('div');g.className='c-gist';g.innerHTML='<span class="c-gist-k">Key idea</span>';gist.forEach(x=>{const q=document.createElement('p');q.textContent=x;g.appendChild(q)});L.appendChild(g)}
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
subscribe('transport',s=>{if(s.playing)ping('play');sizes()});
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
  const sum=$('#courseDone');
  if(sum){const fin=St.done.every(Boolean);sum.hidden=c||!fin;if(fin&&!c)renderCourseSummary(sum)}
  if(!c){sizes();return}
  $$('.cb-dot',dots).forEach((b,i)=>{b.classList.toggle('cur',i===St.step);b.classList.toggle('done',!!St.done[i]&&i!==St.step);$('span',b).innerHTML=St.done[i]&&i!==St.step?CHECK.replace(/18/g,'12'):String(i+1);if(i===St.step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
  $('#cbTitle').innerHTML='<span class="cb-n">'+(St.step+1)+'/'+STEPS.length+'</span> <span class="cb-s"></span>';
  $('#cbTitle .cb-s').textContent=s.s;
  /* the bar shows finished steps, the dots show where you are */
  $('#cbProg').style.width=(n/STEPS.length*100)+'%';
  const pb=$('.cb-prog');
  if(pb){
    pb.setAttribute('aria-valuemin','0');
    pb.setAttribute('aria-valuemax',String(STEPS.length));
    pb.setAttribute('aria-valuenow',String(n));
    pb.setAttribute('aria-valuetext',n+' of '+STEPS.length+' steps finished');
  }
  const last=St.step===STEPS.length-1;
  $('#cbPrev').disabled=St.step===0;
  const tDone=St.tasks[St.step]||Array(s.todo.length).fill(false);
  const doneCnt=tDone.filter(Boolean).length;
  $('#stepCard').innerHTML='<div class="sc-head"><span class="meta">Step '+(St.step+1)+' of '+STEPS.length+', about '+s.min+' min</span><span class="todo-prog" id="scTaskProg">'+doneCnt+' / '+s.todo.length+' missions</span></div><h2>'+s.t+'</h2><p class="goal">'+s.goal+'</p><ol class="todo">'+s.todo.map((x,idx)=>'<li class="'+(tDone[idx]?'is-done':'')+(isEar(s.checks[idx])?' is-ear':'')+'"><label class="todo-check"><input type="checkbox" data-ti="'+idx+'"'+(tDone[idx]?' checked':'')+(isEar(s.checks[idx])?' disabled title="Completes when you pass the blind check"':'')+'><span>'+x+'</span></label></li>').join('')+'</ol>';
  linkControls(s);
  $$('#stepCard input[data-ti]').forEach(cb=>cb.addEventListener('change',()=>{
    const idx=+cb.dataset.ti;St.tasks[St.step][idx]=cb.checked;stSave();syncStepTasks();
  }));
  $('#stepFoot').innerHTML='<button class="btn" id="sfPrev"'+(St.step===0?' disabled':'')+'>Back</button><span class="sf-mid">Step '+(St.step+1)+' of '+STEPS.length+'</span><button class="btn primary" id="sfNext"></button>';
  $('#sfPrev').addEventListener('click',stPrev);$('#sfNext').addEventListener('click',stNext);
  const wh=$('#wsHeading');if(wh){wh.hidden=false;wh.textContent='Guided course — Step '+(St.step+1)+': '+s.t;}
  buildCourse(s);sizes();syncStepTasks();
  if(s.show.includes('quiz'))quizEnsureInit();
  refreshPlots();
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
  let changed=false;const got=[];
  s.checks.forEach((ck,idx)=>{
    if(!St.tasks[St.step][idx]&&ckMet(ck)){St.tasks[St.step][idx]=true;changed=true;got.push(idx)}
  });
  /* say so where the learner is looking: the lab pane is far from the mission list */
  if(got.length){
    const all=stepReady(St.step),tmp=document.createElement('div');tmp.innerHTML=s.todo[got[got.length-1]];
    showToast(all?'All missions done. '+(St.step===STEPS.length-1?'Finish':'Next')+' is ready.':'Mission done: '+tmp.textContent);
  }
  /* test out: three blind checks right in a row clears the whole step */
  if(/^mq:/.test(key))earRun++;else if(/^mqx:/.test(key))earRun=0;
  if(earRun>=3&&s.checks.some(isEar)&&!stepReady(St.step)){
    St.tasks[St.step]=St.tasks[St.step].map(()=>true);changed=true;
    showToast('Three right in a row: you tested out of this step.');
  }
  if(changed){stSave();syncStepTasks()}
}
subscribe('ping',coursePing);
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
  wsOpen('path',{fromCourseExit:true});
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
  const g=e.target.closest('.go-ctl');if(g){e.preventDefault();goControl(g.textContent);return}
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
