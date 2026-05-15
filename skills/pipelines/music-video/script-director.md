# Music-Video — Script Director

In a music video, "script" means **lyric-to-timing alignment**, not new writing.
The vocals already exist; this stage produces the timed caption schedule.

## Output: script artifact

```yaml
metadata:
  main_concept: "retrieval vs agentic search vs graph memory"
  instrumental_spans:
    - { start: 0.0, end: 3.2, section: intro, visual_role: concept-broll }
  concept_beats:
    - id: cb-001
      section: verse-1
      start: 0.74
      end: 1.20
      text: "AI amnesia"
      concept: "memory failure"
      visual_role: lyric-concept
    - id: cb-002
      section: verse-1
      start: 1.20
      end: 2.20
      text: "RAG sprints to shelves"
      concept: "retrieval as fast physical search"
      visual_role: lyric-concept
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

## Concept beats

Build `metadata.concept_beats` before scene planning. A concept beat is not the
same thing as a sentence:

- One sentence can contain two or more concepts, and each concept needs its own
  visual beat.
- A short phrase can be a complete concept if it introduces a new image,
  metaphor, character action, source/evidence beat, or punchline.
- Each concept beat should be short enough to become one fast-cut visual scene;
  if it would hold longer than 5 seconds, split it into multiple concept beats
  with different angles or action phases.
- Preserve instrumental/no-vocal gaps as `metadata.instrumental_spans`; these
  become b-roll style clips depicting the song's main concept from different
  angles.

For a music-only intro or break, do not leave the video idle. Define b-roll
beats such as establishing wide, low-angle close-up, surveillance/cutaway,
object insert, reaction shot, or motion-detail shot around the main concept.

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
