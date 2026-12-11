# Audio Lab for IEMs & Headsets

An interactive listening lab for IEMs and headphones: concise acoustic theory paired with real-time Web Audio experiments for tonal terms (muddy, boxy, shouty, piercing, sibilance, bass tuck, air), technicalities (soundstage, separation, coherence, minimum-phase transients), enclosure acoustics (open/closed-back/ANC), modern IEM drivers (DD, BA, planar, EST, BCD, PZT, xMEMS), ear training quizzes, and calibration tools (tone sweep, IEM seal check, ISO 226 loudness bias, L/R/phase check, A/B device comparison checklist). All processing runs locally in the browser via the Web Audio API.

## Running Locally

The page loads the built-in demo track via `fetch`, so serve it over HTTP rather than opening `index.html` directly from `file://`.

```bash
python -m http.server 8765
```

Then open `http://localhost:8765/` (use `http://`, not `https://`).

## Automated Tests

Open `http://localhost:8765/tests.html`. It loads the application inside a hidden same-origin iframe and tests the live functions: EQ curves, crossover alignment, synth track mix levels, source selection priority, A/B bypass & ANC parameters, modern drivers & tonal presets, guided course consistency, DOM integrity, and anchor links.

## Structure

| File | Contents |
| --- | --- |
| `index.html` | Workspace shell markup, lab views, segmented tabs, and transport bar |
| `style.css` | Light/dark theme tokens, Workspace App Shell layout, split-pane labs, and transport bar |
| `js/01-core.js` | Helpers, persistent theme toggle, and shared state (`P`) |
| `js/02-audio.js` | Audio graph (including `G.bias` & split noise rumble/mid paths), multi-track synth engine, Web Worker scheduler, and `pickSource()` |
| `js/03-plot.js` | Frequency plot (`FreqPlot`) with hover crosshair/dB readout and shadow filter responses |
| `js/04-transport.js` | Bottom transport bar, A/B Bypass (`P.bypass`), source switcher, drag-and-drop audio, and seek |
| `js/05-tonality.js` | Frequency map (`TERMS`), vocals lab (`Vox`), and interactive drag-bar timbre lab (`Tim`) |
| `js/06-technicality.js` | Tabbed Punch & Transients, click-to-mute Soundstage, Open/Closed/ANC, 7 Driver types, Coherence, and Multipoint |
| `js/07-tools.js` | Tone sweep & IEM seal check, L/R/phase check, ISO 226 Loudness Bias, Ear Training Quiz, A/B comparison checklist, and filterable glossary (`GL`) |
| `js/08-course.js` | Fullscreen 10-step guided course with auto-checking interactive missions |
| `js/09-ui.js` | Workspace router (`wsOpen`), sidebar quick search, lab focus mode, keyboard shortcuts, and audio status |

Scripts load sequentially as classic `<script>` tags and share a single global scope, so load order in `index.html` matters.

### How the Audio Graph Works

- Single chain: per-instrument buses → crossover splitter → 9-band EQ → cup enclosure shelf → loudness bias gain (`G.bias`) → master limiter (`G.lim`).
- One active demo owner at a time (`P.owner`): EQ (`eq`), ear training quiz (`quiz`), stage (`stage`), open/closed/ANC (`enc`), coherence (`xo`), or loudness bias (`bias`). `engage()` resets other owners back to neutral.
- Source priority (`pickSource()`): the stage lab always uses the multi-track synth so instruments can pan and mute independently; other labs prefer a user-loaded track, then the built-in recording, and fall back to synth if unavailable.
- The synth scheduler ticks inside a Web Worker so playback stays steady even when the browser tab is backgrounded.

## Conceptual Source

The **tonality**, **technicality**, and **overlap** (timbre, warmth, texture) division, along with the transient (attack/decay) framing, is summarized in plain words from ["The Tonal-Technical Dichotomy: The IEF Evaluation System"](https://crinacle.com/2021/06/04/the-tonal-technical-dichotomy-the-ief-evaluation-system/) by Crinacle (In-Ear Fidelity, 2021), complemented with modern minimum-phase acoustics, B&K 5128 / JM-1 target discussions, Harman preference research by Dr. Sean Olive, and ISO 226 equal-loudness contours.

## Built-in Demo Track

“Two-Timing Lady” by Dazie Mae, licensed under [CC BY-NC-SA 3.0 US](https://creativecommons.org/licenses/by-nc-sa/3.0/us/). Non-commercial use with attribution; the audio file must remain unmodified. If `Dazie Mae - Two-Timing Lady.mp3` is missing, the lab falls back to the built-in multi-track synth.
