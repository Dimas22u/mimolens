import { useEffect, useState } from "react";
import { X, RefreshCcw, Save } from "lucide-react";
import { useSettings } from "../lib/store";
import { api } from "../lib/api";
import type { MetaInfo } from "../lib/types";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function SettingsDialog({ open, onClose }: Props) {
  const { settings, set, reset } = useSettings();
  const [meta, setMeta] = useState<MetaInfo | null>(null);
  const [draft, setDraft] = useState(settings);

  useEffect(() => {
    if (!open) return;
    setDraft(settings);
    api.meta().then(setMeta).catch(() => setMeta(null));
  }, [open, settings]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-lens-900/40 p-4">
      <div className="card w-full max-w-xl p-5">
        <div className="flex items-center justify-between border-b border-lens-100 pb-3">
          <h2 className="text-lg font-semibold">MimoLens · Settings</h2>
          <button className="btn-ghost" onClick={onClose} aria-label="close">
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-sm">
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wide text-lens-600">
              MiMo API key (browser-only)
            </span>
            <input
              type="password"
              className="input mt-1"
              placeholder="sk-..."
              value={draft.apiKey}
              onChange={(e) => setDraft({ ...draft, apiKey: e.target.value })}
            />
            <span className="mt-1 block text-xs text-lens-500">
              Get one at{" "}
              <a
                href="https://platform.xiaomimimo.com/"
                target="_blank"
                rel="noreferrer"
                className="underline"
              >
                platform.xiaomimimo.com
              </a>
              .
            </span>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label>
              <span className="text-xs font-semibold uppercase tracking-wide text-lens-600">
                Base URL
              </span>
              <input
                className="input mt-1"
                value={draft.baseUrl}
                onChange={(e) => setDraft({ ...draft, baseUrl: e.target.value })}
              />
            </label>
            <label>
              <span className="text-xs font-semibold uppercase tracking-wide text-lens-600">
                Vision model
              </span>
              <select
                className="input mt-1"
                value={draft.visionModel}
                onChange={(e) => setDraft({ ...draft, visionModel: e.target.value })}
              >
                {(meta?.vision_models ?? [{ id: draft.visionModel, label: draft.visionModel }]).map(
                  (m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  )
                )}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label>
              <span className="text-xs font-semibold uppercase tracking-wide text-lens-600">
                TTS voice
              </span>
              <select
                className="input mt-1"
                value={draft.ttsVoice}
                onChange={(e) => setDraft({ ...draft, ttsVoice: e.target.value })}
              >
                {(meta?.tts_voices ?? [{ id: draft.ttsVoice, label: draft.ttsVoice }]).map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="text-xs font-semibold uppercase tracking-wide text-lens-600">
                Translate target
              </span>
              <input
                className="input mt-1"
                value={draft.targetLanguage}
                onChange={(e) => setDraft({ ...draft, targetLanguage: e.target.value })}
              />
            </label>
          </div>

          <label className="flex items-center gap-2 rounded-lg border border-lens-200 bg-lens-50 px-3 py-2">
            <input
              type="checkbox"
              checked={draft.forceOcr}
              onChange={(e) => setDraft({ ...draft, forceOcr: e.target.checked })}
            />
            <span>
              Force OCR fallback (skip vision endpoint). Useful if your account does not have
              vision access.
            </span>
          </label>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-lens-100 pt-3">
          <button
            className="btn-ghost"
            onClick={() => {
              reset();
              setDraft({ ...settings });
              onClose();
            }}
          >
            <RefreshCcw className="size-4" /> Reset
          </button>
          <div className="flex gap-2">
            <button className="btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button
              className="btn-primary"
              onClick={() => {
                set(draft);
                onClose();
              }}
            >
              <Save className="size-4" /> Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
