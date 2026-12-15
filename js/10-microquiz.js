'use strict';
/* ================= LAB UX B: auto A/B + 10-second micro quizzes ================= */

const MQ_LABS=['map','vocals','timbre','punch','stage','coherence'];
const MQ_STREAK_KEY='lab-audio-mq-streak';
const MQ_MISS_KEY='lab-audio-mq-miss';
const MQ_TICK=250, MQ_STEPS=8, MQ_MS=MQ_TICK*MQ_STEPS; /* ~2 s per A/B flip, 10 s per round */
let mqStreaks=store.get(MQ_STREAK_KEY,{});
if(!mqStreaks||typeof mqStreaks!=='object'||Array.isArray(mqStreaks))mqStreaks={};
let mqMisses=store.get(MQ_MISS_KEY,{});
if(!mqMisses||typeof mqMisses!=='object'||Array.isArray(mqMisses))mqMisses={};

function mqShuffle(a){const r=[...a];for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}return r}
function mqPick(pool,target,n){
  n=Math.max(1,Math.min(n,pool.length)); /* tolerate pools smaller than the requested choice count */
  return mqShuffle([target,...mqShuffle(pool.filter(k=>k!==target)).slice(0,n-1)]);
}
function mqPing(id){if(typeof coursePing==='function')coursePing('mq:'+id)}
function mqMiss(id){const o=mqMisses[id];return o&&typeof o==='object'&&!Array.isArray(o)?o:(mqMisses[id]={})}
function mqBumpMiss(id,k,dir){const o=mqMiss(id);o[k]=Math.max(0,(+o[k]||0)+dir);store.set(MQ_MISS_KEY,mqMisses)}
function mqWeightedTarget(id,pool,prev){
  const m=mqMiss(id);
  const list=pool.length>1&&prev?pool.filter(k=>k!==prev):pool; /* never repeat the last target */
  const use=list.length?list:pool;
  const w=use.map(k=>1+2*(+m[k]||0)); /* spaced repetition: missed keys carry more weight */
  let r=Math.random()*w.reduce((a,b)=>a+b,0);
  for(let i=0;i<use.length;i++){r-=w[i];if(r<=0)return use[i]}
  return use[use.length-1];
}
function mqQueueRetry(id,key,round){
  const st=MQ[id];if(!st)return;
  st.retry=(st.retry||[]).filter(r=>r.key!==key);
  st.retry.push({key,due:round+2}); /* serve again exactly two rounds later */
  if(st.retry.length>6)st.retry=st.retry.slice(-6);
}
function mqStreak(id){return +mqStreaks[id]||0}
function mqSetStreak(id,v){mqStreaks[id]=v;store.set(MQ_STREAK_KEY,mqStreaks)}

/* ---- Feature 1: Auto A/B on the frequency map ---- */
const MQAB={on:false,id:0,ticks:0,btn:null,label:null};
function mqAbName(){
  if(typeof matchTerm==='function'&&typeof TERMS!=='undefined'){
    const k=matchTerm();
    if(k&&TERMS[k])return TERMS[k].name;
  }
  return 'Custom EQ';
}
function mqAbPaint(){
  if(MQAB.btn){
    MQAB.btn.setAttribute('aria-pressed',String(MQAB.on));
    MQAB.btn.textContent=MQAB.on?'Auto A/B on':'Auto A/B';
  }
  if(MQAB.label){
    MQAB.label.hidden=!MQAB.on;
    if(MQAB.on){MQAB.label.textContent=P.bypass?'A: Flat':'B: '+mqAbName();MQAB.label.classList.toggle('is-b',!P.bypass)}
  }
}
function mqAbStop(restore){
  if(!MQAB.on)return;
  MQAB.on=false;
  if(MQAB.id){clearInterval(MQAB.id);MQAB.id=0}
  MQAB.ticks=0;
  if(restore&&P.bypass){
    if(typeof toggleBypass==='function')toggleBypass();
    else{P.bypass=false;applyParams();if(typeof syncTransport==='function')syncTransport()}
  }
  mqAbPaint();
}
function mqAbTick(){
  if(!MQAB.on)return;
  if(typeof playing!=='function'||!playing()){mqAbStop(true);return}
  MQAB.ticks++;
  if(MQAB.ticks>=MQ_STEPS){
    MQAB.ticks=0;
    /* use the transport's own A/B path so every indicator stays in sync */
    if(typeof toggleBypass==='function')toggleBypass();
    else{P.bypass=!P.bypass;applyParams();if(typeof syncTransport==='function')syncTransport()}
  }
  mqAbPaint();
}
function mqAbToggle(){
  if(MQAB.on){mqAbStop(true);return}
  if(MQ.map&&MQ.map.d.open)mqClose('map',false);
  if(typeof engage==='function')engage('eq');
  if(!P.owner)P.owner='eq';
  if(P.bypass&&typeof toggleBypass==='function')toggleBypass(); /* start on A */
  MQAB.on=true;MQAB.ticks=0;
  MQAB.id=setInterval(mqAbTick,MQ_TICK);
  mqAbPaint();
}
function mqInjectAuto(){
  const term=$('#map .term');if(!term)return;
  const box=document.createElement('div');box.className='mq-ab';
  const b=document.createElement('button');
  b.type='button';b.className='chip mq-ab-btn';
  b.setAttribute('aria-pressed','false');b.textContent='Auto A/B';
  b.title='Flip between Flat (A) and the term EQ (B) every 2 seconds';
  b.addEventListener('click',mqAbToggle);
  const l=document.createElement('span');l.className='mq-ab-label';
  l.setAttribute('aria-live','polite');l.hidden=true;
  box.appendChild(b);box.appendChild(l);
  term.appendChild(box);
  MQAB.btn=b;MQAB.label=l;
}

/* ---- per-lab answer setup: reuse the labs' existing audio paths ---- */
function mqMapReset(){
  if(typeof plotEq!=='undefined'&&plotEq){plotEq.o.curve=eqCurve;plotEq.o.hi=[]}
  if(typeof syncMap==='function')syncMap();
  if(typeof plotEq!=='undefined'&&plotEq&&plotEq.draw)plotEq.draw();
  if(typeof requestPlotDraw==='function')requestPlotDraw();
}
function mqMapApply(k){
  mqMapReset();
  /* 'quiz' ownership preserves P.eq on engage(), just like the main ear-training quiz */
  if(typeof engage==='function')engage('quiz');
  P.eq=[...TERMS[k].eq];
  if(typeof commit==='function')commit();
  /* keep the answer off the graph and off the term card until guessed */
  if(typeof plotEq!=='undefined'&&plotEq){plotEq.o.curve=null;plotEq.o.hi=[]}
  const term=$('#map .term');
  if(term){
    const n=$('#tdName');if(n)n.textContent='Mystery EQ';
    const z=$('#tdZone');if(z)z.textContent='Listen and guess';
    const def=$('#tdDef');if(def)def.textContent='One coloration is playing. Compare it with Flat using the A/B button, then pick the matching term.';
    const h=$('#tdHear');if(h)h.textContent='Notice bass weight, vocal body, and treble bite.';
    const c=$('#tdCause');if(c)c.textContent='The answer stays hidden until you choose.';
    const badge=$('#eqStateBadge');if(badge)badge.textContent='Mystery';
  }
  if(typeof markChip==='function'&&$('#termChips'))markChip($('#termChips'),'');
  if(typeof plotEq!=='undefined'&&plotEq&&plotEq.draw)plotEq.draw();
  if(typeof requestPlotDraw==='function')requestPlotDraw();
}
function mqVoxReset(){
  if(typeof voxSync==='function')voxSync();
  if(typeof requestPlotDraw==='function')requestPlotDraw();
}
function mqVoxApply(k){
  if(typeof voxSync!=='function')return;
  Vox.band=k;voxSync();
  if(!Vox.on&&typeof voxStart==='function')voxStart();
  else if(typeof voxFilters==='function')voxFilters();
  if(typeof plotVox!=='undefined'&&plotVox)plotVox.o.hi=[];
  const info=$('#voxBandInfo');if(info)info.textContent='One band is soloed. Listen and guess which one.';
  if(typeof markChip==='function')markChip($('#voxBands'),'');
  if(typeof plotVox!=='undefined'&&plotVox&&plotVox.draw)plotVox.draw();
  if(typeof requestPlotDraw==='function')requestPlotDraw();
}
function mqTimMask(on){
  ['#cvWave','#cvHarm'].forEach(s=>{const el=$(s);if(el)el.classList.toggle('mq-mask',on)});
}
function mqTimReset(){
  mqTimMask(false);
  if(typeof timSync==='function')timSync();
  if(typeof requestPlotDraw==='function')requestPlotDraw();
}
function mqTimApply(k){
  Tim.amps=[...TPRE[k][1]];
  mqTimReset();
  /* voxStart()/timStart() already claim() the demo and register their stoppers */
  if(!Tim.on&&typeof timStart==='function')timStart();
  else if(typeof timUpdate==='function')timUpdate();
  mqTimMask(true);
  if(typeof markChip==='function')markChip($('#timPresets'),'');
  if(typeof drawWave==='function')drawWave();
  if(typeof drawHarm==='function')drawHarm();
}
function mqTrMask(on){
  ['#cvTr'].forEach(s=>{const el=$(s);if(el)el.classList.toggle('mq-mask',on)});
  ['#trA','#trD','#trR'].forEach(s=>{const el=$(s);if(el)(el.closest('.field')||el).classList.toggle('mq-mask',on)});
  const note=$('#trNote');if(note)note.classList.toggle('mq-blank',on);
}
function mqTrReset(){
  mqTrMask(false);
  if(typeof trSync==='function')trSync();
  if(typeof requestPlotDraw==='function')requestPlotDraw();
}
function mqTrApply(k){
  if(typeof TRPRE==='undefined'||!TRPRE[k])return;
  Object.assign(TR,TRPRE[k][1]); /* set the hidden answer directly: no chip click, no course credit */
  if(typeof trSync==='function')trSync();
  /* the transient loop owns a stopper and routes through the master bus */
  if(typeof trLoop!=='undefined'&&trLoop&&!trLoop.on&&typeof claim==='function'){
    claim('trloop');trLoop.start();
    const b=$('#trLoop');if(b){b.setAttribute('aria-pressed','true');b.textContent='Stop repeat'}
  }
  /* claim() runs the shared 'mq' stopper, so hide the answer hints last */
  if(typeof markChip==='function'&&$('#trPresets'))markChip($('#trPresets'),'');
  const note=$('#trNote');if(note)note.textContent='One transient shape is playing. Listen and guess.';
  mqTrMask(true);
}
function mqStageMask(on){
  ['#stageMap','#stW','#stD','#stS'].forEach(s=>{
    const el=$(s);if(!el)return;
    (s==='#stageMap'?el:el.closest('.field')||el).classList.toggle('mq-mask',on);
  });
}
function mqStageReset(){
  mqStageMask(false);
  if(typeof syncStage==='function')syncStage();
  if(typeof requestPlotDraw==='function')requestPlotDraw();
}
function mqStageApply(k){
  if(typeof SPRE==='undefined'||!SPRE[k])return;
  /* engage('stage') is the stage lab play button's own path: it starts the main track on first need */
  if(typeof engage==='function')engage('stage');
  const v=SPRE[k][1];P.width=v.w;P.depth=v.d;P.sep=v.s;
  if(typeof commit==='function')commit();
  if(typeof markChip==='function'&&$('#stagePresets'))markChip($('#stagePresets'),'');
  mqStageMask(true); /* sliders and the stage map would show width/depth/separation away */
}
function mqXoMask(on){
  ['#plotXo','#cvXoTime','#xoDO','#xoLO'].forEach(s=>{const el=$(s);if(el)el.classList.toggle('mq-mask',on)});
  ['#xoD','#xoL'].forEach(s=>{const el=$(s);if(el)(el.closest('.field')||el).classList.toggle('mq-mask',on)});
  const p=$('#xoP');if(p){p.disabled=on;p.classList.toggle('mq-mask',on)}
  const info=$('#xoInfo');if(info)info.classList.toggle('mq-blank',on);
}
function mqXoReset(){
  mqXoMask(false);
  if(typeof syncXo==='function')syncXo();
  if(typeof requestPlotDraw==='function')requestPlotDraw();
}
function mqXoApply(k){
  if(typeof XPRE==='undefined'||!XPRE[k])return;
  if(typeof engage==='function')engage('xo');
  const v=XPRE[k][1];P.xo={on:true,delay:v.d,hi:v.l,pol:v.p}; /* direct state, no chip click */
  if(typeof commit==='function')commit();
  if(typeof markChip==='function'&&$('#xoPresets'))markChip($('#xoPresets'),'');
  const info=$('#xoInfo');if(info)info.textContent='One driver alignment is playing. Listen around the crossover.';
  mqXoMask(true);
  if(typeof requestPlotDraw==='function')requestPlotDraw();
}
const MQCFG={
  map:{
    pool:()=>{
      const all=typeof TERM_ORDER!=='undefined'?TERM_ORDER.filter(k=>k!=='flat'):[];
      if(typeof courseFocus==='function'){
        const f=courseFocus();
        if(Array.isArray(f)){
          const sub=all.filter(k=>f.indexOf(k)>=0);
          if(sub.length>=2)return sub; /* course can narrow the pool to its current terms */
        }
      }
      return all;
    },
    q:'Which EQ coloration is playing?',
    label:k=>TERMS[k].name,sub:k=>TERMS[k].zone,
    track:true,apply:mqMapApply,reveal:mqMapReset,reset:mqMapReset,stop:()=>{}
  },
  vocals:{
    pool:()=>['body','nasal','art','pres','sib','air'],
    q:'Which vocal band is soloed?',
    label:k=>VBANDS[k][0],sub:k=>VBANDS[k][1]+'–'+VBANDS[k][2]+' Hz',
    apply:mqVoxApply,reveal:mqVoxReset,reset:mqVoxReset,
    stop:()=>{if(typeof voxStop==='function')voxStop()}
  },
  timbre:{
    pool:()=>Object.keys(TPRE),
    q:'Which waveform is this?',
    label:k=>TPRE[k][0],sub:k=>k.toUpperCase()+' preset',
    apply:mqTimApply,reveal:mqTimReset,reset:mqTimReset,
    stop:()=>{if(typeof timStop==='function')timStop()}
  },
  punch:{
    host:'#labTr', /* #punch has two .lab panels; #trPresets lives in the second one */
    pool:()=>typeof TRPRE!=='undefined'?Object.keys(TRPRE):[],
    q:'Which transient shape is this?',
    label:k=>TRPRE[k][0],sub:k=>'Attack and decay preset',
    apply:mqTrApply,reveal:mqTrReset,reset:mqTrReset,
    stop:()=>{if(typeof trLoopStop==='function')trLoopStop()}
  },
  stage:{
    pool:()=>typeof SPRE!=='undefined'?Object.keys(SPRE):[],
    q:'Which stage preset is playing?',
    label:k=>SPRE[k][0],sub:k=>'Width, depth and separation',
    track:true,apply:mqStageApply,reveal:mqStageReset,reset:mqStageReset,
    stop:()=>{} /* main track, owned by engage('stage') */
  },
  coherence:{
    pool:()=>typeof XPRE!=='undefined'?Object.keys(XPRE):[],
    q:'Which driver alignment is this?',
    label:k=>XPRE[k][0],sub:k=>'Crossover alignment',
    track:true,apply:mqXoApply,reveal:mqXoReset,reset:mqXoReset,
    stop:()=>{} /* main track, owned by engage('xo') */
  }
};

/* ---- Feature 2: collapsed 10-second quiz card in each lab ---- */
const MQ={};
function mqBuild(id){
  const cfg=MQCFG[id];
  const lab=(cfg&&cfg.host?$(cfg.host):null)||$('#'+id+' .lab');if(!lab)return;
  const d=document.createElement('details');d.className='mq';d.id='mq-'+id;
  d.innerHTML='<summary>Quick ear check (10 s)</summary><div class="mq-body">'
    +'<p class="mq-q"></p><div class="mq-opts" role="group" aria-label="Answer choices"></div>'
    +'<p class="mq-fb" aria-live="polite"></p>'
    +'<div class="mq-foot"><button type="button" class="btn mq-next">Next</button>'
    +'<span class="mq-streak" aria-live="polite"></span><span class="mq-clock" aria-hidden="true"></span></div></div>';
  lab.appendChild(d);
  const st={id,cfg,d,q:$('.mq-q',d),opts:$('.mq-opts',d),fb:$('.mq-fb',d),
    next:$('.mq-next',d),streak:$('.mq-streak',d),clock:$('.mq-clock',d),
    target:null,choices:[],picked:null,answered:false,timedOut:false,timer:0,left:MQ_MS,
    round:0,retry:[],prevTarget:null};
  MQ[id]=st;
  st.q.textContent=cfg.q;
  st.next.addEventListener('click',()=>mqNext(id));
  d.addEventListener('toggle',()=>{if(d.open)mqNext(id);else mqClearRound(id,true)});
  mqPaintStreak(id);
}
function mqPaintStreak(id){const st=MQ[id];if(st&&st.streak)st.streak.textContent='Streak: '+mqStreak(id)}
function mqStopTimer(st){if(st.timer){clearInterval(st.timer);st.timer=0}}
function mqStartTimer(id){
  const st=MQ[id];mqStopTimer(st);st.left=MQ_MS;st.clock.textContent='10s';
  st.timer=setInterval(()=>{
    st.left-=MQ_TICK;
    if(st.left<=0){mqStopTimer(st);mqAnswer(id,null,true);return}
    st.clock.textContent=Math.ceil(st.left/1000)+'s';
  },MQ_TICK);
}
function mqClearRound(id,stopAudio){
  const st=MQ[id];if(!st)return;
  mqStopTimer(st);
  st.answered=false;st.picked=null;st.timedOut=false;st.clock.textContent='';
  st.fb.className='mq-fb';st.fb.textContent='';
  if(st.cfg.reset)st.cfg.reset();
  if(stopAudio&&st.cfg.stop)st.cfg.stop();
}
function mqNext(id){
  const st=MQ[id];if(!st)return;
  mqStopTimer(st);
  if(st.cfg.reset)st.cfg.reset();
  const pool=st.cfg.pool();
  if(!pool.length)return;
  st.round=(st.round||0)+1;
  st.retry=(st.retry||[]).filter(r=>pool.indexOf(r.key)>=0);
  let target=null;
  const due=st.retry.filter(r=>r.due<=st.round).sort((a,b)=>a.due-b.due);
  if(due.length){
    target=due[0].key;
    st.retry.splice(st.retry.indexOf(due[0]),1); /* a missed key coming due beats the weighted pick */
  }else{
    target=mqWeightedTarget(id,pool,st.prevTarget);
  }
  st.prevTarget=target;
  st.target=target;
  st.choices=mqPick(pool,st.target,3);
  st.picked=null;st.answered=false;st.timedOut=false;
  st.q.textContent=st.cfg.q;
  st.opts.innerHTML='';
  st.choices.forEach(k=>{
    const b=document.createElement('button');b.type='button';b.className='btn mq-opt';b.dataset.k=k;
    const strong=document.createElement('span');strong.textContent=st.cfg.label(k);
    const small=document.createElement('small');small.textContent=st.cfg.sub(k);
    b.appendChild(strong);b.appendChild(small);
    b.addEventListener('click',()=>mqAnswer(id,k,false));
    st.opts.appendChild(b);
  });
  st.fb.className='mq-fb';st.fb.textContent='Listen, then pick your answer.';
  if(st.cfg.apply)st.cfg.apply(st.target);
  mqPaintStreak(id);
  if(st.d.open)mqStartTimer(id);
}
function mqAnswer(id,k,timedOut){
  const st=MQ[id];if(!st||st.answered||!st.target)return;
  mqStopTimer(st);
  st.answered=true;st.picked=k;st.timedOut=!!timedOut;st.clock.textContent='';
  const ok=!timedOut&&k===st.target;
  let n=mqStreak(id);
  if(ok){n++;mqPing(id);mqBumpMiss(id,st.target,-1)}
  else{
    n=0;
    if(typeof coursePing==='function')coursePing('mqx:'+id); /* miss signal for the guided course */
    mqBumpMiss(id,st.target,1);
    mqQueueRetry(id,st.target,st.round||1);
  }
  mqSetStreak(id,n);mqPaintStreak(id);
  if(st.cfg.reveal)st.cfg.reveal(st.target);
  const name=st.cfg.label(st.target);
  st.fb.className='mq-fb '+(ok?'is-ok':'is-bad');
  st.fb.textContent=timedOut?('Time is up — that was '+name+'.')
    :ok?('Correct — '+name+'. Nice ear!'):('Not quite — that was '+name+'.');
  $$('.mq-opt',st.opts).forEach(b=>{
    b.disabled=true;
    if(b.dataset.k===st.target)b.classList.add('is-ok');
    else if(!timedOut&&b.dataset.k===k)b.classList.add('is-bad');
  });
}
function mqClose(id,stopAudio){
  const st=MQ[id];if(!st||!st.d.open)return;
  st.d.open=false;
  mqClearRound(id,stopAudio!==false);
}

/* ---- wiring ---- */
mqInjectAuto();
MQ_LABS.forEach(mqBuild);

/* any commit() means the user changed a control: Auto A/B must stop (P.eq untouched) */
if(typeof commit==='function'&&!commit.__mqWrapped){
  const baseCommit=commit;
  const wrapped=function(){mqAbStop(false);return baseCommit.apply(this,arguments)};
  wrapped.__mqWrapped=true;
  commit=wrapped;
}

/* if another demo claims ownership, drop quiz UI state; that demo owns audio cleanup */
/* quizzes marked track:true play through the main track, so the track starting must not wipe their round */
stoppers.set('mq',by=>{mqAbStop(false);MQ_LABS.forEach(id=>{if(MQ[id]&&!(by==='track'&&MQCFG[id].track))mqClearRound(id,false)})});

/* leaving the view stops Auto A/B and any standalone quiz demos */
let mqLastView=document.body.dataset.view||'';
new MutationObserver(()=>{
  const v=document.body.dataset.view||'';
  if(v===mqLastView)return;
  mqLastView=v;
  mqAbStop(true);
  MQ_LABS.forEach(id=>{if(id!==v&&MQ[id]&&MQ[id].d.open)mqClose(id,true)});
}).observe(document.body,{attributes:true,attributeFilter:['data-view']});

/* pausing the track also stops Auto A/B */
document.addEventListener('click',e=>{
  if(MQAB.on&&e.target&&e.target.closest&&e.target.closest('#tPlay,#heroPlay,.lab-play')){
    setTimeout(()=>{if(!playing())mqAbStop(true)},0);
  }
},true);
