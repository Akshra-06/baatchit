"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { sound } from "@/lib/audio";
import { ArrowUpRight, Volume2, VolumeX, Sparkles, MessageSquare } from "lucide-react";

interface HeroSceneProps {
  onOpenMatchModal: () => void;
}

export default function HeroScene({ onOpenMatchModal }: HeroSceneProps) {
  const phrases = ["SAY SOMETHING.", "MEET SOMEONE.", "TALK ABOUT ANYTHING."];
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [isColliding, setIsColliding] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  // Cycle kinetic typography every 2.8 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % phrases.length);
      sound.playPop();
    }, 2800);
    return () => clearInterval(interval);
  }, [phrases.length]);

  const toggleSound = () => {
    const next = sound.toggleMute();
    setIsMuted(next);
  };

  const handleBubbleClick = () => {
    sound.playWhoosh();
    setIsColliding(true);
    setTimeout(() => setIsColliding(false), 900);
  };

  return (
    <section className="relative min-h-[96vh] w-full flex flex-col justify-between overflow-hidden bg-[#FFF8EB] pt-6 pb-10 px-4 sm:px-6 lg:px-8 select-none">
      {/* Top Floating Minimal Nav Bar */}
      <div className="max-w-7xl mx-auto w-full flex items-center justify-between z-30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#171521] text-[#D5FF3F] flex items-center justify-center font-display font-black text-lg shadow-sm">
            Y
          </div>
          <span className="font-display font-black text-2xl tracking-tighter text-[#171521]">
            YAPSPACE
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleSound}
            aria-label={isMuted ? "Unmute audio effects" : "Mute audio effects"}
            className="p-2.5 rounded-full bg-[#171521]/5 hover:bg-[#171521]/10 text-[#171521] transition-colors flex items-center gap-1.5 text-xs font-mono"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-[#FF6559]" /> : <Volume2 className="w-4 h-4 text-[#7047FF]" />}
            <span className="hidden sm:inline font-bold">{isMuted ? "SFX OFF" : "SFX ON"}</span>
          </button>

          <button
            onClick={() => {
              sound.playPop();
              onOpenMatchModal();
            }}
            className="px-5 py-2.5 rounded-full bg-[#171521] text-[#FFF8EB] hover:bg-[#7047FF] transition-all font-display font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-sm"
          >
            <span>LET&apos;S TALK</span>
            <ArrowUpRight className="w-4 h-4 text-[#D5FF3F]" />
          </button>
        </div>
      </div>

      {/* Centerpiece: Kinetic Typography & Two Orbiting Enormous Speech Bubbles */}
      <div className="relative flex-1 flex flex-col items-center justify-center my-auto w-full max-w-6xl mx-auto z-20">
        {/* Kinetic Hero Typography */}
        <div className="h-28 sm:h-36 md:h-44 flex items-center justify-center text-center overflow-hidden mb-6 sm:mb-8">
          <AnimatePresence mode="wait">
            <motion.h1
              key={phraseIndex}
              initial={{ y: 90, opacity: 0, scale: 0.95 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -90, opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="font-display font-black text-5xl sm:text-7xl md:text-8xl lg:text-9xl text-[#171521] uppercase tracking-tighter leading-none"
            >
              {phrases[phraseIndex] === "SAY SOMETHING." && (
                <span>
                  SAY <span className="text-[#7047FF]">SOMETHING.</span>
                </span>
              )}
              {phrases[phraseIndex] === "MEET SOMEONE." && (
                <span>
                  MEET <span className="text-[#FF6559]">SOMEONE.</span>
                </span>
              )}
              {phrases[phraseIndex] === "TALK ABOUT ANYTHING." && (
                <span>
                  TALK ABOUT <span className="text-[#7047FF] underline decoration-[#D5FF3F] decoration-8">ANYTHING.</span>
                </span>
              )}
            </motion.h1>
          </AnimatePresence>
        </div>

        {/* The Two Enormous Interactive Colliding Speech Bubbles */}
        <div
          onClick={handleBubbleClick}
          className="relative w-full max-w-4xl h-72 sm:h-84 md:h-96 flex items-center justify-center cursor-pointer group"
          title="Click to collide the speech bubbles!"
        >
          {/* Bubble A (Left): Electric Violet with Hindi lettering */}
          <motion.div
            animate={
              isColliding
                ? { x: 70, scale: 1.12, rotate: 6 }
                : { x: [0, 15, 0], y: [0, -14, 0], rotate: [-2, 3, -2] }
            }
            transition={
              isColliding
                ? { type: "spring", stiffness: 450, damping: 20 }
                : { duration: 5, repeat: Infinity, ease: "easeInOut" }
            }
            className="absolute left-[4%] sm:left-[12%] md:left-[16%] w-44 h-44 sm:w-60 sm:h-60 md:w-72 md:h-72 rounded-full rounded-br-none bg-[#7047FF] text-[#FFF8EB] p-6 sm:p-8 flex flex-col justify-between shadow-xl transition-shadow group-hover:shadow-2xl border-4 border-[#171521]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#D5FF3F] font-bold">
                PERSPECTIVE 01 // DEVANAGARI
              </span>
              <Sparkles className="w-4 h-4 text-[#D5FF3F]" />
            </div>

            <div className="my-auto">
              <span className="font-devanagari font-bold text-4xl sm:text-5xl md:text-6xl text-[#D5FF3F] block leading-none">
                सुनो
              </span>
              <span className="text-xs sm:text-sm font-sans font-medium text-[#FFF8EB]/80 mt-1 block">
                &ldquo;कुछ अनकहा कहना है?&rdquo;
              </span>
            </div>

            <div className="text-[10px] font-mono text-[#FFF8EB]/60">
              Varanasi Node • Frequency locked
            </div>
          </motion.div>

          {/* Spark of Connection in the Middle */}
          <motion.div
            animate={{ scale: [0.85, 1.25, 0.85], rotate: [0, 180, 360] }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            className="z-10 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#171521] text-[#D5FF3F] flex items-center justify-center shadow-lg border-2 border-[#D5FF3F]"
          >
            <Sparkles className="w-6 h-6 text-[#D5FF3F]" />
          </motion.div>

          {/* Bubble B (Right): Acid Lime with English Lettering */}
          <motion.div
            animate={
              isColliding
                ? { x: -70, scale: 1.12, rotate: -6 }
                : { x: [0, -15, 0], y: [0, 14, 0], rotate: [2, -3, 2] }
            }
            transition={
              isColliding
                ? { type: "spring", stiffness: 450, damping: 20 }
                : { duration: 5.2, repeat: Infinity, ease: "easeInOut" }
            }
            className="absolute right-[4%] sm:right-[12%] md:right-[16%] w-44 h-44 sm:w-60 sm:h-60 md:w-72 md:h-72 rounded-full rounded-bl-none bg-[#D5FF3F] text-[#171521] p-6 sm:p-8 flex flex-col justify-between shadow-xl transition-shadow group-hover:shadow-2xl border-4 border-[#171521]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#7047FF] font-bold">
                PERSPECTIVE 02 // ENGLISH
              </span>
              <MessageSquare className="w-4 h-4 text-[#171521]" />
            </div>

            <div className="my-auto">
              <span className="font-display font-black text-4xl sm:text-5xl md:text-6xl text-[#171521] block leading-none">
                HELLO
              </span>
              <span className="text-xs sm:text-sm font-sans font-bold text-[#171521]/80 mt-1 block">
                &ldquo;I&apos;m all ears. Tell me.&rdquo;
              </span>
            </div>

            <div className="text-[10px] font-mono text-[#171521]/60">
              Chennai Node • Sub-180ms Bridge
            </div>
          </motion.div>
        </div>

        {/* Hero Bottom Prominent CTA */}
        <div className="mt-8 flex flex-col items-center gap-3">
          <button
            onClick={() => {
              sound.playPop();
              onOpenMatchModal();
            }}
            className="px-10 py-5 rounded-full bg-[#171521] text-[#D5FF3F] hover:bg-[#7047FF] hover:text-[#FFF8EB] transition-all transform hover:scale-105 font-display font-black text-lg sm:text-xl uppercase tracking-wider flex items-center gap-3 shadow-xl border-2 border-[#171521]"
          >
            <span>LET&apos;S TALK</span>
            <span className="text-2xl font-mono">↗</span>
          </button>

          <span className="text-xs font-mono text-[#171521]/50 tracking-wider">
            Scroll to experience the story ↓
          </span>
        </div>
      </div>

      {/* Subtle Bottom Marquee Accent */}
      <div className="max-w-7xl mx-auto w-full pt-4 border-t border-[#171521]/10 flex items-center justify-between text-[11px] font-mono text-[#171521]/60">
        <span>80% VISUAL • 20% TEXT</span>
        <span className="hidden sm:inline">AN INDIA-FIRST MULTILINGUAL CONNECTION FILM</span>
        <span>TAP TO EXPLORE</span>
      </div>
    </section>
  );
}
