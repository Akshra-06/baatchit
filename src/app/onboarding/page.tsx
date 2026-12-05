"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Check, ArrowRight } from "lucide-react";
import { authService } from "@/services/authService";
import { LANGUAGES } from "@/data/languages";

export default function OnboardingPage() {
  const router = useRouter();
  const [preferredLanguage, setPreferredLanguage] = useState("hi");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    const init = async () => {
      const user = await authService.refreshSession();
      if (!active) return;
      if (!user) {
        router.replace("/login");
        return;
      }
      if (user.profile?.preferredLanguage) {
        setPreferredLanguage(user.profile.preferredLanguage);
      }
      setHydrated(true);
    };
    init();
    return () => {
      active = false;
    };
  }, [router]);

  const completeStep = async (selectedLang?: string) => {
    setSaving(true);
    setSaveError("");
    try {
      const user = authService.getCurrentUser();
      const existingSpoken = user?.profile?.languagesSpoken || [];
      const existingUnderstood = user?.profile?.languagesUnderstood || [];

      if (selectedLang) {
        const spoken = Array.from(new Set([...existingSpoken, selectedLang]));
        const understood = Array.from(new Set([...existingUnderstood, selectedLang]));
        await authService.updateProfile({
          preferredLanguage: selectedLang,
          languagesSpoken: spoken,
          languagesUnderstood: understood,
          isOnboarded: true,
        });
      } else {
        await authService.updateProfile({
          isOnboarded: true,
        });
      }
      router.push("/app");
    } catch (err: unknown) {
      setSaveError(
        err instanceof Error ? err.message : "Could not save language preference."
      );
      setSaving(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-[#F5F0E8] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#C47D68] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F0E8] flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 sm:px-10 py-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-[#C47D68] rounded-xl flex items-center justify-center">
            <span className="text-white font-bold text-xs">B</span>
          </div>
          <span className="font-display font-bold text-[#1A1A1A] text-lg">Baatchit</span>
        </Link>

        <button
          type="button"
          disabled={saving}
          onClick={() => completeStep()}
          className="text-xs sm:text-sm text-[#6B6B6B] hover:text-[#1A1A1A] transition-colors font-medium cursor-pointer disabled:opacity-50"
        >
          Skip for now
        </button>
      </header>

      {/* Single Optional Language Selection */}
      <main className="flex-1 flex items-center justify-center px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] as const }}
          className="w-full max-w-xl"
        >
          <div className="text-center mb-10">
            <p className="text-xs uppercase tracking-[0.2em] text-[#C47D68] font-medium mb-3">
              One quick preference
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1A1A1A] tracking-tight mb-3">
              Which language feels most comfortable?
            </h1>
            <p className="text-sm sm:text-base text-[#6B6B6B] font-serif max-w-md mx-auto leading-relaxed">
              You can change this anytime or add more languages later in your profile.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
            {LANGUAGES.map((lang) => {
              const selected = preferredLanguage === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  disabled={saving}
                  onClick={() => setPreferredLanguage(lang.code)}
                  className={`relative flex flex-col items-start px-4 py-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    selected
                      ? "bg-[#1A1A1A] border-[#1A1A1A] text-[#F5F0E8] shadow-sm"
                      : "bg-[#FAF7F2] border-[#D8D2C8] text-[#1A1A1A] hover:border-[#C47D68]"
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <span className={`text-base font-medium ${lang.fontClass}`}>
                      {lang.nativeName}
                    </span>
                    {selected && <Check size={14} className="text-[#C47D68] flex-shrink-0" />}
                  </div>
                  <span
                    className={`text-xs ${
                      selected ? "text-[#F5F0E8]/70" : "text-[#6B6B6B]"
                    }`}
                  >
                    {lang.name}
                  </span>
                </button>
              );
            })}
          </div>

          {saveError && (
            <div className="mb-6 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600 text-center">
              {saveError}
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              disabled={saving}
              onClick={() => completeStep(preferredLanguage)}
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#1A1A1A] text-[#F5F0E8] hover:bg-[#2D2D2D] text-sm font-medium inline-flex items-center justify-center gap-2.5 transition-all shadow-sm cursor-pointer disabled:opacity-50"
            >
              {saving ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Continue to Baatchit</span>
                  <ArrowRight size={16} className="text-[#C47D68]" />
                </>
              )}
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => completeStep()}
              className="w-full sm:w-auto px-6 py-3.5 rounded-full text-sm text-[#6B6B6B] hover:text-[#1A1A1A] transition-colors font-medium cursor-pointer disabled:opacity-50"
            >
              Skip for now
            </button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
