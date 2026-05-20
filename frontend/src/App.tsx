import { useEffect, useMemo, useState } from "react";
import { Eye, Sparkles, Settings as SettingsIcon, Github } from "lucide-react";
import { api } from "./lib/api";
import { useSettings } from "./lib/store";
import { PhotoDrop } from "./components/PhotoDrop";
import { ResultPanel } from "./components/ResultPanel";
import { SettingsDialog } from "./components/SettingsDialog";
import type { AnalysisResult, MetaInfo } from "./lib/types";

const DEFAULT_MODES: { id: string; label: string }[] = [
  { id: "general", label: "General — describe what's in the picture and answer questions." },
  { id: "study", label: "Study buddy — explain the concept, define terms, give an example." },
  { id: "travel", label: "Travel guide — landmark / artwork / signage context." },
  { id: "accessibility", label: "Accessibility — read everything aloud, no jargon." },
  { id: "receipt", label: "Receipt / document — extract structured fields, total, taxes." },
  { id: "diy", label: "DIY / repair — identify object, diagnose issue, suggest fix steps." },
  { id: "translate", label: "Translate — render visible text into the target language." },
];

export default function App() {
  const { settings } = useSettings();
  const [meta, setMeta] = useState<MetaInfo | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [mode, setMode] = useState(settings.defaultMode);
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.meta().then(setMeta).catch(() => setMeta(null));
  }, []);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const modes = useMemo(() => meta?.modes ?? DEFAULT_MODES, [meta]);

  async function analyse() {
    if (!file) {
      setError("Drop a photo first.");
      return;
    }
    if (!settings.apiKey) {
      setError("Paste your MiMo API key in Settings before analysing.");
      setShowSettings(true);
      return;
    }
    setPending(true);
    setError(null);
    setResult(null);
    try {
      const r = await api.analyze({
        image: file,
        mode,
        question: question || undefined,
        targetLanguage: mode === "translate" ? settings.targetLanguage : undefined,
        apiKey: settings.apiKey,
        baseUrl: settings.baseUrl,
        visionModel: settings.visionModel,
        textModel: settings.textModel,
        forceOcr: settings.forceOcr,
      });
      setResult(r);
    } catch (exc) {
      setError(exc instanceof Error ? exc.message : String(exc));
    } finally {
      setPending(false);
    }
  }

  function onClipboardPaste(e: React.ClipboardEvent) {
    const item = Array.from(e.clipboardData.items).find((i) => i.type.startsWith("image/"));
    if (item) {
      const pasted = item.getAsFile();
      if (pasted) setFile(pasted);
    }
  }

  return (
    <div className="flex min-h-screen flex-col" onPaste={onClipboardPaste}>
      <header className="border-b border-lens-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <Eye className="size-6 text-lens-700" />
            <div>
              <h1 className="text-lg font-semibold">MimoLens</h1>
              <p className="text-xs text-lens-500">
                Drop any photo · MiMo describes, analyses, translates, narrates.
              </p>
            </div>
            <span className="pill ml-3">
              <Sparkles className="size-3" /> Powered by Xiaomi MiMo
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <a
              href="https://github.com/Dimas22u/mimolens"
              target="_blank"
              rel="noreferrer"
              className="btn-ghost"
            >
              <Github className="size-4" /> Source
            </a>
            <a
              href="https://platform.xiaomimimo.com/"
              target="_blank"
              rel="noreferrer"
              className="btn-ghost"
            >
              MiMo Platform
            </a>
            <button className="btn-outline" onClick={() => setShowSettings(true)}>
              <SettingsIcon className="size-4" /> Settings
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-6 px-6 py-8 lg:grid-cols-2">
        <section className="space-y-4">
          <PhotoDrop onFile={setFile} previewUrl={previewUrl} disabled={pending} />

          <div className="card p-4">
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wide text-lens-600">
                Analysis mode
              </span>
              <select
                className="input mt-1"
                value={mode}
                onChange={(e) => setMode(e.target.value)}
              >
                {modes.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="mt-3 block">
              <span className="text-xs font-semibold uppercase tracking-wide text-lens-600">
                Optional question
              </span>
              <textarea
                className="input mt-1 h-20 resize-y"
                placeholder="e.g. What does the highlighted note say? Or — explain the diagram on the right."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
            </label>

            <button
              className="btn-primary mt-3 w-full"
              onClick={analyse}
              disabled={pending || !file}
            >
              <Sparkles className="size-4" />
              {pending ? "Analysing…" : "Analyse with MiMo"}
            </button>

            <p className="mt-2 text-xs text-lens-500">
              Tip: you can also paste an image straight from your clipboard (⌘/Ctrl+V).
            </p>
          </div>
        </section>

        <section>
          <ResultPanel result={result} pending={pending} error={error} />
        </section>
      </main>

      <footer className="border-t border-lens-200 bg-white py-3 text-center text-xs text-lens-500">
        MimoLens · open-source · MIT · built for the{" "}
        <a
          className="underline"
          href="https://100t.xiaomimimo.com/"
          target="_blank"
          rel="noreferrer"
        >
          MiMo 100T Creator Incentive program
        </a>
      </footer>

      <SettingsDialog open={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
}
