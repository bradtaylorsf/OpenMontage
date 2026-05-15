import fs from "node:fs";
import path from "node:path";

const projectRoot = path.resolve(import.meta.dirname, "..");
const outRoot = path.join(projectRoot, "hyperframes");
const finalMixPath = path.join(projectRoot, "assets/audio/final/final_mix.wav");
const srtPath = path.join(projectRoot, "assets/subtitles/landscape.srt");
const timelinePath = path.join(projectRoot, "assets/audio/narration/revision_timeline.json");
const templateLockPath = path.join(projectRoot, "template.lock.json");
const templateLock = fs.existsSync(templateLockPath)
  ? JSON.parse(fs.readFileSync(templateLockPath, "utf8"))
  : {};
const projectSlug = templateLock.project_slug || path.basename(projectRoot);
const workflowName = templateLock.workflow_name || "workflow";
const compositionTitle = templateLock.title || `Last Rev ${workflowName} workflow demo`;

const targets = [
  { id: "landscape", width: 1920, height: 1080, safe: 180 },
  { id: "square", width: 1080, height: 1080, safe: 180 },
  { id: "vertical", width: 1080, height: 1920, safe: 240 },
];

if (!fs.existsSync(finalMixPath)) {
  throw new Error(`Missing final audio mix: ${finalMixPath}`);
}
if (!fs.existsSync(srtPath)) {
  throw new Error(`Missing subtitle source: ${srtPath}`);
}
if (!fs.existsSync(timelinePath)) {
  throw new Error(`Missing narration revision timeline: ${timelinePath}`);
}

const captions = parseSrt(fs.readFileSync(srtPath, "utf8"));
const timingPlan = JSON.parse(fs.readFileSync(timelinePath, "utf8"));
const durationSeconds = Number(timingPlan.total_duration_seconds);
const sectionTiming = Object.fromEntries(timingPlan.sections.map((section) => [section.section_id, section]));

const sceneDefs = [
  { id: "scene-01", sectionId: "s1", key: "bid-day", track: 1, html: sceneBidDay },
  { id: "scene-02", sectionId: "s2", key: "stakes", track: 2, html: sceneStakes },
  { id: "scene-03", sectionId: "s3", key: "guide", track: 1, html: sceneGuide },
  { id: "scene-04", sectionId: "s4", key: "onboarding", track: 2, html: sceneOnboarding },
  { id: "scene-05", sectionId: "s5", key: "workflow", track: 1, html: sceneWorkflow },
  { id: "scene-06", sectionId: "s6", key: "audit", track: 2, html: sceneAudit },
  { id: "scene-07", sectionId: "s7", key: "trust", track: 1, html: sceneTrust },
  { id: "scene-08", sectionId: "s8", key: "exceptions", track: 2, html: sceneExceptions },
  { id: "scene-09", sectionId: "s9", key: "cta", track: 1, html: sceneCta },
];

const scenes = sceneDefs.map((scene) => {
  const timing = sectionTiming[scene.sectionId];
  if (!timing) {
    throw new Error(`Missing timing for ${scene.sectionId}`);
  }
  return {
    ...scene,
    start: Number(timing.start_seconds),
    visualStart: Number(timing.visual_start_seconds),
    narrationEnd: Number(timing.narration_end_seconds),
    end: Number(timing.end_seconds),
  };
});

for (const target of targets) {
  const workspace = path.join(outRoot, target.id);
  const assetsDir = path.join(workspace, "assets");
  fs.mkdirSync(assetsDir, { recursive: true });
  fs.copyFileSync(finalMixPath, path.join(assetsDir, "final_mix.wav"));
  fs.writeFileSync(path.join(workspace, "DESIGN.md"), designMd(), "utf8");
  fs.writeFileSync(path.join(workspace, "hyperframes.json"), JSON.stringify(hyperframesConfig(), null, 2), "utf8");
  fs.writeFileSync(path.join(workspace, "meta.json"), JSON.stringify(meta(target), null, 2), "utf8");
  fs.writeFileSync(path.join(workspace, "package.json"), JSON.stringify(packageJson(target), null, 2), "utf8");
  fs.writeFileSync(path.join(workspace, "index.html"), renderHtml(target), "utf8");
}

console.log(`Generated ${targets.length} HyperFrames workspaces in ${outRoot}`);

function renderHtml(target) {
  const sceneClips = scenes.map((scene) => {
    const duration = (scene.end - scene.visualStart).toFixed(3);
    return `
      <section id="${scene.id}" class="clip scene ${scene.key}" data-start="${scene.visualStart}" data-duration="${duration}" data-track-index="${scene.track}">
        <div class="scene-inner">
          ${scene.html(target)}
        </div>
      </section>`;
  }).join("\n");

  const captionClips = captions.map((cue, index) => `
      <div id="cap-${index + 1}" class="clip caption-cue" data-start="${fmt(cue.start)}" data-duration="${fmt(cue.end - cue.start)}" data-track-index="${30 + (index % 2)}">
        <div class="caption-pill">${escapeHtml(cue.text)}</div>
      </div>`).join("\n");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${target.width}, height=${target.height}" />
    <title>${escapeHtml(compositionTitle)} - ${target.id}</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
    <style>
${baseCss(target)}
    </style>
  </head>
  <body>
    <main id="root" class="ratio-${target.id}" data-composition-id="main" data-start="0" data-duration="${fmt(durationSeconds)}" data-width="${target.width}" data-height="${target.height}">
      <div class="ambient" aria-hidden="true">
        <div class="glow glow-amber"></div>
        <div class="glow glow-violet"></div>
        <div class="glow glow-blue"></div>
        <div class="glow glow-pink"></div>
        <div class="glow glow-green"></div>
        <div class="grid"></div>
      </div>
      <div class="brand-chip"><span></span><strong>Last Rev</strong></div>
${sceneClips}
${captionClips}
      <audio id="final-mix" class="clip audio-clip" data-start="0" data-duration="${fmt(durationSeconds)}" data-track-index="50" src="assets/final_mix.wav" data-volume="1"></audio>
    </main>
    <script>
${timelineJs(target, captions)}
    </script>
  </body>
</html>
`;
}

function baseCss(target) {
  const vertical = target.id === "vertical";
  const square = target.id === "square";
  const dims = `width: ${target.width}px; height: ${target.height}px;`;
  const vars = vertical
    ? `--pad-x: 66px; --pad-y: 138px; --safe-bottom: 240px; --hero: 74px; --section-title: 56px; --stat: 58px; --body: 29px; --label: 18px; --caption: 38px; --chip-top: 42px; --chip-right: 42px;`
    : square
      ? `--pad-x: 76px; --pad-y: 86px; --safe-bottom: 180px; --hero: 70px; --section-title: 50px; --stat: 46px; --body: 23px; --label: 16px; --caption: 34px; --chip-top: 34px; --chip-right: 34px;`
      : `--pad-x: 154px; --pad-y: 100px; --safe-bottom: 180px; --hero: 86px; --section-title: 64px; --stat: 54px; --body: 27px; --label: 18px; --caption: 42px; --chip-top: 40px; --chip-right: 40px;`;

  return `      * { box-sizing: border-box; }
      html, body { margin: 0; ${dims} overflow: hidden; background: #08080f; }
      body {
        font-family: Inter, "SF Pro Display", system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
        color: #f8fafc;
      }
      #root {
        ${dims}
        ${vars}
        position: relative;
        overflow: hidden;
        background: linear-gradient(135deg, #0a0e1a 0%, #0f1425 52%, #181935 100%);
        font-variant-numeric: tabular-nums;
      }
      .clip { position: absolute; inset: 0; }
      .ambient { position: absolute; inset: 0; z-index: 0; overflow: hidden; }
      .glow { position: absolute; width: 58%; aspect-ratio: 1; border-radius: 50%; filter: blur(54px); mix-blend-mode: screen; opacity: 1; transform-origin: center; }
      .glow-amber { left: -13%; top: -20%; background: radial-gradient(circle, rgba(245,158,11,.30), transparent 62%); }
      .glow-violet { right: -15%; top: -23%; background: radial-gradient(circle, rgba(124,58,237,.22), transparent 64%); }
      .glow-blue { left: 27%; top: 45%; background: radial-gradient(circle, rgba(56,189,248,.18), transparent 65%); }
      .glow-pink { left: -21%; bottom: -27%; background: radial-gradient(circle, rgba(236,72,153,.10), transparent 66%); }
      .glow-green { right: -20%; bottom: -25%; background: radial-gradient(circle, rgba(34,197,94,.10), transparent 66%); }
      .grid {
        position: absolute;
        inset: -160px;
        background-image: linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px);
        background-size: ${vertical ? 40 : 60}px ${vertical ? 40 : 60}px;
        opacity: .04;
      }
      .brand-chip {
        position: absolute;
        top: var(--chip-top);
        right: var(--chip-right);
        z-index: 40;
        display: flex;
        align-items: center;
        gap: 10px;
        height: 42px;
        padding: 0 16px;
        border: 1px solid rgba(255,255,255,.14);
        border-radius: 999px;
        background: rgba(255,255,255,.06);
        backdrop-filter: blur(8px);
      }
      .brand-chip span { width: 8px; height: 8px; border-radius: 2px; background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%); }
      .brand-chip strong { color: #f8fafc; font-size: 16px; font-weight: 600; letter-spacing: 0; }
      .scene { z-index: 5; opacity: 0; pointer-events: none; }
      .scene-inner {
        width: 100%;
        height: 100%;
        padding: calc(var(--pad-y) + 8px) var(--pad-x) calc(var(--safe-bottom) + 26px);
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 28px;
        position: relative;
      }
      .overline {
        color: #fbbf24;
        font-size: var(--label);
        font-weight: 800;
        letter-spacing: .15em;
        text-transform: uppercase;
      }
      .stakes .overline { color: #f87171; }
      h1, h2, h3, p { margin: 0; }
      h1, h2 { font-weight: 820; letter-spacing: 0; line-height: 1; }
      h3 { font-weight: 760; letter-spacing: 0; line-height: 1.08; }
      p { color: #cbd5e1; font-size: var(--body); line-height: 1.28; font-weight: 520; }
      .gradient-text {
        color: transparent;
        background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);
        -webkit-background-clip: text;
        background-clip: text;
      }
      .glass {
        border: 1px solid rgba(255,255,255,.12);
        background: rgba(8,8,15,.62);
        backdrop-filter: blur(10px);
        border-radius: 8px;
        box-shadow: 0 24px 80px rgba(0,0,0,.22);
      }
      .muted { color: #94a3b8; }
      .mono { font-family: "SF Mono", "Fira Code", Monaco, monospace; }
      .caption-cue {
        z-index: 35;
        display: flex;
        align-items: flex-end;
        justify-content: center;
        padding: 0 var(--pad-x) ${target.safe - 54}px;
        pointer-events: none;
      }
      .caption-pill {
        max-width: ${vertical ? 860 : square ? 900 : 1340}px;
        padding: ${vertical ? "17px 24px" : "16px 28px"};
        border: 1px solid rgba(255,255,255,.14);
        border-radius: 8px;
        background: rgba(8,8,15,.78);
        color: #fff;
        backdrop-filter: blur(8px);
        font-size: var(--caption);
        line-height: 1.17;
        font-weight: 640;
        text-align: center;
      }
      .scene-shell { width: 100%; position: relative; z-index: 2; display: grid; justify-items: center; }
      .bid-day .scene-inner, .guide .scene-inner, .exceptions .scene-inner, .cta .scene-inner { align-items: center; text-align: center; }
      .bid-card {
        width: min(100%, ${vertical ? "850px" : square ? "830px" : "1260px"});
        min-height: ${vertical ? 470 : square ? 340 : 360}px;
        padding: ${vertical ? 38 : 42}px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 24px;
      }
      .bid-title { max-width: ${vertical ? 760 : square ? 740 : 1080}px; font-size: var(--hero); }
      .source-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 14px; }
      .source-chip, .small-chip {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 42px;
        padding: 10px 16px;
        border-radius: 8px;
        border: 1px solid rgba(255,255,255,.13);
        background: rgba(255,255,255,.07);
        color: #f8fafc;
        font-size: ${vertical ? 25 : square ? 20 : 22}px;
        font-weight: 720;
      }
      .stakes .scene-inner { align-items: center; }
      .stakes-layout {
        width: min(100%, ${vertical ? "850px" : square ? "820px" : "1120px"});
        display: grid;
        grid-template-columns: ${vertical || square ? "1fr" : "0.72fr 1fr"};
        gap: ${vertical ? 24 : 28}px;
        align-items: center;
      }
      .stakes-copy { display: grid; gap: 16px; text-align: ${vertical || square ? "center" : "left"}; }
      .stakes-copy h2 { font-size: ${vertical ? 58 : square ? 48 : 58}px; }
      .stat-stack { display: grid; gap: ${vertical ? 18 : 16}px; }
      .stat-card { min-height: ${vertical ? 142 : square ? 136 : 126}px; padding: ${vertical ? 26 : 24}px 28px; display: grid; align-content: center; gap: 8px; overflow: hidden; }
      .stat-value { color: #f87171; font-size: var(--stat); font-weight: 850; line-height: .96; letter-spacing: 0; white-space: nowrap; }
      .stat-label { color: #cbd5e1; font-size: ${vertical ? 25 : square ? 20 : 23}px; line-height: 1.18; font-weight: 620; }
      .guide-grid { width: min(100%, ${vertical ? "850px" : "1180px"}); display: grid; grid-template-columns: ${vertical || square ? "1fr" : "1fr 1fr"}; gap: 22px; }
      .guide h2 { max-width: ${vertical ? 820 : 1100}px; font-size: ${vertical ? 52 : square ? 46 : 58}px; margin-bottom: 28px; }
      .guide h2 span { display: block; }
      .guide-card { min-height: ${vertical ? 210 : square ? 190 : 230}px; padding: 34px; display: grid; gap: 14px; align-content: center; text-align: left; }
      .guide-card h3 { font-size: ${vertical ? 42 : square ? 31 : 42}px; color: #f8fafc; }
      .onboarding .scene-inner { align-items: center; }
      .onboarding-shell { width: min(100%, ${vertical ? "860px" : square ? "880px" : "1250px"}); display: grid; gap: 26px; }
      .hub-wrap {
        display: grid;
        grid-template-columns: ${vertical ? "1fr" : "1fr 1fr 1fr"};
        gap: 18px;
        align-items: stretch;
      }
      .rules-hub { min-height: ${vertical ? 170 : 260}px; padding: 30px; display: grid; place-items: center; text-align: center; border-color: rgba(251,191,36,.30); background: rgba(245,158,11,.12); }
      .rules-hub h2 { font-size: ${vertical ? 48 : square ? 42 : 54}px; }
      .rule-card { min-height: ${vertical ? 112 : square ? 126 : 122}px; padding: 22px; display: grid; gap: 8px; align-content: center; }
      .rule-card h3 { font-size: ${vertical ? 31 : square ? 25 : 29}px; }
      .rule-card p { font-size: ${vertical ? 23 : square ? 18 : 20}px; color: #cbd5e1; }
      .workflow .scene-inner {
        justify-content: center;
        padding-top: calc(var(--pad-y) + ${vertical ? 18 : 10}px);
        padding-bottom: calc(var(--safe-bottom) + ${vertical ? 28 : 28}px);
      }
      .workflow-shell { width: 100%; display: grid; gap: 22px; }
      .flow-grid { display: grid; grid-template-columns: ${vertical ? "1fr" : square ? "1fr" : "1fr 70px 1fr 70px 1fr"}; align-items: stretch; gap: ${vertical || square ? 12 : 18}px; }
      .flow-card { padding: ${vertical ? 24 : square ? 22 : 28}px; min-height: ${vertical ? 190 : square ? 170 : 300}px; }
      .flow-card h2 { font-size: ${vertical ? 36 : square ? 30 : 38}px; margin-bottom: 16px; }
      .flow-card ul { margin: 0; padding: 0; list-style: none; display: grid; gap: 10px; }
      .flow-card li, .audit-chip, .system-pill { color: #f8fafc; font-size: ${vertical ? 24 : square ? 20 : 23}px; font-weight: 620; line-height: 1.18; }
      .input h2 { color: #38bdf8; }
      .analysis h2 { color: #a78bfa; }
      .output h2 { color: #10b981; }
      .flow-arrow { display: flex; align-items: center; justify-content: center; }
      .flow-arrow svg { width: 70px; height: 40px; stroke: rgba(248,250,252,.68); stroke-width: 3; fill: none; stroke-linecap: round; stroke-linejoin: round; }
      .system-pill { display: inline-flex; margin-top: 18px; padding: 13px 16px; border-radius: 8px; border: 1px solid rgba(16,185,129,.32); background: rgba(16,185,129,.14); color: #d1fae5; }
      .audit .scene-inner { align-items: center; }
      .audit-shell { width: min(100%, ${vertical ? "860px" : square ? "880px" : "1250px"}); display: grid; gap: 24px; }
      .audit-title { font-size: var(--section-title); text-align: center; }
      .line-item { padding: 28px 32px; display: grid; gap: 12px; border-color: rgba(251,191,36,.28); background: rgba(245,158,11,.10); }
      .line-item h3 { font-size: ${vertical ? 38 : square ? 30 : 40}px; }
      .receipt-grid { display: grid; grid-template-columns: ${vertical || square ? "1fr 1fr" : "repeat(4, 1fr)"}; gap: 14px; }
      .audit-chip { padding: 16px 14px; border: 1px solid rgba(255,255,255,.12); border-radius: 8px; background: rgba(255,255,255,.06); color: #cbd5e1; text-align: center; }
      .proof-label { color: #fbbf24; font-size: ${vertical ? 28 : square ? 22 : 25}px; font-weight: 760; text-align: center; }
      .trust .scene-inner { align-items: center; }
      .trust-shell { width: min(100%, ${vertical ? "860px" : square ? "880px" : "1260px"}); display: grid; gap: 24px; }
      .trust-title { font-size: var(--section-title); text-align: center; }
      .slider-panel { padding: ${vertical ? 30 : 34}px; display: grid; gap: 24px; }
      .slider-labels { display: flex; justify-content: space-between; color: #cbd5e1; font-size: ${vertical ? 24 : 22}px; font-weight: 700; }
      .track { position: relative; height: 14px; border-radius: 999px; background: rgba(255,255,255,.12); overflow: hidden; }
      .track-fill { position: absolute; inset: 0 auto 0 0; width: 72%; border-radius: inherit; background: linear-gradient(90deg, #f59e0b, #fbbf24); transform-origin: left center; }
      .trust-bottom { display: grid; grid-template-columns: ${vertical || square ? "1fr" : "1fr 1fr"}; gap: 18px; }
      .trust-card { min-height: ${vertical ? 175 : 190}px; padding: 28px; display: grid; align-content: center; gap: 10px; }
      .trust-card h3 { font-size: ${vertical ? 38 : square ? 30 : 39}px; }
      .big-percent { color: #fbbf24; font-size: ${vertical ? 76 : square ? 64 : 82}px; font-weight: 860; line-height: .9; }
      .exceptions .scene-inner { justify-content: center; }
      .exception-line { width: min(100%, ${vertical ? "850px" : square ? "820px" : "1100px"}); display: grid; gap: 18px; justify-items: center; }
      .exception-line h2 { max-width: 960px; font-size: var(--section-title); }
      .exception-line p { max-width: 800px; text-align: center; }
      .exception-percent { color: #fbbf24; font-size: ${vertical ? 104 : square ? 84 : 108}px; font-weight: 860; line-height: .86; }
      .bpo-bar { width: min(100%, 760px); height: 26px; border-radius: 999px; background: rgba(255,255,255,.10); overflow: hidden; }
      .bpo-fill { height: 100%; width: 84%; border-radius: inherit; background: linear-gradient(90deg, #f87171, #fbbf24); transform-origin: left center; }
      .cta .scene-inner { justify-content: center; }
      .cta-ladder { width: min(100%, ${vertical ? "850px" : square ? "820px" : "1040px"}); display: grid; gap: 16px; }
      .cta-step { padding: ${vertical ? 24 : 22}px 28px; text-align: left; display: grid; gap: 5px; }
      .cta-step h3 { font-size: ${vertical ? 36 : square ? 29 : 35}px; color: #f8fafc; }
      .cta-step p { color: #cbd5e1; }
      .cta-button { display: inline-flex; align-items: center; justify-content: center; margin-top: 6px; padding: 18px 28px; border-radius: 8px; border: 1px solid rgba(251,191,36,.36); background: rgba(245,158,11,.18); color: #f8fafc; font-size: ${vertical ? 30 : 28}px; font-weight: 800; box-shadow: 0 0 40px rgba(245,158,11,.12); }
      .url { max-width: ${vertical ? 780 : square ? 900 : 1200}px; color: #cbd5e1; font-size: ${vertical ? 25 : square ? 20 : 25}px; overflow-wrap: anywhere; text-align: center; }
      .ratio-vertical .scene-inner { padding-top: var(--pad-y); }
      .ratio-vertical .bid-day .scene-inner { padding-top: var(--pad-y); padding-bottom: calc(var(--safe-bottom) + 34px); }
      .ratio-vertical .hub-wrap { grid-template-columns: 1fr; }
      .ratio-vertical .flow-arrow svg, .ratio-square .flow-arrow svg { transform: rotate(90deg); }
      .ratio-square .hub-wrap { grid-template-columns: 1fr 1fr; }
      .ratio-square .rules-hub { grid-column: 1 / -1; min-height: 150px; }
      .ratio-square .workflow .scene-inner { padding-bottom: calc(var(--safe-bottom) + 34px); }
      .ratio-square .receipt-grid { grid-template-columns: 1fr 1fr; }
`;
}

function sceneBidDay() {
  return `<div class="bid-day scene-shell">
            <article class="glass bid-card">
              <div class="overline">Bid day</div>
              <h1 class="bid-title gradient-text">Bid day should not wait on data.</h1>
              <p>Your team needs a clean call before the bid moves.</p>
              <div class="source-row">
                <span class="source-chip">PDF</span>
                <span class="source-chip">Email</span>
                <span class="source-chip">Procore</span>
              </div>
            </article>
          </div>`;
}

function sceneStakes() {
  return `<div class="stakes scene-shell">
            <div class="stakes-layout">
              <div class="stakes-copy">
                <div class="overline">The cost of waiting</div>
                <h2>Manual leveling slows the bid.</h2>
                <p>Whether it goes offshore or stays in-house, your team still waits.</p>
              </div>
              <div class="stat-stack">
                <article class="glass stat-card"><div id="cost-stat" class="stat-value">$400-$2,500</div><div class="stat-label">per bid package</div></article>
                <article class="glass stat-card"><div id="days-stat" class="stat-value">3-6 days</div><div class="stat-label">of wait in the queue</div></article>
                <article class="glass stat-card"><div id="rate-stat" class="stat-value">$15-$30/hr</div><div class="stat-label">offshore estimator line item</div></article>
              </div>
            </div>
          </div>`;
}

function sceneGuide() {
  return `<div class="guide scene-shell">
            <h2><span>The work matters.</span><span>The wait does not.</span></h2>
            <div class="guide-grid">
              <article class="glass guide-card">
                <h3>Your team stays in control.</h3>
                <p>Estimators make the calls that need judgment.</p>
              </article>
              <article class="glass guide-card">
                <h3>Last Rev takes volume off the queue.</h3>
                <p>AI supports the workflow without replacing the people.</p>
              </article>
            </div>
          </div>`;
}

function sceneOnboarding() {
  return `<div class="onboarding scene-shell">
            <div class="onboarding-shell">
              <div class="overline">We learn your rules</div>
              <div class="hub-wrap">
                <article class="glass rule-card"><h3>Bid forms</h3><p>The fields your team cares about.</p></article>
                <article class="glass rules-hub"><h2 class="gradient-text">Your rules</h2></article>
                <article class="glass rule-card"><h3>CSI divisions</h3><p>Your trade map and naming.</p></article>
                <article class="glass rule-card"><h3>Edge cases</h3><p>The bids that need judgment.</p></article>
                <article class="glass rule-card"><h3>Leveling sheet</h3><p>What clean output should look like.</p></article>
                <article class="glass rule-card"><h3>Review rules</h3><p>What needs a human check.</p></article>
              </div>
            </div>
          </div>`;
}

function sceneWorkflow() {
  return `<div class="workflow scene-shell">
            <div class="workflow-shell">
              <div class="overline">No matter where bids arrive</div>
              <div class="flow-grid">
                <article class="glass flow-card input">
                  <h2>Input</h2>
                  <ul><li>PDF bids</li><li>Email</li><li>Procore</li><li>Box or SharePoint</li></ul>
                </article>
                <div class="flow-arrow">${arrowSvg()}</div>
                <article class="glass flow-card analysis">
                  <h2>Analysis</h2>
                  <ul><li>Scope</li><li>Exclusions</li><li>Qualifications</li><li>Alternates</li><li>Unit-price details</li></ul>
                </article>
                <div class="flow-arrow">${arrowSvg()}</div>
                <article class="glass flow-card output">
                  <h2>Output</h2>
                  <ul><li>Leveling sheet</li><li>Exception queue</li><li>Audit log</li></ul>
                  <div id="system-pill" class="system-pill">Procore</div>
                </article>
              </div>
            </div>
          </div>`;
}

function sceneAudit() {
  return `<div class="audit scene-shell">
            <div class="audit-shell">
              <div class="overline">Not a black box</div>
              <h2 class="audit-title">Every line keeps its receipt.</h2>
              <article class="glass line-item">
                <h3>Changed unit-price detail</h3>
                <p>Your team can trust what moved downstream.</p>
              </article>
              <div class="receipt-grid">
                <div class="audit-chip">source bid</div>
                <div class="audit-chip">AI model</div>
                <div class="audit-chip">instructions</div>
                <div class="audit-chip">confidence</div>
              </div>
              <div class="proof-label">No blind trust required.</div>
            </div>
          </div>`;
}

function sceneTrust() {
  return `<div class="trust scene-shell">
            <div class="trust-shell">
              <div class="overline">Start with guardrails</div>
              <h2 class="trust-title">Delegate more as trust builds.</h2>
              <article class="glass slider-panel">
                <div class="slider-labels"><span>Pilot</span><span>More volume</span></div>
                <div class="track"><div class="track-fill"></div></div>
              </article>
              <div class="trust-bottom">
                <article class="glass trust-card">
                  <h3>Below threshold goes to a human queue.</h3>
                  <p>Your team or ours, your call.</p>
                </article>
                <article class="glass trust-card">
                  <h3>Trust before handoff.</h3>
                  <p>Your team sees what moves downstream.</p>
                </article>
              </div>
            </div>
          </div>`;
}

function sceneExceptions() {
  return `<div class="exceptions scene-shell">
            <div class="exception-line">
              <div class="overline">BPO volume moves down</div>
              <div id="exception-percent" class="exception-percent">60-85%</div>
              <p>AI handles 60-85% of volume as trust builds.</p>
              <h2>Your team handles exceptions only.</h2>
              <div class="bpo-bar"><div class="bpo-fill"></div></div>
            </div>
          </div>`;
}

function sceneCta() {
  return `<div class="cta scene-shell">
            <div class="cta-ladder">
              <article class="glass cta-step"><h3>Start small.</h3><p>We begin with your rules.</p></article>
              <article class="glass cta-step"><h3>Build around your team.</h3><p>We tune the workflow around real use cases.</p></article>
              <article class="glass cta-step"><h3>Live in as little as two weeks.</h3><p>Then scale into the six-to-eight-week pilot.</p></article>
            </div>
            <div class="cta-button">lastrev.com/start</div>
            <div class="url mono">Talk to Last Rev today</div>
          </div>`;
}

function timelineJs(target, cues) {
  const sceneById = Object.fromEntries(scenes.map((scene) => [scene.id, scene]));
  const at = (id, offset = 0) => fmt(sceneById[id].start + offset);
  const vis = (id, offset = 0) => fmt(sceneById[id].visualStart + offset);
  const nearEnd = (id, offset = 0.35) => fmt(sceneById[id].end - offset);
  const captionTweens = cues.map((cue, index) =>
    `tl.from("#cap-${index + 1} .caption-pill", { opacity: 0, y: 4, duration: 0.04, ease: "power1.out" }, ${fmt(cue.start)});`
  ).join("\n      ");

  return `      window.__timelines = window.__timelines || {};
      const tl = gsap.timeline({ paused: true });

      const systems = ["Procore", "Bluebeam", "Sage Estimating", "ProEst", "On-Screen Takeoff", "PlanSwift", "Excel"];
      const setText = (selector, text) => {
        const el = document.querySelector(selector);
        if (el) el.textContent = text;
      };
      const countRange = (selector, prefix, fromA, toA, fromB, toB, suffix, withComma = false) => {
        const obj = { a: fromA, b: fromB };
        return gsap.to(obj, {
          a: toA,
          b: toB,
          duration: 0.72,
          ease: "power2.out",
          onUpdate: () => {
            const a = Math.round(obj.a);
            const b = Math.round(obj.b);
            const f = (n) => withComma ? n.toLocaleString("en-US") : String(n);
            setText(selector, prefix + f(a) + "-" + prefix + f(b) + suffix);
          }
        });
      };

      tl.to(".glow-amber", { x: 72, y: 46, scale: 1.09, duration: 38, ease: "sine.inOut", yoyo: true, repeat: 2 }, 0);
      tl.to(".glow-violet", { x: -64, y: 58, scale: 1.12, duration: 40, ease: "sine.inOut", yoyo: true, repeat: 2 }, 0);
      tl.to(".glow-blue", { x: 42, y: -74, scale: 1.08, duration: 42, ease: "sine.inOut", yoyo: true, repeat: 2 }, 0);
      tl.to(".glow-pink", { x: 88, y: -38, scale: 1.15, duration: 36, ease: "sine.inOut", yoyo: true, repeat: 3 }, 0);
      tl.to(".glow-green", { x: -92, y: -58, scale: 1.10, duration: 44, ease: "sine.inOut", yoyo: true, repeat: 2 }, 0);
      tl.to(".grid", { x: ${target.id === "vertical" ? 40 : 60}, y: ${target.id === "vertical" ? 80 : 60}, duration: ${fmt(durationSeconds)}, ease: "none" }, 0);
      tl.from(".brand-chip", { opacity: 0, y: -18, scale: 0.96, duration: 0.55, ease: "power3.out" }, 0.18);

      ${scenes.map((scene) => `tl.to("#${scene.id}", { opacity: 1, duration: 0.4, ease: "power1.out" }, ${fmt(scene.visualStart)});`).join("\n      ")}

      tl.from("#scene-01 .bid-card", { opacity: 0, y: 30, scale: 0.97, duration: 0.72, ease: "back.out(1.3)" }, ${at("scene-01", 0.24)});
      tl.from("#scene-01 .source-chip", { opacity: 0, y: 16, scale: 0.96, duration: 0.42, stagger: 0.13, ease: "power3.out" }, ${at("scene-01", 2.25)});

      tl.from("#scene-02 .stakes-copy", { opacity: 0, y: 24, duration: 0.56, ease: "power3.out" }, ${at("scene-02", 0.1)});
      tl.from("#scene-02 .stat-card:nth-child(1)", { opacity: 0, y: 42, scale: 0.98, duration: 0.58, ease: "back.out(1.25)" }, ${at("scene-02", 0.8)});
      tl.from("#scene-02 .stat-card:nth-child(2)", { opacity: 0, y: 38, scale: 0.98, duration: 0.56, ease: "power3.out" }, ${at("scene-02", 1.45)});
      tl.from("#scene-02 .stat-card:nth-child(3)", { opacity: 0, y: 34, scale: 0.98, duration: 0.56, ease: "expo.out" }, ${at("scene-02", 2.1)});
      tl.add(countRange("#cost-stat", "$", 0, 400, 0, 2500, "", true), ${at("scene-02", 1.1)});
      tl.add(countRange("#days-stat", "", 0, 3, 0, 6, " days", false), ${at("scene-02", 1.75)});
      tl.add(countRange("#rate-stat", "$", 0, 15, 0, 30, "/hr", false), ${at("scene-02", 2.4)});

      tl.from("#scene-03 h2", { opacity: 0, y: 26, duration: 0.64, ease: "power3.out" }, ${at("scene-03", 0.2)});
      tl.from("#scene-03 .guide-card:nth-child(1)", { opacity: 0, x: -28, scale: 0.98, duration: 0.62, ease: "back.out(1.2)" }, ${at("scene-03", 1.05)});
      tl.from("#scene-03 .guide-card:nth-child(2)", { opacity: 0, x: 28, scale: 0.98, duration: 0.62, ease: "expo.out" }, ${at("scene-03", 1.45)});

      tl.from("#scene-04 .overline", { opacity: 0, y: 18, duration: 0.46, ease: "power2.out" }, ${at("scene-04", 0.2)});
      tl.from("#scene-04 .rules-hub", { opacity: 0, y: 24, scale: 0.96, duration: 0.62, ease: "back.out(1.25)" }, ${at("scene-04", 0.75)});
      tl.from("#scene-04 .rule-card", { opacity: 0, y: 24, scale: 0.985, duration: 0.48, stagger: 0.18, ease: "power3.out" }, ${at("scene-04", 1.35)});

      tl.from("#scene-05 .overline", { opacity: 0, y: 18, duration: 0.46, ease: "power2.out" }, ${at("scene-05", 0.2)});
      tl.from("#scene-05 .input", { opacity: 0, y: 36, scale: 0.98, duration: 0.62, ease: "back.out(1.2)" }, ${at("scene-05", 0.65)});
      tl.from("#scene-05 .flow-arrow:nth-of-type(1) svg", { opacity: 0, scaleX: 0.15, transformOrigin: "left center", duration: 0.58, ease: "power3.out" }, ${at("scene-05", 1.25)});
      tl.from("#scene-05 .analysis", { opacity: 0, y: 36, scale: 0.98, duration: 0.62, ease: "expo.out" }, ${at("scene-05", 1.65)});
      tl.from("#scene-05 .flow-arrow:nth-of-type(2) svg", { opacity: 0, scaleX: 0.15, transformOrigin: "left center", duration: 0.58, ease: "power3.out" }, ${at("scene-05", 2.25)});
      tl.from("#scene-05 .output", { opacity: 0, y: 36, scale: 0.98, duration: 0.62, ease: "back.out(1.2)" }, ${at("scene-05", 2.65)});
      tl.from("#system-pill", { opacity: 0, y: 14, scale: 0.96, duration: 0.4, ease: "power2.out" }, ${at("scene-05", 7.4)});
      systems.forEach((name, i) => tl.call(() => setText("#system-pill", name), null, ${at("scene-05", 7.4)} + i * 0.55));

      tl.from("#scene-06 .overline", { opacity: 0, y: 18, duration: 0.46, ease: "power2.out" }, ${at("scene-06", 0.2)});
      tl.from("#scene-06 .audit-title", { opacity: 0, y: 24, duration: 0.6, ease: "power3.out" }, ${at("scene-06", 0.65)});
      tl.from("#scene-06 .line-item", { opacity: 0, y: 30, scale: 0.98, duration: 0.6, ease: "back.out(1.18)" }, ${at("scene-06", 2.2)});
      tl.from("#scene-06 .audit-chip", { opacity: 0, y: 20, duration: 0.42, stagger: 0.14, ease: "power2.out" }, ${at("scene-06", 4.15)});
      tl.from("#scene-06 .proof-label", { opacity: 0, y: 16, duration: 0.44, ease: "power3.out" }, ${at("scene-06", 6.2)});

      tl.from("#scene-07 .overline", { opacity: 0, y: 18, duration: 0.46, ease: "power2.out" }, ${at("scene-07", 0.2)});
      tl.from("#scene-07 .trust-title", { opacity: 0, y: 22, duration: 0.62, ease: "power3.out" }, ${at("scene-07", 0.65)});
      tl.from("#scene-07 .slider-panel", { opacity: 0, y: 26, scale: 0.985, duration: 0.62, ease: "back.out(1.16)" }, ${at("scene-07", 2.0)});
      tl.from("#scene-07 .track-fill", { scaleX: 0.12, duration: 2.1, ease: "power2.out" }, ${at("scene-07", 2.4)});
      tl.from("#scene-07 .trust-card:nth-child(1)", { opacity: 0, x: -24, scale: 0.98, duration: 0.58, ease: "back.out(1.18)" }, ${at("scene-07", 5.4)});
      tl.from("#scene-07 .trust-card:nth-child(2)", { opacity: 0, x: 24, scale: 0.98, duration: 0.58, ease: "expo.out" }, ${at("scene-07", 6.55)});

      tl.from("#scene-08 .overline", { opacity: 0, y: 16, duration: 0.36, ease: "power2.out" }, ${at("scene-08", 0.08)});
      tl.from("#exception-percent", { opacity: 0, y: 22, scale: 0.94, duration: 0.58, ease: "back.out(1.35)" }, ${at("scene-08", 0.38)});
      tl.from("#scene-08 p", { opacity: 0, y: 16, duration: 0.42, ease: "power2.out" }, ${at("scene-08", 1.35)});
      tl.from("#scene-08 h2", { opacity: 0, y: 20, scale: 0.98, duration: 0.54, ease: "back.out(1.25)" }, ${at("scene-08", 2.35)});
      tl.from("#scene-08 .bpo-bar", { opacity: 0, y: 14, duration: 0.36, ease: "power2.out" }, ${at("scene-08", 3.25)});
      tl.to("#scene-08 .bpo-fill", { scaleX: 0.36, duration: 1.0, ease: "power2.out" }, ${at("scene-08", 3.4)});

      tl.from("#scene-09 .cta-step", { opacity: 0, y: 24, scale: 0.985, duration: 0.5, stagger: 0.3, ease: "power3.out" }, ${at("scene-09", 0.2)});
      tl.from("#scene-09 .cta-button", { opacity: 0, y: 18, scale: 0.96, duration: 0.52, ease: "back.out(1.45)" }, ${at("scene-09", 3.1)});
      tl.from("#scene-09 .url", { opacity: 0, y: 14, duration: 0.45, ease: "power2.out" }, ${at("scene-09", 3.8)});
      tl.to("#scene-09 .cta-button", { boxShadow: "0 0 56px rgba(245,158,11,.28)", duration: 1.8, yoyo: true, repeat: 2, ease: "sine.inOut" }, ${at("scene-09", 4.05)});
      tl.to("#scene-09", { opacity: 0, duration: 0.35, ease: "power1.in" }, ${nearEnd("scene-09", 0.35)});

      ${captionTweens}

      window.__timelines["main"] = tl;`;
}

function arrowSvg() {
  return `<svg viewBox="0 0 72 40" aria-hidden="true"><path d="M6 20H62"></path><path d="M50 8L62 20 50 32"></path></svg>`;
}

function parseSrt(raw) {
  return raw.trim().split(/\n\s*\n/).map((block) => {
    const lines = block.split(/\n/);
    const timeLine = lines[1] || "";
    const [startRaw, endRaw] = timeLine.split(/\s*-->\s*/);
    return {
      start: timeToSeconds(startRaw),
      end: timeToSeconds(endRaw),
      text: lines.slice(2).join(" ").trim(),
    };
  }).filter((cue) => Number.isFinite(cue.start) && Number.isFinite(cue.end) && cue.text);
}

function timeToSeconds(value = "") {
  const match = value.trim().match(/(\d+):(\d+):(\d+),(\d+)/);
  if (!match) return NaN;
  const [, h, m, s, ms] = match.map(Number);
  return h * 3600 + m * 60 + s + ms / 1000;
}

function fmt(value) {
  return Number(value).toFixed(3).replace(/0+$/, "").replace(/\.$/, "");
}

function escapeHtml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function hyperframesConfig() {
  return {
    $schema: "https://hyperframes.heygen.com/schema/hyperframes.json",
    registry: "https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry",
    paths: { blocks: "compositions", components: "compositions/components", assets: "assets" },
  };
}

function meta(target) {
  return {
    id: `${projectSlug}-${target.id}`,
    name: `${compositionTitle} ${target.id}`,
    createdAt: "2026-05-12T00:00:00.000Z",
    runtime: "hyperframes",
    width: target.width,
    height: target.height,
    durationSeconds,
    revision: "narrative-flow-cta-v4",
  };
}

function packageJson(target) {
  return {
    name: `${projectSlug}-${target.id}`,
    private: true,
    type: "module",
    scripts: {
      dev: "npx --yes hyperframes@0.6.0 preview",
      check: "npx --yes hyperframes@0.6.0 lint && npx --yes hyperframes@0.6.0 validate",
      render: "npx --yes hyperframes@0.6.0 render",
    },
  };
}

function designMd() {
  return `# DESIGN

## Style Prompt

Last Rev dark-mode workflow explainer. Use the live landing-page palette: deep navy background, five soft drifting radial glow layers, faint grid, amber brand gradient for the promise and CTA, glass workflow panels, and restrained construction-tech confidence. No stock footage and no actor imagery. The product is the workflow.

## Colors

- Background: #0a0e1a / #08080f
- Amber accent: #f59e0b and #fbbf24
- Text: #f8fafc, #cbd5e1, #94a3b8
- Flow scene only: #38bdf8 input, #7c3aed analysis, #10b981 output
- Pain scene only: #f87171

## Typography

Inter / SF Pro Display / system-ui. Heavy sentence-case headlines, tabular numbers, and bottom caption pills.

## Motion

Continuous five-glow drift for the full runtime. Foreground elements use spring-like GSAP entrances, staggered diagram reveals, count-up stats, and fade-only scene transitions.

## What NOT to Do

- Do not frame this as AI replacing humans.
- Do not use construction stock footage.
- Do not turn the video into static slides.
- Do not add colors outside the brand and scene-specific semantic colors.
`;
}
