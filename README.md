# MimoLens

> **Drop any photo · MiMo describes, analyses, translates, narrates.**
> Open-source multimodal vision companion for everyday people, powered by [Xiaomi MiMo](https://platform.xiaomimimo.com/).

MimoLens is a small, polished, self-hostable web app that turns the camera roll
into a conversation. Drop a textbook page, a landmark, a receipt, a foreign-
language sign, or a broken appliance, pick a mode, and MimoLens explains it in
plain language — and reads the answer back to you with `mimo-v2-tts`.

It is the second of five reference projects in the **MimoCoder / MimoNovel /
MimoLens / MimoSchool / MimoDesk** portfolio built for the
[MiMo 100T Creator Incentive program](https://100t.xiaomimimo.com/).

---

## Why MimoLens

- **One product, two MiMo capabilities.** Multimodal vision (or vision-via-OCR
  fallback) for understanding + `mimo-v2-tts` for narration — a complete
  perception-to-speech loop.
- **Seven curated modes** for the situations people actually photograph:
  *general*, *study buddy*, *travel guide*, *accessibility read-aloud*,
  *receipt / document extraction*, *DIY repair*, *translate*.
- **Graceful degradation.** If the configured vision endpoint refuses an image
  (model not enabled on the key, content policy, etc.) MimoLens automatically
  falls back to **Tesseract OCR + MiMo text reasoning**. The user always gets
  an answer.
- **Bring-your-own-key (BYOK).** Your MiMo key lives in `localStorage` and is
  forwarded per request. The backend never logs or persists it.
- **Open-source, MIT-licensed.** Clone, deploy, fork, rebrand.

---

## Quickstart (< 5 minutes)

```bash
git clone https://github.com/Dimas22u/mimolens.git
cd mimolens

# Terminal 1 — backend
cd backend
poetry install
poetry run uvicorn app.main:app --reload --port 8002

# Terminal 2 — frontend
cd frontend
npm install
npm run dev
```

Visit <http://localhost:5175>, click **Settings**, paste your MiMo API key
from <https://platform.xiaomimimo.com/>, then drop a photo and click
**Analyse with MiMo**.

> Vision-mode tip: if your MiMo plan does not yet have a vision endpoint, tick
> **Force OCR fallback** in Settings. MimoLens will run Tesseract locally and
> hand the extracted text to `mimo-v2.5-pro` — the experience degrades, but the
> app still works.

---

## Architecture

```
┌────────────────────────────────────────┐
│  Browser (Vite + React + Tailwind)     │
│  Drop / paste photo → multipart upload │
└──────────┬─────────────────────────────┘
           │  multipart/form-data
           ▼
┌────────────────────────────────────────┐
│  FastAPI backend (port 8002)           │
│  /api/vision/analyze                   │
│  /api/tts                              │
│  /api/meta/info                        │
└──────────┬─────────────────────────────┘
           │
           ├── try vision: OpenAI SDK → MiMo (base64 image_url)
           │
           └── on failure or "Force OCR":
                Tesseract OCR → MiMo text completion
```

The backend talks to MiMo through the **official OpenAI Python SDK** — only
`base_url` and `api_key` differ from a vanilla OpenAI integration. Streaming
isn't required for the analyse path because answers are typically short, but
TTS responses stream as `audio/mpeg` for instant playback.

---

## Modes

| Mode            | System prompt highlights                                          |
| --------------- | ----------------------------------------------------------------- |
| `general`       | Plain-language description + answers the user's question.         |
| `study`         | Identify topic, define terms, give a worked example.              |
| `travel`        | Landmark / artwork / signage explained with a fun fact.           |
| `accessibility` | Read every piece of text aloud in reading order.                  |
| `receipt`       | Structured markdown table + subtotal / tax / tip / total.         |
| `diy`           | Diagnose visible issue, give a safe numbered repair plan.         |
| `translate`     | Transcribe visible text and translate into the target language.   |

---

## API

```http
POST /api/vision/analyze     multipart/form-data
POST /api/tts                application/json
GET  /api/meta/info          → models · voices · modes · limits
GET  /healthz                → {"ok": true}
```

See [`backend/app/api`](backend/app/api/) for full request / response models.

---

## Security & limits

- 8 MB max image upload
- 1 500-char question cap
- 4 000-char TTS cap
- OCR fallback runs locally (no image leaves the host except to MiMo)
- The API key is never written to disk

---

## License

MIT — see [LICENSE](LICENSE).
