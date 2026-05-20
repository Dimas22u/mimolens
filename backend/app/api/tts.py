"""POST /api/tts — synthesize speech via mimo-v2-tts (audio/mpeg)."""

from __future__ import annotations

from fastapi import APIRouter, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel

from ..config import settings
from ..mimo import build_client

router = APIRouter(prefix="/api/tts", tags=["tts"])


class TtsRequest(BaseModel):
    text: str
    voice: str | None = None
    model: str | None = None
    api_key: str | None = None
    base_url: str | None = None


@router.post("")
def tts(req: TtsRequest) -> Response:
    if not req.text or not req.text.strip():
        raise HTTPException(status_code=400, detail="empty text")
    if len(req.text) > settings.max_tts_chars:
        raise HTTPException(status_code=413, detail="text exceeds TTS cap")
    client = build_client(api_key=req.api_key, base_url=req.base_url)
    try:
        result = client.audio.speech.create(
            model=req.model or settings.tts_model,
            voice=req.voice or settings.tts_voice,
            input=req.text,
        )
        audio_bytes = result.read() if hasattr(result, "read") else result.content  # type: ignore[attr-defined]
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=502, detail=f"TTS failed: {exc}") from exc
    return Response(content=audio_bytes, media_type="audio/mpeg")
