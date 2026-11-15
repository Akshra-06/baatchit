"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IndianProfile } from "@/data/portraits";
import { MapPin } from "lucide-react";

interface DynamicPortraitProps {
  profile: IndianProfile;
  maskStyle: React.CSSProperties;
  mouseOffset?: { x: number; y: number };
  shouldReduceMotion?: boolean;
  alignment?: "left" | "right";
  className?: string;
  showBadge?: boolean;
}

export default function DynamicPortrait({
  profile,
  maskStyle,
  mouseOffset = { x: 0, y: 0 },
  shouldReduceMotion = false,
  alignment = "left",
  className = "",
  showBadge = true,
}: DynamicPortraitProps) {
  const [imageError, setImageError] = useState(false);
  const [archError, setArchError] = useState(false);

  // Fallback safe URLs
  const safePersonImage = imageError
    ? "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&q=80&auto=format&fit=crop"
    : profile.image;

  const safeArchImage = archError
    ? "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=600&q=80&auto=format&fit=crop"
    : profile.archImage;

  return (
    <div className={`relative ${className}`}>
      {/* 1. SECONDARY ARCHITECTURAL BACKGROUND LAYER (Enlarged proportionally) */}
      <motion.div
        animate={
          shouldReduceMotion
            ? {}
            : {
                x: mouseOffset.x * (alignment === "left" ? -7 : -9),
                y: mouseOffset.y * (alignment === "left" ? -7 : -9),
              }
        }
        transition={{ type: "spring", stiffness: 60, damping: 25 }}
        className={`absolute z-0 aspect-[4/5] rounded-[42px] overflow-hidden shadow-md border-2 border-[#FAF7F2] ${
          alignment === "left"
            ? "-top-8 -left-8 sm:-top-10 sm:-left-10 w-36 sm:w-44 lg:w-48 xl:w-56"
            : "-top-8 -right-8 sm:-top-10 sm:-right-10 w-40 sm:w-48 lg:w-52 xl:w-60"
        }`}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={safeArchImage}
            src={safeArchImage}
            alt={profile.archAlt}
            onError={() => setArchError(true)}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 0.95, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{
              duration: 0.85,
              ease: [0.16, 1, 0.3, 1] as const,
            }}
            className="w-full h-full object-cover brightness-95"
          />
        </AnimatePresence>
      </motion.div>

      {/* 2. PRIMARY FOREGROUND PORTRAIT (Floating organic mask, enlarged) */}
      <motion.div
        animate={
          shouldReduceMotion
            ? {}
            : {
                x: mouseOffset.x * (alignment === "left" ? -15 : -18),
                y: mouseOffset.y * (alignment === "left" ? -15 : -18),
              }
        }
        transition={{ type: "spring", stiffness: 60, damping: 25 }}
        className="relative z-10"
      >
        {/* Stable Organic Container */}
        <div
          className="overflow-hidden aspect-[3.2/4] w-full shadow-[0_24px_55px_rgba(0,0,0,0.14)] border-2 border-[#FAF7F2] bg-[#E8E4DC]"
          style={maskStyle}
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={safePersonImage}
              src={safePersonImage}
              alt={`Person from ${profile.state}`}
              onError={() => setImageError(true)}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{
                duration: 0.8,
                ease: [0.16, 1, 0.3, 1] as const,
              }}
              className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-700"
              loading="eager"
            />
          </AnimatePresence>
        </div>

        {/* 3. SUBTLE REGION & LANGUAGE BADGE (Appears below mask) */}
        {showBadge && (
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 z-20 whitespace-nowrap">
            <AnimatePresence mode="wait">
              <motion.div
                key={profile.id}
                initial={{ opacity: 0, y: 6, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.92 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className="px-3 py-1.2 rounded-full bg-white/95 backdrop-blur-md border border-[#D8D2C8] shadow-md text-[11px] sm:text-xs font-medium text-[#1A1A1A] flex items-center gap-1.5"
              >
                <MapPin className="w-3 h-3 text-[#C47D68]" />
                <span>{profile.state}</span>
                <span className="text-[#888888] font-normal">·</span>
                <span className={`text-[#C47D68] font-semibold ${profile.fontClass || ""}`}>
                  {profile.language}
                </span>
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </motion.div>

      {/* Decorative Organic Pebble Shapes for Left alignment */}
      {alignment === "left" && (
        <>
          <div className="absolute -bottom-6 -left-8 z-0 w-24 sm:w-28 h-14 sm:h-16 rounded-[40px] bg-[#E8E4DC] opacity-75 -rotate-12 pointer-events-none" />
          <div className="absolute -bottom-3 left-12 z-0 w-16 sm:w-20 h-10 sm:h-12 rounded-[28px] bg-[#D8D2C8] opacity-60 rotate-6 pointer-events-none" />
        </>
      )}
    </div>
  );
}
