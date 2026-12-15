# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two primary groups, weighted equally:

- **IEM beginners** who just bought, or are about to buy, their first in-ear monitors or headset and do not yet understand review vocabulary (muddy, boxy, soundstage, separation). They mostly enter through the 10-step guided course.
- **Enthusiasts** who already know the vocabulary and use the labs and tools to calibrate their ears and check their own gear (seal, L/R, sweep, A/B checklist).

Typical scene: at a desk with a laptop or PC, IEMs in, a focused 10–30 minute session. A common trigger is pre-purchase research: learning what to listen for before buying gear.

## Product Purpose

Audio Lab teaches IEM and headset sound terminology by letting people hear every term. Each concept pairs a short explanation with an interactive experiment rendered live in the browser. Success: a visitor can name what they hear (for example "that's boxy", "the stage is narrow") and knows what to listen for when comparing gear.

## Positioning

Listen, don't just read. Reviews and articles describe sound in words. Audio Lab synthesizes and processes audio in real time (Web Audio API), so every term can be heard and A/B compared against flat on the spot, with the user's own track or the built-in one.

## Operating Context

- Used with headphones or IEMs connected; volume safety matters (some demos boost treble or bass).
- Sessions move between theory (reading) and labs (listening and tweaking controls), plus a global transport bar that persists across views.
- Users may load their own audio files locally; nothing is uploaded.

## Capabilities and Constraints

- Static vanilla HTML + CSS + JS, no build step; classic scripts sharing `window`, load order fixed (see AGENTS.md).
- Labs: Frequency map, Vocals, Timbre, Punch & transients, Soundstage & stage, Open/Closed-back/ANC, Drivers, Coherence, Multipoint. Tools: tone sweep, seal check, L/R/phase check, ISO 226 loudness bias, ear-training quiz, A/B checklist, Budget vs expensive, Audio resolution, glossary. 10-step guided course.
- All UI copy is English and uses standard IEM community terminology.
- Desktop-first, listen-first layout; must stay usable on mobile.
- Public and free.

## Brand Commitments

- Name: **Audio Lab** (for IEMs and headsets). Existing logo/favicon asset in the repo.
- Voice: concise, plain, practical, instructive ("Switch between Punchy and Boomy, then hit once to hear the bass stop.").

## Evidence on Hand

- Built-in track: Dazie Mae, "Two-Timing Lady" (CC BY-NC-SA 3.0 US); attribution must stay visible and the file must not be modified.
- No testimonials, user counts, or benchmarks exist; do not fabricate any.
- Author/hosting details: not recorded.

## Product Principles

1. Sound first: a term is not taught until it can be heard.
2. Always comparable: every effect can be A/B'd against flat without losing settings.
3. Safe listening: never surprise the ear with loudness; everything passes the master limiter.
4. Two depths, one product: beginners get a guided path, enthusiasts get direct access, neither blocks the other.

## Accessibility & Inclusion

- Honor `prefers-reduced-motion`; global keyboard shortcuts (Space, B, /, Ctrl/Cmd+K, arrows) disabled inside text inputs.
- No formal WCAG target confirmed; keep readable contrast in light and dark themes.
