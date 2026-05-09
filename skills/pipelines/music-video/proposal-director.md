# Music-Video — Proposal Director

Two outputs: (1) a transcribed/structured analysis of the song, (2) a proposal
packet with concept directions, cost estimate, and the locked render runtime
decision. If the brief includes a reference video URL, run video-reference-
analyst first.

## Required actions in order

### 1. Transcribe the audio (mandatory)

Use `hyperframes transcribe <audio_path> --model medium.en`. Save the output
JSON. Validate quality per the Captions reference: if more than 20% of entries
are music tokens (`♪`) or garbled, retry with `large-v3`.

For known lyrics that match poorly to whisper output (common with heavily
produced tracks), import a hand-aligned SRT/VTT instead — `hyperframes
transcribe lyrics.srt` accepts pre-built timing.

Save to: `projects/music-videos/<song>/composition/transcript.json`

### 2. Run audio-energy analysis (mandatory)

Use `audio_energy` tool on the .mp3 to identify instrumental gaps (verses
separated by music breaks). Energy dips of >5 LUFS indicate section
boundaries. Use these gaps to split sections, NOT lyric structure alone.

Save to: `projects/music-videos/<song>/artifacts/audio_energy.json`

### 3. Reference analysis (if URL provided)

Run `video_analyzer` with `analysis_depth: standard`. Read the keyframes
directly (the analyzer's automated visual descriptions often come back empty)
and produce a 5-aspect breakdown. See `skills/meta/video-reference-analyst.md`
for the required output structure.

### 4. Map the song structure

Combine whisper word timestamps + audio_energy gaps into a section table:

| Time | Section | Lines | Sec/line |
|--|--|--|--|
| 0.20–3.56s | Intro spoken | N | — |
| 3.6–11.3s | Instrumental break | — | — |
| 11.3–18.3s | Verse 1 lines 1-4 | 4 | ~1.4s |
| ... | ... | ... | ... |

This table goes in the proposal_packet metadata. The script stage uses it.

### 5. Present 2-3 concept directions

If reference video provided, propose 2-3 concepts that match its pacing/style
without copying it. If no reference, propose 2-3 that best fit the lyrics.
Each concept should specify:

- Visual approach (e.g. "three characters, one corkboard")
- Per-section accent colors
- Recurring character roster (or new characters needed)
- Approximate scene count
- Cost estimate (Imagen images × $0.04 + optional Kling clips × $0.30)

### 6. Lock the render runtime decision

Render runtime = `hyperframes`. Hard rule. Record in `decision_log` as
`render_runtime_selection` with rationale "music-video pipeline locks
HyperFrames for word-level caption + audio-reactive support". Note that
Remotion was considered but rejected because the music-video pipeline ships
with HyperFrames-specific patterns.

### 7. Sample-first decision

If full production estimate >$0.50 OR >15 min: propose a 10-18 sec sample
(intro + first 4 verse lines) end-to-end first. The user almost always wants
this — recommend it as the default option, not buried as an alternative.

## Approval gate

Wait for user to pick a concept + confirm playbook + confirm budget before
moving to script stage.
