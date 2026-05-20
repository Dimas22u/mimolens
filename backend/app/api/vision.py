"""POST /api/vision/analyze — multimodal analysis with OCR fallback."""

from __future__ import annotations

import base64
from typing import Literal

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from pydantic import BaseModel

from ..config import settings
from ..mimo import build_client, call_chat
from ..ocr import extract_text
from ..prompts import system_prompt, text_fallback_prompt, vision_user_content

router = APIRouter(prefix="/api/vision", tags=["vision"])


class AnalysisResponse(BaseModel):
    mode: str
    pipeline: Literal["vision", "ocr-fallback"]
    model: str
    ocr_text: str | None
    answer: str
    image_bytes: int
    notice: str | None = None


def _detect_mime(image_bytes: bytes, fallback: str | None) -> str:
    if image_bytes.startswith(b"\xff\xd8"):
        return "image/jpeg"
    if image_bytes.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if image_bytes.startswith(b"GIF8"):
        return "image/gif"
    if image_bytes.startswith(b"RIFF") and image_bytes[8:12] == b"WEBP":
        return "image/webp"
    return fallback or "application/octet-stream"


@router.post("/analyze", response_model=AnalysisResponse)
async def analyze(
    image: UploadFile = File(...),
    mode: str = Form("general"),
    question: str | None = Form(None),
    target_language: str | None = Form(None),
    api_key: str | None = Form(None),
    base_url: str | None = Form(None),
    vision_model: str | None = Form(None),
    text_model: str | None = Form(None),
    force_ocr: bool = Form(False),
) -> AnalysisResponse:
    raw = await image.read()
    if not raw:
        raise HTTPException(status_code=400, detail="empty image upload")
    if len(raw) > settings.max_image_bytes:
        raise HTTPException(status_code=413, detail="image exceeds 8 MB cap")
    if question and len(question) > settings.max_question_chars:
        raise HTTPException(status_code=413, detail="question too long")

    mime = _detect_mime(raw, image.content_type)
    if not mime.startswith("image/"):
        raise HTTPException(status_code=400, detail="uploaded file is not an image")

    client = build_client(api_key=api_key, base_url=base_url)
    chosen_vision = vision_model or settings.vision_model
    chosen_text = text_model or settings.text_model
    sys = system_prompt(mode)
    use_fallback = bool(force_ocr) or settings.force_ocr

    pipeline: Literal["vision", "ocr-fallback"] = "vision"
    answer = ""
    ocr_text: str | None = None
    notice: str | None = None

    if not use_fallback:
        b64 = base64.b64encode(raw).decode("ascii")
        data_url = f"data:{mime};base64,{b64}"
        messages = [
            {"role": "system", "content": sys},
            {
                "role": "user",
                "content": vision_user_content(
                    image_data_url=data_url,
                    question=question,
                    target_language=target_language,
                ),
            },
        ]
        try:
            answer = call_chat(
                client=client,
                model=chosen_vision,
                messages=messages,
                temperature=0.3,
                max_tokens=900,
            )
        except Exception as exc:  # noqa: BLE001
            use_fallback = True
            notice = (
                f"Vision model `{chosen_vision}` could not handle this image "
                f"({exc.__class__.__name__}). Falling back to OCR + `{chosen_text}`."
            )

    if use_fallback:
        pipeline = "ocr-fallback"
        try:
            ocr_text = extract_text(raw)
        except Exception as exc:  # noqa: BLE001
            raise HTTPException(
                status_code=500,
                detail=f"OCR fallback failed: {exc}",
            ) from exc
        messages = [
            {"role": "system", "content": sys},
            {
                "role": "user",
                "content": text_fallback_prompt(
                    ocr_text=ocr_text,
                    question=question,
                    target_language=target_language,
                ),
            },
        ]
        try:
            answer = call_chat(
                client=client,
                model=chosen_text,
                messages=messages,
                temperature=0.3,
                max_tokens=900,
            )
        except Exception as exc:  # noqa: BLE001
            raise HTTPException(status_code=502, detail=f"MiMo call failed: {exc}") from exc

    return AnalysisResponse(
        mode=mode,
        pipeline=pipeline,
        model=chosen_text if pipeline == "ocr-fallback" else chosen_vision,
        ocr_text=ocr_text,
        answer=answer,
        image_bytes=len(raw),
        notice=notice,
    )
