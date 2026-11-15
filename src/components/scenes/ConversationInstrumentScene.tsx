"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { sound } from "@/lib/audio";
import { Sparkles, Shuffle, ArrowUpRight } from "lucide-react";

interface ConversationInstrumentSceneProps {
  onOpenMatchModal: (topicTitle?: string) => void;
}

export default function ConversationInstrumentScene({
  onOpenMatchModal,
}: ConversationInstrumentSceneProps) {
  const topics = [
    {
      id: "science",
      label: "SCIENCE",
      color: "bg-[#7047FF]",
      textCol: "text-[#FFF8EB]",
      border: "border-[#171521]",
      prompt: "If dark matter interacted with light, the entire night sky would be blinding white.",
      activeSpeakers: "318 exploring",
    },
    {
      id: "politics",
      label: "POLITICS",
      color: "bg-[#171521]",
      textCol: "text-[#D5FF3F]",
      border: "border-[#D5FF3F]",
      prompt: "Can democratic institutions survive algorithms tuned strictly to monetize outrage?",
      activeSpeakers: "520 exploring",
    },
    {
      id: "history",
      label: "HISTORY",
      color: "bg-[#FF6559]",
      textCol: "text-[#FFF8EB]",
      border: "border-[#171521]",
      prompt: "A single hailstorm in July 1788 caused the bread shortage that ignited the French Revolution.",
      activeSpeakers: "264 exploring",
    },
    {
      id: "comedy",
      label: "COMEDY",
      color: "bg-[#65D9FF]",
      textCol: "text-[#171521]",
      border: "border-[#171521]",
      prompt: "Which animal would be the most arrogant if suddenly gifted with human speech?",
      activeSpeakers: "410 exploring",
    },
    {
      id: "philosophy",
      label: "PHILOSOPHY",
      color: "bg-[#D5FF3F]",
      textCol: "text-[#171521]",
      border: "border-[#171521]",
      prompt: "Is free will an evolutionary defense mechanism to stop our brains from nihilism?",
      activeSpeakers: "482 exploring",
    },
    {
      id: "random",
      label: "RANDOM THOUGHTS",
      color: "bg-[#7047FF]",
      textCol: "text-[#D5FF3F]",
      border: "border-[#171521]",
      prompt: "Why does certain classical music make you feel nostalgic for places you have never visited?",
      activeSpeakers: "612 exploring",
    },
  ];

  const [activeTopic, setActiveTopic] = useState(topics[0]);
  const [isSpinning, setIsSpinning] = useState(false);

  const handleSelect = (t: typeof topics[0]) => {
    sound.playPop();
    setActiveTopic(t);
  };

  const handleSurpriseMe = () => {
    sound.playWhoosh();
    setIsSpinning(true);
    let count = 0;
    const interval = setInterval(() => {
      const randomIdx = Math.floor(Math.random() * topics.length);
      setActiveTopic(topics[randomIdx]);
      sound.playClick();
      count++;
      if (count > 6) {
        clearInterval(interval);
        setIsSpinning(false);
        sound.playChime();
      }
    }, 120);
  };

  return (
    <section className="relative min-h-[96vh] w-full bg-[#FAF8F5] py-20 px-4 sm:px-6 lg:px-8 border-b-2 border-[#171521] overflow-hidden select-none flex flex-col justify-between">
      {/* Top Scene Marker */}
      <div className="max-w-7xl mx-auto w-full flex items-center justify-between text-xs font-mono uppercase tracking-widest text-[#171521]/60 z-20">
        <span>SCENE 04 // THE INSTRUMENT</span>
        <button
          onClick={handleSurpriseMe}
          disabled={isSpinning}
          className="px-4 py-2 rounded-full bg-[#171521] text-[#D5FF3F] hover:bg-[#7047FF] hover:text-[#FFF8EB] transition-all flex items-center gap-2 font-bold shadow-md"
        >
          <Shuffle className={`w-3.5 h-3.5 ${isSpinning ? "animate-spin" : ""}`} />
          <span>SURPRISE ME</span>
        </button>
      </div>

      {/* Main Playable Instrument Stage */}
      <div className="relative w-full max-w-6xl mx-auto h-[65vh] my-auto flex items-center justify-center">
        {/* Floating Orbital Topics Around Center */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[30rem] h-[30rem] sm:w-[38rem] sm:h-[38rem] rounded-full border border-dashed border-[#171521]/15 animate-spin [animation-duration:60s]" />
        </div>

        {/* Floating Typographic Objects */}
        <div className="absolute inset-0 flex items-center justify-center">
          {topics.map((t, idx) => {
            const isFocal = activeTopic.id === t.id;
            // Preset angular coordinates for organic scatter
            const angles = [30, 95, 160, 215, 280, 340];
            const angle = angles[idx];
            const radius = 220; // px
            const rad = (angle * Math.PI) / 180;
            const x = Math.cos(rad) * radius;
            const y = Math.sin(rad) * radius;

            return (
              <motion.button
                key={t.id}
                onClick={() => handleSelect(t)}
                animate={
                  isFocal
                    ? { scale: 1.15, zIndex: 30 }
                    : {
                        scale: 0.9,
                        x: x * 0.9,
                        y: y * 0.9,
                        zIndex: 10,
                      }
                }
                whileHover={{ scale: 1.1, zIndex: 25 }}
                className={`absolute px-4 sm:px-6 py-2 sm:py-3 rounded-2xl border-2 font-display font-black text-sm sm:text-base md:text-xl uppercase tracking-wider shadow-lg transition-colors cursor-pointer ${
                  t.color
                } ${t.textCol} ${t.border} ${
                  isFocal ? "hidden" : "block"
                }`}
              >
                {t.label}
              </motion.button>
            );
          })}
        </div>

        {/* Central Active Focal Object */}
        <motion.div
          key={activeTopic.id}
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 350, damping: 25 }}
          className={`relative z-30 max-w-lg w-11/12 p-8 sm:p-10 rounded-3xl border-4 border-[#171521] ${activeTopic.color} ${activeTopic.textCol} shadow-2xl flex flex-col justify-between text-center`}
        >
          <div className="flex items-center justify-between text-xs font-mono mb-4">
            <span className="font-bold opacity-80">SELECTED FREQUENCY</span>
            <span className="font-bold opacity-80">{activeTopic.activeSpeakers}</span>
          </div>

          <h3 className="font-display font-black text-3xl sm:text-5xl md:text-6xl tracking-tighter leading-none mb-4">
            {activeTopic.label}
          </h3>

          <p className="text-sm sm:text-base font-medium opacity-90 leading-relaxed mb-6">
            &ldquo;{activeTopic.prompt}&rdquo;
          </p>

          <button
            onClick={() => {
              sound.playPop();
              onOpenMatchModal(activeTopic.label);
            }}
            className="w-full py-3.5 rounded-2xl bg-[#171521] text-[#D5FF3F] hover:bg-[#FFF8EB] hover:text-[#171521] transition-all font-display font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 border-2 border-[#171521] shadow-md"
          >
            <span>TALK ABOUT {activeTopic.label}</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </motion.div>
      </div>

      {/* Scene Footer */}
      <div className="max-w-7xl mx-auto w-full text-center z-20 pb-2">
        <p className="font-mono text-xs uppercase tracking-widest text-[#171521]/60">
          TAP ANY OBJECT TO LOCK FREQUENCY • PLAYABLE CONVERSATION INSTRUMENT
        </p>
      </div>
    </section>
  );
}
