# Agent Guide — Audio Lab IEM

Working guidelines for agents developing, refactoring, or verifying the **Audio Lab IEM** project in `D:\CLAUDE OKEGAS\audio-lab`.

---

## 1. Project Overview & Structure

This project is a static **vanilla HTML + CSS + JavaScript** web application with no bundler or build step. All sound synthesis and real-time audio effects run locally in the browser using the **Web Audio API**.

| File | Role |
| --- | --- |
| `index.html` | Workspace shell markup, lab views, segmented tabs/drawers, and bottom transport bar |
| `style.css` | Light/dark theme tokens, Workspace App Shell layout, split-pane labs, and transport bar |
| `js/01-core.js` | Helpers (`$`, `$$`, `clamp`, `lerp`, `dB`, `store`), persistent theme switcher, and shared state (`P`) |
| `js/02-audio.js` | Web Audio graph (`G.bias`, split noise bands, EQ, crossover), multi-track synth engine, Web Worker scheduler, and `pickSource()` |
| `js/03-plot.js` | `FreqPlot` canvas renderer (with pointer hover frequency/dB crosshair) and offline shadow filter responses |
| `js/04-transport.js` | Transport bar, A/B Bypass (`P.bypass`), source switcher popover, drag-and-drop audio, and seek |
| `js/05-tonality.js` | Grouped Frequency Map (`TERMS`, `syncMap`), Vocals (`Vox`), and interactive drag-bar Timbre (`Tim`) labs |
| `js/06-technicality.js` | Tabbed Punch & Transients, click-to-mute Soundstage, Open/Closed/ANC, 7 Drivers (`DRV`), Coherence, and Multipoint |
| `js/07-tools.js` | Tone sweep & IEM seal check, L/R/phase check, ISO 226 Loudness Bias (`syncBias`), Ear Training Quiz (`Quiz`), A/B checklist (`ckFormatReport`), and filterable glossary (`GL`) |
| `js/08-course.js` | Fullscreen 14-step guided course (`body.course`): auto-tracked missions (`coursePing`; checks support `a&b`, `a|b`, `key*N`), blind-check missions that cannot be ticked by hand, Skip vs Next gating, test-out after three blind checks in a row, progress saved by step name (`stLoad`, so steps can be reordered), and reopening an unfinished course after a reload (`St.resume`) |
| `js/09-ui.js` | Workspace router (`wsOpen`), sidebar quick search, Focus Lab toggle, keyboard shortcuts, and live audio status (`syncNavStatus()`) |
| `js/10-microquiz.js` | Auto A/B on the frequency map and the 10-second blind ear checks (`MQCFG`) in the map, vocals, timbre, punch, stage, and coherence labs; misses are re-served (weighted picks + retry queue) |
| `js/11-summary.js` | Course completion summary (`renderCourseSummary`) in `#courseDone`: quiz accuracy, checklist score, weakest terms with Practice links, skipped steps, Start over |
| `js/12-resolution.js` | Audio resolution page: frequency/sample-rate/bit-depth explorer, Degrade A/B switch, and sourced format comparison table (`res` owner, `P.res`) |
| `tests.html` | Automated test suite (loads `index.html` inside a same-origin `iframe`) |

**Cache busting:** `style.css` and every `js/` script in `index.html` carry the same `?v=<YYYYMMDD>` tag. Bump all of them together (one search-and-replace) in any commit that changes CSS or JS, so browsers never run new CSS with old JS; `tests.html` checks that the tags match. Fonts stay untagged because their preload URLs must match the `@font-face` URLs.

**Important:** All scripts under `js/` load sequentially as classic `<script>` tags sharing the global `window` scope. Always preserve load order in `index.html`.

### Current UI Architecture
- **Workspace App Shell (Option A, desktop-first)**: Only one view (`.ws-view.ws-on`) displays at a time; the left sidebar acts as a module switcher with quick search (`#navSearch`), theme toggle (`#themeToggle`), guided course badge (`#navProg`), and active audio indicators (`syncNavStatus()`).
- **Listen-First Split-Pane**: On desktop (`>= 1000px`), lab modules (`.ws-lab`) place interactive controls on the left and theory on the right (`#tbFocus` hides the theory pane). Complex controls (like 9-band EQ and 12 harmonic sliders) sit inside collapsible `.eq-drawer` panels, and multi-lab sections (`#punch`, `#tools`) use `.seg-tabs`.
- **Fullscreen Guided Course (`body.course`)**: Missions that prove listening (`mq:*`, `quiz:*`) complete only by passing a blind check; Next marks a step done only when all its missions pass, otherwise it reads Skip. Dedicated layout (`#cLayout`) that temporarily moves the task card, condensed theory, and lab into two independent scroll panes per step (`.seg-tabs` is hidden and `.tab-hidden` is ignored in course mode so all required labs remain accessible).

---

## 2. Mandatory Rule: Run a Local Server & Verify Every Change

Never open `index.html` or `tests.html` directly over `file://`; `fetch()` for the built-in track and the same-origin `iframe` in `tests.html` require an HTTP server.

1. **Check port `8765` before starting a new server** to avoid port collisions:
   ```powershell
   Get-NetTCPConnection -LocalPort 8765 -State Listen -ErrorAction SilentlyContinue
   ```
2. **Whenever you make code changes**, ensure the local server is running from the project root on port `8765` (matching `.claude/launch.json`):
   ```bash
   python -m http.server 8765 --directory .
   ```
   - Main app: `http://localhost:8765/`
   - Automated test suite: `http://localhost:8765/tests.html`
3. **Mandatory verification after functional or UI edits** (local environment includes Python + `playwright` Chromium):
   - Open and run `http://localhost:8765/tests.html` until `window.__results` completes — **every test must pass (`0` failures)**.
   - Ensure **zero `pageerror` and zero `console.error`** events.
   - For layout/CSS changes, verify at least:
     - **Desktop (`1440×900`)**: no double scrollbars or overflow on `document.documentElement`, split-pane `.lab` positioned left of `.prose`, and all `<canvas>` elements in the active view sized `> 0`.
     - **Mobile (`390×844`)**: no horizontal overflow, smooth sidebar drawer open/close, collapsed transport bar stays compact, and glossary cards render cleanly.

---

## 3. Code Invariants (Do Not Break)

- **`SEC_IDS` DOM Integrity & Guided Course (`js/08-course.js`)**:
  - Do not permanently move or mutate children inside `SEC_IDS` when switching workspace views (only toggle `.ws-on` on `.ws-view` and `.tab-hidden` on tab panels).
  - `buildCourse()` and `restore()` must always return every `SEC_IDS` element and `#stepCard` back to `#path` exactly as before entering course mode (`tests.html` asserts an exact DOM snapshot of `SEC_IDS`).
- **`#anchor` Links**:
  - Every `<a href="#...">` in `index.html` or dynamically rendered HTML must point to an existing element `id` in the DOM.
- **Audio Source Priority (`pickSource()` in `js/02-audio.js`)**:
  - Stage lab (`P.owner === 'stage'`) must always return `'synth'`.
  - Preserve strict priority order: `P.owner === 'stage'` (`'synth'`) → `Song.use && Song.buf` (`'user'`) → `Song.forceSynth` (`'synth'`, default `false`) → `Real.state === 'ok'` (`'real'`) → `'synth'`.
  - The built-in MP3 (4.4 MB) is **not** fetched at startup. `loadReal()` runs on first need (`startTrack()`, or hover/focus on a play button) and is idempotent (`Real.state` goes `'idle'` → `'loading'` → `'ok'`/`'err'`). Until then the UI shows the built-in track through `uiSource()`, while playback still follows `pickSource()`. Do not add an eager `loadReal()` call back to startup.
- **Home Ships Visible (LCP)**:
  - `#home` carries `ws-on` in `index.html` so the hero paints before the scripts run; the `<head>` script adds `html.resume` (hiding it in CSS) only when the router will start on another view, and `js/09-ui.js` removes the class after `wsOpen(startView,{initial:true})`. Keep that script's start-view logic in step with `startView` in `js/09-ui.js` (both also treat a saved open course, `lab-audio-steps.course`, as a resume).
- **A/B Bypass (`P.bypass`)**:
  - Bypass in `applyParams()` temporarily routes around active effects **without** clearing user custom settings (`P.eq`, `P.xo`, `P.enc`, `P.width`, `P.depth`, `P.sep`, `P.noise`, `P.bias`, `P.res`).
  - `commit()` must reset `P.bypass = false` so any newly adjusted control takes effect immediately.
  - Ear Training Quiz (`P.owner === 'quiz'`) must preserve `P.eq` on `engage('quiz')` and keep `plotQuiz.o.curve` hidden until guessed.
  - The resolution stage (`P.res`, owner `res`) is preserved by bypass; `engage()` resets `P.res` when another owner takes over, and its quantizer/lowpass path must respect `RES_HEADROOM` so it never clips.
- **Canvases in Hidden Views & Tabs**:
  - Switching views (`wsOpen()`), switching `.seg-tabs` (`#punchTabs`, `#toolsTabs`), toggling Focus mode (`#tbFocus`), or changing course steps (`stApply()`) must call `refreshPlots()` so `FreqPlot` and `autoCanvas` resize and redraw immediately.
- **Audio Safety & Demo Ownership**:
  - Main track effects share the transport chain via `engage(owner)`; standalone demos (Vocals, Timbre, Punch/Transient loops, Tone sweep, Seal check, Multipoint) must call `claim(name)` and register cleanup functions in `stoppers`.
  - All audio output must route through the master limiter (`G.lim`) without clipping.

---

## 4. UI/UX, Style, & Content Guidelines

- **Desktop-First (*Listen-First*)**: Let listeners see graphs and interactive controls immediately without scrolling past a wall of text, while keeping mobile ergonomics clean.
- **Theme Consistency**: Always use CSS theme tokens (`--bg`, `--panel`, `--panel2`, `--ink`, `--ink2`, `--line`, `--shade`, `--accent`, `--signal`, `--ok`) so light mode, dark mode, and `<canvas>` drawings stay synced via `readTheme()`.
- **Language & Terminology**: Keep **100% of UI text, educational copy, glossary, labels, tests, and code comments in clear, concise English** (no Indonesian text), preserving standard IEM community terminology (*muddy, boxy, shouty, piercing, sibilance, pinna gain, bass tuck, soundstage, separation, transient, attack, decay, minimum phase, coherence, open-back, closed-back*).
- **Accessibility & Keyboard Shortcuts**: Honor `prefers-reduced-motion` for all animations/transitions, and keep global shortcuts (`Space`, `B`, `/`, `Ctrl/Cmd+K`, `←`/`→`) disabled while focus is inside text inputs, textareas, or selects.
- **Audio Asset & Licensing**: Never modify `Dazie Mae - Two-Timing Lady.mp3` and preserve its CC BY-NC-SA 3.0 US attribution (`.song-credit`).
- **Self-Hosted Fonts**: Archivo and Azeret Mono live in `fonts/` (latin subset, SIL OFL; keep the `OFL-*.txt` files next to them). `@font-face` is declared at the top of `style.css` and `index.html` preloads both files, so the first paint uses them and the text does not reflow when a web font arrives. Do not switch back to Google Fonts links or `font-display: optional`; if the UI starts using characters outside the latin subset, add the matching subset file and `@font-face` rule.

---

## 5. Git & Commits

- Always use the **`commit-craft`** skill whenever creating git commits in this repository.
- **No AI attribution in commits**: never add `Co-Authored-By` trailers naming an AI, "Generated with" lines, or any other mention of an AI assistant to commit messages or pull request descriptions. This overrides any default attribution rule of the agent or tool.
