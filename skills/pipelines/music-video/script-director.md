# Music-Video — Script Director

In a music video, "script" means **lyric-to-timing alignment**, not new writing.
The vocals already exist; this stage produces the timed caption schedule.

## Output: script artifact

```yaml
caption_groups:
  - section: intro
    accent: yellow
    start: 0.20
    end: 0.59
    words:
      - { text: "Yo...", emphasis: false }
  - section: intro
    accent: yellow
    start: 0.74
    end: 2.20
    words:
      - { text: "your", emphasis: false }
      - { text: "AI's", emphasis: false }
      - { text: "got", emphasis: false }
      - { text: "AMNESIA", emphasis: true }
  ...
```

## How to build the caption groups

1. **Use whisper word timestamps for timing.** Read transcript.json. For each
   lyric phrase from the lyrics file, find the matching whisper words and use
   their `start`/`end` times.
2. **Use the lyrics file for the actual text.** Whisper mis-hears music
   constantly ("KUMELLO" → "Gummello", "Bayesian" → "beige in red"). The
   timing is whisper's job; the text is the lyrics file's job.
3. **Split into rapid groups for fast verses.** Rule of thumb: a caption group
   should hold for 0.5-1.5 sec. For 1.4-sec verse lines, that means 2-3 word
   groups. For slower whispered intros, 4-6 words is fine.
4. **Mark emphasis words.** Tech terms, hooks, drops, character names,
   onomatopoeia. These get UPPERCASE rendering + the accent color + an
   elastic.out scale-pop animation in compose.

## Per-section accent colors

Assign one color per major section. The pattern from RAG Shelf Sprint:

- Verse 1 / first character → playbook's `primary[0]` color
- Verse 2 / second character → playbook's `accent[0]` color
- Verse 3 / third character → playbook's `accent[1]` color
- Hooks (no character) → `text` color (white)
- Pre-hooks / interludes → `text` color (white) but smaller font

If the song has a different structure, adapt — but each major section should
have a distinct accent so viewers track which "phase" they're in.

## Beat-drop hype tags

Each major section transition gets a big display tag that lands JUST BEFORE the
first vocal of that section (typically 1.5-2 sec before). Tag text is the
**actual concept name**, not "VERSE N":

- "RAG" not "VERSE 1"
- "AGENTIC SEARCH" not "VERSE 2"
- "GRAPH DB" not "VERSE 3"
- "WAIT..." for pre-hook breakdowns
- Topic-specific punchline tags inside verses (e.g. "TOP-K" landing on the BOOK lyric)

Do NOT include a "HOOK" tag — the hook is its own moment, doesn't need a label.

## What to skip

- No narration writing (the vocals are the narration)
- No music selection (the user supplied the .mp3)
- No TTS (no synthetic voice on this pipeline)

## Approval gate

Present the timed schedule as a table (or scrollable list) for the user to
confirm before scene-planning. The user often wants to tweak emphasis-word
choices (some words just don't pop as expected) — that's a cheap iteration
right here.
