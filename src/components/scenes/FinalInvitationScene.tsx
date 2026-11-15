"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { sound } from "@/lib/audio";
import { ArrowUpRight, Volume2, VolumeX, Shield, Mail, X, Sparkles } from "lucide-react";

interface FinalInvitationSceneProps {
  onOpenMatchModal: () => void;
}

export default function FinalInvitationScene({ onOpenMatchModal }: FinalInvitationSceneProps) {
  const [showLegal, setShowLegal] = useState<string | null>(null);

  return (
    <section className="relative min-h-screen w-full bg-[#171521] text-[#FFF8EB] py-20 px-4 sm:px-6 lg:px-8 overflow-hidden select-none flex flex-col justify-between">
      {/* Top Scene Marker */}
      <div className="max-w-7xl mx-auto w-full flex items-center justify-between text-xs font-mono uppercase tracking-widest text-[#FFF8EB]/50 z-20">
        <span>SCENE 05 // THE THRESHOLD</span>
        <span className="text-[#D5FF3F]">READY WHEN YOU ARE</span>
      </div>

      {/* Centerpiece: Converging Characters & Grand Kinetic Invitation */}
      <div className="relative w-full max-w-5xl mx-auto my-auto flex flex-col items-center justify-center text-center z-20 py-8">
        {/* Converged Characters Centerpiece */}
        <div className="relative mb-8 flex items-center justify-center gap-4">
          {/* Character A (Violet) */}
          <motion.div
            animate={{ y: [0, -8, 0], rotate: [-4, -1, -4] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-[#7047FF] border-3 border-[#FFF8EB] flex items-center justify-center shadow-xl"
          >
            <div className="flex items-center gap-3">
              <div className="w-3.5 h-6 bg-[#FFF8EB] rounded-full flex items-center justify-center">
                <div className="w-2 h-2.5 bg-[#171521] rounded-full" />
              </div>
              <div className="w-3.5 h-6 bg-[#FFF8EB] rounded-full flex items-center justify-center">
                <div className="w-2 h-2.5 bg-[#171521] rounded-full" />
              </div>
            </div>
          </motion.div>

          {/* Central Spark */}
          <div className="w-10 h-10 rounded-full bg-[#D5FF3F] text-[#171521] flex items-center justify-center animate-pulse">
            <Sparkles className="w-5 h-5 text-[#171521]" />
          </div>

          {/* Character B (Lime) */}
          <motion.div
            animate={{ y: [0, 8, 0], rotate: [4, 1, 4] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
            className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-[#D5FF3F] border-3 border-[#FFF8EB] flex items-center justify-center shadow-xl"
          >
            <div className="flex items-center gap-3">
              <div className="w-3.5 h-6 bg-[#171521] rounded-full flex items-center justify-center">
                <div className="w-2 h-2.5 bg-[#D5FF3F] rounded-full" />
              </div>
              <div className="w-3.5 h-6 bg-[#171521] rounded-full flex items-center justify-center">
                <div className="w-2 h-2.5 bg-[#D5FF3F] rounded-full" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Master Climax Headline */}
        <h2 className="font-display font-black text-5xl sm:text-7xl md:text-8xl lg:text-9xl uppercase tracking-tighter leading-[0.92] max-w-4xl text-[#FFF8EB] mb-8">
          YOUR NEXT <br />
          <span className="text-[#D5FF3F]">CONVERSATION</span> <br />
          IS OUT THERE.
        </h2>

        {/* Single Primary CTA */}
        <button
          onClick={() => {
            sound.playPop();
            onOpenMatchModal();
          }}
          className="px-10 py-5 sm:px-12 sm:py-6 rounded-full bg-[#D5FF3F] text-[#171521] hover:bg-[#7047FF] hover:text-[#FFF8EB] transition-all transform hover:scale-105 font-display font-black text-lg sm:text-2xl uppercase tracking-wider flex items-center gap-3 shadow-2xl border-2 border-[#D5FF3F]"
        >
          <span>FIND YOUR CONVERSATION</span>
          <ArrowUpRight className="w-6 h-6 stroke-[3]" />
        </button>

        <span className="mt-4 text-xs font-mono text-[#FFF8EB]/50">
          No sign-up • No bio • No small talk
        </span>
      </div>

      {/* Compact Clean Footer */}
      <div className="max-w-7xl mx-auto w-full pt-8 border-t border-[#FFF8EB]/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#FFF8EB]/60 z-20">
        <div className="flex items-center gap-3">
          <span className="font-display font-black text-base text-[#FFF8EB]">YAPSPACE</span>
          <span>© 2026</span>
          <span>•</span>
          <span className="text-[#D5FF3F]">1.4 BILLION WORLDS</span>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowLegal("privacy")}
            className="hover:text-[#D5FF3F] transition-colors"
          >
            Privacy Blueprint
          </button>
          <span>•</span>
          <button
            onClick={() => setShowLegal("covenant")}
            className="hover:text-[#D5FF3F] transition-colors"
          >
            Community Covenant
          </button>
          <span>•</span>
          <a
            href="mailto:connect@yapspace.online"
            className="hover:text-[#D5FF3F] transition-colors"
          >
            connect@yapspace.online
          </a>
        </div>
      </div>

      {/* Compact Legal Modal */}
      {showLegal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D0C13]/90 backdrop-blur-sm"
          role="dialog"
        >
          <div className="bg-[#FAF8F5] text-[#171521] rounded-3xl p-8 max-w-md w-full border-2 border-[#171521] shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#171521]/10">
              <h3 className="font-display font-black text-lg uppercase">
                {showLegal === "privacy" ? "Privacy Blueprint" : "Community Covenant"}
              </h3>
              <button
                onClick={() => setShowLegal(null)}
                className="text-xs font-mono font-bold p-1 flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Close</span>
              </button>
            </div>

            <p className="text-xs sm:text-sm text-[#171521]/80 leading-relaxed">
              {showLegal === "privacy" &&
                "YAPSPACE does not track users, maintain permanent social graphs, or store private dialogue. Real-time translation runs in volatile memory on decentralized relay nodes and is discarded immediately when the conversation ends."}
              {showLegal === "covenant" &&
                "Treat strangers with unconditional good faith. Harassment, threats, and communal discrimination result in permanent hardware ban. Leaving a room is always polite and penalty-free."}
            </p>

            <button
              onClick={() => setShowLegal(null)}
              className="w-full py-2.5 bg-[#171521] text-[#D5FF3F] font-display font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-[#7047FF] hover:text-[#FFF8EB] transition-colors"
            >
              Understood
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
