"use client";

import React, { useState } from "react";
import { sound } from "@/lib/audio";
import { REAL_LIFE_SCENARIOS, RealLifeScenario } from "@/data/content";
import { Clock, ArrowRight, Sparkles, BookOpen, User } from "lucide-react";

export default function CommunityVision() {
  const [activeScenarioId, setActiveScenarioId] = useState(REAL_LIFE_SCENARIOS[0].id);

  const activeScenario: RealLifeScenario =
    REAL_LIFE_SCENARIOS.find((s) => s.id === activeScenarioId) || REAL_LIFE_SCENARIOS[0];

  return (
    <section id="stories" className="py-24 bg-[#FAF8F5] border-b border-hairline relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between pb-12 mb-12 border-b border-hairline gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-[#4F39F6]" />
              <span className="text-xs font-mono uppercase tracking-widest text-[#646074] font-semibold">
                Act 05: The Conversation Archives
              </span>
            </div>
            <h2 className="font-display font-black text-4xl sm:text-5xl md:text-6xl text-[#0D0C13] uppercase tracking-tight leading-none">
              FOUR LIVES. ONE <br />
              <span className="font-serif italic font-normal text-[#4F39F6]">shared</span>{" "}
              COUNTRY.
            </h2>
          </div>

          <p className="text-sm sm:text-base text-[#646074] max-w-md font-normal leading-relaxed">
            No manufactured 5-star ratings or corporate testimonials. These are three in-depth case studies illustrating what happens when people step outside their immediate circle.
          </p>
        </div>

        {/* Case Study Split Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Scenario Selector Navigation (5 Cols) */}
          <div className="lg:col-span-5 space-y-3">
            <span className="text-xs font-mono uppercase tracking-widest text-[#646074] block mb-2">
              Select Case Archive:
            </span>

            {REAL_LIFE_SCENARIOS.map((scenario) => {
              const isActive = scenario.id === activeScenarioId;

              return (
                <div
                  key={scenario.id}
                  onClick={() => {
                    sound.playPop();
                    setActiveScenarioId(scenario.id);
                  }}
                  className={`p-6 rounded-2xl border transition-all cursor-pointer select-none ${
                    isActive
                      ? "bg-[#FFFFFF] border-[#0D0C13] shadow-sm"
                      : "bg-[#FFFFFF]/60 border-hairline hover:border-[#0D0C13]/30"
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#646074] mb-2">
                    <span className="text-[#FF6B2B] font-bold">
                      {scenario.participants.cityA.split(",")[0]} ⟷ {scenario.participants.cityB.split(",")[0]}
                    </span>
                    <span>{scenario.duration}</span>
                  </div>

                  <h4 className="font-display font-bold text-lg text-[#0D0C13] leading-snug">
                    {scenario.title}
                  </h4>

                  <p className="text-xs text-[#646074] mt-2 line-clamp-2 leading-relaxed">
                    {scenario.backstory}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Transcript Console (7 Cols) */}
          <div className="lg:col-span-7 bg-[#FFFFFF] rounded-3xl p-6 sm:p-10 border border-hairline shadow-sm">
            {/* Header of Active Archive */}
            <div className="pb-6 mb-6 border-b border-hairline">
              <div className="flex items-center justify-between text-xs font-mono text-[#646074] mb-2">
                <span className="text-[#0D0C13] font-bold uppercase tracking-wider">
                  Case File: {activeScenario.id}
                </span>
                <span className="flex items-center gap-1.5 text-[#00BA7C]">
                  <Clock className="w-3.5 h-3.5" />
                  {activeScenario.duration} recorded session
                </span>
              </div>

              <h3 className="font-display font-black text-2xl text-[#0D0C13] mb-2">
                {activeScenario.title}
              </h3>

              <div className="text-xs font-mono text-[#646074] flex flex-wrap gap-x-4 gap-y-1">
                <span><strong>Party A:</strong> {activeScenario.participants.nameA} ({activeScenario.participants.cityA})</span>
                <span>•</span>
                <span><strong>Party B:</strong> {activeScenario.participants.nameB} ({activeScenario.participants.cityB})</span>
              </div>
            </div>

            {/* Backstory Context */}
            <div className="mb-6 p-4 rounded-xl bg-[#FAF8F5] border border-hairline text-xs sm:text-sm text-[#0D0C13]/80 leading-relaxed">
              <strong className="text-[#0D0C13] block mb-1">Context:</strong>
              {activeScenario.backstory}
            </div>

            {/* Turn-by-Turn Dialogue Snippet */}
            <div className="space-y-4 mb-6">
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#646074] block">
                Dialogue Excerpt (Dual Language & Translated):
              </span>

              {activeScenario.dialogue.map((turn, tIdx) => (
                <div key={tIdx} className="p-4 rounded-xl bg-[#FAF8F5]/60 border border-hairline space-y-1.5">
                  <span className="font-display font-bold text-xs uppercase tracking-wider text-[#FF6B2B]">
                    {turn.speaker}
                  </span>

                  <p className="font-devanagari text-xs sm:text-sm text-[#0D0C13] font-medium">
                    &ldquo;{turn.nativeText}&rdquo;
                  </p>

                  <p className="text-[11px] font-mono text-[#646074] pt-1 border-t border-hairline/60">
                    Translation: {turn.translatedEnglish}
                  </p>
                </div>
              ))}
            </div>

            {/* Breakthrough Insight Box */}
            <div className="p-4 rounded-xl bg-[#0D0C13] text-[#FAF8F5] text-xs sm:text-sm leading-relaxed">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#00BA7C] font-bold block mb-1">
                The Breakthrough Insight:
              </span>
              <p className="text-[#FAF8F5]/90">
                {activeScenario.breakthroughInsight}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
