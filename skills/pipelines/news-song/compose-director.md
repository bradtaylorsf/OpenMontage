# News-Song — Compose Director

Materialize the workspace, lint, validate, render. Same pattern as
music-video compose-director with added news-scene + date-card composition
elements.

## Workflow

1. **Materialize the workspace** at `projects/news-songs/<date>/composition/`:
   - `index.html` (composition source)
   - `audio_full.mp3` (copy of song)
   - `<scene-image>.png` and `<scene-clip>.mp4` (lyric-art assets)
   - `<story-screenshot>.jpg` (news scene captures)
   - `transcript.json`, `groups.json`, `audio_energy.json`

2. **Lint:** `npx hyperframes lint .` — must pass with 0 errors.

3. **Validate (recommended):** `npx hyperframes validate . --no-contrast`

4. **Render:** `npx hyperframes render . -o projects/news-songs/<date>/renders/episode_<date>.mp4 --quality standard`

## Composition HTML structure

Same as music-video composition, with two additions:

### News-scene rendering

```html
<div class="scene news-scene" id="scn-4">
  <img src="story-001.jpg" class="scene-img news-img" alt="">
  <div class="lower-third" id="lt-1">
    <div class="lt-tab">TechCrunch</div>
    <div class="lt-headline">
      <div class="lt-title">Anthropic launches Claude 4.7</div>
      <div class="lt-date">May 7</div>
    </div>
  </div>
</div>
```

CSS for lower-third (lifted from news-broadcast playbook conventions):

```css
.lower-third {
  position: absolute; left: 40px; right: 40px; bottom: 80px;
  height: 130px; z-index: 11; pointer-events: none;
  display: flex; transform: translateY(150px); opacity: 0;
}
.lt-tab {
  background: #D72831; color: #FFFFFF;
  padding: 24px 32px; font-family: 'Inter', sans-serif;
  font-weight: 800; font-size: 36px; letter-spacing: -0.02em;
}
.lt-headline {
  flex: 1; background: #1A1F2E; color: #F5F5F5;
  padding: 18px 28px; display: flex; flex-direction: column; justify-content: center;
}
.lt-title { font-family: 'Inter'; font-weight: 700; font-size: 38px; line-height: 1.1; }
.lt-date  { font-family: 'Inter'; font-weight: 500; font-size: 26px; color: #7A8294; margin-top: 6px; }
```

GSAP timeline for each lower-third:

```js
tl.fromTo('#lt-' + i,
  { y: 150, opacity: 0 },
  { y: 0, opacity: 1, duration: 0.3, ease: 'power3.out' },
  scene.lower_third.slide_up_at
);
tl.to('#lt-' + i,
  { y: 150, opacity: 0, duration: 0.25, ease: 'power3.in' },
  scene.lower_third.slide_down_at
);
```

### Date-card / credit-card rendering

Title-card scenes use centered text stack with staggered fade-in. Pattern
similar to music-video's intro title overlay.

## Post-render self-review (mandatory)

Extract spot frames at:
- `1.5` — date card visible
- First news scene mid-point — lower-third visible, screenshot legible
- Major beat drop — caption + white-flash
- Second news scene — lower-third format consistent with first
- `<duration - 1.5>` — credit card visible

Verify:
- Lower-third banner renders identically across all news scenes
- Publisher names match capture_manifest
- Headlines are readable at 1080×1920 mobile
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
