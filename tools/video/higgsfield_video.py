"""Higgsfield video generation via Higgsfield Cloud API.

Multi-model orchestrator with proprietary Soul model for character-consistent,
photorealistic video generation. Routes to Kling, Veo, Sora, and WAN under the hood.
"""

from __future__ import annotations

import os
import time
from pathlib import Path
from typing import Any

from tools.base_tool import (
    BaseTool,
    Determinism,
    ExecutionMode,
    ResourceProfile,
    RetryPolicy,
    ToolResult,
    ToolRuntime,
    ToolStability,
    ToolStatus,
    ToolTier,
)


class HiggsFieldVideo(BaseTool):
    name = "higgsfield_video"
    version = "0.1.0"
    tier = ToolTier.GENERATE
    capability = "video_generation"
    provider = "higgsfield"
    stability = ToolStability.EXPERIMENTAL
    execution_mode = ExecutionMode.SYNC
    determinism = Determinism.STOCHASTIC
    runtime = ToolRuntime.API

    dependencies = []
    install_instructions = (
        "Set HIGGSFIELD_API_KEY and HIGGSFIELD_API_SECRET for your Higgsfield Cloud credentials.\n"
        "  Get them at https://cloud.higgsfield.ai/api-keys\n"
        "  Alternatively, set HIGGSFIELD_KEY as a combined key:secret value."
    )
    agent_skills = ["seedance-2-0", "ai-video-gen"]

    capabilities = ["text_to_video", "image_to_video"]
    supports = {
        "text_to_video": True,
        "image_to_video": True,
        "character_consistency": True,
        "multi_model_routing": True,
        "native_audio": True,
        "cinematic_quality": True,
        "camera_direction": True,
        "lip_sync": True,
        "multi_shot": True,
    }
    best_for = [
        "preferred premium video gen on Higgsfield (Seedance 2.0 is the default model)",
        "cinematic trailers, teasers, and high-fidelity clips with native synchronized audio",
        "character-consistent video generation (Soul ID + Seedance 2.0 identity consistency)",
        "director-level camera control and multi-shot editing in a single generation",
        "lip-sync from quoted dialogue in prompts",
        "multi-model access through a single API (Seedance 2.0, Kling, Veo, Sora, WAN)",
    ]
    not_good_for = ["offline generation", "fine-grained model control", "budget projects without subscription"]
    fallback_tools = ["seedance_video", "seedance_replicate", "kling_video", "veo_video", "minimax_video"]
    quality_score = 0.9

    input_schema = {
        "type": "object",
        "required": ["prompt"],
        "properties": {
            "prompt": {"type": "string"},
            "operation": {
                "type": "string",
                "enum": ["text_to_video", "image_to_video"],
                "default": "text_to_video",
            },
            "model": {
                "type": "string",
                "enum": [
                    "kling-video/v2.1/pro",
                    "bytedance/seedance/v1/pro",
                    "higgsfield-ai/dop/standard",
                    "higgsfield-ai/dop/preview",
                ],
                "default": "kling-video/v2.1/pro",
                "description": "Higgsfield model path (used as URL segment). Account permissions vary — Kling v2.1 Pro is the most broadly available.",
            },
            "duration": {
                "type": "string",
                "enum": ["5", "10", "15"],
                "default": "5",
                "description": "Duration in seconds (availability varies by model)",
            },
            "aspect_ratio": {
                "type": "string",
                "enum": ["16:9", "9:16", "1:1", "21:9"],
                "default": "16:9",
            },
            "image_url": {"type": "string", "description": "Reference image URL for image_to_video"},
            "output_path": {"type": "string"},
        },
    }

    resource_profile = ResourceProfile(
        cpu_cores=1, ram_mb=512, vram_mb=0, disk_mb=500, network_required=True
    )
    retry_policy = RetryPolicy(max_retries=2, retryable_errors=["rate_limit", "timeout"])
    idempotency_key_fields = ["prompt", "model", "operation", "duration"]
    side_effects = ["writes video file to output_path", "calls Higgsfield Cloud API"]
    user_visible_verification = ["Watch generated clip for motion coherence and visual quality"]

    def _get_credentials(self) -> tuple[str, str] | None:
        """Return (api_key, api_secret) or None if not configured."""
        combined = os.environ.get("HIGGSFIELD_KEY")
        if combined and ":" in combined:
            key, secret = combined.split(":", 1)
            return key, secret
        key = os.environ.get("HIGGSFIELD_API_KEY")
        secret = os.environ.get("HIGGSFIELD_API_SECRET")
        if key and secret:
            return key, secret
        return None

    def get_status(self) -> ToolStatus:
        if self._get_credentials():
            return ToolStatus.AVAILABLE
        return ToolStatus.UNAVAILABLE

    def estimate_cost(self, inputs: dict[str, Any]) -> float:
        model = inputs.get("model", "kling-video/v2.1/pro")
        duration = int(inputs.get("duration", "5"))
        # Approximate per-clip costs based on Higgsfield credit pricing.
        # Pricing varies by Higgsfield plan — these are rough USD estimates per 5s clip.
        base_costs = {
            "kling-video/v2.1/pro": 0.30,
            "bytedance/seedance/v1/pro": 0.50,
            "higgsfield-ai/dop/standard": 0.20,
            "higgsfield-ai/dop/preview": 0.15,
        }
        base = base_costs.get(model, 0.30)
        return base * (duration / 5)

    def estimate_runtime(self, inputs: dict[str, Any]) -> float:
        model = inputs.get("model", "kling-video/v2.1/pro")
        if "seedance" in model:
            return 120.0
        return 90.0

    def execute(self, inputs: dict[str, Any]) -> ToolResult:
        creds = self._get_credentials()
        if not creds:
            return ToolResult(
                success=False,
                error="Higgsfield credentials not set. " + self.install_instructions,
            )

        import requests

        api_key, api_secret = creds
        start = time.time()
        operation = inputs.get("operation", "image_to_video")
        model = inputs.get("model", "kling-video/v2.1/pro")

        # Build payload — flat structure per Higgsfield docs:
        # https://docs.higgsfield.ai/docs/guides/video
        payload: dict[str, Any] = {
            "prompt": inputs["prompt"],
        }
        if inputs.get("duration"):
            payload["duration"] = int(inputs["duration"])
        if inputs.get("aspect_ratio"):
            payload["aspect_ratio"] = inputs["aspect_ratio"]
        if operation == "image_to_video" and inputs.get("image_url"):
            payload["image_url"] = inputs["image_url"]

        # Auth: single header, colon-joined key:secret
        headers = {
            "Authorization": f"Key {api_key}:{api_secret}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        }

        # Endpoint: model name is the URL path. For image-to-video the suffix
        # `/image-to-video` is required for some models (Kling, Seedance);
        # DoP variants use the model path directly.
        if model.startswith("higgsfield-ai/dop/"):
            submit_url = f"https://platform.higgsfield.ai/{model}"
        else:
            submit_url = f"https://platform.higgsfield.ai/{model}/image-to-video"

        try:
            submit_resp = requests.post(submit_url, headers=headers, json=payload, timeout=30)
            submit_resp.raise_for_status()
            gen_data = submit_resp.json()
            request_id = gen_data.get("request_id") or gen_data.get("id")
            status_url = gen_data.get("status_url") or (
                f"https://platform.higgsfield.ai/requests/{request_id}/status"
            )

            # Poll for completion
            video_url = None
            for _ in range(72):  # max ~6 minutes
                time.sleep(5)
                poll_resp = requests.get(status_url, headers=headers, timeout=15)
                poll_resp.raise_for_status()
                poll_data = poll_resp.json()
                status = (poll_data.get("status") or "").lower()

                if status in ("completed", "succeeded", "success", "finished"):
                    # Higgsfield response shape varies — try multiple common keys.
                    # Observed (Kling v2.1 Pro): {"video": {"url": "..."}} at top level.
                    video_url = (
                        (poll_data.get("video") or {}).get("url")
                        or poll_data.get("video_url")
                        or poll_data.get("output_url")
                        or poll_data.get("url")
                        or (poll_data.get("output") or {}).get("video_url")
                        or (poll_data.get("result") or {}).get("video_url")
                    )
                    break
                if status in ("failed", "nsfw", "cancelled", "canceled", "error"):
                    return ToolResult(
                        success=False,
                        error=f"Higgsfield generation {status}: {poll_data.get('error') or poll_data.get('detail') or poll_data}",
                    )

            if not video_url:
                return ToolResult(success=False, error="Higgsfield generation timed out or no video URL in response.")

            # Download video
            video_response = requests.get(video_url, timeout=120)
            video_response.raise_for_status()

            output_path = Path(inputs.get("output_path", "higgsfield_output.mp4"))
            output_path.parent.mkdir(parents=True, exist_ok=True)
            output_path.write_bytes(video_response.content)

        except Exception as e:
            return ToolResult(success=False, error=f"Higgsfield video generation failed: {e}")

        from tools.video._shared import probe_output

        probed = probe_output(output_path)
        return ToolResult(
            success=True,
            data={
                "provider": "higgsfield",
                "model": model,
                "prompt": inputs["prompt"],
                "operation": operation,
                "aspect_ratio": inputs.get("aspect_ratio", "16:9"),
                "output": str(output_path),
                "output_path": str(output_path),
                "format": "mp4",
                **probed,
            },
            artifacts=[str(output_path)],
            cost_usd=self.estimate_cost(inputs),
            duration_seconds=round(time.time() - start, 2),
            model=model,
        )
