import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Volume2, Loader2 } from "lucide-react";
import { api } from "../lib/api";
import { useSettings } from "../lib/store";
import type { AnalysisResult } from "../lib/types";

interface Props {
  result: AnalysisResult | null;
  pending: boolean;
  error: string | null;
}

export function ResultPanel({ result, pending, error }: Props) {
  const { settings } = useSettings();
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioErr, setAudioErr] = useState<string | null>(null);
  const [reading, setReading] = useState(false);

  async function narrate() {
    if (!result?.answer) return;
    setReading(true);
    setAudioErr(null);
    setAudioUrl(null);
    try {
      const blob = await api.tts({
        text: result.answer.slice(0, 4000),
        voice: settings.ttsVoice,
        apiKey: settings.apiKey || undefined,
        baseUrl: settings.baseUrl || undefined,
      });
      setAudioUrl(URL.createObjectURL(blob));
    } catch (exc) {
      setAudioErr(exc instanceof Error ? exc.message : String(exc));
    } finally {
      setReading(false);
    }
  }

  if (pending) {
    return (
      <div className="card flex h-64 items-center justify-center text-lens-500">
        <Loader2 className="mr-2 size-5 animate-spin" /> MiMo is looking at your image…
      </div>
    );
  }

  if (error) {
    return (
      <div className="card border-red-300 bg-red-50 p-4 text-sm text-red-800">
        <p className="font-semibold">Something went wrong.</p>
        <p className="mt-1 break-words">{error}</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="card flex h-64 flex-col items-center justify-center gap-2 text-sm text-lens-500">
        <p className="font-semibold">No analysis yet.</p>
        <p>Drop a photo, pick a mode, optionally type a question, and click Analyse.</p>
      </div>
    );
  }

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between border-b border-lens-100 pb-3 text-xs text-lens-600">
        <div className="flex items-center gap-2">
          <span className="pill">{result.mode}</span>
          <span className="pill">{result.pipeline}</span>
          <span className="pill">{result.model}</span>
        </div>
        <button className="btn-outline" onClick={narrate} disabled={reading}>
          {reading ? <Loader2 className="size-4 animate-spin" /> : <Volume2 className="size-4" />}
          {reading ? "Synthesising…" : "Read aloud"}
        </button>
      </div>

      {result.notice && (
        <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          {result.notice}
        </div>
      )}

      <div className="markdown-body mt-4">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{result.answer}</ReactMarkdown>
      </div>

      {result.ocr_text !== null && (
        <details className="mt-4 rounded-lg border border-lens-200 bg-lens-50 p-3 text-xs">
          <summary className="cursor-pointer font-semibold text-lens-700">Raw OCR text</summary>
          <pre className="mt-2 whitespace-pre-wrap break-words font-mono">{result.ocr_text}</pre>
        </details>
      )}

      {audioErr && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
          {audioErr}
        </div>
      )}
      {audioUrl && (
        <audio controls src={audioUrl} className="mt-4 w-full" />
      )}
    </div>
  );
}
