# News-Song — Compose Director

Materialize the workspace, lint, validate, render. Same pattern as
music-video compose-director with added PS2 news-scene source flyouts,
date-card composition elements, and no lyric captions by default.

## Workflow

1. **Materialize the workspace** at `projects/news-songs/<date>/composition/`:
   - `index.html` (composition source)
   - `audio_full.mp3` (copy of song)
   - `<scene-image>.png` and `<scene-clip>.mp4` (lyric-art assets)
   - `<story-screenshot>.jpg` (news scene captures)
   - `transcript.json`, `groups.json`, `audio_energy.json`
   - source flyout timing data derived from edit_decisions

2. **Lint:** `npx hyperframes lint .` — must pass with 0 errors.

3. **Validate (recommended):** `npx hyperframes validate . --no-contrast`

4. **Render:** `npx hyperframes render . -o projects/news-songs/<date>/renders/episode_<date>.mp4 --quality standard`

## Composition HTML structure

Same as music-video composition, with two additions:

### News-scene rendering

```html
<div class="scene news-scene" id="scn-4">
  <img src="story-001.jpg" class="scene-img news-img" alt="">
  <div class="source-flyout" id="sf-1">
    <div class="sf-publisher">TechCrunch</div>
    <div class="sf-headline">
      <div class="sf-title">Anthropic launches Claude 4.7</div>
      <div class="sf-date">May 7</div>
    </div>
  </div>
</div>
```

CSS for source flyout:

```css
.source-flyout {
  position: absolute; right: 44px; bottom: 70px;
  width: 720px; min-height: 124px; z-index: 12; pointer-events: none;
  display: grid; grid-template-columns: 190px 1fr;
  transform: translate(120px, 24px) skewX(-2deg); opacity: 0;
  filter: drop-shadow(0 0 20px rgba(0, 214, 201, 0.25));
}
.sf-publisher {
  background: #FF5A2F; color: #080A0E;
  padding: 18px 20px; font-family: 'Rajdhani', sans-serif;
  font-weight: 800; font-size: 34px; letter-spacing: 0.04em;
  text-transform: uppercase;
}
.sf-headline {
  background: rgba(8, 10, 14, 0.92); color: #E8E2D4;
  border: 1px solid #00D6C9;
  padding: 16px 24px; display: flex; flex-direction: column; justify-content: center;
}
.sf-title { font-family: 'Inter'; font-weight: 760; font-size: 34px; line-height: 1.08; }
.sf-date  { font-family: 'Inter'; font-weight: 600; font-size: 24px; color: #D6B45A; margin-top: 7px; }
```

GSAP timeline for each source flyout:

```js
tl.fromTo('#sf-' + i,
  { x: 120, y: 24, opacity: 0, skewX: -2 },
  { x: 0, y: 0, opacity: 1, skewX: 0, duration: 0.18, ease: 'back.out(1.4)' },
  flyout.fly_in_at
);
tl.to('#sf-' + i,
  { x: 90, opacity: 0, duration: 0.16, ease: 'power3.in' },
  flyout.fly_out_at
);
```

### Caption handling

When `edit_decisions.subtitles.enabled` is false, do not render lyric captions
or caption DOM at all. Keep transcript/groups JSON in the workspace for audit
and timing, but the visual sample must be caption-free.

### Date-card / credit-card rendering

Title-card scenes use centered text stack with staggered fade-in. Pattern
similar to music-video's intro title overlay.

## Post-render self-review (mandatory)

Extract spot frames at:
- `1.5` — date card visible
- First news scene mid-point — source flyout visible, screenshot legible
- Major beat drop — PS2 transition/flash visible and no lyric caption if disabled
- Second news scene — source flyout format consistent with first
- `<duration - 1.5>` — credit card visible

Verify:
- Source flyout card renders consistently across all news scenes
- Publisher names match capture_manifest
- Headlines are readable at 1080×1920 mobile
- No lyric captions appear when `caption_mode: none`
- No URL bars / scrollbars / cookie banners visible (unless capture flagged
  them — then the script handled the attribution)
- Date card date matches brief.episode_date
- Credit card sources list matches capture_manifest publishers (deduplicated)

## render_report artifact

```yaml
output_path: renders/episode_<date>.mp4
file_size_bytes: <stat>
duration_seconds: <ffprobe>
codec_video: h264
codec_audio: aac
resolution: "1080x1920"
fps: 30
render_runtime: hyperframes
render_time_seconds: <wall-clock>
self_review_completed: true
spot_frames_inspected: [...]
news_scenes_count: <int>
lyric_art_scenes_count: <int>
issues_flagged: []
```

## Final review

Present file path + per-scene quality notes + total cost vs budget. Offer
next moves: regen problem screenshot, swap a story, soften flash, etc.
