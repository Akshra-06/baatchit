"use client";

import React, { useRef, useEffect, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Play } from "lucide-react";
import DynamicConversationBubble from "@/components/DynamicConversationBubble";
import DynamicPortrait from "@/components/DynamicPortrait";
import { LEFT_INDIAN_PROFILES, RIGHT_INDIAN_PROFILES } from "@/data/portraits";

export default function HeroSection({ onPrimaryCta }: { onPrimaryCta: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const isReduced = shouldReduceMotion ?? false;

  /* Scroll Parallax */
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const scrollLeftY = useTransform(scrollYProgress, [0, 1], [0, 50]);
  const scrollRightY = useTransform(scrollYProgress, [0, 1], [0, 70]);

  /* Desktop Mouse Cursor Parallax */
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (isReduced) return;
    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      if (innerWidth < 1024) return;
      const x = (e.clientX / innerWidth - 0.5) * 2;
      const y = (e.clientY / innerHeight - 0.5) * 2;
      setMousePos({ x, y });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [isReduced]);

  /* Dynamic Profile Transitions — Independent timing for Left & Right */
  const [leftIndex, setLeftIndex] = useState(0);
  const [rightIndex, setRightIndex] = useState(0);
  const [activeSignal, setActiveSignal] = useState<"left" | "right">("left");

  // Cycle Left Side every 5.2 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setLeftIndex((prev) => {
        const next = (prev + 1) % LEFT_INDIAN_PROFILES.length;
        const preloadIdx = (next + 1) % LEFT_INDIAN_PROFILES.length;
        const img = new Image();
        img.src = LEFT_INDIAN_PROFILES[preloadIdx].image;
        return next;
      });
      setActiveSignal("left");
    }, 5200);

    return () => clearInterval(timer);
  }, []);

  // Cycle Right Side every 5.8 seconds, offset by 2.6 seconds so they never change simultaneously
  useEffect(() => {
    let rightTimer: NodeJS.Timeout;
    const initialDelay = setTimeout(() => {
      setRightIndex((prev) => {
        const next = (prev + 1) % RIGHT_INDIAN_PROFILES.length;
        const preloadIdx = (next + 1) % RIGHT_INDIAN_PROFILES.length;
        const img = new Image();
        img.src = RIGHT_INDIAN_PROFILES[preloadIdx].image;
        return next;
      });
      setActiveSignal("right");

      rightTimer = setInterval(() => {
        setRightIndex((prev) => {
          const next = (prev + 1) % RIGHT_INDIAN_PROFILES.length;
          const preloadIdx = (next + 1) % RIGHT_INDIAN_PROFILES.length;
          const img = new Image();
          img.src = RIGHT_INDIAN_PROFILES[preloadIdx].image;
          return next;
        });
        setActiveSignal("right");
      }, 5800);
    }, 2600);

    return () => {
      clearTimeout(initialDelay);
      if (rightTimer) clearInterval(rightTimer);
    };
  }, []);

  const currentLeft = LEFT_INDIAN_PROFILES[leftIndex];
  const currentRight = RIGHT_INDIAN_PROFILES[rightIndex];

  return (
    <section
      ref={containerRef}
      className="relative min-h-[94vh] lg:min-h-screen w-full bg-[#F5F0E8] pt-24 sm:pt-28 pb-0 overflow-hidden flex flex-col justify-between"
    >
      {/* ============================================================== */}
      {/* LIVING BACKGROUND LAYER (Ambient glow & connecting path)       */}
      {/* ============================================================== */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 select-none">
        {/* Soft Ambient Floating Orbs */}
        <motion.div
          animate={
            isReduced
              ? {}
              : {
                  x: [0, 24, -18, 0],
                  y: [0, -24, 18, 0],
                  opacity: [0.35, 0.55, 0.35],
                }
          }
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 left-[10%] w-[420px] h-[280px] rounded-full bg-[#E8E4DC]/65 blur-3xl"
        />

        <motion.div
          animate={
            isReduced
              ? {}
              : {
                  x: [0, -24, 20, 0],
                  y: [0, 22, -20, 0],
                  opacity: [0.25, 0.48, 0.25],
                }
          }
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute top-1/3 right-[10%] w-[480px] h-[300px] rounded-full bg-[#C47D68]/10 blur-3xl"
        />

        {/* Dynamic Curved SVG Connecting Line Across Both Sides */}
        <svg
          className="absolute top-[34%] lg:top-[40%] left-0 w-full h-44 opacity-40 hidden lg:block"
          viewBox="0 0 1440 180"
          fill="none"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M 160 90 C 380 160, 520 30, 720 90 C 920 150, 1060 30, 1280 90"
            stroke="#C47D68"
            strokeWidth="1.25"
            strokeDasharray="5 7"
            className="opacity-70"
          />

          {!isReduced && (
            <motion.circle
              r="4.5"
              fill="#C47D68"
              animate={{
                cx: activeSignal === "left" ? [200, 720, 1240] : [1240, 720, 200],
                cy: activeSignal === "left" ? [90, 85, 90] : [90, 85, 90],
                opacity: [0.15, 0.85, 0.15],
                scale: [0.8, 1.25, 0.8],
              }}
              transition={{
                duration: 2.6,
                ease: "easeInOut",
              }}
            />
          )}
        </svg>
      </div>

      {/* ============================================================== */}
      {/* MAIN CONTAINER — Extended width to bring portraits outward     */}
      {/* ============================================================== */}
      <div className="max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 w-full relative z-10 flex-1 flex flex-col justify-center">

        {/* ------------------------------------------------------------ */}
        {/* DESKTOP LAYOUT (3 Rebalanced Regions, Enlarged Portraits)    */}
        {/* ------------------------------------------------------------ */}
        <div
          className="hidden lg:grid items-center gap-4 xl:gap-8 pt-2 pb-6 min-h-[72vh]"
          style={{
            gridTemplateColumns:
              "minmax(270px, 350px) minmax(440px, 1fr) minmax(270px, 350px)",
          }}
        >
          {/* 1. LEFT REGION: SIGNIFICANTLY ENLARGED PORTRAIT + BUBBLE BELOW */}
          <div className="relative flex flex-col items-start justify-center space-y-6">
            <motion.div
              style={{ y: scrollLeftY }}
              animate={
                isReduced
                  ? {}
                  : {
                      y: [-8, 7, -8],
                      x: [-4, 6, -4],
                      rotate: [-1.2, 1.2, -1.2],
                    }
              }
              transition={{
                duration: 8.4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="relative w-[270px] xl:w-[325px] 2xl:w-[350px] cursor-default"
            >
              <DynamicPortrait
                profile={currentLeft}
                alignment="left"
                maskStyle={{
                  borderRadius: "44% 56% 40% 60% / 50% 45% 55% 50%",
                }}
                mouseOffset={mousePos}
                shouldReduceMotion={isReduced}
              />
            </motion.div>

            {/* Dynamic Conversation Bubble for Left Speaker — Positioned safely in left column below */}
            <motion.div
              animate={
                isReduced
                  ? {}
                  : {
                      y: [3, -5, 3],
                    }
              }
              transition={{
                duration: 6.2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="w-full max-w-[270px] xl:max-w-[290px] pt-1 z-20 hover:-translate-y-1 transition-transform duration-300"
            >
              <DynamicConversationBubble
                currentPrompt={{
                  text: currentLeft.prompt,
                  lang: `${currentLeft.state} · ${currentLeft.language}`,
                  fontClass: currentLeft.fontClass,
                }}
                accentColor="#C47D68"
                waveBgColor="rgba(196, 125, 104, 0.15)"
              />
            </motion.div>
          </div>

          {/* 2. CENTER REGION: PROTECTED EDITORIAL HEADLINE, SUBTITLE, CTAs */}
          <div className="flex flex-col items-center text-center px-4 xl:px-6 z-10 w-full max-w-[540px] xl:max-w-[560px] mx-auto select-text">
            <h1 className="text-[clamp(2.4rem,3.7vw,4.1rem)] font-display font-bold leading-[1.04] tracking-tight text-[#1A1A1A]">
              <span className="block">Real</span>
              <span className="font-serif italic font-normal text-[#C47D68] block my-0.5">
                conversations.
              </span>
              <span className="block whitespace-nowrap">New perspectives.</span>
            </h1>

            <p className="mt-5 text-[15px] sm:text-base text-[#6B6B6B] max-w-[420px] leading-relaxed">
              Talk to strangers across India about anything.
              <br className="hidden sm:inline" />
              Any language. Any topic.{" "}
              <strong className="text-[#1A1A1A] font-semibold">Always real.</strong>
            </p>

            <div className="mt-8 flex items-center justify-center gap-4 flex-wrap">
              <button
                type="button"
                onClick={onPrimaryCta}
                className="px-7 py-3.5 rounded-full bg-[#1A1A1A] text-[#F5F0E8] hover:bg-[#2D2D2D] text-sm font-medium flex items-center gap-2.5 group transition-all duration-300 shadow-md hover:shadow-lg cursor-pointer"
              >
                <span>Let&apos;s talk</span>
                <ArrowRight className="w-4 h-4 text-[#C47D68] group-hover:translate-x-1 transition-transform duration-200" />
              </button>

              <a
                href="#how-it-works"
                className="flex items-center gap-2.5 text-sm text-[#6B6B6B] hover:text-[#1A1A1A] transition-colors group cursor-pointer py-2 px-3"
              >
                <div className="w-8 h-8 rounded-full border border-[#D8D2C8] flex items-center justify-center group-hover:border-[#1A1A1A] transition-colors">
                  <Play className="w-3.5 h-3.5 ml-0.5 text-[#1A1A1A]" />
                </div>
                <span>See how it works</span>
              </a>
            </div>
          </div>

          {/* 3. RIGHT REGION: BUBBLE ABOVE + SIGNIFICANTLY ENLARGED PORTRAIT + SCRIPT NOTE */}
          <div className="relative flex flex-col items-end justify-center space-y-6">
            {/* Dynamic Conversation Bubble for Right Speaker — Positioned safely in right column above */}
            <motion.div
              animate={
                isReduced
                  ? {}
                  : {
                      y: [-4, 4, -4],
                    }
              }
              transition={{
                duration: 6.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="w-full max-w-[270px] xl:max-w-[290px] pb-1 z-20 hover:-translate-y-1 transition-transform duration-300"
            >
              <DynamicConversationBubble
                currentPrompt={{
                  text: currentRight.prompt,
                  lang: `${currentRight.state} · ${currentRight.language}`,
                  fontClass: currentRight.fontClass,
                }}
                accentColor="#8B9E82"
                waveBgColor="rgba(139, 158, 130, 0.18)"
              />
            </motion.div>

            <motion.div
              style={{ y: scrollRightY }}
              animate={
                isReduced
                  ? {}
                  : {
                      y: [7, -9, 7],
                      x: [5, -4, 5],
                      rotate: [1.4, -1.1, 1.4],
                    }
              }
              transition={{
                duration: 10.2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="relative w-[270px] xl:w-[325px] 2xl:w-[350px] cursor-default"
            >
              <DynamicPortrait
                profile={currentRight}
                alignment="right"
                maskStyle={{
                  borderRadius: "56% 44% 54% 46% / 46% 54% 46% 54%",
                }}
                mouseOffset={mousePos}
                shouldReduceMotion={isReduced}
              />

              {/* Handwritten Script Accent Note */}
              <div className="mt-3 font-serif italic text-sm xl:text-base text-[#C47D68]/85 text-right leading-tight select-none -rotate-1 pr-1">
                Different worlds. Same curiosity.
              </div>
            </motion.div>
          </div>
        </div>

        {/* ------------------------------------------------------------ */}
        {/* MOBILE & TABLET LAYOUT (< 1024px)                            */}
        {/* Sequence: 1. Headline, 2. Text, 3. CTA, 4. Portraits, 5. Bubbles*/}
        {/* ------------------------------------------------------------ */}
        <div className="flex lg:hidden flex-col items-center text-center py-4 space-y-6 sm:space-y-8">
          
          {/* 1. Headline — tuned for mobile viewports */}
          <h1 className="text-[clamp(1.9rem,6.8vw,3.25rem)] font-display font-bold leading-[1.06] tracking-tight text-[#1A1A1A] px-2">
            <span>Real </span>
            <span className="font-serif italic font-normal text-[#C47D68]">
              conversations.
            </span>
            <br />
            <span>New perspectives.</span>
          </h1>

          {/* 2. Supporting Text */}
          <p className="text-sm sm:text-base text-[#6B6B6B] max-w-sm sm:max-w-md leading-relaxed px-4">
            Talk to strangers across India about anything.
            <br />
            Any language. Any topic.{" "}
            <strong className="text-[#1A1A1A] font-semibold">Always real.</strong>
          </p>

          {/* 3. Primary & Secondary CTA */}
          <div className="flex items-center justify-center gap-3 sm:gap-4 flex-wrap w-full px-4">
            <button
              type="button"
              onClick={onPrimaryCta}
              className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-[#1A1A1A] text-[#F5F0E8] hover:bg-[#2D2D2D] text-sm font-medium flex items-center justify-center gap-2.5 group transition-all duration-300 shadow-md cursor-pointer"
            >
              <span>Let&apos;s talk</span>
              <ArrowRight className="w-4 h-4 text-[#C47D68] group-hover:translate-x-1 transition-transform" />
            </button>

            <a
              href="#how-it-works"
              className="flex items-center justify-center gap-2 text-sm text-[#6B6B6B] hover:text-[#1A1A1A] transition-colors py-2 px-3"
            >
              <div className="w-7 h-7 rounded-full border border-[#D8D2C8] flex items-center justify-center">
                <Play className="w-3 h-3 ml-0.5 text-[#1A1A1A]" />
              </div>
              <span>See how it works</span>
            </a>
          </div>

          {/* 4. Dynamic Portraits Dual Composition */}
          <div className="relative flex items-center justify-center pt-2 pb-2">
            {/* Left Portrait */}
            <motion.div
              animate={
                isReduced
                  ? {}
                  : {
                      y: [-4, 4, -4],
                      rotate: [-1, 1, -1],
                    }
              }
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              className="relative w-[140px] sm:w-[175px] z-10"
            >
              <DynamicPortrait
                profile={currentLeft}
                alignment="left"
                maskStyle={{ borderRadius: "44% 56% 40% 60% / 50% 45% 55% 50%" }}
                shouldReduceMotion={isReduced}
                showBadge={false}
              />
            </motion.div>

            {/* Right Portrait */}
            <motion.div
              animate={
                isReduced
                  ? {}
                  : {
                      y: [4, -4, 4],
                      rotate: [1, -1, 1],
                    }
              }
              transition={{ duration: 8.5, repeat: Infinity, ease: "easeInOut" }}
              className="relative w-[140px] sm:w-[175px] -ml-6 sm:-ml-10 z-20"
            >
              <DynamicPortrait
                profile={currentRight}
                alignment="right"
                maskStyle={{ borderRadius: "56% 44% 54% 46% / 46% 54% 46% 54%" }}
                shouldReduceMotion={isReduced}
                showBadge={false}
              />
            </motion.div>
          </div>

          {/* 5. Compact Dynamic Conversation Bubbles */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full px-4 max-w-lg">
            <DynamicConversationBubble
              currentPrompt={{
                text: currentLeft.prompt,
                lang: `${currentLeft.state} · ${currentLeft.language}`,
                fontClass: currentLeft.fontClass,
              }}
              accentColor="#C47D68"
              waveBgColor="rgba(196, 125, 104, 0.15)"
              isMobileCompact={true}
              className="w-full sm:w-auto"
            />
            <DynamicConversationBubble
              currentPrompt={{
                text: currentRight.prompt,
                lang: `${currentRight.state} · ${currentRight.language}`,
                fontClass: currentRight.fontClass,
              }}
              accentColor="#8B9E82"
              waveBgColor="rgba(139, 158, 130, 0.18)"
              isMobileCompact={true}
              className="w-full sm:w-auto"
            />
          </div>
        </div>

      </div>

      {/* ============================================================== */}
      {/* HORIZONTAL LANGUAGE BAR                                        */}
      {/* ============================================================== */}
      <LanguageBar />
    </section>
  );
}

/* ========= Horizontal Language Bar ========= */
function LanguageBar() {
  const [activeIdx, setActiveIdx] = useState(3);

  const languages = [
    { label: "हिंदी", fontClass: "font-devanagari" },
    { label: "English", fontClass: "" },
    { label: "मराठी", fontClass: "font-devanagari" },
    { label: "ગુજરાતી", fontClass: "font-gujarati" },
    { label: "ಕನ್ನಡ", fontClass: "font-kannada" },
    { label: "தமிழ்", fontClass: "font-tamil" },
    { label: "తెలుగు", fontClass: "" },
    { label: "বাংলা", fontClass: "font-bengali" },
    { label: "ਪੰਜਾਬੀ", fontClass: "font-gurmukhi" },
    { label: "മലയാളം", fontClass: "" },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % languages.length);
    }, 3200);
    return () => clearInterval(interval);
  }, [languages.length]);

  return (
    <div className="mt-8 sm:mt-12 border-t border-[#D8D2C8]/60 py-5 sm:py-6">
      <div className="max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 flex items-center justify-between gap-4 overflow-x-auto scrollbar-none">
        {/* Left: Terracotta dot + subtle rule */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="w-2.5 h-2.5 rounded-full bg-[#C47D68]" />
          <span className="w-12 sm:w-20 h-[1px] bg-[#D8D2C8]" />
        </div>

        {/* Center: Language items */}
        <div className="flex items-center gap-4 sm:gap-8 justify-center">
          {languages.map((lang, idx) => (
            <button
              key={lang.label}
              onClick={() => setActiveIdx(idx)}
              className={`text-xs sm:text-sm md:text-base whitespace-nowrap transition-all duration-300 cursor-pointer ${lang.fontClass} ${
                activeIdx === idx
                  ? "text-[#C47D68] font-bold scale-105"
                  : "text-[#6B6B6B] hover:text-[#1A1A1A]"
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>

        {/* Right: Circle button with + */}
        <button
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[#D8D2C8] flex items-center justify-center text-[#6B6B6B] hover:text-[#1A1A1A] hover:border-[#1A1A1A] transition-colors shrink-0 text-sm cursor-pointer"
          title="More Indian languages"
        >
          +
        </button>
      </div>
    </div>
  );
}
