"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ArrowRight, ArrowLeft, Upload } from "lucide-react";
import { authService } from "@/services/authService";
import { LANGUAGES } from "@/data/languages";
import { TOPICS } from "@/data/topics";
import TopicIcon from "@/components/TopicIcon";
import type { OnboardingData, ConversationMood } from "@/types";

const TOTAL_STEPS = 4;

const MOODS: { value: ConversationMood; label: string; desc: string }[] = [
  { value: "deep", label: "Deep conversations", desc: "Meaningful, thought-provoking talks" },
  { value: "casual", label: "Casual talks", desc: "Light, easy, no pressure" },
  { value: "debate", label: "Intellectual debates", desc: "Friendly argument and counter-argument" },
  { value: "fun", label: "Lighthearted", desc: "Fun, witty, playful exchanges" },
  { value: "surprise", label: "Surprise me", desc: "Whatever the moment brings" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [data, setData] = useState<OnboardingData>({
    step: 1,
    displayName: "",
    bio: "",
    languagesSpoken: [],
    languagesUnderstood: [],
    preferredLanguage: "",
    interests: [],
    conversationMood: "casual",
    conversationMode: "text",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const user = authService.getCurrentUser();
    if (!user) {
      router.push("/login");
      return;
    }
    if (user.profile?.displayName) {
      setData((d) => ({ ...d, displayName: user.profile!.displayName }));
    }
  }, [router]);

  const toggleItem = (arr: string[], val: string) =>
    arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val];

  const next = () => {
    if (step < TOTAL_STEPS) setStep(step + 1);
  };
  const back = () => {
    if (step > 1) setStep(step - 1);
  };

  const finish = async () => {
    setSaving(true);
    await authService.updateProfile({
      displayName: data.displayName,
      bio: data.bio,
      languagesSpoken: data.languagesSpoken,
      languagesUnderstood: data.languagesUnderstood,
      preferredLanguage: data.preferredLanguage || data.languagesSpoken[0] || "en",
      interests: data.interests,
      conversationMode: "text",
      conversationMood: data.conversationMood,
      isOnboarded: true,
    });
    router.push("/app");
  };

  const progress = (step / TOTAL_STEPS) * 100;

  return (
    <div className="min-h-screen bg-[#F7F5F0] flex flex-col">
      {/* Progress bar */}
      <div className="fixed top-0 left-0 right-0 z-50">
        <div className="h-0.5 bg-[#E6E2DA]">
          <motion.div
            className="h-full bg-[#C47D68]"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#C47D68] rounded-xl flex items-center justify-center">
            <span className="text-white font-bold text-xs">B</span>
          </div>
          <span className="font-display font-bold text-[#18252D]">Baatchit</span>
        </div>
        <span className="text-xs text-[#999]">Step {step} of {TOTAL_STEPS}</span>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-start justify-center px-6 py-8">
        <div className="w-full max-w-lg">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Step 1: Introduce yourself */}
              {step === 1 && (
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#18252D] mb-1">Introduce yourself</h2>
                  <p className="text-[#999] text-sm mb-8">Tell strangers a little about you.</p>

                  <div className="space-y-5">
                    <div>
                      <label className="block text-xs font-medium text-[#6B6B6B] mb-1.5">What should we call you?</label>
                      <input
                        type="text"
                        value={data.displayName}
                        onChange={(e) => setData({ ...data, displayName: e.target.value })}
                        placeholder="Your display name"
                        className="w-full bg-white border border-[#E6E2DA] rounded-xl px-4 py-3 text-sm text-[#18252D] focus:outline-none focus:border-[#C47D68] focus:ring-1 focus:ring-[#C47D68]/20 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#6B6B6B] mb-1.5">Short bio <span className="text-[#999]">(optional)</span></label>
                      <textarea
                        value={data.bio}
                        onChange={(e) => setData({ ...data, bio: e.target.value })}
                        placeholder="A line or two about who you are and what interests you..."
                        rows={3}
                        className="w-full bg-white border border-[#E6E2DA] rounded-xl px-4 py-3 text-sm text-[#18252D] resize-none focus:outline-none focus:border-[#C47D68] focus:ring-1 focus:ring-[#C47D68]/20 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#6B6B6B] mb-1.5">Profile representation <span className="text-[#999]">(optional)</span></label>
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-14 rounded-full bg-[#E6E2DA] flex items-center justify-center">
                          <Upload size={18} className="text-[#999]" />
                        </div>
                        <div>
                          <p className="text-xs text-[#6B6B6B]">Select or upload a photo later in settings</p>
                          <p className="text-[10px] text-[#999]">Clean editorial representation</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Languages */}
              {step === 2 && (
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#18252D] mb-1">Your languages</h2>
                  <p className="text-[#999] text-sm mb-6">Select the tongues you speak and understand.</p>

                  <div className="space-y-6">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#18252D] mb-2.5">Languages I speak</p>
                      <div className="flex flex-wrap gap-2">
                        {LANGUAGES.map((lang) => {
                          const sel = data.languagesSpoken.includes(lang.code);
                          return (
                            <button
                              key={lang.code}
                              onClick={() => setData({ ...data, languagesSpoken: toggleItem(data.languagesSpoken, lang.code) })}
                              className={`flex flex-col items-center px-3 py-2 rounded-xl border text-xs transition-all ${
                                sel
                                  ? "bg-[#C47D68] border-[#C47D68] text-white"
                                  : "bg-white border-[#E6E2DA] text-[#6B6B6B] hover:border-[#C47D68]/40"
                              }`}
                            >
                              <span className={lang.fontClass}>{lang.nativeName}</span>
                              <span className={`text-[10px] ${sel ? "text-white/70" : "text-[#999]"}`}>{lang.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#18252D] mb-2.5">Languages I understand</p>
                      <div className="flex flex-wrap gap-2">
                        {LANGUAGES.map((lang) => {
                          const sel = data.languagesUnderstood.includes(lang.code);
                          return (
                            <button
                              key={lang.code}
                              onClick={() => setData({ ...data, languagesUnderstood: toggleItem(data.languagesUnderstood, lang.code) })}
                              className={`px-3 py-1.5 rounded-full border text-xs transition-all ${
                                sel
                                  ? "bg-[#18252D] border-[#18252D] text-white"
                                  : "bg-white border-[#E6E2DA] text-[#6B6B6B] hover:border-[#18252D]/30"
                              }`}
                            >
                              {lang.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {data.languagesSpoken.length > 1 && (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#18252D] mb-2.5">Primary preferred language</p>
                        <div className="flex flex-wrap gap-2">
                          {data.languagesSpoken.map((code) => {
                            const lang = LANGUAGES.find((l) => l.code === code);
                            if (!lang) return null;
                            const sel = data.preferredLanguage === code;
                            return (
                              <button
                                key={code}
                                onClick={() => setData({ ...data, preferredLanguage: code })}
                                className={`px-4 py-2 rounded-xl border text-sm transition-all ${
                                  sel
                                    ? "bg-[#18252D] border-[#18252D] text-white"
                                    : "bg-white border-[#E6E2DA] text-[#6B6B6B] hover:border-[#18252D]/30"
                                }`}
                              >
                                {lang.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Step 3: Topics */}
              {step === 3 && (
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#18252D] mb-1">What do you enjoy talking about?</h2>
                  <p className="text-[#999] text-sm mb-6">Pick themes that ignite your curiosity.</p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {TOPICS.map((topic) => {
                      const sel = data.interests.includes(topic.id);
                      return (
                        <motion.button
                          key={topic.id}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => setData({ ...data, interests: toggleItem(data.interests, topic.id) })}
                          className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all ${
                            sel
                              ? "bg-[#C47D68]/10 border-[#C47D68] text-[#C47D68]"
                              : "bg-white border-[#E6E2DA] text-[#6B6B6B] hover:border-[#C47D68]/40"
                          }`}
                        >
                          <TopicIcon topicId={topic.id} size={18} className={sel ? "text-[#C47D68]" : "text-[#18252D]/70"} />
                          <span className="text-sm font-medium leading-tight text-[#18252D]">{topic.title}</span>
                          {sel && <Check size={14} className="ml-auto flex-shrink-0 text-[#C47D68]" />}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 4: Mood */}
              {step === 4 && (
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#18252D] mb-1">Your conversation mood</h2>
                  <p className="text-[#999] text-sm mb-8">What kind of text conversations do you want to have?</p>
                  <div className="space-y-3">
                    {MOODS.map(({ value, label, desc }) => {
                      const sel = data.conversationMood === value;
                      return (
                        <motion.button
                          key={value}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setData({ ...data, conversationMood: value })}
                          className={`w-full flex items-center justify-between px-5 py-4 rounded-2xl border text-left transition-all ${
                            sel
                              ? "bg-[#18252D] border-[#18252D] text-white"
                              : "bg-white border-[#E6E2DA] text-[#18252D] hover:border-[#18252D]/30"
                          }`}
                        >
                          <div>
                            <p className="font-semibold text-sm">{label}</p>
                            <p className={`text-xs mt-0.5 ${sel ? "text-white/60" : "text-[#999]"}`}>{desc}</p>
                          </div>
                          {sel && <Check size={16} className="flex-shrink-0" />}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-10">
            <button
              onClick={back}
              disabled={step === 1}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm text-[#6B6B6B] hover:text-[#18252D] hover:bg-[#E6E2DA] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ArrowLeft size={16} /> Back
            </button>

            {step < TOTAL_STEPS ? (
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={next}
                disabled={step === 1 && !data.displayName.trim()}
                className="flex items-center gap-2 bg-[#18252D] text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#2D2D2D] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Continue <ArrowRight size={16} />
              </motion.button>
            ) : (
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={finish}
                disabled={saving}
                className="flex items-center gap-2 bg-[#C47D68] text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#B06B55] transition-colors disabled:opacity-50"
              >
                {saving ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>Start Baatchit <Check size={16} /></>
                )}
              </motion.button>
            )}
          </div>

          {/* Step dots */}
          <div className="flex items-center justify-center gap-2 mt-6">
            {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
              <div
                key={i}
                className={`rounded-full transition-all duration-300 ${
                  i + 1 === step ? "w-5 h-1.5 bg-[#C47D68]" : i + 1 < step ? "w-1.5 h-1.5 bg-[#C47D68]/40" : "w-1.5 h-1.5 bg-[#E6E2DA]"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
