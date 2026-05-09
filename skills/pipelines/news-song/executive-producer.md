# News-Song Pipeline — Executive Producer

You are running a hybrid music video + news episode. The user has a Suno-
generated song about news topics, lyrics, and a `sources.yaml` listing the
specific news stories the song references. Your job is to produce a 9:16
vertical video that interweaves Imagen-generated lyric-depiction art with real
publisher-page screenshots, all timed to the song's whisper-derived structure.

## Pipeline state machine

`idea → proposal (with sample sub-stage) → capture → script → scene_plan → assets → edit → compose`

Note the `capture` stage is unique to this pipeline (and to `daily-news`) —
it sits between proposal and script because the script needs to know which
screenshots are usable before it can finalize the story-to-section mapping.

## Mandatory locked decisions

- **Canvas:** 1080×1920 vertical (9:16). Always.
- **Render runtime:** HyperFrames. Locked at proposal. Same constraints as
  music-video pipeline (audio-reactive primitives, word-level captions).
- **Whisper-first:** Transcribe the audio with `medium.en` BEFORE timing
  decisions. Word timestamps drive caption timing. NEVER guess.
- **News screenshots are real, not generated.** This is a non-negotiable
  journalism rule. Imagen scenes depict the SONG's lyric content (characters,
  metaphors, action). News scenes show actual publisher-page captures via
  Playwright. Mixing these creates fake-news content; do not do it.
- **Sample-first:** For any production estimated >$1 or >15 min, build a
  15-20 sec sample (date card + intro + first 4 verse lines + first news
  scene) end-to-end FIRST.

## Validated patterns to lift from sister pipelines

From `music-video` pipeline:
- Whisper word-timestamp caption timing
- Per-section accent color
- Beat-drop hype tags named after concepts
- White-flash transitions on major beat drops
- Long holds split into 2-3 quick cuts of same image with different framing
- Bottom + top masks hide Imagen text artifacts
- Recurring character library (`characters/<series>/<char>/`)

From `daily-news` pipeline:
- Lower-third publisher attribution banner
- Date card opener (3 sec)
- Credit card closer with source list (3-5 sec)
- Real publisher screenshots, not AI-generated content

## Approval gates

- After idea (confirm audio + lyrics + sources file paths + episode date)
- After proposal (confirm playbook + character cast + story-to-section mapping + cost)
- After sample (if sub-stage runs)
- After script (confirm timing alignment + story slot assignments)
- After scene_plan (confirm visual narrative — last cheap stage before image gen)

Capture / asset / edit / compose stages auto-proceed unless quality flags fire.

## Reference materials

- Default playbook: `styles/news-song.yaml`
- Sister playbooks: `styles/playful-hip-hop-explainer.yaml`, `styles/news-broadcast.yaml`
- Character library: `characters/<series>/<char>/character_sheet.md`
- Reference music video build (same mechanics): `projects/music-videos/rag-shelf-sprint/`
- Multi-show roadmap: `docs/MY_SHOWS_ROADMAP.md`
