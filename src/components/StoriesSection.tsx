"use client";

import React, { useRef, useState } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { CONVERSATION_FRAGMENTS } from "@/data/content";

const STORIES = [
  {
    id: "story-1",
    image:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=800&q=80&auto=format&fit=crop",
    alt: "Woman in thoughtful conversation",
    quote:
      "I told a stranger in Madurai something I never told my own family. Somehow it was easier to be honest with someone who had nothing to compare me to.",
    attribution: "28-year-old engineer, Pune",
  },
  {
    id: "story-2",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&q=80&auto=format&fit=crop",
    alt: "Man in warm sunlight",
    quote:
      "We spent an hour debating whether free will exists. No one in my building would ever have this conversation. It changed how I see my entire week.",
    attribution: "34-year-old teacher, Jaipur",
  },
  {
    id: "story-3",
    image:
      "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=800&q=80&auto=format&fit=crop",
    alt: "Young woman smiling gently",
    quote:
      "She described the exact same childhood loneliness I felt growing up, but in a completely different language and a city 2,000 km away.",
    attribution: "22-year-old student, Kolkata",
  },
];

export default function StoriesSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });
  const [activeStory, setActiveStory] = useState(0);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative w-full py-24 sm:py-32 bg-[#F5F0E8] overflow-hidden"
    >
      <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12">
        {/* Section Header */}
        <div className="max-w-xl mb-16">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="text-xs uppercase tracking-[0.2em] text-[#C47D68] font-medium mb-3"
          >
            Real stories
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] as const }}
            className="text-4xl sm:text-5xl font-display font-bold tracking-tight text-[#1A1A1A] leading-[1.08]"
          >
            A new perspective
            <br />
            <span className="font-serif italic font-normal text-[#C47D68]">
              is all it takes.
            </span>
          </motion.h2>
        </div>

        {/* Story Viewer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left — Image */}
          <div className="lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={STORIES[activeStory].id}
                initial={{ opacity: 0, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] as const }}
                className="relative overflow-hidden rounded-3xl aspect-[3/4] bg-[#D8D2C8]"
              >
                <img
                  src={STORIES[activeStory].image}
                  alt={STORIES[activeStory].alt}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                {/* Subtle gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right — Quote & Navigation */}
          <div className="lg:col-span-6 lg:col-start-7 flex flex-col justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={`quote-${activeStory}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as const }}
              >
                {/* Large quote */}
                <div className="relative">
                  <span className="absolute -top-8 -left-4 text-7xl font-serif text-[#C47D68]/20 leading-none select-none">
                    &ldquo;
                  </span>
                  <p className="font-serif italic text-2xl sm:text-3xl lg:text-[2rem] text-[#1A1A1A] leading-snug pl-2">
                    {STORIES[activeStory].quote}
                  </p>
                </div>

                {/* Attribution */}
                <div className="mt-6 flex items-center gap-3">
                  <div className="w-8 h-[1px] bg-[#C47D68]" />
                  <span className="text-sm text-[#6B6B6B]">
                    {STORIES[activeStory].attribution}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Story Navigation Dots */}
            <div className="mt-10 flex items-center gap-3">
              {STORIES.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveStory(idx)}
                  className={`h-1 rounded-full transition-all duration-400 cursor-pointer ${
                    activeStory === idx
                      ? "w-10 bg-[#C47D68]"
                      : "w-6 bg-[#D8D2C8] hover:bg-[#6B6B6B]"
                  }`}
                  aria-label={`View story ${idx + 1}`}
                />
              ))}
            </div>

            {/* Note */}
            <p className="mt-8 text-[11px] text-[#999999] italic">
              Genuine reflections from early participants. Names and identifying details anonymized.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
