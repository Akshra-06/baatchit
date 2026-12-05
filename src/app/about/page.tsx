"use client";

import React, { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { ArrowRight, Compass, Globe2, MessageSquareText, Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useLetsTalkNavigation } from "@/hooks/useLetsTalkNavigation";

const IMAGES = {
  heroConversation: {
    src: "https://images.unsplash.com/photo-1792404317302-d27cef544623?w=1400&q=85&auto=format&fit=crop",
    alt: "Two Indian men seated on a sunlit verandah engaged in warm conversation",
    width: 1400,
    height: 788,
  },
  heroPortrait: {
    src: "https://images.unsplash.com/photo-1759840278381-bf7d5e332050?w=1000&q=85&auto=format&fit=crop",
    alt: "Warm upper-body portrait of an Indian woman smiling in a red kurta",
    width: 1000,
    height: 1500,
  },
  problemPortrait: {
    src: "https://images.unsplash.com/photo-1759851683916-b1aee28f28a2?w=1000&q=85&auto=format&fit=crop",
    alt: "Candid upper-body portrait of a smiling Indian man seated comfortably with folded hands",
    width: 1000,
    height: 1250,
  },
  visionCafe: {
    src: "https://images.unsplash.com/photo-1544456203-9e84b31c8cb9?w=1400&q=85&auto=format&fit=crop",
    alt: "Two women talking face to face across a sunlit courtyard table",
    width: 1400,
    height: 1050,
  },
  differenceChai: {
    src: "https://images.unsplash.com/photo-1768757076530-514fa55aed28?w=1000&q=85&auto=format&fit=crop",
    alt: "Older Indian man pouring steaming chai in warm natural street light",
    width: 1000,
    height: 1333,
  },
};

const REASONS = [
  {
    number: "01",
    title: "When you want to talk, without knowing where to begin",
    description:
      "Sometimes we want to talk, reflect, or share what is on our mind — but don't know whom to reach out to.",
  },
  {
    number: "02",
    title: "Ideas waiting beyond familiar circles",
    description:
      "Meeting people outside our usual circles can introduce us to new ideas, lived stories, and unexpected perspectives.",
  },
  {
    number: "03",
    title: "Connection shouldn't stop at a border or language",
    description:
      "Language and geographical boundaries shouldn't prevent people from connecting with curiosity and warmth.",
  },
];

const DIFFERENCES = [
  {
    icon: Compass,
    number: "01",
    title: "Connect beyond your circle",
    description: "Meet people with different experiences and perspectives.",
    accentColor: "#C47D68",
  },
  {
    icon: Globe2,
    number: "02",
    title: "Speak your language",
    description: "Make conversations more accessible across Indian languages.",
    accentColor: "#A8B8A2",
  },
  {
    icon: MessageSquareText,
    number: "03",
    title: "Keep it simple",
    description: "Focus on text-based conversations without unnecessary distractions.",
    accentColor: "#C47D68",
  },
  {
    icon: Sparkles,
    number: "04",
    title: "Discover perspectives",
    description: "Every conversation is an opportunity to learn something new.",
    accentColor: "#A8B8A2",
  },
];

const EASE = [0.16, 1, 0.3, 1] as const;

export default function AboutPage() {
  const { isAuthenticated, handleLetsTalk } = useLetsTalkNavigation();
  const shouldReduceMotion = useReducedMotion();
  const isReduced = Boolean(shouldReduceMotion);

  const heroSectionRef = useRef<HTMLElement>(null);
  const visionSectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroSectionRef,
    offset: ["start start", "end start"],
  });
  const heroPrimaryY = useTransform(heroProgress, [0, 1], [0, isReduced ? 0 : 22]);
  const heroPortraitY = useTransform(heroProgress, [0, 1], [0, isReduced ? 0 : -18]);

  const { scrollYProgress: visionProgress } = useScroll({
    target: visionSectionRef,
    offset: ["start end", "end start"],
  });
  const visionPhotoY = useTransform(visionProgress, [0, 1], [isReduced ? 0 : -16, isReduced ? 0 : 16]);

  const transition = (duration = 0.7, delay = 0) =>
    isReduced ? { duration: 0 } : { duration, delay, ease: EASE };

  const revealInitial = isReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 };
  const revealAnimate = { opacity: 1, y: 0 };

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#18252D] overflow-x-hidden selection:bg-[#C47D68] selection:text-white">
      <Navbar onPrimaryCta={() => handleLetsTalk()} isAuthenticated={isAuthenticated} />

      {/* ================================================================ */}
      {/* CHAPTER 1 — THE THOUGHT                                          */}
      {/* ================================================================ */}
      <section
        ref={heroSectionRef}
        className="relative pt-32 sm:pt-36 lg:pt-40 pb-20 sm:pb-28 border-b border-[#E6E2DA]"
      >
        <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            {/* Editorial Copy */}
            <div className="lg:col-span-6 space-y-6">
              <motion.div
                initial={revealInitial}
                animate={revealAnimate}
                transition={transition(0.55, 0)}
                className="inline-flex items-center gap-2.5"
              >
                <span className="w-2 h-2 rounded-full bg-[#C47D68]" />
                <span className="text-xs uppercase tracking-[0.22em] text-[#C47D68] font-medium">
                  Chapter 01 — The Thought
                </span>
              </motion.div>

              <h1 className="text-4xl sm:text-5xl xl:text-[4rem] font-display font-bold tracking-tight text-[#18252D] leading-[1.06]">
                <motion.span
                  initial={revealInitial}
                  animate={revealAnimate}
                  transition={transition(0.7, 0.08)}
                  className="block"
                >
                  A little conversation can
                </motion.span>
                <motion.span
                  initial={isReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={transition(0.8, 0.22)}
                  className="inline-block font-serif italic font-normal text-[#C47D68]"
                >
                  change a lot.
                </motion.span>
              </h1>

              <motion.p
                initial={revealInitial}
                animate={revealAnimate}
                transition={transition(0.75, 0.32)}
                className="text-base sm:text-lg text-[#4A555C] max-w-xl leading-relaxed font-normal"
              >
                We believe every person has a story worth sharing. BAATCHIT makes it easier to discover new perspectives, connect across cultures, and have conversations that matter.
              </motion.p>

              <motion.div
                initial={revealInitial}
                animate={revealAnimate}
                transition={transition(0.75, 0.44)}
                className="pl-5 py-1 border-l-2 border-[#A8B8A2] max-w-xl"
              >
                <p className="text-sm sm:text-base text-[#4A555C] leading-relaxed">
                  BAATCHIT is a space for meaningful conversations with people you haven&apos;t met yet — helping people connect across languages, backgrounds, and perspectives through simple text-based conversations.
                </p>
              </motion.div>
            </div>

            {/* Hero Visual Composition — Balanced Upper-Body Portrait + Conversation Scene */}
            <div className="lg:col-span-6 space-y-5">
              {/* Wide 16:9 candid Indian conversation */}
              <motion.figure
                style={{ y: heroPrimaryY }}
                initial={isReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={transition(0.85, 0.16)}
                className="group"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-3xl border border-[#E6E2DA] bg-[#E6E2DA]/40 shadow-[0_18px_42px_-28px_rgba(24,37,45,0.3)] transition-shadow duration-500 group-hover:shadow-[0_24px_48px_-24px_rgba(24,37,45,0.38)]">
                  <Image
                    src={IMAGES.heroConversation.src}
                    alt={IMAGES.heroConversation.alt}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 48vw"
                    className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                  />
                </div>
              </motion.figure>

              {/* Lower Companion: Full Upper-Body Portrait (2:3 exact aspect, object-top headroom) + Editorial Note */}
              <motion.div
                style={{ y: heroPortraitY }}
                initial={isReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={transition(0.85, 0.28)}
                className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-stretch"
              >
                <div className="sm:col-span-5 group">
                  <div className="relative aspect-[2/3] w-full overflow-hidden rounded-2xl border border-[#E6E2DA] bg-[#E6E2DA]/40 shadow-sm transition-colors duration-500 group-hover:border-[#C47D68]/50">
                    <Image
                      src={IMAGES.heroPortrait.src}
                      alt={IMAGES.heroPortrait.alt}
                      fill
                      priority
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 42vw, 22vw"
                      className="object-cover object-[50%_18%] transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                    />
                  </div>
                </div>

                <div className="sm:col-span-7 rounded-2xl border border-[#E6E2DA] bg-[#FAF7F2] p-6 sm:p-7 flex flex-col justify-between transition-colors duration-300 hover:border-[#C47D68]/45">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#A8B8A2]" />
                      <span className="text-[11px] uppercase tracking-[0.18em] text-[#8B9E82] font-medium">
                        A space built to listen
                      </span>
                    </div>
                    <p className="font-serif italic text-xl sm:text-2xl text-[#18252D] leading-snug">
                      No profiles to polish. Just two people sharing real thoughts.
                    </p>
                  </div>

                  <div className="pt-6 mt-6 border-t border-[#E6E2DA] flex items-center justify-between text-xs text-[#6B6B6B]">
                    <span>Text-based by intention</span>
                    <span className="w-8 h-[1px] bg-[#C47D68]" />
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* CHAPTER 2 — THE PROBLEM                                          */}
      {/* ================================================================ */}
      <section className="py-24 sm:py-32 bg-[#F7F5F0] border-b border-[#E6E2DA]">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left Column: Heading + Calm Supporting Upper-Body Portrait */}
            <div className="lg:col-span-5 space-y-8">
              <motion.div
                initial={revealInitial}
                whileInView={revealAnimate}
                viewport={{ once: true, amount: 0.25 }}
                transition={transition(0.75, 0)}
                className="space-y-3"
              >
                <p className="text-xs uppercase tracking-[0.2em] text-[#C47D68] font-medium">
                  Chapter 02 — Why Baatchit?
                </p>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold tracking-tight text-[#18252D] leading-[1.08]">
                  Built for the moments{" "}
                  <span className="font-serif italic font-normal text-[#C47D68]">
                    algorithms miss.
                  </span>
                </h2>
              </motion.div>

              {/* Lower Portrait: Exact 4:5 natural ratio (3328x4160), full face + headroom + folded hands */}
              <motion.figure
                initial={
                  isReduced
                    ? { opacity: 1, scale: 1 }
                    : { opacity: 0, scale: 0.97, y: 16 }
                }
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={transition(0.8, 0.12)}
                className="max-w-md group"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-[#E6E2DA] bg-[#E6E2DA]/40 shadow-[0_16px_38px_-26px_rgba(24,37,45,0.28)]">
                  <Image
                    src={IMAGES.problemPortrait.src}
                    alt={IMAGES.problemPortrait.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 60vw, 34vw"
                    className="object-cover object-[50%_18%] transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                  />
                </div>
                <figcaption className="mt-3 flex items-center justify-between text-xs text-[#6B6B6B] px-1">
                  <span>Quiet pauses deserve someone who listens</span>
                  <span className="w-6 h-[1px] bg-[#A8B8A2] group-hover:w-10 transition-all duration-300" />
                </figcaption>
              </motion.figure>
            </div>

            {/* Right Column: Staggered Story Points */}
            <div className="lg:col-span-7 lg:pt-6">
              <div className="border-t border-[#E6E2DA]">
                {REASONS.map((item, idx) => (
                  <motion.div
                    key={item.number}
                    initial={revealInitial}
                    whileInView={revealAnimate}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={transition(0.7, idx * 0.13)}
                    className="relative py-9 sm:py-11 border-b border-[#E6E2DA] grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 items-baseline group"
                  >
                    <span className="sm:col-span-2 text-xs font-medium tracking-[0.22em] text-[#C47D68]/85 transition-all duration-300 group-hover:text-[#C47D68] group-hover:translate-x-1">
                      {item.number}
                    </span>

                    <div className="sm:col-span-10 space-y-2.5">
                      <h3 className="text-xl sm:text-2xl font-display font-semibold text-[#18252D] tracking-tight transition-colors duration-300 group-hover:text-[#C47D68]">
                        {item.title}
                      </h3>
                      <p className="text-sm sm:text-base text-[#4A555C] leading-relaxed max-w-xl">
                        {item.description}
                      </p>
                    </div>

                    {/* Subtle accent line reveal on hover */}
                    <span className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] w-full bg-[#C47D68]/70 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out" />
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* CHAPTER 3 — THE POSSIBILITY (Vision)                             */}
      {/* ================================================================ */}
      <section
        ref={visionSectionRef}
        className="py-24 sm:py-32 bg-[#18252D] text-[#F7F5F0] relative overflow-hidden"
      >
        <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            {/* Statement Side */}
            <div className="lg:col-span-6 space-y-7">
              <motion.div
                initial={revealInitial}
                whileInView={revealAnimate}
                viewport={{ once: true, amount: 0.25 }}
                transition={transition(0.6, 0)}
                className="inline-flex items-center gap-2.5"
              >
                <span className="w-2 h-2 rounded-full bg-[#A8B8A2]" />
                <span className="text-xs uppercase tracking-[0.22em] text-[#A8B8A2] font-medium">
                  Chapter 03 — The Possibility
                </span>
              </motion.div>

              <motion.h2
                initial={revealInitial}
                whileInView={revealAnimate}
                viewport={{ once: true, amount: 0.25 }}
                transition={transition(0.75, 0.1)}
                className="text-3xl sm:text-4xl lg:text-[2.8rem] font-display font-bold tracking-tight text-[#F7F5F0] leading-[1.1]"
              >
                Our vision is simple:{" "}
                <span className="font-serif italic font-normal text-[#C47D68]">
                  make meaningful human connection easier.
                </span>
              </motion.h2>

              <motion.div
                initial={isReduced ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
                whileInView={{ scaleX: 1, opacity: 1 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={transition(0.85, 0.2)}
                className="w-24 h-[1px] bg-[#C47D68] origin-left"
              />

              <motion.blockquote
                initial={revealInitial}
                whileInView={revealAnimate}
                viewport={{ once: true, amount: 0.25 }}
                transition={transition(0.8, 0.24)}
                className="font-serif italic text-xl sm:text-2xl text-[#E6E2DA] leading-relaxed max-w-xl"
              >
                &ldquo;To make meaningful human connection accessible to everyone, one conversation at a time.&rdquo;
              </motion.blockquote>
            </div>

            {/* Supporting Courtyard Conversation (Exact 4:3 framing, gentle parallax) */}
            <motion.figure
              style={{ y: visionPhotoY }}
              initial={
                isReduced
                  ? { opacity: 1, scale: 1 }
                  : { opacity: 0, scale: 0.97, y: 20 }
              }
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={transition(0.85, 0.14)}
              className="lg:col-span-6 group"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-white/10 bg-[#23343E]">
                <Image
                  src={IMAGES.visionCafe.src}
                  alt={IMAGES.visionCafe.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                />
              </div>
              <figcaption className="mt-3 flex items-center justify-between text-xs text-[#A8B8A2]/85 px-1">
                <span>Across regions, languages, and everyday moments</span>
                <span className="w-8 h-[1px] bg-[#C47D68]/70 group-hover:w-14 transition-all duration-300" />
              </figcaption>
            </motion.figure>
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* CHAPTER 4 — WHAT MAKES BAATCHIT DIFFERENT                        */}
      {/* ================================================================ */}
      <section className="py-24 sm:py-32 bg-[#F7F5F0] border-b border-[#E6E2DA]">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left Sequence Header + Warm Everyday Ritual Photo */}
            <div className="lg:col-span-5 space-y-8">
              <motion.div
                initial={revealInitial}
                whileInView={revealAnimate}
                viewport={{ once: true, amount: 0.25 }}
                transition={transition(0.75, 0)}
                className="space-y-4"
              >
                <p className="text-xs uppercase tracking-[0.2em] text-[#C47D68] font-medium">
                  Chapter 04 — What makes Baatchit different
                </p>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold tracking-tight text-[#18252D] leading-[1.08]">
                  Designed around{" "}
                  <span className="font-serif italic font-normal text-[#C47D68]">
                    real dialogue.
                  </span>
                </h2>
                <p className="text-sm sm:text-base text-[#4A555C] max-w-md leading-relaxed">
                  Every choice removes friction between two people who want a thoughtful, honest exchange.
                </p>
              </motion.div>

              <motion.figure
                initial={
                  isReduced
                    ? { opacity: 1, scale: 1 }
                    : { opacity: 0, scale: 0.97, y: 16 }
                }
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={transition(0.8, 0.12)}
                className="max-w-md group"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-3xl border border-[#E6E2DA] bg-[#E6E2DA]/40">
                  <Image
                    src={IMAGES.differenceChai.src}
                    alt={IMAGES.differenceChai.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 60vw, 34vw"
                    className="object-cover object-[50%_20%] transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                  />
                </div>
                <figcaption className="mt-3 text-xs text-[#6B6B6B] px-1">
                  As natural as sharing evening chai with someone new
                </figcaption>
              </motion.figure>
            </div>

            {/* Right Editorial Sequence (Non-card continuous editorial list) */}
            <div className="lg:col-span-7 border-t border-[#E6E2DA]">
              {DIFFERENCES.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    initial={revealInitial}
                    whileInView={revealAnimate}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={transition(0.68, idx * 0.12)}
                    className="relative py-9 sm:py-10 border-b border-[#E6E2DA] flex flex-col sm:flex-row sm:items-start gap-5 sm:gap-7 group"
                  >
                    <div className="flex items-center gap-4 shrink-0">
                      <div className="w-11 h-11 rounded-full border border-[#E6E2DA] bg-[#FAF7F2] flex items-center justify-center transition-all duration-300 group-hover:border-[#C47D68] group-hover:scale-105">
                        <Icon className="w-4 h-4" style={{ color: item.accentColor }} />
                      </div>
                      <span className="text-xs tracking-[0.2em] text-[#999999] font-medium transition-colors duration-300 group-hover:text-[#18252D]">
                        {item.number}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-xl sm:text-2xl font-display font-semibold text-[#18252D] tracking-tight transition-colors duration-300 group-hover:text-[#C47D68]">
                        {item.title}
                      </h3>
                      <p className="text-sm sm:text-base text-[#4A555C] leading-relaxed max-w-lg">
                        {item.description}
                      </p>
                    </div>

                    <span className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] w-full bg-[#A8B8A2] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out" />
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* CHAPTER 5 — THE INVITATION                                       */}
      {/* ================================================================ */}
      <section className="py-24 sm:py-32 bg-[#FAF7F2] relative overflow-hidden">
        <div className="max-w-3xl mx-auto px-6 sm:px-8 text-center relative z-10">
          <motion.div
            initial={revealInitial}
            whileInView={revealAnimate}
            viewport={{ once: true, amount: 0.25 }}
            transition={transition(0.8, 0)}
            className="space-y-7"
          >
            <div className="inline-flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#C47D68]" />
              <span className="text-xs uppercase tracking-[0.2em] text-[#C47D68] font-medium">
                Chapter 05 — The Invitation
              </span>
            </div>

            <h2 className="text-4xl sm:text-5xl md:text-6xl font-display font-bold tracking-tight text-[#18252D] leading-[1.06]">
              There&apos;s always someone{" "}
              <span className="font-serif italic font-normal text-[#C47D68]">
                new to talk to.
              </span>
            </h2>

            <p className="text-sm sm:text-base text-[#4A555C] max-w-lg mx-auto leading-relaxed">
              Begin a quiet, honest conversation in the language that feels most like home.
            </p>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => handleLetsTalk()}
                className="px-9 py-4 rounded-full bg-[#18252D] text-[#F7F5F0] hover:bg-[#23343E] active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C47D68] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2] text-sm font-medium inline-flex items-center justify-center gap-2.5 group transition-all duration-300 shadow-md hover:shadow-lg cursor-pointer"
              >
                <span>Let&apos;s talk</span>
                <ArrowRight className="w-4 h-4 text-[#C47D68] group-hover:translate-x-1 transition-transform duration-300" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
