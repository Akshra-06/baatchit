"use client";

import React, { useState } from "react";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import TopicsSection from "@/components/TopicsSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import LanguageShowcase from "@/components/LanguageShowcase";
import StoriesSection from "@/components/StoriesSection";
import FinalCTA from "@/components/FinalCTA";
import Footer from "@/components/Footer";
import ConversationModal from "@/components/ConversationModal";

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTopic, setModalTopic] = useState<string>("Science");

  const handleOpenModal = (topicTitle?: string) => {
    if (topicTitle) {
      setModalTopic(topicTitle);
    }
    setIsModalOpen(true);
  };

  return (
    <main className="min-h-screen relative bg-[#F5F0E8] text-[#1A1A1A] overflow-x-hidden selection:bg-[#C47D68] selection:text-white">
      {/* 1. Classy Minimalist Navbar with Language Dropdown & Search CTA */}
      <Navbar onOpenModal={() => handleOpenModal()} />

      {/* 2. Visual-First Hero Section matching the reference design */}
      <HeroSection onOpenModal={() => handleOpenModal()} />

      {/* 3. "ANY TOPIC" Photographic Gallery */}
      <TopicsSection onOpenModal={handleOpenModal} />

      {/* 4. Cinematic Dark Product Narrative "How it works" */}
      <HowItWorksSection />

      {/* 5. Multilingual Typographic Showcase */}
      <LanguageShowcase />

      {/* 6. Human Stories & Perspective Shifts Across India */}
      <StoriesSection />

      {/* 7. Final Invitation ("Make room for a new conversation.") */}
      <FinalCTA onOpenModal={() => handleOpenModal()} />

      {/* 8. Editorial Footer with Indian states indicator & back to top */}
      <Footer />

      {/* 9. Interactive Conversation & Stranger Matching Modal */}
      <ConversationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialTopic={modalTopic}
      />
    </main>
  );
}
