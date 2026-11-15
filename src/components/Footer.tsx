"use client";

import React from "react";
import { ArrowUp, Globe } from "lucide-react";

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-[#1A1A1A] text-[#F5F0E8] pt-20 pb-12 border-t border-[#2D2D2D]">
      <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-16 border-b border-[#2D2D2D]">
          {/* Brand Column (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-1.5">
              <span className="font-display font-bold text-2xl tracking-tight text-[#F5F0E8]">
                Baatchit
              </span>
              <span className="w-2 h-2 rounded-full bg-[#C47D68]" />
            </div>

            <p className="text-sm text-[#999999] max-w-sm font-normal leading-relaxed">
              Real conversations with strangers across India. Talk about anything — science, history, comedy, life, or philosophy — in your own language.
            </p>

            <div className="flex items-center gap-2 pt-2 text-xs text-[#8B9E82]">
              <span className="w-2 h-2 rounded-full bg-[#8B9E82] animate-pulse" />
              <span>Active across 28 states & 10+ Indian languages</span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-xs uppercase tracking-[0.2em] text-[#C47D68] font-medium">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-[#999999]">
              <li><a href="#topics" className="hover:text-[#F5F0E8] transition-colors">Topics</a></li>
              <li><a href="#how-it-works" className="hover:text-[#F5F0E8] transition-colors">How it works</a></li>
              <li><a href="#languages" className="hover:text-[#F5F0E8] transition-colors">Languages</a></li>
              <li><a href="#about" className="hover:text-[#F5F0E8] transition-colors">Stories</a></li>
            </ul>
          </div>

          {/* Topics Column */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-xs uppercase tracking-[0.2em] text-[#C47D68] font-medium">
              Popular Topics
            </h4>
            <ul className="space-y-2.5 text-sm text-[#999999]">
              <li><a href="#topics" className="hover:text-[#F5F0E8] transition-colors">Science & Cosmos</a></li>
              <li><a href="#topics" className="hover:text-[#F5F0E8] transition-colors">Indian History</a></li>
              <li><a href="#topics" className="hover:text-[#F5F0E8] transition-colors">Daily Comedy</a></li>
              <li><a href="#topics" className="hover:text-[#F5F0E8] transition-colors">Life & Overthinking</a></li>
            </ul>
          </div>

          {/* Languages Column */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-xs uppercase tracking-[0.2em] text-[#C47D68] font-medium">
              Languages
            </h4>
            <div className="flex flex-wrap gap-2 text-xs text-[#999999]">
              {["हिन्दी", "English", "मराठी", "ગુજરાતી", "ಕನ್ನಡ", "தமிழ்", "తెలుగు", "বাংলা", "ਪੰਜਾਬੀ", "മലയാളം"].map((lang) => (
                <span
                  key={lang}
                  className="px-2.5 py-1 rounded-full bg-[#262626] border border-[#333333] text-[#F5F0E8]/80 hover:border-[#C47D68] transition-colors cursor-default"
                >
                  {lang}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B6B6B]">
          <p>© 2026 Baatchit. Designed with human curiosity in India.</p>

          <div className="flex items-center gap-6">
            <span className="hover:text-[#F5F0E8] transition-colors cursor-pointer">Privacy Policy</span>
            <span className="hover:text-[#F5F0E8] transition-colors cursor-pointer">Community Guidelines</span>
            <button
              onClick={scrollToTop}
              className="flex items-center gap-1.5 text-[#F5F0E8] hover:text-[#C47D68] transition-colors cursor-pointer ml-4"
              aria-label="Scroll to top"
            >
              <span>Back to top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
