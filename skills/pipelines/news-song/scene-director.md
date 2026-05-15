# News-Song — Scene Director

Map each song timing cue + story slot to a visual scene. The default PS2
news-song treatment uses no lyric captions; it uses timed source flyouts for
news evidence beats. Use schema-valid scene `type` values and store the
news-song subtype in top-level `metadata.scene_kinds_by_id`:

- `scene_kind: lyric-art` — Imagen-generated PS2 lyric/metaphor art
- `scene_kind: news-screenshot` — real publisher-page capture (with source flyout card)
- `scene_kind: date-card` — opening date + show title
- `scene_kind: credit-card` — closing source list + show identity

## Per-scene attributes

```yaml
scenes:
  - id: scn-1
    type: text_card
    description: "date-card: opening date + show title"
    start_seconds: 0.0
    end_seconds: 3.0
    overlay_notes: "Text lines from script.metadata.date_card"

  - id: scn-2
    type: generated
    description: "lyric-art: PS2 low-poly lyric/metaphor scene"
    start_seconds: 3.0
    end_seconds: 11.3             # intro + instrumental build
    movement: "kling-image-to-video"
    overlay_notes: "Beat-synced title words: 3 / WAYS OF / AI MEMORY"
    required_assets:
      - type: image
        description: "intro_brain.png; motion prompt: Brain pulses, fragments fall..."
        source: generate

  - id: scn-3
    type: generated
    description: "lyric-art: recurring character scene using characters/music-videos/rag/"
    start_seconds: 11.3
    end_seconds: 14.5
    required_assets:
      - type: image
        description: "rag_intro.png using characters/music-videos/rag/"
        source: generate

  - id: scn-4
    type: broll
    description: "news-screenshot: real publisher screenshot evidence beat"
    start_seconds: 14.5
    end_seconds: 18.5             # 4-sec story window
    overlay_notes: "source-flyout: TechCrunch | <short headline> | May 7 | fly in 14.8 | fly out 18.0"
    required_assets:
      - type: screenshot
        description: "assets/screenshots/story-001.jpg"
        source: source

  - id: scn-5
    type: generated
    description: "lyric-art: next PS2 metaphor scene"
    ...

metadata:
  scene_kinds_by_id:
    scn-1: date-card
    scn-2: lyric-art
    scn-3: lyric-art
    scn-4: news-screenshot
  concept_scene_map:
    cb-001: [scn-2]
    cb-002: [scn-3, scn-5]
  instrumental_broll:
    - span: [0.0, 3.2]
      main_concept: "the episode's central political/news idea"
      angles: [establishing-wide, surveillance-monitor, low-angle-tracking]
```

## Where scene cuts go

- On concept boundaries (a sentence can split into multiple concept scenes)
- On vocal boundaries (whisper-detected)
- On beat drops (audio_energy-detected)
- On story-slot boundaries (entering / exiting a news scene)
- NEVER mid-word or mid-phrase

## Hard scene-duration cap

No visual scene may be longer than **5.0 seconds**. Bias toward 1.2-3.0 second
cuts for lyric/metaphor scenes. Use 3.0-5.0 seconds only for source screenshots
that need readability or for a deliberate hero moment. If a concept or source
beat needs more than 5 seconds, split it into multiple scenes with different
angles, crop/framing, action phases, or evidence cards.

## Story-slot placement rule

When a `story_slot` falls inside a song section, it INTERRUPTS the lyric-art
flow with a news-screenshot scene. Pattern:

```
[lyric-art: scn-3] → [news-screenshot: scn-4] → [lyric-art: scn-5]
```

The transition into the news scene is a hard cut (or quick white-flash if
it's a major beat drop moment). Coming back out of the news scene is also
a hard cut, returning to lyric art that continues the narrative.

## Concept beat coverage

Every `script.metadata.concept_beats[]` item gets visual coverage:

- one concept beat -> at least one scene
- one sentence with two concepts -> two concept beats -> two scenes or two
  rapid camera angles
- two micro-concepts may share one scene only if the combined scene is under
  5 seconds and reads as one visual action

This prevents generic "sentence illustration" scenes. The video should feel
like the song is cutting from idea to idea.

## Instrumental b-roll

For `script.metadata.instrumental_spans[]`, create b-roll style `lyric-art`
scenes around the song's main concept from different angles:

- establishing wide of the PS2 city/concept world
- dramatic low-angle hero shot
- handheld tracking shot
- CRT/surveillance monitor cutaway
- object insert / symbolic detail
- reaction/environment angle

Keep b-roll cuts short, usually 1.2-2.5 seconds each, and never exceed 5
seconds.

## Recurring characters

Same convention as music-video pipeline. Set `character:
characters/<series>/<char>/` and the asset director uses the verbatim
description block.

## Long lyric-art holds

If a stretch between news scenes approaches 5 sec on the same lyric-art image,
split into 2-3 cuts at different framings, generated variants, or camera angles
(same pattern as music-video hook-hold split).

## News scenes — never split

A news scene plays full-frame for its entire window — no zoom, no
panning, no Ken Burns. The viewer needs to be able to read the
publisher screenshot. The source flyout card is the only motion on
that scene unless the user explicitly approves extra surveillance/CRT effects.

## Flyout-safe and caption-safe areas

- **Default no-caption mode:** preserve the lower/right edge for source
  flyouts; no lyric caption pill is planned.
- **Lyric-art scenes:** leave room for source flyouts and beat tags. If the
  user enables captions, preserve bottom 30% + top 10%.
- **News scenes:** source flyout card should not cover the article headline,
  publisher masthead, or lead image. If captions are enabled, stack captions
  above the flyout and reduce max-width.

## Approval gate

Last cheap stage. Present scene plan as a table: `time | type | content |
notes`. Confirm before assets stage runs.
