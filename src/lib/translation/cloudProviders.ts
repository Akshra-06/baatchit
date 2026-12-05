// ============================================================
// BAATCHIT — Server-Side Cloud Machine-Translation Providers
// Reads credentials strictly from server-side env variables.
// Never sends PII and never fakes translations on failure.
// ============================================================

import type {
  CloudTranslateInput,
  CloudTranslateOutput,
  CloudTranslationProvider,
} from "./types";
import { normalizeLanguageCode } from "./types";

const PROVIDER_TIMEOUT_MS = 8000;

class GoogleCloudTranslateProvider implements CloudTranslationProvider {
  readonly id = "cloud-google" as const;

  private getApiKey(): string {
    return process.env.GOOGLE_TRANSLATE_API_KEY || "";
  }

  isConfigured(): boolean {
    return Boolean(this.getApiKey());
  }

  async detectLanguage(text: string): Promise<{ language: string | null; confidence: number }> {
    const apiKey = this.getApiKey();
    if (!apiKey) return { language: null, confidence: 0 };

    const res = await fetch(
      `https://translation.googleapis.com/language/translate/v2/detect?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q: text }),
        signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
      }
    );
    if (!res.ok) return { language: null, confidence: 0 };
    const data = await res.json();
    const det = data?.data?.detections?.[0]?.[0];
    return {
      language: det?.language ? normalizeLanguageCode(det.language) : null,
      confidence: typeof det?.confidence === "number" ? det.confidence : 0,
    };
  }

  async translate(input: CloudTranslateInput): Promise<CloudTranslateOutput> {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      return {
        translatedText: null,
        translationStatus: "unavailable",
        translationProvider: "none",
        error: "GOOGLE_TRANSLATE_API_KEY is not configured.",
      };
    }

    const start = performance.now();
    const body: Record<string, string> = {
      q: input.text,
      target: input.targetLanguage,
      format: "text",
    };
    if (input.sourceLanguage) {
      body.source = input.sourceLanguage;
    }

    const res = await fetch(
      `https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
      }
    );

    if (!res.ok) {
      return {
        translatedText: null,
        translationStatus: "unavailable",
        translationProvider: this.id,
        error: `Google Translate error (${res.status})`,
      };
    }

    const data = await res.json();
    const entry = data?.data?.translations?.[0];
    const translated = entry?.translatedText?.trim() || null;
    const detected = entry?.detectedSourceLanguage
      ? normalizeLanguageCode(entry.detectedSourceLanguage)
      : input.sourceLanguage;

    if (!translated || translated === input.text.trim()) {
      return {
        translatedText: null,
        detectedSourceLanguage: detected,
        translationStatus: "unavailable",
        translationProvider: this.id,
        error: "Provider did not produce a distinct translation.",
      };
    }

    return {
      translatedText: translated,
      detectedSourceLanguage: detected,
      translationStatus: "completed",
      translationProvider: this.id,
      translatedAt: new Date().toISOString(),
      latencyMs: Math.round(performance.now() - start),
    };
  }
}

class AzureTranslatorProvider implements CloudTranslationProvider {
  readonly id = "cloud-azure" as const;

  private getConfig() {
    return {
      key: process.env.AZURE_TRANSLATOR_KEY || "",
      region: process.env.AZURE_TRANSLATOR_REGION || "",
      endpoint:
        process.env.AZURE_TRANSLATOR_ENDPOINT ||
        "https://api.cognitive.microsofttranslator.com",
    };
  }

  isConfigured(): boolean {
    const { key } = this.getConfig();
    return Boolean(key);
  }

  async translate(input: CloudTranslateInput): Promise<CloudTranslateOutput> {
    const { key, region, endpoint } = this.getConfig();
    if (!key) {
      return {
        translatedText: null,
        translationStatus: "unavailable",
        translationProvider: "none",
        error: "AZURE_TRANSLATOR_KEY is not configured.",
      };
    }

    const start = performance.now();
    const params = new URLSearchParams({
      "api-version": "3.0",
      to: input.targetLanguage,
    });
    if (input.sourceLanguage) {
      params.set("from", input.sourceLanguage);
    }

    const headers: Record<string, string> = {
      "Ocp-Apim-Subscription-Key": key,
      "Content-Type": "application/json",
    };
    if (region) {
      headers["Ocp-Apim-Subscription-Region"] = region;
    }

    const res = await fetch(`${endpoint}/translate?${params.toString()}`, {
      method: "POST",
      headers,
      body: JSON.stringify([{ text: input.text }]),
      signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
    });

    if (!res.ok) {
      return {
        translatedText: null,
        translationStatus: "unavailable",
        translationProvider: this.id,
        error: `Azure Translator error (${res.status})`,
      };
    }

    const data = await res.json();
    const first = data?.[0];
    const translated = first?.translations?.[0]?.text?.trim() || null;
    const detected = first?.detectedLanguage?.language
      ? normalizeLanguageCode(first.detectedLanguage.language)
      : input.sourceLanguage;

    if (!translated || translated === input.text.trim()) {
      return {
        translatedText: null,
        detectedSourceLanguage: detected,
        translationStatus: "unavailable",
        translationProvider: this.id,
        error: "Provider did not produce a distinct translation.",
      };
    }

    return {
      translatedText: translated,
      detectedSourceLanguage: detected,
      translationStatus: "completed",
      translationProvider: this.id,
      translatedAt: new Date().toISOString(),
      latencyMs: Math.round(performance.now() - start),
    };
  }
}

class LibreTranslateProvider implements CloudTranslationProvider {
  readonly id = "cloud-libretranslate" as const;

  private getConfig() {
    return {
      url: process.env.LIBRETRANSLATE_URL || "",
      apiKey: process.env.LIBRETRANSLATE_API_KEY || "",
    };
  }

  isConfigured(): boolean {
    return Boolean(this.getConfig().url);
  }

  async translate(input: CloudTranslateInput): Promise<CloudTranslateOutput> {
    const { url, apiKey } = this.getConfig();
    if (!url) {
      return {
        translatedText: null,
        translationStatus: "unavailable",
        translationProvider: "none",
        error: "LIBRETRANSLATE_URL is not configured.",
      };
    }

    const start = performance.now();
    const base = url.replace(/\/+$/, "");
    const payload: Record<string, string> = {
      q: input.text,
      source: input.sourceLanguage || "auto",
      target: input.targetLanguage,
      format: "text",
    };
    if (apiKey) payload.api_key = apiKey;

    const res = await fetch(`${base}/translate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
    });

    if (!res.ok) {
      return {
        translatedText: null,
        translationStatus: "unavailable",
        translationProvider: this.id,
        error: `LibreTranslate error (${res.status})`,
      };
    }

    const data = await res.json();
    const translated = data?.translatedText?.trim() || null;
    const detected = data?.detectedLanguage?.language
      ? normalizeLanguageCode(data.detectedLanguage.language)
      : input.sourceLanguage;

    if (!translated || translated === input.text.trim()) {
      return {
        translatedText: null,
        detectedSourceLanguage: detected,
        translationStatus: "unavailable",
        translationProvider: this.id,
        error: "Provider did not produce a distinct translation.",
      };
    }

    return {
      translatedText: translated,
      detectedSourceLanguage: detected,
      translationStatus: "completed",
      translationProvider: this.id,
      translatedAt: new Date().toISOString(),
      latencyMs: Math.round(performance.now() - start),
    };
  }
}

const PROVIDERS: Record<string, CloudTranslationProvider> = {
  google: new GoogleCloudTranslateProvider(),
  azure: new AzureTranslatorProvider(),
  libretranslate: new LibreTranslateProvider(),
};

export function getConfiguredCloudProvider(): CloudTranslationProvider | null {
  const preferred = (process.env.TRANSLATION_PROVIDER || "auto").toLowerCase().trim();
  if (preferred === "none") return null;

  if (preferred !== "auto" && PROVIDERS[preferred]) {
    return PROVIDERS[preferred].isConfigured() ? PROVIDERS[preferred] : null;
  }

  for (const key of ["google", "azure", "libretranslate"]) {
    if (PROVIDERS[key].isConfigured()) {
      return PROVIDERS[key];
    }
  }
  return null;
}

