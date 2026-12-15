'use strict';
/* ================= FreqPlot ================= */
const FREQS=Array.from({length:260},(_,i)=>20*Math.pow(1000,i/259));
const FREQ_F32=new Float32Array(FREQS);
const ZONES=[['SUB',20,60],['BASS',60,250],['LOW-MID',250,500],['MID',500,2000],['UPPER-MID',2000,4000],['PRESENCE',4000,6000],['TREBLE',6000,12000],['AIR',12000,20000]];
const FGRID=[[20,'20'],[50,'50'],[100,'100'],[200,'200'],[500,'500'],[1000,'1k'],[2000,'2k'],[5000,'5k'],[10000,'10k'],[20000,'20k']];
const ZONE_SHORT=['SUB','BASS','L-MID','MID','U-MID','PRES','TREB','AIR'];
const ZONE_TINY=['S','B','LM','M','UM','P','T','A'];
const BAND_IDX={sub:0,bass:1,lowmid:2,mid:3,uppermid:4,presence:5,treble:6,air:7};
const ZONE_HINTS=[
  'Sub: deep rumble, felt more than heard',
  'Bass: punch; too much = boomy',
  'Low-mid: too much = muddy / boxy',
  'Mid: vocal body; too much = honky',
  'Upper-mid: too much = shouty',
  'Presence: too much = piercing',
  'Treble: detail, sibilance on "s"',
  'Air: shimmer; too little = dull'
];
function bandIndex(f){return clamp(ZONES.findIndex(z=>f>=z[1]&&f<z[2]),0,ZONES.length-1)}
function zoneHint(f){return ZONE_HINTS[bandIndex(f)]}
function prefersReduced(){try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}
const plots=[];
class FreqPlot{
  constructor(cv,o){
    this.cv=cv;this.o=Object.assign({range:[-18,18],step:6,axis:true,zones:true,spec:true,hi:[],marks:[],curve:null,ghosts:[],ghostSkip:null,flatRef:false,hint:'Press Play to view live spectrum'},o);
    this.vis=true;this.buf=null;this.hx=null;this.hy=null;plots.push(this);
    cv.tabIndex=0;
    cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect();this.hx=e.clientX-r.left-cv.clientLeft;this.hy=e.clientY-r.top-cv.clientTop;requestPlotDraw()});
    cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();this.hx=e.clientX-r.left-cv.clientLeft;this.hy=e.clientY-r.top-cv.clientTop;requestPlotDraw()});
    cv.addEventListener('pointerleave',()=>{this.hx=null;this.hy=null;requestPlotDraw()});
    cv.addEventListener('keydown',e=>{
      let hx=null,clear=false;
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        const mid=(this.pl+this.w-this.pr)/2;
        hx=this.hx==null?mid:clamp(this.hx+(e.key==='ArrowLeft'?-14:14),this.pl,this.w-this.pr);
      }else if(e.key==='Home')hx=this.pl;
      else if(e.key==='End')hx=this.w-this.pr;
      else if(e.key==='Escape')clear=true;
      else return;
      e.preventDefault();
      if(clear){this.hx=null;this.hy=null}else this.hx=hx;
      requestPlotDraw();
      const live=$('#plotLive');
      if(live)live.textContent=clear?'Inspection cursor cleared':this.readout();
    });
    new ResizeObserver(()=>{this.resize();requestPlotDraw()}).observe(cv);
    if('IntersectionObserver' in window)new IntersectionObserver(e=>{this.vis=e[0].isIntersecting;requestPlotDraw()},{rootMargin:'120px'}).observe(cv);
    this.resize();
  }
  resize(){
    const {w,h,d}=canvasBox(this.cv);
    this.d=d;this.w=w;this.h=h;this.pl=this.o.axis?36:8;this.pr=10;
    const pw=Math.max(1,Math.round(w*d)),ph=Math.max(1,Math.round(h*d));
    if(this.cv.width!==pw)this.cv.width=pw;
    if(this.cv.height!==ph)this.cv.height=ph;
  }
  readout(){
    if(this.hx==null)return 'Inspection cursor cleared';
    const hf=clamp(this.F(this.hx),20,20000);
    const hz=ZONES.find(z=>hf>=z[1]&&hf<z[2])||ZONES[ZONES.length-1];
    let dbTxt='';
    if(this.o.curve){
      const cvData=this.o.curve();
      const idx=clamp(Math.round((Math.log10(hf)-1.30103)/3*(FREQS.length-1)),0,FREQS.length-1);
      const db=cvData[idx];
      dbTxt=' · '+(db>0?'+':'')+db.toFixed(1)+' dB';
    }
    const fTxt=hf>=1000?(hf/1000).toFixed(hf>=10000?1:2)+' kHz':Math.round(hf)+' Hz';
    return fTxt+' · '+hz[0]+dbTxt+' · '+zoneHint(hf);
  }
  X(f){return this.pl+(Math.log10(f)-1.30103)/3*(this.w-this.pl-this.pr)}
  F(x){return 20*Math.pow(1000,(x-this.pl)/(this.w-this.pl-this.pr))}
  /* glide the drawn curve from its last shape to the next one (preset jumps only, never drags) */
  morph(ms){
    if(!this.lastCv||prefersReduced())return;
    this.mFrom=this.lastCv.slice();this.mT0=performance.now();this.mDur=ms||340;
  }
  draw(){
    const c=this.cv.getContext('2d'),o=this.o,T=theme,w=this.w,h=this.h;
    if(w<2)return;
    const sx=w>0?this.cv.width/w:this.d,sy=h>0?this.cv.height/h:this.d;
    c.setTransform(sx,0,0,sy,0,0);c.clearRect(0,0,w,h);
    this.pl=o.axis?36:8;this.pr=10;
    const top=o.zones?26:8,bot=h-20,[lo,hi]=o.range;
    const Y=db=>bot-(db-lo)/(hi-lo)*(bot-top);
    if(o.zones){
      const names=w<340?ZONE_TINY:ZONE_SHORT,pad=w<340?2:5;
      c.font='500 '+(w<340?8:9)+'px "Azeret Mono",monospace';c.textAlign='center';c.textBaseline='middle';
      ZONES.forEach((z,i)=>{const x1=this.X(z[1]),x2=this.X(z[2]);
        c.fillStyle=(T.bands&&T.bands[i])||T.accent;c.fillRect(x1,top-5,Math.max(0,x2-x1),3);
        if(c.measureText(names[i]).width+pad<x2-x1){c.fillStyle=T.ink2;c.fillText(names[i],(x1+x2)/2,14)}
        if(i<ZONES.length-1){c.strokeStyle=T.line;c.lineWidth=1;c.globalAlpha=.8;c.beginPath();c.moveTo(x2,top);c.lineTo(x2,bot);c.stroke();c.globalAlpha=1}});
    }
    o.hi.forEach(([a,b])=>{const x1=this.X(a),x2=this.X(b);c.fillStyle=T.signalSoft;c.fillRect(x1,top,x2-x1,bot-top);c.fillStyle=T.signal;c.fillRect(x1,top,x2-x1,2)});
    c.strokeStyle=T.line;c.lineWidth=1;c.fillStyle=T.ink2;c.font='500 9.5px "Azeret Mono",monospace';c.textAlign='center';c.textBaseline='top';
    FGRID.forEach(([f,l],i)=>{if(w<300&&i%2)return;const x=this.X(f);c.globalAlpha=.7;c.beginPath();c.moveTo(x,top);c.lineTo(x,bot);c.stroke();c.globalAlpha=1;c.fillText(l,clamp(x,14,w-12),bot+5)});
    if(o.axis){
      c.textAlign='right';c.textBaseline='middle';
      for(let db=Math.ceil(lo/o.step)*o.step;db<=hi;db+=o.step){const y=Y(db);c.globalAlpha=db===0?1:.6;c.strokeStyle=db===0?T.ink2:T.line;c.beginPath();c.moveTo(this.pl,y);c.lineTo(w-this.pr,y);c.stroke();c.globalAlpha=1;c.fillText((db>0?'+':'')+db,this.pl-5,y)}
    }
    const live=busy.size>0&&ctx&&G&&ctx.state==='running';
    if(o.spec&&live){
      const an=G.an,n=an.frequencyBinCount;if(!this.buf||this.buf.length!==n)this.buf=new Float32Array(n);
      an.getFloatFrequencyData(this.buf);const ny=ctx.sampleRate/2;
      const pts=[];
      for(let x=this.pl;x<=w-this.pr;x+=2){
        const f1=Math.pow(10,1.30103+3*(x-1-this.pl)/(w-this.pl-this.pr)),f2=Math.pow(10,1.30103+3*(x+1-this.pl)/(w-this.pl-this.pr));
        let i1=Math.max(0,Math.floor(f1/ny*n)),i2=Math.min(n-1,Math.ceil(f2/ny*n)),m=-120;
        for(let i=i1;i<=i2;i++)if(this.buf[i]>m)m=this.buf[i];
        pts.push([x,bot-clamp((m+95)/62,0,1)*(bot-top)*.92]);
      }
      const spectrum=()=>{c.beginPath();c.moveTo(this.pl,bot);pts.forEach(p=>c.lineTo(p[0],p[1]));c.lineTo(w-this.pr,bot);c.closePath()};
      ZONES.forEach((z,i)=>{
        const x1=this.X(z[1]),x2=this.X(z[2]),col=(T.bands&&T.bands[i])||T.accent;
        c.save();c.beginPath();c.rect(x1,top,Math.max(0,x2-x1),bot-top);c.clip();
        spectrum();c.globalAlpha=.26;c.fillStyle=col;c.fill();c.globalAlpha=1;
        c.strokeStyle=col;c.lineWidth=1.4;c.stroke();c.restore();
      });
      if(!prefersReduced()){
        const decay=(bot-top)*.92/200;
        if(!this.peak||this.peak.length!==pts.length)this.peak=pts.map(p=>p[1]);
        else for(let i=0;i<pts.length;i++)this.peak[i]=Math.max(pts[i][1],this.peak[i]-decay);
        c.save();c.beginPath();
        this.peak.forEach((y,i)=>{const x=pts[i][0];i?c.lineTo(x,y):c.moveTo(x,y)});
        c.strokeStyle=T.ink2;c.globalAlpha=.5;c.lineWidth=1;c.stroke();c.restore();
      }else this.peak=null;
    }else{
      this.peak=null;
      if(o.hint){c.fillStyle=T.ink2;c.font='500 11px "Archivo",system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(o.hint,(this.pl+w-this.pr)/2,bot-14)}
    }
    if(o.ghosts&&o.ghosts.length){
      c.save();
      c.strokeStyle=T.ink2;c.lineWidth=1.2;c.globalAlpha=.28;
      o.ghosts.forEach(g=>{
        if(g.k===o.ghostSkip||!g.data||g.data.length!==FREQS.length)return;
        c.beginPath();
        for(let i=0;i<FREQS.length;i++){
          const x=this.X(FREQS[i]),y=clamp(Y(g.data[i]),top,bot);
          i?c.lineTo(x,y):c.moveTo(x,y);
        }
        c.stroke();
      });
      c.restore();
    }
    let cvData=null;
    if(o.curve){
      cvData=o.curve();
      if(this.mFrom){
        const t=(performance.now()-this.mT0)/this.mDur,f=this.mFrom;
        if(t>=1||f.length!==cvData.length)this.mFrom=null;
        else{const e=1-Math.pow(1-t,3);cvData=cvData.map((v,i)=>f[i]+(v-f[i])*e);requestAnimationFrame(requestPlotDraw)}
      }
      this.lastCv=cvData;
      const flatNow=!cvData.some(v=>Math.abs(v)>0.05);
      if(o.flatRef&&!flatNow){
        const y0=Y(0);
        c.strokeStyle=T.accent;c.lineWidth=1.5;
        c.beginPath();c.moveTo(this.pl,y0);c.lineTo(w-this.pr,y0);c.stroke();
      }
      const os=ownerSpec(),isByp=!!P.bypass&&!!os&&!!os.curves&&os.curves().includes(o.curve);
      c.beginPath();
      for(let i=0;i<cvData.length;i++){const x=this.X(FREQS[i]),y=clamp(Y(cvData[i]),top,bot);i?c.lineTo(x,y):c.moveTo(x,y)}
      if(isByp){c.globalAlpha=.38;c.setLineDash([6,4])}
      c.strokeStyle=o.flatRef&&flatNow?T.accent:T.signal;c.lineWidth=2.4;c.lineJoin='round';c.stroke(); /* flat is A, so it reads blue */
      c.globalAlpha=1;c.setLineDash([]);
      if(isByp){
        const tag='A · Flat (bypass)';
        c.font='600 9.5px "Azeret Mono",monospace';
        const tw=c.measureText(tag).width+14,bx=w-this.pr-tw-6,by=top+6;
        c.fillStyle=T.panel;c.fillRect(bx,by,tw,18);
        c.strokeStyle=T.ink2;c.lineWidth=1;c.strokeRect(bx,by,tw,18);
        c.fillStyle=T.ink;c.textAlign='center';c.textBaseline='middle';c.fillText(tag,bx+tw/2,by+9.5);
      }
    }
    o.marks.forEach(mk=>{const x=this.X(mk.f);c.strokeStyle=mk.c||T.ink;c.lineWidth=1.2;c.setLineDash([4,4]);c.beginPath();c.moveTo(x,top);c.lineTo(x,bot);c.stroke();c.setLineDash([]);
      if(mk.label){c.fillStyle=mk.c||T.ink;c.font='600 10px "Azeret Mono",monospace';c.textBaseline='top';c.textAlign=x>w-60?'right':'left';c.fillText(mk.label,x+(x>w-60?-4:4),top+3)}});
    c.strokeStyle=T.line;c.lineWidth=1;c.strokeRect(this.pl,top,w-this.pl-this.pr,bot-top);
    if(this.hx!=null&&this.hx>=this.pl&&this.hx<=w-this.pr){
      const hf=clamp(this.F(this.hx),20,20000);
      const hz=ZONES.find(z=>hf>=z[1]&&hf<z[2])||ZONES[ZONES.length-1];
      let dbTxt='';
      if(cvData){
        const idx=clamp(Math.round((Math.log10(hf)-1.30103)/3*(FREQS.length-1)),0,FREQS.length-1);
        const db=cvData[idx];
        dbTxt=' · '+(db>0?'+':'')+db.toFixed(1)+' dB';
      }
      const fTxt=hf>=1000?(hf/1000).toFixed(hf>=10000?1:2)+' kHz':Math.round(hf)+' Hz';
      const pill=fTxt+' · '+hz[0]+dbTxt,hint=zoneHint(hf),zi=bandIndex(hf);
      c.save();
      c.strokeStyle=T.ink2;c.lineWidth=1;c.setLineDash([3,3]);
      c.beginPath();c.moveTo(this.hx,top);c.lineTo(this.hx,bot);c.stroke();
      c.setLineDash([]);
      c.font='600 10px "Azeret Mono",monospace';const w1=c.measureText(pill).width;
      c.font='500 9px "Azeret Mono",monospace';const w2=c.measureText(hint).width;
      const avail=Math.max(60,w-this.pl-this.pr-8),bw=Math.min(Math.max(w1,w2)+14,avail),bh=36;
      const px=clamp(this.hx+8>w-this.pr-bw?this.hx-bw-8:this.hx+8,this.pl+4,w-this.pr-bw-4);
      const py=top+5;
      c.fillStyle=T.panel;c.fillRect(px,py,bw,bh);
      c.strokeStyle=T.line;c.strokeRect(px,py,bw,bh);
      c.fillStyle=(T.bands&&T.bands[zi])||T.accent;c.fillRect(px+1,py+1,3,bh-2);
      c.save();c.beginPath();c.rect(px+5,py+1,bw-6,bh-2);c.clip();
      c.textAlign='left';c.textBaseline='middle';
      c.fillStyle=T.ink;c.font='600 10px "Azeret Mono",monospace';c.fillText(pill,px+9,py+11);
      c.fillStyle=T.ink2;c.font='500 9px "Azeret Mono",monospace';c.fillText(hint,px+9,py+25);
      c.restore();c.restore();
    }
  }
}
/* on-demand rendering: draw only when something changes, loop only while audio runs */
let plotRaf=0,plotLoopRunning=false;
function requestPlotDraw(){
  if(plotRaf||plotLoopRunning)return;
  plotRaf=requestAnimationFrame(()=>{
    plotRaf=0;
    plots.forEach(p=>{if(p.vis)p.draw()});
  });
}
function startPlotLoop(){
  if(plotLoopRunning)return;
  plotLoopRunning=true;
  (function tick(){
    const live=busy.size>0&&ctx&&G&&ctx.state==='running';
    plots.forEach(p=>{if(p.vis)p.draw()});
    if(live)requestAnimationFrame(tick);
    else plotLoopRunning=false;
  })();
}
requestPlotDraw();
subscribe('theme',requestPlotDraw);
subscribe('transport',s=>{if(s.playing)startPlotLoop();else requestPlotDraw()});

/* animate every EQ-curve plot toward the preset about to be committed */
function eqMorph(){plots.forEach(p=>{if(p.o.curve===eqCurve)p.morph()})}

/* shadow filter responses (computed offline without running audio) */
const calc=(()=>{try{return new OfflineAudioContext(1,128,48000)}catch(e){return null}})();
const shadow=calc?{
  eq:EQ_BANDS.map(b=>{const f=calc.createBiquadFilter();f.type=b.type;f.frequency.value=b.f;f.Q.value=b.q;return f}),
  lp:[0,1].map(()=>{const f=calc.createBiquadFilter();f.type='lowpass';f.frequency.value=XO_F;f.Q.value=BUTTER_Q;return f}),
  hp:[0,1].map(()=>{const f=calc.createBiquadFilter();f.type='highpass';f.frequency.value=XO_F;f.Q.value=BUTTER_Q;return f}),
  pk:(()=>{const f=calc.createBiquadFilter();f.type='peaking';f.Q.value=2.5;f.gain.value=9;return f})()
}:null;
function resp(node,freqs){const m=new Float32Array(freqs.length),p=new Float32Array(freqs.length);node.getFrequencyResponse(freqs,m,p);return {m,p}}
function eqCurve(){
  const out=new Float32Array(FREQS.length);if(!shadow)return out;
  shadow.eq.forEach((f,i)=>{f.gain.value=P.eq[i];const r=resp(f,FREQ_F32);for(let k=0;k<out.length;k++)out[k]+=20*Math.log10(r.m[k])});
  return out;
}
let xoStatic=null;
function xoCurve(){
  const n=FREQS.length,out=new Float32Array(n);if(!shadow)return out;
  if(!xoStatic){const a=shadow.lp.map(f=>resp(f,FREQ_F32)),b=shadow.hp.map(f=>resp(f,FREQ_F32));xoStatic={a,b}}
  const {a,b}=xoStatic,x=P.xo,g=dB(x.hi)*(x.pol?-1:1),tau=x.delay/1000;
  for(let k=0;k<n;k++){
    const ml=a[0].m[k]*a[1].m[k],pl=a[0].p[k]+a[1].p[k],mh=b[0].m[k]*b[1].m[k]*g,ph=b[0].p[k]+b[1].p[k]-2*Math.PI*FREQS[k]*tau;
    const re=ml*Math.cos(pl)+mh*Math.cos(ph),im=ml*Math.sin(pl)+mh*Math.sin(ph);
    out[k]=20*Math.log10(Math.max(Math.hypot(re,im),1e-4));
  }
  return out;
}
