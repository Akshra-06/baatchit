"use client";

import React, { useRef } from "react";
import { motion, useInView } from "framer-motion";

const STEPS = [
  {
    number: "01",
    title: "Choose a topic — or don't",
    description:
      "Pick something you want to discuss, or arrive empty-handed. Curiosity is the only prerequisite.",
    image:
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=700&q=80&auto=format&fit=crop",
    alt: "Person browsing topics on a phone",
  },
  {
    number: "02",
    title: "Meet someone real",
    description:
      "We connect you with a stranger who shares your curiosity. No profiles, no algorithms. Just genuine interest.",
    image:
      "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=700&q=80&auto=format&fit=crop",
    alt: "Two strangers having a conversation",
  },
  {
    number: "03",
    title: "Talk in any language",
    description:
      "Speak in Hindi, Tamil, Bengali, Marathi, or any language you're comfortable with. The conversation is what matters.",
    image:
      "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=700&q=80&auto=format&fit=crop",
    alt: "Person engaged in animated conversation",
  },
];

export default function HowItWorksSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="relative w-full py-24 sm:py-32 bg-[#1A1A1A] text-[#F5F0E8] overflow-hidden"
    >
      <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12">
        {/* Section Header */}
        <div className="max-w-xl mb-16 sm:mb-20">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="text-xs uppercase tracking-[0.2em] text-[#C47D68] font-medium mb-3"
          >
            How it works
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] as const }}
            className="text-4xl sm:text-5xl font-display font-bold tracking-tight leading-[1.08]"
          >
            Three moments.
            <br />
            <span className="font-serif italic font-normal text-[#C47D68]">
              One connection.
            </span>
          </motion.h2>
        </div>

        {/* Visual Scene Sequence */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-6">
          {STEPS.map((step, idx) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{
                duration: 0.8,
                delay: 0.2 + idx * 0.15,
                ease: [0.16, 1, 0.3, 1] as const,
              }}
              className="group"
            >
              {/* Image */}
              <div className="relative overflow-hidden rounded-2xl aspect-[4/3] mb-6 bg-[#2D2D2D]">
                <img
                  src={step.image}
                  alt={step.alt}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 opacity-90 group-hover:opacity-100"
                />
                {/* Step number overlay */}
                <div className="absolute top-4 left-4 w-10 h-10 rounded-full bg-[#F5F0E8]/10 backdrop-blur-md border border-white/10 flex items-center justify-center text-sm font-display font-bold text-[#F5F0E8]">
                  {step.number}
                </div>
              </div>

              {/* Text */}
              <h3 className="text-xl font-display font-semibold text-[#F5F0E8] mb-2 tracking-tight">
                {step.title}
              </h3>
              <p className="text-sm text-[#999999] leading-relaxed">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Connecting line accent */}
        <div className="hidden lg:flex items-center justify-center mt-12">
          <div className="flex items-center gap-3">
            <div className="w-20 h-[1px] bg-[#4A4A4A]" />
            <div className="w-2 h-2 rounded-full bg-[#C47D68]" />
            <div className="w-20 h-[1px] bg-[#4A4A4A]" />
            <div className="w-2 h-2 rounded-full bg-[#8B9E82]" />
            <div className="w-20 h-[1px] bg-[#4A4A4A]" />
          </div>
        </div>
      </div>
    </section>
  );
}
