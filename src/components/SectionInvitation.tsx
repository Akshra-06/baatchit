"use client";

import React from "react";
import { motion } from "framer-motion";
import { sound } from "@/lib/audio";
import { ArrowUpRight } from "lucide-react";

interface SectionInvitationProps {
  onOpenMatchModal: () => void;
}

export default function SectionInvitation({ onOpenMatchModal }: SectionInvitationProps) {
  return (
    <section className="relative w-full bg-[#18252D] text-[#F7F5F0] pt-32 pb-16 px-4 sm:px-6 lg:px-12 overflow-hidden border-t border-[#F7F5F0]/10">
      
      {/* Background Architectural Grid Lines */}
      <div className="absolute inset-0 pointer-events-none opacity-5">
        <div className="max-w-7xl mx-auto h-full grid grid-cols-6 sm:grid-cols-12 border-x border-[#F7F5F0]">
          {Array.from({ length: 11 }).map((_, i) => (
            <div key={i} className="border-r border-[#F7F5F0] h-full" />
          ))}
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">
        
        {/* Main High-Impact Invitation Box */}
        <div className="rounded-3xl border border-[#F7F5F0]/15 bg-[#20313B]/60 p-8 sm:p-16 lg:p-24 flex flex-col items-center text-center relative overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.3)]">
          
          {/* Subtle Concentric Rings Art */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-15">
            <div className="w-[380px] h-[380px] rounded-full border border-[#F7F5F0]" />
            <div className="w-[600px] h-[600px] rounded-full border border-[#A8B8A2]" />
          </div>

          <div className="relative z-10 max-w-3xl flex flex-col items-center">
            
            <div className="flex items-center gap-2 mb-6">
              <span className="w-2 h-2 rounded-full bg-[#A8B8A2] animate-pulse" />
              <span className="text-xs uppercase tracking-widest text-[#A8B8A2] font-mono">
                FINAL INVITATION
              </span>
            </div>

            {/* Exact Required Headline */}
            <h2 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[#F7F5F0] font-display leading-[1.08]">
              Make room for a{" "}
              <span className="font-serif italic font-normal text-[#A8B8A2]">
                new conversation.
              </span>
            </h2>

            {/* Exact Required Supporting Copy */}
            <p className="mt-6 text-base sm:text-xl text-[#F7F5F0]/70 font-normal leading-relaxed max-w-xl">
              Bring your curiosity. We&apos;ll take it from there.
            </p>

            {/* Exact Required CTA */}
            <div className="mt-10 flex flex-col sm:flex-row items-center gap-4">
              <button
                onClick={() => {
                  sound.playClick();
                  onOpenMatchModal();
                }}
                className="px-8 py-4 rounded-full bg-[#F7F5F0] text-[#18252D] hover:bg-[#FFFFFF] active:scale-98 transition-all duration-300 text-sm font-medium tracking-tight flex items-center gap-2 group shadow-sm cursor-pointer"
              >
                <span>Join the conversation</span>
                <ArrowUpRight className="w-4 h-4 text-[#C47D68] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </div>

            <div className="mt-8 text-xs font-mono text-[#F7F5F0]/40">
              NO PROFILE CREATION · ZERO ALGORITHMIC TRACKING · PRIVATE AUDIO
            </div>

          </div>

        </div>

        {/* Compact, Refined Footer */}
        <footer className="mt-20 pt-10 border-t border-[#F7F5F0]/10 flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-[#F7F5F0]/60">
          
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-sm tracking-tight text-[#F7F5F0]">
              YAPSPACE
            </span>
            <span>·</span>
            <span className="font-serif italic text-xs text-[#A8B8A2]">
              A space for genuine strangers across India
            </span>
          </div>

          <div className="flex items-center gap-6">
            <a
              href="#curiosity"
              onClick={() => sound.playClick()}
              className="hover:text-[#F7F5F0] transition-colors"
            >
              Curiosity
            </a>
            <a
              href="#connection"
              onClick={() => sound.playClick()}
              className="hover:text-[#F7F5F0] transition-colors"
            >
              Connection
            </a>
            <a
              href="#languages"
              onClick={() => sound.playClick()}
              className="hover:text-[#F7F5F0] transition-colors"
            >
              Languages
            </a>
            <a
              href="#topics"
              onClick={() => sound.playClick()}
              className="hover:text-[#F7F5F0] transition-colors"
            >
              Topics
            </a>
          </div>

          <div className="font-mono text-[11px] text-[#F7F5F0]/40">
            © 2026 YAPSPACE. ALL RIGHTS RESERVED.
          </div>

        </footer>

      </div>
    </section>
  );
}
