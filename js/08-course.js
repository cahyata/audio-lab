'use strict';
/* ================= guided course ================= */
const STEPS=[
  {s:'Setup',t:'Check your gear',min:3,show:['tools'],focus:null,goal:'Verify that what you hear is calibrated properly.',
   todo:['Put on your IEMs or headset at low volume.','Press <b>Left</b>, <b>Center</b>, and <b>Right</b>. Sound should match each side.','Using IEMs? Try different ear tips until bass feels full and sealed.'],
   checks:['play','chan:test','tools:seal']},
  {s:'Frequency map',t:'Learn bass, mids, and treble',min:3,show:['tonality','map'],focus:['flat','vshape','dull'],goal:'See on the graph where each sound region lives.',
   todo:['Press <b>Play track</b> and watch the live spectrum move.','Bass sits on the left, vocals in the middle, shimmer on the right.','Compare <b>V-shape</b> and <b>Dull</b>, then return to <b>Flat</b>.'],
   checks:['play','eq:any','eq:vshape_dull']},
  {s:'Low-mids',t:'Muddy and boxy',min:3,show:['map'],focus:['flat','warm','muddy','boxy'],goal:'Tell warm, muddy, and boxy apart.',
   todo:['Select <b>Flat</b> and listen to vocals and bass.','Select <b>Warm</b>: fuller yet clear. Then <b>Muddy</b>: veiled and blurred.','Select <b>Boxy</b>: vocals sound closed-in, like inside a box.'],
   checks:['eq:flat','eq:warm_muddy','eq:boxy']},
  {s:'Treble',t:'Shouty, piercing, sibilance',min:4,show:['map'],focus:['flat','shouty','piercing','sibilance','clear','dull'],goal:'Spot sharp peaks in the upper mids and treble.',
   todo:['<b>Shouty</b>: vocals push forward aggressively.','<b>Piercing</b>: hi-hats stab sharply.','<b>Sibilance</b>: "s" sounds turn to sharp hiss. Then try <b>Detail &amp; clarity</b> and <b>Dull</b>.'],
   checks:['eq:shouty','eq:piercing','eq:sibilance']},
  {s:'Vocals & timbre',t:'Vocals and timbre',min:4,show:['vocals','timbre'],focus:null,goal:'Hear vocal regions and harmonic color.',
   todo:['Vocals: press <b>Play vocals</b>, then isolate <b>Presence</b> and <b>Sibilance</b>.','Timbre: switch waveform presets and compare their character.','Toggle the <b>response peak</b> and hear how the tone shifts.'],
   checks:['vox:play','tim:preset','tim:peak']},
  {s:'Transients',t:'Punch and transients',min:5,show:['technicality','punch'],focus:null,goal:'Distinguish crisp attack from blunt, and balanced decay from sluggish.',
   todo:['Kick: compare <b>Punchy</b> vs <b>Boomy</b>.','Transient lab: select <b>Blunt attack</b>, then <b>Decay too long</b>.','Try <b>Decay too short</b> and <b>Ringing decay</b>.'],
   checks:['kick:preset','tr:blunt_long','tr:short_ring']},
  {s:'Stage',t:'Soundstage and separation',min:4,show:['stage'],focus:null,goal:'Separate stage size from instrument clarity. This lab uses the synth track so instruments can move.',
   todo:['Select <b>Wide concert</b>.','Select <b>Wide but messy</b>.','Lower <b>Separation</b> and hear the pads mask the vocals.'],
   checks:['stage:hall','stage:mess','stage:sep']},
  {s:'Drivers & cups',t:'Drivers and cup design',min:5,show:['enclosure','driver'],focus:null,goal:'Learn how physical hardware shapes the sound.',
   todo:['Switch between <b>Closed-back</b> and <b>Open-back</b> with room noise turned up.','Explore each driver type below.'],
   checks:['enc:switch','drv:switch']},
  {s:'Coherence',t:'Driver coherence',min:4,show:['coherence'],focus:null,goal:'Hear what happens when drivers fall out of alignment.',
   todo:['Select <b>0.2 ms late</b>: notice vocals hollow out.','Return to <b>Aligned</b>.','Toggle <b>Invert treble driver polarity</b> to hear severe crossover cancellation.'],
   checks:['xo:late','xo:ok','xo:pol']},
  {s:'Practice',t:'Test your gear',min:5,show:['checklist'],focus:null,goal:'Apply everything with your own ears.',
   todo:['Load <b>your own track</b> that you know well.','Check off every point that sounds clean on your device.','Save a snapshot in the checklist (or exit to open the glossary).'],
   checks:['source:custom','ck:check','ck:save']}
];
const SEC_IDS=['tonality','map','vocals','timbre','technicality','punch','stage','enclosure','driver','coherence','multipoint','pricing','tools','checklist','glossary'];
const St=Object.assign({step:0,done:[],tasks:[]},store.get('lab-audio-steps',{}),{course:false});
if(!Array.isArray(St.done)||St.done.length!==STEPS.length)St.done=Array(STEPS.length).fill(false);
if(!Array.isArray(St.tasks)||St.tasks.length!==STEPS.length)St.tasks=STEPS.map(s=>Array(s.todo.length).fill(false));
STEPS.forEach((s,i)=>{if(!Array.isArray(St.tasks[i])||St.tasks[i].length!==s.todo.length)St.tasks[i]=Array(s.todo.length).fill(false)});
St.step=clamp(+St.step||0,0,STEPS.length-1);
const stSave=()=>store.set('lab-audio-steps',{step:St.step,done:St.done,tasks:St.tasks});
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
  $('#cbPrev').disabled=St.step===0;$('#cbNext').textContent=last?'Finish':'Next';
  const tDone=St.tasks[St.step]||Array(s.todo.length).fill(false);
  const doneCnt=tDone.filter(Boolean).length;
  $('#stepCard').innerHTML='<div class="sc-head"><span class="meta">Step '+(St.step+1)+' of '+STEPS.length+', about '+s.min+' min</span><span class="todo-prog" id="scTaskProg">'+doneCnt+' / '+s.todo.length+' missions</span></div><h2>'+s.t+'</h2><p class="goal">'+s.goal+'</p><ol class="todo">'+s.todo.map((x,idx)=>'<li class="'+(tDone[idx]?'is-done':'')+'"><label class="todo-check"><input type="checkbox" data-ti="'+idx+'"'+(tDone[idx]?' checked':'')+'><span>'+x+'</span></label></li>').join('')+'</ol>';
  $$('#stepCard input[data-ti]').forEach(cb=>cb.addEventListener('change',()=>{
    const idx=+cb.dataset.ti;St.tasks[St.step][idx]=cb.checked;stSave();syncStepTasks();
  }));
  $('#stepFoot').innerHTML='<button class="btn" id="sfPrev"'+(St.step===0?' disabled':'')+'>Back</button><span class="sf-mid">Step '+(St.step+1)+' of '+STEPS.length+'</span><button class="btn primary" id="sfNext">'+(last?'Finish guided course':'Next: step '+(St.step+2))+'</button>';
  $('#sfPrev').addEventListener('click',stPrev);$('#sfNext').addEventListener('click',stNext);
  const wh=$('#wsHeading');if(wh){wh.hidden=false;wh.textContent='Guided course — Step '+(St.step+1)+': '+s.t;}
  buildCourse(s);sizes();syncStepTasks();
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
  const allDone=cnt>=s.todo.length;
  $('#cbNext').classList.toggle('cb-ready',allDone);
  if($('#sfNext'))$('#sfNext').classList.toggle('cb-ready',allDone);
}
function coursePing(key){
  if(!St.course)return;
  const s=STEPS[St.step];if(!s||!s.checks)return;
  let changed=false;
  s.checks.forEach((ck,idx)=>{
    if(ck===key&&!St.tasks[St.step][idx]){St.tasks[St.step][idx]=true;changed=true}
  });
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
  St.done[St.step]=true;
  if(St.step===STEPS.length-1){stSave();stExit()}else stGo(St.step+1);
}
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
