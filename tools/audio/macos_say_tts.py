"""macOS built-in text-to-speech provider tool."""

from __future__ import annotations

import shutil
import subprocess
import tempfile
import time
from pathlib import Path
from typing import Any

from tools.analysis.audio_probe import probe_duration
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


class MacOSSayTTS(BaseTool):
    name = "macos_say_tts"
    version = "0.1.0"
    tier = ToolTier.VOICE
    capability = "tts"
    provider = "macos_say"
    stability = ToolStability.BETA
    execution_mode = ExecutionMode.SYNC
    determinism = Determinism.DETERMINISTIC
    runtime = ToolRuntime.LOCAL

    dependencies = ["cmd:say", "cmd:ffmpeg"]
    install_instructions = (
        "macOS includes the `say` command by default. Install FFmpeg if conversion "
        "fails: https://ffmpeg.org/download.html"
    )

    capabilities = [
        "text_to_speech",
        "offline_generation",
        "system_voice_selection",
    ]
    supports = {
        "voice_cloning": False,
        "multilingual": True,
        "offline": True,
        "native_audio": True,
    }
    best_for = [
        "no-key local narration on macOS",
        "fast draft voiceovers",
        "privacy-sensitive local-only workflows",
    ]
    not_good_for = [
        "premium expressive narration",
        "voice clone matching",
        "consistent cross-platform voice availability",
    ]

    input_schema = {
        "type": "object",
        "required": ["text"],
        "properties": {
            "text": {"type": "string"},
            "voice": {
                "type": "string",
                "description": "Optional macOS voice name. Omit to use the system default.",
            },
            "rate": {
                "type": "integer",
                "default": 175,
                "minimum": 90,
                "maximum": 260,
                "description": "Speaking rate in words per minute.",
            },
            "output_path": {"type": "string"},
        },
    }

    resource_profile = ResourceProfile(
        cpu_cores=1, ram_mb=128, vram_mb=0, disk_mb=20, network_required=False
    )
    retry_policy = RetryPolicy(max_retries=1, retryable_errors=[])
    idempotency_key_fields = ["text", "voice", "rate"]
    side_effects = ["writes audio file to output_path"]
    user_visible_verification = ["Listen to generated audio for intelligibility and pacing"]

    def get_status(self) -> ToolStatus:
        if shutil.which("say") and shutil.which("ffmpeg"):
            return ToolStatus.AVAILABLE
        return ToolStatus.UNAVAILABLE

    def estimate_cost(self, inputs: dict[str, Any]) -> float:
        return 0.0

    def execute(self, inputs: dict[str, Any]) -> ToolResult:
        if self.get_status() != ToolStatus.AVAILABLE:
            return ToolResult(
                success=False,
                error="macOS local TTS is not available. " + self.install_instructions,
            )

        start = time.time()
        try:
            result = self._generate(inputs)
        except Exception as exc:
            return ToolResult(success=False, error=f"macOS local TTS failed: {exc}")

        result.duration_seconds = round(time.time() - start, 2)
        return result

    def _generate(self, inputs: dict[str, Any]) -> ToolResult:
        text = inputs["text"]
        output_path = Path(inputs.get("output_path", "macos_say_tts.wav"))
        output_path.parent.mkdir(parents=True, exist_ok=True)
        rate = int(inputs.get("rate", 175))
        voice = inputs.get("voice")

        with tempfile.TemporaryDirectory() as tmpdir:
            tmp_aiff = Path(tmpdir) / "say_output.aiff"
            say_cmd = ["say", "-r", str(rate), "-o", str(tmp_aiff)]
            if voice:
                say_cmd.extend(["-v", str(voice)])
            say_cmd.append(text)

            say_proc = subprocess.run(
                say_cmd,
                capture_output=True,
                text=True,
                timeout=180,
            )
            if say_proc.returncode != 0:
                return ToolResult(
                    success=False,
                    error=f"say failed (exit {say_proc.returncode}): {say_proc.stderr}",
                )
            if not tmp_aiff.exists():
                return ToolResult(success=False, error="say output file missing")

            ffmpeg_proc = subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-loglevel",
                    "error",
                    "-i",
                    str(tmp_aiff),
                    "-ar",
                    "48000",
                    "-ac",
                    "1",
                    str(output_path),
                ],
                capture_output=True,
                text=True,
                timeout=120,
            )
            if ffmpeg_proc.returncode != 0:
                return ToolResult(
                    success=False,
                    error=f"ffmpeg conversion failed (exit {ffmpeg_proc.returncode}): {ffmpeg_proc.stderr}",
                )

        audio_duration = probe_duration(output_path)

        return ToolResult(
            success=True,
            data={
                "provider": self.provider,
                "voice": voice or "system_default",
                "rate": rate,
                "format": "wav",
                "text_length": len(text),
                "audio_duration_seconds": round(audio_duration, 2) if audio_duration else None,
                "output": str(output_path),
            },
            artifacts=[str(output_path)],
            model=voice or "system_default",
        )
