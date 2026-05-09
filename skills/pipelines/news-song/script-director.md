# News-Song — Script Director

Build the timed caption schedule (same as music-video script-director) AND
finalize which stories land in which song sections.

## Two parallel outputs

### A. Caption groups — same as music-video pipeline

Read `script-director.md` from the `music-video` pipeline for the complete
caption-group construction pattern. Whisper word timestamps drive timing,
lyrics file drives text, UPPERCASE on emphasis words, per-section accent
colors.

### B. Story slots — news-song-specific

For each story in `capture_manifest.captures`, assign a 3-6 sec window
inside its assigned song section:

```yaml
story_slots:
  - story_id: story-001
    section: verse-1
    start: 14.5                  # absolute seconds in episode
    end: 18.5                    # 4-sec window
    capture_path: assets/screenshots/story-001.jpg
    publisher: TechCrunch
    headline: "<short headline for lower-third>"
    date: "May 7"
```

Rules for placing story slots:

- **Don't overlap with caption groups for full duration.** A story slot can
  share screen time with captions, but the caption pill should not COMPLETELY
  cover the screenshot's headline. Bias the story window to a moment when
  the caption is small / short or the lyric is connective.
- **Land on beat boundaries when possible.** If audio_energy shows a 0.3-sec
  instrumental dip mid-verse, anchor the story slot start to that dip — gives
  a natural "look at this" moment.
- **Min duration 3 sec, max 6 sec.** Less than 3 sec, the viewer can't read
  the headline. More than 6 sec, the song's energy stalls.
- **One story per verse maximum** for a 2-3 verse song. If sources.yaml has
  more stories than verses, propose dropping less-impactful ones or grouping
  two stories into a "headlines flash" sequence.

### Date card script

```yaml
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
credit_card:
  start: <song_duration - 3.0>
  end: <song_duration + 2.0>
  text_lines:
    - "Sources:"
    - "<comma-separated publisher list>"
    - "<show_identity>"
```

## Approval gate

Present the timed caption schedule + story slot assignments as a single
table. The user often wants to swap which story goes where, or drop a story
that didn't capture well — that's cheap iteration here ($0).
