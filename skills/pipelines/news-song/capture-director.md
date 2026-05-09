# News-Song — Capture Director

Identical pattern to `daily-news/capture-director.md`. Screenshot every story
in `sources.yaml` via `playwright_recording` in screenshot mode (1-sec capture,
extract first frame).

## Per story

For each story in `brief.sources.stories`:

1. Determine capture mode:
   - `capture: screenshot` (default) — single still frame
   - `capture: video` — short 3-5 sec recording (used when the news source has
     dynamic content: a tweet, a chart, a video player thumbnail)
   - `capture: both` — generate both, scene plan picks one

2. Call `playwright_recording`:
   ```python
   {
     "url": story.url,
     "duration_seconds": 5 if capture == "video" else 1,
     "viewport_width": 1080,
     "viewport_height": 1920,
     "wait_for": "networkidle",
     "output_path": "projects/news-songs/<date>/assets/screenshots/<story_id>.mp4"
   }
   ```

3. For screenshot mode, extract first frame:
   ```bash
   ffmpeg -y -i <recording.mp4> -vframes 1 -q:v 2 <screenshot.jpg>
   ```

4. Quality check: cookie banners, paywalls, page load errors. Flag in
   capture_manifest.

## capture_manifest artifact

```yaml
captures:
  - story_id: story-001
    url: <as in sources.yaml>
    capture_type: screenshot      # or video
    image_path: assets/screenshots/story-001.jpg
    video_path: assets/screenshots/story-001.mp4    # only if capture_type includes video
    captured_at: "2026-05-08T..."
    viewport: "1080x1920"
    quality_flags: []             # ["paywall", "cookie_banner", "geo_blocked", etc.]
    page_load_status: 200
```

## Failure handling

- If a capture fails or quality flags fire, the script director will decide
  whether to (a) drop the story, (b) work around the issue with text-only
  attribution, or (c) ask the user to provide an alternative source URL
- Capture stage doesn't fail the pipeline — it surfaces issues for downstream
  decisions

Auto-proceed; no checkpoint.
