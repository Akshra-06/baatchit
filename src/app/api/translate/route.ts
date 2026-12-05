import { NextRequest, NextResponse } from "next/server";
import { getConfiguredCloudProvider } from "@/lib/translation/cloudProviders";
import { normalizeLanguageCode } from "@/lib/translation/types";

const MAX_TEXT_LENGTH = 5000;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        {
          translatedText: null,
          translationStatus: "unavailable",
          translationProvider: "none",
          error: "Invalid JSON payload.",
        },
        { status: 400 }
      );
    }

    const rawText = typeof body.text === "string" ? body.text.trim() : "";
    const detectOnly = Boolean(body.detectOnly);
    const sourceLanguage = normalizeLanguageCode(
      typeof body.sourceLanguage === "string" ? body.sourceLanguage : ""
    );
    const targetLanguage = normalizeLanguageCode(
      typeof body.targetLanguage === "string" ? body.targetLanguage : ""
    );

    if (!rawText) {
      return NextResponse.json(
        {
          translatedText: null,
          translationStatus: "unavailable",
          translationProvider: "none",
          error: "Text is required.",
        },
        { status: 400 }
      );
    }

    if (rawText.length > MAX_TEXT_LENGTH) {
      return NextResponse.json(
        {
          translatedText: null,
          translationStatus: "unavailable",
          translationProvider: "none",
          error: `Text exceeds maximum length (${MAX_TEXT_LENGTH} characters).`,
        },
        { status: 400 }
      );
    }

    const provider = getConfiguredCloudProvider();

    if (detectOnly) {
      if (!provider || !provider.detectLanguage) {
        return NextResponse.json(
          {
            detectedLanguage: null,
            confidence: 0,
            translationStatus: "unavailable",
            translationProvider: "none",
            error: "No cloud language detection provider configured.",
          },
          { status: 503 }
        );
      }
      const detected = await provider.detectLanguage(rawText);
      return NextResponse.json({
        detectedLanguage: detected.language,
        confidence: detected.confidence,
        translationProvider: provider.id,
      });
    }

    if (!targetLanguage) {
      return NextResponse.json(
        {
          translatedText: null,
          translationStatus: "unavailable",
          translationProvider: "none",
          error: "Valid targetLanguage BCP-47 code is required.",
        },
        { status: 400 }
      );
    }

    if (sourceLanguage && sourceLanguage === targetLanguage) {
      return NextResponse.json({
        translatedText: null,
        detectedSourceLanguage: sourceLanguage,
        targetLanguage,
        translationStatus: "none",
        translationProvider: "none",
      });
    }

    if (!provider) {
      return NextResponse.json(
        {
          translatedText: null,
          detectedSourceLanguage: sourceLanguage || undefined,
          targetLanguage,
          translationStatus: "unavailable",
          translationProvider: "none",
          error: "No cloud translation provider is configured on the server.",
        },
        { status: 503 }
      );
    }

    const result = await provider.translate({
      text: rawText,
      sourceLanguage: sourceLanguage || undefined,
      targetLanguage,
    });

    const status = result.translationStatus === "completed" ? 200 : 502;
    return NextResponse.json(
      {
        ...result,
        targetLanguage,
      },
      { status }
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error && err.name === "TimeoutError"
        ? "Cloud translation request timed out."
        : err instanceof Error
        ? err.message
        : "Translation error.";

    return NextResponse.json(
      {
        translatedText: null,
        translationStatus: "unavailable",
        translationProvider: "none",
        error: message,
      },
      { status: 500 }
    );
  }
}

