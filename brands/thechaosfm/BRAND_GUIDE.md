# The ChaosFM Brand Guide

The ChaosFM is the recurring brand for GTA-inspired political news, satire,
and protest music videos in OpenMontage.

## Identity

- Brand name: `The ChaosFM`
- Slug: `thechaosfm`
- Primary logo: `assets/brands/thechaosfm/the-chaos-fm-logo.png`
- Primary style playbook: `styles/thechaosfm-gta-political.yaml`
- Default project workspace: `projects/thechaosfm/<video-slug>/`

## Editorial Point Of View

The ChaosFM is anti-oligarchy, anti-authoritarian, and pro-working people. The
core framing is not left versus right. It is ordinary people versus billionaires,
 bought politicians, and media systems that profit from division.

The work can be angry, funny, surreal, and blunt, but it should avoid turning
real suffering into spectacle. Satire is aimed upward at politicians,
billionaires, consultants, media machines, and institutions of power.

## Visual Contract

- PS2/GTA-inspired political cinematic style.
- Low-poly 3D characters, compressed textures, visible polygon edges, simple
  shaders, vertex lighting, CRT/VHS artifacts, and early-2000s console energy.
- Gritty urban locations: rain-slick streets, neon reflections, civic buildings,
  luxury towers, TV walls, protest blocks, rooftops, and working-class interiors.
- No karaoke lyric captions by default. Let the song carry the lyrics.
- Use source cards only when the project has real article/data sources.
- Use symbolic, satirical, non-graphic imagery for violence or state force.

## Required Opening Brand Treatment

Default opening treatment for 16:9 ChaosFM videos:

1. Use a Pricedown-style all-caps opening title.
2. Fade the title in over the opening cinematic/title screen.
3. Place the circular-masked ChaosFM logo centered underneath the title.
4. Fade the title and logo out before the first major visual/lyric beat.

For `Ain't No Crowns`, the opening title is `NO KINGS ALLOWED`.

## Required End Brand Treatment

Default end treatment:

1. On the second-to-last scene, place the circular-masked ChaosFM logo near the
   top center.
2. Animate a `SUBSCRIBE` button underneath it with a quick spring/bounce entry.
3. Fade the logo and subscribe button out before the final closing shot.
4. Let the final shot remain cinematic and uncluttered.

## Prompting Rules

- Say `The ChaosFM branded PS2/GTA political satire music video` in project
  direction and asset prompts when useful.
- Keep public figures satirical and stylized, not photoreal.
- Do not invent fake publisher pages, fake article screenshots, or fake source
  logos.
- Avoid platform logos and social network marks unless the user explicitly asks
  for them and the use is editorially justified.
- If real source articles are present, use captured source pages as evidence
  beats. If no sources are present, treat the project as a source-free protest
  music video.

## Production Defaults

- Preferred canvas: 1920x1080 for YouTube masters.
- Default caption mode: `none`.
- Default image style: GPT-image-2 keyframes in ChaosFM PS2/GTA style.
- Default video style: image-to-video clips that keep the keyframe composition
  locked and add rain, smoke, CRT flicker, parallax, and subtle body motion.
- Default provider path for the current workflow: Higgsfield/Kling image-to-video
  unless the user approves a change.
