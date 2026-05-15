# Music-Video — Asset Director

Generate the images and (optional) motion clips defined by the scene plan.
This is where the budget gets spent — be deliberate.

## Image generation

For every scene with `motion: still-only` or `motion: still-with-ken-burns`:

1. Build the Imagen prompt by combining:
   - `playbook.asset_generation.image_prompt_prefix` (the style boilerplate)
   - **Verbatim character description block** (if scene has a `character:`,
     read `<character_path>/character_sheet.md` and use the verbatim block
     EXACTLY — do not paraphrase)
   - Scene-specific composition direction
   - Caption-safe area disclaimer (bottom 30%, top 10% if applicable)
2. Submit to `image_selector` with `aspect_ratio: 9:16`, single image per call
3. Save to `projects/music-videos/<song>/assets/images/<scene-id>.png`

**Critical: NEVER include hex codes, color codes, or technical color spec text
in Imagen prompts.** The model renders them as labels in-frame. Validated
failure mode from RAG Shelf Sprint — `#0B1020` rendered as a label on one
image, "Cacpet 30%" garbled text on another.

## Motion clip generation (Kling v2.1 Pro on Higgsfield)

For every scene with `motion: kling-image-to-video`:

1. Upload the source image to a public URL (catbox.moe pattern works:
   `curl -F "reqtype=fileupload" -F "fileToUpload=@<path>" https://catbox.moe/user/api.php`)
2. Call `higgsfield_video` with:
   ```python
   {
     "prompt": scene.motion_prompt,
     "operation": "image_to_video",
     "model": "kling-video/v2.1/pro",
     "duration": "5",
     "image_url": <catbox URL>,
     "output_path": "projects/music-videos/<song>/assets/video/<scene-id>.mp4"
   }
   ```
3. Cost: $0.30 per clip. Polling time ~80 sec.

**Parallelize submissions.** The Higgsfield API runs jobs concurrently — submit
all clips at once, then poll for completion in parallel. RAG Shelf Sprint
animated 10 clips in ~2 min wall-clock by parallelizing.

## Concept and instrumental b-roll coverage

Every `metadata.concept_beats[]` entry from the script should have at least one
visual asset through the scene plan. When a sentence contains multiple
concepts, generate distinct visuals for each concept rather than one generic
sentence image.

For instrumental/no-vocal b-roll scenes:

- Generate or animate distinct angles of the same main concept.
- Vary shot language: establishing wide, dramatic low-angle, handheld tracking,
  object insert, reaction shot, overhead/surveillance, macro detail.
- Do not reuse one still as a long hold. Reuse is acceptable only when the
  scene plan creates distinct fast cuts through crop/scale/framing changes.
- Prefer Kling/Higgsfield motion for instrumental hero b-roll when budget
  allows, because there are no vocals/captions competing for attention.

## Per-character consistency

For each character that appears in multiple scenes, validate that the
verbatim description block is used identically across all of that character's
scene prompts. The character sheet is the source of truth.

## Skip what's unnecessary

- No music generation (BYO Suno track)
- No TTS narration (vocals are the music)
- No SFX library (white-flash + caption pops are the only "SFX")

## Asset manifest

```yaml
assets:
  - scene_id: scn-1
    image_path: assets/images/intro_brain.png
    motion_clip_path: assets/video/intro_brain.mp4   # only if Kling-animated
    character: characters/music-videos/rag/
    cost_usd: 0.34   # Imagen $0.04 + Kling $0.30
    provenance:
      image_provider: google_imagen
      image_prompt: <full prompt as submitted>
      motion_provider: higgsfield
      motion_model: kling-video/v2.1/pro
total_cost_usd: <sum>
```

## Approval gate

Asset stage default is `human_approval_default: false` — auto-proceeds. But
flag any scene that came back with obvious quality issues (text artifacts that
the masks won't cover, character drift, wrong composition) and offer a regen
option ($0.04/image, $0.30/clip).
