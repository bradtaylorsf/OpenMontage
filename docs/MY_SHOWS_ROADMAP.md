# Brad's Shows — Production Roadmap

A planning doc for running multiple distinct video series through OpenMontage.
Last updated 2026-05-08, after building the RAG Shelf Sprint music video.

This file documents how to organize multiple recurring video series on top of
OpenMontage's pipeline + playbook + project architecture, plus a prioritized
build queue. It is for the human (Brad) and for future agent sessions to read
before starting any new series-level work.

---

## The 3-Layer Mental Model

OpenMontage cleanly separates three concerns. Hold on to this distinction —
every show fits the same pattern:

| Layer            | What it controls                                        | Where it lives                                            | Reuse scope            |
| ---------------- | ------------------------------------------------------- | --------------------------------------------------------- | ---------------------- |
| **Pipeline**     | Workflow: stages, tools per stage, human approval gates | `pipeline_defs/<name>.yaml` + `skills/pipelines/<name>/`  | Per show *type*        |
| **Style playbook** | Look: palette, typography, motion rules, audio mood     | `styles/<name>.yaml` (validated by `schemas/styles/`)     | Per show *brand*       |
| **Project workspace** | One specific production: assets, transcripts, renders, per-project DESIGN.md | `projects/<series>/<episode>/`                            | Per *episode*          |

The RAG music video used pipeline=`animation`, no formal playbook (we hand-rolled
DESIGN.md), workspace=`projects/rag-shelf-sprint/`. Going forward we'll formalize
the playbooks so a new RAG-style song can spin up in 10 min instead of an hour.

---

## Recommended Folder Organization

```
projects/
  music-videos/
    rag-shelf-sprint/             ← move existing project here
    [next-song]/
  daily-news/
    YYYY-MM-DD/                   ← one folder per episode, dated
  ww2-diaries/
    [character-slug]-[episode]/
  documentaries/
    [topic-slug]/

styles/                           ← reusable visual playbooks
  playful-hip-hop-explainer.yaml  ← extracted from RAG project (TBD)
  news-broadcast.yaml             ← TBD
  wartime-diary.yaml              ← TBD
  observational-doc.yaml          ← TBD
  essay-film.yaml                 ← TBD

characters/                       ← NEW convention: series-level reusable cast
  music-videos/
    rag/                          ← the librarian-sprinter
    agent/                        ← the noir detective
    graph/                        ← the conspiracy investigator
  ww2/
    [character-slug]/
      character_sheet.md          ← visual + voice description
      voice_id.txt                ← ElevenLabs voice ID
      reference_photos/           ← optional Imagen references

music_library/                    ← already exists; per-song folders
```

`characters/` is a **convention** not yet baked into OpenMontage. Add it manually;
agents reading this doc should know to look there for recurring cast.

---

## Show Type 1 — AI Music Videos (the RAG style)

**Concept:** Brad writes lyrics → generates audio in Suno → drops `.mp3` + lyrics
in `music_library/<song>/` → agent produces a vertical 9:16 music video matching
a chosen visual playbook.

**Pipeline:** `animation` (current). Long-term: optional dedicated `music-video`
pipeline that hardcodes the BYO-music + whisper-transcribe + word-level-caption +
HyperFrames-intro pattern so it doesn't have to be re-explained per song.

**Style playbook(s):** Each song gets its own playbook in `styles/` — so songs
about different topics can have different palettes/moods while sharing the
underlying mechanics (karaoke captions, beat-drop tags, character anchor).

**Validated patterns from RAG Shelf Sprint:**
- Whisper-transcribe full song first, derive section boundaries from music gaps
- Word-level caption timing snaps to whisper word timestamps
- Per-section accent color (RAG=yellow, Agent=red, Graph=cyan)
- Beat-drop tags between sections (renamed from VERSE 1/2/3 to actual concept names)
- Sample-first workflow: 18-sec preview before committing to full build
- HyperFrames over Remotion for music video work (audio-reactive primitives)
- Image-to-video via Higgsfield + Kling v2.1 Pro at $0.30/clip (10 hero shots = $3)

**Cost per song (estimated):**
- Imagen images (~30-40): $1.20-1.60
- 10 hero scenes via Kling: $3.00
- Whisper transcription: $0 (local)
- Render: $0 (local HyperFrames)
- **Total: ~$4-5 per song**

**Time per song (after templates exist):** ~30-45 min including approvals.

---

## Show Type 2 — Daily News (recurring)

**Concept:** Daily automated run that fetches top headlines + screenshots the
source pages, then composes them into a fast-paced news montage with TTS
narration.

**Pipeline:** **Doesn't exist yet — needs new `daily-news` pipeline.**

Proposed stages:
- `fetch` — pull top N headlines via web search; cache JSON of headline + URL + summary
- `capture` — visit each URL via Playwright, screenshot above-the-fold
- `script` — TTS-friendly narration script per story (5-10 sec each)
- `scene_plan` — sequence of headline cards + screenshot cuts + narration timing
- `assets` — TTS narration for each story; lower-third headline graphics
- `compose` — render full episode, output to `projects/daily-news/YYYY-MM-DD/renders/`

**New tools needed:**
- `headline_fetcher` — pulls top stories from configurable sources (NYT API, AP, RSS)
- `web_page_screenshot` — Playwright wrapper that takes 1080×1920 above-the-fold screenshots

**Style playbook:** `styles/news-broadcast.yaml` — clean palette, ticker-tape
lower-third with source attribution, fast cuts (2-3 sec per story), tight motion.

**Schedule:** Use the `/schedule` skill (already in the toolkit) to fire daily
at a fixed time. The episode is named by date so it's deterministic.

**Effort to build:** ~3-4 hours one-time.

---

## Show Type 3 — WWII Video Diaries (cinematic, character voices)

**Concept:** Each episode is a first-person diary entry from a WWII character
(Private Johnson, Nurse Meyer, etc.) read by a custom ElevenLabs voice over
period-appropriate cinematic visuals (Ken Burns on stills, archival-style
imagery, sepia-cool palette).

**Pipeline:** `cinematic` (exists). Use `audio_architecture: single_narrator`
in the proposal.

**Style playbook:** `styles/wartime-diary.yaml` — desaturated sepia/cool blue
palette, slow Ken Burns on still images, period typography (Caslon, Garamond),
cello + piano music mood, deliberate pacing (4-8 sec scene holds).

**Reusable cast:** Each character lives in `characters/ww2/<slug>/` with:
- `character_sheet.md` — visual description (for Imagen prompts when the
  character appears) + personality notes + writing voice
- `voice_id.txt` — the ElevenLabs voice ID (from voice cloning or library)
- `reference_photos/` — optional reference images for Imagen consistency

**Series-level shared assets:**
- A reusable archival visual library in `projects/ww2-diaries/_assets/`
  (battlefield, trenches, field hospital, letters, etc.) that any episode
  can pull from
- Shared music library for the wartime-diary mood

**Cost per diary entry (estimated):**
- ElevenLabs TTS: ~$0.30 for ~3 min of narration
- Imagen images (~15-20 scenes): $0.60-0.80
- Render: $0
- **Total: ~$1 per episode**

**Time per episode (after templates exist):** ~20-30 min.

---

## Show Type 4 — Documentaries (each with its own style)

**Concept:** Long-form (5-15 min) topic-driven documentaries. Each doc has its
own visual treatment but shares the documentary-montage mechanics (archival
clip retrieval, narrative beat structure, music sync).

**Pipeline:** `documentary-montage` (exists, beta). Pulls real footage from
Pexels, Archive.org, NASA, Wikimedia using CLIP-based retrieval. Best for
"tone poem" style à la Adam Curtis / Errol Morris / Chris Marker.

**Style playbooks:** Build a small library of doc playbooks:
- `styles/observational-doc.yaml` — verité, handheld, ambient sound, minimal narration
- `styles/essay-film.yaml` — voiceover-driven, archival-heavy, philosophical tone
- `styles/explainer-doc.yaml` — Vox-style, motion-graphics-heavy, fast pacing
- `styles/historical-doc.yaml` — Ken Burns letters-and-photos approach

**Cost per doc:** Highly variable. A short essay film with stock retrieval +
ElevenLabs narration can be under $5. A motion-graphics-heavy explainer with
custom Imagen + Kling animation could be $20-40.

---

## Build Queue (priority-ordered)

Do these in order. Each unlocks the next.

### Tier 1 — Foundation ✅ COMPLETE (2026-05-08)
1. ✅ **Reorganized `projects/`** — RAG project now at `projects/music-videos/rag-shelf-sprint/`
2. ✅ **Extracted RAG playbook** to `styles/playful-hip-hop-explainer.yaml` (schema-valid)
3. ✅ **Created `characters/` convention** at `characters/music-videos/{rag,agent,graph}/` + README
4. ✅ **Built new `music-video` pipeline** at `pipeline_defs/music-video.yaml` + 8 director skills under `skills/pipelines/music-video/`
5. ✅ **Series README** at `projects/music-videos/README.md`

### Tier 2 — Second Show (~1 hour after Tier 1)
5. **WWII diary playbook + character template** (`styles/wartime-diary.yaml` +
   `characters/ww2/_template/`). 1 hour.
6. **Build one test diary entry** end-to-end via `cinematic` pipeline + ElevenLabs.
   ~$1 + 30 min. Validates the pattern.

### Tier 3 — Third Show ✅ PIPELINE BUILT (2026-05-08, minimal-tools variant)
7. ✅ **Built `daily-news` pipeline** at `pipeline_defs/daily-news.yaml` + 9 director skills under `skills/pipelines/daily-news/`. Uses existing tools (`web_search` for headlines, `playwright_recording` in screenshot mode for source pages, `tts_selector` for narration). Custom `headline_fetcher` / `web_page_screenshot` tools deferred until existing tools prove inadequate.
8. ✅ **Built `news-broadcast` playbook** at `styles/news-broadcast.yaml` (schema-valid)
9. ⏸ **Schedule daily run** via `/schedule` skill — wait until first manual episode validates the pipeline end-to-end

### Tier 4 — Fourth Show (~1 hour)
10. **Build a doc playbook** for the first documentary topic. 30 min.
11. **Run one short doc** via `documentary-montage` to validate. ~$2-5 + 1 hour.

---

## Key Architecture Reminders

- **Pipelines are reusable across shows.** `cinematic` powers both WWII diaries
  and many documentaries. Don't build a new pipeline unless the *workflow* is
  genuinely different (daily-news qualifies; ww2-diaries does not).
- **Playbooks are reusable across episodes.** One playbook can power 50 episodes
  of the same show. Brad's job per episode is to write the script/lyrics; the
  playbook does the visual heavy-lifting.
- **`characters/` is for recurring cast.** Don't redescribe the librarian on every
  RAG-themed song — point Imagen prompts at the saved character sheet.
- **The Higgsfield wrapper is now correct.** Image-to-video via Kling v2.1 Pro
  works end-to-end. Cost: $0.30 / 5-sec clip. Don't trust the original wrapper
  schema — the patched version uses `kling-video/v2.1/pro/image-to-video` URL +
  `Authorization: Key key:secret` header + flat `{image_url, prompt, duration}` body.
- **Catbox.moe handles image hosting** for image-to-video (Higgsfield needs public
  URLs). For production, swap to a more durable host (S3/R2) when scaling beyond
  ~50 uploads/day.
- **Whisper transcription works on music** with `medium.en` model. Word-level
  timestamps drive caption timing accurately. For non-English vocals, use
  `medium` (no `.en` suffix) and pass `--language`.
- **Sample-first is the validated workflow.** For any production >$0.50 or >15
  min, build a 10-20 sec sample end-to-end first. Caught two real quality issues
  on the RAG build that would have multiplied across 40 images.

---

## Open Questions for Future Sessions

- Should `daily-news` use the agent to script narration, or pull verbatim from
  source articles? (Affects writing tone + IP/attribution.)
- For WWII diaries, do we want one ElevenLabs voice per character or use voice
  cloning from a single reference clip per character?
- For documentaries, when do we use `documentary-montage` (retrieval-first) vs
  `cinematic` (mood-led with custom assets)? Probably: retrieval-first when
  topic has good archival coverage; cinematic when the topic is novel.
- Should episodic outputs auto-publish (YouTube upload, social schedule), or
  stay local until Brad reviews? Probably stay local for now; add publish
  automation later.
