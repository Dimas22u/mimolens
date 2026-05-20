"""Thin wrapper around the OpenAI SDK pointed at MiMo."""

from __future__ import annotations

from typing import Any

from openai import OpenAI

from .config import settings


def build_client(api_key: str | None = None, base_url: str | None = None) -> OpenAI:
    key = (api_key or settings.mimo_api_key or "").strip()
    if not key:
        raise PermissionError(
            "MiMo API key missing — paste it in the Settings dialog (BYOK) or set MIMO_API_KEY."
        )
    return OpenAI(api_key=key, base_url=(base_url or settings.mimo_base_url).rstrip("/"))


def call_chat(
    *,
    client: OpenAI,
    model: str,
    messages: list[dict[str, Any]],
    temperature: float = 0.4,
    max_tokens: int | None = None,
) -> str:
    kwargs: dict[str, Any] = {
        "model": model,
        "messages": messages,
        "temperature": temperature,
    }
    if max_tokens is not None:
        kwargs["max_tokens"] = max_tokens
    resp = client.chat.completions.create(**kwargs)
    choice = resp.choices[0].message.content or ""
    return choice.strip()
