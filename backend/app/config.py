"""Runtime configuration + model registry for MimoLens."""

from __future__ import annotations

import os
from dataclasses import dataclass

from dotenv import load_dotenv

load_dotenv()


@dataclass(frozen=True)
class Settings:
    mimo_api_key: str = os.getenv("MIMO_API_KEY", "")
    mimo_base_url: str = os.getenv("MIMO_BASE_URL", "https://api.xiaomimimo.com/v1")
    vision_model: str = os.getenv("MIMO_VISION_MODEL", "mimo-v2-pro-vision")
    text_model: str = os.getenv("MIMO_TEXT_MODEL", "mimo-v2.5-pro")
    tts_model: str = os.getenv("MIMO_TTS_MODEL", "mimo-v2-tts")
    tts_voice: str = os.getenv("MIMO_TTS_VOICE", "alloy")
    force_ocr: bool = os.getenv("MIMOLENS_FORCE_OCR", "false").lower() in {"1", "true", "yes"}

    max_image_bytes: int = 8 * 1024 * 1024
    max_question_chars: int = 1_500
    max_tts_chars: int = 4_000


settings = Settings()

VISION_MODELS: tuple[tuple[str, str], ...] = (
    ("mimo-v2-pro-vision", "MiMo v2 Pro Vision — multimodal flagship"),
    ("mimo-v2.5-pro", "MiMo v2.5 Pro — text-only (used with OCR fallback)"),
    ("mimo-v2-flash", "MiMo v2 Flash — fast, lower-cost"),
)

TTS_VOICES: tuple[tuple[str, str], ...] = (
    ("alloy", "Alloy — warm, conversational"),
    ("nova", "Nova — bright, energetic"),
    ("sage", "Sage — calm, instructional"),
    ("ember", "Ember — narrative, story-time"),
)

ANALYSIS_MODES: tuple[tuple[str, str], ...] = (
    ("general", "General — describe what's in the picture and answer questions."),
    ("study", "Study buddy — explain the concept, define terms, give an example."),
    ("travel", "Travel guide — landmark / artwork / signage context."),
    ("accessibility", "Accessibility — read everything aloud, no jargon."),
    ("receipt", "Receipt / document — extract structured fields, total, taxes."),
    ("diy", "DIY / repair — identify object, diagnose issue, suggest fix steps."),
    ("translate", "Translate — render visible text into the target language."),
)
