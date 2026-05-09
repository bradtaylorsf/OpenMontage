# News-Song — Asset Director

Generate Imagen art for `lyric-art` scenes only. News scenes use the
already-captured screenshots from the capture stage — DO NOT regenerate
those. Date card and credit card are HyperFrames-rendered text (no asset
generation needed).

## Per scene

| Scene type | Action |
|--|--|
| `date-card` | No asset gen. Compose stage renders text card. |
| `lyric-art` | Imagen prompt + (optional) Kling image-to-video |
| `news-screenshot` | Reference the existing capture from capture_manifest |
| `credit-card` | No asset gen. Compose stage renders text card. |

## Imagen prompts for lyric-art scenes

Same pattern as music-video asset-director:

1. Build prompt:
   - `playbook.asset_generation.image_prompt_prefix`
   - **Verbatim character description block** (if scene has a `character:`,
     read `<character_path>/character_sheet.md` and use the verbatim block
     EXACTLY)
   - Scene-specific composition direction
   - Caption-safe area disclaimer
2. Submit to `image_selector` with `aspect_ratio: 9:16`
3. Save to `projects/news-songs/<date>/assets/images/<scene-id>.png`

**Critical rules:**
- NEVER include hex codes / color spec text in prompts (Imagen renders them
  as labels in-frame)
- NEVER generate fake-news content. Lyric-art scenes depict the SONG, not
  fabricated news. If a lyric mentions a real company / event, the visual
  treatment should be metaphorical (cartoon characters, abstract concepts),
  not photorealistic news imagery
- Lyric-art prompts MUST end with: "Caption-safe area at bottom 30 percent
  of frame is empty."

## Optional Kling animation for hero scenes

For lyric-art scenes flagged `motion: kling-image-to-video`:

1. Upload source image to public URL (catbox.moe pattern)
2. Call `higgsfield_video` with model `kling-video/v2.1/pro`, duration `5`
3. Cost: $0.30/clip
4. Save to `projects/news-songs/<date>/assets/video/<scene-id>.mp4`

Parallelize submissions. Same pattern as music-video.

## News screenshots — reference, don't generate

Just point the asset_manifest at the existing files in
`assets/screenshots/<story_id>.jpg`. Document publisher attribution metadata
so the compose stage can populate the lower-third banner.

## asset_manifest artifact

```yaml
assets:
  - scene_id: scn-1
    type: date-card
    asset_path: null               # rendered text, no file

  - scene_id: scn-2
    type: lyric-art
    image_path: assets/images/intro_brain.png
    motion_clip_path: assets/video/intro_brain.mp4
    character: null
    cost_usd: 0.34
    provenance:
      image_provider: google_imagen
      image_prompt: <full prompt>
      motion_provider: higgsfield
      motion_model: kling-video/v2.1/pro

  - scene_id: scn-4
    type: news-screenshot
    image_path: assets/screenshots/story-001.jpg
    publisher: TechCrunch
    headline: "<short headline>"
    publish_date: "2026-05-07"
    source_url: "https://..."
    cost_usd: 0.0                 # captured via Playwright, no API cost

total_cost_usd: <sum>
```

Auto-proceed; flag any failed Imagen / Kling generations for regen.
