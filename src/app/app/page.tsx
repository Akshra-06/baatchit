"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  MessageCircle,
  Compass,
  Clock,
  Sparkles,
  ArrowRight,
  Languages,
  CheckCircle2,
  Users,
} from "lucide-react";
import { authService, isDemoUserId } from "@/services/authService";
import { conversationService } from "@/services/conversationService";
import { presenceService } from "@/services/presenceService";
import { TOPICS } from "@/data/topics";
import { ATMOSPHERIC_MEDIA } from "@/data/mediaAssets";
import MediaDisplay from "@/components/MediaDisplay";
import TopicIcon from "@/components/TopicIcon";
import type { AuthUser, Conversation } from "@/types";

const DAILY_PROMPTS = [
  "Would you rather know everything about the future or understand everything about the past?",
  "What's one belief you hold that you can't fully explain?",
  "If you could have a 10-minute conversation with anyone from history, who would it be?",
  "What is something you recently changed your mind about?",
  "What's the most interesting thing you've learned from a stranger?",
];

const CURATED_FEATURED_TOPICS = ["philosophy", "science", "culture", "history"];

const MULTILINGUAL_SNIPPETS = [
  {
    author1: "Aditi",
    location1: "Pune",
    lang1: "मराठी",
    text1: "पुण्यातली संध्याकाळ आणि चहा... काही गोष्टी शब्दात मांडता येत नाहीत.",
    translation1: "An evening in Pune with chai... some things words can't capture.",
    author2: "Arjun",
    location2: "Delhi",
    lang2: "हिंदी",
    text2: "बिल्कुल सही! पुरानी दिल्ली में भी शाम की चाय का अलग ही सुकून है।",
    translation2: "Spot on! Even in Old Delhi, evening tea brings its own peace.",
  },
  {
    author1: "Meera",
    location1: "Kochi",
    lang1: "മലയാളം",
    text1: "ഓരോ യാത്രയും നമ്മെ പുതിയ ആളുകളുമായി അടുപ്പിക്കുന്നു.",
    translation1: "Every journey brings us closer to new people and tales.",
    author2: "Kabir",
    location2: "Amritsar",
    lang2: "ਪੰਜਾਬੀ",
    text2: "ਸੱਚੀ ਗੱਲ ਏ, ਅਨਜਾਣ ਲੋਕ ਹੀ ਕਈ ਵਾਰ ਸਭ ਤੋਂ ਚੰਗੇ ਦੋਸਤ ਬਣਦੇ ਨੇ।",
    translation2: "True words — strangers often end up becoming our best companions.",
  },
];

export default function AppHomePage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [recentConversations, setRecentConversations] = useState<Conversation[]>([]);
  const [onlineCount, setOnlineCount] = useState<number>(0);
  const [dailyPrompt] = useState<string>(
    () => DAILY_PROMPTS[new Date().getDate() % DAILY_PROMPTS.length]
  );
  const [snippetIndex, setSnippetIndex] = useState(0);

  useEffect(() => {
    let active = true;
    const loadHome = async () => {
      const u = await authService.refreshSession();
      if (!active) return;
      setUser(u);
      const all = await conversationService.getAll(u?.id);
      if (active) {
        setRecentConversations(all.slice(0, 3));
      }
    };
    loadHome();

    const unsubPresence = presenceService.onPresenceChange((users) => {
      if (active) setOnlineCount(users.length);
    });

    const interval = setInterval(() => {
      setSnippetIndex((prev) => (prev + 1) % MULTILINGUAL_SNIPPETS.length);
    }, 6500);
    return () => {
      active = false;
      unsubPresence();
      clearInterval(interval);
    };
  }, []);

  const firstName = user?.profile?.displayName?.split(" ")[0] ?? "Friend";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const featuredTopicObjects = TOPICS.filter((t) => CURATED_FEATURED_TOPICS.includes(t.id));
  const snippet = MULTILINGUAL_SNIPPETS[snippetIndex];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-12">
      {/* 1. Header Greeting & Presence */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-[#8B9E82] animate-pulse" />
            <p className="text-xs font-semibold tracking-wider uppercase text-[#18252D]/60">
              {greeting} · Ready to connect
            </p>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#18252D] tracking-tight">
            Welcome back, {firstName}
          </h1>
          <p className="text-[#6B6B6B] text-base sm:text-lg mt-1 font-serif">
            Talk to someone you&apos;ve never met. Hear a story you&apos;ve never heard.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/80 border border-[#E6E2DA] shadow-sm text-xs font-medium text-[#18252D]/80 self-start sm:self-auto">
          <Users size={14} className="text-[#C47D68]" />
          {isDemoUserId(user?.id) ? (
            <span><strong className="text-[#18252D]">Demo Mode</strong> · simulated community</span>
          ) : (
            <span><strong className="text-[#18252D]">{onlineCount}</strong> {onlineCount === 1 ? "person" : "people"} online right now</span>
          )}
        </div>
      </motion.div>

      {/* 2. Large Editorial Photographic Hero Composition */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="relative overflow-hidden rounded-3xl bg-[#18252D] text-white shadow-xl"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[380px]">
          {/* Left Column: Atmospheric Human Connection Video / Photo */}
          <div className="lg:col-span-7 relative h-64 sm:h-80 lg:h-auto overflow-hidden">
            <MediaDisplay
              videoSrc={ATMOSPHERIC_MEDIA.cafeConversation.videoSrc}
              imageSrc={ATMOSPHERIC_MEDIA.cafeConversation.imageSrc}
              poster={ATMOSPHERIC_MEDIA.cafeConversation.poster}
              alt={ATMOSPHERIC_MEDIA.cafeConversation.alt}
              aspectRatio="auto"
              className="w-full h-full rounded-none"
              overlayGradient="subtle"
              badge="Live Cafe Vignette"
              caption="Chai & genuine human perspectives across India"
              priority={true}
            />
          </div>

          {/* Right Column: High-Impact Editorial CTA */}
          <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between bg-gradient-to-br from-[#18252D] to-[#243540] relative z-10">
            <div>
              <span className="inline-block text-xs uppercase tracking-widest text-[#C47D68] font-bold mb-3">
                Curated Stranger Matching
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight mb-3">
                A conversation is waiting for you.
              </h2>
              <p className="text-white/70 text-sm sm:text-base leading-relaxed mb-6 font-serif">
                Pick a curious thought, select your preferred language, and let Baatchit pair you with an authentic mind.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <Link href="/app/find" className="block">
                <motion.div
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full flex items-center justify-between px-6 py-4 rounded-xl bg-[#C47D68] text-white font-semibold text-base shadow-lg hover:bg-[#b56e5a] transition-colors cursor-pointer group"
                >
                  <span>Find a conversation</span>
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </motion.div>
              </Link>

              <div className="flex items-center justify-between text-xs text-white/60 px-1 font-medium">
                <span className="flex items-center gap-1.5"><CheckCircle2 size={12} className="text-[#8B9E82]" /> Real-time auto-translation</span>
                <span className="flex items-center gap-1.5"><CheckCircle2 size={12} className="text-[#8B9E82]" /> Private & safe</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* 3. Three Quick Action Tiles with Refined Aesthetics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        <Link href="/app/find">
          <motion.div
            whileHover={{ y: -3, scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className="p-5 rounded-2xl bg-white border border-[#E6E2DA] shadow-sm hover:border-[#C47D68]/50 transition-all cursor-pointer h-full flex flex-col justify-between group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#C47D68]/10 text-[#C47D68] flex items-center justify-center">
                <MessageCircle size={20} />
              </div>
              <ArrowUpRight size={18} className="text-[#999] group-hover:text-[#C47D68] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>
            <div>
              <p className="font-display font-bold text-base text-[#18252D] mb-1">Find someone</p>
              <p className="text-xs text-[#6B6B6B] leading-relaxed">Match instantly based on curiosities and spoken languages.</p>
            </div>
          </motion.div>
        </Link>

        <Link href="/app/explore">
          <motion.div
            whileHover={{ y: -3, scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className="p-5 rounded-2xl bg-white border border-[#E6E2DA] shadow-sm hover:border-[#8B9E82]/50 transition-all cursor-pointer h-full flex flex-col justify-between group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#8B9E82]/15 text-[#5e7056] flex items-center justify-center">
                <Compass size={20} />
              </div>
              <ArrowUpRight size={18} className="text-[#999] group-hover:text-[#5e7056] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>
            <div>
              <p className="font-display font-bold text-base text-[#18252D] mb-1">Explore visual topics</p>
              <p className="text-xs text-[#6B6B6B] leading-relaxed">Immerse yourself in editorial galleries and discussion themes.</p>
            </div>
          </motion.div>
        </Link>

        <Link href="/app/conversations">
          <motion.div
            whileHover={{ y: -3, scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className="p-5 rounded-2xl bg-white border border-[#E6E2DA] shadow-sm hover:border-[#18252D]/30 transition-all cursor-pointer h-full flex flex-col justify-between group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#18252D]/10 text-[#18252D] flex items-center justify-center">
                <Clock size={20} />
              </div>
              <ArrowUpRight size={18} className="text-[#999] group-hover:text-[#18252D] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>
            <div>
              <p className="font-display font-bold text-base text-[#18252D] mb-1">Your conversations</p>
              <p className="text-xs text-[#6B6B6B] leading-relaxed">Resume ongoing dialogues or revisit shared perspectives.</p>
            </div>
          </motion.div>
        </Link>
      </motion.div>

      {/* 4. Multilingual Live Conversation Showcase & Daily Prompt */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Multilingual dialogue preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="lg:col-span-7 bg-[#F7F5F0] border border-[#E6E2DA] rounded-3xl p-6 sm:p-7 relative overflow-hidden"
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Languages size={18} className="text-[#C47D68]" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#18252D]">
                Multilingual Dialogue Preview
              </span>
            </div>
            <span className="text-[11px] font-medium text-[#8B9E82] bg-[#8B9E82]/15 px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <CheckCircle2 size={11} /> Auto-Translated
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={snippetIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4 }}
              className="space-y-4"
            >
              {/* Speaker 1 message */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#C47D68] text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                  {snippet.author1[0]}
                </div>
                <div className="flex-1 bg-white border border-[#E6E2DA] rounded-2xl rounded-tl-sm p-3.5 shadow-sm">
                  <div className="flex items-center justify-between text-xs text-[#999] mb-1">
                    <span className="font-semibold text-[#18252D]">{snippet.author1} ({snippet.location1})</span>
                    <span className="text-[10px] bg-[#F7F5F0] px-1.5 py-0.5 rounded text-[#6B6B6B]">{snippet.lang1}</span>
                  </div>
                  <p className="text-sm text-[#18252D] font-medium leading-snug">{snippet.text1}</p>
                  <p className="text-xs text-[#8B9E82] mt-1 italic font-serif">↳ {snippet.translation1}</p>
                </div>
              </div>

              {/* Speaker 2 message */}
              <div className="flex items-start gap-3 justify-end">
                <div className="flex-1 bg-[#18252D] text-white rounded-2xl rounded-tr-sm p-3.5 shadow-sm max-w-[85%]">
                  <div className="flex items-center justify-between text-xs text-white/50 mb-1">
                    <span className="font-semibold text-white">{snippet.author2} ({snippet.location2})</span>
                    <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded text-white/70">{snippet.lang2}</span>
                  </div>
                  <p className="text-sm text-white font-medium leading-snug">{snippet.text2}</p>
                  <p className="text-xs text-white/70 mt-1 italic font-serif">↳ {snippet.translation2}</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-[#8B9E82] text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                  {snippet.author2[0]}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <p className="text-[11px] text-[#999] mt-5 text-center">
            Both strangers type in their native tongue; Baatchit bridges the understanding seamlessly.
          </p>
        </motion.div>

        {/* Daily Conversation Prompt */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="lg:col-span-5 bg-gradient-to-br from-[#E6E2DA]/40 via-white to-[#F7F5F0] border border-[#E6E2DA] rounded-3xl p-6 sm:p-7 flex flex-col justify-between shadow-sm relative overflow-hidden"
        >
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={16} className="text-[#C47D68]" />
              <p className="text-xs font-bold text-[#C47D68] uppercase tracking-widest">Today&apos;s curiosity</p>
            </div>
            <p className="text-[#18252D] font-serif text-xl leading-relaxed mb-4">
              &ldquo;{dailyPrompt}&rdquo;
            </p>
            <p className="text-xs text-[#6B6B6B] leading-relaxed">
              Every day we seed a fresh human question. Use it to break the ice with someone across India.
            </p>
          </div>

          <div className="pt-6">
            <button
              onClick={() => router.push("/app/find")}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#C47D68] hover:text-[#a85b46] transition-colors"
            >
              Start a conversation about this <ArrowRight size={15} />
            </button>
          </div>
        </motion.div>
      </div>

      {/* 5. Beautiful Topic Previews with Photographic Backgrounds */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.35 }}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display text-xl font-bold text-[#18252D]">Curated Topics</h3>
            <p className="text-xs text-[#6B6B6B]">Explore questions through rich photographic realms</p>
          </div>
          <Link href="/app/explore" className="text-xs font-semibold text-[#C47D68] hover:text-[#a85b46] flex items-center gap-1">
            Browse all topics <ArrowRight size={13} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featuredTopicObjects.map((topic) => (
            <motion.div
              key={topic.id}
              whileHover={{ y: -4, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => router.push(`/app/find?topic=${topic.id}`)}
              className="relative h-56 rounded-2xl overflow-hidden cursor-pointer shadow-sm group border border-[#E6E2DA]"
            >
              {/* Photographic Background */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={topic.imageUrl}
                alt={topic.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#18252D]/90 via-[#18252D]/40 to-transparent" />

              <div className="relative z-10 p-5 h-full flex flex-col justify-between text-white">
                <div className="flex justify-between items-start">
                  <div className="w-8 h-8 rounded-lg bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white">
                    <TopicIcon topicId={topic.id} size={16} />
                  </div>
                  <span className="text-[10px] bg-white/20 backdrop-blur-md px-2 py-0.5 rounded-full font-medium">
                    {topic.questionCount} prompts
                  </span>
                </div>
                <div>
                  <p className="font-display font-bold text-base text-white group-hover:text-[#F7F5F0] transition-colors leading-tight mb-1">
                    {topic.title}
                  </p>
                  <p className="text-white/70 text-xs line-clamp-2 leading-relaxed">
                    {topic.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* 6. Recent Conversations Section */}
      {recentConversations.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="bg-white border border-[#E6E2DA] rounded-3xl p-6 sm:p-8 shadow-sm"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-display text-lg font-bold text-[#18252D]">Recent Dialogues</h3>
              <p className="text-xs text-[#6B6B6B]">Continue conversations with partners from across India</p>
            </div>
            <Link href="/app/conversations" className="text-xs font-semibold text-[#C47D68] hover:text-[#a85b46]">
              View all ({recentConversations.length}) →
            </Link>
          </div>

          <div className="divide-y divide-[#E6E2DA]">
            {recentConversations.map((conv) => (
              <Link key={conv.id} href={`/app/room?id=${conv.id}`} className="block py-3.5 group">
                <div className="flex items-center gap-4">
                  <div className="relative flex-shrink-0">
                    {conv.participantAvatar ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={conv.participantAvatar}
                        alt={conv.participantName}
                        className="w-12 h-12 rounded-full object-cover ring-2 ring-[#E6E2DA] group-hover:ring-[#C47D68] transition-all"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-[#18252D] text-white flex items-center justify-center font-bold text-sm ring-2 ring-[#E6E2DA] group-hover:ring-[#C47D68] transition-all">
                        {conv.participantName.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    {conv.unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#C47D68] rounded-full text-white text-[11px] font-bold flex items-center justify-center shadow">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-bold text-[#18252D] group-hover:text-[#C47D68] transition-colors truncate">
                        {conv.participantName}
                      </p>
                      <span className="text-[11px] text-[#999]">{conv.participantRegion}</span>
                    </div>
                    <p className="text-xs text-[#6B6B6B] truncate font-serif">{conv.lastMessage}</p>
                  </div>
                  <div className="hidden sm:block text-right flex-shrink-0">
                    <span className="inline-block text-[11px] font-medium text-[#18252D]/70 bg-[#F7F5F0] px-2.5 py-1 rounded-full border border-[#E6E2DA]">
                      {conv.topic}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
