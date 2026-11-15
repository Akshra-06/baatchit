"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { sound } from "@/lib/audio";
import { Sparkles, Shuffle } from "lucide-react";

export default function WorldOfThoughtsScene() {
  const [rearrangeKey, setRearrangeKey] = useState(0);

  const thoughts = [
    { text: "SCIENCE", bg: "bg-[#7047FF]", textCol: "text-[#FFF8EB]", size: "text-4xl sm:text-6xl md:text-7xl", rotate: -4, x: "left-[8%]", y: "top-[15%]" },
    { text: "GOSSIP", bg: "bg-[#D5FF3F]", textCol: "text-[#171521]", size: "text-3xl sm:text-5xl md:text-6xl", rotate: 6, x: "right-[12%]", y: "top-[18%]" },
    { text: "PHILOSOPHY", bg: "bg-[#171521]", textCol: "text-[#D5FF3F]", size: "text-5xl sm:text-7xl md:text-8xl", rotate: -2, x: "left-[14%]", y: "top-[42%]" },
    { text: "COMEDY", bg: "bg-[#FF6559]", textCol: "text-[#FFF8EB]", size: "text-4xl sm:text-6xl", rotate: 8, x: "right-[16%]", y: "top-[48%]" },
    { text: "HISTORY", bg: "bg-[#65D9FF]", textCol: "text-[#171521]", size: "text-3xl sm:text-5xl", rotate: -6, x: "left-[6%]", y: "bottom-[20%]" },
    { text: "DREAMS", bg: "bg-[#7047FF]", textCol: "text-[#D5FF3F]", size: "text-4xl sm:text-6xl md:text-7xl", rotate: 3, x: "right-[28%]", y: "bottom-[16%]" },
    { text: "CHAOS", bg: "bg-[#D5FF3F]", textCol: "text-[#171521]", size: "text-4xl sm:text-7xl", rotate: -10, x: "left-[36%]", y: "top-[26%]" },
  ];

  const handleRearrange = () => {
    sound.playWhoosh();
    setRearrangeKey((prev) => prev + 1);
  };

  return (
    <section className="relative min-h-[95vh] w-full bg-[#FAF8F5] py-20 px-4 sm:px-6 lg:px-8 border-t-2 border-b-2 border-[#171521] overflow-hidden select-none flex flex-col justify-between">
      {/* Top Scene Marker */}
      <div className="max-w-7xl mx-auto w-full flex items-center justify-between text-xs font-mono uppercase tracking-widest text-[#171521]/60 z-20">
        <span>SCENE 01 // ORBIT</span>
        <button
          onClick={handleRearrange}
          className="px-3 py-1.5 rounded-full bg-[#171521] text-[#D5FF3F] hover:bg-[#7047FF] hover:text-[#FFF8EB] transition-colors flex items-center gap-1.5 font-bold"
        >
          <Shuffle className="w-3.5 h-3.5" />
          <span>REARRANGE CONSTELLATION ↻</span>
        </button>
      </div>

      {/* Spacious Animated Thought Universe */}
      <div className="relative w-full max-w-6xl mx-auto h-[65vh] my-auto flex items-center justify-center">
        {thoughts.map((item, index) => {
          const randomOffset = ((rearrangeKey * 47 + index * 23) % 40) - 20;

          return (
            <motion.div
              key={`${index}-${rearrangeKey}`}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{
                scale: 1,
                opacity: 1,
                y: [0, (index % 2 === 0 ? -12 : 12) + randomOffset, 0],
                rotate: item.rotate + (rearrangeKey % 2 === 0 ? 3 : -3),
              }}
              transition={{
                duration: 4 + (index % 3),
                repeat: Infinity,
                ease: "easeInOut",
              }}
              whileHover={{ scale: 1.12, rotate: 0 }}
              onClick={handleRearrange}
              className={`absolute ${item.x} ${item.y} ${item.bg} ${item.textCol} px-5 sm:px-8 py-2.5 sm:py-4 rounded-3xl border-3 border-[#171521] shadow-xl cursor-pointer hover:shadow-2xl z-10 transition-shadow`}
            >
              <span className={`font-display font-black ${item.size} uppercase tracking-tighter leading-none block`}>
                {item.text}
              </span>
            </motion.div>
          );
        })}

        {/* Center Minimal Typographic Anchor */}
        <div className="z-0 text-center pointer-events-none opacity-30">
          <p className="font-display font-black text-6xl sm:text-8xl md:text-9xl text-[#171521] uppercase tracking-tighter leading-none">
            THOUGHTS
          </p>
          <span className="font-mono text-sm tracking-widest text-[#171521]">
            EVERY HEAD CONTAINS A WORLD
          </span>
        </div>
      </div>

      {/* Scene Bottom One-Line Caption */}
      <div className="max-w-7xl mx-auto w-full flex flex-col sm:flex-row items-center justify-between text-center sm:text-left gap-2 text-xs font-mono text-[#171521]/70 z-20">
        <p className="font-bold text-sm sm:text-base font-sans text-[#171521]">
          &ldquo;You have thoughts. Someone out there has time.&rdquo;
        </p>
        <span>SCROLL TO CONNECT TWO WORLDS ↓</span>
      </div>
    </section>
  );
}
