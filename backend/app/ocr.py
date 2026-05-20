"""Tesseract-based OCR fallback used when the vision endpoint is unavailable."""

from __future__ import annotations

import io

from PIL import Image, UnidentifiedImageError


def extract_text(image_bytes: bytes) -> str:
    try:
        img = Image.open(io.BytesIO(image_bytes))
    except UnidentifiedImageError as exc:
        raise ValueError("uploaded file is not a recognisable image") from exc

    img = img.convert("RGB")
    # Lazy import so the rest of the API still loads if tesseract is missing.
    try:
        import pytesseract
    except ImportError as exc:  # pragma: no cover
        raise RuntimeError("pytesseract not installed") from exc

    try:
        text = pytesseract.image_to_string(img)
    except pytesseract.TesseractNotFoundError as exc:  # pragma: no cover
        raise RuntimeError(
            "tesseract binary not installed on this host — install it or provide a vision model"
        ) from exc

    return (text or "").strip()
