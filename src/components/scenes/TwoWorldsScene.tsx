"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { sound } from "@/lib/audio";
import { Sparkles, Sliders } from "lucide-react";

export default function TwoWorldsScene() {
  const [connectionLevel, setConnectionLevel] = useState(65); // 0 to 100

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    sound.playClick();
    setConnectionLevel(Number(e.target.value));
  };

  // Distance between worlds shrinks as connectionLevel increases
  const leftX = (100 - connectionLevel) * -1.8;
  const rightX = (100 - connectionLevel) * 1.8;

  return (
    <section className="relative min-h-[95vh] w-full bg-[#171521] text-[#FFF8EB] py-20 px-4 sm:px-6 lg:px-8 border-b-2 border-[#171521] overflow-hidden select-none flex flex-col justify-between">
      {/* Top Scene Marker */}
      <div className="max-w-7xl mx-auto w-full flex items-center justify-between text-xs font-mono uppercase tracking-widest text-[#FFF8EB]/50 z-20">
        <span>SCENE 02 // DUALITY</span>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#D5FF3F] animate-ping" />
          <span className="text-[#D5FF3F] font-bold">RESONANCE: {connectionLevel}%</span>
        </div>
      </div>

      {/* Main Visual Arena: Two Worlds Bridging */}
      <div className="relative w-full max-w-6xl mx-auto h-[60vh] my-auto flex items-center justify-center overflow-hidden">
        {/* World A (Left Node: Electric Violet Character) */}
        <motion.div
          animate={{ x: leftX }}
          transition={{ type: "spring", stiffness: 220, damping: 24 }}
          className="absolute z-10 flex flex-col items-center"
        >
          {/* Abstract Character Body */}
          <div className="relative w-48 h-48 sm:w-64 sm:h-64 rounded-full bg-[#7047FF] border-4 border-[#FFF8EB] flex items-center justify-center shadow-2xl p-6">
            {/* Expressive Graphic Face */}
            <div className="flex items-center gap-6">
              <div className="w-6 h-10 sm:w-8 sm:h-12 bg-[#FFF8EB] rounded-full flex items-center justify-center p-1">
                <motion.div
                  animate={{ x: [0, 4, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-3 h-5 bg-[#171521] rounded-full"
                />
              </div>
              <div className="w-6 h-10 sm:w-8 sm:h-12 bg-[#FFF8EB] rounded-full flex items-center justify-center p-1">
                <motion.div
                  animate={{ x: [0, 4, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-3 h-5 bg-[#171521] rounded-full"
                />
              </div>
            </div>

            {/* Orbiting halo particle */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-[#65D9FF] text-[#171521] text-xs font-mono font-bold rounded-full">
              PUNE // 2:14 AM
            </div>
          </div>

          {/* Character Speech Bubble */}
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="mt-4 px-4 py-2 bg-[#FFF8EB] text-[#171521] text-xs sm:text-sm font-bold font-sans rounded-2xl rounded-tr-none shadow-md"
          >
            &ldquo;Does anyone else feel completely disconnected from their city?&rdquo;
          </motion.div>
        </motion.div>

        {/* Central Audio Wave Interaction when Worlds Meet */}
        {connectionLevel > 40 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="z-20 flex flex-col items-center justify-center pointer-events-none"
          >
            <div className="flex items-center gap-1.5 h-16">
              {[20, 45, 15, 60, 30, 70, 25, 50, 20].map((h, i) => (
                <motion.span
                  key={i}
                  animate={{ height: [h * 0.4, h, h * 0.4] }}
                  transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.1 }}
                  className="w-1.5 bg-[#D5FF3F] rounded-full shadow-lg"
                />
              ))}
            </div>
            <span className="mt-2 text-[10px] font-mono uppercase tracking-widest text-[#D5FF3F] font-bold">
              BRIDGE FREQUENCY SYNCHRONIZED
            </span>
          </motion.div>
        )}

        {/* World B (Right Node: Acid Lime Character) */}
        <motion.div
          animate={{ x: rightX }}
          transition={{ type: "spring", stiffness: 220, damping: 24 }}
          className="absolute z-10 flex flex-col items-center"
        >
          {/* Abstract Character Body */}
          <div className="relative w-48 h-48 sm:w-64 sm:h-64 rounded-full bg-[#D5FF3F] border-4 border-[#FFF8EB] flex items-center justify-center shadow-2xl p-6">
            {/* Expressive Graphic Face */}
            <div className="flex items-center gap-6">
              <div className="w-6 h-10 sm:w-8 sm:h-12 bg-[#171521] rounded-full flex items-center justify-center p-1">
                <motion.div
                  animate={{ x: [0, -4, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-3 h-5 bg-[#D5FF3F] rounded-full"
                />
              </div>
              <div className="w-6 h-10 sm:w-8 sm:h-12 bg-[#171521] rounded-full flex items-center justify-center p-1">
                <motion.div
                  animate={{ x: [0, -4, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-3 h-5 bg-[#D5FF3F] rounded-full"
                />
              </div>
            </div>

            {/* Orbiting halo particle */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-[#FF6559] text-[#FFF8EB] text-xs font-mono font-bold rounded-full">
              MADURAI // 2:14 AM
            </div>
          </div>

          {/* Character Speech Bubble */}
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 3.2, repeat: Infinity }}
            className="mt-4 px-4 py-2 bg-[#FF6559] text-[#FFF8EB] text-xs sm:text-sm font-bold font-sans rounded-2xl rounded-tl-none shadow-md"
          >
            &ldquo;I literally was just staring at the ceiling thinking the same thing.&rdquo;
          </motion.div>
        </motion.div>
      </div>

      {/* Interactive Proximity Control Bar */}
      <div className="max-w-xl mx-auto w-full z-20 bg-[#171521]/90 border-2 border-[#FFF8EB]/20 p-4 rounded-3xl backdrop-blur-md">
        <div className="flex items-center justify-between text-xs font-mono text-[#FFF8EB]/80 mb-2">
          <span>DRAG TO BRING WORLDS TOGETHER</span>
          <span className="text-[#D5FF3F] font-bold">{connectionLevel}% OVERLAP</span>
        </div>
        <input
          type="range"
          min="10"
          max="90"
          value={connectionLevel}
          onChange={handleSliderChange}
          aria-label="Adjust resonance between the two worlds"
          className="w-full accent-[#D5FF3F] cursor-pointer"
        />
        <div className="flex justify-between text-[10px] font-mono text-[#FFF8EB]/40 mt-1">
          <span>Isolated Worlds</span>
          <span>Shared Frequency</span>
        </div>
      </div>

      {/* Scene Footer Caption */}
      <div className="max-w-7xl mx-auto w-full text-center pt-4 z-20">
        <p className="font-display font-bold text-lg sm:text-2xl text-[#D5FF3F]">
          TWO SEPARATE LIVES. ONE SHARED FREQUENCY.
        </p>
      </div>
    </section>
  );
}
