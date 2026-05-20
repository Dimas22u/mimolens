"""Metadata endpoints — exposes models, voices, and analysis modes to the UI."""

from __future__ import annotations

from fastapi import APIRouter

from ..config import ANALYSIS_MODES, TTS_VOICES, VISION_MODELS, settings

router = APIRouter(prefix="/api/meta", tags=["meta"])


@router.get("/info")
def info() -> dict:
    return {
        "vision_models": [{"id": m, "label": label} for m, label in VISION_MODELS],
        "tts_voices": [{"id": v, "label": label} for v, label in TTS_VOICES],
        "modes": [{"id": m, "label": label} for m, label in ANALYSIS_MODES],
        "defaults": {
            "vision_model": settings.vision_model,
            "text_model": settings.text_model,
            "tts_model": settings.tts_model,
            "tts_voice": settings.tts_voice,
            "force_ocr": settings.force_ocr,
        },
        "limits": {
            "max_image_bytes": settings.max_image_bytes,
            "max_question_chars": settings.max_question_chars,
            "max_tts_chars": settings.max_tts_chars,
        },
    }
