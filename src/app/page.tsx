"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import TopicsSection from "@/components/TopicsSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import LanguageShowcase from "@/components/LanguageShowcase";
import StoriesSection from "@/components/StoriesSection";
import FinalCTA from "@/components/FinalCTA";
import Footer from "@/components/Footer";
import { useLetsTalkNavigation } from "@/hooks/useLetsTalkNavigation";

export default function Home() {
  const { isAuthenticated, handleLetsTalk } = useLetsTalkNavigation();

  return (
    <main className="min-h-screen relative bg-[#F5F0E8] text-[#1A1A1A] overflow-x-hidden selection:bg-[#C47D68] selection:text-white">
      {/* 1. Classy Minimalist Navbar with Language Dropdown & Let's talk CTA */}
      <Navbar onPrimaryCta={() => handleLetsTalk()} isAuthenticated={isAuthenticated} />

      {/* 2. Visual-First Hero Section */}
      <HeroSection onPrimaryCta={() => handleLetsTalk()} />

      {/* 3. "ANY TOPIC" Photographic Gallery */}
      <TopicsSection onOpenModal={(topic) => handleLetsTalk(topic)} />

      {/* 4. Cinematic Dark Product Narrative "How it works" */}
      <HowItWorksSection />

      {/* 5. Multilingual Typographic Showcase */}
      <LanguageShowcase />

      {/* 6. Human Stories & Perspective Shifts Across India */}
      <StoriesSection />

      {/* 7. Final Invitation ("Make room for a new conversation.") */}
      <FinalCTA onPrimaryCta={() => handleLetsTalk()} />

      {/* 8. Editorial Footer with Indian states indicator & back to top */}
      <Footer />
    </main>
  );
}
