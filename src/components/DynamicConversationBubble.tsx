"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";

export interface ConversationPrompt {
  text: string;
  lang: string;
  fontClass?: string;
}

interface DynamicConversationBubbleProps {
  currentPrompt: ConversationPrompt;
  accentColor?: string;
  waveBgColor?: string;
  className?: string;
  alignment?: "left" | "right";
  isMobileCompact?: boolean;
}

export default function DynamicConversationBubble({
  currentPrompt,
  accentColor = "#C47D68",
  waveBgColor = "rgba(196, 125, 104, 0.15)",
  className = "",
  alignment = "left",
  isMobileCompact = false,
}: DynamicConversationBubbleProps) {
  return (
    <div
      className={`bg-white/95 backdrop-blur-md rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.06)] border border-[#E8E4DC] transition-all duration-300 ${
        isMobileCompact
          ? "px-3.5 py-2.5 max-w-[260px] min-h-[58px]"
          : "px-4 py-3 min-w-[210px] max-w-[260px] sm:max-w-[280px] min-h-[68px]"
      } flex items-center gap-3 ${className}`}
    >
      {/* Restrained audio-wave indicator */}
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
        style={{ backgroundColor: waveBgColor }}
        aria-hidden="true"
      >
        <div className="flex items-center gap-[2px]">
          <motion.span
            animate={{ height: ["8px", "14px", "8px"] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
            className="w-[2.5px] rounded-full"
            style={{ backgroundColor: accentColor }}
          />
          <motion.span
            animate={{ height: ["14px", "8px", "14px"] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
            className="w-[2.5px] rounded-full"
            style={{ backgroundColor: accentColor }}
          />
          <motion.span
            animate={{ height: ["10px", "16px", "10px"] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
            className="w-[2.5px] rounded-full"
            style={{ backgroundColor: accentColor }}
          />
        </div>
      </div>

      {/* Dynamic Animated Content with fixed height container to prevent layout shift */}
      <div className="flex-1 min-w-0 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPrompt.text}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{
              duration: 0.35,
              ease: [0.16, 1, 0.3, 1] as const,
            }}
            className="flex flex-col"
          >
            <p
              className={`text-[13px] sm:text-sm text-[#1A1A1A] font-semibold leading-snug line-clamp-2 ${
                currentPrompt.fontClass || ""
              }`}
            >
              {currentPrompt.text}
            </p>
            <span className="text-[10px] sm:text-[11px] text-[#888888] font-sans mt-0.5 font-normal tracking-wide">
              {currentPrompt.lang}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
