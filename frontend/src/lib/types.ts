export interface ModeInfo {
  id: string;
  label: string;
}

export interface ModelInfo {
  id: string;
  label: string;
}

export interface VoiceInfo {
  id: string;
  label: string;
}

export interface MetaInfo {
  vision_models: ModelInfo[];
  tts_voices: VoiceInfo[];
  modes: ModeInfo[];
  defaults: {
    vision_model: string;
    text_model: string;
    tts_model: string;
    tts_voice: string;
    force_ocr: boolean;
  };
  limits: {
    max_image_bytes: number;
    max_question_chars: number;
    max_tts_chars: number;
  };
}

export interface AnalysisResult {
  mode: string;
  pipeline: "vision" | "ocr-fallback";
  model: string;
  ocr_text: string | null;
  answer: string;
  image_bytes: number;
  notice: string | null;
}
