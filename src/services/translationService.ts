// ============================================================
// BAATCHIT — Hybrid Multilingual Translation Orchestrator
// Priority: 1) Browser-native Translator API, 2) Cloud MT /api/translate,
//           3) Graceful failure ('unavailable').
// Keeps curated demo replies strictly isolated for demo mode.
// ============================================================

import type { TranslationStatus } from "@/types";
import { browserTranslator } from "@/lib/translation/browserTranslator";
import {
  normalizeLanguageCode,
  getLanguageLabel,
  type TranslationResult,
  type LanguageDetectionResult,
} from "@/lib/translation/types";

export type { TranslationResult, LanguageDetectionResult };
export { normalizeLanguageCode, getLanguageLabel };

export interface TranslatedResult {
  originalText: string;
  originalLanguage: string;
  translatedText: string | null;
  translatedLanguage: string;
  translationStatus: TranslationStatus;
  translationProvider?: string;
  translatedAt?: string;
  latencyMs?: number;
}

export interface PartnerReplyTemplate {
  originalText: string;
  originalLanguage: string;
  translatedText: string;
  translatedLanguage: string;
}

// Curated authentic partner auto-replies strictly for isolated Demo Mode
const LANGUAGE_REPLIES: Record<string, PartnerReplyTemplate[]> = {
  kannada: [
    {
      originalText: "ಅದನ್ನು ನೋಡುವ ನಿಮ್ಮ ದೃಷ್ಟಿಕೋನ ತುಂಬಾ ಆಲೋಚನಾರ್ಹವಾಗಿದೆ. ನಾನು ಆ ಕೋನದಿಂದ ಯೋಚಿಸಿರಲಿಲ್ಲ.",
      originalLanguage: "Kannada",
      translatedText: "That is such a thoughtful way to look at it. I had not considered that angle.",
      translatedLanguage: "English",
    },
    {
      originalText: "ಖಂಡಿತವಾಗಿಯೂ ಒಪ್ಪುತ್ತೇನೆ. ನಮ್ಮ ಕುಟುಂಬದ ಚರ್ಚೆಗಳಲ್ಲಿ ನಾವು ಯಾವಾಗಲೂ ಈ ವಿಷಯಕ್ಕೆ ಮರಳುತ್ತೇವೆ.",
      originalLanguage: "Kannada",
      translatedText: "I completely agree. In our family discussions we always circle back to that exact thought.",
      translatedLanguage: "English",
    },
  ],
  hindi: [
    {
      originalText: "यह सोचने का कितना विचारशील नज़रिया है। मैंने इस पहलू से कभी नहीं सोचा था।",
      originalLanguage: "Hindi",
      translatedText: "That is such a thoughtful way to look at it. I had not considered that angle.",
      translatedLanguage: "English",
    },
    {
      originalText: "मैं पूरी तरह सहमत हूँ। हमारे यहाँ अक्सर शाम की चाय पर ऐसी बातों पर चर्चा होती है।",
      originalLanguage: "Hindi",
      translatedText: "I completely agree. We often have discussions like this back home over evening tea.",
      translatedLanguage: "English",
    },
  ],
  marathi: [
    {
      originalText: "हा खूप विचार करायला लावणारा दृष्टिकोन आहे. मी या बाजूने विचार केला नव्हता.",
      originalLanguage: "Marathi",
      translatedText: "That is such a thoughtful way to look at it. I had not considered that angle.",
      translatedLanguage: "English",
    },
  ],
  english: [
    {
      originalText: "That is such a thoughtful way to look at it. I had not considered that angle.",
      originalLanguage: "English",
      translatedText: "यह सोचने का कितना विचारशील नज़रिया है। मैंने इस पहलू से कभी नहीं सोचा था।",
      translatedLanguage: "Hindi",
    },
  ],
};

function inferLanguageFromScript(text: string, hintCode?: string): string | null {
  if (/[\u0C80-\u0CFF]/.test(text)) return "kn";
  if (/[\u0B80-\u0BFF]/.test(text)) return "ta";
  if (/[\u0C00-\u0C7F]/.test(text)) return "te";
  if (/[\u0D00-\u0D7F]/.test(text)) return "ml";
  if (/[\u0A80-\u0AFF]/.test(text)) return "gu";
  if (/[\u0A00-\u0A7F]/.test(text)) return "pa";
  if (/[\u0980-\u09FF]/.test(text)) return hintCode === "as" ? "as" : "bn";
  if (/[\u0600-\u06FF]/.test(text)) return hintCode === "ks" ? "ks" : "ur";
  if (/[\u0B00-\u0B7F]/.test(text)) return "or";
  if (/[\u0900-\u097F]/.test(text)) {
    if (hintCode && ["hi", "mr", "ne", "kok"].includes(hintCode)) return hintCode;
    return "hi";
  }
  if (/[A-Za-z]/.test(text) && !/[^\u0000-\u024F]/.test(text)) {
    return "en";
  }
  return null;
}

class HybridTranslationService {
  private resultCache = new Map<string, TranslationResult>();
  private inFlight = new Map<string, Promise<TranslationResult>>();

  /**
   * Synchronously resolve source language using script detection + user hint
   * so user-gesture activation is never lost before Translator.create().
   */
  resolveSourceLanguageSync(text: string, preferredHint?: string | null): string {
    const normalizedHint = normalizeLanguageCode(preferredHint);
    const scriptLang = inferLanguageFromScript(text, normalizedHint);
    if (scriptLang) return scriptLang;
    return normalizedHint || "";
  }

  /**
   * Pre-check browser availability for a conversation language pair on room mount.
   */
  async precheckPairAvailability(sourceLang?: string | null, targetLang?: string | null) {
    const src = normalizeLanguageCode(sourceLang);
    const tgt = normalizeLanguageCode(targetLang);
    if (src && tgt && src !== tgt && browserTranslator.isTranslatorSupported()) {
      await browserTranslator.checkPairAvailability(src, tgt);
    }
  }

  /**
   * Determine if translation is needed between two languages.
   */
  shouldTranslate(sourceLanguage?: string | null, targetLanguage?: string | null): boolean {
    const src = normalizeLanguageCode(sourceLanguage);
    const tgt = normalizeLanguageCode(targetLanguage);
    return Boolean(src && tgt && src !== tgt);
  }

  /**
   * Resolve source language using known user preference hint first;
   * only invoke browser LanguageDetector or cloud detection if unknown.
   */
  async resolveSourceLanguage(
    text: string,
    preferredHint?: string | null
  ): Promise<LanguageDetectionResult> {
    const syncGuess = this.resolveSourceLanguageSync(text, preferredHint);
    if (syncGuess) {
      return {
        language: syncGuess,
        confidence: 1,
        provider: "hint",
      };
    }

    // Try browser-native LanguageDetector API
    const browserDetected = await browserTranslator.detectLanguage(text);
    if (browserDetected.language) {
      return {
        language: normalizeLanguageCode(browserDetected.language),
        confidence: browserDetected.confidence,
        provider: browserDetected.provider,
      };
    }

    // Fall back to cloud language detection if configured
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, detectOnly: true }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.detectedLanguage) {
          return {
            language: normalizeLanguageCode(data.detectedLanguage),
            confidence: data.confidence ?? 0,
            provider: "cloud",
          };
        }
      }
    } catch {
      // Ignore detection network error
    }

    return { language: null, confidence: 0, provider: "none" };
  }

  /**
   * Translate text using browser-native Translator API first,
   * falling back to /api/translate cloud machine translation.
   */
  async translateMessage(params: {
    messageId?: string;
    text: string;
    sourceLanguage?: string | null;
    targetLanguage: string;
    onProgress?: (state: "downloading" | "ready", progress?: number) => void;
    browserOnly?: boolean;
  }): Promise<TranslationResult> {
    const cleanText = params.text.trim();
    const tgt = normalizeLanguageCode(params.targetLanguage);
    let src = normalizeLanguageCode(params.sourceLanguage);

    if (!cleanText || !tgt) {
      return {
        originalText: params.text,
        originalLanguage: src || "unknown",
        translatedText: null,
        translatedLanguage: tgt || "",
        translationStatus: "unavailable",
        translationProvider: "none",
        error: "Missing text or target language.",
      };
    }

    if (!src) {
      const detected = await this.resolveSourceLanguage(cleanText);
      src = detected.language || "";
    }

    if (src && src === tgt) {
      return {
        originalText: params.text,
        originalLanguage: src,
        translatedText: null,
        translatedLanguage: tgt,
        translationStatus: "none",
        translationProvider: "none",
      };
    }

    const cacheKey = `${params.messageId || cleanText}|${src || "auto"}|${tgt}`;
    const cached = this.resultCache.get(cacheKey);
    if (cached && cached.translationStatus === "completed") {
      return cached;
    }

    const pending = this.inFlight.get(cacheKey);
    if (pending) {
      return pending;
    }

    const promise = this.executeTranslation({
      text: cleanText,
      sourceLanguage: src,
      targetLanguage: tgt,
      onProgress: params.onProgress,
      browserOnly: params.browserOnly,
    })
      .then((result) => {
        if (result.translationStatus === "completed") {
          this.resultCache.set(cacheKey, result);
        }
        return result;
      })
      .finally(() => {
        this.inFlight.delete(cacheKey);
      });

    this.inFlight.set(cacheKey, promise);
    return promise;
  }

  private async executeTranslation(params: {
    text: string;
    sourceLanguage: string;
    targetLanguage: string;
    onProgress?: (state: "downloading" | "ready", progress?: number) => void;
    browserOnly?: boolean;
  }): Promise<TranslationResult> {
    const { text, sourceLanguage, targetLanguage, onProgress, browserOnly } = params;

    // 1. Try Browser-native Chrome Translator API when source & target are known
    if (sourceLanguage && browserTranslator.isTranslatorSupported()) {
      const avail = await browserTranslator.checkPairAvailability(
        sourceLanguage,
        targetLanguage
      );
      if (avail === "available" || avail === "downloadable" || avail === "downloading") {
        try {
          const { translatedText, latencyMs } = await browserTranslator.translate(
            text,
            sourceLanguage,
            targetLanguage,
            onProgress
          );
          const trimmed = translatedText.trim();
          if (trimmed && trimmed !== text) {
            return {
              originalText: text,
              originalLanguage: sourceLanguage,
              translatedText: trimmed,
              translatedLanguage: targetLanguage,
              translationStatus: "completed",
              translationProvider: "chrome-translator",
              translatedAt: new Date().toISOString(),
              latencyMs,
            };
          }
        } catch (err) {
          console.warn("Chrome Translator API failed, falling back to cloud:", err);
        }
      }
    }

    if (browserOnly) {
      return {
        originalText: text,
        originalLanguage: sourceLanguage || "unknown",
        translatedText: null,
        translatedLanguage: targetLanguage,
        translationStatus: "unavailable",
        translationProvider: "none",
        error: "Browser Translator API unavailable for this pair.",
      };
    }

    // 2. Cloud machine-translation fallback via Next.js backend (/api/translate)
    try {
      const start = performance.now();
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          sourceLanguage: sourceLanguage || undefined,
          targetLanguage,
        }),
      });
      const data = await res.json().catch(() => null);
      const latencyMs = data?.latencyMs ?? Math.round(performance.now() - start);

      if (res.ok && data?.translationStatus === "completed" && data?.translatedText) {
        return {
          originalText: text,
          originalLanguage: data.detectedSourceLanguage || sourceLanguage || "unknown",
          translatedText: data.translatedText,
          translatedLanguage: targetLanguage,
          translationStatus: "completed",
          translationProvider: data.translationProvider || "cloud-google",
          translatedAt: data.translatedAt || new Date().toISOString(),
          latencyMs,
        };
      }

      return {
        originalText: text,
        originalLanguage: data?.detectedSourceLanguage || sourceLanguage || "unknown",
        translatedText: null,
        translatedLanguage: targetLanguage,
        translationStatus: data?.translationStatus || "unavailable",
        translationProvider: data?.translationProvider || "none",
        latencyMs,
        error: data?.error || "Translation unavailable.",
      };
    } catch (err: unknown) {
      return {
        originalText: text,
        originalLanguage: sourceLanguage || "unknown",
        translatedText: null,
        translatedLanguage: targetLanguage,
        translationStatus: "unavailable",
        translationProvider: "none",
        error: err instanceof Error ? err.message : "Cloud translation request failed.",
      };
    }
  }

  /**
   * Convenience wrapper preserving earlier signature while enforcing real translation semantics.
   */
  async translate(
    text: string,
    sourceLanguage: string,
    targetLanguage: string
  ): Promise<TranslatedResult> {
    return this.translateMessage({ text, sourceLanguage, targetLanguage });
  }

  /**
   * Release cached browser Translator instances when leaving a room.
   */
  releaseResources() {
    browserTranslator.releaseAll();
    this.inFlight.clear();
  }

  /**
   * Demo-only curated partner reply generator.
   */
  getPartnerReply(
    partnerLanguage: string,
    replyIndex: number,
    userPreferredLanguage = "English"
  ): PartnerReplyTemplate {
    const key = (partnerLanguage || "").toLowerCase().trim();
    const list = LANGUAGE_REPLIES[key] || LANGUAGE_REPLIES.kannada;
    const template = list[replyIndex % list.length];

    return {
      originalText: template.originalText,
      originalLanguage: template.originalLanguage,
      translatedText: template.translatedText,
      translatedLanguage: userPreferredLanguage || "English",
    };
  }
}

export const translationService = new HybridTranslationService();
