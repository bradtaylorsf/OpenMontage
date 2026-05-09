# Music-Video — Edit Director

Translate scene_plan + asset_manifest + script into a HyperFrames composition
spec (edit_decisions artifact). This is where all the validated patterns from
RAG Shelf Sprint get applied.

## Output: edit_decisions artifact

```yaml
render_runtime: hyperframes        # LOCKED. Silent swap is CRITICAL violation.
canvas:
  width: 1080
  height: 1920
  fps: 30
  duration_seconds: <song duration>

scenes:
  - id: scn-1
    src: <relative path>            # .png or .mp4 — composition handles both
    start: 0.0
    end: 11.3
    kb_from: 1.00                   # Ken-Burns scale start
    kb_to: 1.10                     # Ken-Burns scale end

caption_groups: [...]               # from script, verbatim

beat_drop_tags:                     # the hype text overlays
  - id: tag-rag
    text: "RAG"
    color: yellow                   # uses playbook accent
    position: tag-mid               # top or middle of frame
    start: 9.5
    end: 11.2
  - id: tag-agentic
    text: "AGENTIC\nSEARCH"
    color: red
    position: tag-mid
    start: 47.2
    end: 48.6
  ...

beat_flashes:                       # white-flash transitions
  - time: 11.30                     # V1 drop
  - time: 34.48                     # Hook 1 drop
  - time: 48.80                     # V2 drop
  - time: 73.36                     # V3 drop
  - time: 94.38                     # Outro start

masks:
  bottom: { height: 400, solid_height: 220 }
  top: { height: 200, solid_height: 110 }

post_render_check:
  spot_frames: [9.5, 11.5, 35.0, 49.0, 73.5, 110]
```

## HyperFrames composition rules to honor

- Standalone `index.html` does NOT use `<template>` wrapper
- Every element animates IN via `gsap.from()` (no fully-formed appearances)
- Exit animations only on the FINAL scene
- Video elements: `muted playsinline loop autoplay`, GSAP controls opacity
- Caption groups: per-word `back.out(2.2)` entrance, `elastic.out(1.1, 0.5)`
  scale pop on emphasis, hard kill at exit (opacity:0 + visibility:hidden)
- White flash: opacity 0 → 0.65 (0.06s) → 0 (0.18s) at each beat-drop time
- Caption-lint check after timeline build (warns if any group still visible
  past its `end` time)

## Per-section accent colors

The playbook defines `primary` (1 color), `accent` (N colors). Map them:

- First section (e.g. Verse 1) → `primary[0]`
- Second section (Verse 2) → `accent[0]`
- Third section (Verse 3) → `accent[1]`
- Hook/intro/outro → `text` color (white)

These get injected as CSS custom properties in the composition (`--accent-rag`,
`--accent-agent`, `--accent-graph`) and the `.cg.accent-yellow .word.emph`
selector pattern uses them.

## Image-to-video integration

For scenes with motion clips, the composition `<video>` element replaces the
`<img>` element. Both are GSAP-controlled for opacity (cross-fade between
adjacent scenes). The video gets `loop` so if the 5-sec clip is shorter than
the scene duration, it loops invisibly.

## Approval gate

Edit stage auto-proceeds (`human_approval_default: false`). But the agent
self-reviews before composing — verifies that all asset paths exist, all
caption groups have valid times, render_runtime is hyperframes, and beat-drop
tag count matches section count.
