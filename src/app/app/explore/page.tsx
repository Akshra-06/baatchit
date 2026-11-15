"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, X, Sparkles, MessageCircle, Compass } from "lucide-react";
import { TOPICS } from "@/data/topics";
import { ATMOSPHERIC_MEDIA } from "@/data/mediaAssets";
import MediaDisplay from "@/components/MediaDisplay";
import TopicIcon from "@/components/TopicIcon";
import type { Topic } from "@/types";

const CATEGORIES = [
  { id: "all", label: "All Realms" },
  { id: "mind", label: "Mind & Philosophy" },
  { id: "culture", label: "Culture & History" },
  { id: "science", label: "Science & Ideas" },
  { id: "life", label: "Human Stories" },
];

export default function ExplorePage() {
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);

  const filteredTopics = TOPICS.filter((t) => {
    if (activeCategory === "all") return true;
    if (activeCategory === "mind") return ["philosophy", "books"].includes(t.id);
    if (activeCategory === "culture") return ["culture", "history", "movies"].includes(t.id);
    if (activeCategory === "science") return ["science", "politics"].includes(t.id);
    if (activeCategory === "life") return ["life", "comedy", "random"].includes(t.id);
    return true;
  });

  const handleStartTopicConversation = (topicId: string) => {
    router.push(`/app/find?topic=${topicId}`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-10">
      {/* 1. Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E6E2DA] pb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#C47D68] flex items-center gap-1.5 mb-2">
            <Compass size={14} /> Curated Idea Universes
          </span>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#18252D] tracking-tight">
            Explore Visual Realms
          </h1>
          <p className="text-[#6B6B6B] text-base sm:text-lg font-serif mt-2 max-w-xl">
            Each topic is an invitation into a different mind. Immerse yourself in themes, questions, and shared curiosities.
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                activeCategory === cat.id
                  ? "bg-[#18252D] text-white shadow-sm"
                  : "bg-white text-[#6B6B6B] border border-[#E6E2DA] hover:border-[#18252D]/40 hover:text-[#18252D]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Top Hero Visual Feature: Atmospheric Video Card */}
      {activeCategory === "all" && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative rounded-3xl overflow-hidden bg-[#18252D] text-white shadow-lg cursor-pointer group"
          onClick={() => setSelectedTopic(TOPICS.find((t) => t.id === "books") || TOPICS[0])}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[300px]">
            <div className="lg:col-span-8 relative h-64 lg:h-auto overflow-hidden">
              <MediaDisplay
                videoSrc={ATMOSPHERIC_MEDIA.libraryReading.videoSrc}
                imageSrc={ATMOSPHERIC_MEDIA.libraryReading.imageSrc}
                poster={ATMOSPHERIC_MEDIA.libraryReading.poster}
                alt={ATMOSPHERIC_MEDIA.libraryReading.alt}
                aspectRatio="auto"
                className="w-full h-full rounded-none"
                overlayGradient="bottom"
                badge="Atmospheric Scene"
                hoverZoom={true}
              />
            </div>
            <div className="lg:col-span-4 p-7 sm:p-8 flex flex-col justify-between bg-gradient-to-br from-[#18252D] to-[#253540]">
              <div>
                <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-[#C47D68] mb-3 border border-white/10">
                  <TopicIcon topicId="books" size={20} />
                </div>
                <span className="text-xs uppercase tracking-widest text-[#C47D68] font-bold block mb-1">
                  Spotlight Realm
                </span>
                <h3 className="font-display text-2xl font-bold text-white mb-2">
                  Books & Literature
                </h3>
                <p className="text-white/70 text-xs sm:text-sm leading-relaxed font-serif">
                  Stories that alter how we see time, grief, memory, and each other. Talk to fellow readers across India.
                </p>
              </div>
              <div className="pt-6 flex items-center justify-between text-xs text-[#C47D68] font-bold">
                <span>View 20 Questions & Starters</span>
                <ArrowRight size={16} className="group-hover:translate-x-1.5 transition-transform" />
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* 3. Asymmetric Gallery Layout */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredTopics.map((topic, i) => {
          // Asymmetric row span or visual variation
          const isFeatured = i % 5 === 0;
          return (
            <motion.div
              key={topic.id}
              whileHover={{ y: -5, scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => setSelectedTopic(topic)}
              className={`relative overflow-hidden rounded-3xl cursor-pointer shadow-sm border border-[#E6E2DA] group flex flex-col justify-between ${
                isFeatured ? "sm:col-span-2 lg:col-span-2 min-h-[300px]" : "min-h-[260px]"
              }`}
            >
              {/* Background Photography with Zoom Effect */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={topic.imageUrl}
                alt={topic.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#18252D]/95 via-[#18252D]/40 to-black/20" />

              {/* Top Tag & Icon */}
              <div className="relative z-10 p-5 flex items-center justify-between">
                <div className="w-10 h-10 rounded-2xl bg-black/40 backdrop-blur-md border border-white/15 flex items-center justify-center text-white">
                  <TopicIcon topicId={topic.id} size={20} />
                </div>
                <span className="text-[11px] font-semibold text-white bg-black/40 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
                  {topic.questionCount} prompts
                </span>
              </div>

              {/* Bottom Editorial Content */}
              <div className="relative z-10 p-6 text-white">
                <h3 className="font-display font-bold text-xl sm:text-2xl leading-tight mb-2 text-white group-hover:text-[#F7F5F0] transition-colors">
                  {topic.title}
                </h3>
                <p className="text-white/75 text-xs sm:text-sm font-serif line-clamp-2 leading-relaxed">
                  {topic.description}
                </p>

                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-[#C47D68] font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>Explore starters</span>
                  <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* 4. Topic Detail Modal / Bottom Drawer */}
      <AnimatePresence>
        {selectedTopic && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedTopic(null)}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl overflow-hidden shadow-2xl max-w-lg w-full max-h-[90vh] flex flex-col"
            >
              {/* Modal Panoramic Header */}
              <div className="relative h-48 sm:h-56 flex-shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedTopic.imageUrl}
                  alt={selectedTopic.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <button
                  type="button"
                  onClick={() => setSelectedTopic(null)}
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>

                <div className="absolute bottom-4 left-5 right-5 text-white">
                  <div className="w-10 h-10 rounded-2xl bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center text-white mb-2">
                    <TopicIcon topicId={selectedTopic.id} size={22} />
                  </div>
                  <h2 className="font-display text-2xl font-bold leading-tight">
                    {selectedTopic.title}
                  </h2>
                </div>
              </div>

              {/* Content body */}
              <div className="p-6 overflow-y-auto space-y-6">
                <div>
                  <p className="text-sm text-[#18252D] font-serif leading-relaxed">
                    {selectedTopic.description}
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#C47D68] mb-3 flex items-center gap-1.5">
                    <Sparkles size={13} /> Sample Icebreaker Questions
                  </h4>
                  <div className="space-y-2.5">
                    {selectedTopic.conversationStarters.map((starter, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-[#F7F5F0] border border-[#E6E2DA] text-xs font-serif text-[#18252D] leading-relaxed"
                      >
                        &ldquo;{starter}&rdquo;
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Modal CTA footer */}
              <div className="p-5 bg-[#F7F5F0] border-t border-[#E6E2DA] flex items-center gap-3 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => handleStartTopicConversation(selectedTopic.id)}
                  className="flex-1 py-3.5 px-6 rounded-xl bg-[#C47D68] text-white font-bold text-sm shadow-md hover:bg-[#b56e5a] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MessageCircle size={16} />
                  <span>Find a conversation on this topic</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
