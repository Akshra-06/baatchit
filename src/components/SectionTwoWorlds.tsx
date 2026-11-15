"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { sound } from "@/lib/audio";

export default function SectionTwoWorlds() {
  // Convergence stage: 0 (Separate), 1 (Approach), 2 (Connected/Overlap)
  const [convergenceStage, setConvergenceStage] = useState<number>(2);

  const stages = [
    { id: 0, label: "01 / SEPARATE", desc: "Two complete realities existing in parallel across distance." },
    { id: 1, label: "02 / THE INQUIRY", desc: "A first question is exchanged. The boundary thins." },
    { id: 2, label: "03 / SHARED ORBIT", desc: "Two distinct worldviews intersect without losing their identity." },
  ];

  const handleStageChange = (idx: number) => {
    sound.playClick();
    setConvergenceStage(idx);
  };

  // Compute positions based on convergenceStage
  const offset = convergenceStage === 0 ? 90 : convergenceStage === 1 ? 40 : 12;
  const strokeOpacity = convergenceStage === 0 ? 0.15 : convergenceStage === 1 ? 0.45 : 0.85;

  return (
    <section
      id="connection"
      className="relative w-full py-28 sm:py-36 px-4 sm:px-6 lg:px-12 bg-[#F7F5F0] border-t border-[#E6E2DA] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">
        
        {/* Section Top Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-16">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-xs uppercase tracking-widest text-[#727771] font-mono">
                SECTION B · CONVERGENCE
              </span>
              <span className="w-8 h-[1px] bg-[#E6E2DA]" />
            </div>

            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#18252D] font-display leading-[1.12]">
              A world beyond{" "}
              <span className="font-serif italic font-normal text-[#18252D]">
                your own.
              </span>
            </h2>
          </div>

          <div className="lg:col-span-4">
            <p className="text-sm sm:text-base text-[#727771] leading-relaxed">
              Two individuals shaped by different cities, decades, and memories. A single conversation brings them into shared orbit.
            </p>
          </div>
        </div>

        {/* Sophisticated Visual Scene Container */}
        <div className="rounded-3xl border border-[#E6E2DA] bg-[#FFFFFF] p-8 sm:p-12 lg:p-16 shadow-[0_12px_40px_-20px_rgba(24,37,45,0.04)] overflow-hidden">
          
          {/* Top Control Bar: Interactive Convergence Stages */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6E2DA] pb-6 mb-12">
            <div className="text-xs font-mono text-[#727771] tracking-wider uppercase">
              INTERACTION: OBSERVE CONVERGENCE
            </div>

            <div className="flex items-center gap-2">
              {stages.map((s) => (
                <button
                  key={s.id}
                  onClick={() => handleStageChange(s.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all duration-300 ${
                    convergenceStage === s.id
                      ? "bg-[#18252D] text-[#F7F5F0]"
                      : "bg-[#F7F5F0] text-[#727771] hover:text-[#18252D] hover:bg-[#E6E2DA]/50"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Central Interactive Convergence SVG Canvas */}
          <div className="relative w-full aspect-[16/9] max-h-[480px] rounded-2xl bg-[#F7F5F0] border border-[#E6E2DA] p-6 flex flex-col justify-between overflow-hidden">
            
            {/* Fine Geometric Cartesian Grid */}
            <div className="absolute inset-0 bg-[radial-gradient(#E6E2DA_1px,transparent_1px)] [background-size:24px_24px] opacity-60 pointer-events-none" />

            {/* SVG Visual Composition */}
            <div className="relative z-10 w-full h-full flex items-center justify-center">
              <svg
                viewBox="0 0 800 400"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-full max-w-[720px] overflow-visible"
              >
                {/* Horizontal Horizon Reference Line */}
                <line
                  x1="60"
                  y1="200"
                  x2="740"
                  y2="200"
                  stroke="#E6E2DA"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />

                {/* Connecting Web Lines & Pulses */}
                <g className="transition-all duration-700 ease-out">
                  {/* Arc 1 */}
                  <path
                    d={`M ${400 - offset} 200 C ${400} ${200 - (100 - offset * 0.8)}, ${400} ${200 - (100 - offset * 0.8)}, ${400 + offset} 200`}
                    stroke="#18252D"
                    strokeWidth="1.5"
                    strokeOpacity={strokeOpacity}
                  />
                  {/* Arc 2 (inverse) */}
                  <path
                    d={`M ${400 - offset} 200 C ${400} ${200 + (100 - offset * 0.8)}, ${400} ${200 + (100 - offset * 0.8)}, ${400 + offset} 200`}
                    stroke="#A8B8A2"
                    strokeWidth="1.5"
                    strokeOpacity={strokeOpacity}
                  />
                  {/* Straight Bridge */}
                  <line
                    x1={400 - offset}
                    y1="200"
                    x2={400 + offset}
                    y2="200"
                    stroke="#C47D68"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                    strokeOpacity={strokeOpacity}
                  />

                  {convergenceStage === 2 && (
                    <>
                      {/* Central Overlap Lens / Resonance Core */}
                      <circle cx="400" cy="200" r="16" fill="#18252D" fillOpacity="0.06" />
                      <circle cx="400" cy="200" r="4" fill="#C47D68" />
                      <circle cx="400" cy="200" r="32" stroke="#A8B8A2" strokeWidth="0.75" strokeDasharray="2 2" />
                    </>
                  )}
                </g>

                {/* Form A: Person A (Left side) */}
                <g
                  className="transition-all duration-700 ease-out"
                  style={{ transform: `translateX(${-offset}px)` }}
                >
                  {/* Concentric Boundary */}
                  <circle
                    cx="400"
                    cy="200"
                    r="84"
                    stroke="#18252D"
                    strokeWidth="1"
                    strokeOpacity="0.2"
                  />
                  <circle
                    cx="400"
                    cy="200"
                    r="52"
                    fill="#18252D"
                    fillOpacity="0.08"
                  />
                  {/* Sculptural silhouette core */}
                  <path
                    d="M 380 180 C 410 160, 430 190, 420 220 C 400 240, 370 220, 380 180 Z"
                    fill="#18252D"
                  />
                  <circle cx="400" cy="195" r="4" fill="#F7F5F0" />
                </g>

                {/* Form B: Person B (Right side) */}
                <g
                  className="transition-all duration-700 ease-out"
                  style={{ transform: `translateX(${offset}px)` }}
                >
                  {/* Concentric Boundary */}
                  <circle
                    cx="400"
                    cy="200"
                    r="84"
                    stroke="#A8B8A2"
                    strokeWidth="1"
                    strokeOpacity="0.4"
                  />
                  <circle
                    cx="400"
                    cy="200"
                    r="52"
                    fill="#A8B8A2"
                    fillOpacity="0.2"
                  />
                  {/* Sculptural silhouette core */}
                  <path
                    d="M 420 180 C 390 160, 370 190, 380 220 C 400 240, 430 220, 420 180 Z"
                    fill="#A8B8A2"
                  />
                  <circle cx="400" cy="205" r="4" fill="#C47D68" />
                </g>
              </svg>
            </div>

            {/* Stage Description Bar */}
            <div className="relative z-10 pt-4 border-t border-[#E6E2DA] flex flex-col sm:flex-row sm:items-center justify-between text-xs text-[#727771] gap-2">
              <span className="font-mono text-[11px] text-[#18252D] font-medium">
                {stages[convergenceStage].desc}
              </span>
              <span className="font-mono text-[10px]">
                STATE: {convergenceStage === 2 ? "INTERSECTING" : convergenceStage === 1 ? "EXCHANGING" : "AUTONOMOUS"}
              </span>
            </div>

          </div>

          {/* Two Distinct Subject Profiles Below Canvas */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-[#E6E2DA]">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full border border-[#18252D] flex items-center justify-center font-mono text-xs text-[#18252D] shrink-0 mt-0.5">
                A
              </div>
              <div>
                <div className="font-display font-bold text-sm text-[#18252D]">
                  Subject in Pune · Age 27
                </div>
                <p className="text-xs text-[#727771] mt-1 leading-relaxed">
                  Navigating modern engineering deadlines, late-night tea stalls, and private fascination with ancient Vedic astronomy.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full border border-[#A8B8A2] bg-[#A8B8A2]/10 flex items-center justify-center font-mono text-xs text-[#18252D] shrink-0 mt-0.5">
                B
              </div>
              <div>
                <div className="font-display font-bold text-sm text-[#18252D]">
                  Subject in Madurai · Age 63
                </div>
                <p className="text-xs text-[#727771] mt-1 leading-relaxed">
                  Four decades in regional textile logistics, observant of human habits, quietly seeking someone willing to talk about grief without platitudes.
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
