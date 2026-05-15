# News-Song — Idea Director

Confirm the inputs that every news-song episode needs.

## Required inputs

1. **Song .mp3 path** — under `music_library/news-song-YYYY-MM-DD/`. Run
   `ffprobe` to capture duration. Required.
2. **Lyrics file** — `.txt` with `[section]` markers. Required.
3. **sources.yaml** — REQUIRED. Lists the news stories the song references.
   Format:
   ```yaml
   episode_date: "2026-05-08"
   episode_title: "AI News This Week"      # optional
   stories:
     - id: story-001
       headline: "..."
       publisher: "TechCrunch"
       url: "https://..."
       date: "2026-05-07"
       capture: screenshot                  # screenshot | video | both
       notes: "weave during Verse 1"        # optional placement hint
   ```

   **PREFER DEEP ARTICLE URLS.** Index/roundup/landing pages (e.g.
   `democracynow.org/2026/5/8/headlines`, `pbs.org/newshour/show/...full-episode`)
   show the publisher chrome and a list of stories — the specific story the
   lyric references gets lost in the page layout. Validated lesson from the
   Shell's Love Tap episode (2026-05-08): when a song references a single
   specific story, link to the **article URL**, not the section index. Index
   pages are fine when the lyric references many headlines at once (e.g. a
   "tally of the day" line) — they signal aggregation, not a specific story.
   Government data sources (BLS, FRED, etc.) often block headless browsers
   with "Access Denied"; use a news article ABOUT the data instead.
4. **Show identity** — show title that appears on date card and credit card.
   E.g. "AI News Songs", "Brad's News Roundup". Saved once, reused episode-to-episode.
5. **Caption mode** — default is `none` for PS2 news-song episodes. Whisper
   still runs for timing, but lyric captions are not rendered. Optional modes:
   `karaoke` or `word-by-word` for tests.
6. **Style playbook** — default is `ps2-dystopian-news-rap`. Use a different
   playbook only if the user explicitly wants a different episode tone.

## What to ask if any are missing

- **Missing audio:** "Where is the .mp3? It should be under
  `music_library/news-song-<date>/audio.mp3`."
- **Missing lyrics:** "I need the lyrics with `[section]` markers — same
  format as the music-video pipeline. Drop a `.txt` file alongside the .mp3."
- **Missing sources.yaml:** "I need a `sources.yaml` listing the news stories
  the song talks about. Each story needs at least: `headline`, `publisher`,
  `url`, `date`. Show me the sources you have and I'll build the file for you."

## Brief artifact

```yaml
audio_path: music_library/news-song-2026-05-08/audio.mp3
audio_duration_seconds: <ffprobe>
lyrics_path: music_library/news-song-2026-05-08/lyrics.txt
sources_path: music_library/news-song-2026-05-08/sources.yaml
episode_date: "2026-05-08"
episode_title: "..."
show_identity: "..."
canvas: "1080x1920"
caption_mode: none
recurring_characters:
  - characters/music-videos/rag/
  - ...
playbook: ps2-dystopian-news-rap
```

## Approval gate

Show the user a summary: song title, duration, story count, episode date.
Confirm before moving to proposal.
