# Last Rev Workflow Demo Preset

Use this skill when a user asks to make another Last Rev workflow demo, reuse the approved Last Rev subcontractor bid extraction template, create a new Last Rev video from a migration script, or run the Last Rev workflow demo scaffold created by `scripts/create_last_rev_workflow_demo.py`.

This preset keeps the approved story, visual system, voice, music, captions, and render shape from `projects/last-rev-subcontractor-bid-extraction/`. It does not replace the OpenMontage pipeline contract. Still read `AGENT_GUIDE.md`, the `animated-explainer` manifest, and each stage director before executing that stage.

## Required Resources

Read these before creative work:

1. `templates/last-rev-workflow-demo/preset.yaml`
2. `styles/last-rev-workflow.yaml`
3. The target project's `brief.md`, `decisions-locked.md`, `brand-guide.md`, `production-spec.md`, and `ambient-background-spec.md`
4. The target project's `source-material/`

## New-Window Shortcut

If the user says something like "I want to create a new video" and provides a local Last Rev migration script path such as `.../scripts/migrations/migrate-acord-form-processing.ts`, treat that path as the source material and run:

```bash
./scripts/create_last_rev_workflow_demo.py --migration-script /absolute/path/to/migrate-workflow-name.ts
```

The scaffold script derives the project slug and workflow name from the migration file. It copies the migration script into `source-material/05-migration-script.ts`, writes a migration summary, locks the CTA to `lastrev.com/start`, and creates `_LAUNCH_PROMPT.md`. After scaffolding, read `_LAUNCH_PROMPT.md` and continue the animated-explainer pipeline from that generated project.

Do not ask for a landing page URL. Do not ask for the CTA. If the user asks for a new Last Rev video without providing the migration script path or pasted migration content, ask only for the migration script/path.

Use `templates/last-rev-workflow-demo/hyperframes/build-compositions.mjs` as the starting HyperFrames composition template. Copy it into the project and adapt only the workflow-specific labels, captions, section copy, and source-system terms.

## Locked Creative Direction

- Pipeline: `animated-explainer`
- Render runtime: HyperFrames
- Approved concept: Concept A
- Deliverables: 1920x1080, 1080x1080, and 1080x1920 MP4s from the same content
- Duration: 75-90 seconds, with about 85 seconds preferred
- CTA: `lastrev.com/start`
- Voice: ElevenLabs River, voice ID `SAz9YHcvj6GT2YYXdXww`, model `eleven_v3`
- Music: ElevenLabs generated Ambient Pulse, instrumental, no vocals, 60-80 BPM
- Captions: sound-off-first; every spoken line appears on screen

At proposal time, still surface the provider menu and list both Remotion and HyperFrames in `options_considered`. Select HyperFrames because this preset depends on its ambient-motion, HTML/CSS/GSAP composition style unless the user explicitly overrides the preset.

## Story Pattern

Write the script as a conversation with the buyer, not a readout of features. Follow this structure:

1. Set the buyer in a real work moment.
2. Show the cost of waiting.
3. Introduce Last Rev as the guide, not the hero.
4. Explain onboarding: Last Rev meets the team and learns their rules.
5. Then show the workflow where the documents already live.
6. Explain auditability in plain language: every line keeps its receipt.
7. Build trust with tight guardrails and a human exception queue.
8. Give the mandatory 60-85 percent beat its own moment.
9. Close with the pilot path and `lastrev.com/start`.

Required framing:

- Say Last Rev takes volume off the existing BPO/manual line. Never say AI replaces humans.
- Include: "AI handles 60-85%. Your team handles exceptions only." It can be spoken naturally, but it must land as its own beat.
- Pair confidence claims with the hedge: anything below the confidence threshold goes to a human exception queue, the customer's team or Last Rev's team.
- Keep industry-native terms from the source material. Plain language explains the value around them.
- Do not invent statistics, customer names, BPO names, system names, or savings claims.

## Visual Pattern

Use the approved template shape:

- Five drifting radial glow layers plus faint grid in every scene.
- Brand chip top-right in every scene.
- Caption pill bottom-center in every scene.
- Centered layouts; avoid top-heavy scene composition.
- 8 px card, chip, caption, and CTA radii.
- Scene 2 uses vertically stacked stat cards that enter one after another.
- Scene 4 uses a balanced six-card onboarding grid around a central "Your rules" hub.
- Scene 5 uses a lower, centered Input -> Analysis -> Output flow.
- Scene 6 shows audit receipts: source bid, AI model, instructions, confidence.
- Scene 7 keeps the human queue visible while trust increases.
- Scene 8 treats 60-85 percent as a standalone trust beat.
- Scene 9 shows the CTA ladder and `lastrev.com/start` button.

Keep captions legible in all ratios. Use no more than two lines and about 38 characters per line. Every caption should read at an eighth-grade level or lower unless it is an industry-native term from the source.

## Audio Pattern

Use River with `eleven_v3` for the approved voice. Direction: relaxed, neutral, informative, calm authority, conversational, not announcer-like.

Use emotion tags only when they improve the natural read. Avoid `[clear]`; it caused an artifact in the approved build. If a single phrase has a TTS artifact, do a surgical lead-in or tiny phrase repair, or regenerate the whole approved batch. Do not replace a full middle section with a separately generated retake unless you can match pitch, speed, loudness, and emotion.

Normalize each narration section to mono 48 kHz before concatenating. Mix narration around -18 LUFS integrated and final output around -16 LUFS integrated. Keep Ambient Pulse music under the voice at about 0.085 volume unless the spot check says it is masking words.

## Execution Checklist

1. Run preflight and provider menu.
2. Produce a schema-valid research brief from source material, citing file paths.
3. Produce proposal artifacts that inherit this preset and log HyperFrames with Remotion also considered.
4. Write the narrative script using the nine-beat story pattern.
5. Build the scene plan from the approved visual pattern.
6. Generate River narration and Ambient Pulse music.
7. Build captions from the final narration and keep them aligned.
8. Render all three ratios with HyperFrames.
9. Spot-check audio joins, captions, center alignment, section boundaries, and the CTA URL.
10. Write the final review artifact under the project's `artifacts/` folder and all MP4s under `renders/`.
