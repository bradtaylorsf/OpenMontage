# News-Song — Proposal Director

Lift the music-video proposal pattern, then add sources mapping and the
no-caption PS2 source-flyout decision. Three outputs: transcribed song,
story-to-section map, proposal packet.

## Required actions in order

### 1. Transcribe the audio (mandatory)

Use `hyperframes transcribe <audio_path> --model medium.en`. Quality-check
per `references/transcript-guide.md`. Save to:
`projects/news-songs/<date>/composition/transcript.json`

### 2. Audio-energy analysis (mandatory)

Use `audio_energy` tool to identify instrumental gaps (sections boundaries).
Save to: `projects/news-songs/<date>/artifacts/audio_energy.json`

### 3. Map sources.yaml stories to song sections

Load `sources.yaml`. For each story:

- If `notes` field hints at a section (e.g. "weave during Verse 1"), respect it
- Otherwise distribute stories evenly across the song's verses (skip
  intro/outro — those are date cards / credits)
- Each story gets a 3-6 sec window inside its assigned section

Output a `story_section_map`:

```yaml
story_section_map:
  - story_id: story-001
    section: verse-1
    placement_hint: "weave during Verse 1"     # from notes
    target_window_seconds: 4
  - story_id: story-002
    section: verse-2
    placement_hint: null
    target_window_seconds: 4
  ...
```

### 4. Concept directions

Propose 1-2 concepts (less variation needed than pure music video — the format
is more locked in by the sources). Each concept specifies:

- Imagen-art treatment (default: PS2-era low-poly dystopian rap visuals using
  `styles/ps2-dystopian-news-rap.yaml`)
- Per-section accent colors
- Recurring character roster
- News-scene treatment (default: publisher screenshot full-frame with animated
  source flyout card: publisher + headline + date)
- Caption mode (default: `none`; optional: `karaoke` / `word-by-word` test)
- Cost estimate

### 5. Lock render runtime

Render runtime = `hyperframes`. Hard rule. Record in decision_log as
`render_runtime_selection`.

### 6. Sample-first decision

For any production >$1 or >15 min: propose a 15-20 sec sample (date card +
intro + one PS2 lyric/metaphor scene + first news scene). The sample MUST
include at least one news scene to validate the source flyout card pattern
and MUST hide lyric captions when `caption_mode: none`.

## Cost calculation

- Imagen art scenes: $0.04 each (typically 15-25 for a 2-min episode)
- News screenshots: $0 (Playwright is local)
- Hero Kling clips: $0.30 each (optional, typically 5-10)
- Render: $0
- **Typical episode: $2-5**

## Approval gate

User confirms concept + budget + sample-first scope.
