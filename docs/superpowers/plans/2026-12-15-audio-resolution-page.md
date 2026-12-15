# Audio Resolution Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add one page, "Audio resolution", with an explorer, a bit-depth / band-limit Degrade switch on the shared track, a sourced comparison table and a source list.

**Architecture:** A new view `resolution` is registered in the router. A new stage (dry path vs lowpass + WaveShaper quantizer path) sits between `G.bias` and `G.master`, driven by a new owner `res` and state `P.res`. UI code lives in a new `js/12-resolution.js`. Tests are written first in `tests.html`, then four tasks with disjoint files run in parallel.

**Tech Stack:** Vanilla HTML/CSS/JS, Web Audio API, no build step. Tests: `tests.html` over `python -m http.server 8765`.

**Spec:** `docs/superpowers/specs/2026-12-15-audio-resolution-page-design.md` (read it first; it holds the copy, table rows and source URLs).

## Global Constraints

- Classic scripts share `window`; load order preserved; the new script `js/12-resolution.js` loads **last** (after `js/11-summary.js`).
- All text English; use theme tokens only (`--bg --panel --panel2 --ink --ink2 --line --shade --accent --signal --ok`); canvases read colors via `readTheme()` / `theme`.
- Audio must route through the master limiter `G.lim`; `pickSource()` order is untouched.
- A/B bypass: `P.bypass` routes around the new stage **without** clearing `P.res`; `commit()` resets `P.bypass=false`.
- Switching views must call `refreshPlots()` (already done by `wsOpen`); never move children of `SEC_IDS`.
- Every `<a href="#...">` points at an existing id. External links: `https`, `target="_blank"`, `rel="noopener noreferrer"`.
- `style.css` and every `js/` script share one `?v=` tag; this plan changes it once, in Task 1.
- No claim or number without a source in the spec. Rows or lines that cannot be sourced are dropped, never invented.
- Do not commit unless the user asks. When committing, use the `commit-craft` skill and put **no AI attribution** (no `Co-Authored-By`, no "Generated with") in messages (`AGENTS.md` section 5).
- Verify with `http://localhost:8765/tests.html` (0 failures) and zero `pageerror` / `console.error`. Check port 8765 before starting a server; run from the project root.

## Review Focus

Failure modes the spec implies; each has a test in the named task.

1. Bypass on: `P.res` keeps its values and the stage routes dry (Task 1 test, Task 2 code).
2. A band-limit cutoff at or above Nyquist (for example 30 kHz on a 44.1 kHz context) is clamped below Nyquist (Task 2).
3. Leaving the lab: `engage('eq')` etc. resets `P.res` to Original (Task 2).
4. Mobile 390 px: the comparison table scrolls inside its wrapper, no page-level horizontal overflow (Task 6 check).
5. Reload with `#resolution` as the start view: canvas sized > 0, no console error, nav dot and pager correct (Task 6 check).

## File ownership (tasks 2–5 run in parallel; each owns only its files)

| Task | Owns |
|---|---|
| 1 Tests + scaffold | `tests.html`, `js/12-resolution.js` (empty stub), the `<script>` line and `?v=` tags in `index.html` |
| 2 Audio core | `js/01-core.js`, `js/02-audio.js` |
| 3 Page markup and copy | `index.html` (section, nav link, home figure, Technicality pointer) |
| 4 Explorer and Degrade UI | `js/12-resolution.js`, `style.css` |
| 5 Router, status, glossary hooks | `js/09-ui.js`, `js/04-transport.js`, `js/07-tools.js` |
| 6 Docs and full verification | `AGENTS.md`, `PRODUCT.md`, `README.md` |

Tasks 2–5 land concurrently, so each must tolerate the others being absent: guard on missing DOM ids and missing globals so no `pageerror` appears mid-wave. A task is done when its own tests (named below) pass and no previously passing test regresses; the full suite goes green after Task 5.

## Shared contracts

**State and constants (Task 2 defines, in `js/01-core.js` and `js/02-audio.js`):**

```js
// 01-core.js
DEF() gains      res:{bits:0,bw:0}      // 0 = Original; bits in RES_BIT_STEPS, bw in Hz from RES_BW_STEPS
MODES.res = 'Audio resolution'
// 02-audio.js
const RES_BIT_STEPS=[12,8,6,4], RES_BW_STEPS=[16000,12000,8000,5000], RES_HEADROOM=2;
function quantCurve(bits:number):Float32Array
function resTargets(res:{bits:number,bw:number}, byp:boolean, nyq:number):{wet:0|1, bits:number, cutoff:number}
// graph nodes added by buildGraph(c): g.resDry (Gain), g.resWet (Gain), g.resLp (array of 2 BiquadFilterNode, lowpass, Butterworth Q = BUTTER_Q), g.resQ (WaveShaperNode)
```

**DOM ids inside `<section class="sec ws-view ws-lab" id="resolution">` (Task 3 creates, Task 4 consumes):**
`#resRate` (select; option values `22050 32000 44100 48000 96000 192000`, default 44100), `#resBits` (select; `8 16 24`, default 16), `#cvRes` (canvas), `#resNyq #resDr #resKbps #resMb` (readout spans), `#resLine` (p, `aria-live="polite"`), `#resBitChips` and `#resBwChips` (empty `div.chips`, Task 4 fills them), `#resStatus` (p.hint.live-readout, `aria-live="polite"`), `#resNote` (static honesty note), `#resTable` inside `div.res-tablewrap`, `#resSources` (list of source links).

**Page-level JS (Task 4 defines in `js/12-resolution.js`, global):**

```js
function resMath(rate:number, bits:number):{nyquist:number, dr:number, kbps:number, mbPerMin:number}
function resLine(rate:number, bits:number):string
function syncRes():void   // refresh chips, readouts, status, canvas; safe to call before the DOM exists
```

---

### Task 1: Failing tests and scaffold

**Files:**
- Modify: `tests.html` (insert new tests above the line `(async function run(){`)
- Create: `js/12-resolution.js` (only `'use strict';` and a one-line comment)
- Modify: `index.html` (add `<script src="js/12-resolution.js?v=TAG"></script>` after the `11-summary.js` line; change every `?v=20261215` to the new TAG)

**Interfaces:**
- Produces: the shared contracts above, as failing tests.

- [ ] **Step 1: Write the tests.** Tests run inside the app iframe with `fn.toString()` evaluated there, so use globals directly and no outer variables. Add exactly these (names are the ownership keys used below):

```js
test('Resolution: explorer maths and plain-language line',()=>{          // owner Task 4
  const a=resMath(44100,16);
  assert(a.nyquist===22050&&Math.abs(a.dr-96.32)<.1&&Math.abs(a.kbps-1411.2)<.01&&Math.abs(a.mbPerMin-10.584)<.01,'CD row');
  const b=resMath(192000,24);
  assert(b.nyquist===96000&&Math.abs(b.dr-144.48)<.1&&b.kbps===9216&&Math.abs(b.mbPerMin-69.12)<.01,'24/192 row');
  assert(resMath(48000,24).kbps===2304&&resMath(96000,24).kbps===4608,'24/48 and 24/96 data rates');
  assert(/Captures up to 48 kHz/.test(resLine(96000,24))&&/Nothing above 20 kHz is audible/.test(resLine(96000,24)),'96 kHz line');
  assert(/Captures up to 11.025 kHz/.test(resLine(22050,16)),'22.05 kHz line');
});
test('Resolution: quantizer curve has 2^bits levels inside full scale',()=>{   // owner Task 2
  [4,6,8,12].forEach(bits=>{
    const c=quantCurve(bits),n=c.length,seen=new Set();
    for(let i=0;i<n;i++){
      const s=(-1+2*i/(n-1))*RES_HEADROOM;                 // signal value this point stands for
      if(s>=-1&&s<1)seen.add(+(c[i]*RES_HEADROOM).toFixed(9));
      if(i)assert(c[i]>=c[i-1],'curve must not decrease');
    }
    assert(seen.size===2**bits,bits+'-bit: expected '+2**bits+' levels, got '+seen.size);
    assert(Math.max(...c.map(Math.abs))<=1,'curve stays inside [-1,1]');
  });
});
test('Resolution: stage targets honour bypass and clamp the cutoff below Nyquist',()=>{  // owner Task 2
  const keep={bits:8,bw:12000};
  assert(resTargets(keep,true,22050).wet===0,'bypass routes dry');
  assert(keep.bits===8&&keep.bw===12000,'bypass must not touch P.res values');
  const t=resTargets({bits:8,bw:12000},false,22050);
  assert(t.wet===1&&t.bits===8&&t.cutoff===12000,'active stage');
  assert(resTargets({bits:0,bw:0},false,22050).wet===0,'Original is dry');
  assert(resTargets({bits:0,bw:30000},false,22050).cutoff<22050,'cutoff clamped below Nyquist');
  assert(resTargets({bits:6,bw:0},false,22050).cutoff<22050,'bits-only keeps the filter transparent');
});
test('Resolution: leaving the lab resets P.res and commit clears bypass',()=>{   // owner Task 2
  const own=P.owner;
  engage('res');P.res={bits:8,bw:5000};
  P.bypass=true;commit();assert(P.bypass===false&&P.res.bits===8,'commit resets bypass, keeps settings');
  engage('eq');assert(P.res.bits===0&&P.res.bw===0,'engage(eq) resets P.res');
  stopTrack();P.owner=own;resetAll();
});
test('Resolution: degrade stage in the graph attenuates highs and does not clip',async()=>{  // owner Task 2
  const sr=44100;
  async function tone(wet,cut){
    const oc=new OfflineAudioContext(2,sr/2,sr),g=buildGraph(oc);
    const o=oc.createOscillator();o.frequency.value=10000;o.connect(g.bias);o.start();
    g.resDry.gain.value=wet?0:1;g.resWet.gain.value=wet?1:0;g.resLp.forEach(f=>f.frequency.value=cut);
    const d=(await oc.startRendering()).getChannelData(0);let s=0;for(let i=sr/4;i<d.length;i++)s+=d[i]*d[i];return Math.sqrt(s/(d.length-sr/4));
  }
  const dry=await tone(false,20000),wet=await tone(true,5000);
  assert(dry>.01&&wet<dry*.1,'5 kHz band-limit must cut a 10 kHz tone by >20 dB (dry '+dry.toFixed(4)+', wet '+wet.toFixed(4)+')');
  const oc=new OfflineAudioContext(2,sr*11,sr),g=buildGraph(oc),D={};
  g.resDry.gain.value=0;g.resWet.gain.value=1;g.resQ.curve=quantCurve(4);
  BUS.forEach(b=>D[b.n]=g[b.n].in);for(let s=0;s<64;s++)scheduleStep(oc,D,s,.05+s*STEP);
  const l=(await oc.startRendering()).getChannelData(0);let pk=0,sum=0;for(let i=0;i<l.length;i++){pk=Math.max(pk,Math.abs(l[i]));sum+=l[i]*l[i]}
  assert(pk<1.2&&Math.sqrt(sum/l.length)>.02,'4-bit mix: no clipping and still audible, peak '+pk.toFixed(2));
});
test('Resolution: view is registered, in the nav, and searchable',()=>{       // owner Task 5 (nav link: Task 3)
  assert(WS_VIEWS.resolution&&WS_VIEWS.resolution.cat==='Tools & Reference'&&WS_VIEWS.resolution.title==='Audio resolution'&&WS_VIEWS.resolution.splitLab===true,'WS_VIEWS entry');
  const i=WS_SEQ.indexOf('resolution');assert(i>0&&WS_SEQ[i-1]==='pricing'&&WS_SEQ[i+1]==='glossary','sits between pricing and glossary');
  const links=$$('#navList a[data-view]').map(a=>a.dataset.view),k=links.indexOf('resolution');
  assert(k>0&&links[k-1]==='pricing'&&links[k+1]==='glossary','nav link order');
  assert(document.querySelector('#navList a[data-view="resolution"]').dataset.owner==='res','nav link carries data-owner="res"');
  assert(SEARCH_INDEX.some(r=>r.type==='view'&&r.id==='resolution'),'quick search finds the page');
});
test('Resolution: glossary rows point to the page',()=>{                      // owner Task 5
  ['Sample rate','Bit depth','Lossless vs lossy','Hi-Res Audio'].forEach(n=>assert(GL.some(r=>r[0]===n&&r[3]==='#resolution'),n+' row'));
});
test('Resolution: page structure, comparison table and sources',()=>{         // owner Task 3
  const sec=document.getElementById('resolution');
  assert(sec&&sec.classList.contains('ws-view')&&sec.classList.contains('ws-lab'),'section classes');
  ['resRate','resBits','cvRes','resNyq','resDr','resKbps','resMb','resLine','resBitChips','resBwChips','resStatus','resNote','resTable','resSources'].forEach(id=>assert(document.getElementById(id),'#'+id));
  assert(document.querySelectorAll('#resTable tbody tr').length>=10,'table rows');
  const ext=a=>/^https:\/\//.test(a.getAttribute('href')||'');
  const src=[...document.querySelectorAll('#resSources a')].filter(ext);
  assert(src.length>=20,'expected the spec source list, got '+src.length);
  src.forEach(a=>assert(a.target==='_blank'&&/noopener/.test(a.rel)&&/noreferrer/.test(a.rel),'rel/target: '+a.href));
  const listed=new Set(src.map(a=>a.href));
  [...sec.querySelectorAll('a')].filter(ext).forEach(a=>assert(listed.has(a.href),'external link missing from #resSources: '+a.href));
  assert(document.querySelector('.home-side a[href="#resolution"]'),'home figure index links to the page');
});
```

- [ ] **Step 2: Create the stub and the script line.** `js/12-resolution.js` holds only `'use strict';`. Add the script tag after `11-summary.js`. Replace the tag `20261215` with a different `YYYYMMDD` (today's date if it differs, otherwise the next day) on `style.css` and **every** `js/` script in one search-and-replace.

- [ ] **Step 3: Run the suite.** Start or reuse the server on 8765, open `/tests.html`, wait for `window.__results`. Expected: the 8 new `Resolution:` tests FAIL, every older test PASS (including the cache-busting test), zero `pageerror`.

---

### Task 2: Audio core (parallel wave)

**Files:**
- Modify: `js/01-core.js` (`DEF` at line ~115, `MODES` at line ~117)
- Modify: `js/02-audio.js` (`buildGraph` ~16-59, `applyParams` ~74-101, `engage` ~251-263)

**Interfaces:**
- Produces: the "State and constants" contract above.
- Consumes: `BUTTER_Q`, `dB`, `clamp` from `js/01-core.js`.

Owns tests: `Resolution: quantizer curve…`, `…stage targets…`, `…leaving the lab…`, `…degrade stage in the graph…`.

- [ ] **Step 1: Run the four owned tests; confirm they fail** (ReferenceError on `quantCurve` / `resTargets`).
- [ ] **Step 2: State.** Add `res:{bits:0,bw:0}` to `DEF()`; add `res:'Audio resolution'` to `MODES`. In `engage()` add `if(owner!=='res')P.res=d.res;` next to the `bias` reset.
- [ ] **Step 3: `quantCurve(bits)`** in `js/02-audio.js`. Returns a `Float32Array` of `2**bits * RES_HEADROOM * 8 + 1` points covering shaper input `[-1,1]`, where input `x` stands for signal `s = x*RES_HEADROOM`. Mid-tread uniform quantizer with step `2/2**bits` in signal units: `h = 2**(bits-1); k = clamp(Math.round(s*h), -h, h-1); y = k/h`; store `y/RES_HEADROOM`. The curve is memoized per `bits` (a plain object), because switching chips must not rebuild it each time.
- [ ] **Step 4: `resTargets(res, byp, nyq)`.** Pure function. `wet` is 1 only when not bypassed and `res.bits||res.bw`; `bits = res.bits`; `cutoff = res.bw ? Math.min(res.bw, nyq*0.97) : nyq*0.97`. It never mutates `res`.
- [ ] **Step 5: Graph stage in `buildGraph(c)`.** Replace `g.bias.connect(g.master)` with: `bias -> resDry -> master` and `bias -> resPre (Gain 1/RES_HEADROOM) -> resLp[0] -> resLp[1] -> resQ (WaveShaper, curve null, oversample 'none') -> resPost (Gain RES_HEADROOM) -> resWet -> master`. Initial gains: `resDry 1`, `resWet 0`. Lowpass filters use `BUTTER_Q`, initial frequency `c.sampleRate*0.45`. Put the shaper after the filters so the filtered signal is what gets quantized.
- [ ] **Step 6: `applyParams()`.** Compute `const t2=resTargets(P.res,byp,ctx.sampleRate/2)`. Set `G.resWet.gain` to `t2.wet` and `G.resDry.gain` to `1-t2.wet` with `setTargetAtTime(...,t,.02)`; set both `G.resLp[i].frequency` to `t2.cutoff` with `setTargetAtTime`; set `G.resQ.curve = t2.bits ? quantCurve(t2.bits) : null` only when it changed (compare to the last assigned bits stored on `G.resBits`). Note: the existing `byp` handling for other effects stays as is.
- [ ] **Step 7: Run the four owned tests**; expected PASS. Run the full suite: no older test regresses.

---

### Task 3: Page markup and copy (parallel wave)

**Files:**
- Modify: `index.html` — nav link after line 86 (`#pricing`), new `<section>` after the `#pricing` section's closing tag and before `#checklist` (the section order in the file does not affect routing; keep it next to pricing for readability), home figure `<li>`, Technicality pointer.

**Interfaces:**
- Produces: the DOM ids and class names in "Shared contracts".
- Consumes: nothing.

Owns test: `Resolution: page structure, comparison table and sources` and the nav-link assertions of the registration test.

- [ ] **Step 1: Run the owned test; confirm it fails.**
- [ ] **Step 2: Nav link.** `<a href="#resolution" data-view="resolution" data-owner="res"><span>Audio resolution</span><i class="nav-dot" aria-hidden="true"></i></a>` between the `pricing` and `glossary` links.
- [ ] **Step 3: Section.** `<section class="sec ws-view ws-lab" id="resolution">` copying the structure of an existing split-pane lab (read `#multipoint`, around lines 664-709, and mirror its `.sec-head`, `.lab`, `.prose` and `prose-more` markup). Left `.lab`: lab challenge line ("Try this …"), the Explorer (`#resRate`, `#resBits`, `#cvRes` with an `aria-label`, readouts, `#resLine`), the Degrade block (`#resBitChips`, `#resBwChips`, `#resStatus`, `#resNote`). Right `.prose`: the five parts listed under "Right pane: the theory" in the spec, with the table inside `div.res-tablewrap > table#resTable.res-table` (thead + 10 tbody rows exactly as in the spec's "Comparison table rows") and `#resSources` as grouped lists. Use the spec's copy and numbers verbatim; PCM data rates are 1,411 / 2,304 / 4,608 / 9,216 kb/s. Sources are exactly the spec's list, each with a one-line note, `target="_blank" rel="noopener noreferrer"`. Do not state channel matching or noise floor as sourced causes. The `#resNote` text: "This lab can only make audio worse. It cannot show 24/192 against CD, and the built-in track is already a 44.1 kHz MP3."
- [ ] **Step 4: Home figure.** Add item 9 to `ol.fig-index`: `<li><a href="#resolution"><span class="fi-n num">9</span><span class="fi-t">Audio resolution</span><span class="fi-s">Sample rate, bit depth, codecs</span></a></li>`.
- [ ] **Step 5: Technicality pointer.** In the Technicality overview sentence that defines **resolution** as fine detail, append: ` Digital file resolution is a different thing: see <a href="#resolution">Audio resolution</a>.`
- [ ] **Step 6: Run the owned test**; expected PASS. Run `All #anchor links…`: PASS. Open the page and confirm the section is reachable once Task 5 lands (until then it is simply hidden).

---

### Task 4: Explorer and Degrade UI (parallel wave)

**Files:**
- Modify: `js/12-resolution.js` (replace the stub)
- Modify: `style.css` (new rules near the other lab styles; tokens only; reduced-motion respected)

**Interfaces:**
- Consumes: `$`, `$$`, `chipRow`, `markChip`, `autoCanvas`, `theme`, `engage`, `commit`, `P`, `RES_BIT_STEPS`, `RES_BW_STEPS`, `ctx`, `playing` (all global).
- Produces: `resMath`, `resLine`, `syncRes` (contract above).

Owns test: `Resolution: explorer maths and plain-language line`.

- [ ] **Step 1: Run the owned test; confirm it fails.**
- [ ] **Step 2: `resMath(rate,bits)`** returns `{nyquist: rate/2, dr: 6.02*bits, kbps: rate*bits*2/1000, mbPerMin: rate*bits*2*60/8/1e6}`.
- [ ] **Step 3: `resLine(rate,bits)`** returns `Captures up to N kHz.` (N = `+(nyquist/1000).toFixed(3)`), then exactly one of: `That just covers the audible band.` (20000 <= nyquist <= 24000, so 44.1 and 48 kHz), `Nothing above 20 kHz is audible.` (nyquist > 24000), `Anything above N kHz is lost; you may hear it.` (nyquist < 20000, same N as above), then ` Dynamic range about X dB.` (X = `Math.round(dr)`).
- [ ] **Step 4: Explorer wiring.** `#resRate` / `#resBits` `change` events update `#resNyq` (kHz), `#resDr` (dB), `#resKbps`, `#resMb`, `#resLine` and redraw `#cvRes`. `#cvRes` via `autoCanvas`, following `drawIso` in `js/07-tools.js` (lines ~222-248): log x axis from 20 Hz to 100 kHz, audible band 20 Hz-20 kHz shaded with a token color, a vertical Nyquist marker with a label (for example "Nyquist 48 kHz"), the region above Nyquist dimmed. Canvas has an `aria-label`.
- [ ] **Step 5: Degrade chips.** `chipRow('#resBitChips', [['0','Original'],['12','12-bit'],['8','8-bit'],['6','6-bit'],['4','4-bit']], k=>{engage('res');P.res=Object.assign({},P.res,{bits:+k});commit()})`. `#resBwChips`: `[['0','Original'],['16000','16 kHz (≈ 32 kHz sampling)'],['12000','12 kHz (≈ 24 kHz)'],['8000','8 kHz (≈ 16 kHz)'],['5000','5 kHz (≈ 10 kHz)']]` setting `bw`. Build the chip lists from `RES_BIT_STEPS` / `RES_BW_STEPS` so the two files cannot drift. Shown state: `markChip` with `P.owner==='res'?P.res.bits:0` (and `.bw`), so Original shows when another lab owns the chain.
- [ ] **Step 6: `syncRes()`** refreshes the chips, readouts, `#resStatus` ("Your device is running at N Hz" from `ctx.sampleRate`, else "Start playback to see your device's sample rate") and the canvas. It returns immediately if `#cvRes` is missing, and the file wires events only when the ids exist. Call `syncRes()` once at the end of the file.
- [ ] **Step 7: CSS.** Explorer grid, readouts, `.res-tablewrap{overflow-x:auto}`, `.res-table` and sources list styles with existing tokens; no new colors. Mobile 390 px: no page-level horizontal overflow.
- [ ] **Step 8: Run the owned test**; expected PASS; no `pageerror` while Tasks 2, 3 and 5 are not yet merged.

---

### Task 5: Router, nav status, transport label, glossary (parallel wave)

**Files:**
- Modify: `js/09-ui.js` (`WS_VIEWS` line 3, `WS_SEQ` line 23, `syncNavStatus` ~183-190, `syncAll` ~401)
- Modify: `js/04-transport.js` (`modeLabel` ~58-66)
- Modify: `js/07-tools.js` (`GL` rows near line ~573)

**Interfaces:**
- Consumes: `P.res` and `MODES.res` (Task 2), `syncRes` (Task 4, guarded with `typeof`).

Owns tests: `Resolution: view is registered…` (router and search parts) and `Resolution: glossary rows…`.

- [ ] **Step 1: Run the owned tests; confirm they fail.**
- [ ] **Step 2: Router.** Add `resolution:{cat:'Tools & Reference',title:'Audio resolution',splitLab:true}` after `pricing`; insert `'resolution'` between `'pricing'` and `'glossary'` in `WS_SEQ`.
- [ ] **Step 3: Nav status.** In `syncNavStatus()` add `else if(P.owner==='res')activeView='resolution';`. In `syncAll()` add `if(typeof syncRes==='function')syncRes();` beside the `syncBias` guard.
- [ ] **Step 4: Transport label.** In `modeLabel` add a `res` case in the style of the `bias` one: `'Audio resolution ('+parts.join(', ')+')'` where parts hold `N-bit` and/or `N kHz band` for non-zero fields, and the label is just `Audio resolution` when both are 0.
- [ ] **Step 5: Glossary rows** (format `[name, definition, zone, anchor]`, zone `'-'`): `Sample rate` ("How many times per second the signal is measured. By Nyquist, any rate above twice the highest frequency captures it fully; 44.1 kHz already covers all audible sound."), `Bit depth` ("Number of steps per sample. It sets the noise floor: about 6 dB of dynamic range per bit, so 16-bit is about 96 dB."), `Lossless vs lossy` ("Lossless formats (FLAC, ALAC) keep every sample; lossy ones (MP3, AAC, Opus, LDAC) discard data to save space."), `Hi-Res Audio` ("Industry label for 24-bit / 96 kHz or better. It is a certification threshold; blind tests rarely find it audible."), all with anchor `#resolution`. Append to the `Detail / clarity` definition: ` File resolution is a separate topic; see Audio resolution.` (keep its `#map` link).
- [ ] **Step 6: Run the owned tests**; expected PASS (the nav-link assertions pass once Task 3 lands). Run the full suite: `Glossary table: valid links…` still PASSES.

---

### Task 6: Docs and full verification

**Files:**
- Modify: `AGENTS.md` (file table: add `js/12-resolution.js`; mention the `res` owner and `P.res` in the A/B Bypass invariant; add the new page to the Current UI Architecture list), `PRODUCT.md` (Capabilities and Constraints: add the Audio resolution page; remove "10-step" drift only if you touch that line), `README.md` (file table and Reference bullet).

**Interfaces:** Consumes everything above.

- [ ] **Step 1: Docs.** Make the three edits above. English only.
- [ ] **Step 2: Full suite.** `http://localhost:8765/tests.html`, wait for `window.__results`. Expected: every test PASS, 0 failures; zero `pageerror`, zero `console.error`.
- [ ] **Step 3: Desktop 1440x900** (Playwright Chromium): open `#resolution`; no double scrollbar or overflow on `document.documentElement`; `.lab` left of `.prose`; every `<canvas>` in the active view has width and height > 0; chips A/B with key `B` flips `P.bypass` and keeps `P.res`; press Space inside `#resRate` and confirm playback does not toggle.
- [ ] **Step 4: Mobile 390x844:** no horizontal overflow on the document; `#resTable` scrolls inside `.res-tablewrap`; sidebar drawer opens and closes; collapsed transport bar stays compact.
- [ ] **Step 5: Reload test:** load `http://localhost:8765/#resolution` fresh (clear `sessionStorage`); canvas sized > 0, nav item marked active, pager shows Previous = Budget vs expensive and Next = Glossary, no console error. Then start playback, pick 8-bit and 8 kHz, confirm the transport label reads "Audio resolution (8-bit, 8 kHz band)" and the nav dot shows.
- [ ] **Step 6: Links.** `curl -s -o /dev/null -L -w "%{http_code}"` each URL in `#resSources`; 200 expected. Two are known to return 403 to scripts (Sound Devices, the Reiss DOI); open those two in a browser and report. Replace any dead link with its archived copy from the spec or drop it.
- [ ] **Step 7: Report** the results and the 403 outcomes. Commit only if the user asks.
