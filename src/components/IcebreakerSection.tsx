"use client";

import React, { useState } from "react";
import { sound } from "@/lib/audio";
import { CURATED_ICEBREAKERS, IcebreakerCard } from "@/data/content";
import { Copy, Check, RefreshCw, LayoutGrid, Sparkles } from "lucide-react";
import confetti from "canvas-confetti";

export default function IcebreakerSection() {
  const [selectedTheme, setSelectedTheme] = useState<string>("All");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isCopied, setIsCopied] = useState(false);
  const [showFullArchive, setShowFullArchive] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const themes = ["All", "Existential", "Cultural", "Spicy", "Absurd", "Late Night"];

  const filteredCards = CURATED_ICEBREAKERS.filter(
    (c) => selectedTheme === "All" || c.theme === selectedTheme
  );

  const activeCard: IcebreakerCard =
    filteredCards[currentIndex % filteredCards.length] || CURATED_ICEBREAKERS[0];

  const handleNextCard = () => {
    sound.playWhoosh();
    setIsAnimating(true);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % filteredCards.length);
      setIsAnimating(false);
      setIsCopied(false);
    }, 120);
  };

  const handleCopyPrompt = () => {
    sound.playChime();
    navigator.clipboard.writeText(activeCard.question);
    setIsCopied(true);
    confetti({
      particleCount: 35,
      spread: 60,
      origin: { y: 0.65 },
      colors: ["#FF6B2B", "#4F39F6", "#00BA7C"],
    });
    setTimeout(() => setIsCopied(false), 2400);
  };

  return (
    <section id="icebreakers" className="py-24 bg-[#FFFFFF] border-b border-hairline relative">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full bg-[#00BA7C]" />
            <span className="text-xs font-mono uppercase tracking-widest text-[#646074] font-semibold">
              Act 04: The Serendipity Archive
            </span>
          </div>

          <h2 className="font-display font-black text-4xl sm:text-5xl md:text-6xl text-[#0D0C13] uppercase tracking-tight leading-none mb-4">
            NEED A CONVERSATION <br />
            <span className="font-serif italic font-normal text-[#00BA7C]">starter?</span>{" "}
            BORROW ONE.
          </h2>

          <p className="text-sm sm:text-base text-[#646074] font-normal leading-relaxed">
            These are not generic icebreakers about the weather. These are catalyst questions designed to bypass superficial small talk and unlock authentic human stories.
          </p>
        </div>

        {/* Theme Filter Navigation */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
          {themes.map((theme) => (
            <button
              key={theme}
              onClick={() => {
                sound.playClick();
                setSelectedTheme(theme);
                setCurrentIndex(0);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all ${
                selectedTheme === theme
                  ? "bg-[#0D0C13] text-[#FAF8F5] font-bold"
                  : "bg-[#FAF8F5] border border-hairline text-[#646074] hover:text-[#0D0C13]"
              }`}
            >
              {theme}
            </button>
          ))}
        </div>

        {/* The Tactile Editorial Index Card Artifact */}
        <div className="max-w-2xl mx-auto mb-8">
          <div
            className={`bg-[#FAF8F5] rounded-3xl border border-hairline p-8 sm:p-12 shadow-sm transition-all duration-200 ${
              isAnimating ? "opacity-60 scale-[0.99]" : "opacity-100 scale-100"
            }`}
          >
            {/* Top Card Meta Bar */}
            <div className="flex items-center justify-between pb-6 mb-6 border-b border-hairline text-xs font-mono text-[#646074]">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded bg-[#FFFFFF] border border-hairline font-bold text-[#0D0C13]">
                  {activeCard.theme}
                </span>
                <span className="text-[11px] hidden sm:inline">
                  • {activeCard.context}
                </span>
              </div>

              <span className="font-bold text-[#FF6B2B]">
                FOLIO {activeCard.index}
              </span>
            </div>

            {/* Main Question Display */}
            <div className="py-4 min-h-[140px] flex flex-col justify-center">
              <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#0D0C13] leading-snug">
                &ldquo;{activeCard.question}&rdquo;
              </h3>
              <p className="font-devanagari text-sm text-[#646074] mt-3">
                {activeCard.nativeSnippet}
              </p>
            </div>

            {/* Bottom Card Controls */}
            <div className="pt-8 border-t border-hairline flex flex-wrap items-center justify-between gap-4">
              <button
                onClick={handleCopyPrompt}
                className={`px-4 py-2.5 rounded-xl border text-xs font-mono font-semibold transition-all flex items-center gap-2 ${
                  isCopied
                    ? "bg-[#00BA7C] text-[#FFFFFF] border-[#00BA7C]"
                    : "bg-[#FFFFFF] border-hairline text-[#0D0C13] hover:border-[#0D0C13]"
                }`}
              >
                {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{isCopied ? "Prompt Copied to Clipboard" : "Copy Prompt"}</span>
              </button>

              <button
                onClick={handleNextCard}
                className="px-5 py-2.5 rounded-xl bg-[#0D0C13] text-[#FAF8F5] hover:bg-[#FF6B2B] transition-colors text-xs font-display font-bold uppercase tracking-wider flex items-center gap-2"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Draw Another Card ↻</span>
              </button>
            </div>
          </div>
        </div>

        {/* Full Archive Drawer Toggle */}
        <div className="text-center">
          <button
            onClick={() => {
              sound.playClick();
              setShowFullArchive(!showFullArchive);
            }}
            className="text-xs font-mono text-[#646074] hover:text-[#0D0C13] underline underline-offset-4 flex items-center justify-center gap-1.5 mx-auto"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>{showFullArchive ? "Collapse Archive ↑" : "Inspect All 8 Prompts in Grid ↓"}</span>
          </button>
        </div>

        {/* Full Archive Grid */}
        {showFullArchive && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
            {CURATED_ICEBREAKERS.map((card, idx) => (
              <div
                key={card.id}
                onClick={() => {
                  sound.playPop();
                  const target = filteredCards.findIndex((c) => c.id === card.id);
                  if (target !== -1) setCurrentIndex(target);
                }}
                className="p-5 rounded-2xl bg-[#FAF8F5] border border-hairline hover:border-[#0D0C13] cursor-pointer transition-colors"
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-[#646074] mb-2">
                  <span className="font-bold text-[#FF6B2B]">{card.theme}</span>
                  <span>#{card.index}</span>
                </div>
                <p className="font-display font-bold text-sm text-[#0D0C13]">
                  &ldquo;{card.question}&rdquo;
                </p>
                <p className="font-devanagari text-xs text-[#646074] mt-2">
                  {card.nativeSnippet}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
