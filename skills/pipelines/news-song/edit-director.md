# News-Song — Edit Director

Translate scene_plan + asset_manifest + script into HyperFrames composition
spec. Combines music-video timing with PS2-era source flyout cards. Default
caption mode is no lyric captions.

## Output: edit_decisions artifact

```yaml
version: "1.0"
render_runtime: hyperframes        # LOCKED. Silent swap is CRITICAL violation.
cuts:
  - id: scn-1
    source: text-card:date-card
    in_seconds: 0
    out_seconds: 3
    reason: "Date card opener"

  - id: scn-2
    source: scn-2-lyric-art
    in_seconds: 3.0
    out_seconds: 11.3
    transform:
      scale: 1.04
      position: center
      animation: ps2-cutscene-dolly-in
    reason: "PS2 lyric/metaphor beat"

  - id: scn-4
    source: story-001-screenshot
    in_seconds: 14.5
    out_seconds: 18.5
    reason: "Real publisher screenshot evidence beat"

  ...

subtitles:
  enabled: false
  style: none

metadata:
  canvas: { width: 1080, height: 1920, fps: 30 }
  duration_seconds: <song duration + opener/closer buffers>
  caption_mode: none               # none by default; karaoke/word-by-word optional
  caption_groups: [...]            # metadata only when caption_mode is none
  beat_drop_tags: [...]            # named after concepts
  beat_flashes: [...]              # white flashes on major beats
  source_flyouts:
    - scene_id: scn-4
      publisher: "TechCrunch"
      headline: "<short headline>"
      date: "May 7"
      fly_in_at: 14.8
      fly_out_at: 18.0

  masks:
    bottom: { height: 260, solid_height: 120 }
    top: { height: 160, solid_height: 80 }

  post_render_check:
    spot_frames: [1.5, 12.0, 16.5, 30.0, 60.0, <duration - 1.5>]
```

## Source flyout card (news scenes only)

Default overlay for this pipeline:

- Flies in from lower-right or left edge over 0.18 sec with a tiny overshoot,
  starting 0.25-0.45 sec after the news-scene cut
- Compact CRT/HUD card with publisher name, headline, date, and optional
  one-line evidence note
- PS2 palette from `styles/ps2-dystopian-news-rap.yaml`: dark card, cyan or
  orange edge glow, warm off-white text
- Stays visible for the entire scene minus 0.5 sec on each side
- Exits with a quick scanline glitch or sideways smear before the next cut

## Date card composition

3 sec hold:
- `text_lines[0]` (date) — large, top-third, Outfit 900, 168px
- `text_lines[1]` (episode title) — medium, middle, Outfit 800, 110px
- `text_lines[2]` (show identity) — small, bottom-third, Outfit 700, 70px,
  muted color

Animate each line with stagger: line 1 enters at 0.2s, line 2 at 0.5s,
line 3 at 0.8s. All exit together at 2.7s.

## Credit card composition

Same general structure as date card but text_lines are:
1. "Sources:"
2. comma-separated publisher list
3. show_identity

## Caption handling

- When `caption_mode: none`, set `edit_decisions.subtitles.enabled = false`
  and do not render lyric captions.
- Keep caption timing metadata in `metadata.song_timing` so cuts, flyouts, and
  beat tags still sync to the vocal.
- If the user explicitly tests captions, render them above the source flyout
  and keep both overlays within `max-width: 90%`.

## render_runtime guard

This pipeline locks HyperFrames. If `edit_decisions.render_runtime` is
anything other than `"hyperframes"`, the compose stage MUST fail and
escalate to the user — this is a CRITICAL governance violation.

Auto-proceeds; agent self-reviews before composing.
