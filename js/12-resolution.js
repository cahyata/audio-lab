'use strict';
/* Audio resolution page: explorer maths, frequency canvas, degrade chips and readouts.
   Every DOM and cross-file global access is guarded: this file loads before the
   section or the audio-stage constants may exist, and must never throw. */

/* ---- pure maths (shared contract) ---- */
function resMath(rate,bits){
  const r=+rate||0,b=+bits||0;
  return {nyquist:r/2,dr:6.02*b,kbps:r*b*2/1000,mbPerMin:r*b*2*60/8/1e6};
}
function resLine(rate,bits){
  const m=resMath(rate,bits),N=+(m.nyquist/1000).toFixed(3);
  let s='Captures up to '+N+' kHz.';
  if(m.nyquist>=20000&&m.nyquist<=24000)s+=' That just covers the audible band.';
  else if(m.nyquist>24000)s+=' Nothing above 20 kHz is audible.';
  else s+=' Anything above '+N+' kHz is lost; you may hear it.';
  return s+' Dynamic range about '+Math.round(m.dr)+' dB.';
}

const RES_Q=(v,a,b)=>Math.min(b,Math.max(a,v));
function resRateValue(){
  const el=typeof $==='function'?$('#resRate'):null,v=el?+el.value:44100;
  return Number.isFinite(v)&&v>0?v:44100;
}
function resBitValue(){
  const el=typeof $==='function'?$('#resBits'):null,v=el?+el.value:16;
  return Number.isFinite(v)&&v>0?v:16;
}

/* Chip lists are derived from the audio-stage constants so the two files cannot
   drift. Fallbacks keep this file usable before those constants are merged. */
const RES_FALLBACK_BITS=[12,8,6,4],RES_FALLBACK_BW=[16000,12000,8000,5000];
const RES_BW_LABEL={
  16000:'16 kHz (~32 kHz sampling)',12000:'12 kHz (~24 kHz)',
  8000:'8 kHz (~16 kHz)',5000:'5 kHz (~10 kHz)'
};
function resBitItems(){
  const steps=(typeof RES_BIT_STEPS!=='undefined'&&Array.isArray(RES_BIT_STEPS)&&RES_BIT_STEPS.length)?RES_BIT_STEPS:RES_FALLBACK_BITS;
  return [['0','Original']].concat(steps.map(b=>[String(b),b+'-bit']));
}
function resBwItems(){
  const steps=(typeof RES_BW_STEPS!=='undefined'&&Array.isArray(RES_BW_STEPS)&&RES_BW_STEPS.length)?RES_BW_STEPS:RES_FALLBACK_BW;
  return [['0','Original']].concat(steps.map(f=>[String(f),RES_BW_LABEL[f]||(f/1000+' kHz (~'+(f*2/1000)+' kHz)')]));
}

/* ---- frequency canvas: log axis, audible band, Nyquist marker ---- */
const cvRes=typeof $==='function'?$('#cvRes'):null;
if(cvRes&&!cvRes.getAttribute('aria-label')){
  cvRes.setAttribute('aria-label','Frequency range on a logarithmic axis: the audible band, the sample-rate Nyquist limit, and the region above Nyquist that cannot be captured.');
}
const drawRes=(cvRes&&typeof autoCanvas==='function')?autoCanvas(cvRes,(c,w,h)=>{
  const T=(typeof theme!=='undefined'&&theme)||{},pl=38,pr=12,top=18,bot=h-24;
  if(!T.ink||!T.line||!T.shade||!T.bg||w-pl-pr<20||bot-top<20)return;
  const LO=Math.log10(20),HI=Math.log10(100000);
  const X=f=>pl+(Math.log10(RES_Q(f,20,100000))-LO)/(HI-LO)*(w-pl-pr);
  const nyquist=resMath(resRateValue(),resBitValue()).nyquist;

  /* audible band and the region the sample rate cannot capture */
  c.fillStyle=T.shade;
  c.fillRect(X(20),top,X(20000)-X(20),bot-top);
  if(nyquist<100000){
    c.save();c.globalAlpha=.82;c.fillStyle=T.bg;
    c.fillRect(X(nyquist),top,Math.max(0,w-pr-X(nyquist)),bot-top);c.restore();
  }

  c.strokeStyle=T.line;c.lineWidth=1;c.fillStyle=T.ink2;
  c.font='500 9.5px "Azeret Mono",monospace';c.textAlign='center';c.textBaseline='top';
  [[20,'20'],[50,'50'],[100,'100'],[200,'200'],[500,'500'],[1000,'1k'],[2000,'2k'],
   [5000,'5k'],[10000,'10k'],[20000,'20k'],[50000,'50k'],[100000,'100k']].forEach(([f,l])=>{
    const x=X(f);
    c.globalAlpha=.6;c.beginPath();c.moveTo(x,top);c.lineTo(x,bot);c.stroke();c.globalAlpha=1;
    c.fillText(l,RES_Q(x,pl+12,w-pr-12),bot+5);
  });
  c.textAlign='left';c.fillStyle=T.ink2;c.font='500 9px "Azeret Mono",monospace';
  c.fillText('audible 20 Hz - 20 kHz',X(20)+5,top+5);

  /* Nyquist marker */
  const nx=RES_Q(X(nyquist),pl,w-pr);
  c.strokeStyle=T.signal||T.accent||T.ink;c.lineWidth=2;
  c.beginPath();c.moveTo(nx,top);c.lineTo(nx,bot);c.stroke();
  c.fillStyle=T.signal||T.accent||T.ink;c.font='700 10px "Azeret Mono",monospace';c.textBaseline='top';
  const right=nx>w-120;c.textAlign=right?'right':'left';
  c.fillText('Nyquist '+( +(nyquist/1000).toFixed(3) )+' kHz',nx+(right?-5:5),top+5);

  c.strokeStyle=T.line;c.lineWidth=1;c.strokeRect(pl,top,w-pl-pr,bot-top);
}):()=>{};

/* ---- wiring (only when the section exists) ---- */
const elRate=typeof $==='function'?$('#resRate'):null;
const elBits=typeof $==='function'?$('#resBits'):null;
if(elRate)elRate.addEventListener('change',()=>{if(typeof syncRes==='function')syncRes()});
if(elBits)elBits.addEventListener('change',()=>{if(typeof syncRes==='function')syncRes()});

const elBitChips=typeof $==='function'?$('#resBitChips'):null;
if(elBitChips&&typeof chipRow==='function'){
  chipRow(elBitChips,resBitItems(),k=>{
    if(typeof engage==='function')engage('res');
    if(typeof P!=='undefined'&&P)P.res=Object.assign({},P.res||{bits:0,bw:0},{bits:+k});
    if(typeof commit==='function')commit();
    if(typeof syncRes==='function')syncRes();
  });
}
const elBwChips=typeof $==='function'?$('#resBwChips'):null;
if(elBwChips&&typeof chipRow==='function'){
  chipRow(elBwChips,resBwItems(),k=>{
    if(typeof engage==='function')engage('res');
    if(typeof P!=='undefined'&&P)P.res=Object.assign({},P.res||{bits:0,bw:0},{bw:+k});
    if(typeof commit==='function')commit();
    if(typeof syncRes==='function')syncRes();
  });
}

function syncRes(){
  if(typeof $!=='function'||!$('#cvRes'))return;
  const rate=resRateValue(),bits=resBitValue(),m=resMath(rate,bits),N=+(m.nyquist/1000).toFixed(3);
  const set=(id,txt)=>{const el=$('#'+id);if(el)el.textContent=txt};
  set('resNyq',N+' kHz');
  set('resDr',Math.round(m.dr)+' dB');
  set('resKbps',(+m.kbps.toFixed(1))+' kb/s');
  set('resMb',(+m.mbPerMin.toFixed(2))+' MB/min');
  set('resLine',resLine(rate,bits));

  const own=(typeof P!=='undefined'&&P&&P.owner==='res'),rv=(typeof P!=='undefined'&&P&&P.res)||{bits:0,bw:0};
  if(typeof markChip==='function'){
    const bc=$('#resBitChips');if(bc)markChip(bc,String(own?rv.bits:0));
    const wc=$('#resBwChips');if(wc)markChip(wc,String(own?rv.bw:0));
  }
  syncResStatus();
  drawRes();
}
/* the audio context appears later than the chip click (the track loads first), so the status line
   also refreshes on a slow timer while this page is the visible one */
function syncResStatus(){
  const status=typeof $==='function'?$('#resStatus'):null;
  if(!status)return;
  let hz=0;
  try{if(typeof ctx!=='undefined'&&ctx&&typeof ctx.sampleRate==='number')hz=ctx.sampleRate}catch(e){}
  const txt=hz?('Your device is running at '+hz.toLocaleString('en-US')+' Hz'):"Start playback to see your device's sample rate";
  if(status.textContent!==txt)status.textContent=txt;
}
setInterval(()=>{const s=typeof $==='function'?$('#resolution'):null;if(s&&s.classList.contains('ws-on'))syncResStatus()},1000);
syncRes();
