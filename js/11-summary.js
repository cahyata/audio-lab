'use strict';
/* ================= course completion summary ================= */

const CS_LABS=['map','vocals','timbre','punch','stage','coherence'];
const CS_SRC={quiz:'Final quiz',map:'Frequency map',vocals:'Vocals',timbre:'Timbre',punch:'Transients',stage:'Soundstage',coherence:'Coherence'};
function csEsc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function csGet(key){
  if(typeof store==='undefined'||!store||typeof store.get!=='function')return {};
  const v=store.get(key,{});
  return v&&typeof v==='object'&&!Array.isArray(v)?v:{};
}
function csName(lab,k){
  k=String(k);
  if(lab==='map'||lab==='quiz'){
    if(typeof TERMS!=='undefined'&&TERMS&&TERMS[k]&&TERMS[k].name)return String(TERMS[k].name);
    return k;
  }
  const tbl=lab==='vocals'?(typeof VBANDS!=='undefined'?VBANDS:null)
    :lab==='timbre'?(typeof TPRE!=='undefined'?TPRE:null)
    :lab==='punch'?(typeof TRPRE!=='undefined'?TRPRE:null)
    :lab==='stage'?(typeof SPRE!=='undefined'?SPRE:null)
    :lab==='coherence'?(typeof XPRE!=='undefined'?XPRE:null):null;
  return tbl&&tbl[k]&&tbl[k][0]!=null?String(tbl[k][0]):k;
}
function renderCourseSummary(el){
  if(!el||typeof el.appendChild!=='function'||typeof document==='undefined')return;
  const steps=typeof STEPS!=='undefined'&&Array.isArray(STEPS)?STEPS:[];
  const S=typeof St!=='undefined'&&St&&typeof St==='object'?St:null;
  const done=S&&Array.isArray(S.done)?S.done:[];
  const total=steps.length||done.length;
  let finished=0;
  steps.forEach((_,i)=>{if(done[i])finished++});

  const q=csGet('lab-audio-quiz');
  const ok=+q.ok||0,qt=+q.total||0,best=+q.best||0;
  const acc=qt?Math.round(ok/qt*100)+'% ('+ok+'/'+qt+')':'—';
  const ck=csGet('lab-audio-ck');
  const c=Array.isArray(ck.c)?ck.c:[];
  const checked=c.filter(Boolean).length;

  const stepFor=lab=>{
    const i=steps.findIndex(s=>s&&Array.isArray(s.show)&&s.show.indexOf(lab)>=0);
    return i>=0?i:0;
  };
  const misses=[];
  const qm=q.misses&&typeof q.misses==='object'&&!Array.isArray(q.misses)?q.misses:null;
  if(qm)Object.keys(qm).forEach(k=>{
    const n=+qm[k]||0;
    if(n>0)misses.push({lab:'quiz',k,n,name:csName('quiz',k),step:stepFor('quiz')});
  });
  const mm=csGet('lab-audio-mq-miss');
  CS_LABS.forEach(lab=>{
    const o=mm[lab];
    if(!o||typeof o!=='object'||Array.isArray(o))return;
    Object.keys(o).forEach(k=>{
      const n=+o[k]||0;
      if(n>0)misses.push({lab,k,n,name:csName(lab,k),step:stepFor(lab)});
    });
  });
  misses.sort((a,b)=>b.n-a.n);
  const skipped=steps.map((s,i)=>({s,i})).filter(x=>!done[x.i]);

  let h='';
  h+='<h2 class="cs-title">Course complete</h2>';
  h+='<p class="cs-sub">'+finished+' of '+total+' steps finished</p>';
  h+='<div class="cs-stats">'
    +'<div class="q-stat"><small>Accuracy</small><strong>'+csEsc(acc)+'</strong></div>'
    +'<div class="q-stat"><small>Best streak</small><strong>'+csEsc(best)+'</strong></div>'
    +'<div class="q-stat"><small>Checklist</small><strong>'+(c.length?checked+'/'+c.length:'—')+'</strong></div>'
    +'</div>';
  h+='<section class="cs-block"><h3>Practice next</h3>';
  if(!misses.length){
    h+='<p class="cs-empty">No weak spots recorded. Try the Subtle (60%) quiz intensity for a harder test.</p>';
  }else{
    h+='<ul class="cs-list">';
    misses.slice(0,3).forEach(m=>{
      const src=CS_SRC[m.lab]||(steps[m.step]&&steps[m.step].s)||m.lab;
      h+='<li class="cs-item"><span class="cs-name">'+csEsc(m.name)+'</span>'
        +'<span class="cs-meta">'+csEsc(src)+' · '+m.n+(m.n===1?' miss':' misses')+'</span>'
        +'<button type="button" class="btn" data-cs-go="'+m.step+'">Practice</button></li>';
    });
    h+='</ul>';
  }
  h+='</section>';
  if(skipped.length){
    h+='<section class="cs-block"><h3>Skipped steps</h3><ul class="cs-list">';
    skipped.forEach(x=>{
      const label=x.s&&x.s.s?csEsc(x.s.s):'Step '+(x.i+1);
      h+='<li class="cs-item"><span class="cs-name">'+label+'</span>'
        +'<button type="button" class="btn" data-cs-go="'+x.i+'">Finish step '+(x.i+1)+'</button></li>';
    });
    h+='</ul></section>';
  }
  h+='<div class="cs-foot"><button type="button" class="btn primary" data-cs-go="restart">Start over</button></div>';

  el.classList.add('course-summary');
  el.innerHTML=h;
  if(!el.__csBound){
    el.__csBound=true;
    el.addEventListener('click',e=>{
      const b=e.target&&e.target.closest?e.target.closest('button[data-cs-go]'):null;
      if(!b||!el.contains(b))return;
      if(b.dataset.csGo==='restart'){
        if(S){
          S.done=steps.map(()=>false);
          S.tasks=steps.map(s=>{
            const list=s&&Array.isArray(s.checks)?s.checks:(s&&Array.isArray(s.todo)?s.todo:[]);
            return list.map(()=>false);
          });
          S.step=0;
        }
        if(typeof stStart==='function')stStart(0);
        return;
      }
      const i=+b.dataset.csGo;
      if(typeof stStart==='function'&&Number.isFinite(i))stStart(i);
    });
  }
}
