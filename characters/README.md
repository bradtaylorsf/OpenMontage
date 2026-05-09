# Characters

Reusable cast for recurring shows. Each character is a folder containing:

- `character_sheet.md` — locked verbatim description used in every Imagen prompt
  where the character appears, plus personality / voice notes
- `voice_id.txt` — (optional) ElevenLabs voice ID for TTS-based shows
- `reference_photos/` — (optional) reference images for image-conditioned generation

Organized by series so the same character family stays together:

```
characters/
  music-videos/
    rag/                  ← librarian-sprinter (Verse 1, yellow accent)
    agent/                ← noir detective (Verse 2, red accent)
    graph/                ← conspiracy investigator (Verse 3, cyan accent)
  ww2/                    ← (planned) WWII video diary characters
```

## Why this exists

Without a recurring-cast convention, every project re-describes its characters
inline, drifts visually across episodes, and can't share voice IDs. With this
convention:

- A new song in the music-video series just references `characters/music-videos/rag/`
  by path; the playbook + character sheet do the rest.
- A WWII diary character lives in one place: visual sheet, voice ID, reference
  photos. Episode 1 of "Private Johnson" and Episode 12 share the same source.

## How agents should use this

When a pipeline's stage director skill needs a character description (Imagen
prompt, narration voice, etc.), it should:

1. Look up the character folder by path: `characters/<series>/<char-slug>/`
2. Read `character_sheet.md` and use the verbatim description block as-is in
   prompts. Do NOT paraphrase — Imagen consistency depends on identical wording.
3. For voice work, read `voice_id.txt` and pass that ID to ElevenLabs TTS.

## Adding a new character

1. Create `characters/<series>/<slug>/`
2. Write `character_sheet.md` with at minimum:
   - **Verbatim description block** — the paragraph used as-is in image prompts
   - **Notes** — personality, role, accent color (if applicable), voice direction
3. (Optional) Create `voice_id.txt` with a single ElevenLabs voice ID
4. (Optional) Drop reference images into `reference_photos/`
