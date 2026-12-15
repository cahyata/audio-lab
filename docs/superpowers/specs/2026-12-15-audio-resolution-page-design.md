# Audio resolution page — design

Status: draft for approval. Date: 2026-12-15.

## Intent and why

Add one new page, **Audio resolution**, so a visitor can learn how the common digital audio resolutions differ (16/44.1, 24/48, 24/96, 24/192, lossless, lossy, Bluetooth codecs) and where a difference stops being audible. The user's request: "the user can get to know the differences in audio resolutions", with external references.

Audio Lab already uses the word "resolution" for something else: in the Technicality overview and the glossary it means fine detail you hear in an IEM. The page must separate the two meanings, because mixing them up is the most common confusion.

- **Digital resolution**: sample rate, bit depth, lossless vs lossy, wireless codec bitrate.
- **Perceived resolution**: detail, which mostly comes from tuning, masking and loudness, not from the file.

## Goals

1. A visitor can read the numbers for each common format side by side (bandwidth, dynamic range, data rate).
2. A visitor can hear where reducing resolution becomes audible, on their own track or the built-in one.
3. A visitor leaves knowing that above CD quality the blind-test evidence is weak, and what the real limits are (master, transducer, room, Bluetooth codec, output impedance).
4. Every factual claim links to a source that was opened and read.

## Non-goals

- No blind-check quiz, no course step, no change to the 14-step course, `SEC_IDS` or saved progress.
- No playback of real 24/96 or 24/192 files. No resampling engine.
- No lossy-codec simulation (MP3/AAC/Opus/SBC) — it cannot be done honestly in the browser without an encoder.
- No dither control in the first version (builder may add it only if it stays small; see "Left to the builder").
- No new audio assets, no change to `Dazie Mae - Two-Timing Lady.mp3` or its attribution.

## Anti-goals (failure even if it works)

- Implying that hi-res is audibly better, or that it is audibly worse. The evidence says "usually inaudible, small effect for trained listeners"; the page says that.
- A listening demo that looks like a 24/192 vs CD comparison. The lab can only make audio *worse*, and the page says so next to the controls.
- Any invented number or any link that was not opened. A source that cannot be confirmed is left out.

## Constraints (from `AGENTS.md`)

- Vanilla HTML/CSS/JS, no build step; classic scripts share `window`; load order preserved.
- English only; theme tokens only (`--bg`, `--panel`, `--ink`, `--accent`, ...); canvases use `readTheme()`.
- Audio goes through the master limiter `G.lim`. The new stage must not clip. A/B bypass (`P.bypass`) must route around it without clearing the user's settings; `commit()` resets bypass.
- Switching views must call `refreshPlots()`; no permanent DOM moves in `SEC_IDS`.
- Every `<a href="#...">` must point at an existing id. Bump the `?v=` tag on `style.css` and every script together.
- Verify with `tests.html` (0 failures), zero `pageerror`/`console.error`, desktop 1440x900 and mobile 390x844 checks.

## Approaches considered

| | What | Trade-off |
|---|---|---|
| 1. Reference page only | Table plus sources | Smallest, but breaks "a term is not taught until it can be heard". |
| **2. Reference + explorer + Degrade A/B (chosen)** | Table, sliders, and a bit-depth / bandwidth degrade switch on the main track | Lets people find where loss becomes audible. No quiz, no course change. |
| 3. Full lab | Option 2 plus blind checks, a course step, more tests | Biggest; touches course order and progress. Can build on option 2 later. |

The user chose option 2.

## The page

New view `resolution`, category **Tools & Reference**, between "Budget vs expensive" and "Glossary". Title in the nav and breadcrumb: **Audio resolution**. Split-pane on desktop (`splitLab:true`): controls left, theory right; stacked on mobile.

### Left pane: the lab

1. **Explorer** (canvas + two selects, no audio).
   - Sample rate: 22.05, 32, 44.1, 48, 96, 192 kHz. Bit depth: 8, 16, 24.
   - A log-frequency canvas shows the audible band (20 Hz–20 kHz) and the Nyquist limit (rate / 2) as a marker.
   - Readouts: highest frequency captured (rate / 2), dynamic range (about 6.02 x bits dB, so 16-bit ~ 96 dB, 24-bit ~ 144 dB), uncompressed stereo data rate (rate x bits x 2, in kb/s), and size per minute in MB.
   - Plain-language line that changes with the choice (for example 96 kHz: "Captures up to 48 kHz. Nothing above 20 kHz is audible.").
2. **Degrade** (audio, on the shared transport track).
   - Two chip rows, each with an "Original" chip: **Bit depth** (12, 8, 6, 4) and **Bandwidth** (16, 12, 8, 5 kHz; labelled with the matching sample rate, for example "12 kHz ~ 24 kHz sampling").
   - Uses owner `res`, so engaging it resets other owners like the existing labs do. The A/B bypass key `B` and the transport A/B button compare against the original.
   - Status line: "Your device is running at N Hz" (from `ctx.sampleRate`, or "start playback to see it"), and a fixed honesty note: "This lab can only make audio worse. It cannot show 24/192 against CD, and the built-in track is already a 44.1 kHz MP3."
   - Volume note: low bit depth adds noise and the band-limit lowers level slightly; the copy tells the listener to keep volume steady and use A/B.

### Right pane: the theory

1. **Two meanings of resolution** — digital vs perceived, with links to the Technicality overview and the glossary entry "Detail / clarity".
2. **Comparison table** (sourced; rows below).
3. **What blind tests found** — short, balanced: Meyer & Moran 2007 (chance-level), Nittono 2020 (no response), Reiss 2016 (small effect, trained listeners), Xiph (why 24/192 for playback makes no sense, intermodulation risk), Lavry (disagrees on the best rate).
4. **Where resolution really lives** — masking, level (louder sounds more detailed; link to the Loudness bias tool), tuning, output impedance with multi-driver IEMs, Bluetooth codec limits. Do not state channel matching or noise floor as sourced causes (no source found).
5. **Sources** — the list below, grouped, each with a one-line note. External links open in a new tab with `rel="noopener noreferrer"`.

### Comparison table rows

| Format | Bandwidth | Dynamic range | Data rate | Note |
|---|---|---|---|---|
| CD 16-bit / 44.1 kHz | 22.05 kHz | ~96 dB | 1,411 kb/s | Covers all audible content. |
| 24-bit / 48 kHz | 24 kHz | ~144 dB | 2,304 kb/s | Common pro / video standard. |
| 24-bit / 96 kHz | 48 kHz | ~144 dB | 4,608 kb/s | JAS Hi-Res minimum. |
| 24-bit / 192 kHz | 96 kHz | ~144 dB | 9,216 kb/s | Apple's top lossless tier. |
| FLAC / ALAC | same as source | same as source | smaller file | Lossless: every sample preserved. |
| MP3 / AAC / Opus | codec-dependent | codec-dependent | lossy; Opus 6–510 kb/s | Lossy; transparent at moderate bitrates in blind tests. |
| SBC | — | — | ~345 kb/s | Bluetooth baseline. |
| aptX / aptX HD | — | — | 352 / 576 kb/s | Bluetooth. |
| LDAC | — | — | 330 / 660 / 990 kb/s | Bluetooth, lossy. |
| LC3 (LE Audio) | — | — | low bitrate | Replaces SBC in LE Audio. |

Numbers in the table come from the sources below or from the formulas above; the builder re-derives the PCM rows from the formula and cites the source for the codec rows. Rows the builder cannot source are dropped.

## Audio design

- Add the stage inside `buildGraph` between `G.bias` and `G.master`: `bias -> resDry -> master` and `bias -> lowpass x2 (4th order) -> WaveShaper (stepped curve) -> resWet -> master`. `applyParams()` sets dry/wet gains with `setTargetAtTime` (like the crossover `G.byp`), and bypass forces "dry".
- Bit depth: a `WaveShaper` whose curve is a staircase with `2^bits` levels. For 12 bits and below the curve stays small; use duplicated points so linear interpolation does not blur the steps.
- Bandwidth: a pair of Butterworth low-pass filters (reuse `BUTTER_Q`); each pair gives 24 dB/oct. This models an ideal band-limit, not the aliasing of a real downsample; the copy says "band-limit".
- `WaveShaper` clamps its input to [-1, 1]. Keep the signal below that: scale down before the shaper and back up after, and prove no clipping in a test.
- State: `P.res = {bits:0, lp:0}` (0 = original) in `DEF()`; `engage()` resets it when the owner is not `res`; `MODES.res = 'Audio resolution'`; the transport mode label and nav status follow the existing `bias` pattern in `js/04-transport.js` and `js/09-ui.js`.
- `pickSource()` and its priority order are untouched.

## Code touch points

- `index.html`: nav link after "Budget vs expensive"; new `<section class="sec ws-view ws-lab" id="resolution">`; script tag for the new file; bump `?v=` everywhere.
- `js/09-ui.js`: add `resolution` to `WS_VIEWS` and to `WS_SEQ` (after `pricing`, before `glossary`). The `<head>` resume script keeps matching `startView`. In `syncNavStatus()` add `else if(P.owner==='res')activeView='resolution'` so the nav dot shows while the lab plays; give the nav link `data-owner="res"` and a `<i class="nav-dot">` like the other lab links.
- `js/04-transport.js`: `modeLabel` reads `MODES[P.owner]`; add a `res` case like the `bias` one so the label reads for example "Audio resolution (8-bit, 12 kHz band)".
- New file `js/12-resolution.js`, loaded last (after `11-summary.js`): explorer drawing, degrade chips, `syncRes()`; `syncAll()` already guards optional sync functions with `typeof`. Verify a reload with `#resolution` as the start view draws the canvas.
- `js/02-audio.js`, `js/01-core.js`: graph stage, `P.res`, `engage`, `applyParams`.
- `js/07-tools.js`: add glossary rows (for example "Sample rate", "Bit depth", "Lossless vs lossy", "Hi-Res Audio") pointing to `#resolution`, and a cross-link from "Detail / clarity". Rows feed the sidebar search automatically.
- `index.html` Technicality overview line: add a short pointer to the new page.
- `style.css`: styles for the explorer, chips and table using existing tokens; honor `prefers-reduced-motion`.
- `tests.html`: new tests (below). `AGENTS.md` file table and `PRODUCT.md` capabilities: add the new page and file.

## Tests (added to `tests.html`)

- Explorer maths: Nyquist = rate / 2; dynamic range ~ 6.02 x bits; PCM data rate; MB per minute.
- Quantizer curve has exactly `2^bits` distinct output levels and stays in [-1, 1].
- `P.res` survives `P.bypass = true`; `commit()` resets bypass; `engage('res')` resets other owners; leaving `res` resets `P.res`.
- Degrade stage does not clip (peak after the stage <= before) on the synth track.
- `pickSource()` order unchanged (the stage lab still returns `'synth'`).
- The `resolution` view exists in `WS_VIEWS`, `WS_SEQ` and the nav; every `#` link resolves; cache-bust tags match.
- Every external link is `https`, has `rel="noopener noreferrer"`, and appears in the Sources list.

## Sources (opened and read; two return 403 to scripts, to re-confirm in a browser)

Sample rate and hi-res
- Nyquist–Shannon sampling theorem — https://en.wikipedia.org/wiki/Nyquist%E2%80%93Shannon_sampling_theorem
- 44,100 Hz — https://en.wikipedia.org/wiki/44,100_Hz
- "24/192 Music Downloads ... and why they make no sense" (Xiph, 2012) — https://people.xiph.org/~xiphmont/demo/neil-young.html
- Meyer & Moran, *JAES* 55(9), 2007 — abstract via https://web.archive.org/web/2024/https://www.aes.org/e-lib/browse.cfm?elib=14195 ; authors' note https://www.bostonaudiosociety.org/explanation.htm
- Reiss, "A Meta-Analysis of High Resolution Audio Perceptual Evaluation", *JAES* 64(6), 2016 — https://doi.org/10.17743/jaes.2016.0015 (403 to scripts; confirm in a browser) ; abstract https://web.archive.org/web/2024/https://aes2.org/publications/elibrary-page/?id=18296
- Nittono, *Scientific Reports* 10, 21740, 2020 — https://www.nature.com/articles/s41598-020-78889-9
- Lavry, "The Optimal Sample Rate for Quality Audio" (2012) — https://www.lavryengineering.com/pdfs/lavry-white-paper-the_optimal_sample_rate_for_quality_audio.pdf
- Japan Audio Society, Hi-Res Audio definition — https://www.jas-audio.or.jp/english/hi-res-logo-en
- Apple, Lossless Audio announcement (2021) — https://www.apple.com/newsroom/2021/05/apple-music-announces-spatial-audio-and-lossless-audio/
- RIAA Hi-Res Music logo (2015) — https://web.archive.org/web/20250124224319/https://www.riaa.com/high-resolution-audio-initiative-gets-major-boost-with-new-hi-res-music-logo-and-branding-materials-for-digital-retailers/

Bit depth, formats, wireless
- Xiph, Digital Show & Tell — https://xiph.org/video/vid2.shtml
- Sound Devices, Understanding 32-bit Float — https://www.sounddevices.com/32-bit-float-files-explained/ (403 to scripts; confirm in a browser)
- FLAC — https://xiph.org/flac/ ; Opus — https://opus-codec.org/
- Sony LDAC — https://www.sony.net/Products/LDAC/
- aptX (bitrate table) — https://en.wikipedia.org/wiki/AptX ; LC3 — https://en.wikipedia.org/wiki/LC3_(codec)

Perceived resolution and fair testing
- Headphones.com, "What is DETAIL in IEMs?" — https://headphones.com/blogs/features/what-is-resolution-in-audio
- Crinacle, "The Tonal-Technical Dichotomy" — https://crinacle.com/2021/06/04/the-tonal-technical-dichotomy-the-ief-evaluation-system/
- Headphones.com, Output Impedance Explained — https://headphones.com/blogs/features/the-most-important-spec-you-re-not-paying-attention-to-output-impedance-explained-11
- Sean Olive, perception and measurement of headphone sound quality — https://seanolive.blogspot.com/2013/04/the-relationship-between-perception-and.html
- ABX test — https://en.wikipedia.org/wiki/ABX_test ; foobar2000 ABX Comparator — https://www.foobar2000.org/components/view/foo_abx
- Auditory masking — https://en.wikipedia.org/wiki/Auditory_masking

The Hydrogenaudio dither page (a Wayback capture) and the Wikipedia JND page were also read and can be added if the page wants a dither or level-matching note.

## Left to the builder

- Exact chip values (bit depths, cutoffs) and copy, as long as the lab can reach "obviously audible" at one end and "hard to hear" at the other.
- Whether to add a dither toggle for the bit-depth stage. If it needs more than a small noise source and one chip row, skip it.
- Table layout in the narrow right pane (stacked cards on mobile).
- Whether the Home page lists labs and needs a card for the new page.
- The new `?v=` tag value (today's tag is already `20261215`; use one that differs, applied everywhere).

## Calls I made (not decided by the user)

- Page placed in Tools & Reference, after "Budget vs expensive".
- Split-pane layout; new file `js/12-resolution.js` loaded last.
- Degrade lab is two chip rows on the shared track, not a separate player.
- Dynamic range shown as 6.02 x bits (96 dB / 144 dB), matching the sources, not 98 dB.
- Design doc left uncommitted; commit on request via the `commit-craft` skill.
- Builder check: the OpenCode reviewer hit its free-usage limit before answering, so I read the doc as the builder myself against `js/02-audio.js`, `js/04-transport.js`, `js/09-ui.js` and `tests.html`. It found one gap (nav status and transport label for the new owner), now in "Code touch points". No question needed an answer from you.
