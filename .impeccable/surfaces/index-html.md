---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Audio Lab app shell (index.html)

Scope: whole app (Home, lab views, course, tools, transport). Mode: Operate (theory panes are Read inside it).
Audience and job: see PRODUCT.md. Home is the surface that sets the first impression.
Constraints: light and dark themes both stay, with toggle; existing logo/favicon stays; AGENTS.md invariants; no build step. Avoid: dark/neon dashboard look, literal costume of the world.

## Direction contract

- **THESIS:** Audio Lab is a measurement page you can play: every concept arrives as a numbered figure (graph plate plus caption) with A and B you can hear. It refuses the category default of a dark gradient dashboard with glowing waveforms and card grids.
- **OWN-WORLD:** Light: white page, #F2F3F1 rail, ink #111, secondary #5E636B, grid #E3E5E8, axis #9AA0A6; blue #1F4FB4 = A / flat / left, red #D22F27 = B / processed / right, used only where they mean that. Black solid primary buttons, hairline 1px ink plate borders, near-square radii (2–4px). Archivo for UI, Archivo condensed for figure captions, Azeret Mono only for numbers, axes and figure numbers. Dark: graphite page (#16181B), traces lifted (#6F95FF / #FF6A5E), never neon or glow.
- **STORY:** Visitors see what a term looks like on a graph, press A and B to hear it, and learn to connect the curve to the sound; beginners follow the numbered figures in order, enthusiasts jump straight to a figure.
- **FIRST VIEWPORT:** Home: nav rail left (248px), header with "Start guided course" (black solid) right; H1 "Hear what the graph means." top-left; Fig. 1 plate (~820px wide) with caption bar, live response graph, A/B play buttons under it; right column "Figures in this lab" numbered table; transport bar bottom with hard A|B halves and tabular readouts.
- **FORM:** Pick card (Impeccable's top grounded candidate, list position 1), "Test report", seed:e6201df6c75aeb83. Raises kept: fixed-cell tabular readouts (from split-flap), header names where you are and what is next (from lexicon), A/B as two hard halves (from J-card), every sentence next to something you can press (from product canon). Signature move: every lab opens with a numbered figure plate and caption.
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Open decisions

- Phase order after Phase 1 (tokens + type): transport deck, Home, lab plates, nav, motion.
