#!/usr/bin/env python3
"""Scaffold a Last Rev workflow demo project from the approved preset."""

from __future__ import annotations

import argparse
import json
import re
import shutil
import sys
from datetime import datetime, timezone
from pathlib import Path
from textwrap import dedent


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Create a Last Rev workflow demo project using the approved HyperFrames/River/Ambient Pulse preset."
    )
    parser.add_argument("--migration-script", help="Local Last Rev migration script, for example scripts/migrations/migrate-acord-form-processing.ts.")
    parser.add_argument("--slug", help="Project slug, for example last-rev-invoice-extraction. Inferred from --migration-script when omitted.")
    parser.add_argument("--workflow-name", help='Human workflow name, for example "Invoice Extraction". Inferred from --migration-script when omitted.')
    parser.add_argument("--source-material", help="Optional file or directory to copy into source-material/.")
    parser.add_argument("--landing-page-url", default="", help=argparse.SUPPRESS)
    parser.add_argument("--project-dir", help="Optional output directory. Defaults to projects/<slug>.")
    parser.add_argument("--force", action="store_true", help="Overwrite known scaffold files if they already exist.")
    parser.add_argument("--dry-run", action="store_true", help="Print the planned writes without creating files.")
    args = parser.parse_args()

    repo_root = Path(__file__).resolve().parents[1]
    migration_script = resolve_optional_path(args.migration_script)
    if migration_script and not migration_script.exists():
        raise SystemExit(f"Migration script does not exist: {migration_script}")
    if migration_script and not migration_script.is_file():
        raise SystemExit(f"Migration script must be a file: {migration_script}")

    migration_info = migration_metadata(migration_script) if migration_script else {}
    workflow_slug = None
    if migration_script:
        workflow_slug = migration_info.get("slug") or slug_from_migration_filename(migration_script)
    slug = normalize_project_slug(args.slug or (f"last-rev-{workflow_slug}" if workflow_slug else ""))
    workflow_slug_for_name = workflow_slug or slug.removeprefix("last-rev-")
    workflow_name = (
        args.workflow_name
        or migration_info.get("workflow_name")
        or workflow_name_from_slug(workflow_slug_for_name)
    ).strip()
    if not workflow_name:
        raise SystemExit("Provide --migration-script or both --slug and --workflow-name.")

    project_dir = Path(args.project_dir).expanduser() if args.project_dir else repo_root / "projects" / slug
    if not project_dir.is_absolute():
        project_dir = (Path.cwd() / project_dir).resolve()

    preset_path = repo_root / "templates" / "last-rev-workflow-demo" / "preset.yaml"
    style_path = repo_root / "styles" / "last-rev-workflow.yaml"
    hyperframes_template = repo_root / "templates" / "last-rev-workflow-demo" / "hyperframes" / "build-compositions.mjs"
    for required in (preset_path, style_path, hyperframes_template):
        if not required.exists():
            raise SystemExit(f"Missing required template resource: {required}")

    writes = {
        project_dir / "brief.md": brief_md(workflow_name, slug, migration_script, migration_info),
        project_dir / "decisions-locked.md": decisions_locked_md(),
        project_dir / "brand-guide.md": brand_guide_md(),
        project_dir / "production-spec.md": production_spec_md(),
        project_dir / "ambient-background-spec.md": ambient_background_spec_md(),
        project_dir / "template.lock.json": template_lock_json(workflow_name, slug, migration_script, migration_info),
        project_dir / "_LAUNCH_PROMPT.md": launch_prompt_md(project_dir, workflow_name, slug),
    }
    if migration_script:
        writes[project_dir / "source-material" / "00-migration-summary.md"] = migration_summary_md(
            migration_script, migration_info
        )

    copies = [
        (style_path, project_dir / "proposed-playbook.yaml"),
        (preset_path, project_dir / "template-preset.yaml"),
        (hyperframes_template, project_dir / "hyperframes" / "build-compositions.mjs"),
    ]

    source_material = None
    if args.source_material:
        source_material = Path(args.source_material).expanduser()
        if not source_material.is_absolute():
            source_material = (Path.cwd() / source_material).resolve()
        if not source_material.exists():
            raise SystemExit(f"Source material does not exist: {source_material}")

    known_targets = list(writes) + [dst for _, dst in copies]
    if project_dir.exists() and not args.force:
        existing = [path for path in known_targets if path.exists()]
        if existing:
            existing_list = "\n".join(f"  - {path}" for path in existing[:10])
            raise SystemExit(
                "Project already has scaffolded files. Re-run with --force to overwrite known files:\n"
                + existing_list
            )

    if args.dry_run:
        print(f"Would create Last Rev workflow demo project at {project_dir}")
        for path in known_targets:
            print(f"  write {path}")
        if source_material:
            print(f"  copy source material from {source_material}")
        if migration_script:
            print(f"  copy migration script from {migration_script}")
        return 0

    for subdir in ("artifacts", "assets/audio", "assets/subtitles", "hyperframes", "renders", "source-material"):
        (project_dir / subdir).mkdir(parents=True, exist_ok=True)

    for path, content in writes.items():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8")

    for src, dst in copies:
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)

    for marker in (
        project_dir / "artifacts" / ".gitkeep",
        project_dir / "assets" / "audio" / ".gitkeep",
        project_dir / "assets" / "subtitles" / ".gitkeep",
        project_dir / "renders" / ".gitkeep",
        project_dir / "source-material" / ".gitkeep",
    ):
        marker.parent.mkdir(parents=True, exist_ok=True)
        marker.touch()

    if source_material:
        copy_source_material(source_material, project_dir / "source-material", force=args.force)
    if migration_script:
        shutil.copy2(migration_script, project_dir / "source-material" / "05-migration-script.ts")

    print(f"Created Last Rev workflow demo project: {project_dir}")
    print(f"Next: open {project_dir / '_LAUNCH_PROMPT.md'} and run that prompt in Codex.")
    return 0


def resolve_optional_path(value: str | None) -> Path | None:
    if not value:
        return None
    path = Path(value).expanduser()
    if not path.is_absolute():
        path = (Path.cwd() / path).resolve()
    return path


def normalize_slug(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.strip().lower()).strip("-")
    if not slug:
        raise SystemExit("--slug must contain at least one letter or number")
    return slug


def normalize_project_slug(value: str) -> str:
    if not value:
        raise SystemExit("Provide --migration-script or --slug.")
    slug = normalize_slug(value)
    return slug if slug.startswith("last-rev-") else f"last-rev-{slug}"


def slug_from_migration_filename(path: Path | None) -> str:
    if not path:
        return ""
    stem = path.stem
    return normalize_slug(stem.removeprefix("migrate-"))


def workflow_name_from_slug(slug: str) -> str:
    if not slug:
        return ""
    acronyms = {
        "acord": "ACORD",
        "ai": "AI",
        "aia": "AIA",
        "ams": "AMS",
        "api": "API",
        "bpo": "BPO",
        "csi": "CSI",
        "mga": "MGA",
        "pdf": "PDF",
        "roi": "ROI",
        "sor": "SoR",
    }
    return " ".join(acronyms.get(part, part.capitalize()) for part in slug.split("-"))


def migration_metadata(path: Path) -> dict[str, str]:
    text = path.read_text(encoding="utf-8")
    slug = extract_constant(text, "SLUG") or extract_slug_current(text) or slug_from_migration_filename(path)
    return {
        "slug": slug,
        "workflow_name": workflow_name_from_slug(slug),
        "page_title": extract_object_field(text, "title"),
        "hero_title": extract_section_field(text, "heroSection", "title"),
        "hero_subtitle": extract_section_field(text, "heroSection", "subtitle"),
        "seo_title": extract_nested_field(text, "seo", "title"),
        "seo_description": extract_nested_field(text, "seo", "description"),
        "canonical": extract_nested_field(text, "seo", "canonical"),
        "footer_title": extract_object_field(text, "footerTitle"),
        "footer_cta_text": extract_object_field(text, "footerCtaText"),
    }


def extract_constant(text: str, name: str) -> str:
    match = re.search(rf"\bconst\s+{re.escape(name)}\s*=\s*(['\"])(.*?)\1", text)
    return match.group(2).strip() if match else ""


def extract_slug_current(text: str) -> str:
    match = re.search(r"slug:\s*\{[^{}]*current:\s*(['\"])(.*?)\1", text, flags=re.S)
    return match.group(2).strip() if match else ""


def extract_object_field(text: str, field: str) -> str:
    match = re.search(rf"\b{re.escape(field)}:\s*(['\"])(.*?)\1", text, flags=re.S)
    return clean_ts_string(match.group(2)) if match else ""


def extract_nested_field(text: str, object_name: str, field: str) -> str:
    obj_match = re.search(rf"\b{re.escape(object_name)}:\s*\{{(?P<body>.*?)\n\s*\}},", text, flags=re.S)
    if not obj_match:
        return ""
    return extract_object_field(obj_match.group("body"), field)


def extract_section_field(text: str, section_type: str, field: str) -> str:
    section_match = re.search(rf"_type:\s*['\"]{re.escape(section_type)}['\"].*?\n\s*\}},", text, flags=re.S)
    if not section_match:
        return ""
    return extract_object_field(section_match.group(0), field)


def clean_ts_string(value: str) -> str:
    return re.sub(r"\s+", " ", value).strip()


def copy_source_material(src: Path, dst: Path, force: bool) -> None:
    dst.mkdir(parents=True, exist_ok=True)
    if src.is_file():
        target = dst / src.name
        if target.exists() and not force:
            raise SystemExit(f"Refusing to overwrite source material without --force: {target}")
        shutil.copy2(src, target)
        return

    for item in src.iterdir():
        target = dst / item.name
        if item.is_dir():
            shutil.copytree(item, target, dirs_exist_ok=force)
        else:
            if target.exists() and not force:
                raise SystemExit(f"Refusing to overwrite source material without --force: {target}")
            shutil.copy2(item, target)


def brief_md(
    workflow_name: str,
    slug: str,
    migration_script: Path | None,
    migration_info: dict[str, str],
) -> str:
    source_lines = [f"- Project slug: {slug}"]
    if migration_script:
        source_lines.append(f"- Primary source: `{migration_script}`")
    else:
        source_lines.append("- Primary input folder: `source-material/`")
    if migration_info.get("page_title"):
        source_lines.append(f"- Migration page title: {migration_info['page_title']}")
    source_lines.append("- CTA URL: `lastrev.com/start`")
    source_block = "\n".join(source_lines)
    return f"""# Creative Brief - Last Rev {workflow_name} Workflow Demo

## Objective

Produce a 75-90 second Last Rev workflow demo that follows the approved Last Rev workflow-demo preset. The video should feel narrative, conversational, and buyer-centered, not like bullet points being read aloud.

## Audience

Operations, preconstruction, estimating, finance, legal, insurance, healthcare, logistics, or back-office leaders who own high-volume document workflows and already use a mix of PDFs, email, system-of-record tools, spreadsheets, and BPO/manual review.

## Offer

Last Rev embeds with the customer's team, learns the rules of the workflow, and builds an AI-assisted process that takes repeat volume off the existing manual or BPO line while keeping human judgment in place.

## Source Material

{source_block}

Treat the migration script and files in `source-material/` as the source of truth. Do not invent costs, percentages, named vendors, customer names, landing-page URLs, or workflow claims.

## Required Deliverables

- `renders/landscape.mp4` at 1920x1080
- `renders/square.mp4` at 1080x1080
- `renders/vertical.mp4` at 1080x1920
- Sidecar captions for each ratio, plus captions visible in the video
- Final review artifact under `artifacts/`
"""


def decisions_locked_md() -> str:
    return dedent(
        """\
        # Locked Decisions - Last Rev Workflow Demo Preset

        Do not re-ask these unless the user explicitly changes the preset.

        - Pipeline: animated-explainer
        - Approved concept: Concept A
        - Composition runtime: HyperFrames
        - Visual playbook: `styles/last-rev-workflow.yaml`
        - Voice: ElevenLabs River, voice ID `SAz9YHcvj6GT2YYXdXww`, model `eleven_v3`
        - Music: ElevenLabs generated Ambient Pulse, instrumental, no vocals
        - CTA URL: `lastrev.com/start`
        - Aspect ratios: 16:9, 1:1, and 9:16 from the same content
        - Ambient background motion is required in every scene
        - Captions are required for every spoken line

        ## Non-Negotiable Framing

        - Never say AI replaces humans.
        - Say Last Rev takes volume off the existing manual or BPO line.
        - "AI handles 60-85%. Your team handles exceptions only." must land as its own beat.
        - Every confidence claim needs the hedge: anything below the confidence threshold goes to a human exception queue, your team or ours, your call.
        - Use industry-native terms from the source material, but explain the value in plain language.
        - Keep every caption at an eighth-grade reading level or lower unless it is an industry-native term.
        """
    )


def brand_guide_md() -> str:
    return dedent(
        """\
        # Last Rev Brand Guide - Workflow Demo Preset

        ## Voice

        Calm authority. Direct, useful, and conversational. Last Rev is the guide that helps the buyer's team move faster without giving up control.

        ## Visual System

        - Deep navy background: `#0a0e1a`
        - Amber gradient accent: `#f59e0b` to `#fbbf24`
        - Text: `#f8fafc`, `#cbd5e1`, `#94a3b8`
        - Flow-only semantic colors: blue input, violet analysis, green output
        - Pain-only color: muted red
        - 8 px radii for cards, chips, captions, and CTA buttons
        - No stock imagery, actors, hard hats, generic construction photos, or decorative clutter

        ## Layout Rules

        Center the main subject. Avoid top-heavy compositions. Keep captions in a bottom pill. Keep the Last Rev chip top-right. Use ambient motion as a living background, not as the subject.
        """
    )


def production_spec_md() -> str:
    return dedent(
        """\
        # Production Spec - Last Rev Workflow Demo Preset

        ## Runtime And Output

        - Runtime: HyperFrames
        - Duration: 75-90 seconds, about 85 seconds preferred
        - Frame rate: 30 fps
        - Primary output: 1920x1080 MP4
        - Additional outputs: 1080x1080 MP4 and 1080x1920 MP4
        - Audio: AAC in MP4, 48 kHz
        - Captions: visible in-frame plus sidecar SRT

        ## Audio

        - Voice: ElevenLabs River, `eleven_v3`
        - Music: ElevenLabs Ambient Pulse, no vocals, 60-80 BPM
        - Narration target: about -18 LUFS integrated
        - Final mix target: about -16 LUFS integrated
        - Music bed: about 0.085 under narration
        - Normalize every narration section to mono 48 kHz before concat

        ## QC

        - Check caption alignment across the full video.
        - Spot-check every narration join for pitch changes, clipped consonants, cough-like artifacts, and timing jumps.
        - Confirm all three ratios keep the main subject centered and clear of captions.
        - Confirm `lastrev.com/start` appears on the final CTA button.
        """
    )


def ambient_background_spec_md() -> str:
    return dedent(
        """\
        # Ambient Background Motion Spec

        Ambient motion is required, not decorative optional polish.

        Use five overlapping radial-gradient glow layers over a deep navy background:

        - Amber glow
        - Violet glow
        - Blue glow
        - Pink/red low-opacity glow
        - Green low-opacity glow

        Each glow drifts continuously on an independent 36-44 second cycle with offset phase and gentle scale changes. Add a faint grid at about 4 percent opacity that drifts for the full timeline. There should be no fully static background frames.
        """
    )


def migration_summary_md(migration_script: Path, migration_info: dict[str, str]) -> str:
    rows = [
        ("Source file", f"`{migration_script}`"),
        ("Detected workflow slug", migration_info.get("slug", "")),
        ("Workflow name", migration_info.get("workflow_name", "")),
        ("Page title", migration_info.get("page_title", "")),
        ("Hero title", migration_info.get("hero_title", "")),
        ("Hero subtitle", migration_info.get("hero_subtitle", "")),
        ("SEO title", migration_info.get("seo_title", "")),
        ("SEO description", migration_info.get("seo_description", "")),
        ("Canonical in source", migration_info.get("canonical", "")),
        ("Footer title", migration_info.get("footer_title", "")),
        ("Footer CTA text in source", migration_info.get("footer_cta_text", "")),
    ]
    details = "\n".join(f"- {label}: {value}" for label, value in rows if value)
    return f"""# Migration Script Summary

This file was generated by `scripts/create_last_rev_workflow_demo.py` from the supplied Last Rev migration script.

{details}

## Production Notes

- Use `05-migration-script.ts` as the primary source of truth for workflow claims, named vendors, stats, inputs, analysis steps, outputs, and FAQ language.
- The video CTA is locked to `lastrev.com/start` even when the migration script contains page-specific CTA text.
- Do not ask the user for a landing page URL.
"""


def template_lock_json(
    workflow_name: str,
    slug: str,
    migration_script: Path | None,
    migration_info: dict[str, str],
) -> str:
    lock = {
        "preset": "last-rev-workflow-demo",
        "preset_version": "1.0.0",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "project_slug": slug,
        "workflow_name": workflow_name,
        "title": f"Last Rev {workflow_name} workflow demo",
        "source_kind": "migration_script" if migration_script else "source_material",
        "migration_script_source": str(migration_script) if migration_script else "",
        "detected_workflow_slug": migration_info.get("slug", ""),
        "detected_page_title": migration_info.get("page_title", ""),
        "landing_page_url_required": False,
        "pipeline": "animated-explainer",
        "render_runtime": "hyperframes",
        "playbook": "last-rev-workflow",
        "voice": {
            "provider": "ElevenLabs",
            "voice_name": "River",
            "voice_id": "SAz9YHcvj6GT2YYXdXww",
            "model": "eleven_v3",
        },
        "music": {
            "provider": "ElevenLabs",
            "model": "music_v1",
            "direction": "Ambient Pulse",
            "mix_volume": 0.085,
        },
        "deliverables": ["landscape", "square", "vertical"],
        "cta_url": "lastrev.com/start",
    }
    return json.dumps(lock, indent=2) + "\n"


def launch_prompt_md(project_dir: Path, workflow_name: str, slug: str) -> str:
    return dedent(
        f"""\
        You are producing a workflow demo video for Last Rev using the approved Last Rev workflow-demo preset.

        This is not exploratory. Use the preset, source material, and project files already scaffolded here.

        Project folder: `{project_dir}`
        Workflow: {workflow_name}
        Project slug: {slug}

        Before doing creative work, read these in order:

        1. `AGENT_GUIDE.md`
        2. `skills/creative/last-rev-workflow-demo.md`
        3. `templates/last-rev-workflow-demo/preset.yaml`
        4. `{project_dir}/brief.md`
        5. `{project_dir}/decisions-locked.md`
        6. `{project_dir}/brand-guide.md`
        7. `{project_dir}/production-spec.md`
        8. `{project_dir}/ambient-background-spec.md`
        9. `{project_dir}/source-material/00-migration-summary.md` if present
        10. `{project_dir}/source-material/05-migration-script.ts` if present
        11. `{project_dir}/source-material/`

        Then follow OpenMontage's `animated-explainer` pipeline contract. Run mandatory preflight and surface the Provider Menu. At proposal time, present both Remotion and HyperFrames in `options_considered`, but select HyperFrames because this project is using the approved Last Rev preset.

        Use the locked creative package:

        - Concept A
        - HyperFrames
        - `styles/last-rev-workflow.yaml`
        - ElevenLabs River (`SAz9YHcvj6GT2YYXdXww`) with `eleven_v3`
        - ElevenLabs Ambient Pulse music
        - StoryBrand-style narrative script, not bullet points
        - Ambient motion in every scene
        - Captions for every spoken line
        - CTA button: `lastrev.com/start`
        - No landing page URL is needed; use the migration script as the source of truth

        Produce three rendered MP4s under `{project_dir}/renders/`:

        - `landscape.mp4` at 1920x1080
        - `square.mp4` at 1080x1080
        - `vertical.mp4` at 1080x1920

        Also produce the final review artifact under `{project_dir}/artifacts/`.
        """
    )


if __name__ == "__main__":
    sys.exit(main())
