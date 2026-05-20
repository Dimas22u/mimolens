import { create } from "zustand";
import { persist } from "zustand/middleware";

interface Settings {
  apiKey: string;
  baseUrl: string;
  visionModel: string;
  textModel: string;
  ttsVoice: string;
  forceOcr: boolean;
  defaultMode: string;
  targetLanguage: string;
}

interface SettingsStore {
  settings: Settings;
  set: (patch: Partial<Settings>) => void;
  reset: () => void;
}

const DEFAULTS: Settings = {
  apiKey: "",
  baseUrl: "https://api.xiaomimimo.com/v1",
  visionModel: "mimo-v2-pro-vision",
  textModel: "mimo-v2.5-pro",
  ttsVoice: "alloy",
  forceOcr: false,
  defaultMode: "general",
  targetLanguage: "English",
};

export const useSettings = create<SettingsStore>()(
  persist(
    (set) => ({
      settings: DEFAULTS,
      set: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      reset: () => set({ settings: DEFAULTS }),
    }),
    { name: "mimolens.settings" }
  )
);
