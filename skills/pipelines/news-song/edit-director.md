# News-Song — Edit Director

Translate scene_plan + asset_manifest + script into HyperFrames composition
spec. Combines music-video edit patterns with news-broadcast lower-third
overlay.

## Output: edit_decisions artifact

```yaml
render_runtime: hyperframes        # LOCKED. Silent swap is CRITICAL violation.
canvas:
  width: 1080
  height: 1920
  fps: 30
  duration_seconds: <song duration + opener/closer buffers>

scenes:
  - id: scn-1
    type: date-card
    start: 0
    end: 3
    text_lines: [...]
    color_palette:
      bg: "#0B1020"
      text_primary: "#F5F2E8"
      accent: "#FFD23F"

  - id: scn-2
    type: lyric-art
    src: <relative path to .png or .mp4>
    start: 3.0
    end: 11.3
    kb_from: 1.0
    kb_to: 1.10

  - id: scn-4
    type: news-screenshot
    src: <relative path to .jpg>
    start: 14.5
    end: 18.5
    lower_third:
      publisher: "TechCrunch"
      headline: "<short headline>"
      date: "May 7"
      slide_up_at: 14.8
      slide_down_at: 18.0

  ...

caption_groups: [...]              # from script, verbatim
beat_drop_tags: [...]              # named after concepts
beat_flashes: [...]                # white flashes on major beats

masks:
  bottom: { height: 400, solid_height: 220 }
  top: { height: 200, solid_height: 110 }

post_render_check:
  spot_frames: [1.5, 12.0, 16.5, 30.0, 60.0, <duration - 1.5>]
```

## Lower-third banner (news scenes only)

Borrowed from `news-broadcast` playbook:

- Slides up from bottom over 0.3 sec ease-out, starting 0.3 sec after the
  news-scene cut
- Red `#D72831` source-attribution tab on the left (publisher name)
- Dark navy `#1A1F2E` headline panel right of the tab (headline + date)
- White `#F5F5F5` text, Inter 600
- Stays visible for the entire scene minus 0.5 sec on each side
- Slides down 0.25 sec before the next scene cut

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

## Caption + lower-third stacking

When a caption group is visible during a news scene:
- Caption pill appears in normal position (bottom 320px from bottom)
- Lower-third banner sits BELOW the caption pill (bottom 80px from bottom)
- Both use `max-width: 90%` to avoid edge overflow

## render_runtime guard

This pipeline locks HyperFrames. If `edit_decisions.render_runtime` is
anything other than `"hyperframes"`, the compose stage MUST fail and
escalate to the user — this is a CRITICAL governance violation.

Auto-proceeds; agent self-reviews before composing.
