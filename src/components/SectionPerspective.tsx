"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { sound } from "@/lib/audio";
import { CONVERSATION_FRAGMENTS, ConversationFragment } from "@/data/content";

export default function SectionPerspective() {
  const [selectedFrag, setSelectedFrag] = useState<ConversationFragment>(CONVERSATION_FRAGMENTS[0]);

  const handleSelect = (frag: ConversationFragment) => {
    sound.playClick();
    setSelectedFrag(frag);
  };

  return (
    <section
      id="perspectives"
      className="relative w-full py-28 sm:py-36 px-4 sm:px-6 lg:px-12 bg-[#F7F5F0] border-t border-[#E6E2DA] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">
        
        {/* Top Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-16">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-xs uppercase tracking-widest text-[#727771] font-mono">
                SECTION E · THE EMOTIONAL CORE
              </span>
              <span className="w-8 h-[1px] bg-[#E6E2DA]" />
            </div>

            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#18252D] font-display leading-[1.12]">
              Sometimes, a new perspective{" "}
              <span className="font-serif italic font-normal text-[#18252D]">
                is all it takes.
              </span>
            </h2>
          </div>

          <div className="lg:col-span-4">
            <p className="text-sm sm:text-base text-[#727771] leading-relaxed">
              No social performance. No shared acquaintances. Only the rare honesty that surfaces when two strangers have nothing to prove.
            </p>
          </div>
        </div>

        {/* Visual-Led Stage with Overlapping Fragments */}
        <div className="rounded-3xl border border-[#E6E2DA] bg-[#FFFFFF] p-8 sm:p-14 lg:p-16 shadow-[0_12px_40px_-20px_rgba(24,37,45,0.04)]">
          
          {/* Fragment Navigation Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E2DA] pb-6 mb-12">
            <div className="text-xs font-mono text-[#727771] tracking-wider uppercase">
              REAL RECORDED EXCHANGES · ANONYMIZED TRANSCRIPTS
            </div>

            <div className="flex items-center gap-2">
              {CONVERSATION_FRAGMENTS.map((frag, idx) => {
                const isActive = selectedFrag.id === frag.id;
                return (
                  <button
                    key={frag.id}
                    onClick={() => handleSelect(frag)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-mono transition-all duration-300 cursor-pointer ${
                      isActive
                        ? "bg-[#18252D] text-[#F7F5F0] font-medium"
                        : "bg-[#F7F5F0] text-[#727771] hover:text-[#18252D] hover:bg-[#E6E2DA]/50"
                    }`}
                  >
                    <span>CASE 0{idx + 1}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Central Dialogue Scene */}
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedFrag.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
            >
              {/* Dialogue A (Left) */}
              <div className="lg:col-span-5 rounded-2xl bg-[#F7F5F0] border border-[#E6E2DA] p-6 sm:p-8 flex flex-col justify-between min-h-[220px]">
                <div className="flex items-center justify-between text-xs font-mono text-[#727771] border-b border-[#E6E2DA] pb-3 mb-4">
                  <span className="font-bold text-[#18252D]">{selectedFrag.cityA.toUpperCase()}</span>
                  <span>PERSPECTIVE A</span>
                </div>
                <p className="font-serif italic text-base sm:text-lg text-[#18252D] leading-relaxed my-auto">
                  &ldquo;{selectedFrag.snippetA}&rdquo;
                </p>
                <div className="pt-3 border-t border-[#E6E2DA] text-[11px] font-mono text-[#727771] flex items-center justify-between">
                  <span>UNEDITED STATEMENT</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#18252D]" />
                </div>
              </div>

              {/* Center Architectural Connecting Line */}
              <div className="lg:col-span-2 flex flex-col items-center justify-center text-center my-4 lg:my-0">
                <div className="w-[1px] h-12 bg-[#E6E2DA] hidden lg:block" />
                <div className="px-3 py-1.5 rounded-full border border-[#E6E2DA] bg-[#FFFFFF] text-[10px] font-mono text-[#A8B8A2] tracking-wider uppercase whitespace-nowrap shadow-xs my-2">
                  {selectedFrag.topic}
                </div>
                <div className="w-[1px] h-12 bg-[#E6E2DA] hidden lg:block" />
              </div>

              {/* Dialogue B (Right) */}
              <div className="lg:col-span-5 rounded-2xl bg-[#F7F5F0] border border-[#E6E2DA] p-6 sm:p-8 flex flex-col justify-between min-h-[220px]">
                <div className="flex items-center justify-between text-xs font-mono text-[#727771] border-b border-[#E6E2DA] pb-3 mb-4">
                  <span className="font-bold text-[#18252D]">{selectedFrag.cityB.toUpperCase()}</span>
                  <span>PERSPECTIVE B</span>
                </div>
                <p className="font-serif italic text-base sm:text-lg text-[#18252D] leading-relaxed my-auto">
                  &ldquo;{selectedFrag.snippetB}&rdquo;
                </p>
                <div className="pt-3 border-t border-[#E6E2DA] text-[11px] font-mono text-[#727771] flex items-center justify-between">
                  <span>COUNTER-PERSPECTIVE</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#A8B8A2]" />
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Bottom Footnote */}
          <div className="mt-12 pt-6 border-t border-[#E6E2DA] flex items-center justify-between text-xs text-[#727771]">
            <span>TOTAL STRANGERS · 1,400 KM GEOGRAPHIC DISTANCE</span>
            <span>TEXT CONVERSATION TRANSCRIPT</span>
          </div>

        </div>

      </div>
    </section>
  );
}
