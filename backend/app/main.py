"""FastAPI entry point for MimoLens."""

from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api import meta, tts, vision
from .config import settings

app = FastAPI(
    title="MimoLens",
    description="Multimodal vision companion powered by Xiaomi MiMo (BYOK).",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(meta.router)
app.include_router(vision.router)
app.include_router(tts.router)


@app.get("/healthz")
def healthz() -> dict:
    return {
        "ok": True,
        "vision_model": settings.vision_model,
        "text_model": settings.text_model,
        "tts_model": settings.tts_model,
    }
