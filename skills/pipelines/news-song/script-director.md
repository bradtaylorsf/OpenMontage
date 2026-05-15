# News-Song — Script Director

Build the timed song structure and finalize which stories land in which song
sections. Whisper word timestamps are still mandatory, but the default PS2
news-song treatment does not render lyric captions.

## Two parallel outputs

Keep the artifact schema-valid: the standard `sections[]` field carries the
song sections; news-song-specific fields go under `metadata`.

### A. Song timing cues

Read `script-director.md` from the `music-video` pipeline for the timing
pattern, but adapt the output:

- `caption_mode: none` means caption groups are metadata only and are not
  rendered.
- Preserve section boundaries, beat drops, emphasis words, and phrase timings
  so edit can time cuts, flyouts, and flashes to the vocal.
- If the user asks to test captions, set `caption_mode: karaoke` or
  `word-by-word` and produce renderable caption groups.

Also build concept timing metadata:

```yaml
metadata:
  main_concept: "the episode's central political/news idea"
  instrumental_spans:
    - { start: 0.0, end: 3.2, section: intro, visual_role: ps2-broll }
  concept_beats:
    - id: cb-001
      section: verse-1
      start: 8.4
      end: 10.1
      text: "<lyric phrase>"
      concept: "<single visual idea>"
      visual_role: lyric-concept
    - id: cb-002
      section: verse-1
      start: 10.1
      end: 11.6
      text: "<next phrase from same sentence>"
      concept: "<second visual idea>"
      visual_role: lyric-concept
```

Concept beats are allowed to cut inside a sentence when the sentence contains
multiple visual ideas. Two tiny concepts may share one scene only when they are
visually inseparable and the combined scene stays under 5 seconds.

### B. Story slots — news-song-specific

For each story in `capture_manifest.captures`, assign a 3-5 sec window
inside its assigned song section:

```yaml
metadata:
  caption_mode: none
  story_slots:
    - story_id: story-001
      section: verse-1
      start: 14.5                # absolute seconds in episode
      end: 18.5                  # 4-sec window
      capture_path: assets/screenshots/story-001.jpg
      publisher: TechCrunch
      headline: "<short headline for source flyout>"
      date: "May 7"
```

Rules for placing story slots:

- **For no-caption mode, use the story slot as the evidence beat.** The
  source flyout card should enter after the screenshot is visible, then exit
  before the cut.
- **If captions are enabled, don't overlap with caption groups for full
  duration.** A story slot can share screen time with captions, but the
  caption pill should not cover the screenshot headline.
- **Land on beat boundaries when possible.** If audio_energy shows a 0.3-sec
  instrumental dip mid-verse, anchor the story slot start to that dip — gives
  a natural "look at this" moment.
- **Min duration 3 sec, max 5 sec.** Less than 3 sec, the viewer can't read
  the headline. More than 5 sec violates the music-video cut cap and stalls
  the song's energy.
- **One story per verse maximum** for a 2-3 verse song. If sources.yaml has
  more stories than verses, propose dropping less-impactful ones or grouping
  two stories into a "headlines flash" sequence.

### Instrumental spans

For every no-vocal / music-only gap from the transcript and audio energy data,
create `metadata.instrumental_spans[]`. Each span needs b-roll style PS2 video
coverage in scene planning:

- establishing shot of the main concept world
- low-angle hero shot
- handheld/tracking cutaway
- object insert / symbolic detail
- surveillance or CRT monitor angle
- reaction shot / crowd/environment angle

Never leave an instrumental as a single static hold.

### Date card script

```yaml
metadata:
  date_card:
    start: 0.0
    end: 3.0
    text_lines:
      - "<formatted date, e.g. May 8, 2026>"
      - "<episode_title>"
      - "<show_identity>"
```

### Credit card script

```yaml
metadata:
  credit_card:
    start: <song_duration - 3.0>
    end: <song_duration + 2.0>
    text_lines:
      - "Sources:"
      - "<comma-separated publisher list>"
      - "<show_identity>"
```

## Approval gate

Present song timing cues + story slot assignments as a single table. Note
whether captions are disabled or enabled. The user often wants to swap which
story goes where, or drop a story that didn't capture well — that's cheap
iteration here ($0).
