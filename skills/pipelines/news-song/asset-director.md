# News-Song — Asset Director

Generate Imagen art for scenes whose news-song `scene_kind` is `lyric-art`
(usually schema type `generated`) only. News scenes use the
already-captured screenshots from the capture stage — DO NOT regenerate
those. Date card and credit card are HyperFrames-rendered text (no asset
generation needed).

## Per scene

| Scene type | Action |
|--|--|
| `scene_kind: date-card` | No asset gen. Compose stage renders text card. |
| `scene_kind: lyric-art` | Imagen prompt + (optional) Kling image-to-video |
| `scene_kind: news-screenshot` | Reference the existing capture from capture_manifest |
| `scene_kind: credit-card` | No asset gen. Compose stage renders text card. |

## Imagen prompts for lyric-art scenes

Same pattern as music-video asset-director:

1. Build prompt:
   - `playbook.asset_generation.image_prompt_prefix`
   - **Verbatim character description block** (if scene has a `character:`,
     read `<character_path>/character_sheet.md` and use the verbatim block
     EXACTLY)
   - Scene-specific composition direction
   - Flyout-safe area disclaimer. Use caption-safe language only when captions
     are enabled for this episode.
2. Submit to `image_selector` with `aspect_ratio: 9:16`
3. Save to `projects/news-songs/<date>/assets/images/<scene-id>.png`

**Critical rules:**
- NEVER include hex codes / color spec text in prompts (Imagen renders them
  as labels in-frame)
- NEVER generate fake-news content. Lyric-art scenes depict the SONG, not
  fabricated news. If a lyric mentions a real company / event, the visual
  treatment should be metaphorical (cartoon characters, abstract concepts),
  not photorealistic news imagery
- For the default PS2 no-caption version, lyric-art prompts MUST reserve room
  for source flyouts: "Lower-right and bottom edge have clean negative space
  for a source flyout card."
- If captions are enabled, also add: "Caption-safe area at bottom 30 percent
  of frame is empty."

## PS2 prompt modules

When the active playbook is `ps2-dystopian-news-rap`, start from
`playbook.asset_generation.image_prompt_prefix`, then choose one module per
scene:

| Scene need | Add this module |
|--|--|
| Dark political rap | "low-poly city streets at night, cinematic rain, dramatic shadows, flashing news screens, moody fog, surveillance camera aesthetic, social unrest atmosphere, underground rap video energy" |
| Hyper cinematic | "ultra cinematic PS2 cutscene aesthetic, dramatic orange and blue lighting, smoky urban streets, exaggerated action poses, emotional camera framing, gritty street realism, dramatic nighttime mood" |
| News / dystopian | "retro PS2 dystopian world, early 2000s video game news broadcast aesthetic, CRT screen glow, low-poly government buildings, emergency broadcast atmosphere, glitchy old-school rendering, gritty political thriller mood" |
| Anime hybrid | "PS2-era anime-inspired 3D graphics, cel-shaded low-poly characters, dramatic cinematic lighting, emotional facial animations, stylized urban environments, nostalgic Japanese game cutscene aesthetic" |
| VHS + PS2 | "PS2 video game graphics mixed with VHS camcorder aesthetic, analog video artifacts, CRT distortion, tape glitches, retro urban environments, early 2000s underground rap video energy" |

Strong camera/texture add-ons:

- Camera: "dynamic handheld camera, dramatic low-angle shot, cinematic tracking
  shot, Dutch angle, PS2 cutscene camera, grainy motion blur, retro depth fog"
- Texture: "compressed textures, low-resolution texture maps, visible polygon
  edges, simple shaders, vertex lighting, retro reflections, baked lighting,
  limited render distance"

Do not overdescribe faces. The PS2 look works through silhouette, mood,
lighting, camera movement, and nostalgia.

## Concept and instrumental b-roll coverage

Every `script.metadata.concept_beats[]` entry should have at least one visual
asset via the scene plan. Do not collapse a sentence into one generic image
when it contains multiple concepts; make separate PS2 shots for the separate
ideas.

For instrumental/no-vocal b-roll scenes:

- Generate distinct angles of the episode's main concept.
- Use the PS2 prompt modules above, but vary camera and texture language per
  shot: establishing wide, dramatic low-angle, Dutch angle, handheld tracking,
  CRT/surveillance monitor, object insert, foggy street detail.
- Prefer motion clips for the strongest instrumental b-roll beats when budget
  allows.
- Do not reuse one still as a long hold. Reuse is acceptable only through
  deliberate fast-cut crop/framing variants under the 5-second cap.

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
so the compose stage can populate the source flyout card.

## asset_manifest artifact

```yaml
version: "1.0"
assets:
  - scene_id: scn-2
    id: scn-2-lyric-art
    type: image
    path: assets/images/intro_brain.png
    source_tool: image_selector
    subtype: lyric-art
    cost_usd: 0.34
    provider: google_imagen
    prompt: <full prompt>
    generation_summary: "PS2 low-poly lyric/metaphor art"

  - scene_id: scn-4
    id: story-001-screenshot
    type: image
    path: assets/screenshots/story-001.jpg
    source_tool: playwright_recording
    subtype: news-screenshot
    provider: TechCrunch
    original_url: "https://..."
    cost_usd: 0.0                 # captured via Playwright, no API cost

total_cost_usd: <sum>
metadata:
  source_flyout_metadata:
    story-001-screenshot:
      publisher: TechCrunch
      headline: "<short headline>"
      publish_date: "2026-05-07"
```

Auto-proceed; flag any failed Imagen / Kling generations for regen.
