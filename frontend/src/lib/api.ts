import type { AnalysisResult, MetaInfo } from "./types";

const API_BASE = (import.meta.env.VITE_API_BASE ?? "").replace(/\/$/, "");

function url(path: string): string {
  return `${API_BASE}${path}`;
}

export const api = {
  async meta(): Promise<MetaInfo> {
    const res = await fetch(url("/api/meta/info"));
    if (!res.ok) throw new Error(`meta failed: ${res.status}`);
    return res.json();
  },

  async health(): Promise<{ ok: boolean }> {
    const res = await fetch(url("/healthz"));
    return res.json();
  },

  async analyze(body: {
    image: File;
    mode: string;
    question?: string;
    targetLanguage?: string;
    apiKey?: string;
    baseUrl?: string;
    visionModel?: string;
    textModel?: string;
    forceOcr?: boolean;
  }): Promise<AnalysisResult> {
    const fd = new FormData();
    fd.append("image", body.image);
    fd.append("mode", body.mode);
    if (body.question) fd.append("question", body.question);
    if (body.targetLanguage) fd.append("target_language", body.targetLanguage);
    if (body.apiKey) fd.append("api_key", body.apiKey);
    if (body.baseUrl) fd.append("base_url", body.baseUrl);
    if (body.visionModel) fd.append("vision_model", body.visionModel);
    if (body.textModel) fd.append("text_model", body.textModel);
    if (body.forceOcr !== undefined) fd.append("force_ocr", body.forceOcr ? "true" : "false");
    const res = await fetch(url("/api/vision/analyze"), { method: "POST", body: fd });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`analyze failed (${res.status}): ${text}`);
    }
    return res.json();
  },

  async tts(body: {
    text: string;
    voice?: string;
    model?: string;
    apiKey?: string;
    baseUrl?: string;
  }): Promise<Blob> {
    const res = await fetch(url("/api/tts"), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        text: body.text,
        voice: body.voice,
        model: body.model,
        api_key: body.apiKey,
        base_url: body.baseUrl,
      }),
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`tts failed (${res.status}): ${text}`);
    }
    return res.blob();
  },
};
