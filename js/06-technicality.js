'use strict';
/* ================= PUNCH ================= */
const KP={click:.85,f:55,decay:.14};
const KPRE={
  punchy:['Punchy',{click:.85,f:55,decay:.14}],
  boomy:['Boomy',{click:.25,f:45,decay:.55}],
  soft:['Soft, slow attack',{click:0,f:60,decay:.3}],
  tight:['Thin & tight',{click:.7,f:95,decay:.08}]
};
chipRow($('#kickPresets'),Object.entries(KPRE).map(([k,v])=>[k,v[0]]),k=>{Object.assign(KP,KPRE[k][1]);kSync();if(typeof coursePing==='function')coursePing('kick:preset')});
let kBuf=null,kPending=false;
function kRender(){
  if(kPending)return;kPending=true;
  requestAnimationFrame(async()=>{
    kPending=false;
    try{
      const sr=44100,oc=new OfflineAudioContext(1,Math.floor(sr*.8),sr),o=oc.createGain();o.connect(oc.destination);
      kickVoice(oc,o,.01,{f:KP.f,decay:KP.decay,click:KP.click},1);
      kBuf=(await oc.startRendering()).getChannelData(0);drawKick();
    }catch(e){}
  });
}
const drawKick=autoCanvas($('#cvKick'),(c,w,h)=>{
  const T=theme,pl=8,pr=8,mid=h/2-6;
  c.strokeStyle=T.line;c.lineWidth=1;c.fillStyle=T.ink2;c.font='500 9.5px "Azeret Mono",monospace';c.textAlign='center';
  const gap=(w-pl-pr)*100/800,every=gap<34?2:1;for(let ms=0,i=0;ms<=800;ms+=100,i++){const x=pl+ms/800*(w-pl-pr);c.globalAlpha=.7;c.beginPath();c.moveTo(x,6);c.lineTo(x,h-18);c.stroke();c.globalAlpha=1;if(ms===800){c.textAlign='right';c.fillText(ms+' ms',w-pr,h-5);c.textAlign='center'}else if(i%every===0&&x+c.measureText(String(ms)).width/2<w-pr-c.measureText(800+' ms').width-6)c.fillText(String(ms),clamp(x,10,w-22),h-5)}
  const x1=pl+.01/.8*(w-pl-pr),x2=pl+.03/.8*(w-pl-pr);
  c.fillStyle=T.signalSoft;c.fillRect(x1,6,x2-x1,h-24);c.fillStyle=T.signal;c.textAlign='left';c.fillText('attack',x2+3,16);
  if(!kBuf)return;
  c.fillStyle=T.accent;
  const n=kBuf.length;c.beginPath();
  const cols=Math.floor(w-pl-pr);
  const top=[],bot=[];
  for(let x=0;x<cols;x++){const a=Math.floor(x/cols*n),b=Math.floor((x+1)/cols*n);let mn=0,mx=0;for(let i=a;i<b;i++){const v=kBuf[i];if(v<mn)mn=v;if(v>mx)mx=v}top.push(mid-mx*(mid-10));bot.push(mid-mn*(mid-10))}
  top.forEach((y,x)=>x?c.lineTo(pl+x,y):c.moveTo(pl,y));
  for(let x=cols-1;x>=0;x--)c.lineTo(pl+x,bot[x]);
  c.closePath();c.fill();
});
function kSync(){
  $('#kClick').value=Math.round(KP.click*100);$('#kF').value=KP.f;$('#kD').value=Math.round(KP.decay*1000);
  $('#kClickO').textContent=Math.round(KP.click*100)+'%';$('#kFO').textContent=KP.f+' Hz';$('#kDO').textContent=Math.round(KP.decay*1000)+' ms';
  const k=Object.keys(KPRE).find(k=>{const v=KPRE[k][1];return Math.abs(v.click-KP.click)<.005&&v.f===KP.f&&Math.abs(v.decay-KP.decay)<.0005});
  markChip($('#kickPresets'),k||'');kRender();
}
$('#kClick').addEventListener('input',e=>{KP.click=e.target.value/100;kSync()});
$('#kF').addEventListener('input',e=>{KP.f=+e.target.value;kSync()});
$('#kD').addEventListener('input',e=>{KP.decay=e.target.value/1000;kSync()});
function flashHit(el){
  if(!el)return;
  const prev=el._hitTimer;if(prev)clearTimeout(prev);
  el.classList.add('is-hit');
  el._hitTimer=setTimeout(()=>{el.classList.remove('is-hit');el._hitTimer=null},600);
}
$('#kickHit').addEventListener('click',()=>{flashHit($('#kickHit'));claim('kick');ensureAudio();kickVoice(ctx,G.util,ctx.currentTime+.02,KP,.9);busy.add('kickhit');setTimeout(()=>busy.delete('kickhit'),900)});
const kLoop=new Sched(60/96/4,(i,t,D)=>{
  const s=i%16;
  if(s===0||s===6||s===8)kickVoice(ctx,D.kick,t,KP,.9);
  if(s===4||s===12)hitSnare(ctx,D.snare,t,.4);
  if(s%2===0)hitHat(ctx,D.hat,t,.04,.12);
},'util','kloop');
function kLoopStop(){if(kLoop.on){kLoop.stop();$('#kickLoop').setAttribute('aria-pressed','false');$('#kickLoop').textContent='Play drum groove';if(typeof syncNavStatus==='function')syncNavStatus()}}
stoppers.set('kloop',kLoopStop);
$('#kickLoop').addEventListener('click',()=>{if(kLoop.on){kLoopStop();return}claim('kloop');kLoop.start();$('#kickLoop').setAttribute('aria-pressed','true');$('#kickLoop').textContent='Stop drum groove';if(typeof syncNavStatus==='function')syncNavStatus()});
kSync();

/* ---- transient lab: three consecutive notes (attack and decay) ---- */
const TR={a:1,d:200,r:0};
const TRPRE={
  ideal:['Sharp, balanced decay',{a:1,d:200,r:0},'Each note starts cleanly and remains distinct. Sounds natural.'],
  blunt:['Blunt attack',{a:25,d:200,r:0},'Notes sound blunted. Plucked strings feel dulled and percussion hits like a pillow.'],
  long:['Decay too long',{a:1,d:650,r:0},'Notes smear into each other and separation collapses. Sounds muddy and congested.'],
  short:['Decay too short',{a:1,d:40,r:0},'Very defined yet unnatural. Notes vanish before fully blooming—hollow or plastic feel.'],
  ring:['Ringing decay',{a:1,d:350,r:70},'Modulated, pulsing decay makes the tone sound metallic.']
};
const TR_NOTES=[329.63,392,493.88],TR_GAP=.14;
function trVoice(c,out,t,p,f){
  const a=Math.max(.0005,p.a/1000),d=p.d/1000;
  const o=c.createOscillator();o.type='triangle';o.frequency.value=f;
  const o2=c.createOscillator();o2.type='sine';o2.frequency.value=f*2;
  const g2=c.createGain();g2.gain.value=.25;
  const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.45,t+a);g.gain.exponentialRampToValueAtTime(.001,t+a+d);
  o.connect(g);o2.connect(g2);g2.connect(g);
  let node=g;const end=t+a+d+.05;
  if(p.r>0){
    const depth=p.r/100*.5,m=c.createGain();m.gain.value=1-depth;
    const lfo=c.createOscillator(),ld=c.createGain();lfo.frequency.value=38;ld.gain.value=depth;
    lfo.connect(ld);ld.connect(m.gain);lfo.start(t);lfo.stop(end);g.connect(m);node=m;
  }
  node.connect(out);o.start(t);o2.start(t);o.stop(end);o2.stop(end);
}
function trTrio(c,out,t){TR_NOTES.forEach((f,i)=>trVoice(c,out,t+i*TR_GAP,TR,f))}
chipRow($('#trPresets'),Object.entries(TRPRE).map(([k,v])=>[k,v[0]]),k=>{Object.assign(TR,TRPRE[k][1]);trSync();if(typeof coursePing==='function'){coursePing('tr:'+k);if(k==='blunt'||k==='long')coursePing('tr:blunt_long');if(k==='short'||k==='ring')coursePing('tr:short_ring')}});
let trBuf=null,trPending=false;
function trRender(){
  if(trPending)return;trPending=true;
  requestAnimationFrame(async()=>{
    trPending=false;
    try{
      const sr=44100,oc=new OfflineAudioContext(1,Math.floor(sr*1.5),sr),o=oc.createGain();o.connect(oc.destination);
      trTrio(oc,o,.02);trBuf=(await oc.startRendering()).getChannelData(0);drawTr();
    }catch(e){}
  });
}
const drawTr=autoCanvas($('#cvTr'),(c,w,h)=>{
  const T=theme,pl=8,pr=8,mid=h/2-6;
  c.strokeStyle=T.line;c.lineWidth=1;c.fillStyle=T.ink2;c.font='500 9.5px "Azeret Mono",monospace';c.textAlign='center';
  const gap=(w-pl-pr)*250/1500,every=gap<34?2:1;for(let ms=0,i=0;ms<=1500;ms+=250,i++){const x=pl+ms/1500*(w-pl-pr);c.globalAlpha=.7;c.beginPath();c.moveTo(x,6);c.lineTo(x,h-18);c.stroke();c.globalAlpha=1;if(ms===1500){c.textAlign='right';c.fillText(ms+' ms',w-pr,h-5);c.textAlign='center'}else if(i%every===0&&x+c.measureText(String(ms)).width/2<w-pr-c.measureText(1500+' ms').width-6)c.fillText(String(ms),clamp(x,10,w-22),h-5)}
  TR_NOTES.forEach((_,i)=>{const x=pl+(.02+i*TR_GAP)/1.5*(w-pl-pr);c.fillStyle=T.signal;c.fillRect(x-1,6,2,10)});
  if(!trBuf)return;
  const n=trBuf.length,cols=Math.floor(w-pl-pr),top=[],bot=[];
  for(let x=0;x<cols;x++){const a=Math.floor(x/cols*n),b=Math.floor((x+1)/cols*n);let mn=0,mx=0;for(let i=a;i<b;i++){const v=trBuf[i];if(v<mn)mn=v;if(v>mx)mx=v}top.push(mid-mx*(mid-10)*1.8);bot.push(mid-mn*(mid-10)*1.8)}
  c.fillStyle=T.accent;c.beginPath();
  top.forEach((y,x)=>x?c.lineTo(pl+x,y):c.moveTo(pl,y));
  for(let x=cols-1;x>=0;x--)c.lineTo(pl+x,bot[x]);
  c.closePath();c.fill();
});
function trSync(){
  $('#trA').value=TR.a;$('#trD').value=TR.d;$('#trR').value=TR.r;
  $('#trAO').textContent=TR.a+' ms';$('#trDO').textContent=TR.d+' ms';$('#trRO').textContent=TR.r+'%';
  const k=Object.keys(TRPRE).find(k=>{const v=TRPRE[k][1];return v.a===TR.a&&v.d===TR.d&&v.r===TR.r});
  markChip($('#trPresets'),k||'');
  $('#trNote').textContent=k?TRPRE[k][2]:'Adjust attack and decay yourself, then listen whether each note stays cleanly separated.';
  trRender();
}
$('#trA').addEventListener('input',e=>{TR.a=+e.target.value;trSync()});
$('#trD').addEventListener('input',e=>{TR.d=+e.target.value;trSync()});
$('#trR').addEventListener('input',e=>{TR.r=+e.target.value;trSync()});
$('#trPlay').addEventListener('click',()=>{flashHit($('#trPlay'));claim('tr');ensureAudio();trTrio(ctx,G.util,ctx.currentTime+.03);busy.add('trhit');setTimeout(()=>busy.delete('trhit'),2200)});
const trLoop=new Sched(TR_GAP,(i,t,D)=>{const s=i%12;if(s<3)trVoice(ctx,D.kick,t,TR,TR_NOTES[s])},'util','trloop');
function trLoopStop(){if(trLoop.on){trLoop.stop();$('#trLoop').setAttribute('aria-pressed','false');$('#trLoop').textContent='Repeat';if(typeof syncNavStatus==='function')syncNavStatus()}}
stoppers.set('trloop',trLoopStop);
$('#trLoop').addEventListener('click',()=>{if(trLoop.on){trLoopStop();return}claim('trloop');trLoop.start();$('#trLoop').setAttribute('aria-pressed','true');$('#trLoop').textContent='Stop repeat';if(typeof syncNavStatus==='function')syncNavStatus()});
trSync();

/* punch lab segmented tabs */
$$('#punchTabs [data-ptab]').forEach(btn=>btn.addEventListener('click',()=>{
  const tab=btn.dataset.ptab;
  const fresh=btn.getAttribute('aria-selected')!=='true';
  $$('#punchTabs [data-ptab]').forEach(b=>b.setAttribute('aria-selected',String(b===btn)));
  $('#labKick').classList.toggle('tab-hidden',tab!=='kick');
  $('#labTr').classList.toggle('tab-hidden',tab!=='tr');
  if(fresh)['labKick','labTr'].forEach(id=>tabReveal($('#'+id)));
  if(typeof syncTablistRoving==='function')syncTablistRoving($('#punchTabs'));
  if(typeof refreshPlots==='function')refreshPlots();
}));
if(typeof bindTablist==='function')bindTablist($('#punchTabs'),btn=>btn.click());

/* ================= SOUNDSTAGE ================= */
const SPRE={
  head:['In-head',{w:.2,d:0,s:.8}],
  nat:['Natural',{w:.7,d:.25,s:1}],
  hall:['Wide concert',{w:1,d:.8,s:1}],
  mess:['Wide but messy',{w:1,d:.5,s:0}],
  mono:['Mono',{w:0,d:0,s:.5}]
};
chipRow($('#stagePresets'),Object.entries(SPRE).map(([k,v])=>[k,v[0]]),k=>{engage('stage');const v=SPRE[k][1];P.width=v.w;P.depth=v.d;P.sep=v.s;commit();if(typeof coursePing==='function')coursePing('stage:'+k)});
[['stW','width'],['stD','depth'],['stS','sep']].forEach(([id,key])=>$('#'+id).addEventListener('input',e=>{engage('stage');P[key]=e.target.value/100;commit();if(key==='sep'&&typeof coursePing==='function')coursePing('stage:sep')}));
const SRC=[['Vocals','vox',0,.5,'vox'],['Kick','kick',0,.78,'drums'],['Snare','snare',.18,.7,'drums'],['Hat','hat',.6,.62,'drums'],['Bass','bass',-.12,.9,'bass'],['Pad L','padL',-1,.5,'pad'],['Pad R','padR',1,.5,'pad']];
/* label sides for the clustered centre sources, so names never sit on a neighbour */
const LBL={vox:'text-anchor="middle" y="22"',kick:'text-anchor="end" x="-12" y="4"',snare:'text-anchor="start" x="12" y="4"'};
const stageSvg=$('#stageMap');
(function(){
  let h='<ellipse cx="200" cy="232" rx="16" ry="13" fill="var(--panel2)" stroke="var(--ink)" stroke-width="1.6"/><rect x="180" y="226" width="5" height="12" rx="2" fill="var(--ink)"/><rect x="215" y="226" width="5" height="12" rx="2" fill="var(--ink)"/>';
  h+='<path d="M200 214 L200 214" stroke="var(--ink)"/><text x="200" y="22" text-anchor="middle" class="sv-t">front</text>';
  [70,120,170].forEach(r=>{h+='<path d="M'+(200-r*1.35)+' 232 A'+r*1.35+' '+r+' 0 0 1 '+(200+r*1.35)+' 232" fill="none" stroke="var(--line)" stroke-width="1" stroke-dasharray="3 5"/>'});
  SRC.forEach(s=>{h+='<g id="sg-'+s[1]+'" data-mute-grp="'+s[4]+'" tabindex="0" role="button" aria-label="Toggle '+s[0]+' mute"><circle class="hit" r="22" fill="transparent"/><circle class="halo" r="8" fill="var(--panel2)"/><circle class="dot" r="7" fill="var(--ink)"/><text class="lbl" '+(LBL[s[1]]||'text-anchor="middle" y="-13"')+' fill="var(--ink)" style="font:600 10px var(--font-ui)">'+s[0]+'</text></g>'});
  stageSvg.innerHTML=h;
})();
function toggleStageGrp(grp){
  if(!grp)return;
  P.mute[grp]=!P.mute[grp];
  engage('stage');
  commit();
}
stageSvg.addEventListener('click',e=>{
  const g=e.target.closest('g[data-mute-grp]');
  if(g)toggleStageGrp(g.dataset.muteGrp);
});
stageSvg.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key===' '){
    const g=e.target.closest('g[data-mute-grp]');
    if(g){e.preventDefault();toggleStageGrp(g.dataset.muteGrp)}
  }
});
function syncStage(){
  $('#stW').value=Math.round(P.width*100);$('#stD').value=Math.round(P.depth*100);$('#stS').value=Math.round(P.sep*100);
  $('#stWO').textContent=Math.round(P.width*100)+'%';$('#stDO').textContent=Math.round(P.depth*100)+'%';$('#stSO').textContent=Math.round(P.sep*100)+'%';
  const k=Object.keys(SPRE).find(k=>{const v=SPRE[k][1];return Math.abs(v.w-P.width)<.005&&Math.abs(v.d-P.depth)<.005&&Math.abs(v.s-P.sep)<.005});
  markChip($('#stagePresets'),P.owner==='stage'||!P.owner?k:'');
  const st=stageEff();
  SRC.forEach(s=>{
    const g=$('#sg-'+s[1]);
    const muted=!!P.mute[s[4]];
    g.classList.toggle('muted',muted);
    g.setAttribute('aria-pressed',String(muted));
    g.setAttribute('aria-label',s[0]+(muted?' (muted, press to unmute)':' (active, press to mute)'));
    $('.lbl',g).textContent=muted?s[0]+' ×':s[0];
    $('.lbl',g).style.opacity=st.spread<.3&&s[1]!=='vox'&&s[1]!=='bass'?'0':'';
    const x=200+clamp(s[2]*st.spread,-1,1)*170,y=196-s[3]*95-st.depth*52;
    g.setAttribute('transform','translate('+x.toFixed(1)+' '+y.toFixed(1)+')');
    $('.halo',g).setAttribute('r',(8+(1-P.sep)*18).toFixed(1));
    $('.dot',g).setAttribute('opacity',(muted?.25:0.55+0.45*P.sep).toFixed(2));
  });
}

/* ================= OPEN / CLOSED / ANC ================= */
$$('#encModes .chip').forEach(b=>b.addEventListener('click',()=>{engage('enc');P.enc=b.dataset.enc;if(P.noise===0)P.noise=.5;commit();if(typeof coursePing==='function'){coursePing('enc:switch');coursePing('enc:'+b.dataset.enc)}}));
$('#encNoise').addEventListener('input',e=>{engage('enc');P.noise=e.target.value/100;commit()});
function syncEnc(){
  const e=ENC[P.enc]||ENC.none;
  $$('#encModes .chip').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.enc===P.enc)));
  $('#encFig').dataset.enc=P.enc;
  $('#encNoise').value=Math.round(P.noise*100);$('#encNoiseO').textContent=Math.round(P.noise*100)+'%';
  $('#roIso').textContent=P.enc==='anc'?'-28 dB (seal + ANC)':'-'+Math.round(-20*Math.log10(e.leak))+' dB';
  $('#roBass').textContent=(e.bass>0?'+':'')+String(e.bass)+' dB';
  $('#roW').textContent=Math.round(clamp(P.width*e.w,0,1.25)*100)+'%';
  $('#roLeak').textContent=P.enc==='open'?'High':(P.enc==='closed'||P.enc==='anc')?'Low':'Medium';
}

/* ================= DRIVERS ================= */
const L=(x,y,t)=>'<text x="'+x+'" y="'+y+'" class="sv-t">'+t+'</text>';
const DRV={
  dd:{name:'Dynamic (DD)',
    svg:'<svg viewBox="0 0 340 180" role="img" aria-label="Dynamic driver cross-section"><path class="sv-acc" d="M50 70 Q150 10 250 70 L250 78 L50 78 Z"/><rect class="sv-fill" x="128" y="78" width="44" height="26"/><path class="sv-line" d="M128 84 H172 M128 90 H172 M128 96 H172"/><rect class="sv-fill" x="80" y="104" width="140" height="48"/><rect x="140" y="104" width="20" height="48" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/><path class="sv-sig" d="M150 34 V18 M144 24 L150 17 L156 24"/>'+L(262,52,'diaphragm')+L(180,96,'voice coil')+L(228,132,'magnet')+'</svg>',
    how:'<b>A voice coil moves inside a magnetic field to drive a dome diaphragm</b>—essentially a miniature loudspeaker.',
    plus:'Deep, authoritative bass slam, natural decay, high coherence as a single full-range driver, and cost-effective.',
    minus:'Perceived transient "speed" still follows minimum-phase tuning, though large domes can exhibit diaphragm breakup or rising distortion at extreme treble/SPL.',
    char:'Full-bodied low end and cohesive, natural presentation.'},
  ba:{name:'Balanced armature (BA)',
    svg:'<svg viewBox="0 0 340 180" role="img" aria-label="Balanced armature cross-section"><rect class="sv-fill" x="40" y="50" width="190" height="80" rx="6"/><rect class="sv-acc" x="80" y="72" width="70" height="36"/><path class="sv-line" d="M86 72 V108 M96 72 V108 M106 72 V108 M116 72 V108 M126 72 V108 M136 72 V108 M146 72 V108"/><path d="M60 90 H200" stroke="var(--signal)" stroke-width="5" stroke-linecap="round"/><path class="sv-line" d="M200 90 L222 74"/><path class="sv-line" d="M214 56 L214 124"/><path class="sv-sig" d="M236 66 Q250 90 236 114 M246 58 Q268 90 246 122"/>'+L(70,44,'coil')+L(60,150,'armature (metal reed)')+L(222,148,'tiny diaphragm')+'</svg>',
    how:'<b>A tiny metal reed (armature) pivots inside a coil</b> and drives a miniature diaphragm via a link pin. Because one BA covers a limited bandwidth comfortably, multi-BA IEMs split bands with crossovers.',
    plus:'Compact, high sensitivity, and crisp in mids and treble. Easy to cluster inside tight IEM shells.',
    minus:'Struggles to move enough air for deep physical sub-bass on its own. Multi-driver crossovers risk impedance swings and coherence dips.',
    char:'Crisp, articulate mids and treble with lean bass weight.'},
  planar:{name:'Planar magnetic',
    svg:'<svg viewBox="0 0 380 180" role="img" aria-label="Planar magnetic cross-section"><g fill="var(--panel2)" stroke="var(--ink)" stroke-width="1.4"><rect x="40" y="36" width="24" height="26"/><rect x="82" y="36" width="24" height="26"/><rect x="124" y="36" width="24" height="26"/><rect x="166" y="36" width="24" height="26"/><rect x="208" y="36" width="24" height="26"/><rect x="40" y="118" width="24" height="26"/><rect x="82" y="118" width="24" height="26"/><rect x="124" y="118" width="24" height="26"/><rect x="166" y="118" width="24" height="26"/><rect x="208" y="118" width="24" height="26"/></g><path d="M36 90 Q60 82 84 90 T132 90 T180 90 T228 90 T252 90" stroke="var(--accent)" stroke-width="3" fill="none"/><path class="sv-sig" d="M144 74 V66 M140 70 L144 65 L148 70 M144 106 V114 M140 110 L144 115 L148 110"/>'+L(40,28,'magnet array')+L(40,164,'magnet array')+L(262,94,'thin diaphragm')+'</svg>',
    how:'<b>An ultra-thin flat film traced with conductive leads</b> suspended between magnet arrays. Magnetic force moves the entire surface uniformly.',
    plus:'Very low distortion, flat electrical impedance, and well-controlled bass extension.',
    minus:'Over-ear planars are often heavy and power-hungry; IEM planars can require dampening to tame upper-treble peaks.',
    char:'Clean, controlled bass and crisp upper-frequency resolution.'},
  est:{name:'EST / Electret',
    svg:'<svg viewBox="0 0 400 180" role="img" aria-label="Electrostatic driver cross-section"><path d="M40 60 H250" stroke="var(--ink)" stroke-width="2.4" stroke-dasharray="8 5" fill="none"/><path d="M40 122 H250" stroke="var(--ink)" stroke-width="2.4" stroke-dasharray="8 5" fill="none"/><path d="M40 91 Q90 80 145 91 T250 91" stroke="var(--accent)" stroke-width="3" fill="none"/><path class="sv-sig" d="M274 74 V108 M268 82 L274 72 L280 82"/>'+L(40,50,'perforated stator')+L(40,142,'perforated stator')+L(40,172,'charged ultra-thin film')+L(262,128,'bias / transformer')+'</svg>',
    how:'<b>A featherweight charged film</b> sits between perforated stators. Full-size EST headphones need an external high-voltage energizer amp; modern IEMs use <b>electret EST</b> modules with a permanently charged membrane and tiny passive step-up transformers.',
    plus:'Minimal moving mass delivers silky, extended ultra-treble air with vanishingly low distortion.',
    minus:'Electret super-tweeters only work effectively in high treble (requiring tribrid crossovers) and can be sensitive to humidity.',
    char:'Effortless, silky, and airy upper-treble sparkle.'},
  bcd:{name:'Bone conduction (BCD)',
    svg:'<svg viewBox="0 0 340 180" role="img" aria-label="Bone conduction transducer diagram"><rect class="sv-fill" x="45" y="48" width="105" height="84" rx="14"/><rect class="sv-acc" x="68" y="68" width="60" height="44" rx="6"/><path class="sv-sig" d="M162 72 Q178 90 162 108 M174 62 Q196 90 174 118"/><rect class="sv-fill" x="206" y="38" width="90" height="104" rx="10"/><path class="sv-line" d="M220 65 Q250 90 220 115"/><text x="251" y="94" text-anchor="middle" class="sv-t">cartilage / bone</text>'+L(48,36,'IEM shell')+L(68,150,'vibration actuator')+'</svg>',
    how:'<b>A tactile actuator pressed against the inner IEM shell</b> vibrates the outer ear cartilage and skull directly, supplementing air-conducted sound from DD/BA drivers.',
    plus:'Adds physical sub-bass rumble and a subtle sense of spatial tactility without muddying midrange FR.',
    minus:'Fit-dependent—requires snug shell-to-ear contact, and poorly damped units can buzz or color mids.',
    char:'Tactile physical bass texture and added spatial immersion.'},
  pzt:{name:'Piezoelectric (PZT)',
    svg:'<svg viewBox="0 0 380 180" role="img" aria-label="Piezoelectric transducer diagram"><rect class="sv-fill" x="55" y="72" width="175" height="36" rx="4"/><path d="M55 90 Q142 64 230 90" stroke="var(--accent)" stroke-width="3" fill="none"/><path d="M55 90 Q142 116 230 90" stroke="var(--signal)" stroke-width="2" stroke-dasharray="4 4" fill="none"/><path class="sv-sig" d="M250 74 Q266 90 250 106 M262 64 Q282 90 262 116"/>'+L(55,54,'ceramic piezo plate')+L(55,140,'flexes under voltage')+L(250,140,'high-freq output')+'</svg>',
    how:'<b>A thin ceramic plate bends mechanically</b> when audio voltage is applied across it—requiring no magnet or voice coil.',
    plus:'Inexpensive, compact super-tweeter capable of crisp high-frequency shimmer in budget hybrids.',
    minus:'Can sound metallic, zingy, or harsh if acoustic damping and crossover integration are neglected.',
    char:'Crisp upper-treble energy; unforgiving if poorly tuned.'},
  xmems:{name:'xMEMS (Solid-state)',
    svg:'<svg viewBox="0 0 400 180" role="img" aria-label="Silicon MEMS solid-state speaker"><rect class="sv-fill" x="50" y="54" width="180" height="72" rx="6"/><path class="sv-acc" d="M70 90 H210 L210 80 H70 Z"/><path class="sv-line" d="M90 54 V78 M140 54 V78 M190 54 V78"/><path class="sv-sig" d="M105 38 V22 M140 38 V22 M175 38 V22"/>'+L(52,150,'etched silicon wafer')+L(242,74,'piezo micro-membrane')+L(242,102,'uniform piston motion')+'</svg>',
    how:'<b>Semiconductor-etched silicon piezo membranes</b> move air like microscopic solid-state pistons—no voice coils, magnets, or hand-assembled paper cones.',
    plus:'Virtually zero unit-to-unit variance, ultra-low phase shift, and pinpoint upper-frequency transient accuracy.',
    minus:'Limited excursion for deep sub-bass (usually paired with a dynamic woofer) and needs dedicated bias/amp circuitry.',
    char:'Laser-sharp detail, unmatched channel matching, ultra-clean highs.'}
};
const drvTabs=$('#drvTabs');let drvCur='dd';
Object.entries(DRV).forEach(([k,v])=>{const b=document.createElement('button');b.setAttribute('role','tab');b.id='drvTab-'+k;b.setAttribute('aria-controls','drvBody');b.dataset.k=k;b.textContent=v.name;b.addEventListener('click',()=>{const nw=k!==drvCur;drvCur=k;drvRender();if(nw&&typeof coursePing==='function')coursePing('drv:switch')});drvTabs.appendChild(b)});
function drvRender(){
  const d=DRV[drvCur];
  $$('button',drvTabs).forEach(b=>b.setAttribute('aria-selected',String(b.dataset.k===drvCur)));
  $('#drvBody').setAttribute('aria-labelledby','drvTab-'+drvCur);
  $('#drvBody').innerHTML='<div>'+d.svg+'</div><dl><div><dt>How it works</dt><dd>'+d.how+'</dd></div><div><dt>Strengths</dt><dd>'+d.plus+'</dd></div><div><dt>Trade-offs</dt><dd>'+d.minus+'</dd></div><div><dt>Typical character</dt><dd>'+d.char+'</dd></div></dl>';
  if(typeof syncTablistRoving==='function')syncTablistRoving(drvTabs);
}
drvRender();
if(typeof bindTablist==='function')bindTablist(drvTabs,btn=>btn.click());

/* ================= COHERENCE ================= */
const XPRE={
  ok:['Aligned',{d:0,l:0,p:false}],
  late:['0.2 ms late',{d:.2,l:0,p:false}],
  loud:['Treble too loud',{d:0,l:4,p:false}],
  pol:['Inverted polarity',{d:0,l:0,p:true}]
};
const plotXo=new FreqPlot($('#plotXo'),{range:[-30,6],step:6,curve:xoCurve,marks:[{f:XO_F,label:'crossover 2.5k',c:null}]});
chipRow($('#xoPresets'),Object.entries(XPRE).map(([k,v])=>[k,v[0]]),k=>{engage('xo');const v=XPRE[k][1];P.xo={on:true,delay:v.d,hi:v.l,pol:v.p};commit();if(typeof coursePing==='function')coursePing('xo:'+k)});
$('#xoD').addEventListener('input',e=>{engage('xo');P.xo.on=true;P.xo.delay=e.target.value/100;commit()});
$('#xoL').addEventListener('input',e=>{engage('xo');P.xo.on=true;P.xo.hi=e.target.value/10;commit()});
$('#xoP').addEventListener('change',e=>{engage('xo');P.xo.on=true;P.xo.pol=e.target.checked;commit();if(typeof coursePing==='function')coursePing('xo:pol')});
const drawXoTime=autoCanvas($('#cvXoTime'),(c,w,h)=>{
  const T=theme,pl=86,pr=12,x0=pl,x1=w-pr,sc=ms=>x0+ms/1.0*(x1-x0);
  c.font='500 10px "Azeret Mono",monospace';c.textBaseline='middle';
  [['Bass driver',28,0],['Treble driver',62,P.xo.delay]].forEach(([n,y,d],i)=>{
    c.fillStyle=T.ink2;c.textAlign='left';c.fillText(n,6,y);
    c.strokeStyle=T.line;c.lineWidth=1;c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke();
    const x=sc(d);c.strokeStyle=i?T.signal:T.accent;c.lineWidth=3;c.beginPath();c.moveTo(x,y-12);c.lineTo(x,y+12);c.stroke();
  });
  c.fillStyle=T.ink2;c.textAlign='center';c.textBaseline='top';
  [0,.25,.5,.75,1].forEach(ms=>{c.fillText(String(ms)+' ms',clamp(sc(ms),x0+8,x1-12),h-13)});
});
function syncXo(){
  const x=P.xo;
  $('#xoD').value=Math.round(x.delay*100);$('#xoL').value=Math.round(x.hi*10);$('#xoP').checked=x.pol;
  $('#xoDO').textContent=fmt(x.delay,2)+' ms';$('#xoLO').textContent=(x.hi>0?'+':'')+fmt(x.hi,1)+' dB';
  const k=Object.keys(XPRE).find(k=>{const v=XPRE[k][1];return Math.abs(v.d-x.delay)<.005&&Math.abs(v.l-x.hi)<.05&&v.p===x.pol});
  markChip($('#xoPresets'),k||'');
  const cv=xoCurve(),i=FREQS.findIndex(f=>f>=XO_F),dip=Math.min(...[...cv].slice(Math.max(0,i-30),i+30));
  const cm=(x.delay/1000)*343*100;
  $('#xoInfo').innerHTML='A <b>'+fmt(x.delay,2)+' ms</b> offset equals roughly <b>'+fmt(cm,1)+' cm</b> of acoustic path difference. Deepest dip near crossover: <b>'+(dip>-1?'negligible':fmt(dip,0)+' dB')+'</b>. '+(dip<-6?'Vocals in this zone sound hollowed out or missing.':'Driver handoff is seamless.');
  drawXoTime();
  if(typeof requestPlotDraw==='function')requestPlotDraw();
}

/* ================= MULTIPOINT ================= */
const MP={mode:'multi',link:{laptop:true,phone:true},music:false,call:'idle',log:[]};
function mpLog(t){MP.log.unshift(t);MP.log=MP.log.slice(0,6)}
function ring(kind){
  claim('mp');ensureAudio();const t=ctx.currentTime+.02;
  const tone=(f,st,d)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;g.gain.setValueAtTime(.0001,st);g.gain.linearRampToValueAtTime(.12,st+.02);g.gain.setValueAtTime(.12,st+d-.03);g.gain.linearRampToValueAtTime(.0001,st+d);o.connect(g);g.connect(G.util);o.start(st);o.stop(st+d+.02)};
  if(kind==='ring'){[0,.6].forEach(o=>{tone(440,t+o,.4);tone(480,t+o,.4)})}
  else if(kind==='ping'){tone(880,t,.12);tone(1320,t+.12,.16)}
  else if(kind==='music'){[261.63,329.63,392].forEach((f,i)=>tone(f,t+i*.14,.18))}
  busy.add('mp');setTimeout(()=>busy.delete('mp'),1500);
}
stoppers.set('mp',()=>{});
function mpStream(){
  if(MP.call!=='idle'&&MP.link.phone)return 'phone';
  if(MP.music&&MP.link.laptop)return 'laptop';
  return null;
}
function renderMP(){
  const s=mpStream();
  $('#lnLaptop').dataset.s=!MP.link.laptop?'off':s==='laptop'?'active':'idle';
  $('#lnPhone').dataset.s=!MP.link.phone?'off':s==='phone'?'active':'idle';
  $('#gLaptop .dev').dataset.s=MP.link.laptop?(s==='laptop'?'active':'idle'):'off';
  $('#gPhone .dev').dataset.s=MP.link.phone?(s==='phone'?'active':'idle'):'off';
  $('#bLaptop').textContent=MP.music?'music playing':'';
  $('#bPhone').textContent=MP.call==='ringing'?'ringing':MP.call==='active'?'on call':'';
  $('#mpStream').textContent=s==='phone'?'Phone (call)':s==='laptop'?'Laptop (music)':'None';
  $('#mpCodec').textContent=s==='phone'?'HFP / mSBC (call profile)':MP.mode==='multi'?'SBC or AAC (typical)':'AAC, aptX, or LDAC (device-dependent)';
  $$('#mpMode .chip').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===MP.mode)));
  $('#mpSwitch').hidden=MP.mode!=='single';
  const musicBtn=$('#mpActs [data-a="music"]');
  if(musicBtn){musicBtn.setAttribute('aria-pressed',String(MP.music));musicBtn.textContent=MP.music?'Laptop: pause music':'Laptop: play music'}
  const callBtn=$('#mpActs [data-a="call"]');if(callBtn)callBtn.disabled=MP.call!=='idle';
  const answerBtn=$('#mpActs [data-a="answer"]');if(answerBtn)answerBtn.disabled=MP.call!=='ringing';
  const hangupBtn=$('#mpActs [data-a="hangup"]');if(hangupBtn)hangupBtn.disabled=MP.call==='idle';
  $('#mpLog').innerHTML=MP.log.map(t=>'<li>'+t+'</li>').join('')||'<li>Trigger an event above to see how connection routing behaves.</li>';
}
function mpSetMode(m){
  MP.mode=m;MP.call='idle';
  if(m==='single'){MP.link={laptop:true,phone:false};mpLog('Single-point mode: headset is connected only to Laptop.')}
  else{MP.link={laptop:true,phone:true};mpLog('Multipoint enabled: headset stays connected to both Laptop and Phone.')}
  renderMP();
}
$$('#mpMode .chip').forEach(b=>b.addEventListener('click',()=>mpSetMode(b.dataset.m)));
$$('#mpActs [data-a]').forEach(b=>b.addEventListener('click',()=>{
  const a=b.dataset.a,m=MP;
  if(a==='music'){
    m.music=!m.music;
    if(!m.music)mpLog('Laptop music paused.');
    else if(!m.link.laptop)mpLog('Laptop is not connected to headset. Music plays from laptop speakers.');
    else if(m.call!=='idle')mpLog('Music queued. Phone call takes priority.');
    else{mpLog('Laptop streams music to headset.');ring('music')}
  }else if(a==='call'){
    if(!m.link.phone)mpLog('Phone is ringing, but headset is not connected to Phone. Call is missed unless you switch manually.');
    else if(m.call!=='idle')mpLog('A call is already active.');
    else{m.call='ringing';mpLog(m.music?'Phone rings in headset. Laptop music pauses automatically (varies by model).':'Phone rings in headset.');ring('ring')}
  }else if(a==='answer'){
    if(m.call==='ringing'){m.call='active';mpLog('Call answered. Mic activates and audio drops to call quality (HFP).')}
    else mpLog('No incoming call to answer.');
  }else if(a==='hangup'){
    if(m.call!=='idle'){m.call='idle';mpLog(m.music&&m.link.laptop?'Call ended. Laptop music resumes (some devices need manual play).':'Call ended.')}
    else mpLog('No active call.');
  }else if(a==='ping'){
    if(m.link.phone){mpLog('Phone notification chime plays in headset (varies by model).');ring('ping')}
    else mpLog('Headset is not connected to Phone; notification is not heard.');
  }else if(a==='switch'){
    const toPhone=m.link.laptop;m.link={laptop:!toPhone,phone:toPhone};m.call='idle';
    mpLog('Disconnecting old link and reconnecting to '+(toPhone?'Phone':'Laptop')+'. Takes a few seconds and playback has to resume.');
  }
  renderMP();
}));

/* ================= TECHNICALITY OVERVIEW FIG. 0 (LIVE DEMOS) ================= */
/* the three small diagrams use the same theme/resize path as every other canvas */
function ovRGBA(hex,a){
  const m=/^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec((hex||'').trim());
  if(!m)return hex;
  let s=m[1];if(s.length===3)s=s.split('').map(ch=>ch+ch).join('');
  const n=parseInt(s,16);
  return 'rgba('+((n>>16)&255)+','+((n>>8)&255)+','+(n&255)+','+a+')';
}
function ovStageKey(){
  if(P.owner!=='stage')return null;
  return Object.keys(SPRE).find(key=>{
    const v=SPRE[key][1];
    return Math.abs(v.w-P.width)<.005&&Math.abs(v.d-P.depth)<.005&&Math.abs(v.s-P.sep)<.005;
  })||null;
}
const OV_SRC=[['vox',0,.5],['kick',-.45,.78],['snare',.45,.7],['bass',-.9,.9],['keys',.9,.62]];

function ovDrawKick(c,w,h){
  const T=theme,pl=4,pr=6,top=8,base=h-15;
  c.lineWidth=1;c.strokeStyle=T.line;c.beginPath();c.moveTo(pl,base+.5);c.lineTo(w-pr,base+.5);c.stroke();
  const pressed=$$('#techFig [data-ovkick]').find(b=>b.getAttribute('aria-pressed')==='true');
  const sel=pressed?pressed.dataset.ovkick:null;
  const curve=key=>{
    const p=KPRE[key][1];
    const atk=clamp((1-p.click)*.12+.012,.012,.14),dec=Math.max(.02,p.decay);
    const N=Math.max(12,Math.round(w-pl-pr));
    c.beginPath();
    for(let i=0;i<=N;i++){
      const t=i/N*.6,x=pl+i/N*(w-pl-pr);
      const a=t<atk?Math.pow(t/atk,.85):Math.exp(-(t-atk)/dec);
      const y=base-clamp(a,0,1)*(base-top);
      i?c.lineTo(x,y):c.moveTo(x,y);
    }
    c.stroke();
  };
  ['boomy','punchy'].forEach(key=>{
    const isSel=sel===key;
    c.strokeStyle=isSel?T.signal:T.ink2;
    c.lineWidth=isSel?2:1;
    c.globalAlpha=isSel?1:(sel?.3:(key==='punchy'?.8:.45));
    curve(key);
  });
  c.globalAlpha=1;c.textAlign='right';c.fillStyle=T.ink2;
  c.font='500 9px "Archivo",system-ui,sans-serif';c.fillText(' ms',w-pr,h-3);
  const msW=c.measureText(' ms').width;
  c.font='500 9px "Azeret Mono",monospace';c.fillText('600',w-pr-msW,h-3);
}
function ovDrawSep(c,w,h){
  const T=theme,pl=8,pr=8,cy=Math.round(h/2)-2,k=ovStageKey();
  const sel=(k==='nat'||k==='mess')?k:null,dot=sel?T.signal:T.ink;
  const sep=clamp(P.sep,0,1),span=(w-pl-pr)*.44; /* width stays; only the blur changes */
  c.lineWidth=1;c.strokeStyle=T.line;c.beginPath();c.moveTo(pl,cy+.5);c.lineTo(w-pr,cy+.5);c.stroke();
  OV_SRC.forEach((s,i)=>{
    const x=w/2+(i-2)/2*span,r=4+(1-sep)*34;
    if(sep<.95){
      /* soft horizontal smear, kept inside the canvas height */
      const ry=Math.min(r,cy-2),sx=r/ry;
      c.save();c.translate(x,cy);c.scale(sx,1);
      const g=c.createRadialGradient(0,0,0,0,0,ry);
      g.addColorStop(0,ovRGBA(dot,sep<.6?.28:.12));g.addColorStop(1,ovRGBA(dot,0));
      c.fillStyle=g;c.beginPath();c.arc(0,0,ry,0,Math.PI*2);c.fill();c.restore();
    }
    c.fillStyle=dot;c.beginPath();c.arc(x,cy,3.2,0,Math.PI*2);c.fill();
  });
}
function ovDrawImg(c,w,h){
  const T=theme,pl=8,pr=8,cy=Math.round(h/2)-2,k=ovStageKey();
  const sel=(k==='mono'||k==='hall')?k:null,dot=sel?T.signal:T.ink;
  const spread=clamp(P.width,0,1),depth=clamp(P.depth,0,1),half=(w-pl-pr)/2;
  c.lineWidth=1;c.strokeStyle=T.line;c.beginPath();c.moveTo(pl,cy+.5);c.lineTo(w-pr,cy+.5);c.stroke();
  OV_SRC.forEach(s=>{
    const x=w/2+s[1]*spread*half,y=cy-(s[2]-.4)*depth*18,r=3+depth*4;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,ovRGBA(dot,sel==='hall'?.16:.1));g.addColorStop(1,ovRGBA(dot,0));
    c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
    c.fillStyle=dot;c.beginPath();c.arc(x,y,3,0,Math.PI*2);c.fill();
  });
}
const ovKickDraw=autoCanvas($('#ovDiaKick'),ovDrawKick);
const ovSepDraw=autoCanvas($('#ovDiaSep'),ovDrawSep);
const ovImgDraw=autoCanvas($('#ovDiaImg'),ovDrawImg);
function drawOvDiagrams(){ovKickDraw();ovSepDraw();ovImgDraw();}

$('#techPlay').addEventListener('click',togglePlay);
$$('#techFig [data-ovkick]').forEach(btn=>btn.addEventListener('click',()=>{
  const key=btn.dataset.ovkick;
  $$('#techFig [data-ovkick]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  drawOvDiagrams();
  flashHit(btn);
  claim('ovkick');ensureAudio();
  kickVoice(ctx,G.util,ctx.currentTime+.02,KPRE[key][1],.9);
  busy.add('kickhit');setTimeout(()=>busy.delete('kickhit'),900);
}));
$$('#techFig [data-ovstage]').forEach(btn=>btn.addEventListener('click',()=>{
  engage('stage');
  const v=SPRE[btn.dataset.ovstage][1];
  P.width=v.w;P.depth=v.d;P.sep=v.s;commit();
  drawOvDiagrams();
  if(!playing())startTrack();
}));
function techSync(){
  const k=ovStageKey();
  $$('#techFig [data-ovstage]').forEach(b=>b.setAttribute('aria-pressed',String(!!k&&b.dataset.ovstage===k)));
  drawOvDiagrams();
}
