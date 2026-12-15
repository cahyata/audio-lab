'use strict';
/* ================= FREQUENCY MAP ================= */
const TERMS={
  flat:{name:'Flat (reference)',zone:'Uncolored',eq:[0,0,0,0,0,0,0,0,0],hi:[],
    def:'<b>All frequency regions are level.</b> Use this as your baseline for comparison. Listen to one loop first before trying other terms.',
    hear:'Vocals sit up front, bass stays clear without overpowering, and hi-hats remain smooth.',
    cause:'No real headset is perfectly flat. Use Flat here as an A/B reference point.'},
  warm:{name:'Warm',zone:'60–500 Hz boost',eq:[3,3,2,0,-1,-1,-2,-2,-3],hi:[[60,500]],
    def:'<b>Warmth</b> comes from gently elevated bass and low-mids paired with natural decay. Instruments sound rich and weighty without losing clarity.',
    hear:'Vocals and instruments sound fuller and thicker. Compare with Muddy, where everything blurs together.',
    cause:'Tonality tilts toward low frequencies. Pushed too far, warm turns into mud. Neither warm nor cool is objectively better—it is a matter of preference.'},
  tuck:{name:'Bass tuck',zone:'Sub-bass + 200 Hz dip',eq:[6,1,-2,0,0,1,1,0,0],hi:[[20,120],[180,320]],
    def:'<b>Elevated sub-bass paired with a clean dip around 200 Hz</b> so deep rumble hits hard without bleeding into vocals.',
    hear:'Notice deep sub-bass punch while male vocals and lower guitars stay tidy and unmasked.',
    cause:'Modern Harman IE and JM-1 ("Meta") tunings use a bass tuck to separate bass impact from lower mids.'},
  vshape:{name:'V-shape',zone:'Boosted bass & treble',eq:[5,3,-1,-3,-3,-1,3,4,5],hi:[[20,150],[5000,20000]],
    def:'<b>Bass and treble are boosted while mids sit back.</b> Exciting on a quick listen thanks to punch and sparkle, though vocals sound recessed.',
    hear:'Kick drums and hi-hats pop forward while vocals step back compared to Flat.',
    cause:'Consumer-friendly tuning designed to deliver instant "wow" factor on first impression.'},
  clear:{name:'Detail & clarity',zone:'3–14 kHz lift',eq:[0,-1,-2,-1,0,2,3,3,5],hi:[[3000,14000]],
    def:'<b>Detail is hearing subtle cues</b> like cymbal tails, breaths, and string texture. <b>Clarity is the impression of clean separation</b>. A modest treble lift increases perceived clarity.',
    hear:'Hi-hat shimmer and breath noise stand out more. Push it too far and it crosses into piercing.',
    cause:'True detail comes from low distortion and fast transients. Boosting treble creates the impression of detail without adding real resolution.'},
  air:{name:'Airy',zone:'10–16 kHz lift',eq:[0,0,0,0,0,0,1,2,7],hi:[[10000,20000]],
    def:'<b>Extended upper treble</b> adds shimmer, studio ambience, and an open halo around instruments.',
    hear:'Listen to cymbal trails and vocal breathiness floating above the mix without making vocals shouty.',
    cause:'Strong upper-treble extension (often assisted by EST, planar, or well-vented acoustic chambers).'},
  thin:{name:'Thin / lean',zone:'60–350 Hz cut',eq:[-7,-6,-4,0,1,2,1,0,0],hi:[[60,350]],
    def:'<b>Under-represented bass and low-mids</b> strip chest weight and fullness from vocals and instruments.',
    hear:'Kick drums sound papery and vocals lose lower body compared to Flat or Warm.',
    cause:'Diffuse-field-like lean bass tuning, early low-end roll-off, or a leaky ear-tip seal on IEMs.'},
  muddy:{name:'Muddy',zone:'150–400 Hz',eq:[2,4,8,2,0,-2,-2,-2,-3],hi:[[150,400]],
    def:'Music sounds <b>veiled, like a thick blanket over the track</b>. Excess bass and low-mids pile up so bass lines, pads, and vocal body mask each other.',
    hear:'Focus on bass notes and lower vocal body. Note edges blur together and lyrics become harder to follow than on Flat.',
    cause:'A hump around 150–400 Hz, sluggish bass decay, ear tips trapping pressure in the ear canal, or resonant closed cups.'},
  boxy:{name:'Boxy',zone:'400–900 Hz',eq:[0,0,1,8,4,0,0,-1,-1],hi:[[400,900]],
    def:'Sounds <b>like music playing inside a cardboard box</b>. Vocals take on a hollow, nasal, closed-in character.',
    hear:'Vocals narrow and sound honky ("haw-haw"). Synth pads feel congested right in the middle.',
    cause:'A peak in the 400–900 Hz band, nozzle/shell resonance in compact IEM housings, or under-damped closed cups.'},
  shouty:{name:'Shouty',zone:'2–4 kHz',eq:[0,0,0,0,2,8,3,0,0],hi:[[2000,4000]],
    def:'Vocals and midrange instruments jump <b>aggressively forward, like someone shouting</b>. Sounds hyper-clear at first, then fatiguing fast.',
    hear:'Vocals push right into your face and seem louder even at the same volume. Human hearing peaks in sensitivity here, so a few dB makes a big difference.',
    cause:'Excessive 2–4 kHz pinna-gain emphasis, or your ear canal resonance stacking on top of a tuning peak.'},
  piercing:{name:'Piercing',zone:'4–7 kHz',eq:[0,0,0,0,0,1,8,4,3],hi:[[4000,7000]],
    def:'High frequencies feel <b>sharp, metallic, or painful</b>, especially snares, cymbals, and high vocals. Higher and sharper than shouty.',
    hear:'Hi-hats stab like needles and snare hits crack harshly. Within minutes your ears want a break.',
    cause:'A narrow resonance peak at 4–7 kHz (driver or nozzle), aggressive treble tuning faking extra detail, or tip insertion depth shifting resonance.'},
  sibilance:{name:'Sibilance',zone:'6–9 kHz',eq:[0,0,0,0,0,0,2,10,3],hi:[[6000,9000]],
    def:'Consonants like s, sh, t, and ch turn into a <b>sharp, piercing hiss</b>. Recordings naturally carry some sibilance, and a 6–9 kHz peak blows it out of proportion.',
    hear:'Listen to word endings on vocals when "ssss" hits. Compare the bite against Flat. The Vocals lab includes a dedicated sibilance band.',
    cause:'A tuning spike at 6–9 kHz, or overly bright mastering without a de-esser.'},
  dull:{name:'Dull',zone:'5–20 kHz cut',eq:[1,1,1,0,0,-2,-5,-7,-10],hi:[[5000,20000]],
    def:'The opposite of clarity: <b>treble and air roll off early</b>, leaving music muffled and stripped of fine textures.',
    hear:'Hi-hats shrink to dry ticks, vocal air disappears, and the mix sounds like it is behind a closed door.',
    cause:'Early driver treble roll-off, foam tips absorbing highs, or a leaky seal tilting tonal balance.'}
};
const TERM_ORDER=['flat','warm','tuck','vshape','clear','air','thin','muddy','boxy','shouty','piercing','sibilance','dull'];
const TERM_GROUPS=[
  ['Reference',['flat']],
  ['Signatures',['warm','tuck','vshape','clear','air']],
  ['Common issues',['thin','muddy','boxy','shouty','piercing','sibilance','dull']]
];
const TERM_SHORT={
  warm:'60–500',tuck:'100–300',clear:'3–14k',air:'10–16k',
  thin:'60–350',muddy:'150–400',boxy:'400–900',shouty:'2–4k',piercing:'4–7k',sibilance:'6–9k',dull:'5–20k'
};
const plotEq=new FreqPlot($('#plotEq'),{range:[-18,18],step:6,curve:eqCurve,hi:[]});
const termChips=$('#termChips');
termChips.innerHTML='';
TERM_GROUPS.forEach(([grp,keys])=>{
  const box=document.createElement('div');box.className='chip-group';
  const lbl=document.createElement('span');lbl.className='cg-lbl';lbl.textContent=grp;
  const row=document.createElement('div');row.className='chips';
  keys.forEach(k=>{
    const b=document.createElement('button');b.className='chip';b.dataset.k=k;b.setAttribute('aria-pressed','false');
    b.innerHTML=TERMS[k].name+(TERM_SHORT[k]?' <small>'+TERM_SHORT[k]+'</small>':'');
    b.addEventListener('click',()=>{
      engage('eq');eqMorph();P.eq=[...TERMS[k].eq];commit();
      if(typeof coursePing==='function'){
        coursePing('eq:any');coursePing('eq:'+k);
        if(k==='vshape'||k==='dull')coursePing('eq:vshape_dull');
        if(k==='warm'||k==='muddy')coursePing('eq:warm_muddy');
      }
    });
    row.appendChild(b);
  });
  box.appendChild(lbl);box.appendChild(row);termChips.appendChild(box);
});

/* Home Fig. 1: the frequency-map EQ curve, playable from the landing view */
const HOME_TERMS=['muddy','boxy','shouty','piercing','sibilance','warm','vshape','tuck'];
const plotHome=$('#plotHome')?new FreqPlot($('#plotHome'),{range:[-12,12],step:6,curve:eqCurve,hi:[],flatRef:true}):null;
if(plotHome){
  HOME_TERMS.forEach(k=>{
    const b=document.createElement('button');b.type='button';b.className='chip';b.dataset.k=k;b.setAttribute('aria-pressed','false');
    b.innerHTML=TERMS[k].name+(TERM_SHORT[k]?'<small>'+TERM_SHORT[k]+'</small>':'');
    b.addEventListener('click',()=>{
      engage('eq');eqMorph();P.eq=[...TERMS[k].eq];commit();
      if(!playing())startTrack();
      if(typeof coursePing==='function'){
        coursePing('eq:any');coursePing('eq:'+k);
        if(k==='vshape')coursePing('eq:vshape_dull');
        if(k==='warm'||k==='muddy')coursePing('eq:warm_muddy');
      }
    });
    $('#homeTerms').appendChild(b);
  });
  const homeAB=toA=>{
    if(P.owner!=='eq')return;
    if(!!P.bypass!==toA)toggleBypass();
    if(!playing())startTrack();
  };
  $('#homeA').addEventListener('click',()=>homeAB(true));
  $('#homeB').addEventListener('click',()=>homeAB(false));
}
function homeSync(){
  if(!plotHome)return;
  const eqOn=P.owner==='eq',k=eqOn?matchTerm():null,t=k?TERMS[k]:null,byp=eqOn&&!!P.bypass;
  plotHome.o.hi=t?t.hi:[];
  $('#homeFigTerm').textContent=!eqOn?'Flat':t?t.name:'Custom EQ';
  $('#homeFigTerm').classList.toggle('is-flat',!eqOn||k==='flat');
  $('#homeFigZone').textContent=t&&k!=='flat'?t.zone:'';
  $$('#homeTerms .chip').forEach(b=>b.setAttribute('aria-pressed',String(eqOn&&b.dataset.k===k)));
  const a=$('#homeA'),b=$('#homeB');
  a.disabled=b.disabled=!eqOn;
  const abHint=eqOn?'Compare flat (A) with the processed curve (B)':'Pick a term above to enable A/B comparison';
  a.title=b.title=abHint;
  a.setAttribute('aria-pressed',String(byp));
  b.setAttribute('aria-pressed',String(eqOn&&!byp));
}

/* Tonality overview Fig. 0: every tonal flaw on one playable graph */
const TON_TERMS=['muddy','boxy','shouty','piercing','sibilance','warm'];
const plotTon=$('#plotTon')?new FreqPlot($('#plotTon'),{range:[-12,12],step:6,curve:eqCurve,hi:[],ghosts:[],flatRef:true}):null;
if(plotTon){
  TON_TERMS.forEach(k=>{
    const b=document.createElement('button');b.type='button';b.className='chip';b.dataset.k=k;b.setAttribute('aria-pressed','false');
    b.innerHTML=TERMS[k].name+(TERM_SHORT[k]?' <small>'+TERM_SHORT[k]+'</small>':'');
    b.addEventListener('click',()=>{
      engage('eq');eqMorph();P.eq=[...TERMS[k].eq];commit();
      if(!playing())startTrack();
      if(typeof coursePing==='function'){
        coursePing('eq:any');coursePing('eq:'+k);
        if(k==='vshape')coursePing('eq:vshape_dull');
        if(k==='warm'||k==='muddy')coursePing('eq:warm_muddy');
      }
    });
    $('#tonTerms').appendChild(b);
  });
  const tonAB=toA=>{
    if(P.owner!=='eq')return;
    if(!!P.bypass!==toA)toggleBypass();
    if(!playing())startTrack();
  };
  $('#tonA').addEventListener('click',()=>tonAB(true));
  $('#tonB').addEventListener('click',()=>tonAB(false));
  $('#tonPlay').addEventListener('click',togglePlay);
}
/* faint response of every other tonal term, behind the active curve */
function tonGhosts(){
  if(!plotTon||!shadow||plotTon.o.ghosts.length)return;
  const saved=P.eq.slice(),gs=[];
  TON_TERMS.forEach(k=>{
    const out=new Float32Array(FREQS.length);
    shadow.eq.forEach((f,i)=>{f.gain.value=TERMS[k].eq[i];const r=resp(f,FREQ_F32);for(let n=0;n<out.length;n++)out[n]+=20*Math.log10(r.m[n])});
    gs.push({k,data:out});
  });
  shadow.eq.forEach((f,i)=>{f.gain.value=saved[i]});
  plotTon.o.ghosts=gs;
}
function tonSync(){
  if(!plotTon)return;
  tonGhosts();
  const eqOn=P.owner==='eq',k=eqOn?matchTerm():null,t=k?TERMS[k]:null,byp=eqOn&&!!P.bypass;
  plotTon.o.hi=t?t.hi:[];
  plotTon.o.ghostSkip=k;
  $('#tonFigTerm').textContent=!eqOn?'Flat':t?t.name:'Custom EQ';
  $('#tonFigTerm').classList.toggle('is-flat',!eqOn||k==='flat');
  $$('#tonTerms .chip').forEach(b=>b.setAttribute('aria-pressed',String(eqOn&&b.dataset.k===k)));
  const a=$('#tonA'),b=$('#tonB');
  a.disabled=b.disabled=!eqOn;
  a.setAttribute('aria-pressed',String(byp));
  b.setAttribute('aria-pressed',String(eqOn&&!byp));
}

const eqBank=$('#eqBank');
EQ_BANDS.forEach((b,i)=>{
  const col=document.createElement('div');col.className='eqcol';
  col.innerHTML='<output id="eqo'+i+'">0</output><input class="vs" id="eqs'+i+'" type="range" min="-12" max="12" step="0.5" value="0" orient="vertical" aria-label="Band '+b.label+' Hz"><span>'+b.label+'</span>';
  eqBank.appendChild(col);
  $('#eqs'+i).addEventListener('input',e=>{engage('eq');P.eq[i]=+e.target.value;commit()});
});
const eqZero=$('#eqZero');
if(eqZero)eqZero.addEventListener('click',()=>{engage('eq');eqMorph();P.eq=Array(9).fill(0);commit()});

function matchTerm(){return TERM_ORDER.find(k=>TERMS[k].eq.every((v,i)=>v===P.eq[i]))||null}
function syncMap(){
  P.eq.forEach((v,i)=>{const s=$('#eqs'+i);if(+s.value!==v)s.value=v;s.setAttribute('aria-valuetext',(v>0?'+':'')+v+' dB');$('#eqo'+i).textContent=(v>0?'+':'')+String(v)});
  const k=matchTerm(),t=k?TERMS[k]:null;
  markChip($('#termChips'),k);
  plotEq.o.hi=t?t.hi:[];
  const badge=$('#eqStateBadge');
  if(badge)badge.textContent=t?(k==='flat'?'Flat':t.name):'Custom';
  $('#tdName').textContent=t?t.name:'Custom';
  $('#tdZone').textContent=t?t.zone:'User-tuned';
  $('#tdZone').style.display='';
  $('#tdDef').innerHTML=t?t.def:'Your own custom EQ curve. Watch the orange curve on the graph to see the response shape and compare it to the terms above.';
  $('#tdHear').textContent=t?t.hear:'Move one band at a time so you can pinpoint which frequency region causes the change.';
  $('#tdCause').textContent=t?t.cause:'Depends on the overall curve shape.';
  if(typeof requestPlotDraw==='function')requestPlotDraw();
}

/* ================= VOCALS ================= */
const VBANDS={
  all:['All',20,20000,'Full bandwidth, the complete un-filtered voice.'],
  body:['Body',80,400,'80–400 Hz: vocal body and warmth. Too much sounds muddy; too little sounds thin.'],
  nasal:['Nasal',400,1000,'400 Hz–1 kHz: the nasal resonance region. Too much sounds boxy.'],
  art:['Articulation',1000,3000,'1–3 kHz: keeps lyrics intelligible and consonant edges crisp.'],
  pres:['Presence',3000,5000,'3–5 kHz: makes vocals feel close and vivid. Too much turns shouty.'],
  sib:['Sibilance',5000,9000,'5–9 kHz: "s" and "t" hiss. Excess causes sibilance and piercing treble. Heard during the "s" burst.'],
  air:['Air',9000,16000,'9–16 kHz: breathiness and open air around the voice. Missing air sounds dull.']
};
const Vox={on:false,vowel:'a',who:'m',band:'all',id:null,live:[],hp:[],lp:[],inn:null};
const plotVox=new FreqPlot($('#plotVox'),{range:[0,1],axis:false,hi:[],marks:[],hint:'Press Play vocals'});
chipRow($('#voxVowels'),[['a','A'],['e','E'],['i','I'],['o','O'],['u','U']],k=>{Vox.vowel=k;voxSync();if(Vox.on)voxRestart()});
chipRow($('#voxWho'),[['m','Male, ~120 Hz'],['f','Female, ~220 Hz']],k=>{Vox.who=k;voxSync();if(Vox.on)voxRestart()});
chipRow($('#voxBands'),Object.entries(VBANDS).map(([k,v])=>[k,v[0]]),k=>{Vox.band=k;voxSync();voxFilters();if(typeof coursePing==='function')coursePing('vox:'+k)});
$$('#voxBands .chip').forEach(b=>{
  const v=VBANDS[b.dataset.k];if(!v)return;
  const dot=document.createElement('span');
  dot.className='band-dot';dot.dataset.band=String(bandIndex(Math.sqrt(v[1]*v[2])));dot.setAttribute('aria-hidden','true');
  b.insertBefore(dot,b.firstChild);
});
function voxSync(){
  markChip($('#voxVowels'),Vox.vowel);markChip($('#voxWho'),Vox.who);markChip($('#voxBands'),Vox.band);
  const fs=Vox.who==='f'?1.17:1,F=VOWELS[Vox.vowel];
  plotVox.o.marks=F.map((f,i)=>({f:f*fs,label:'F'+(i+1)}));
  const b=VBANDS[Vox.band];plotVox.o.hi=Vox.band==='all'?[]:[[b[1],b[2]]];
  $('#voxBandInfo').textContent=b[3];
}
function voxFilters(){
  if(!Vox.hp.length)return;
  const b=VBANDS[Vox.band],t=ctx.currentTime;
  Vox.hp.forEach(f=>f.frequency.setTargetAtTime(b[1],t,.02));Vox.lp.forEach(f=>f.frequency.setTargetAtTime(b[2],t,.02));
}
function voxCycle(){
  const t=ctx.currentTime+.05,f=Vox.who==='f'?220:120,fs=Vox.who==='f'?1.17:1;
  Vox.live.push(voiceNote(ctx,Vox.inn,t,1.15,f,Vox.vowel,MIX.vox*1.2,fs));
  sBurst(ctx,Vox.inn,t+1.12,.3,MIX.sib*1.6);
  if(Vox.live.length>6)Vox.live.shift();
}
function voxStart(){
  claim('vox');ensureAudio();
  Vox.inn=ctx.createGain();
  const mk=(type)=>{const f=ctx.createBiquadFilter();f.type=type;f.Q.value=BUTTER_Q;return f};
  Vox.hp=[mk('highpass'),mk('highpass')];Vox.lp=[mk('lowpass'),mk('lowpass')];
  Vox.inn.connect(Vox.hp[0]);Vox.hp[0].connect(Vox.hp[1]);Vox.hp[1].connect(Vox.lp[0]);Vox.lp[0].connect(Vox.lp[1]);Vox.lp[1].connect(G.util);
  voxFilters();Vox.on=true;busy.add('vox');
  voxCycle();Vox.id=setInterval(voxCycle,2000);
  $('#voxPlay').setAttribute('aria-pressed','true');$('#voxPlay').textContent='Stop vocals';
  if(typeof syncNavStatus==='function')syncNavStatus();
  if(typeof coursePing==='function')coursePing('vox:play');
  if(typeof startPlotLoop==='function')startPlotLoop();
}
function voxRestart(){const t=ctx.currentTime;Vox.live.forEach(v=>v.kill(t));Vox.live=[];clearInterval(Vox.id);voxCycle();Vox.id=setInterval(voxCycle,2000)}
function voxStop(){
  if(!Vox.on)return;Vox.on=false;clearInterval(Vox.id);busy.delete('vox');
  const t=ctx.currentTime;Vox.live.forEach(v=>v.kill(t));Vox.live=[];
  const inn=Vox.inn;if(inn){inn.gain.setTargetAtTime(0,t,.02);setTimeout(()=>{try{inn.disconnect()}catch(e){}},400)}
  $('#voxPlay').setAttribute('aria-pressed','false');$('#voxPlay').textContent='Play vocals';
  if(typeof syncNavStatus==='function')syncNavStatus();
}
stoppers.set('vox',voxStop);
$('#voxPlay').addEventListener('click',()=>Vox.on?voxStop():voxStart());
voxSync();

/* ================= TIMBRE ================= */
const NH=12;
const Tim={amps:[1,.5,.33,.25,.2,.17,.14,.12,.11,.1,.09,.08],f0:220,peak:false,peakF:1500,osc:null,on:false};
const TPRE={
  sin:['Sine',[1,0,0,0,0,0,0,0,0,0,0,0]],
  tri:['Triangle',[1,0,.11,0,.04,0,.02,0,.012,0,.008,0]],
  saw:['Sawtooth',Array.from({length:NH},(_,i)=>1/(i+1))],
  sq:['Square',Array.from({length:NH},(_,i)=>(i%2===0)?1/(i+1):0)],
  clar:['Clarinet',[1,.02,.75,.03,.5,.04,.3,.03,.15,.02,.08,0]],
  flute:['Flute',[1,.35,.12,.06,.03,.02,.01,0,0,0,0,0]],
  brass:['Brass',[1,.9,.8,.7,.55,.4,.3,.2,.12,.08,.05,.03]]
};
chipRow($('#timPresets'),Object.entries(TPRE).map(([k,v])=>[k,v[0]]),k=>{Tim.amps=[...TPRE[k][1]];timSync();timUpdate();if(typeof coursePing==='function')coursePing('tim:preset')});
chipRow($('#timNotes'),[['110','A2, 110 Hz'],['220','A3, 220 Hz'],['440','A4, 440 Hz']],k=>{Tim.f0=+k;timSync();timUpdate()});
const hb=$('#harmBank');
for(let i=0;i<NH;i++){
  const col=document.createElement('div');col.className='eqcol';
  col.innerHTML='<input class="vs" id="hs'+i+'" type="range" min="0" max="100" value="0" orient="vertical" aria-label="Harmonic #'+(i+1)+'"><span>'+(i+1)+'</span>';
  hb.appendChild(col);
  $('#hs'+i).addEventListener('input',e=>{Tim.amps[i]=e.target.value/100;timSync(true);timUpdate()});
}
function peakMag(freqs){
  if(!Tim.peak||!shadow)return freqs.map(()=>1);
  shadow.pk.frequency.value=Tim.peakF;const f=Float32Array.from(freqs),r=resp(shadow.pk,f);return [...r.m];
}
function timEff(){const mags=peakMag(Tim.amps.map((_,i)=>Tim.f0*(i+1)));return Tim.amps.map((a,i)=>a*mags[i])}
const drawWave=autoCanvas($('#cvWave'),(c,w,h)=>{
  const T=theme,orig=Tim.amps,eff=timEff();
  c.strokeStyle=T.line;c.lineWidth=1;c.beginPath();c.moveTo(0,h/2);c.lineTo(w,h/2);c.stroke();
  const wave=a=>{const N=360,ys=[];let mx=1e-6;for(let s=0;s<N;s++){const x=s/N*2;let y=0;for(let k=0;k<NH;k++)y+=a[k]*Math.sin(2*Math.PI*(k+1)*x);ys.push(y);mx=Math.max(mx,Math.abs(y))}return {ys,mx}};
  const A=wave(orig),B=wave(eff),mx=Math.max(A.mx,B.mx);
  const path=(W,col,wd,dash)=>{c.beginPath();W.ys.forEach((y,s)=>{const X=s/(W.ys.length-1)*w,Y=h/2-y/mx*(h/2-8);s?c.lineTo(X,Y):c.moveTo(X,Y)});c.strokeStyle=col;c.lineWidth=wd;c.setLineDash(dash);c.stroke();c.setLineDash([])};
  if(Tim.peak)path(A,T.ink2,1.2,[4,4]);
  path(B,T.accent,2.2,[]);
  c.fillStyle=T.ink2;c.font='500 10px "Azeret Mono",monospace';c.textAlign='left';c.fillText('waveform, 2 periods',8,12);
});
const cvHarm=$('#cvHarm');
let harmHoverIdx=-1;
const drawHarm=autoCanvas(cvHarm,(c,w,h)=>{
  const T=theme,orig=Tim.amps,eff=timEff(),mx=Math.max(1,...eff)*1.08,pad=8,bw=(w-pad*2)/NH,bot=h-18;
  c.font='500 10px "Azeret Mono",monospace';c.textAlign='center';
  for(let i=0;i<NH;i++){
    const x=pad+i*bw+bw*.18,ww=bw*.64,ho=orig[i]/mx*(bot-14),he=eff[i]/mx*(bot-14);
    c.fillStyle=T.shade;c.fillRect(x,14,ww,bot-14);
    c.fillStyle=T.accent;c.fillRect(x,bot-he,ww,he);
    if(Tim.peak){c.strokeStyle=T.ink2;c.lineWidth=1.2;c.setLineDash([3,3]);c.strokeRect(x,bot-ho,ww,ho);c.setLineDash([])}
    c.fillStyle=T.ink2;c.fillText(String(i+1),x+ww/2,h-5);
  }
  c.textAlign='left';c.fillText(Tim.f0+' Hz × harmonics (drag bars)',8,12);
  if(harmHoverIdx>=0){
    c.textAlign='right';c.fillStyle=T.signal;c.font='700 10px "Azeret Mono",monospace';
    c.fillText('H'+(harmHoverIdx+1)+': '+Math.round(eff[harmHoverIdx]*100)+'%',w-8,12);
  }
});

let harmDrag=false;
function harmIdxAt(e){
  const r=cvHarm.getBoundingClientRect(),pad=8;
  if(r.width<=pad*2)return -1;
  return clamp(Math.floor((e.clientX-r.left-pad)/(r.width-pad*2)*NH),0,NH-1);
}
function paintHarm(e){
  const r=cvHarm.getBoundingClientRect(),pad=8,bot=r.height-18,top=14;
  if(r.width<=pad*2||bot<=top)return;
  const idx=harmIdxAt(e);
  harmHoverIdx=idx;
  const y=e.clientY-r.top;
  const val=clamp(1-(y-top)/(bot-top),0,1);
  Tim.amps[idx]=Math.round(val*100)/100;
  timSync(false);timUpdate();
}
cvHarm.addEventListener('pointerdown',e=>{harmDrag=true;try{cvHarm.setPointerCapture(e.pointerId)}catch(err){}paintHarm(e)});
cvHarm.addEventListener('pointermove',e=>{if(harmDrag)paintHarm(e);else{harmHoverIdx=harmIdxAt(e);drawHarm()}});
cvHarm.addEventListener('pointerleave',()=>{harmHoverIdx=-1;drawHarm()});
['pointerup','pointercancel'].forEach(ev=>cvHarm.addEventListener(ev,()=>{harmDrag=false}));

const timHint=(()=>{
  const lab=document.querySelector('#timbre .lab');if(!lab)return null;
  const p=document.createElement('p');
  p.className='hint live-readout tim-hint';p.setAttribute('aria-live','polite');p.setAttribute('role','status');
  const anchor=$('#timPresets');
  if(anchor&&anchor.parentNode===lab)lab.insertBefore(p,anchor);else lab.appendChild(p);
  return p;
})();
function timHintText(){
  const a=Tim.amps,total=a.reduce((s,v)=>s+v,0);
  if(total<.02)return 'Silence: raise harmonics to shape the tone';
  if(a[1]<.02&&a.slice(2).every(v=>v<.02))return 'Only the fundamental → pure, colorless sine';
  const odd=a.reduce((s,v,i)=>s+(i%2===0?v:0),0),even=total-odd;
  const high=a.slice(5).reduce((s,v)=>s+v,0),hiCount=a.slice(5).filter(v=>v>.04).length;
  const maxI=a.indexOf(Math.max(...a));
  let txt;
  if(maxI>=5||(high>total*.25&&(a[5]>.08||hiCount>=5)))txt='Many high harmonics → bright, buzzy';
  else if(a[2]>.3*a[0]&&odd>even*1.6)txt='Strong odd harmonics → hollow, clarinet-like';
  else if(a[1]>.12*a[0]&&even>odd)txt='More even harmonics → warmer, rounder';
  else txt='Balanced harmonics → natural, instrument-like tone';
  return txt+(Tim.peak?' · +9 dB peak colors the timbre':'');
}
function timHintUpdate(){if(timHint)timHint.textContent=timHintText()}
function timSync(fromSlider){
  if(!fromSlider)Tim.amps.forEach((a,i)=>{$('#hs'+i).value=Math.round(a*100)});
  Tim.amps.forEach((a,i)=>$('#hs'+i).setAttribute('aria-valuetext',Math.round(a*100)+'%'));
  markChip($('#timNotes'),Tim.f0);
  const k=Object.keys(TPRE).find(k=>TPRE[k][1].every((v,i)=>Math.abs(v-Tim.amps[i])<.005));markChip($('#timPresets'),k||'');
  $('#timPeakFo').textContent=Tim.peakF+' Hz';
  $('#timPeakF').disabled=!Tim.peak;
  timHintUpdate();
  drawWave();drawHarm();
}
function timWave(){
  const re=new Float32Array(NH+1),im=new Float32Array(NH+1);
  Tim.amps.forEach((a,i)=>im[i+1]=a);
  if(Tim.amps.every(a=>a===0))im[1]=.0001;
  return ctx.createPeriodicWave(re,im);
}
function timUpdate(){
  if(!Tim.on||!Tim.osc)return;
  const t=ctx.currentTime;
  Tim.osc.setPeriodicWave(timWave());Tim.osc.frequency.setTargetAtTime(Tim.f0,t,.01);
  Tim.pk.frequency.setTargetAtTime(Tim.peakF,t,.02);Tim.pk.gain.setTargetAtTime(Tim.peak?9:0,t,.02);
}
function timStart(){
  claim('tim');ensureAudio();
  Tim.osc=ctx.createOscillator();Tim.osc.setPeriodicWave(timWave());Tim.osc.frequency.value=Tim.f0;
  Tim.pk=ctx.createBiquadFilter();Tim.pk.type='peaking';Tim.pk.Q.value=2.5;Tim.pk.frequency.value=Tim.peakF;Tim.pk.gain.value=Tim.peak?9:0;
  Tim.g=ctx.createGain();Tim.g.gain.setValueAtTime(0,ctx.currentTime);Tim.g.gain.linearRampToValueAtTime(.12,ctx.currentTime+.06);
  Tim.osc.connect(Tim.pk);Tim.pk.connect(Tim.g);Tim.g.connect(G.util);Tim.osc.start();
  Tim.on=true;busy.add('tim');$('#timPlay').setAttribute('aria-pressed','true');$('#timPlay').textContent='Stop tone';
  if(typeof syncNavStatus==='function')syncNavStatus();
}
function timStop(){
  if(!Tim.on)return;Tim.on=false;busy.delete('tim');
  const t=ctx.currentTime,o=Tim.osc,g=Tim.g;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.02);
  setTimeout(()=>{try{o.stop();o.disconnect();g.disconnect()}catch(e){}},200);
  $('#timPlay').setAttribute('aria-pressed','false');$('#timPlay').textContent='Play tone';
  if(typeof syncNavStatus==='function')syncNavStatus();
}
stoppers.set('tim',timStop);
$('#timPlay').addEventListener('click',()=>Tim.on?timStop():timStart());
$('#timPeak').addEventListener('change',e=>{Tim.peak=e.target.checked;timSync(true);timUpdate();if(typeof coursePing==='function')coursePing('tim:peak')});
$('#timPeakF').addEventListener('input',e=>{Tim.peakF=+e.target.value;timSync(true);timUpdate()});
timSync();
