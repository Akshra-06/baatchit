"use client";

import React from "react";
import { motion, useInView } from "framer-motion";
import { ArrowRight } from "lucide-react";

interface FinalCTAProps {
  onPrimaryCta: () => void;
}

export default function FinalCTA({ onPrimaryCta }: FinalCTAProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, margin: "-80px" });

  return (
    <section
      ref={containerRef}
      className="relative w-full py-28 sm:py-36 bg-[#FAF7F2] overflow-hidden border-t border-[#D8D2C8]/50"
    >
      {/* Subtle background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-[#C47D68]/6 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-4xl mx-auto px-6 sm:px-8 text-center">
        {/* Category tag */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 mb-6"
        >
          <span className="w-2 h-2 rounded-full bg-[#C47D68]" />
          <span className="text-xs uppercase tracking-[0.2em] text-[#C47D68] font-medium">
            Begin the conversation
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] as const }}
          className="text-4xl sm:text-6xl md:text-7xl font-display font-bold tracking-tight text-[#1A1A1A] leading-[1.05] max-w-3xl mx-auto mb-6"
        >
          Make room for a{" "}
          <span className="font-serif italic font-normal text-[#C47D68]">
            new conversation.
          </span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-base sm:text-lg text-[#6B6B6B] max-w-xl mx-auto mb-10 leading-relaxed font-normal"
        >
          No profiles to polish, no followers to impress. Just real people, honest thoughts, and genuine curiosity across India.
        </motion.p>

        {/* Primary CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="flex items-center justify-center"
        >
          <button
            type="button"
            onClick={onPrimaryCta}
            className="px-9 py-4 rounded-full bg-[#1A1A1A] text-[#F5F0E8] hover:bg-[#2D2D2D] text-sm font-medium inline-flex items-center justify-center gap-2.5 group transition-all duration-300 shadow-md hover:shadow-lg cursor-pointer"
          >
            <span>Let&apos;s talk</span>
            <ArrowRight className="w-4 h-4 text-[#C47D68] group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>

        {/* Micro reassurance notes */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-[#999999]"
        >
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#8B9E82]" />
            Free &amp; completely private
          </span>
          <span>•</span>
          <span>Real conversations</span>
          <span>•</span>
          <span>10+ Indian languages supported</span>
        </motion.div>
      </div>
    </section>
  );
}
