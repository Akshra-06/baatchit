"use client";

import React, { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowRight } from "lucide-react";

interface TopicCard {
  id: string;
  title: string;
  image: string;
  alt: string;
}

const TOPIC_CARDS: TopicCard[] = [
  {
    id: "science",
    title: "Science",
    image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80&auto=format&fit=crop",
    alt: "Planet Earth curved horizon and cosmos",
  },
  {
    id: "history",
    title: "History",
    image: "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800&q=80&auto=format&fit=crop",
    alt: "Ancient Indian arched heritage gateway and sandstone architecture",
  },
  {
    id: "comedy",
    title: "Comedy",
    image: "https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=800&q=80&auto=format&fit=crop",
    alt: "Person laughing with joyful motion blur",
  },
  {
    id: "politics",
    title: "Politics",
    image: "https://images.unsplash.com/photo-1532375810709-75b1da00537c?w=800&q=80&auto=format&fit=crop",
    alt: "Classical civic architecture and monumental colonnade",
  },
  {
    id: "life",
    title: "Life",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80&auto=format&fit=crop",
    alt: "Silhouette looking out at calm ocean horizon",
  },
  {
    id: "philosophy",
    title: "Philosophy",
    image: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800&q=80&auto=format&fit=crop",
    alt: "Warm architectural sunlight casting serene contemplative shadows",
  },
];

interface TopicsSectionProps {
  onOpenModal: (topic?: string) => void;
}

export default function TopicsSection({ onOpenModal }: TopicsSectionProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });

  const stagger = {
    hidden: {},
    visible: {
      transition: { staggerChildren: 0.08 },
    },
  };

  const cardVariant = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const },
    },
  };

  return (
    <section
      ref={sectionRef}
      id="topics"
      className="relative w-full py-24 sm:py-32 bg-[#F5F0E8] overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-12">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14 sm:mb-16">
          <div className="lg:col-span-7">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] as const }}
              className="text-xs uppercase tracking-[0.2em] text-[#C47D68] font-medium mb-3"
            >
              Any topic
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] as const }}
              className="text-4xl sm:text-5xl lg:text-[3.75rem] font-display font-bold tracking-tight text-[#1A1A1A] leading-[1.05]"
            >
              There&apos;s always
              <br />
              <span className="font-serif italic font-normal text-[#C47D68]">
                something to talk about.
              </span>
            </motion.h2>
          </div>

          <div className="lg:col-span-5 flex flex-col items-start lg:items-end justify-between">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-[15px] sm:text-base text-[#6B6B6B] leading-relaxed max-w-md lg:text-right"
            >
              Thoughts, questions, ideas, overthinking, fun debates — or just a random conversation.
              Bring whatever&apos;s on your mind.
            </motion.p>
            
            <motion.button
              initial={{ opacity: 0, y: 12 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.3 }}
              onClick={() => onOpenModal()}
              className="mt-6 flex items-center gap-2.5 text-sm font-medium text-[#1A1A1A] hover:text-[#C47D68] transition-colors group cursor-pointer"
            >
              <span>Explore topics</span>
              <div className="w-7 h-7 rounded-full border border-[#D8D2C8] flex items-center justify-center group-hover:border-[#C47D68] transition-colors">
                <ArrowRight className="w-3.5 h-3.5 text-[#1A1A1A] group-hover:text-[#C47D68] group-hover:translate-x-0.5 transition-all" />
              </div>
            </motion.button>
          </div>
        </div>

        {/* Photographic Topic Grid matching reference layout */}
        <motion.div
          variants={stagger}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4"
        >
          {TOPIC_CARDS.map((card, idx) => (
            <motion.div
              key={card.id}
              variants={cardVariant}
              onClick={() => onOpenModal(card.title)}
              className="group relative cursor-pointer overflow-hidden rounded-t-[32px] rounded-b-2xl aspect-[3/4.4] bg-[#D8D2C8] shadow-sm hover:shadow-md transition-shadow duration-500"
            >
              {/* Photo with subtle zoom */}
              <img
                src={card.image}
                alt={card.alt}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
              />

              {/* Ambient dark gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

              {/* Card Label */}
              <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5 flex flex-col items-center text-center">
                <h3 className="text-white text-base sm:text-lg font-serif tracking-normal group-hover:text-[#FAF7F2] transition-colors">
                  {card.title}
                </h3>
                <div className="w-6 h-[1px] bg-white/40 mt-1.5 group-hover:w-10 group-hover:bg-[#C47D68] transition-all duration-300" />
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
