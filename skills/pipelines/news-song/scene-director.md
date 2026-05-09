# News-Song — Scene Director

Map each caption group + story slot to a visual scene. Two scene types are
distinguished:

- `type: lyric-art` — Imagen-generated cartoon art (depicting the lyric content)
- `type: news-screenshot` — real publisher-page capture (with lower-third banner)
- `type: date-card` — opening date + show title
- `type: credit-card` — closing source list + show identity

## Per-scene attributes

```yaml
scenes:
  - id: scn-1
    type: date-card
    start: 0.0
    end: 3.0
    text_lines: [...]            # from script.date_card

  - id: scn-2
    type: lyric-art
    start: 3.0
    end: 11.3                    # intro + instrumental build
    image: intro_brain.png
    motion: "kling-image-to-video"
    motion_prompt: "Brain pulses, fragments fall..."
    character: null
    overlays:
      - type: title-words
        words: ["3", "WAYS OF", "AI MEMORY"]   # adapt per episode
        timing: word-by-word

  - id: scn-3
    type: lyric-art
    start: 11.3
    end: 14.5
    image: rag_intro.png
    character: characters/music-videos/rag/

  - id: scn-4
    type: news-screenshot
    start: 14.5
    end: 18.5                    # 4-sec story window
    image: assets/screenshots/story-001.jpg
    overlays:
      - type: lower-third
        publisher: "TechCrunch"
        headline: "<short headline>"
        date: "May 7"
        slide_up_at: 14.8        # 0.3s after scene cut
        slide_down_at: 18.0      # 0.5s before next cut

  - id: scn-5
    type: lyric-art
    ...
```

## Where scene cuts go

- On vocal boundaries (whisper-detected)
- On beat drops (audio_energy-detected)
- On story-slot boundaries (entering / exiting a news scene)
- NEVER mid-word or mid-phrase

## Story-slot placement rule

When a `story_slot` falls inside a song section, it INTERRUPTS the lyric-art
flow with a news-screenshot scene. Pattern:

```
[lyric-art: scn-3] → [news-screenshot: scn-4] → [lyric-art: scn-5]
```

The transition into the news scene is a hard cut (or quick white-flash if
it's a major beat drop moment). Coming back out of the news scene is also
a hard cut, returning to lyric art that continues the narrative.

## Recurring characters

Same convention as music-video pipeline. Set `character:
characters/<series>/<char>/` and the asset director uses the verbatim
description block.

## Long lyric-art holds

If a stretch between news scenes is >5 sec on the same lyric-art image,
split into 2-3 cuts at different framings (same pattern as music-video
hook-hold split).

## News scenes — never split

A news scene plays full-frame for its entire window — no zoom, no
panning, no Ken Burns. The viewer needs to be able to read the
publisher screenshot. The lower-third banner is the only motion on
that scene.

## Caption-safe areas

- **Lyric-art scenes:** caption-safe bottom 30% + top 10% (same as music-video)
- **News scenes:** captions still appear on news scenes, BUT the lower-third
  banner sits in the bottom 30% — caption pill stacks ABOVE the banner with
  reduced max-width to fit. Edit director handles the layout.

## Approval gate

Last cheap stage. Present scene plan as a table: `time | type | content |
notes`. Confirm before assets stage runs.
