"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { sound } from "@/lib/audio";
import { MULTILINGUAL_PHRASES, MultilingualPhrase } from "@/data/content";
import { Play, Pause } from "lucide-react";

export default function SectionLanguage() {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  // Cycle languages every 3.2 seconds if playing
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % MULTILINGUAL_PHRASES.length);
      sound.playClick();
    }, 3200);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const currentPhrase: MultilingualPhrase = MULTILINGUAL_PHRASES[currentIndex];

  const handleSelectLanguage = (idx: number) => {
    sound.playClick();
    setCurrentIndex(idx);
    setIsPlaying(false); // Pause so user can study the script
  };

  const togglePlay = () => {
    sound.playClick();
    setIsPlaying((prev) => !prev);
  };

  return (
    <section
      id="languages"
      className="relative w-full py-28 sm:py-36 px-4 sm:px-6 lg:px-12 bg-[#18252D] text-[#F7F5F0] overflow-hidden"
    >
      {/* Background Architectural Subtle Grid Lines */}
      <div className="absolute inset-0 pointer-events-none opacity-10">
        <div className="max-w-7xl mx-auto h-full grid grid-cols-6 sm:grid-cols-12 border-x border-[#F7F5F0]/20">
          {Array.from({ length: 11 }).map((_, i) => (
            <div key={i} className="border-r border-[#F7F5F0]/10 h-full" />
          ))}
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">
        
        {/* Top Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-16">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-xs uppercase tracking-widest text-[#A8B8A2] font-mono">
                SECTION C · SIGNATURE SHOWCASE
              </span>
              <span className="w-8 h-[1px] bg-[#A8B8A2]/40" />
            </div>

            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F7F5F0] font-display leading-[1.12]">
              Language should never{" "}
              <span className="font-serif italic font-normal text-[#A8B8A2]">
                be a wall.
              </span>
            </h2>
          </div>

          <div className="lg:col-span-4">
            <p className="text-sm sm:text-base text-[#F7F5F0]/70 leading-relaxed font-normal">
              Across India, hundreds of dialects carry centuries of poetry, emotion, and everyday wit. Sincere curiosity bridges what grammar separates.
            </p>
          </div>
        </div>

        {/* The Signature Product Stage */}
        <div className="rounded-3xl border border-[#F7F5F0]/10 bg-[#20313B]/70 backdrop-blur-sm p-8 sm:p-14 lg:p-20 flex flex-col justify-between shadow-[0_20px_50px_rgba(0,0,0,0.25)]">
          
          {/* Top Status & Controls */}
          <div className="flex items-center justify-between border-b border-[#F7F5F0]/10 pb-6 text-xs font-mono text-[#F7F5F0]/60">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#A8B8A2] animate-pulse" />
              <span className="tracking-widest uppercase">
                SCRIPT DEMONSTRATION · {currentPhrase.language.toUpperCase()} ({currentPhrase.script.toUpperCase()})
              </span>
            </div>

            <button
              onClick={togglePlay}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#F7F5F0]/20 hover:border-[#A8B8A2] text-[#F7F5F0] transition-colors"
            >
              {isPlaying ? <Pause className="w-3 h-3 text-[#A8B8A2]" /> : <Play className="w-3 h-3 text-[#A8B8A2]" />}
              <span className="text-[11px] font-mono">{isPlaying ? "PAUSE" : "PLAY"}</span>
            </button>
          </div>

          {/* Central Typographic Showcase with Text Masking */}
          <div className="my-14 sm:my-20 flex flex-col items-center justify-center text-center">
            
            <div className="h-28 sm:h-36 flex items-center justify-center overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentPhrase.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -24 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col items-center"
                >
                  <div
                    className={`text-4xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tight text-[#F7F5F0] font-medium ${currentPhrase.fontClass}`}
                  >
                    {currentPhrase.phrase}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Translation & Cultural Caption */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`trans-${currentPhrase.id}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="mt-6 flex flex-col items-center gap-2"
              >
                <div className="text-sm sm:text-base font-serif italic text-[#A8B8A2]">
                  &ldquo;{currentPhrase.meaning}&rdquo;
                </div>
                <div className="text-xs uppercase tracking-widest text-[#F7F5F0]/40 font-mono">
                  {currentPhrase.language}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Architectural Minimal Soundwave Pulse */}
            <div className="mt-10 flex items-center justify-center gap-1.5 h-8">
              {[4, 12, 24, 18, 30, 16, 8, 22, 14, 6].map((h, i) => (
                <motion.div
                  key={i}
                  animate={{
                    height: isPlaying ? [h, Math.max(4, (h * 1.5) % 32), h] : h,
                    opacity: isPlaying ? [0.4, 0.9, 0.4] : 0.4,
                  }}
                  transition={{
                    duration: 1.2,
                    repeat: Infinity,
                    delay: i * 0.08,
                    ease: "easeInOut",
                  }}
                  className="w-[2px] rounded-full bg-[#A8B8A2]"
                  style={{ height: `${h}px` }}
                />
              ))}
            </div>

            {/* Required Signature Caption */}
            <div className="mt-6 text-sm text-[#F7F5F0]/80 tracking-wide font-normal">
              Your language. Their perspective. One conversation.
            </div>

          </div>

          {/* Bottom Interactive Language Switcher Bar */}
          <div className="border-t border-[#F7F5F0]/10 pt-6">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              {MULTILINGUAL_PHRASES.map((item, idx) => {
                const isSelected = currentIndex === idx;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectLanguage(idx)}
                    className={`px-3 py-1.5 rounded-full text-xs transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? "bg-[#A8B8A2] text-[#18252D] font-medium shadow-sm"
                        : "border border-[#F7F5F0]/15 text-[#F7F5F0]/70 hover:border-[#F7F5F0]/40 hover:text-[#F7F5F0]"
                    }`}
                  >
                    <span>{item.language}</span>
                  </button>
                );
              })}
            </div>

            {/* Honest Product Roadmap Note */}
            <div className="mt-8 text-center text-[11px] text-[#F7F5F0]/40 font-mono max-w-xl mx-auto leading-relaxed">
              TRANSLATION ROADMAP: Currently, our platform connects individuals in shared mutually spoken languages while honoring regional native accents. Automated real-time translation between Indian languages is actively in research.
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
