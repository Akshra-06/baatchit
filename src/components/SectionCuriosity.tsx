"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { sound } from "@/lib/audio";
import { Sparkles, ArrowRight } from "lucide-react";

interface TopicWord {
  id: string;
  word: string;
  category: string;
  thought: string;
  number: string;
}

const TOPIC_WORDS: TopicWord[] = [
  {
    id: "science",
    word: "science",
    category: "PHYSICS & UNKNOWN",
    thought: "Does time genuinely flow, or do we merely navigate a static dimensional fabric?",
    number: "01",
  },
  {
    id: "history",
    word: "history",
    category: "MEMORY & EMPIRE",
    thought: "What ordinary modern habit will look utterly surreal two centuries from now?",
    number: "02",
  },
  {
    id: "philosophy",
    word: "philosophy",
    category: "ETHICS & CONSCIOUSNESS",
    thought: "Can a belief be completely sincere if you have never risked losing face over it?",
    number: "03",
  },
  {
    id: "culture",
    word: "culture",
    category: "FOLKLORE & RITUAL",
    thought: "Why does a lullaby in a language you don't speak still carry its precise sorrow?",
    number: "04",
  },
  {
    id: "life",
    word: "life",
    category: "QUIET TURNING POINTS",
    thought: "What was the most consequential decision in your life that you made without realizing it?",
    number: "05",
  },
];

export default function SectionCuriosity() {
  const [activeTopic, setActiveTopic] = useState<TopicWord>(TOPIC_WORDS[0]);

  const handleSelect = (topic: TopicWord) => {
    sound.playClick();
    setActiveTopic(topic);
  };

  return (
    <section
      id="curiosity"
      className="relative w-full py-28 sm:py-36 px-4 sm:px-6 lg:px-12 bg-[#F7F5F0] border-t border-[#E6E2DA] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">
        
        {/* Section Top Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-20">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-xs uppercase tracking-widest text-[#727771] font-mono">
                SECTION A · THE PREMISE
              </span>
              <span className="w-8 h-[1px] bg-[#E6E2DA]" />
            </div>
            
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#18252D] font-display leading-[1.12]">
              Every mind has its{" "}
              <span className="font-serif italic font-normal text-[#18252D]">
                own world.
              </span>
            </h2>
          </div>

          <div className="lg:col-span-4">
            <p className="text-sm sm:text-base text-[#727771] leading-relaxed font-normal">
              We pass hundreds of strangers every week whose internal libraries of obsession, memory, and wonder remain completely closed to us. A single sincere question unlocks that world.
            </p>
          </div>
        </div>

        {/* Typographic Constellation — NO CARD GRIDS */}
        <div className="relative w-full rounded-3xl border border-[#E6E2DA] bg-[#FFFFFF] p-8 sm:p-14 lg:p-20 shadow-[0_12px_40px_-20px_rgba(24,37,45,0.04)] overflow-hidden">
          
          {/* Subtle Background Orbital Geometry */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
            <div className="w-[500px] h-[500px] rounded-full border border-[#E6E2DA] border-dashed" />
            <div className="w-[740px] h-[740px] rounded-full border border-[#E6E2DA]/60" />
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left: Typographic Constellation Arrangement */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="text-xs font-mono text-[#727771] tracking-wider uppercase mb-2">
                SELECT A FREQUENCY TO LISTEN
              </div>

              <div className="flex flex-wrap items-baseline gap-x-6 gap-y-4">
                {TOPIC_WORDS.map((topic) => {
                  const isActive = activeTopic.id === topic.id;
                  return (
                    <button
                      key={topic.id}
                      onClick={() => handleSelect(topic)}
                      className="group relative inline-flex items-baseline gap-2 transition-all duration-300 text-left cursor-pointer"
                    >
                      <span className="font-mono text-xs text-[#727771] group-hover:text-[#18252D]">
                        {topic.number}
                      </span>
                      <span
                        className={`text-3xl sm:text-4xl lg:text-5xl font-display transition-all duration-300 ${
                          isActive
                            ? "font-bold text-[#18252D] underline decoration-[#A8B8A2] decoration-2 underline-offset-8"
                            : "font-normal text-[#18252D]/40 group-hover:text-[#18252D]/80"
                        }`}
                      >
                        {topic.word}
                      </span>
                      {isActive && (
                        <span className="w-2 h-2 rounded-full bg-[#A8B8A2] inline-block animate-pulse" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 pt-6 border-t border-[#E6E2DA] flex items-center gap-4 text-xs font-mono text-[#727771]">
                <span>CURATED THOUGHT STREAM</span>
                <span>·</span>
                <span>NO PREPARED SCRIPTS</span>
              </div>
            </div>

            {/* Right: Thought Resonator Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#E6E2DA] bg-[#F7F5F0] p-6 sm:p-8 relative min-h-[220px] flex flex-col justify-between">
                
                <div className="flex items-center justify-between text-[11px] font-mono text-[#727771] border-b border-[#E6E2DA] pb-3">
                  <span className="tracking-widest uppercase">{activeTopic.category}</span>
                  <span className="text-[#18252D] font-bold">{activeTopic.number} / 05</span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTopic.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="my-6"
                  >
                    <p className="font-serif italic text-lg sm:text-xl text-[#18252D] leading-relaxed">
                      &ldquo;{activeTopic.thought}&rdquo;
                    </p>
                  </motion.div>
                </AnimatePresence>

                <div className="pt-3 border-t border-[#E6E2DA] flex items-center justify-between text-xs text-[#727771]">
                  <span className="font-mono text-[11px]">ORDINARY CURIOSITY</span>
                  <div className="flex items-center gap-1 text-[#18252D] font-medium text-xs">
                    <span>Unrehearsed dialogue</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#A8B8A2]" />
                  </div>
                </div>

              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
