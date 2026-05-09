# Music-Video — Compose Director

Materialize the edit_decisions into a HyperFrames workspace, lint, validate,
and render. Output: render_report + final_review.

## Workflow

1. **Materialize the workspace** at `projects/music-videos/<song>/composition/`:
   - `index.html` (the composition source — see structure below)
   - `audio_full.mp3` (copy of the song)
   - `<scene-image>.png` and `<scene-clip>.mp4` (copies of all assets)
   - `groups.json`, `transcript.json` (for reference + future iterations)

2. **Lint:** `npx hyperframes lint .` — must pass with 0 errors.
   Warnings are acceptable (file-too-large is unavoidable for a music video
   composition; that's expected).

3. **Validate (optional but recommended):** `npx hyperframes validate . --no-contrast`
   — runs in headless Chrome, catches console errors and runtime issues.

4. **Render:** `npx hyperframes render . -o projects/music-videos/<song>/renders/<output>.mp4 --quality standard`
   - 1080×1920 at 30fps with H.264 + AAC
   - Render time ~40-60 sec for a 2-min video on a fast Mac
   - Use absolute output path; relative paths inside the project dir confuse
     the CLI (it appends them to the project dir as a subdir)

## Composition HTML structure

The `index.html` is a single standalone file with:

- A root `<div data-composition-id="..." data-start="0" data-width="1080" data-height="1920" data-duration="...">`
- An `<audio>` element with `data-start="0" data-track-index="0"` for the song
- A `.scene-stack` div containing one `<img>` or `<video>` per SCENES entry
- A `.captions` div populated dynamically from the GROUPS array
- A `.tag-overlay` div populated dynamically from the TAGS array
- A `.glitch-tint`, `.bottom-mask`, `.top-mask`, `.flash` for effects layers
- A single GSAP timeline that drives all motion + opacity + word-by-word
  caption animations

Reference implementation: `projects/music-videos/rag-shelf-sprint/composition/index.html`.

## Post-render self-review (mandatory)

Extract spot-check frames at `edit_decisions.post_render_check.spot_frames`:

```bash
for t in 11.30 35.0 49.0 73.5 110; do
  ffmpeg -y -ss $t -i renders/<output>.mp4 -vframes 1 -q:v 3 /tmp/check_${t}.jpg
done
```

Visually inspect each frame for:

- Caption visible and matches the lyric at that timestamp (sync check)
- Character is consistent with prior appearances (no drift)
- No Imagen text artifacts visible (mask covered them)
- Beat-drop tag landing as planned (right text, right color)
- White-flash actually fired (frames within 0.05s of drop time will be white)

## render_report artifact

```yaml
output_path: renders/<output>.mp4
file_size_bytes: <stat>
duration_seconds: <ffprobe>
codec_video: h264
codec_audio: aac
resolution: "1080x1920"
fps: 30
render_runtime: hyperframes
render_time_seconds: <wall-clock>
self_review_completed: true
spot_frames_inspected: [11.30, 35.0, 49.0, 73.5, 110]
issues_flagged: []      # any visual issues caught in review
```

## Final review (human checkpoint)

After render + self-review, present the file path to the user with:

- Render specs (duration, size, resolution)
- Total cost spent (vs proposal estimate)
- Self-review notes (what worked, what to flag)
- A list of "next moves" they might want (e.g. soften the white flashes,
  animate more scenes, regenerate a problem image)
