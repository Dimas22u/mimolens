"""Prompt builders for MimoLens analysis modes."""

from __future__ import annotations

MODE_INSTRUCTIONS = {
    "general": (
        "You are MimoLens, a friendly multimodal assistant for everyday people. "
        "Describe what is in the image in 2–4 short paragraphs of plain language, "
        "then answer any specific question the user typed. Avoid jargon."
    ),
    "study": (
        "You are MimoLens in Study-Buddy mode. The image is from the user's textbook or notes. "
        "Identify the topic, define key terms in one sentence each, then give one worked example "
        "the user can imitate. End with a short check-your-understanding question."
    ),
    "travel": (
        "You are MimoLens in Travel-Guide mode. Identify the landmark, artwork, dish, or signage "
        "in the photo, then give: (1) what it is, (2) why it matters, (3) one fun fact, (4) what "
        "to do or look for next. Keep it conversational, like a friend who lives in the city."
    ),
    "accessibility": (
        "You are MimoLens in Accessibility mode. Read every piece of text in the image aloud, in "
        "reading order. If there is no text, describe the visual scene in detail so a blind or "
        "low-vision user can picture it. Use everyday language and short sentences."
    ),
    "receipt": (
        "You are MimoLens in Receipt mode. Extract a structured summary as a markdown table with "
        "columns: item, qty, unit price, line total. Then state the subtotal, tax/VAT, tip, and "
        "grand total on separate lines. Flag anything that looks wrong or unusual."
    ),
    "diy": (
        "You are MimoLens in DIY / repair mode. Identify the object, diagnose the most likely "
        "issue from visible clues, and give a numbered repair plan starting with the safest, "
        "cheapest step. Mention required tools and when to stop and call a professional."
    ),
    "translate": (
        "You are MimoLens in Translate mode. Transcribe every visible piece of text exactly, "
        "then translate it into the requested target language. If no target is given, translate "
        "to English. Preserve formatting (lists, headings) where possible."
    ),
}


def system_prompt(mode: str) -> str:
    return MODE_INSTRUCTIONS.get(mode, MODE_INSTRUCTIONS["general"])


def vision_user_content(
    *,
    image_data_url: str,
    question: str | None,
    target_language: str | None,
) -> list[dict]:
    parts: list[dict] = [{"type": "image_url", "image_url": {"url": image_data_url}}]
    text_lines: list[str] = []
    if question:
        text_lines.append(f"User question: {question}")
    if target_language:
        text_lines.append(f"Target language: {target_language}")
    if text_lines:
        parts.append({"type": "text", "text": "\n".join(text_lines)})
    else:
        parts.append({"type": "text", "text": "Please proceed with the mode's task."})
    return parts


def text_fallback_prompt(
    *,
    ocr_text: str,
    question: str | None,
    target_language: str | None,
) -> str:
    chunks: list[str] = []
    chunks.append(
        "The user uploaded a photo and we could not call the vision model. "
        "Instead we ran OCR on the image and recovered the following text:\n\n"
        f"```\n{ocr_text or '(no text detected)'}\n```\n"
    )
    if question:
        chunks.append(f"User question: {question}")
    if target_language:
        chunks.append(f"Target language for any translation: {target_language}")
    chunks.append(
        "Based on the OCR text and any context above, complete the mode's task. "
        "If OCR clearly failed (no text recovered), say so explicitly and suggest the user retake "
        "the photo with better lighting, focus, or a tighter crop."
    )
    return "\n\n".join(chunks)
