# Music-Video — Idea Director

Confirm the four inputs that every music video needs, write the brief artifact,
get user approval before moving to proposal.

## Required inputs to confirm with the user

1. **Song .mp3 path** — typically under `music_library/<song-slug>/<file>.mp3`.
   Run `ffprobe` to capture duration. Required.
2. **Lyrics file** — `.txt` or `.lrc` with `[section]` markers per the
   RAG-Shelf-Sprint convention (e.g. `[Intro]`, `[Verse 1 — RAG]`, `[Hook]`).
   Required. Without this, caption assembly is impossible.
3. **Reference video URL** — optional. If provided, the proposal stage will
   run `video_analyzer` on it for style + pacing extraction. Common formats:
   TikTok short link, YouTube Shorts, Instagram Reel.
4. **Recurring characters** — optional. If the song features a recurring cast
   from a prior project, identify the character folder paths under
   `characters/<series>/<char>/`. New characters can be defined in the
   asset stage, but reusing existing ones gives free visual consistency.

## What to ask if any are missing

- Missing audio: "Where is the .mp3? It should live under `music_library/`."
- Missing lyrics: "Paste the lyrics or point me at a `.txt` file. I need
  `[section]` markers (Intro / Verse / Hook) to drive the structure."
- Reference URL ambiguous: "Is this a reference for visual STYLE (make me
  something LIKE this) or source FOOTAGE (edit THIS into clips)? Music videos
  are reference-style, not footage-led."

## Brief artifact contents

```yaml
audio_path: music_library/<song>/<file>.mp3
audio_duration_seconds: <ffprobe>
lyrics_path: music_library/<song>/<lyrics>.txt
reference_video_url: <url or null>
target_platform: tiktok|reels|shorts
canvas: "1080x1920"
recurring_characters:
  - characters/music-videos/rag/
  - characters/music-videos/agent/
  - characters/music-videos/graph/
playbook: playful-hip-hop-explainer  # default; user may override
```

## Approval gate

Present the brief as a 5-line summary plus the 4 inputs above. Do NOT proceed
to proposal until the user confirms. If they want to change the playbook (e.g.
a song with a different mood), capture that decision now — the proposal stage
will validate the chosen playbook against the music-video pipeline's
`compatible_playbooks` list.
