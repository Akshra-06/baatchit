"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowRight, Check, Sparkles, Shield } from "lucide-react";

interface ConversationModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTopic?: string;
}

export default function ConversationModal({
  isOpen,
  onClose,
  initialTopic = "Science",
}: ConversationModalProps) {
  const [selectedTopic, setSelectedTopic] = useState(initialTopic);
  const [selectedLanguage, setSelectedLanguage] = useState("Hindi");
  const [activeTab, setActiveTab] = useState<"instant" | "invite">("instant");
  const [email, setEmail] = useState("");
  const [isJoined, setIsJoined] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [matchedStranger, setMatchedStranger] = useState(false);

  useEffect(() => {
    if (initialTopic) {
      setSelectedTopic(initialTopic);
    }
  }, [initialTopic]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const topics = [
    "Science",
    "History",
    "Comedy",
    "Politics",
    "Life",
    "Philosophy",
    "Cinema",
    "Music",
  ];

  const languages = [
    "Hindi",
    "English",
    "Tamil",
    "Marathi",
    "Bengali",
    "Gujarati",
    "Kannada",
    "Telugu",
  ];

  const handleStartSearch = () => {
    setIsSearching(true);
    setTimeout(() => {
      setIsSearching(false);
      setMatchedStranger(true);
    }, 2400);
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsJoined(true);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-[#1A1A1A]/60 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] as const }}
          className="relative w-full max-w-xl bg-[#FAF7F2] rounded-3xl shadow-2xl border border-[#D8D2C8] overflow-hidden z-10"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 sm:px-8 pt-7 pb-4 border-b border-[#D8D2C8]/50">
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <span className="font-display font-bold text-lg text-[#1A1A1A]">
                  Baatchit
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#C47D68]" />
              </div>
              <p className="text-xs text-[#6B6B6B]">
                Real conversation • 1-on-1 • Anonymous & Private
              </p>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full border border-[#D8D2C8] flex items-center justify-center text-[#6B6B6B] hover:text-[#1A1A1A] hover:bg-[#E8E4DC] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Mode Switcher */}
          <div className="flex px-6 sm:px-8 pt-4 pb-2 gap-2">
            <button
              onClick={() => setActiveTab("instant")}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                activeTab === "instant"
                  ? "bg-[#1A1A1A] text-[#F5F0E8]"
                  : "bg-transparent text-[#6B6B6B] hover:text-[#1A1A1A]"
              }`}
            >
              Simulate Match
            </button>
            <button
              onClick={() => setActiveTab("invite")}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                activeTab === "invite"
                  ? "bg-[#1A1A1A] text-[#F5F0E8]"
                  : "bg-transparent text-[#6B6B6B] hover:text-[#1A1A1A]"
              }`}
            >
              Get Early Invitation
            </button>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {activeTab === "instant" ? (
              <>
                {/* Topic Picker */}
                <div>
                  <label className="block text-xs uppercase tracking-[0.15em] font-medium text-[#6B6B6B] mb-2.5">
                    1. Choose what you want to talk about
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {topics.map((t) => (
                      <button
                        key={t}
                        onClick={() => setSelectedTopic(t)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                          selectedTopic === t
                            ? "bg-[#C47D68] text-white shadow-sm"
                            : "bg-white border border-[#D8D2C8] text-[#1A1A1A] hover:border-[#1A1A1A]"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Language Picker */}
                <div>
                  <label className="block text-xs uppercase tracking-[0.15em] font-medium text-[#6B6B6B] mb-2.5">
                    2. Choose your comfortable language
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {languages.map((l) => (
                      <button
                        key={l}
                        onClick={() => setSelectedLanguage(l)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                          selectedLanguage === l
                            ? "bg-[#1A1A1A] text-[#F5F0E8]"
                            : "bg-white border border-[#D8D2C8] text-[#6B6B6B] hover:text-[#1A1A1A]"
                        }`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Match Box */}
                <div className="bg-white rounded-2xl border border-[#D8D2C8] p-5">
                  {matchedStranger ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#8B9E82] animate-pulse" />
                          <span className="text-xs font-semibold text-[#1A1A1A]">
                            Stranger Connected • Bengaluru
                          </span>
                        </div>
                        <span className="text-[11px] text-[#C47D68] font-mono">
                          Live Text Dialogue
                        </span>
                      </div>

                      <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#D8D2C8]/60 space-y-2">
                        <div className="flex items-center gap-2 text-xs text-[#6B6B6B]">
                          <Sparkles className="w-3.5 h-3.5 text-[#C47D68]" />
                          <span>Icebreaker prompt for {selectedTopic}:</span>
                        </div>
                        <p className="text-sm font-serif italic text-[#1A1A1A]">
                          &ldquo;What is one belief you held for ten years that you completely changed your mind about?&rdquo;
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          setMatchedStranger(false);
                          onClose();
                        }}
                        className="w-full py-3 rounded-full bg-[#1A1A1A] text-[#F5F0E8] text-xs font-medium hover:bg-[#2D2D2D] transition-colors"
                      >
                        Enter Conversation Room
                      </button>
                    </motion.div>
                  ) : isSearching ? (
                    <div className="py-8 flex flex-col items-center justify-center text-center space-y-3">
                      <div className="w-10 h-10 rounded-full border-2 border-[#C47D68] border-t-transparent animate-spin" />
                      <p className="text-sm font-medium text-[#1A1A1A]">
                        Looking for someone curious about {selectedTopic}...
                      </p>
                      <p className="text-xs text-[#6B6B6B]">
                        Scanning conversation nodes in Mumbai, Delhi, Jaipur & Chennai
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-medium text-[#1A1A1A]">
                          Ready to find a conversation partner?
                        </p>
                        <p className="text-[11px] text-[#6B6B6B]">
                          Topic: <strong className="text-[#C47D68]">{selectedTopic}</strong> • Speaking in <strong className="text-[#1A1A1A]">{selectedLanguage}</strong>
                        </p>
                      </div>

                      <button
                        onClick={handleStartSearch}
                        className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-[#1A1A1A] text-[#F5F0E8] text-xs font-medium flex items-center justify-center gap-2 hover:bg-[#2D2D2D] transition-colors cursor-pointer shrink-0"
                      >
                        <span>Find someone</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#C47D68]" />
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="space-y-4">
                {isJoined ? (
                  <div className="p-6 rounded-2xl bg-[#8B9E82]/10 border border-[#8B9E82]/30 text-center space-y-2">
                    <Check className="w-8 h-8 text-[#8B9E82] mx-auto" />
                    <h3 className="text-base font-semibold text-[#1A1A1A]">
                      You&apos;re on the early access list
                    </h3>
                    <p className="text-xs text-[#6B6B6B]">
                      We will email your access link when your city&apos;s node opens.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleInviteSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs uppercase tracking-[0.15em] font-medium text-[#6B6B6B] mb-2">
                        Your Email Address
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@domain.com"
                        required
                        className="w-full px-4 py-3 rounded-xl bg-white border border-[#D8D2C8] text-sm text-[#1A1A1A] placeholder:text-[#999999] focus:outline-none focus:border-[#C47D68]"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 rounded-full bg-[#1A1A1A] text-[#F5F0E8] text-sm font-medium hover:bg-[#2D2D2D] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Join Invitation Queue</span>
                      <ArrowRight className="w-4 h-4 text-[#C47D68]" />
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
