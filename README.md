<div align="center">

<img src="favicon.png" width="96" alt="Audio Lab logo">

# Audio Lab for IEMs & Headsets

**Hear what the graph means.** An interactive listening lab that turns headphone review vocabulary into sounds you can play and compare.

![Vanilla JavaScript](https://img.shields.io/badge/vanilla-JavaScript-f7df1e?style=flat-square&logo=javascript&logoColor=black)
![Web Audio API](https://img.shields.io/badge/Web_Audio-API-1f6feb?style=flat-square)
![No build step](https://img.shields.io/badge/build_step-none-2ea44f?style=flat-square)

[Features](#features) • [Getting started](#getting-started) • [Controls](#controls) • [Testing](#testing) • [Project structure](#project-structure) • [Credits](#credits)

<img src="docs/screenshot.png" alt="Audio Lab home page with the Muddy preset playing, showing its EQ curve over the live spectrum">

</div>

Words like *muddy*, *shouty*, *soundstage* or *decay* are hard to learn from text alone. Audio Lab pairs each term with a short explanation and a live experiment, so you can switch between **A** (flat) and **B** (processed) and hear the difference. It is a static web app: all synthesis and effects run in your browser with the Web Audio API, and audio files you load stay on your device.

It is made for two kinds of listeners: beginners who want a guided path before or after buying their first IEMs, and enthusiasts who want to train their ears and check their own gear.

> [!WARNING]
> Start at a low volume. Some demos boost treble or bass, and the test tones can be uncomfortable when loud.

## Features

- **10-step guided course** in fullscreen, with missions that check themselves off as you use each lab.
- **Tonality labs**: a frequency map with a manual 9-band EQ and auto A/B, a vocal formant lab, and a timbre lab where you draw harmonics.
- **Technicality labs**: punch and transients, soundstage and separation, open-back vs closed-back vs ANC, seven driver types, crossover coherence, and Bluetooth multipoint.
- **Ear training**: a mystery EQ quiz with selectable difficulty and intensity, plus quick 10-second quizzes inside the tonality labs.
- **Gear checks**: tone sweep, IEM seal check, left/right and phase check, and an ISO 226 loudness bias demo.
- **Reference**: an A/B device checklist with saved snapshots, a budget vs expensive guide, an audio resolution explorer with a degrade A/B switch, and a searchable glossary.
- **Your music**: play the built-in track, a multi-track synth you can mute layer by layer, or your own MP3, WAV or M4A file.
- Light and dark themes, a layout that works on desktop and mobile, and reduced-motion support.

## Getting started

You need a modern browser and any static file server. The example below uses Python 3.

```bash
git clone https://github.com/cahyata/audio-lab.git
cd audio-lab
python -m http.server 8765
```

Then open <http://localhost:8765/>. There is nothing to install or build.

> [!IMPORTANT]
> Do not open `index.html` directly from disk. The built-in track is loaded with `fetch`, which needs HTTP. Use `http://`, not `https://`, with the local server.

The fonts (Archivo and Azeret Mono, latin subset) are bundled in `fonts/` under the SIL Open Font License, so the app needs no network connection for them. The license texts sit next to the files. Only the 404 page still loads its fonts from Google Fonts.

## Controls

The transport bar at the bottom plays the track, switches A/B, changes the audio source and resets all effects. You can also drag an audio file onto it.

| Key | Action |
| --- | --- |
| <kbd>Space</kbd> | Play or pause |
| <kbd>B</kbd> | Compare flat (A) with the active effect (B) |
| <kbd>/</kbd> or <kbd>Ctrl</kbd>/<kbd>Cmd</kbd> + <kbd>K</kbd> | Search labs and terms |
| <kbd>←</kbd> <kbd>→</kbd> | Previous or next step in the guided course |

## Testing

With the server running, open <http://localhost:8765/tests.html>. The suite loads the app in a hidden same-origin iframe and checks the live behavior, including EQ curves, crossover alignment, synth mix levels, audio source priority, A/B bypass, guided course consistency, DOM integrity and anchor links.

## Project structure

| Path | Contents |
| --- | --- |
| `index.html` | App shell, lab views and transport bar |
| `style.css` | Light and dark theme tokens and layouts |
| `tests.html` | Automated test suite |
| `js/01-core.js` | Helpers, theme switcher and shared state (`P`) |
| `js/02-audio.js` | Audio graph, multi-track synth, Web Worker scheduler and source selection |
| `js/03-plot.js` | Frequency plot renderer and filter responses |
| `js/04-transport.js` | Transport bar, A/B bypass, source menu, file loading and seek |
| `js/05-tonality.js` | Frequency map, vocals and timbre labs |
| `js/06-technicality.js` | Transients, soundstage, enclosure, driver, coherence and multipoint labs |
| `js/07-tools.js` | Test tones, loudness bias, ear training quiz, checklist and glossary |
| `js/08-course.js` | Guided course |
| `js/09-ui.js` | View router, search, focus mode and keyboard shortcuts |
| `js/10-microquiz.js` | Auto A/B and the 10-second quizzes |
| `js/12-resolution.js` | Audio resolution page: explorer, degrade switch, comparison table |

The scripts are classic `<script>` tags that share one global scope, so their load order in `index.html` matters. See [AGENTS.md](AGENTS.md) for code invariants and [DESIGN.md](DESIGN.md) for the design system.

### Audio graph

```mermaid
flowchart LR
    A[Instrument buses] --> B[Crossover splitter] --> C[9-band EQ] --> D[Enclosure shelf] --> E[Loudness bias gain] --> F[Master limiter]
```

- Only one demo controls the shared chain at a time (`P.owner`). Switching to another lab resets the previous effect to neutral.
- The stage lab always uses the synth, so instruments can be panned and muted separately. Other labs prefer your own file, then the built-in track, and fall back to the synth.
- The synth scheduler runs in a Web Worker, which keeps playback steady in a background tab.

> [!NOTE]
> The effects and simulations are learning approximations, not measurements of real hardware. Ear anatomy, fit and playback gear differ from person to person.

## Credits

- **Framework.** The split between tonality, technicality and their overlap, and the attack and decay framing, are summarized from [The Tonal-Technical Dichotomy: The IEF Evaluation System](https://crinacle.com/2021/06/04/the-tonal-technical-dichotomy-the-ief-evaluation-system/) by Crinacle (In-Ear Fidelity, 2021). It is complemented by minimum-phase acoustics, B&K 5128 / JM-1 target discussions, Harman preference research by Dr. Sean Olive, and ISO 226 equal-loudness contours.
- **Demo track.** "Two-Timing Lady" by Dazie Mae, licensed under [CC BY-NC-SA 3.0 US](https://creativecommons.org/licenses/by-nc-sa/3.0/us/). Used unmodified for non-commercial educational purposes. If the file is missing, the app falls back to the built-in synth.
