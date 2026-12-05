// ============================================================
// BAATCHIT — Hybrid Translation Types & BCP-47 Normalization
// ============================================================

import type { TranslationStatus } from "@/types";
import { LANGUAGES } from "@/data/languages";

export type TranslationProviderId =
  | "chrome-translator"
  | "cloud-google"
  | "cloud-azure"
  | "cloud-libretranslate"
  | "none";

export interface TranslationResult {
  originalText: string;
  originalLanguage: string;
  translatedText: string | null;
  translatedLanguage: string;
  translationStatus: TranslationStatus;
  translationProvider: TranslationProviderId;
  translatedAt?: string;
  latencyMs?: number;
  error?: string;
}

export interface LanguageDetectionResult {
  language: string | null;
  confidence: number;
  provider: "chrome-language-detector" | "cloud" | "hint" | "none";
}

export type BrowserPairAvailability =
  | "available"
  | "downloadable"
  | "downloading"
  | "unavailable"
  | "unsupported";

export interface CloudTranslateInput {
  text: string;
  sourceLanguage?: string;
  targetLanguage: string;
}

export interface CloudTranslateOutput {
  translatedText: string | null;
  detectedSourceLanguage?: string;
  translationStatus: TranslationStatus;
  translationProvider: TranslationProviderId;
  translatedAt?: string;
  latencyMs?: number;
  error?: string;
}

export interface CloudTranslationProvider {
  readonly id: TranslationProviderId;
  isConfigured(): boolean;
  translate(input: CloudTranslateInput): Promise<CloudTranslateOutput>;
  detectLanguage?(text: string): Promise<{ language: string | null; confidence: number }>;
}

const ALIAS_MAP: Record<string, string> = {
  hindi: "hi",
  english: "en",
  punjabi: "pa",
  marathi: "mr",
  gujarati: "gu",
  bengali: "bn",
  tamil: "ta",
  telugu: "te",
  kannada: "kn",
  malayalam: "ml",
  urdu: "ur",
  odia: "or",
  oriya: "or",
  assamese: "as",
  kashmiri: "ks",
  konkani: "kok",
  nepali: "ne",
  manipuri: "mni",
};

export const SUPPORTED_BCP47_CODES = new Set(LANGUAGES.map((l) => l.code));

/**
 * Normalize a language name, regional tag (e.g. "hi-IN"), or code into a clean BCP-47 code.
 */
export function normalizeLanguageCode(input?: string | null): string {
  if (!input) return "";
  const trimmed = input.trim().toLowerCase();
  if (!trimmed || trimmed === "auto" || trimmed === "unknown") return "";

  if (ALIAS_MAP[trimmed]) {
    return ALIAS_MAP[trimmed];
  }

  // Strip regional subtags like "hi-IN" or "en-US" -> "hi" / "en"
  const base = trimmed.split(/[-_]/)[0];
  if (ALIAS_MAP[base]) {
    return ALIAS_MAP[base];
  }
  if (/^[a-z]{2,3}$/.test(base)) {
    return base;
  }

  const found = LANGUAGES.find(
    (l) => l.code.toLowerCase() === trimmed || l.name.toLowerCase() === trimmed
  );
  return found ? found.code : trimmed;
}

/**
 * Convert a BCP-47 language code or name into a readable display label.
 */
export function getLanguageLabel(codeOrName?: string | null): string {
  if (!codeOrName) return "Unknown";
  const code = normalizeLanguageCode(codeOrName);
  const found = LANGUAGES.find((l) => l.code === code);
  return found ? found.name : codeOrName;
}

