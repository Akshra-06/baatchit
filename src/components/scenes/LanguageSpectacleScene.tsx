"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { sound } from "@/lib/audio";
import { Volume2, Sparkles, RefreshCw } from "lucide-react";

export default function LanguageSpectacleScene() {
  const languages = [
    {
      word: "नमस्ते",
      script: "देवनागरी",
      language: "Hindi",
      fontClass: "font-devanagari",
      accent: "#D5FF3F",
      bgCol: "bg-[#7047FF]",
      textCol: "text-[#D5FF3F]",
    },
    {
      word: "નમસ્તે",
      script: "ગુજરાતી",
      language: "Gujarati",
      fontClass: "font-gujarati",
      accent: "#FF6559",
      bgCol: "bg-[#7047FF]",
      textCol: "text-[#FFF8EB]",
    },
    {
      word: "வணக்கம்",
      script: "தமிழ்",
      language: "Tamil",
      fontClass: "font-tamil",
      accent: "#65D9FF",
      bgCol: "bg-[#7047FF]",
      textCol: "text-[#D5FF3F]",
    },
    {
      word: "Hello",
      script: "Latin",
      language: "English",
      fontClass: "font-display",
      accent: "#FFF8EB",
      bgCol: "bg-[#7047FF]",
      textCol: "text-[#FFF8EB]",
    },
  ];

  const [activeLangIndex, setActiveLangIndex] = useState(0);

  // Auto loop the spectacle every 2.4 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveLangIndex((prev) => (prev + 1) % languages.length);
      sound.playClick();
    }, 2400);
    return () => clearInterval(timer);
  }, [languages.length]);

  const current = languages[activeLangIndex];

  return (
    <section className="relative min-h-[95vh] w-full bg-[#7047FF] text-[#FFF8EB] py-20 px-4 sm:px-6 lg:px-8 border-b-2 border-[#171521] overflow-hidden select-none flex flex-col justify-between">
      {/* Top Scene Marker */}
      <div className="max-w-7xl mx-auto w-full flex items-center justify-between text-xs font-mono uppercase tracking-widest text-[#FFF8EB]/70 z-20">
        <span>SCENE 03 // THE SPECTACLE</span>
        <div className="flex items-center gap-2">
          {languages.map((l, i) => (
            <button
              key={l.language}
              onClick={() => {
                sound.playPop();
                setActiveLangIndex(i);
              }}
              className={`px-3 py-1 rounded-full text-xs font-mono font-bold transition-all ${
                activeLangIndex === i
                  ? "bg-[#D5FF3F] text-[#171521] scale-105"
                  : "bg-[#FFF8EB]/10 text-[#FFF8EB] hover:bg-[#FFF8EB]/20"
              }`}
            >
              {l.language}
            </button>
          ))}
        </div>
      </div>

      {/* Signature Multilingual Typography Stage */}
      <div className="relative w-full max-w-5xl mx-auto h-[60vh] my-auto flex flex-col items-center justify-center text-center z-10">
        {/* Animated Soundwave Rings Behind Typography */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <motion.div
            animate={{ scale: [0.9, 1.4, 0.9], opacity: [0.2, 0.5, 0.2] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
            className="w-72 h-72 sm:w-96 sm:h-96 md:w-[32rem] md:h-[32rem] rounded-full border-2 border-[#D5FF3F]/30"
          />
          <motion.div
            animate={{ scale: [1, 1.7, 1], opacity: [0.1, 0.35, 0.1] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute w-96 h-96 sm:w-[28rem] sm:h-[28rem] md:w-[42rem] md:h-[42rem] rounded-full border border-[#FFF8EB]/20"
          />
        </div>

        {/* The Enormous Multilingual Word Transformation */}
        <div className="h-44 sm:h-56 md:h-64 flex items-center justify-center overflow-hidden z-20">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.word}
              initial={{ y: 80, opacity: 0, scale: 0.9 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -80, opacity: 0, scale: 1.1 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center justify-center"
            >
              <span
                className={`${current.fontClass} font-black text-6xl sm:text-8xl md:text-9xl lg:text-[10rem] tracking-tight leading-none ${current.textCol} drop-shadow-md select-none`}
              >
                {current.word}
              </span>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Script Identity Pill */}
        <div className="mt-4 z-20 flex items-center gap-3">
          <div className="px-4 py-1.5 rounded-full bg-[#171521] text-[#D5FF3F] text-xs font-mono font-bold tracking-widest border border-[#D5FF3F]/30">
            {current.language.toUpperCase()} • {current.script}
          </div>
          <span className="text-xs font-mono text-[#FFF8EB]/70">
            Real-Time Multilingual Bridge
          </span>
        </div>

        {/* Animated Waveform Equalizer Line */}
        <div className="mt-8 flex items-center justify-center gap-1.5 h-10 z-20">
          {[12, 28, 16, 36, 20, 32, 14, 40, 22, 34, 16, 26, 14, 30].map((h, i) => (
            <motion.span
              key={i}
              animate={{ height: [h * 0.4, h, h * 0.4] }}
              transition={{ duration: 1, repeat: Infinity, delay: (i % 5) * 0.12 }}
              className="w-1.5 bg-[#D5FF3F] rounded-full shadow-sm"
            />
          ))}
        </div>
      </div>

      {/* Bottom Caption */}
      <div className="max-w-7xl mx-auto w-full text-center z-20 pb-4">
        <p className="font-display font-black text-xl sm:text-3xl text-[#D5FF3F] uppercase tracking-wider">
          DIFFERENT LANGUAGES. ONE CONVERSATION.
        </p>
        <span className="text-xs font-mono text-[#FFF8EB]/60 mt-1 block">
          Speak in your mother tongue. The other person understands in theirs.
        </span>
      </div>
    </section>
  );
}
