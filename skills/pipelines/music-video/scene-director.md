# Music-Video — Scene Director

Map each concept beat from the script to a fast-cut visual scene. Caption groups
still drive lyric timing, but concept beats drive visuals. ~40-70 scenes for a
2-3 min song is normal when the song moves quickly. Output: scene_plan artifact.

## Per-scene attributes

```yaml
scenes:
  - id: scn-1
    start: 0.00
    end: 11.30           # cut times derived from script + audio_energy boundaries
    image: intro_brain.png   # local file path under projects/music-videos/<song>/assets/images/
    motion: "kling-image-to-video"   # or "still-with-ken-burns" or "still-only"
    motion_prompt: "Brain pulses softly..."  # only if motion != still-only
    character: null      # or characters/music-videos/rag/ if a recurring char
    overlays:
      - type: title-words
        words: ["3", "WAYS OF", "AI MEMORY"]
        timing: word-by-word
      - type: glitch-flash
        time: 1.45
        duration: 0.75
    notes: "Opens video; transitions to V1 at 11.30 beat drop"
```

Store pipeline-specific concept mapping under top-level `metadata` so the
scene_plan remains schema-valid:

```yaml
metadata:
  concept_scene_map:
    cb-001: [scn-2]
    cb-002: [scn-3, scn-4]   # split if the concept needs two angles
  instrumental_broll:
    - span: [34.48, 39.20]
      main_concept: "three search systems racing through a city"
      angles: [establishing-wide, low-angle-tracking, object-insert]
```

## Where scene cuts go

- **On concept boundaries** — a concept can be a full sentence, one sentence
  can contain two concepts, and two tiny concepts may share one very short
  scene if they are visually inseparable
- **On vocal boundaries** — start of each new caption group (whisper-detected)
- **On beat drops** — instrumental→vocal transitions identified by audio_energy
- **On character switches** — when verse-by-character songs change subject
- NEVER mid-word or mid-phrase

## Hard scene-duration cap

No scene may be longer than **5.0 seconds**. This is a music video, so bias
toward 1.2-3.0 second cuts and use 3.0-5.0 seconds only for a deliberate hero
moment or readable source/evidence beat. If a concept, hook, or image needs
more than 5 seconds, split it into multiple scenes with different framings,
camera angles, scale moves, or action phases.

## Instrumental b-roll

Any music-only span with no vocals must still feel authored. Fill it with
b-roll style scenes depicting the song's main concept from different angles:

- establishing wide shot of the concept world
- low-angle hero shot
- handheld/tracking cutaway
- object insert or symbolic detail
- reaction shot from recurring character
- abstract motion/detail shot synced to the beat

Do not use a single long hold over an instrumental. Use fast cuts, usually
1.2-2.5 seconds each, and keep every cut under the 5-second cap.

## Hero scenes get optional motion video

Mark scenes ≥2 sec and high-impact as `motion: kling-image-to-video`. Asset
director will animate these via Higgsfield Kling v2.1 Pro at $0.30 each.
Examples that worked well in RAG Shelf Sprint:

- Character intro shots (RAG intro, Agent rainy alley, Graph corkboard)
- Action moments (RAG sprinting, Agent reasoning loop)
- Hero compositions (three-character Venn diagram)
- Climaxes (cosine wave finale, brain-with-3-chars finale)
- Dramatic pause (lightbulb thinking)

Skip motion on:
- Sub-2-sec quick cuts (motion barely registers)
- Scenes that are diagrams/charts (text/icons should be static)
- Duplicate repeats with no new angle or action. Instrumental b-roll hero
  shots SHOULD get motion when budget allows.

## Long holds

If a scene approaches 5 sec on the same image (e.g. extended hook hold), split
into 2-3 cuts of the SAME concept with different `kbFrom`/`kbTo` scale values,
cropping, or generated variants to simulate "fast cut" energy. RAG Shelf Sprint
pattern:

```yaml
- { src: hook_three_chars.png, start: 65.94, end: 68.50, kbFrom: 1.00, kbTo: 1.04 }
- { src: hook_three_chars.png, start: 68.50, end: 71.00, kbFrom: 1.10, kbTo: 1.14 }  # zoomed
- { src: hook_three_chars.png, start: 71.00, end: 73.36, kbFrom: 1.06, kbTo: 1.00 }  # pull back
```

## Recurring characters

When a scene features a recurring character, set `character:
characters/<series>/<char>/`. The asset director will read that character's
verbatim description block and use it identically in the Imagen prompt — this
is what gives consistency across episodes.

## Caption-safe areas

Every scene composition reserves:

- **Bottom 30%** for the caption pill — Imagen prompt MUST end with
  "Caption-safe area at bottom 30 percent of frame is empty."
- **Top 10-15%** for beat-drop tag overlays — same disclaimer for hero shots
  that will have a tag.

Imagen will sometimes ignore these instructions (it likes to render labels
like "HERO INTRODUCTION" in those zones); the bottom + top masks in the
HyperFrames composition cover those artifacts at runtime, but starting from a
clean image is cheaper than masking.

## Approval gate

Present the scene plan as a table the user can scan: `time | image | motion |
notes`. This is the LAST cheap stage — after this, asset gen runs and money
gets spent. Iterate freely here.
