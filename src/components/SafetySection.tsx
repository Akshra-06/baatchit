"use client";

import React, { useState } from "react";
import { sound } from "@/lib/audio";
import { ShieldCheck, EyeOff, Lock, Ban, FileText, Check, X } from "lucide-react";

export default function SafetySection() {
  const [showGuidelines, setShowGuidelines] = useState(false);

  const commitments = [
    {
      num: "01",
      title: "No Public Identity or Social Graph",
      desc: "YAPSPACE will never build a public profile, follow count, or social graph. You cannot be searched, indexed by search engines, or followed by curious acquaintances.",
    },
    {
      num: "02",
      title: "Ephemeral Dialogue by Architecture",
      desc: "Text conversations and chat streams are processed in memory on edge relay nodes and are permanently vaporized when a room closes. We do not transcribe to train third-party advertising models.",
    },
    {
      num: "03",
      title: "The Sovereign 1-Tap Eject Key",
      desc: "You always retain complete autonomy. Leaving a room requires one click. It is an engineered right, never considered impolite or punitive.",
    },
    {
      num: "04",
      title: "Immediate Machine-Level Banning",
      desc: "Harassment, communal vitriol, threats, and unsolicited explicit behavior result in immediate, permanent hardware-level exclusion from the platform.",
    },
  ];

  return (
    <section id="manifesto" className="py-24 bg-[#0D0C13] text-[#FAF8F5] border-b border-hairline-dark relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between pb-12 mb-12 border-b border-hairline-dark gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-[#00BA7C]" />
              <span className="text-xs font-mono uppercase tracking-widest text-[#FAF8F5]/60 font-semibold">
                Act 06: The Safety & Dignity Manifesto
              </span>
            </div>
            <h2 className="font-display font-black text-4xl sm:text-5xl md:text-6xl text-[#FAF8F5] uppercase tracking-tight leading-none">
              OPEN CONVERSATIONS. <br />
              <span className="font-serif italic font-normal text-[#00BA7C]">clear</span>{" "}
              BOUNDARIES.
            </h2>
          </div>

          <p className="text-sm sm:text-base text-[#FAF8F5]/70 max-w-md font-normal leading-relaxed">
            Psychological safety is not a marketing checkbox. It is the prerequisite for two human beings to share what they truly think without fear.
          </p>
        </div>

        {/* 4 Architectural Commitments Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {commitments.map((c, i) => (
            <div
              key={i}
              className="p-8 rounded-2xl bg-[#15141E] border border-hairline-dark space-y-4"
            >
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#FF6B2B] font-bold">PILLAR {c.num}</span>
                <span className="text-[#FAF8F5]/40">BY ARCHITECTURE</span>
              </div>

              <h3 className="font-display font-bold text-2xl text-[#FAF8F5]">
                {c.title}
              </h3>

              <p className="text-sm text-[#FAF8F5]/70 leading-relaxed font-normal">
                {c.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Honest Disclosure & Community Code Trigger */}
        <div className="p-8 rounded-2xl bg-[#1D1C28] border border-hairline-dark flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <h4 className="font-display font-bold text-lg text-[#FAF8F5]">
              Honest Engineering Status: Staged Alpha Cohort
            </h4>
            <p className="text-xs text-[#FAF8F5]/60 max-w-xl">
              We never fabricate live production claims. End-to-end encrypted real-time messaging and our multilingual translation models are currently in closed testing with initial cohort members.
            </p>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              setShowGuidelines(true);
            }}
            className="px-5 py-3 rounded-xl bg-[#FAF8F5] text-[#0D0C13] hover:bg-[#FF6B2B] hover:text-[#FAF8F5] transition-colors text-xs font-display font-bold uppercase tracking-wider flex items-center gap-2 flex-shrink-0"
          >
            <FileText className="w-4 h-4" />
            <span>Read Community Code</span>
          </button>
        </div>
      </div>

      {/* Community Guidelines Modal */}
      {showGuidelines && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D0C13]/85 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FAF8F5] text-[#0D0C13] rounded-3xl p-8 max-w-lg w-full border border-hairline shadow-2xl space-y-5 animate-fade-in">
            <div className="flex items-center justify-between pb-4 border-b border-hairline">
              <h3 className="font-display font-black text-xl uppercase">
                The YAPSPACE Community Covenant
              </h3>
              <button
                onClick={() => setShowGuidelines(false)}
                className="text-xs font-mono font-bold p-1 hover:text-[#FF6B2B] flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Close</span>
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-[#0D0C13]/85 leading-relaxed">
              <p><strong>1. Good Faith Dialogue:</strong> YAPSPACE is for genuine curiosity. Rhetorical ambushes, gotcha traps, or trolling are strictly forbidden.</p>
              <p><strong>2. Respect Personal Boundaries:</strong> If a conversation partner prefers not to answer where they live or details of their family, respect it instantly.</p>
              <p><strong>3. Zero Hate Speech:</strong> Bigotry based on religion, caste, gender, region, or language results in immediate and permanent hardware-level ban.</p>
              <p><strong>4. Freedom to Eject:</strong> Leaving a room is always polite. Nobody owes anyone indefinite conversation time.</p>
            </div>

            <button
              onClick={() => {
                sound.playPop();
                setShowGuidelines(false);
              }}
              className="w-full py-3 bg-[#0D0C13] text-[#FAF8F5] font-display font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-[#FF6B2B] transition-colors"
            >
              I Commit to the Covenant
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
