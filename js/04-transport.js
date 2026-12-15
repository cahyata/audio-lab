'use strict';
/* ================= transport ================= */
const tPlay=$('#tPlay'),heroPlay=$('#heroPlay'),tBypass=$('#tBypass'),tBypassTxt=$('#tBypassTxt');
const srcBtn=$('#tSrcBtn'),srcMenu=$('#tSrcMenu'),tpBar=$('#transportBar');
let audioErrMsg='';

function togglePlay(){
  if(playing())stopTrack();
  else{audioErrMsg='';startTrack()}
}
function toggleBypass(){
  if(!P.owner)return;
  P.bypass=!P.bypass;
  applyParams();
  syncTransport();
  if(playing()){
    if(typeof startPlotLoop==='function')startPlotLoop();
  }else{
    if(typeof requestPlotDraw==='function')requestPlotDraw();
  }
}

tPlay.addEventListener('click',togglePlay);
heroPlay.addEventListener('click',togglePlay);
tBypass.addEventListener('click',toggleBypass);
$('#tVol').addEventListener('input',e=>{P.vol=e.target.value/100;$('#tVolO').textContent=e.target.value+'%';applyParams()});
$$('[data-mute]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.mute;P.mute[k]=!P.mute[k];b.setAttribute('aria-pressed',String(!P.mute[k]));applyParams();syncTransport()}));
$('#tReset').addEventListener('click',()=>{audioErrMsg='';resetAll()});

function syncTransport(){
  const on=playing(),src=uiSource();
  tPlay.setAttribute('aria-pressed',String(on));
  tPlay.textContent=on?'Pause':'Play';
  heroPlay.setAttribute('aria-pressed',String(on));
  heroPlay.textContent=on?'Pause track':'Play track';
  $$('.lab-play').forEach(b=>{b.setAttribute('aria-pressed',String(on));b.textContent=on?'Pause track':'Play track'});

  const vPct=Math.round(P.vol*100);
  if(+$('#tVol').value!==vPct)$('#tVol').value=vPct;
  $('#tVolO').textContent=vPct+'%';

  const hasOwner=!!P.owner,byp=hasOwner&&!!P.bypass;
  tBypass.disabled=!hasOwner;
  tBypass.setAttribute('aria-pressed',String(byp));
  tBypassTxt.textContent=!hasOwner?'Flat':byp?'Original (Bypass)':'Effect active';

  const qAb=$('#quizAbBtn');
  if(qAb){
    const qOn=byp&&P.owner==='quiz';
    qAb.setAttribute('aria-pressed',String(qOn));
    qAb.textContent=qOn?'Back to Mystery EQ (key B)':'Compare Flat (key B)';
  }

  const dot=$('#tDot');
  dot.classList.toggle('on',on&&!byp);
  dot.classList.toggle('byp',byp);

  let modeLabel=hasOwner?MODES[P.owner]:'';
  if(P.owner==='eq'&&typeof matchTerm==='function'&&typeof TERMS!=='undefined'){
    const mk=matchTerm();
    modeLabel=mk?TERMS[mk].name:'Custom EQ';
  }else if(P.owner==='bias'){
    modeLabel='Loudness bias ('+(P.bias>0?'+':'')+P.bias+' dB)';
  }else if(P.owner==='res'&&P.res){
    const parts=[];
    if(P.res.bits)parts.push(P.res.bits+'-bit');
    if(P.res.bw)parts.push((P.res.bw/1000)+' kHz band');
    modeLabel='Audio resolution'+(parts.length?' ('+parts.join(', ')+')':'');
  }else if(P.owner==='quiz'){
    modeLabel=(typeof Quiz!=='undefined'&&Quiz.answered&&typeof TERMS!=='undefined'&&TERMS[Quiz.target])
      ?'Ear training quiz · '+TERMS[Quiz.target].name
      :'Ear training quiz (mystery EQ)';
  }
  let m=hasOwner?'Active: <b>'+modeLabel+'</b>':'Neutral (Flat)';
  if(byp)m='A: original · comparing with <b>'+modeLabel+'</b>';
  if(Real.pending)m='Loading demo track...';
  const modeEl=$('#tMode');
  if(audioErrMsg&&!Real.pending){
    modeEl.textContent=audioErrMsg;
    modeEl.classList.add('is-err');
  }else{
    modeEl.classList.remove('is-err');
    modeEl.innerHTML=m;
  }

  const anyMute=Object.values(P.mute).some(Boolean);
  $('#tReset').disabled=!hasOwner&&!anyMute;

  $('#muteBox').hidden=src!=='synth';
  $$('[data-mute]').forEach(b=>{
    b.disabled=src!=='synth';
    b.setAttribute('aria-pressed',String(!P.mute[b.dataset.mute]));
  });
  $('#seekBox').hidden=src==='synth'||(src==='real'&&!Real.buf);
  if(typeof homeSync==='function')homeSync();
  if(typeof tonSync==='function')tonSync();
  if(typeof techSync==='function')techSync();

  const lbl=src==='user'?(Song.name?Song.name.slice(0,18):'Your track'):src==='real'?'Built-in track':(P.owner==='stage'?'Synth (Stage Lab)':'Synth');
  $('#tSrcLbl').textContent=lbl;

  const optReal=$('#srcOptReal'),optSynth=$('#srcOptSynth'),optUser=$('#srcOptUser');
  optReal.disabled=Real.state==='err';
  $('small',optReal).textContent=Real.state==='err'?'Built-in track file not found':'Dazie Mae — Two-Timing Lady';
  $('#srcUserTitle').textContent=Song.buf?Song.name.slice(0,26):'Your track (local)';
  $('#srcUserSub').textContent=Song.buf?'Click to use this track':'MP3, WAV, M4A — played locally in browser';
  [[optReal,'real'],[optSynth,'synth'],[optUser,'user']].forEach(([el,k])=>el.setAttribute('aria-checked',String(src===k)));

  applyParams();
  if(on&&typeof coursePing==='function')coursePing('play');
  if(typeof syncNavStatus==='function')syncNavStatus();
  if(typeof sizes==='function')sizes();
  if(on){
    if(typeof startPlotLoop==='function')startPlotLoop();
  }else{
    if(typeof requestPlotDraw==='function')requestPlotDraw();
  }
}

/* play/pause button inside each track-driven lab */
['#plotEq','#stageMap','#encFig','#plotXo','#cvIso','#plotQuiz'].forEach(id=>{
  const el=$(id);if(!el)return;
  const lab=el.closest('.lab'),b=document.createElement('button');
  b.className='btn primary lab-play';b.style.justifySelf='start';b.setAttribute('aria-pressed','false');b.textContent='Play track';
  b.addEventListener('click',id==='#stageMap'?()=>{playing()?stopTrack():engage('stage')}:id==='#cvIso'?()=>{playing()&&P.owner==='bias'?stopTrack():engage('bias')}:id==='#plotQuiz'?()=>{if(playing()&&P.owner==='quiz')stopTrack();else if(typeof quizPlay==='function')quizPlay();else togglePlay()}:togglePlay);
  const t=$(':scope > .lab-t',lab);lab.insertBefore(b,t?t.nextSibling:lab.firstChild);
});

function useSong(v){
  const was=playing();stopTrack();Song.use=v;
  if(v)Song.forceSynth=false;
  if(was||v)startTrack();else syncTransport();
}

function closeSrcMenu(){
  if(srcMenu.hidden)return;
  srcMenu.hidden=true;
  srcBtn.setAttribute('aria-expanded','false');
}
srcBtn.addEventListener('click',e=>{
  e.stopPropagation();
  const open=srcMenu.hidden;
  srcMenu.hidden=!open;
  srcBtn.setAttribute('aria-expanded',String(open));
  if(open){
    const checked=$('[role="menuitemradio"][aria-checked="true"]:not([disabled])',srcMenu)||$('button:not([disabled])',srcMenu);
    if(checked)checked.focus();
  }
});
srcMenu.addEventListener('keydown',e=>{
  const items=$$('button:not([disabled])',srcMenu);
  if(!items.length)return;
  const i=items.indexOf(document.activeElement);
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault();
    const next=e.key==='ArrowDown'?(i+1)%items.length:(i-1+items.length)%items.length;
    items[next].focus();
  }else if(e.key==='Home'){
    e.preventDefault();items[0].focus();
  }else if(e.key==='End'){
    e.preventDefault();items[items.length-1].focus();
  }else if(e.key==='Tab'){
    closeSrcMenu();
  }else if(e.key==='Escape'){
    e.preventDefault();e.stopPropagation();closeSrcMenu();srcBtn.focus();
  }
});
document.addEventListener('click',e=>{
  if(!srcMenu.hidden&&!e.target.closest('.src-wrap'))closeSrcMenu();
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!srcMenu.hidden){closeSrcMenu();srcBtn.focus()}
});

$$('.src-opt',srcMenu).forEach(btn=>btn.addEventListener('click',()=>{
  const s=btn.dataset.src;
  audioErrMsg='';
  closeSrcMenu();
  if(s==='real'){
    if(Real.state==='err')return;
    const was=playing();stopTrack();Song.use=false;Song.forceSynth=false;loadReal();
    if(was)startTrack();else syncTransport();
  }else if(s==='synth'){
    const was=playing();stopTrack();Song.use=false;Song.forceSynth=true;
    if(was)startTrack();else syncTransport();
  }else if(s==='user'){
    if(Song.buf){Song.forceSynth=false;useSong(true)}
    else $('#tFile').click();
  }
}));
$('#tSongPick').addEventListener('click',()=>{closeSrcMenu();$('#tFile').click()});

async function loadUserAudio(f){
  if(!f)return;
  audioErrMsg='';
  try{
    ensureAudio();
    Song.buf=await ctx.decodeAudioData(await f.arrayBuffer());
    Song.name=f.name;Song.forceSynth=false;
    useSong(true);
    if(typeof coursePing==='function')coursePing('source:custom');
  }catch(err){
    audioErrMsg='Could not read file. Try another MP3, WAV, or M4A file.';
    if(typeof showToast==='function')showToast(audioErrMsg,{isError:true});
    syncTransport();
  }
}
$('#tFile').addEventListener('change',async e=>{
  const f=e.target.files[0];
  await loadUserAudio(f);
  e.target.value='';
});

/* drag-and-drop audio file onto transport bar */
tpBar.addEventListener('dragover',e=>{
  if(e.dataTransfer&&[...e.dataTransfer.types].includes('Files')){e.preventDefault();tpBar.classList.add('dragover')}
});
tpBar.addEventListener('dragleave',e=>{
  if(!tpBar.contains(e.relatedTarget))tpBar.classList.remove('dragover');
});
tpBar.addEventListener('drop',async e=>{
  tpBar.classList.remove('dragover');
  const f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];
  if(!f)return;
  e.preventDefault();
  await loadUserAudio(f);
});

/* collapsible transport drawer on narrow screens */
$('#tExpand').addEventListener('click',()=>{
  const open=tpBar.classList.toggle('tp-open');
  $('#tExpand').setAttribute('aria-expanded',String(open));
  if(typeof sizes==='function')sizes();
});

const wake=()=>{if(ctx&&ctx.state!=='running'&&ctx.state!=='closed')ctx.resume().catch(()=>{})};
document.addEventListener('pointerdown',wake,true);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&playing())wake()});

/* built-in recording: fetched on first need; falls back to synth if unavailable */
const SONG_URL='Dazie%20Mae%20-%20Two-Timing%20Lady.mp3';
async function loadReal(){
  if(Real.state!=='idle')return;
  Real.state='loading';
  try{
    const r=await fetch(SONG_URL);if(!r.ok)throw new Error('http '+r.status);
    Real.buf=await new OfflineAudioContext(2,1,44100).decodeAudioData(await r.arrayBuffer());Real.state='ok';
  }catch(e){Real.state='err';$$('.song-credit').forEach(el=>el.hidden=true)}
  if(Real.pending){Real.pending=false;if(!playing())startTrack()}
  syncTransport();
}
/* the file ships with the site, so show its credit before it is fetched */
$$('.song-credit').forEach(el=>el.hidden=false);

const warmReal=e=>{
  if(Real.state!=='idle'||!wantsReal())return;
  if(navigator.connection&&navigator.connection.saveData)return;
  if(e.target&&e.target.closest&&e.target.closest('#tPlay,#heroPlay,.lab-play,#homeTerms .chip'))loadReal();
};
['pointerover','focusin','touchstart'].forEach(ev=>document.addEventListener(ev,warmReal,{passive:true,capture:true}));

/* track position: drag to seek; pause/resume continues from last position */
const seek=$('#tSeek');let seeking=false;
const songBuf=()=>{const s=pickSource();return s==='user'?Song.buf:s==='real'?Real.buf:null};
function songPos(buf){const o=offs.get(buf)||0;return Song.on&&Song.cur===buf?(o+ctx.currentTime-Song.t0)%buf.duration:o}
function songSeek(frac){
  const buf=songBuf();if(!buf)return;
  const was=Song.on;if(was)songStop();
  offs.set(buf,clamp(frac,0,.999)*buf.duration);
  if(was)startTrack();
}
['pointerdown','keydown'].forEach(ev=>seek.addEventListener(ev,()=>{seeking=true}));
seek.addEventListener('change',()=>{songSeek(+seek.value/1000);seeking=false});
setInterval(()=>{
  const buf=songBuf();if(!buf||$('#seekBox').hidden||seeking)return;
  const p=songPos(buf);seek.value=Math.round(p/buf.duration*1000);
  $('#tTime').textContent=fmtTime(p)+' / '+fmtTime(buf.duration);
},300);

/* transport meter: eight band levels read from the master analyser (after the limiter) */
const METER_EDGES=[20,60,250,500,2000,4000,6000,10000,20000];
const meter={lvl:new Float32Array(8),buf:null,last:0,idleDrawn:false};
function drawMeter(ts){
  requestAnimationFrame(drawMeter);
  const cv=$('#tMeter');
  if(!cv||document.hidden||ts-meter.last<33)return;
  meter.last=ts;
  const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
  const live=!!(G&&ctx&&ctx.state==='running');
  cv.classList.toggle('idle',!live);
  if(!live&&meter.idleDrawn)return;
  const dpr=window.devicePixelRatio||1;
  if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
  const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
  let any=false;
  if(live){
    const an=G.an,n=an.frequencyBinCount,hz=ctx.sampleRate/2/n;
    if(!meter.buf||meter.buf.length!==n)meter.buf=new Float32Array(n);
    an.getFloatFrequencyData(meter.buf);
    for(let b=0;b<8;b++){
      const i0=Math.max(1,Math.floor(METER_EDGES[b]/hz)),i1=Math.min(n-1,Math.ceil(METER_EDGES[b+1]/hz));
      let pk=-Infinity;for(let i=i0;i<=i1;i++)if(meter.buf[i]>pk)pk=meter.buf[i];
      const v=clamp((pk+96)/66,0,1);
      meter.lvl[b]=v>meter.lvl[b]?v:meter.lvl[b]*0.86;
      if(meter.lvl[b]>.02)any=true;
    }
  }else meter.lvl.fill(0);
  const gap=2,bw=(w-gap*7)/8,bands=theme.bands||[];
  for(let b=0;b<8;b++){
    const x=b*(bw+gap);
    c.fillStyle=theme.line||'#ccc';c.fillRect(x,h-2,bw,2);
    const bh=Math.round(meter.lvl[b]*(h-3));
    if(bh>0){c.fillStyle=bands[b]||theme.ink2;c.fillRect(x,h-2-bh,bw,bh)}
  }
  meter.idleDrawn=!live||!any;
}
requestAnimationFrame(drawMeter);
redrawers.push(()=>{meter.idleDrawn=false});
