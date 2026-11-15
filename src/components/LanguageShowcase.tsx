"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { MULTILINGUAL_PHRASES } from "@/data/content";

export default function LanguageShowcase() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });
  const [currentIdx, setCurrentIdx] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const interval = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % MULTILINGUAL_PHRASES.length);
    }, 2800);
    return () => clearInterval(interval);
  }, [isInView]);

  const current = MULTILINGUAL_PHRASES[currentIdx];

  return (
    <section
      ref={sectionRef}
      id="languages"
      className="relative w-full py-32 sm:py-40 bg-[#F5F0E8] overflow-hidden"
    >
      {/* Subtle background texture */}
      <div className="absolute inset-0 opacity-[0.03]">
        <div
          className="w-full h-full"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, #1A1A1A 1px, transparent 0)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12">
        {/* Section Label */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-xs uppercase tracking-[0.2em] text-[#C47D68] font-medium mb-6 text-center"
        >
          Every language
        </motion.p>

        {/* Central Typography Stage */}
        <div className="flex flex-col items-center justify-center text-center min-h-[40vh]">
          {/* Large Phrase Display */}
          <div className="h-32 sm:h-40 md:h-48 flex items-center justify-center overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -30, filter: "blur(8px)" }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] as const }}
                className="flex flex-col items-center"
              >
                <span
                  className={`text-5xl sm:text-7xl md:text-8xl lg:text-[7rem] font-medium tracking-tight text-[#1A1A1A] ${current.fontClass}`}
                >
                  {current.phrase}
                </span>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Translation & Language Label */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`meta-${current.id}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, delay: 0.15 }}
              className="mt-6 flex flex-col items-center gap-2"
            >
              <span className="font-serif italic text-lg sm:text-xl text-[#6B6B6B]">
                &ldquo;{current.meaning}&rdquo;
              </span>
              <span className="text-xs uppercase tracking-[0.15em] text-[#C47D68] font-medium">
                {current.language} · {current.script}
              </span>
            </motion.div>
          </AnimatePresence>

          {/* Minimal waveform accent */}
          <div className="mt-10 flex items-center justify-center gap-[3px] h-8">
            {[5, 14, 22, 18, 28, 12, 8, 20, 16, 6, 10, 24].map((h, i) => (
              <motion.div
                key={i}
                animate={
                  isInView
                    ? {
                        height: [h, Math.max(4, h * 1.4), h],
                        opacity: [0.3, 0.7, 0.3],
                      }
                    : {}
                }
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                  delay: i * 0.06,
                  ease: "easeInOut",
                }}
                className="w-[2px] rounded-full bg-[#C47D68]"
                style={{ height: `${h}px` }}
              />
            ))}
          </div>
        </div>

        {/* Bottom Language Dots */}
        <div className="mt-12 flex items-center justify-center gap-3">
          {MULTILINGUAL_PHRASES.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => setCurrentIdx(idx)}
              className={`w-2 h-2 rounded-full transition-all duration-300 cursor-pointer ${
                currentIdx === idx
                  ? "bg-[#C47D68] scale-125"
                  : "bg-[#D8D2C8] hover:bg-[#6B6B6B]"
              }`}
              aria-label={`Show ${item.language}`}
            />
          ))}
        </div>

        {/* Caption */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="mt-8 text-center text-sm text-[#6B6B6B] max-w-lg mx-auto"
        >
          Your language. Their perspective. One conversation.
        </motion.p>
      </div>
    </section>
  );
}
