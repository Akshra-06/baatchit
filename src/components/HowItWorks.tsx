"use client";

import React, { useState } from "react";
import { sound } from "@/lib/audio";
import { ArrowRight, ShieldCheck, Radio, Sparkles, LogOut, MessageSquare } from "lucide-react";

interface HowItWorksProps {
  onOpenMatchModal: () => void;
}

export default function HowItWorks({ onOpenMatchModal }: HowItWorksProps) {
  const [activeStep, setActiveStep] = useState(0);

  const mechanics = [
    {
      step: "01",
      title: "Intent Over Identity",
      subtitle: "Stripping away the resume, the bio, and the social graph.",
      description:
        "Every other platform forces you to perform: curate a photo, write a clever bio, showcase your job title. Here, your identity is irrelevant. You select only what is currently consuming your thoughts—whether that is quantum mechanics, childhood nostalgia, or an unresolved 2 AM dilemma.",
      technicalNote: "Zero tracking cookies • No public profile creation required",
      visual: (
        <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-hairline space-y-4">
          <div className="flex items-center justify-between text-xs font-mono text-[#646074]">
            <span>FREQUENCY SELECTOR</span>
            <span className="text-[#00BA7C] font-semibold">● ACTIVE</span>
          </div>

          <div className="space-y-2">
            {[
              { title: "Existential Philosophy", lang: "Hindi / English", count: "340 listening" },
              { title: "Indian Railway Sociology", lang: "Marathi / Tamil", count: "182 listening" },
              { title: "Unspoken Family Expectations", lang: "Malayalam / Telugu", count: "419 listening" },
            ].map((f, i) => (
              <div
                key={i}
                className={`p-3.5 rounded-xl border transition-all flex items-center justify-between ${
                  i === 0
                    ? "bg-[#FFFFFF] border-[#FF6B2B] shadow-sm"
                    : "bg-[#FAF8F5] border-hairline opacity-60"
                }`}
              >
                <div>
                  <p className="font-display font-bold text-xs text-[#0D0C13]">{f.title}</p>
                  <p className="text-[11px] font-mono text-[#646074]">{f.lang}</p>
                </div>
                <span className="text-[11px] font-mono text-[#00BA7C]">{f.count}</span>
              </div>
            ))}
          </div>

          <div className="pt-2 text-[11px] font-mono text-[#646074] flex items-center justify-between">
            <span>You match by wavelength, not pedigree.</span>
          </div>
        </div>
      ),
    },
    {
      step: "02",
      title: "The Neural Dialect Bridge",
      subtitle: "Two mother tongues conversing with zero loss of warmth.",
      description:
        "India's linguistic diversity is often treated as a wall. On YAPSPACE, it is the bridge. You speak naturally in your mother tongue—Tamil, Bengali, Hindi, Marathi, Malayalam, Kannada, or English. Sub-second neural translation converts the speech into the listener's preferred language while preserving emotional cadence.",
      technicalNote: "Sub-180ms edge translation • 12 Indian languages supported",
      visual: (
        <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-hairline space-y-4">
          <div className="flex items-center justify-between text-xs font-mono text-[#646074]">
            <span>NEURAL AUDIO BRIDGE</span>
            <span className="text-[#4F39F6] font-semibold">SYNCHRONIZED</span>
          </div>

          <div className="p-4 bg-[#FFFFFF] rounded-xl border border-hairline space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="font-semibold text-[#FF6B2B]">SPEAKER (PATNA, BIHAR)</span>
              <span>HINDI</span>
            </div>
            <p className="font-devanagari text-sm font-medium text-[#0D0C13]">
              &ldquo;जिंदगी में सुकून का मतलब हर किसी के लिए अलग क्यों होता है?&rdquo;
            </p>
          </div>

          <div className="flex items-center justify-center">
            <span className="text-xs font-mono text-[#646074] px-3 py-1 bg-[#FFFFFF] rounded-full border border-hairline">
              ⟷ Real-time emotional preservation ⟷
            </span>
          </div>

          <div className="p-4 bg-[#FFFFFF] rounded-xl border border-hairline space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="font-semibold text-[#4F39F6]">LISTENER (MADURAI, TN)</span>
              <span>TAMIL TRANSLATION</span>
            </div>
            <p className="font-sans text-sm font-medium text-[#0D0C13]">
              &ldquo;வாழ்க்கையில் அமைதி என்பது ஒவ்வொருவருக்கும் ஏன் மாறுபடுகிறது?&rdquo;
            </p>
          </div>
        </div>
      ),
    },
    {
      step: "03",
      title: "The Sovereign Eject",
      subtitle: "Radical autonomy. The freedom to leave without social guilt.",
      description:
        "The greatest source of conversation fatigue is the fear of being trapped. On YAPSPACE, you are always in control. The moment a conversation runs its natural course or the energy shifts, one tap concludes the session. No apologies required, no hurt feelings, and zero rating penalties.",
      technicalNote: "Ephemeral room teardown • No chat logs archived",
      visual: (
        <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-hairline space-y-5">
          <div className="flex items-center justify-between text-xs font-mono text-[#646074]">
            <span>ROOM SESSION PROTOCOL</span>
            <span className="text-[#0D0C13] font-semibold">EPHEMERAL</span>
          </div>

          <div className="p-5 bg-[#FFFFFF] rounded-xl border border-hairline text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#FF6B2B]/10 text-[#FF6B2B] flex items-center justify-center mx-auto">
              <LogOut className="w-5 h-5" />
            </div>
            <div>
              <h5 className="font-display font-bold text-sm text-[#0D0C13]">
                1-Tap Sovereign Eject
              </h5>
              <p className="text-xs text-[#646074] mt-1 max-w-xs mx-auto">
                Leaving is always courteous. When either party clicks exit, both are smoothly returned to the bridge with their privacy intact.
              </p>
            </div>
          </div>

          <div className="p-3 bg-[#0D0C13]/5 rounded-lg text-[11px] font-mono text-[#646074] text-center">
            No &ldquo;ghosting&rdquo; guilt • No awkward goodbyes • Zero rating anxiety
          </div>
        </div>
      ),
    },
  ];

  return (
    <section id="how-it-works" className="py-24 bg-[#FFFFFF] border-b border-hairline relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between pb-12 mb-12 border-b border-hairline gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-[#4F39F6]" />
              <span className="text-xs font-mono uppercase tracking-widest text-[#646074] font-semibold">
                Act 02: The Frequency Engine
              </span>
            </div>
            <h2 className="font-display font-black text-4xl sm:text-5xl md:text-6xl text-[#0D0C13] uppercase tracking-tight leading-none">
              HOW TWO WORLDS BECOME <br />
              <span className="font-serif italic font-normal text-[#4F39F6]">one continuous</span>{" "}
              CONVERSATION.
            </h2>
          </div>

          <p className="text-sm sm:text-base text-[#646074] max-w-md font-normal leading-relaxed">
            Not another dating swipe or corporate networking lounge. YAPSPACE is an engineered architecture of mutual dignity, linguistic bridging, and psychological safety.
          </p>
        </div>

        {/* Interactive Staged Console */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Step Selector List (Left 5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            {mechanics.map((m, idx) => {
              const isActive = activeStep === idx;
              return (
                <div
                  key={idx}
                  onClick={() => {
                    sound.playClick();
                    setActiveStep(idx);
                  }}
                  className={`p-6 rounded-2xl border transition-all cursor-pointer select-none ${
                    isActive
                      ? "bg-[#FAF8F5] border-[#0D0C13] shadow-sm"
                      : "bg-[#FFFFFF] border-hairline hover:border-[#0D0C13]/30"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-bold text-[#FF6B2B]">
                      STAGE {m.step}
                    </span>
                    <span className="text-[11px] font-mono text-[#646074]">
                      {m.technicalNote}
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-xl text-[#0D0C13]">
                    {m.title}
                  </h3>
                  <p className="text-xs text-[#646074] mt-1 font-medium">
                    {m.subtitle}
                  </p>

                  {isActive && (
                    <p className="mt-4 pt-4 border-t border-hairline text-xs sm:text-sm text-[#0D0C13]/80 leading-relaxed font-normal animate-fade-in">
                      {m.description}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Interactive Visual Stage (Right 7 Cols) */}
          <div className="lg:col-span-7 bg-[#FAF8F5] rounded-3xl p-6 sm:p-10 border border-hairline">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-hairline text-xs font-mono text-[#646074]">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#00BA7C]" />
                <span className="uppercase tracking-widest font-semibold text-[#0D0C13]">
                  Interactive Component Inspection
                </span>
              </div>
              <span>Stage 0{activeStep + 1} of 03</span>
            </div>

            {/* Active Visual Render */}
            {mechanics[activeStep].visual}

            <div className="mt-6 pt-4 border-t border-hairline flex items-center justify-between">
              <span className="text-xs font-mono text-[#646074]">
                Experience how easy it is to drop in.
              </span>

              <button
                onClick={() => {
                  sound.playPop();
                  onOpenMatchModal();
                }}
                className="px-4 py-2 rounded-lg bg-[#0D0C13] text-[#FAF8F5] hover:bg-[#FF6B2B] transition-colors text-xs font-display font-bold uppercase tracking-wider flex items-center gap-1.5"
              >
                <span>Test Live Pairing Simulation</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
