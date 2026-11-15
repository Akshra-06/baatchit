"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { sound } from "@/lib/audio";
import { CURATED_TOPICS, CuratedTopic } from "@/data/content";
import { ArrowUpRight, Shuffle, Sparkles } from "lucide-react";

interface SectionTopicsProps {
  onOpenMatchModal: (topicTitle?: string) => void;
}

export default function SectionTopics({ onOpenMatchModal }: SectionTopicsProps) {
  const [selectedTopic, setSelectedTopic] = useState<CuratedTopic>(CURATED_TOPICS[0]);

  const handleSelect = (topic: CuratedTopic) => {
    sound.playClick();
    setSelectedTopic(topic);
  };

  const handleSurpriseMe = () => {
    sound.playChime();
    const otherTopics = CURATED_TOPICS.filter((t) => t.id !== selectedTopic.id);
    const randomTopic = otherTopics[Math.floor(Math.random() * otherTopics.length)];
    setSelectedTopic(randomTopic);
  };

  return (
    <section
      id="topics"
      className="relative w-full py-28 sm:py-36 px-4 sm:px-6 lg:px-12 bg-[#F7F5F0] border-t border-[#E6E2DA] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">
        
        {/* Top Header & Surprise Me CTA */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-16">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-xs uppercase tracking-widest text-[#727771] font-mono">
                SECTION D · THE EXPLORER
              </span>
              <span className="w-8 h-[1px] bg-[#E6E2DA]" />
            </div>

            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#18252D] font-display leading-[1.12]">
              Choose what{" "}
              <span className="font-serif italic font-normal text-[#18252D]">
                interests you.
              </span>
            </h2>
          </div>

          <div className="lg:col-span-4 flex flex-col sm:flex-row sm:items-center justify-between lg:justify-end gap-4">
            <p className="text-sm text-[#727771] leading-relaxed">
              Or arrive without an agenda and let serendipity dictate the journey.
            </p>
            <button
              onClick={handleSurpriseMe}
              className="px-4 py-2.5 rounded-full border border-[#18252D]/20 bg-[#FFFFFF] hover:bg-[#18252D] hover:text-[#F7F5F0] text-[#18252D] transition-all duration-300 text-xs font-mono uppercase tracking-wider flex items-center gap-2 shrink-0 group cursor-pointer shadow-sm"
            >
              <Shuffle className="w-3.5 h-3.5 text-[#A8B8A2] group-hover:rotate-180 transition-transform duration-500" />
              <span>Surprise me</span>
            </button>
          </div>
        </div>

        {/* Restrained Editorial Explorer Layout — Typography & Whitespace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          
          {/* Left Column: Curated Typographic List */}
          <div className="lg:col-span-5 flex flex-col border-t border-[#E6E2DA]">
            {CURATED_TOPICS.map((topic) => {
              const isActive = selectedTopic.id === topic.id;
              return (
                <button
                  key={topic.id}
                  onClick={() => handleSelect(topic)}
                  className={`w-full py-5 px-3 flex items-center justify-between border-b border-[#E6E2DA] transition-all duration-300 text-left cursor-pointer group ${
                    isActive
                      ? "bg-[#FFFFFF] border-l-2 border-l-[#18252D] pl-4 shadow-sm"
                      : "hover:bg-[#FFFFFF]/50 hover:pl-4"
                  }`}
                >
                  <div className="flex items-baseline gap-4">
                    <span
                      className={`font-mono text-xs transition-colors duration-200 ${
                        isActive ? "text-[#18252D] font-bold" : "text-[#727771] group-hover:text-[#18252D]"
                      }`}
                    >
                      {topic.number}
                    </span>
                    <span
                      className={`text-lg sm:text-xl font-display transition-colors duration-200 ${
                        isActive
                          ? "font-bold text-[#18252D]"
                          : "font-normal text-[#18252D]/70 group-hover:text-[#18252D]"
                      }`}
                    >
                      {topic.title}
                    </span>
                  </div>

                  <span
                    className={`w-2 h-2 rounded-full transition-all duration-300 ${
                      isActive ? "bg-[#A8B8A2] scale-100" : "bg-transparent scale-0"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right Column: Editorial Reading & Prompt Card */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedTopic.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-3xl border border-[#E6E2DA] bg-[#FFFFFF] p-8 sm:p-12 lg:p-14 shadow-[0_12px_40px_-20px_rgba(24,37,45,0.04)] flex flex-col justify-between min-h-[460px] relative overflow-hidden"
              >
                {/* Background Architectural Mark */}
                <div className="absolute top-8 right-8 font-mono text-5xl font-black text-[#18252D]/5 select-none pointer-events-none">
                  {selectedTopic.number}
                </div>

                <div>
                  <div className="flex items-center gap-3 text-xs font-mono text-[#727771] border-b border-[#E6E2DA] pb-4 mb-6">
                    <span className="uppercase tracking-widest">{selectedTopic.title}</span>
                    <span>·</span>
                    <span>CATALOG REF {selectedTopic.number}</span>
                  </div>

                  <div className="text-xs uppercase tracking-wider text-[#A8B8A2] font-mono mb-2">
                    {selectedTopic.editorialSub}
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-serif italic text-[#18252D] leading-snug my-6">
                    &ldquo;{selectedTopic.prompt}&rdquo;
                  </h3>

                  <p className="text-sm text-[#727771] leading-relaxed max-w-xl">
                    {selectedTopic.reflection}
                  </p>
                </div>

                {/* Card Action & Footnote */}
                <div className="mt-10 pt-6 border-t border-[#E6E2DA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="text-xs text-[#727771] font-mono">
                    CURATED BY REAL CONVERSATION DIRECTORS
                  </div>

                  <button
                    onClick={() => {
                      sound.playClick();
                      onOpenMatchModal(selectedTopic.title);
                    }}
                    className="px-5 py-2.5 rounded-full bg-[#18252D] text-[#F7F5F0] hover:bg-[#20313B] active:scale-98 transition-all duration-300 text-xs font-medium tracking-tight flex items-center justify-center gap-2 group w-full sm:w-auto"
                  >
                    <span>Start with this topic</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#A8B8A2] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

        </div>

      </div>
    </section>
  );
}
