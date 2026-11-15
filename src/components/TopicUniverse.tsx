"use client";

import React, { useState } from "react";
import { sound } from "@/lib/audio";
import { TOPIC_STREAMS, TopicStream } from "@/data/content";
import { Search, ArrowUpRight, Sparkles, MessageCircle, Volume2, Check } from "lucide-react";

interface TopicUniverseProps {
  selectedTopicId: string | null;
  onSelectTopic: (id: string) => void;
  onOpenMatchModal: (topicTitle?: string) => void;
}

export default function TopicUniverse({
  selectedTopicId,
  onSelectTopic,
  onOpenMatchModal,
}: TopicUniverseProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [expandedTopicId, setExpandedTopicId] = useState<string | null>(TOPIC_STREAMS[0].id);

  const categories = ["All", "Philosophy", "Sciences", "History", "Society", "Personal", "Culture"];

  const filteredStreams = TOPIC_STREAMS.filter((stream) => {
    const matchesCat = activeCategory === "All" || stream.category === activeCategory;
    const matchesQuery =
      stream.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      stream.tagline.toLowerCase().includes(searchQuery.toLowerCase()) ||
      stream.nativeTitle.includes(searchQuery) ||
      stream.prompts.some((p) => p.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesQuery;
  });

  const handleSelectStream = (stream: TopicStream) => {
    sound.playPop();
    onSelectTopic(stream.id);
  };

  return (
    <section id="topics" className="py-24 bg-[#FAF8F5] border-b border-hairline relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between pb-10 mb-10 border-b border-hairline gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-[#FF6B2B]" />
              <span className="text-xs font-mono uppercase tracking-widest text-[#646074] font-semibold">
                Act 03: The Curated Topic Archive
              </span>
            </div>
            <h2 className="font-display font-black text-4xl sm:text-5xl md:text-6xl text-[#0D0C13] uppercase tracking-tight leading-none">
              WHAT IS CONSUMING YOUR <br />
              <span className="font-serif italic font-normal text-[#FF6B2B]">thoughts</span>{" "}
              TONIGHT?
            </h2>
          </div>

          <p className="text-sm sm:text-base text-[#646074] max-w-md font-normal leading-relaxed">
            Topics on YAPSPACE are curated for intellectual depth, emotional authenticity, and cultural resonance across India. No superficial trends or algorithmic outrage.
          </p>
        </div>

        {/* Filter and Search Navigation */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-8 mb-8 border-b border-hairline">
          {/* Categories */}
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  sound.playClick();
                  setActiveCategory(cat);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all ${
                  activeCategory === cat
                    ? "bg-[#0D0C13] text-[#FAF8F5] font-bold"
                    : "bg-[#FFFFFF] border border-hairline text-[#646074] hover:text-[#0D0C13]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#646074]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by thought or question..."
              className="w-full pl-9 pr-4 py-2 bg-[#FFFFFF] border border-hairline rounded-lg text-xs font-mono text-[#0D0C13] placeholder:text-[#646074]/60 focus:outline-none focus:border-[#0D0C13]"
            />
          </div>
        </div>

        {/* Editorial Index Layout (Asymmetric List with Expanded Prompt Stage) */}
        <div className="space-y-4">
          {filteredStreams.map((stream) => {
            const isSelected = selectedTopicId === stream.id;
            const isExpanded = expandedTopicId === stream.id;

            return (
              <div
                key={stream.id}
                className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                  isSelected
                    ? "bg-[#FFFFFF] border-[#FF6B2B] shadow-sm"
                    : isExpanded
                    ? "bg-[#FFFFFF] border-[#0D0C13]/30 shadow-sm"
                    : "bg-[#FFFFFF] border-hairline hover:border-[#0D0C13]/20"
                }`}
              >
                {/* Main Topic Header Row */}
                <div
                  onClick={() => {
                    sound.playClick();
                    setExpandedTopicId(isExpanded ? null : stream.id);
                  }}
                  className="p-6 cursor-pointer select-none flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start md:items-center gap-4">
                    <span className="font-mono text-xs font-bold text-[#FF6B2B] pt-0.5 md:pt-0">
                      {stream.number}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-display font-bold text-lg sm:text-xl text-[#0D0C13]">
                          {stream.title}
                        </span>
                        <span className="font-devanagari text-xs text-[#646074]">
                          • {stream.nativeTitle}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#646074] font-normal max-w-2xl">
                        {stream.tagline}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-4 text-xs font-mono text-[#646074]">
                    <span className="px-2.5 py-1 rounded-full bg-[#FAF8F5] border border-hairline">
                      {stream.tone}
                    </span>
                    <span className="text-[#00BA7C] font-semibold">
                      {stream.activeSpeakers} active
                    </span>
                    <span className="text-xs font-bold text-[#0D0C13] hidden sm:inline">
                      {isExpanded ? "Collapse ↑" : "Inspect Prompts ↓"}
                    </span>
                  </div>
                </div>

                {/* Expanded Prompt Inspector Drawer */}
                {isExpanded && (
                  <div className="px-6 pb-6 pt-2 border-t border-hairline bg-[#FAF8F5]/50 animate-fade-in">
                    <div className="mb-3 flex items-center justify-between text-xs font-mono text-[#646074]">
                      <span className="uppercase tracking-widest font-semibold">
                        Sample Prompts Currently Driving Conversations:
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                      {stream.prompts.map((prompt, pIdx) => (
                        <div
                          key={pIdx}
                          className="p-4 rounded-xl bg-[#FFFFFF] border border-hairline text-xs sm:text-sm text-[#0D0C13] font-medium leading-snug flex flex-col justify-between"
                        >
                          <p>&ldquo;{prompt}&rdquo;</p>
                          <span className="mt-3 text-[10px] font-mono text-[#646074]">
                            Starter 0{pIdx + 1}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-3 border-t border-hairline gap-3">
                      <span className="text-xs font-mono text-[#646074]">
                        Select this frequency to match with someone on this exact topic.
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleSelectStream(stream)}
                          className={`px-4 py-2 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 ${
                            isSelected
                              ? "bg-[#00BA7C] text-[#FFFFFF]"
                              : "bg-[#FFFFFF] border border-hairline text-[#0D0C13] hover:border-[#0D0C13]"
                          }`}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5" />}
                          <span>{isSelected ? "Frequency Locked" : "Select Topic"}</span>
                        </button>

                        <button
                          onClick={() => {
                            sound.playPop();
                            onOpenMatchModal(stream.title);
                          }}
                          className="px-4 py-2 rounded-lg bg-[#FF6B2B] text-[#FFFFFF] hover:bg-[#0D0C13] transition-colors text-xs font-display font-bold uppercase tracking-wider flex items-center gap-1.5"
                        >
                          <span>Connect on This Topic</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
