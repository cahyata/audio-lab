'use strict';
/* ================= helpers ================= */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const dB=x=>Math.pow(10,x/20);
const fmtTime=s=>{s=Math.max(0,Math.floor(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const fmt=(v,d=1)=>v.toFixed(d);
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
function chipRow(el,items,onPick){
  el.innerHTML='';
  items.forEach(([k,label])=>{const b=document.createElement('button');b.className='chip';b.dataset.k=k;b.textContent=label;b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>onPick(k));el.appendChild(b)});
}
function markChip(el,key){$$('.chip',el).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.k===String(key))))}

/* notifications & tablists */
let toastTimer=0;
function showToast(msg,opts){
  const el=$('#appToast');if(!el)return;
  opts=opts||{};
  clearTimeout(toastTimer);
  el.className='app-toast'+(opts.isError?' is-err':'');
  el.setAttribute('role',opts.isError?'alert':'status');
  el.innerHTML='';
  const span=document.createElement('span');
  span.className='toast-msg';span.textContent=msg;el.appendChild(span);
  if(typeof opts.undo==='function'){
    const undo=document.createElement('button');
    undo.type='button';undo.className='toast-undo';undo.textContent='Undo';
    undo.addEventListener('click',()=>{try{opts.undo()}catch(e){}el.hidden=true;clearTimeout(toastTimer)});
    el.appendChild(undo);
  }
  const close=document.createElement('button');
  close.type='button';close.className='toast-close';close.textContent='×';
  close.setAttribute('aria-label','Dismiss notification');
  close.addEventListener('click',()=>{clearTimeout(toastTimer);el.hidden=true});
  el.appendChild(close);
  el.hidden=false;
  if(!opts.isError)toastTimer=setTimeout(()=>{el.hidden=true},opts.duration||5000);
}
/* replay a short entrance on the panel a tab just revealed */
function tabReveal(el){if(!el||el.classList.contains('tab-hidden'))return;el.classList.remove('tab-in');void el.offsetWidth;el.classList.add('tab-in')}
function syncTablistRoving(tablist){
  if(!tablist)return;
  $$('[role="tab"]',tablist).forEach(t=>t.setAttribute('tabindex',t.getAttribute('aria-selected')==='true'?'0':'-1'));
}
function bindTablist(tablist,onActivate){
  if(!tablist)return;
  syncTablistRoving(tablist);
  tablist.addEventListener('keydown',e=>{
    const tabs=$$('[role="tab"]',tablist);
    if(!tabs.length)return;
    const i=tabs.indexOf(document.activeElement);
    if(i<0)return;
    let n=null;
    if(e.key==='ArrowRight')n=(i+1)%tabs.length;
    else if(e.key==='ArrowLeft')n=(i-1+tabs.length)%tabs.length;
    else if(e.key==='Home')n=0;
    else if(e.key==='End')n=tabs.length-1;
    if(n==null)return;
    e.preventDefault();
    tabs[n].focus();
    if(typeof onActivate==='function')onActivate(tabs[n]);
    syncTablistRoving(tablist);
  });
}

/* theme */
const THEME_KEY='lab-audio-theme';
const THEME_CYCLE=['auto','light','dark'];
const THEME_META={
  auto:{title:'Theme: System (click for Light)',icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3v18"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"/></svg>'},
  light:{title:'Theme: Light (click for Dark)',icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'},
  dark:{title:'Theme: Dark (click for System)',icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/></svg>'}
};
const theme={};
function readTheme(){
  const s=getComputedStyle(document.documentElement),g=n=>s.getPropertyValue(n).trim();
  theme.bg=g('--bg');theme.panel=g('--panel');theme.panel2=g('--panel2');theme.ink=g('--ink');theme.ink2=g('--ink2');theme.line=g('--line');theme.shade=g('--shade');
  theme.accent=g('--accent');theme.accentSoft=g('--accent-soft');theme.signal=g('--signal');theme.signalSoft=g('--signal-soft');theme.ok=g('--ok');
  theme.bands=['--band-sub','--band-bass','--band-lowmid','--band-mid','--band-uppermid','--band-presence','--band-treble','--band-air'].map(g);
}
const redrawers=[];
/* Lab events: a module publishes what happened and every interested module subscribes from its
   own file, so no caller needs to know which scripts exist or have loaded yet.
     'theme'      the colour theme changed (theme.* is fresh)
     'sync'       P changed: every lab re-reads it into its controls (see syncAll)
     'transport'  the transport state was re-synced; the argument is {playing}
     'ping'       a lab action a course mission may be waiting for; the argument is the mission key */
const LISTENERS={};
function subscribe(ev,fn){(LISTENERS[ev]||(LISTENERS[ev]=[])).push(fn)}
function publish(ev,arg){(LISTENERS[ev]||[]).forEach(fn=>fn(arg))}
/* labs call ping(key) when the listener does something a course mission may be waiting for;
   the keys a step needs are its checks in js/08-course.js */
const ping=key=>publish('ping',key);
function onTheme(){readTheme();const tc=document.querySelector('meta[name="theme-color"]');if(tc)tc.content=theme.bg;redrawers.forEach(f=>f());publish('theme')}
function getThemePref(){
  const v=store.get(THEME_KEY,'auto');
  return THEME_CYCLE.includes(v)?v:'auto';
}
function syncThemeBtn(pref){
  const btn=$('#themeToggle');if(!btn)return;
  const m=THEME_META[pref]||THEME_META.auto;
  btn.innerHTML=m.icon;btn.title=m.title;btn.setAttribute('aria-label',m.title);btn.dataset.pref=pref;
}
function applyThemePref(pref){
  const p=THEME_CYCLE.includes(pref)?pref:'auto';
  if(p==='auto')delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme=p;
  store.set(THEME_KEY,p);
  onTheme();
  syncThemeBtn(p);
}
function cycleThemePref(){
  const cur=getThemePref();
  applyThemePref(THEME_CYCLE[(THEME_CYCLE.indexOf(cur)+1)%THEME_CYCLE.length]);
}
applyThemePref(getThemePref());
new MutationObserver(onTheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',onTheme)}catch(e){}
function canvasBox(cv){
  const r=cv.getBoundingClientRect(),cs=getComputedStyle(cv);
  const bx=(parseFloat(cs.borderLeftWidth)||0)+(parseFloat(cs.borderRightWidth)||0)+(parseFloat(cs.paddingLeft)||0)+(parseFloat(cs.paddingRight)||0);
  const by=(parseFloat(cs.borderTopWidth)||0)+(parseFloat(cs.borderBottomWidth)||0)+(parseFloat(cs.paddingTop)||0)+(parseFloat(cs.paddingBottom)||0);
  return {w:Math.max(0,r.width-bx),h:Math.max(0,r.height-by),d:window.devicePixelRatio||1};
}
function autoCanvas(cv,draw){
  const f=()=>{
    const {w,h,d}=canvasBox(cv);
    if(w<2||h<2)return;
    const pw=Math.max(1,Math.round(w*d)),ph=Math.max(1,Math.round(h*d));
    if(cv.width!==pw)cv.width=pw;
    if(cv.height!==ph)cv.height=ph;
    const c=cv.getContext('2d');
    c.setTransform(pw/w,0,0,ph/h,0,0);c.clearRect(0,0,w,h);draw(c,w,h);
  };
  new ResizeObserver(f).observe(cv);redrawers.push(f);return f;
}

/* ================= state ================= */
const DEF=()=>({eq:Array(9).fill(0),width:.7,depth:.25,sep:1,enc:'none',noise:0,bias:0,res:{bits:0,bw:0},xo:{on:false,delay:0,pol:false,hi:0}});
const P=Object.assign(DEF(),{vol:.35,owner:null,bypass:false,mute:{vox:false,drums:false,bass:false,pad:false}});
/* Audio owners: the lab that currently drives the shared transport chain.
   Each lab registers itself with defineOwner() in its own file; engage(), pickSource(),
   syncTransport(), syncNavStatus() and the plot bypass look read this table instead of
   comparing P.owner to names. A spec has:
     view   nav view that shows the owner's live dot
     mode   transport label (label() may refine it with live state)
     keeps  P fields the owner keeps when it takes over; every other DEF() field resets
     synth  non-empty = the owner must play the synth track; the text is its source label
     curves() plot curve functions drawn as 'original' while bypass is on */
const OWNERS={};
function defineOwner(id,spec){OWNERS[id]=Object.assign({view:null,mode:id,keeps:[],synth:'',label:null,curves:null},spec)}
const ownerSpec=()=>OWNERS[P.owner]||null;
const EQ_BANDS=[
  {f:60,type:'lowshelf',q:.7,label:'60'},{f:150,type:'peaking',q:1,label:'150'},{f:300,type:'peaking',q:1.1,label:'300'},
  {f:600,type:'peaking',q:1.2,label:'600'},{f:1200,type:'peaking',q:1,label:'1.2k'},{f:2800,type:'peaking',q:1.3,label:'2.8k'},
  {f:5000,type:'peaking',q:1.6,label:'5k'},{f:7500,type:'peaking',q:2,label:'7.5k'},{f:12000,type:'highshelf',q:.7,label:'12k'}
];
const BUS=[
  {n:'vox',pan:0,send:.5},{n:'kick',pan:0,send:0},{n:'snare',pan:.18,send:.6},{n:'hat',pan:.6,send:.35},
  {n:'bass',pan:-.12,send:0},{n:'padL',pan:-1,send:.9},{n:'padR',pan:1,send:.9}
];
const ENC={
  none:{w:1,dm:1,da:0,bass:0,leak:.4,low:.45,mid:.45},
  closed:{w:.7,dm:.6,da:0,bass:3,leak:.06,low:.34,mid:.08},
  anc:{w:.7,dm:.6,da:0,bass:3,leak:.06,low:.03,mid:.09},
  open:{w:1.25,dm:1,da:.12,bass:-1.5,leak:.75,low:.9,mid:.9}
};
const XO_F=2500, BUTTER_Q=-3.0103; /* WebAudio Butterworth lowpass/highpass Q in dB */
const MIX={kick:.9,snare:.45,hat:.16,bass:.22,pad:.08,vox:.8,sib:.12};
