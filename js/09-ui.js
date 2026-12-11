'use strict';
/* ================= workspace router, quick search, focus & status ================= */
const WS_VIEWS={
  home:{cat:'Start',title:'Home',splitLab:false},
  path:{cat:'Start',title:'Guided course',splitLab:false},
  quiz:{cat:'Start',title:'Ear training quiz',splitLab:true},
  tonality:{cat:'Tonality',title:'Tonality overview',splitLab:false},
  map:{cat:'Tonality',title:'Frequency map & terms',splitLab:true},
  vocals:{cat:'Tonality',title:'Vocals',splitLab:true},
  timbre:{cat:'Tonality',title:'Timbre',splitLab:true},
  technicality:{cat:'Technicality',title:'Technicality overview',splitLab:false},
  punch:{cat:'Technicality',title:'Punch & transients',splitLab:true},
  stage:{cat:'Technicality',title:'Soundstage & separation',splitLab:true},
  enclosure:{cat:'Technicality',title:'Open-back & closed-back',splitLab:true},
  driver:{cat:'Technicality',title:'Drivers',splitLab:true},
  coherence:{cat:'Technicality',title:'Coherence',splitLab:true},
  tools:{cat:'Tools & Reference',title:'Device test tools',splitLab:true},
  checklist:{cat:'Tools & Reference',title:'Listening checklist',splitLab:false},
  multipoint:{cat:'Tools & Reference',title:'Multipoint connection',splitLab:true},
  pricing:{cat:'Tools & Reference',title:'Budget vs expensive',splitLab:false},
  glossary:{cat:'Tools & Reference',title:'All terms',splitLab:false}
};
const WS_SEQ=['home','path','quiz','map','vocals','timbre','punch','stage','enclosure','driver','coherence','tools','checklist','multipoint','pricing','glossary'];
const TERM_ALIASES={
  flat:'flat','flat (reference)':'flat',
  warm:'warm',
  tuck:'tuck','bass tuck':'tuck','bass tuck / bass bleed':'tuck',
  vshape:'vshape','v-shape':'vshape',
  detail:'clear',clarity:'clear','detail & clarity':'clear','detail / clarity':'clear',
  air:'air',airy:'air','air / extension':'air',
  thin:'thin',lean:'thin','thin / lean':'thin',
  muddy:'muddy',boxy:'boxy',shouty:'shouty',piercing:'piercing',sibilance:'sibilance',dull:'dull'
};

const nav=$('#sideNav'),navList=$('#navList'),ind=$('#navInd'),links=$$('a[data-view]',nav);
const navSearch=$('#navSearch'),navResults=$('#navResults'),navMenuBtn=$('#navMenuBtn'),navBackdrop=$('#navBackdrop');
let wsCur='home';

function wide(){return window.matchMedia('(min-width:1000px)').matches}
function placeNavInd(a){
  if(!ind)return;
  if(wide()&&a){
    ind.style.opacity=1;
    ind.style.height=a.offsetHeight+'px';
    ind.style.transform='translateY('+a.offsetTop+'px)';
  }else{
    ind.style.opacity=0;
  }
}

function setDrawer(open){
  const on=Boolean(open)&&!wide()&&!St.course;
  document.body.classList.toggle('nav-open',on);
  if(navBackdrop)navBackdrop.hidden=!on;
  if(navMenuBtn)navMenuBtn.setAttribute('aria-expanded',String(on));
}

function refreshPlots(){
  requestAnimationFrame(()=>{
    if(typeof plots!=='undefined'){
      plots.forEach(p=>{
        const r=p.cv.getBoundingClientRect();
        p.vis=r.width>0&&r.height>0;
        if(p.vis){p.resize();p.draw()}
      });
    }
    if(typeof redrawers!=='undefined')redrawers.forEach(f=>f());
    if(typeof sizes==='function')sizes();
  });
}

function neighborsOf(id){
  if(id==='tonality')return {prev:'path',next:'map'};
  if(id==='technicality')return {prev:'timbre',next:'punch'};
  const i=WS_SEQ.indexOf(id);
  return {prev:i>0?WS_SEQ[i-1]:null,next:i>=0&&i<WS_SEQ.length-1?WS_SEQ[i+1]:null};
}

function wsOpen(id,opts){
  if(St.course&&!(opts&&opts.fromCourseExit)){
    if(SEC_IDS.includes(id)){
      const targetStep=stepOf(id);
      if(targetStep!==St.step)stGo(targetStep);
      if(opts&&opts.term&&typeof TERMS!=='undefined'&&TERMS[opts.term]){
        engage('eq');P.eq=[...TERMS[opts.term].eq];commit();
      }
      return;
    }
    St.course=false;stSave();stApply();
  }
  const vid=WS_VIEWS[id]?id:'home';
  wsCur=vid;
  try{sessionStorage.setItem('lab-audio-view',vid)}catch(e){}
  document.body.dataset.view=vid;
  $$('.ws-view').forEach(el=>el.classList.toggle('ws-on',el.id===vid));

  const activeLink=links.find(a=>a.dataset.view===vid)||null;
  links.forEach(l=>{
    const on=l===activeLink;
    l.classList.toggle('on',on);
    if(on)l.setAttribute('aria-current','page');
    else l.removeAttribute('aria-current');
  });
  placeNavInd(activeLink);
  if(activeLink&&navList){
    const r=activeLink.getBoundingClientRect(),nr=navList.getBoundingClientRect();
    if(r.top<nr.top+16||r.bottom>nr.bottom-16)navList.scrollTo({top:activeLink.offsetTop-navList.clientHeight/2+activeLink.offsetHeight/2,behavior:'smooth'});
  }

  const meta=WS_VIEWS[vid];
  $('#tbCat').textContent=meta.cat;
  $('#tbTitle').textContent=meta.title;
  const tbFocus=$('#tbFocus');
  tbFocus.hidden=!meta.splitLab;
  const {prev,next}=neighborsOf(vid);
  const tbPrev=$('#tbPrev'),tbNext=$('#tbNext');
  tbPrev.disabled=!prev;tbPrev.title=prev?'Previous: '+WS_VIEWS[prev].title:'At start';
  tbNext.disabled=!next;tbNext.title=next?'Next: '+WS_VIEWS[next].title:'At end';

  window.scrollTo({top:0,behavior:'instant'});
  const viewEl=document.getElementById(vid);
  if(viewEl){
    viewEl.scrollTop=0;
    $$('.lab,.labstack,.prose,.split',viewEl).forEach(el=>{el.scrollTop=0});
  }
  setDrawer(false);
  if(opts&&opts.term&&typeof TERMS!=='undefined'&&TERMS[opts.term]){
    engage('eq');P.eq=[...TERMS[opts.term].eq];commit();
  }
  if(vid==='quiz'&&typeof quizEnsureInit==='function')quizEnsureInit();
  refreshPlots();
}

function syncNavStatus(){
  let activeView=null;
  if(P.owner==='eq')activeView='map';
  else if(P.owner==='quiz')activeView='quiz';
  else if(P.owner==='stage')activeView='stage';
  else if(P.owner==='enc')activeView='enclosure';
  else if(P.owner==='xo')activeView='coherence';
  else if(P.owner==='bias')activeView='tools';

  const activeAudios=new Set();
  if(activeView&&playing())activeAudios.add(activeView);
  if(busy.has('vox'))activeAudios.add('vocals');
  if(busy.has('tim'))activeAudios.add('timbre');
  if(busy.has('kloop')||busy.has('trloop')||busy.has('kickhit')||busy.has('trhit'))activeAudios.add('punch');
  if(busy.has('mp'))activeAudios.add('multipoint');
  if(busy.has('sw')||busy.has('chan')||busy.has('seal'))activeAudios.add('tools');

  links.forEach(a=>{
    const v=a.dataset.view;
    const isOwner=Boolean(v&&v===activeView);
    const isPlay=Boolean(v&&activeAudios.has(v));
    a.classList.toggle('has-audio',isOwner||isPlay);
    a.classList.toggle('is-playing',isPlay);
    a.classList.toggle('is-bypass',Boolean(isOwner&&P.bypass));
  });
}

/* brand, topbar, drawer, theme */
const brand=$('#navBrand');
brand.addEventListener('click',()=>wsOpen('home'));
brand.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();wsOpen('home')}});

$('#tbPrev').addEventListener('click',()=>{const {prev}=neighborsOf(wsCur);if(prev)wsOpen(prev)});
$('#tbNext').addEventListener('click',()=>{const {next}=neighborsOf(wsCur);if(next)wsOpen(next)});
$('#tbFocus').addEventListener('click',()=>{
  const on=document.body.classList.toggle('ws-focus');
  $('#tbFocus').setAttribute('aria-pressed',String(on));
  $('#tbFocus').textContent=on?'Show theory':'Focus lab';
  refreshPlots();
});

if(navMenuBtn)navMenuBtn.addEventListener('click',()=>setDrawer(!document.body.classList.contains('nav-open')));
if(navBackdrop)navBackdrop.addEventListener('click',()=>setDrawer(false));

const themeBtn=$('#themeToggle');
if(themeBtn){
  syncThemeBtn(getThemePref());
  themeBtn.addEventListener('click',cycleThemePref);
}

window.addEventListener('resize',()=>{
  if(wide()&&document.body.classList.contains('nav-open'))setDrawer(false);
  placeNavInd(links.find(a=>a.dataset.view===wsCur)||null);
});

/* hash links open target workspace view and auto-apply matching EQ preset */
document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey)return;
  const a=e.target.closest('a[href^="#"]');if(!a)return;
  const id=a.getAttribute('href').slice(1);
  if(!id||!document.getElementById(id))return;
  e.preventDefault();
  let termKey=null;
  if(id==='map'){
    const tr=a.closest('tr');
    const raw=(tr?tr.cells[0].textContent:a.textContent).toLowerCase().trim();
    if(TERM_ALIASES[raw])termKey=TERM_ALIASES[raw];
  }
  wsOpen(id,termKey?{term:termKey}:undefined);
  if(id==='tools'&&a.dataset.openTtab){
    const tabBtn=$('#toolsTabs [data-ttab="'+a.dataset.openTtab+'"]');
    if(tabBtn)tabBtn.click();
  }
});
try{if(location.hash)history.replaceState(null,'',location.pathname+location.search)}catch(e){}

/* sidebar quick search */
const SEARCH_INDEX=[];
Object.entries(WS_VIEWS).forEach(([id,m])=>{
  SEARCH_INDEX.push({type:'view',id,title:m.title,sub:m.cat,hay:(m.title+' '+m.cat+' '+id).toLowerCase()});
});
if(typeof TERM_ORDER!=='undefined'&&typeof TERMS!=='undefined'){
  TERM_ORDER.forEach(k=>{
    const t=TERMS[k];
    SEARCH_INDEX.push({type:'term',id:'map',term:k,title:t.name,sub:'EQ Preset · '+t.zone,hay:(t.name+' '+k+' '+t.zone+' '+t.def).toLowerCase()});
  });
}
if(typeof GL!=='undefined'){
  GL.forEach(r=>{
    const tk=TERM_ALIASES[r[0].toLowerCase().trim()]||null;
    SEARCH_INDEX.push({type:'gl',id:r[3].slice(1),term:tk,title:r[0],sub:r[2],hay:(r[0]+' '+r[1]+' '+r[2]).toLowerCase()});
  });
}

let searchMatches=[],searchIdx=-1;
function closeSearch(clearVal){
  if(clearVal)navSearch.value='';
  searchMatches=[];searchIdx=-1;
  navResults.hidden=true;navResults.innerHTML='';
}
function pickSearchItem(item){
  if(!item)return;
  closeSearch(true);
  navSearch.blur();
  wsOpen(item.id,item.term?{term:item.term}:undefined);
}
function renderSearch(){
  const q=navSearch.value.toLowerCase().trim();
  if(!q){closeSearch(false);return}
  const scored=[];
  const seen=new Set();
  for(const item of SEARCH_INDEX){
    if(!item.hay.includes(q))continue;
    const key=item.id+':'+(item.term||item.title.toLowerCase());
    if(seen.has(key))continue;
    seen.add(key);
    const tl=item.title.toLowerCase();
    const rank=tl.startsWith(q)?0:tl.includes(q)?1:2;
    scored.push({item,rank});
  }
  scored.sort((a,b)=>a.rank-b.rank);
  searchMatches=scored.slice(0,8).map(x=>x.item);
  searchIdx=searchMatches.length?0:-1;
  if(!searchMatches.length){
    navResults.innerHTML='<div class="nr-empty">No results for “'+q.replace(/[<>&]/g,'')+'”.</div>';
    navResults.hidden=false;
    return;
  }
  navResults.innerHTML='';
  searchMatches.forEach((it,i)=>{
    const b=document.createElement('button');
    b.type='button';b.className='nr-item'+(i===searchIdx?' sel':'');
    b.setAttribute('role','option');b.setAttribute('aria-selected',String(i===searchIdx));
    b.innerHTML='<strong>'+it.title+'</strong><span>'+it.sub+'</span>';
    b.addEventListener('click',()=>pickSearchItem(it));
    navResults.appendChild(b);
  });
  navResults.hidden=false;
}
navSearch.addEventListener('input',renderSearch);
navSearch.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'&&searchMatches.length){
    e.preventDefault();searchIdx=(searchIdx+1)%searchMatches.length;
    $$('.nr-item',navResults).forEach((b,i)=>{b.classList.toggle('sel',i===searchIdx);b.setAttribute('aria-selected',String(i===searchIdx))});
  }else if(e.key==='ArrowUp'&&searchMatches.length){
    e.preventDefault();searchIdx=(searchIdx-1+searchMatches.length)%searchMatches.length;
    $$('.nr-item',navResults).forEach((b,i)=>{b.classList.toggle('sel',i===searchIdx);b.setAttribute('aria-selected',String(i===searchIdx))});
  }else if(e.key==='Enter'){
    if(searchMatches.length){e.preventDefault();pickSearchItem(searchMatches[Math.max(0,searchIdx)])}
  }else if(e.key==='Escape'){
    closeSearch(true);navSearch.blur();
  }
});
document.addEventListener('click',e=>{
  if(!navResults.hidden&&!e.target.closest('.nav-search-wrap'))closeSearch(false);
});

/* global keyboard shortcuts */
document.addEventListener('keydown',e=>{
  const tag=e.target&&e.target.tagName;
  const editable=tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(e.target&&e.target.isContentEditable);
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
    e.preventDefault();
    if(!wide()&&!St.course)setDrawer(true);
    navSearch.focus();navSearch.select();
    return;
  }
  if(e.key==='Escape'){
    if(document.body.classList.contains('nav-open'))setDrawer(false);
    return;
  }
  if(editable||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='/'){
    e.preventDefault();
    if(!wide()&&!St.course)setDrawer(true);
    navSearch.focus();navSearch.select();
  }else if(e.code==='Space'&&tag!=='BUTTON'&&tag!=='A'&&tag!=='SUMMARY'){
    e.preventDefault();togglePlay();
  }else if(e.key.toLowerCase()==='b'&&P.owner){
    e.preventDefault();toggleBypass();
  }else if(St.course&&e.key==='ArrowLeft'){
    e.preventDefault();stPrev();
  }else if(St.course&&e.key==='ArrowRight'){
    e.preventDefault();stNext();
  }
});

/* ================= initialization ================= */
function syncAll(){syncMap();syncStage();syncEnc();syncXo();if(typeof syncBias==='function')syncBias();syncTransport()}
let startView='home';
try{const sv=sessionStorage.getItem('lab-audio-view');if(sv&&WS_VIEWS[sv])startView=sv}catch(e){}
syncAll();renderMP();wsOpen(startView);syncNavStatus();
if(typeof sizes==='function')sizes();
