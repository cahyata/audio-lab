'use strict';
/* ================= TEST TOOLS ================= */
const plotSw=new FreqPlot($('#plotSweep'),{range:[0,1],axis:false,marks:[{f:1000,label:'1.0 kHz'}],hint:'Press Play tone'});
const Sw={on:false,auto:false,osc:null,g:null,t0:0,f:1000};
const swFreq=v=>20*Math.pow(1000,v/1000);
const swVal=f=>Math.round(clamp(Math.log10(f/20)/3*1000,0,1000));
function zoneOf(f){const z=ZONES.find(z=>f>=z[1]&&f<z[2])||ZONES[ZONES.length-1];return z[0]}
function swComp(f){return .03*clamp(Math.pow(300/f,.8),1,6)*(f>9000?1.8:1)}
function swSet(f){
  Sw.f=f;
  $('#swFO').textContent=(f>=1000?fmt(f/1000,2)+' kHz':Math.round(f)+' Hz')+' ('+zoneOf(f).toLowerCase()+')';
  plotSw.o.marks=[{f,label:f>=1000?fmt(f/1000,2)+' kHz':Math.round(f)+' Hz'}];
  if(Sw.on){const t=ctx.currentTime;Sw.osc.frequency.setTargetAtTime(f,t,.02);Sw.g.gain.setTargetAtTime(swComp(f),t,.05)}
}
function swStart(auto){
  claim('sw');ensureAudio();
  Sw.osc=ctx.createOscillator();Sw.osc.type='sine';Sw.osc.frequency.value=Sw.f;
  Sw.g=ctx.createGain();Sw.g.gain.setValueAtTime(0,ctx.currentTime);Sw.g.gain.linearRampToValueAtTime(swComp(Sw.f),ctx.currentTime+.08);
  Sw.osc.connect(Sw.g);Sw.g.connect(G.util);Sw.osc.start();Sw.on=true;busy.add('sw');
  Sw.auto=!!auto;Sw.t0=performance.now();if(auto)Sw.startV=0;
  swBtns();if(auto)swTick();
}
function swTick(){
  if(!Sw.on||!Sw.auto)return;
  const p=(performance.now()-Sw.t0)/25000;
  if(p>=1){swStop();return}
  const v=p*1000;$('#swF').value=v;swSet(swFreq(v));requestAnimationFrame(swTick);
}
function swStop(){
  if(!Sw.on)return;Sw.on=false;Sw.auto=false;busy.delete('sw');
  const t=ctx.currentTime,o=Sw.osc,g=Sw.g;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.03);
  setTimeout(()=>{try{o.stop();o.disconnect();g.disconnect()}catch(e){}},250);swBtns();
}
function swBtns(){
  $('#swPlay').setAttribute('aria-pressed',String(Sw.on&&!Sw.auto));$('#swPlay').textContent=Sw.on&&!Sw.auto?'Stop tone':'Play tone';
  $('#swAuto').setAttribute('aria-pressed',String(Sw.on&&Sw.auto));$('#swAuto').textContent=Sw.on&&Sw.auto?'Stop sweep':'Auto sweep, 25 sec';
  if(typeof syncNavStatus==='function')syncNavStatus();
}
stoppers.set('sw',swStop);
$('#swF').addEventListener('input',e=>{if(Sw.auto){Sw.auto=false;swBtns()}swSet(swFreq(+e.target.value))});
$('#swPlay').addEventListener('click',()=>{if(Sw.on&&!Sw.auto)swStop();else{if(Sw.on)swStop();swStart(false)}});
$('#swAuto').addEventListener('click',()=>{if(Sw.on&&Sw.auto)swStop();else{if(Sw.on)swStop();$('#swF').value=0;swSet(20);swStart(true)}});
$$('#swJumps [data-f]').forEach(b=>b.addEventListener('click',()=>{
  const f=+b.dataset.f;
  if(Sw.auto){Sw.auto=false;swBtns()}
  $('#swF').value=swVal(f);swSet(f);
  if(!Sw.on)swStart(false);
  if(f===40&&typeof coursePing==='function')coursePing('tools:seal');
}));
swSet(swFreq(333));

/* IEM seal check: alternates 40 Hz sub-bass with 120 Hz reference */
const Seal={on:false,osc:null,g:null,id:null,phase:0};
function sealTick(){
  if(!Seal.on)return;
  const f=Seal.phase%2===0?40:120;
  Seal.phase++;
  const t=ctx.currentTime;
  Seal.osc.frequency.setTargetAtTime(f,t,.015);
  Seal.g.gain.setTargetAtTime(swComp(f)*1.15,t,.03);
  $('#swF').value=swVal(f);
  $('#swFO').textContent=f+' Hz ('+(f===40?'sub-bass seal':'mid-bass ref')+')';
  plotSw.o.marks=[{f,label:f+' Hz'}];
}
function sealStart(){
  claim('seal');ensureAudio();
  Seal.osc=ctx.createOscillator();Seal.osc.type='sine';Seal.osc.frequency.value=40;
  Seal.g=ctx.createGain();Seal.g.gain.setValueAtTime(0,ctx.currentTime);
  Seal.osc.connect(Seal.g);Seal.g.connect(G.util);Seal.osc.start();
  Seal.on=true;Seal.phase=0;busy.add('seal');
  sealTick();Seal.id=setInterval(sealTick,1200);
  $('#sealCheck').setAttribute('aria-pressed','true');
  $('#sealCheck').textContent='Stop seal check';
  if(typeof syncNavStatus==='function')syncNavStatus();
  if(typeof coursePing==='function')coursePing('tools:seal');
}
function sealStop(){
  if(!Seal.on)return;
  Seal.on=false;clearInterval(Seal.id);busy.delete('seal');
  const t=ctx.currentTime,o=Seal.osc,g=Seal.g;
  g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.02);
  setTimeout(()=>{try{o.stop();o.disconnect();g.disconnect()}catch(e){}},200);
  $('#sealCheck').setAttribute('aria-pressed','false');
  $('#sealCheck').textContent='IEM Seal check (40 vs 120 Hz)';
  swSet(Sw.f);
  if(typeof syncNavStatus==='function')syncNavStatus();
}
stoppers.set('seal',sealStop);
if($('#sealCheck'))$('#sealCheck').addEventListener('click',()=>Seal.on?sealStop():sealStart());

/* channel & phase test */
function pinkBuffer(c,sec){
  const n=Math.floor(c.sampleRate*sec),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);
  let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;
  for(let i=0;i<n;i++){const w=Math.random()*2-1;b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;d[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11;b6=w*.115926}
  return b;
}
function chanTest(kind){
  claim('chan');ensureAudio();
  const src=ctx.createBufferSource();src.buffer=pinkBuffer(ctx,.5);
  const env=ctx.createGain();env.gain.value=.25;
  let t=ctx.currentTime+.05;
  if(kind==='P'){
    const mg=ctx.createChannelMerger(2),inv=ctx.createGain();inv.gain.value=-1;
    src.connect(mg,0,0);src.connect(inv);inv.connect(mg,0,1);mg.connect(env);
  }else{
    const p=ctx.createStereoPanner();p.pan.value=kind==='L'?-1:kind==='R'?1:0;src.connect(p);p.connect(env);
  }
  env.connect(G.util);
  /* three short bursts scheduled via gain envelope */
  env.gain.setValueAtTime(0,t);
  [0,.8,1.6].forEach(o=>{env.gain.setValueAtTime(0,t+o);env.gain.linearRampToValueAtTime(.25,t+o+.02);env.gain.setValueAtTime(.25,t+o+.4);env.gain.linearRampToValueAtTime(0,t+o+.45)});
  src.loop=true;src.start(t);src.stop(t+2.1);
  busy.add('chan');setTimeout(()=>busy.delete('chan'),2200);
  if(typeof coursePing==='function')coursePing('chan:test');
}
stoppers.set('chan',()=>{});
$$('#chanBtns [data-c]').forEach(b=>b.addEventListener('click',()=>chanTest(b.dataset.c)));

/* loudness bias & equal-loudness contours (ISO 226) */
const BIAS_MODES=[
  ['0','Reference (0 dB)'],
  ['1.5','+1.5 dB (subtle)'],
  ['3','+3.0 dB (obvious)'],
  ['-10','Quiet (-10 dB · bass thins)']
];
const BIAS_COPY={
  0:'Baseline volume. Use A/B or jump to +1.5 dB to hear how even a small unmatched level jump tricks your brain into hearing "more clarity and slam."',
  1.5:'<b>+1.5 dB</b> with zero EQ changes—yet notice how vocals seem more detailed and bass feels fuller. This is why strict volume matching is mandatory in A/B gear reviews.',
  3:'<b>+3.0 dB</b> feels dramatically "better" and punchier even though frequency balance has not changed at all.',
  '-10':'<b>-10 dB</b> simulates turning down the volume. Because ISO 226 equal-loudness curves bend steeply upward in the bass at quiet phons, sub-bass and low-mids drop out fastest.'
};
if($('#biasModes')){
  chipRow($('#biasModes'),BIAS_MODES,k=>{engage('bias');P.bias=+k;commit()});
}
function isoOffset(f,phon){
  const bassSlope=phon===40?24:phon===70?16:10;
  const lf=Math.max(0,(3-Math.log10(clamp(f,20,1000)))/1.7);
  const bass=bassSlope*Math.pow(lf,1.85);
  const pinna=-4.2*Math.exp(-Math.pow((Math.log10(f)-3.48)/.26,2));
  const hi=f>6000?((phon===40?5:3)*((Math.log10(f)-3.78)/.52)):0;
  return phon+bass+pinna+hi;
}
const cvIso=$('#cvIso');
const drawIso=cvIso?autoCanvas(cvIso,(c,w,h)=>{
  const T=theme,pl=36,pr=12,top=22,bot=h-20;
  const X=f=>pl+(Math.log10(f)-1.30103)/3*(w-pl-pr);
  const Y=db=>bot-(db-30)/(115-30)*(bot-top);
  c.strokeStyle=T.line;c.lineWidth=1;c.fillStyle=T.ink2;c.font='500 9.5px "JetBrains Mono",monospace';
  c.textAlign='center';c.textBaseline='top';
  [[20,'20'],[50,'50'],[100,'100'],[200,'200'],[500,'500'],[1000,'1k'],[2000,'2k'],[5000,'5k'],[10000,'10k'],[20000,'20k']].forEach(([f,l])=>{
    const x=X(f);c.globalAlpha=.65;c.beginPath();c.moveTo(x,top);c.lineTo(x,bot);c.stroke();c.globalAlpha=1;c.fillText(l,clamp(x,18,w-14),bot+5);
  });
  c.textAlign='right';c.textBaseline='middle';
  [40,60,80,100].forEach(db=>{const y=Y(db);c.globalAlpha=.55;c.beginPath();c.moveTo(pl,y);c.lineTo(w-pr,y);c.stroke();c.globalAlpha=1;c.fillText(db+' dB',pl-5,y)});
  const activePhon=P.owner==='bias'&&P.bias<0?40:P.owner==='bias'&&P.bias>0?90:70;
  [[40,'40 phon (quiet)'],[70,'70 phon (normal)'],[90,'90 phon (loud)']].forEach(([ph,lbl])=>{
    const on=ph===activePhon;
    c.beginPath();
    FREQS.forEach((f,i)=>{const x=X(f),y=clamp(Y(isoOffset(f,ph)),top,bot);i?c.lineTo(x,y):c.moveTo(x,y)});
    c.strokeStyle=on?(ph===40?T.signal:T.accent):T.ink2;
    c.lineWidth=on?2.5:1.2;c.globalAlpha=on?1:.55;c.stroke();c.globalAlpha=1;
    c.fillStyle=on?(ph===40?T.signal:T.accent):T.ink2;
    c.font=(on?'700 ':'500 ')+'9.5px "JetBrains Mono",monospace';c.textAlign='left';
    c.fillText(lbl,X(1100)+6,clamp(Y(ph)-8,top+6,bot-10));
  });
  c.fillStyle=T.ink2;c.font='500 9.5px "JetBrains Mono",monospace';c.textAlign='left';
  c.fillText('ISO 226 equal-loudness (SPL needed for equal perceived volume)',pl+4,11);
  c.strokeStyle=T.line;c.lineWidth=1;c.strokeRect(pl,top,w-pl-pr,bot-top);
}):()=>{};
function syncBias(){
  if(!$('#biasModes'))return;
  const val=P.owner==='bias'?P.bias:0;
  markChip($('#biasModes'),String(val));
  if($('#biasInfo'))$('#biasInfo').innerHTML=BIAS_COPY[val]||BIAS_COPY[0];
  drawIso();
}

/* tools segmented tabs */
$$('#toolsTabs [data-ttab]').forEach(btn=>btn.addEventListener('click',()=>{
  const tab=btn.dataset.ttab;
  $$('#toolsTabs [data-ttab]').forEach(b=>b.setAttribute('aria-selected',String(b===btn)));
  $('#labSweep').classList.toggle('tab-hidden',tab!=='sweep');
  $('#labChan').classList.toggle('tab-hidden',tab!=='chan');
  $('#labBias').classList.toggle('tab-hidden',tab!=='bias');
  if(typeof refreshPlots==='function')refreshPlots();
}));

/* listening checklist + saved snapshots + A/B compare */
const CK=[
  'Bass: kick has a crisp initial impact and stops quickly rather than lingering (punch, not muddy or boomy).',
  'Low-mids: bass line and synth pads remain distinct from one another (separation).',
  'Mids: vocals sound open, neither boxed-in (boxy) nor aggressive (shouty).',
  'Treble: hi-hats and "s" sounds stay smooth without stabbing (piercing) or harsh hissing (sibilance).',
  'Detail: cymbal tails and subtle textures come through without cranking the volume (detail & clarity).',
  'Stage: instruments spread left-to-right with a sense of depth and air (soundstage).',
  'Timbre: vocals and pads sound natural, not metallic or plastic.',
  'Coherence: vocals, kick, and hi-hats feel like one unified source (especially on multi-driver IEMs).',
  'Comfort: no listening fatigue after 30 minutes.'
];
const CK_DEV_KEY='lab-audio-devices';
const ckState=store.get('lab-audio-ck',{c:Array(CK.length).fill(false),name:'',note:''});
if(!Array.isArray(ckState.c)||ckState.c.length!==CK.length)ckState.c=Array(CK.length).fill(false);
let ckSaved=store.get(CK_DEV_KEY,[]);
if(!Array.isArray(ckSaved))ckSaved=[];

function ckFormatReport(item){
  const name=(item&&item.name||'').trim()||'Unnamed device';
  const checks=item&&Array.isArray(item.c)?item.c:Array(CK.length).fill(false);
  const passed=[],issues=[];
  CK.forEach((txt,i)=>{(checks[i]?passed:issues).push((checks[i]?'[PASS] ':'[NOTE] ')+txt)});
  return [
    'Audio Lab Listening Report — '+name,
    'Score: '+checks.filter(Boolean).length+' / '+CK.length+(item&&item.date?' ('+item.date+')':''),
    '',
    'Passed:',
    ...(passed.length?passed:['  None yet']),
    '',
    'Needs attention:',
    ...(issues.length?issues:['  None']),
    ...(item&&item.note?['','Notes:',item.note]:[])
  ].join('\n');
}

const ckList=$('#ckList');
CK.forEach((t,i)=>{const l=document.createElement('label');l.className='check';l.innerHTML='<input type="checkbox" id="ck'+i+'"><span>'+t+'</span>';ckList.appendChild(l)});

function ckItemById(id){
  if(!id||id==='__draft__')return {id:'__draft__',name:(ckState.name||'').trim()||'Current draft',c:[...ckState.c],note:ckState.note||''};
  return ckSaved.find(d=>d.id===id)||null;
}
function ckRenderCompare(){
  const selA=$('#ckCmpA'),selB=$('#ckCmpB'),tbl=$('#ckCmpTable');
  if(!selA||!selB||!tbl)return;
  const keepA=selA.value||'__draft__',keepB=selB.value||(ckSaved[0]?ckSaved[0].id:'__draft__');
  const opts=[['__draft__','Current draft ('+ckState.c.filter(Boolean).length+'/'+CK.length+')'],...ckSaved.map(d=>[d.id,d.name+' ('+d.score+'/'+CK.length+')'])];
  [selA,selB].forEach((sel,idx)=>{
    const target=idx===0?keepA:keepB;
    sel.innerHTML=opts.map(([v,lbl])=>'<option value="'+v+'">'+lbl.replace(/[<>&"]/g,'')+'</option>').join('');
    sel.value=opts.some(([v])=>v===target)?target:'__draft__';
  });
  const a=ckItemById(selA.value),b=ckItemById(selB.value);
  if(!a||!b){tbl.innerHTML='';return}
  const sa=a.c.filter(Boolean).length,sb=b.c.filter(Boolean).length;
  const rows=CK.map((txt,i)=>{
    const label=txt.split(':')[0];
    const pa=a.c[i],pb=b.c[i];
    return '<tr><td>'+label+'</td><td class="'+(pa?'ck-pass':'ck-miss')+'">'+(pa?'Pass':'—')+'</td><td class="'+(pb?'ck-pass':'ck-miss')+'">'+(pb?'Pass':'—')+'</td></tr>';
  }).join('');
  tbl.innerHTML='<table><thead><tr><th>Criterion</th><th>'+a.name.replace(/[<>&]/g,'')+'</th><th>'+b.name.replace(/[<>&]/g,'')+'</th></tr></thead><tbody>'+rows+'<tr class="ck-tot"><td>Total</td><td>'+sa+' / '+CK.length+'</td><td>'+sb+' / '+CK.length+'</td></tr></tbody></table>';
}
function ckRenderSaved(){
  const box=$('#ckSavedList');if(!box)return;
  if(!ckSaved.length){
    box.innerHTML='<p class="hint">No saved devices yet. Evaluate one on the left and click <b>Save snapshot</b> to compare gear side by side.</p>';
    ckRenderCompare();return;
  }
  box.innerHTML='';
  ckSaved.forEach(d=>{
    const row=document.createElement('div');row.className='ck-saved-item';
    row.innerHTML='<div class="ck-sv-info"><strong>'+d.name.replace(/[<>&]/g,'')+'</strong><span>'+d.score+' / '+CK.length+' · '+(d.date||'')+'</span></div><div class="ck-sv-btns"><button type="button" class="btn ghost tb-btn" data-load="'+d.id+'">Load</button><button type="button" class="btn ghost tb-btn" data-del="'+d.id+'">Delete</button></div>';
    box.appendChild(row);
  });
  $$('[data-load]',box).forEach(b=>b.addEventListener('click',()=>{
    const d=ckSaved.find(x=>x.id===b.dataset.load);if(!d)return;
    ckState.c=[...d.c];ckState.name=d.name;ckState.note=d.note||'';
    store.set('lab-audio-ck',ckState);
    CK.forEach((_,i)=>{$('#ck'+i).checked=!!ckState.c[i]});
    $('#ckName').value=ckState.name;$('#ckNote').value=ckState.note;
    ckSync();
  }));
  $$('[data-del]',box).forEach(b=>b.addEventListener('click',()=>{
    ckSaved=ckSaved.filter(x=>x.id!==b.dataset.del);
    store.set(CK_DEV_KEY,ckSaved);
    ckRenderSaved();
  }));
  ckRenderCompare();
}
function ckSync(){
  const n=ckState.c.filter(Boolean).length;
  $('#ckSum').textContent=n+' of '+CK.length+' points sound good on this device.';
  ckRenderCompare();
}
CK.forEach((_,i)=>{const el=$('#ck'+i);el.checked=!!ckState.c[i];el.addEventListener('change',()=>{ckState.c[i]=el.checked;store.set('lab-audio-ck',ckState);ckSync();if(typeof coursePing==='function')coursePing('ck:check')})});
$('#ckName').value=ckState.name||'';$('#ckNote').value=ckState.note||'';
$('#ckName').addEventListener('input',e=>{ckState.name=e.target.value;store.set('lab-audio-ck',ckState);ckRenderCompare()});
$('#ckNote').addEventListener('input',e=>{ckState.note=e.target.value;store.set('lab-audio-ck',ckState)});
if($('#ckCmpA'))$('#ckCmpA').addEventListener('change',ckRenderCompare);
if($('#ckCmpB'))$('#ckCmpB').addEventListener('change',ckRenderCompare);
if($('#ckSave'))$('#ckSave').addEventListener('click',()=>{
  const nm=(ckState.name||'').trim()||('Saved device #'+(ckSaved.length+1));
  const item={id:'dev-'+Date.now()+'-'+Math.random().toString(36).slice(2,6),name:nm,date:new Date().toISOString().slice(0,10),c:[...ckState.c],score:ckState.c.filter(Boolean).length,note:ckState.note||''};
  ckSaved.unshift(item);
  store.set(CK_DEV_KEY,ckSaved);
  ckRenderSaved();
  if($('#ckCmpB')){$('#ckCmpB').value=item.id;ckRenderCompare()}
  if(typeof coursePing==='function')coursePing('ck:save');
});
if($('#ckCopy'))$('#ckCopy').addEventListener('click',async()=>{
  const txt=ckFormatReport({name:ckState.name,c:ckState.c,note:ckState.note});
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText)await navigator.clipboard.writeText(txt);
    else{const ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove()}
    $('#ckCopy').textContent='Copied!';
    setTimeout(()=>{$('#ckCopy').textContent='Copy summary'},1600);
  }catch(e){}
});
if($('#ckClear'))$('#ckClear').addEventListener('click',()=>{
  ckState.c=Array(CK.length).fill(false);ckState.name='';ckState.note='';
  store.set('lab-audio-ck',ckState);
  CK.forEach((_,i)=>{$('#ck'+i).checked=false});
  $('#ckName').value='';$('#ckNote').value='';
  ckSync();
});
ckSync();ckRenderSaved();

/* ================= EAR TRAINING QUIZ ================= */
const QUIZ_KEY='lab-audio-quiz';
const QUIZ_POOLS={
  core:['muddy','boxy','shouty','piercing','sibilance','dull'],
  full:['warm','tuck','thin','muddy','boxy','shouty','piercing','sibilance','air','dull']
};
const savedScore=store.get(QUIZ_KEY,{});
const Quiz={
  pool:'core',intensity:1,target:'muddy',answered:false,picked:null,init:false,
  score:{
    ok:+savedScore.ok||0,total:+savedScore.total||0,streak:+savedScore.streak||0,best:+savedScore.best||0,
    misses:savedScore&&typeof savedScore.misses==='object'&&savedScore.misses?savedScore.misses:{}
  }
};
const plotQuiz=$('#plotQuiz')?new FreqPlot($('#plotQuiz'),{range:[-18,18],step:6,curve:null,hi:[],hint:'Press Play track and identify the EQ coloration'}):null;

function quizApplyEq(){
  if(typeof TERMS==='undefined'||!TERMS[Quiz.target])return;
  P.eq=TERMS[Quiz.target].eq.map(v=>Math.round(v*Quiz.intensity*2)/2);
}
function quizRenderChoices(){
  const box=$('#quizChoices');if(!box||typeof TERMS==='undefined')return;
  const list=QUIZ_POOLS[Quiz.pool]||QUIZ_POOLS.core;
  box.innerHTML='';
  list.forEach(k=>{
    const t=TERMS[k];if(!t)return;
    const b=document.createElement('button');b.type='button';b.className='btn q-opt';b.dataset.k=k;
    if(Quiz.answered){
      if(k===Quiz.target)b.classList.add('is-ok');
      else if(k===Quiz.picked)b.classList.add('is-bad');
    }
    b.innerHTML='<strong>'+t.name+'</strong><small>'+t.zone+'</small>';
    b.addEventListener('click',()=>quizGuess(k));
    box.appendChild(b);
  });
}
function quizRenderStats(){
  const el=$('#quizStats');if(!el)return;
  const s=Quiz.score,acc=s.total?Math.round(s.ok/s.total*100)+'%':'—';
  let hardest='None yet';
  const missPairs=Object.entries(s.misses||{}).filter(([,c])=>c>0).sort((a,b)=>b[1]-a[1]);
  if(missPairs.length&&typeof TERMS!=='undefined'&&TERMS[missPairs[0][0]])hardest=TERMS[missPairs[0][0]].name+' ('+missPairs[0][1]+')';
  el.innerHTML='<div class="q-stat"><small>Accuracy</small><strong>'+acc+' ('+s.ok+'/'+s.total+')</strong></div>'
    +'<div class="q-stat"><small>Streak</small><strong>'+s.streak+'</strong></div>'
    +'<div class="q-stat"><small>Best streak</small><strong>'+s.best+'</strong></div>'
    +'<div class="q-stat"><small>Hardest term</small><strong>'+hardest+'</strong></div>';
}
function quizNext(autoplay){
  const list=QUIZ_POOLS[Quiz.pool]||QUIZ_POOLS.core;
  const choices=list.length>1?list.filter(k=>k!==Quiz.target):list;
  Quiz.target=choices[Math.floor(Math.random()*choices.length)];
  Quiz.answered=false;Quiz.picked=null;Quiz.init=true;
  if(plotQuiz){plotQuiz.o.curve=null;plotQuiz.o.hi=[];plotQuiz.draw()}
  const fb=$('#quizFeedback');
  if(fb){fb.className='quiz-fb';fb.innerHTML='Listen to the track (toggle <b>A/B</b> to compare against Flat), then pick which EQ profile is active.'}
  if(autoplay||P.owner==='quiz')quizApplyEq();
  quizRenderChoices();quizRenderStats();
  if(autoplay){engage('quiz');commit()}
  else if(P.owner==='quiz'){applyParams();syncTransport()}
}
function quizEnsureInit(){if(!Quiz.init)quizNext(false)}
function quizPlay(){
  quizEnsureInit();
  quizApplyEq();
  engage('quiz');
  commit();
}
function quizGuess(k){
  if(Quiz.answered||typeof TERMS==='undefined'||!TERMS[Quiz.target])return;
  Quiz.answered=true;Quiz.picked=k;
  const ok=k===Quiz.target;
  Quiz.score.total++;
  if(ok){Quiz.score.ok++;Quiz.score.streak++;Quiz.score.best=Math.max(Quiz.score.best,Quiz.score.streak)}
  else{Quiz.score.streak=0;Quiz.score.misses[Quiz.target]=(Quiz.score.misses[Quiz.target]||0)+1}
  store.set(QUIZ_KEY,Quiz.score);
  if(plotQuiz){plotQuiz.o.curve=eqCurve;plotQuiz.o.hi=TERMS[Quiz.target].hi;plotQuiz.draw()}
  quizRenderChoices();quizRenderStats();
  const t=TERMS[Quiz.target],fb=$('#quizFeedback');
  if(fb){
    fb.className='quiz-fb '+(ok?'is-ok':'is-bad');
    fb.innerHTML=(ok?'<b>Correct — '+t.name+'</b>':'<b>Not quite — that was '+t.name+'</b> (you guessed '+TERMS[k].name+')')+' · <span class="mono">'+t.zone+'</span><p>'+t.hear+'</p>';
  }
  if(P.owner==='quiz')syncTransport();
}
function quizResetStats(){
  Quiz.score={ok:0,total:0,streak:0,best:0,misses:{}};
  store.set(QUIZ_KEY,Quiz.score);
  quizRenderStats();
}
if($('#quizPool')){
  chipRow($('#quizPool'),[['core','Core flaws (6)'],['full','Full palette (10)']],k=>{Quiz.pool=k;markChip($('#quizPool'),k);quizNext(playing()&&P.owner==='quiz')});
  markChip($('#quizPool'),Quiz.pool);
}
if($('#quizInt')){
  chipRow($('#quizInt'),[['1','Standard (100%)'],['0.6','Subtle (60%)']],k=>{Quiz.intensity=+k;markChip($('#quizInt'),k);quizApplyEq();if(P.owner==='quiz')commit();else if(plotQuiz&&Quiz.answered)plotQuiz.draw()});
  markChip($('#quizInt'),String(Quiz.intensity));
}
if($('#quizNextBtn'))$('#quizNextBtn').addEventListener('click',()=>quizNext(true));
if($('#quizAbBtn'))$('#quizAbBtn').addEventListener('click',()=>{if(P.owner!=='quiz')quizPlay();else if(typeof toggleBypass==='function')toggleBypass()});
if($('#quizResetBtn'))$('#quizResetBtn').addEventListener('click',quizResetStats);
quizRenderStats();

/* glossary */
const GL=[
  ['Vocals','The human voice in a track. Natural when body, articulation, presence, and sibilance are balanced.','85 Hz–9 kHz','#vocals'],
  ['Sibilance','Sharp hissing on s, sh, t, and ch sounds. Exaggerated when there is a treble peak.','6–9 kHz','#map'],
  ['Pinna gain (ear gain)','Natural acoustic boost around 1–4 kHz created by the outer ear and canal; IEMs must recreate it so vocals sound lifelike.','1–4 kHz','#map'],
  ['Sub-bass vs mid-bass','Sub-bass (20–60 Hz) delivers physical rumble; mid-bass (60–150 Hz) provides punch and warmth.','20–150 Hz','#map'],
  ['Bass tuck / bass bleed','A deliberate dip near 200 Hz that separates sub-bass punch from vocals; without it, bass bleeds into the lower mids.','150–300 Hz','#map'],
  ['Thin / lean','Insufficient bass and low-mid weight, making vocals and drums sound lightweight or papery.','60–350 Hz cut','#map'],
  ['Air / extension','Upper-treble reach adding room halo, shimmer, and breathiness without upper-mid glare.','10–20 kHz','#map'],
  ['Soundstage','The perceived size of the acoustic space: width, depth, and distance.','Tuning & cup design','#stage'],
  ['Separation','How clearly individual instruments stay distinct when playing together.','All bands','#stage'],
  ['Timbre','The tonal color that distinguishes instruments, shaped by harmonic balance and decay.','All bands','#timbre'],
  ['Punch','Physical impact: a crisp initial attack followed by fast bass stop.','50–120 Hz & 2–4 kHz','#punch'],
  ['Transient','The envelope of a note: attack and decay. Often referred to as driver speed.','All bands','#punch'],
  ['Minimum phase','Acoustic property where frequency magnitude and phase/impulse timing are mathematically linked—so tuning shapes perceived "speed."','All bands','#punch'],
  ['Attack','How long the start of a note takes to hit. Shorter feels sharper; long sounds dull.','All bands','#punch'],
  ['Decay','How long a note rings after being struck. Too long turns muddy; too short sounds unnatural.','All bands','#punch'],
  ['Texture','Smooth vs grainy feel, shaped by attack contour and decay length.','All bands','#punch'],
  ['Plastic timbre','Sounds hollow and weightless: overly fast decay combined with bright tonality.','Treble','#timbre'],
  ['Metallic timbre','Ringing/pulsing decay or misplaced treble peaks.','Treble','#timbre'],
  ['Warm','Warmth from slightly elevated bass/low-mids and adequate decay. Distinct from muddy.','60–500 Hz','#map'],
  ['Dark / bright','Dark tilts toward low frequencies; bright tilts toward high frequencies.','Bass or treble','#map'],
  ['THD (harmonic distortion)','Harmonic distortion figure. Weak correlation with listener preference, so not a reliable quality metric.','All bands','#pricing'],
  ['Equal-loudness (ISO 226)','Human ears lose bass sensitivity at low volumes and perceive louder audio as richer—requiring strict volume matching.','All bands','#tools'],
  ['Detail / clarity','Hearing subtle cues and clean separation. True resolution is technicality; bright treble only creates the illusion of it.','3–14 kHz','#map'],
  ['Driver','Transducers turning electrical signals into vibration or sound: DD, BA, planar, EST, BCD, PZT, xMEMS.','-','#driver'],
  ['Open-back','Perforated outer cup: airier stage and lighter bass, with high sound leakage and low isolation.','-','#enclosure'],
  ['Closed-back','Sealed outer cup: better isolation and fuller bass, typically with a narrower stage.','-','#enclosure'],
  ['ANC (Active Noise Cancelling)','Microphones measure outside rumble and generate inverted anti-noise waves, strongest below ~500 Hz.','< 500 Hz','#enclosure'],
  ['Output impedance','Source impedance interacting with low-impedance multi-BA IEMs; keeping it under 1/8 of IEM impedance prevents FR shifts.','Source & multi-BA','#pricing'],
  ['Multipoint connection','One Bluetooth headset connected to two devices at once.','-','#multipoint'],
  ['Piercing','Sharp, painful treble peaks, harsher and higher-pitched than shouty.','4–7 kHz','#map'],
  ['Shouty','Aggressive, forward vocals and upper-mids that feel tiring quickly.','2–4 kHz','#map'],
  ['Muddy','Veiled and congested: bloated bass and low-mids masking instrument clarity.','150–400 Hz','#map'],
  ['Boxy','Hollow, nasal, cardboard-box coloration in the lower midrange.','400–900 Hz','#map'],
  ['Coherence','Multiple drivers sounding like one seamless source, aligned in time and phase.','Around crossover','#coherence'],
  ['Imaging','How accurately each sound source can be pinpointed inside the stage.','2–5 kHz & phase','#stage']
];
const glBody=$('#glTable tbody');
const TON=['Vocals','Sibilance','Pinna gain (ear gain)','Sub-bass vs mid-bass','Bass tuck / bass bleed','Thin / lean','Air / extension','Piercing','Shouty','Muddy','Boxy','Dark / bright'];
const OVL=['Timbre','Plastic timbre','Metallic timbre','Warm','Texture'];
let glCat='all';
function glBold(s){
  const i=s.indexOf('. ');
  if(i>0)return '<b>'+s.slice(0,i+1)+'</b>'+s.slice(i+1);
  const j=s.search(/[:,]/);
  return j>0?'<b>'+s.slice(0,j)+'</b>'+s.slice(j):'<b>'+s+'</b>';
}
function glRender(q){
  q=(q!=null?q:$('#glSearch').value||'').toLowerCase().trim();
  const cat=n=>TON.includes(n)?'Tonality':OVL.includes(n)?'Overlap':'Technicality';
  const order={Tonality:0,Overlap:1,Technicality:2};
  const rows=GL.map(r=>[cat(r[0]),...r]);
  rows.sort((a,b)=>order[a[0]]-order[b[0]]);
  const shown=rows.filter(r=>(glCat==='all'||r[0]===glCat)&&(!q||r.join(' ').toLowerCase().includes(q)));
  if($('#glCount'))$('#glCount').textContent='Showing '+shown.length+' of '+GL.length+' terms';
  glBody.innerHTML=shown.map(r=>'<tr><td data-label="Term">'+r[1]+'</td><td data-label="Category" class="mono" style="font-size:.76rem;color:var(--signal)">'+r[0]+'</td><td data-label="Meaning">'+glBold(r[2])+'</td><td data-label="Region" class="mono num" style="font-size:.82rem">'+r[3]+'</td><td data-label="Try in"><a href="'+r[4]+'">Open</a></td></tr>').join('')||'<tr><td colspan="5">No matching terms.</td></tr>';
}
if($('#glCats')){
  chipRow($('#glCats'),[['all','All'],['Tonality','Tonality'],['Overlap','Overlap'],['Technicality','Technicality']],k=>{glCat=k;markChip($('#glCats'),k);glRender()});
  markChip($('#glCats'),'all');
}
$('#glSearch').addEventListener('input',e=>glRender(e.target.value));
glRender('');
