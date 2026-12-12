---
name: Audio Lab
description: A measurement page you can play. Every sound term arrives as a numbered figure with A and B you can hear.
colors:
  page: "#FFFFFF"
  rail: "#F4F5F3"
  rail-deep: "#E8EAE7"
  ink: "#111111"
  ink-secondary: "#575C64"
  hairline: "#DCDFE2"
  control-edge: "#8A9097"
  reference-blue: "#1F4FB4"
  processed-red: "#C42A22"
  pass-green: "#1D7A4C"
  graphite-page: "#16181B"
  graphite-rail: "#1D2024"
  graphite-ink: "#ECEDEE"
  graphite-ink-secondary: "#A3A9B1"
  graphite-hairline: "#33373D"
  reference-blue-lifted: "#7FA2FF"
  processed-red-lifted: "#FF6A5E"
typography:
  display:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(2.4rem, 6.4vw, 4.3rem)"
    fontWeight: 800
    lineHeight: 0.96
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(1.7rem, 4vw, 2.4rem)"
    fontWeight: 750
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.04rem"
    fontWeight: 400
    lineHeight: 1.62
  caption:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.92rem"
    fontWeight: 600
    fontVariation: "'wdth' 82"
  readout:
    fontFamily: "Azeret Mono, ui-monospace, monospace"
    fontSize: "0.8rem"
    fontWeight: 600
    fontFeature: "'tnum' 1"
rounded:
  control: "3px"
  plate: "4px"
  chip: "999px"
spacing:
  tight: "6px"
  control: "8px 14px"
  plate: "16px"
  view: "28px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.page}"
    rounded: "{rounded.control}"
    padding: "{spacing.control}"
  button-secondary:
    backgroundColor: "{colors.rail}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "{spacing.control}"
  ab-half-a:
    backgroundColor: "{colors.reference-blue}"
    textColor: "{colors.page}"
  ab-half-b:
    backgroundColor: "{colors.processed-red}"
    textColor: "{colors.page}"
  figure-caption:
    backgroundColor: "{colors.rail}"
    textColor: "{colors.ink}"
    typography: "{typography.caption}"
    padding: "10px 16px"
  chip:
    backgroundColor: "{colors.page}"
    textColor: "{colors.ink}"
    rounded: "{rounded.chip}"
    padding: "6px 12px"
---

# Design System: Audio Lab

## Overview

**Creative North Star: "The Test Report"**

Audio Lab looks like a measurement report you can play. Each concept is a numbered figure: a plate with a caption bar, a graph, and controls to hear A against B. The page is white and quiet, the plates have hard ink edges, and color only appears where it carries meaning. The reader should feel they are looking at evidence, not at a product pitch.

The look refuses the default of its category: no dark gradient dashboard, no glowing waveforms, no neon, no card grids, no glass. The dark theme is graphite with lifted traces, never a club at night. Decoration comes from the subject itself: frequency bands, axes, tabular readouts, figure numbers.

**Key Characteristics:**
- Every lab opens with a numbered figure plate ("Fig. N — caption").
- Blue means A (flat, original, left). Red means B (processed, live, right). Nothing else uses them.
- Black solid primary buttons, hairline structure, near-square corners.
- Archivo for words; Azeret Mono only for numbers, axes and figure numbers.
- Motion explains a change of state; it never decorates.

## Colors

A white page, ink text, and exactly two signal colors that each mean one thing.

### Primary
- **Reference Blue** (#1F4FB4, dark #7FA2FF): the A side. Flat or original sound, the bypass state, the left channel, the A half of every A/B control. Also links and focus rings, which are the browser's own blue convention.
- **Processed Red** (#C42A22, dark #FF6A5E): the B side. The processed sound, the EQ curve in a plot, the live status dot, the B half of every A/B control.

### Neutral
- **Page** (#FFFFFF, dark Graphite Page #16181B): the reading surface and the inside of every plate.
- **Rail** (#F4F5F3, dark #1D2024): the sidebar, caption bars, secondary buttons.
- **Rail Deep** (#E8EAE7, dark #272A2F): pressed or recessed fills, stage-map halos.
- **Ink** (#111111, dark #ECEDEE): text, plate borders, primary buttons, progress.
- **Ink Secondary** (#575C64, dark #A3A9B1): supporting text, axis labels, captions of readouts.
- **Hairline** (#DCDFE2, dark #33373D): dividers and grid lines.
- **Control Edge** (#8A9097, dark #6B7179): borders of inputs, chips and secondary buttons (3:1 or better against the page).
- **Pass Green** (#1D7A4C, dark #4CC38A): a correct quiz answer and completed checks only.

The eight frequency-band colors (sub to air) are data colors for plots and the meter. They are not UI colors.

### Named Rules
**The Two Meanings Rule.** Blue is always A, red is always B. A heading, a tier name, a progress bar or a warning never borrows either one. Progress is ink; warnings are ink text with a bold lead; selected options are ink. The one exception is device diagrams (driver cutaways, multipoint links), where blue marks the highlighted part as a data color.

**The Contrast Floor Rule.** Every text token clears 4.5:1 on page, rail and rail deep in both themes; control edges clear 3:1.

## Typography

**UI Font:** Archivo (variable width and weight), falling back to system-ui. Plain, slightly technical, readable at small sizes.
**Caption Font:** the same Archivo at 82% width for figure captions, so captions read like a report's figure legend.
**Readout Font:** Azeret Mono with tabular figures, only for numbers: axis labels, figure numbers, Hz and dB values, the transport time.

### Hierarchy
- **Display** (800, clamp(2.4rem, 6.4vw, 4.3rem), line-height 0.96, -0.04em): view titles. Home uses a smaller version (clamp(2rem, 3.2vw, 2.75rem)).
- **Headline** (750, clamp(1.7rem, 4vw, 2.4rem), 1.1): lab headings in the theory pane.
- **Body** (400, 1.04rem, 1.62): theory copy; overview leads cap at 34em.
- **Caption** (600, 0.9 to 0.92rem, 82% width): "Fig. N — …" bars.
- **Label** (500 to 650, 0.8 to 0.86rem, sentence case): control labels, nav items, readout names. No uppercase tracked eyebrows.

## Layout

Desktop-first workspace shell: a 256px sidebar on the left, a 54px top bar, one view at a time, and a 66px transport bar at the bottom. Labs split into controls on the left and theory on the right at 1000px and above. Views pad 28px at the top with content centered to 1040px. Home is a two-column grid (main column plus a 320px "Figures in this lab" index). Below 1000px the sidebar becomes a drawer and everything stacks; below 640px the Home term chips become one swipeable row so Play and A/B stay in the first screen.

## Elevation & Depth

Flat. Structure comes from 1px borders and tonal rails, not shadows.

**Shadow Vocabulary**
- **Lift** (`0 12px 32px rgba(17,17,17,.14)`, dark `rgba(0,0,0,.45)`): only for things floating above the page: the source menu, search results, toast, and the open mobile drawer.

## Shapes

Near-square corners: 3px for controls, 4px for plates and popovers, full pills only for term chips. Plates have a 1px ink border; plots inside them have square corners. Readouts are separated by a top hairline, never boxed. Two exceptions are intentional: the Home logo keeps its own app-icon corners (10px at 44px), and tiny data marks (course progress lines, plot legend swatches) use 2px.

## Components

**Figure plate.** The signature component. A 1px ink border, 4px corners, a rail caption bar with "Fig. N —" counted per view, then the graph and controls on the page color. A plate never contains another bordered box.

**Buttons.** Primary is solid ink with page-colored text. Secondary is rail with a control-edge border that darkens on hover. Pressed play buttons invert to ink. Labels name the action ("Play track", "Pause track", "Hit once").

**A/B halves.** Two hard halves in one bordered control: A on the left, B on the right. The active half fills with Reference Blue or Processed Red. The fill crossfades in 120ms. Disabled until an effect owns the chain.

**Chips.** Pill-shaped term selectors with a control-edge border; the frequency range sits beside the name in the readout font. Pressed chips fill with ink.

**Segmented tabs.** An ink-secondary bordered strip; the selected tab fills with ink.

**Readouts.** A small label above a tabular value, divided by a top hairline. Quiz stats use an ink top rule.

**Sidebar.** A contents list: bold group headings with hairline separators, a sliding page-colored plate under the active item, a red dot while that lab's audio plays and a blue ring while A (bypass) is on.

**Transport bar.** Play/Pause, the A/B halves, an 8-band level meter, status, seek, volume and the source menu, all in one fixed row.

## Do's and Don'ts

### Do:
- **Do** open every lab with a numbered figure plate and caption.
- **Do** use Reference Blue (#1F4FB4) only for A and Processed Red (#C42A22) only for B.
- **Do** put numbers in Azeret Mono with tabular figures, and words in Archivo.
- **Do** keep motion short and causal: views clear in 70ms and arrive in 220ms, popovers leave faster than they enter, and the EQ curve glides 340ms to a picked preset.
- **Do** give every animation a reduced-motion path that keeps fades and color changes and drops movement.

### Don't:
- **Don't** use dark gradient dashboards, glowing waveforms, neon, glass or gradient text.
- **Don't** nest a bordered box inside a figure plate; use hairline-separated rows.
- **Don't** add uppercase tracked eyebrow labels or one-sided colored border bars.
- **Don't** use monospace for words.
- **Don't** use blue or red for headings, progress, tiers or warnings.
