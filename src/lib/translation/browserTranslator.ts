// ============================================================
// BAATCHIT — Browser-Native Chrome Translator & LanguageDetector
// Uses feature detection only; gracefully degrades when unsupported.
// ============================================================

import type { BrowserPairAvailability, LanguageDetectionResult } from "./types";

interface ChromeDownloadProgressEvent extends Event {
  loaded?: number;
  total?: number;
}

interface ChromeDownloadMonitor {
  addEventListener(
    type: "downloadprogress",
    listener: (e: ChromeDownloadProgressEvent) => void
  ): void;
}

interface ChromeTranslatorInstance {
  translate(input: string): Promise<string>;
  destroy?: () => void;
}

interface ChromeTranslatorStatic {
  availability(options: {
    sourceLanguage: string;
    targetLanguage: string;
  }): Promise<"available" | "downloadable" | "downloading" | "unavailable">;
  create(options: {
    sourceLanguage: string;
    targetLanguage: string;
    monitor?: (monitor: ChromeDownloadMonitor) => void;
  }): Promise<ChromeTranslatorInstance>;
}

interface ChromeLanguageDetectorInstance {
  detect(input: string): Promise<Array<{ detectedLanguage: string; confidence: number }>>;
  destroy?: () => void;
}

interface ChromeLanguageDetectorStatic {
  availability(): Promise<"available" | "downloadable" | "downloading" | "unavailable">;
  create(options?: {
    monitor?: (monitor: ChromeDownloadMonitor) => void;
  }): Promise<ChromeLanguageDetectorInstance>;
}

function getTranslatorGlobal(): ChromeTranslatorStatic | null {
  if (typeof globalThis === "undefined") return null;
  const g = globalThis as unknown as { Translator?: ChromeTranslatorStatic };
  if (
    g.Translator &&
    typeof g.Translator.availability === "function" &&
    typeof g.Translator.create === "function"
  ) {
    return g.Translator;
  }
  return null;
}

function getLanguageDetectorGlobal(): ChromeLanguageDetectorStatic | null {
  if (typeof globalThis === "undefined") return null;
  const g = globalThis as unknown as { LanguageDetector?: ChromeLanguageDetectorStatic };
  if (
    g.LanguageDetector &&
    typeof g.LanguageDetector.availability === "function" &&
    typeof g.LanguageDetector.create === "function"
  ) {
    return g.LanguageDetector;
  }
  return null;
}

class BrowserTranslatorManager {
  private translatorCache = new Map<string, Promise<ChromeTranslatorInstance>>();
  private resolvedInstances = new Map<string, ChromeTranslatorInstance>();
  private availabilityCache = new Map<string, BrowserPairAvailability>();
  private detectorPromise: Promise<ChromeLanguageDetectorInstance> | null = null;
  private detectorInstance: ChromeLanguageDetectorInstance | null = null;

  isTranslatorSupported(): boolean {
    return getTranslatorGlobal() !== null;
  }

  isLanguageDetectorSupported(): boolean {
    return getLanguageDetectorGlobal() !== null;
  }

  /**
   * Check whether the browser supports translating the requested language pair.
   */
  async checkPairAvailability(
    sourceLanguage: string,
    targetLanguage: string
  ): Promise<BrowserPairAvailability> {
    const TranslatorApi = getTranslatorGlobal();
    if (!TranslatorApi) return "unsupported";

    const key = `${sourceLanguage}->${targetLanguage}`;
    const cached = this.availabilityCache.get(key);
    if (cached && cached !== "downloading") {
      return cached;
    }

    try {
      const status = await TranslatorApi.availability({
        sourceLanguage,
        targetLanguage,
      });
      this.availabilityCache.set(key, status);
      return status;
    } catch {
      this.availabilityCache.set(key, "unavailable");
      return "unavailable";
    }
  }

  /**
   * Get or create a cached Translator instance for a specific language pair.
   */
  private async getOrCreateTranslator(
    sourceLanguage: string,
    targetLanguage: string,
    onPreparationState?: (state: "downloading" | "ready", progress?: number) => void
  ): Promise<ChromeTranslatorInstance> {
    const TranslatorApi = getTranslatorGlobal();
    if (!TranslatorApi) {
      throw new Error("Browser Translator API is not supported.");
    }

    const key = `${sourceLanguage}->${targetLanguage}`;
    const existing = this.translatorCache.get(key);
    if (existing) {
      return existing;
    }

    const creationPromise = TranslatorApi.create({
      sourceLanguage,
      targetLanguage,
      monitor(m) {
        m.addEventListener("downloadprogress", (e) => {
          const pct =
            typeof e.loaded === "number"
              ? Math.round((e.total ? e.loaded / e.total : e.loaded) * 100)
              : undefined;
          onPreparationState?.("downloading", pct);
        });
      },
    })
      .then((instance) => {
        this.resolvedInstances.set(key, instance);
        this.availabilityCache.set(key, "available");
        onPreparationState?.("ready", 100);
        return instance;
      })
      .catch((err) => {
        this.translatorCache.delete(key);
        // Do not poison availability cache on transient/gesture errors (e.g. NotAllowedError)
        if (err && typeof err === "object" && "name" in err && err.name === "NotSupportedError") {
          this.availabilityCache.set(key, "unavailable");
        } else {
          this.availabilityCache.delete(key);
        }
        throw err;
      });

    this.translatorCache.set(key, creationPromise);
    return creationPromise;
  }

  /**
   * Translate text on-device via the Chrome Translator API.
   * Starts Translator.create immediately when availability is cached so
   * Chrome transient user activation is preserved.
   */
  async translate(
    text: string,
    sourceLanguage: string,
    targetLanguage: string,
    onPreparationState?: (state: "downloading" | "ready", progress?: number) => void
  ): Promise<{ translatedText: string; latencyMs: number }> {
    const start = performance.now();
    const key = `${sourceLanguage}->${targetLanguage}`;
    const cachedAvailability = this.availabilityCache.get(key);

    if (cachedAvailability === "unavailable" || cachedAvailability === "unsupported") {
      throw new Error(`Browser translator unavailable for ${key}`);
    }

    if (!cachedAvailability && !this.translatorCache.has(key)) {
      const availability = await this.checkPairAvailability(sourceLanguage, targetLanguage);
      if (availability === "unsupported" || availability === "unavailable") {
        throw new Error(`Browser translator unavailable for ${key}`);
      }
      if (availability === "downloadable" || availability === "downloading") {
        onPreparationState?.("downloading", 0);
      }
    } else if (cachedAvailability === "downloadable" || cachedAvailability === "downloading") {
      onPreparationState?.("downloading", 0);
    }

    const translator = await this.getOrCreateTranslator(
      sourceLanguage,
      targetLanguage,
      onPreparationState
    );
    const translatedText = await translator.translate(text);
    const latencyMs = Math.round(performance.now() - start);
    return { translatedText, latencyMs };
  }

  /**
   * Detect language using Chrome LanguageDetector API when source language is unknown.
   */
  async detectLanguage(text: string): Promise<LanguageDetectionResult> {
    const DetectorApi = getLanguageDetectorGlobal();
    if (!DetectorApi || !text.trim()) {
      return { language: null, confidence: 0, provider: "none" };
    }

    try {
      const avail = await DetectorApi.availability();
      if (avail === "unavailable") {
        return { language: null, confidence: 0, provider: "none" };
      }

      if (!this.detectorPromise) {
        this.detectorPromise = DetectorApi.create()
          .then((inst) => {
            this.detectorInstance = inst;
            return inst;
          })
          .catch((err) => {
            this.detectorPromise = null;
            throw err;
          });
      }

      const detector = await this.detectorPromise;
      const results = await detector.detect(text);
      const best = results?.[0];
      if (!best || best.detectedLanguage === "und") {
        return { language: null, confidence: 0, provider: "none" };
      }
      return {
        language: best.detectedLanguage,
        confidence: best.confidence ?? 0,
        provider: "chrome-language-detector",
      };
    } catch {
      return { language: null, confidence: 0, provider: "none" };
    }
  }

  /**
   * Release cached on-device Translator and LanguageDetector resources.
   */
  releaseAll() {
    this.resolvedInstances.forEach((inst) => {
      try {
        inst.destroy?.();
      } catch {
        // ignore cleanup errors
      }
    });
    this.resolvedInstances.clear();
    this.translatorCache.clear();
    this.availabilityCache.clear();

    if (this.detectorInstance) {
      try {
        this.detectorInstance.destroy?.();
      } catch {
        // ignore
      }
      this.detectorInstance = null;
    }
    this.detectorPromise = null;
  }
}

export const browserTranslator = new BrowserTranslatorManager();

