"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Search, MessageCircle, Clock, ArrowRight } from "lucide-react";
import { conversationService } from "@/services/conversationService";
import { authService } from "@/services/authService";
import { TOPICS } from "@/data/topics";
import { LANGUAGES } from "@/data/languages";
import TopicIcon from "@/components/TopicIcon";
import type { Conversation } from "@/types";

function getLangDisplayName(codeOrName: string | undefined): string {
  if (!codeOrName) return "Hindi";
  const found = LANGUAGES.find(
    (l) => l.code.toLowerCase() === codeOrName.toLowerCase() || l.name.toLowerCase() === codeOrName.toLowerCase()
  );
  return found ? found.name : codeOrName;
}

type Filter = "all" | "unread" | "active" | "ended";

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function ConversationsPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      const u = await authService.refreshSession();
      const all = await conversationService.getAll(u?.id);
      if (active) {
        setConversations(all);
        setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const filtered = conversations.filter((c) => {
    if (filter === "unread" && c.unreadCount === 0) return false;
    if (filter === "active" && c.status !== "active") return false;
    if (filter === "ended" && c.status !== "ended") return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        c.participantName.toLowerCase().includes(q) ||
        c.topic.toLowerCase().includes(q) ||
        c.lastMessage.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const filters: { value: Filter; label: string }[] = [
    { value: "all", label: "All Dialogues" },
    { value: "unread", label: "Unread" },
    { value: "active", label: "Active" },
    { value: "ended", label: "Concluded" },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 lg:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#C47D68]">
            Your Connections
          </span>
          <h1 className="font-display text-3xl font-bold text-[#18252D] tracking-tight mt-1">
            Conversations
          </h1>
          <p className="text-sm text-[#6B6B6B] font-serif mt-1">
            Revisit past perspectives or resume active dialogues across India.
          </p>
        </div>

        <Link href="/app/find">
          <button className="px-4 py-2 rounded-xl bg-[#C47D68] text-white text-xs font-bold shadow hover:bg-[#b56e5a] transition-colors flex items-center gap-1.5 cursor-pointer">
            <MessageCircle size={14} /> Start New
          </button>
        </Link>
      </div>

      {/* Search Input */}
      <div className="relative mb-6">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999]" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, topic, or message keyword..."
          className="w-full bg-white border border-[#E6E2DA] rounded-2xl pl-11 pr-4 py-3 text-sm text-[#18252D] placeholder:text-[#999] focus:outline-none focus:border-[#C47D68] focus:ring-2 focus:ring-[#C47D68]/15 shadow-xs transition"
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {filters.map(({ value, label }) => {
          const unreadCount = conversations.filter((c) => c.unreadCount > 0).length;
          const isSelected = filter === value;
          return (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                isSelected
                  ? "bg-[#18252D] text-white shadow-xs"
                  : "bg-white border border-[#E6E2DA] text-[#6B6B6B] hover:text-[#18252D] hover:border-[#18252D]/30"
              }`}
            >
              <span>{label}</span>
              {value === "unread" && unreadCount > 0 && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? "bg-white/20 text-white" : "bg-[#C47D68] text-white"}`}>
                  {unreadCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Conversation List */}
      <AnimatePresence>
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-7 h-7 border-2 border-[#C47D68] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center py-20 text-center bg-white border border-[#E6E2DA] rounded-3xl p-8 shadow-xs"
          >
            <div className="w-16 h-16 rounded-2xl bg-[#F7F5F0] border border-[#E6E2DA] flex items-center justify-center mb-4">
              <MessageCircle size={26} className="text-[#C47D68]" />
            </div>
            <p className="font-display text-lg font-bold text-[#18252D] mb-1">
              {conversations.length === 0 ? "No conversations yet" : "No conversations match your search"}
            </p>
            <p className="text-xs text-[#6B6B6B] max-w-sm mb-6 leading-relaxed">
              Reach out and connect with someone new on Baatchit to start your first real-time dialogue.
            </p>
            <Link href="/app/find">
              <button className="bg-[#C47D68] text-white px-6 py-3 rounded-xl text-xs font-bold hover:bg-[#b56e5a] transition-colors shadow">
                Find a conversation →
              </button>
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {filtered.map((conv, i) => {
              const topic = TOPICS.find((t) => t.id === conv.topicId);
              return (
                <motion.div
                  key={conv.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <Link href={`/app/room?id=${conv.id}`}>
                    <motion.div
                      whileHover={{ y: -2 }}
                      className="flex items-center gap-4 bg-white border border-[#E6E2DA] hover:border-[#C47D68]/40 rounded-2xl p-4 sm:p-5 cursor-pointer shadow-xs transition-all group"
                    >
                      {/* Avatar */}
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
                        {conv.status === "active" && (
                          <div className="absolute bottom-0 right-0 w-3 h-3 bg-[#8B9E82] rounded-full border-2 border-white" />
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-bold text-[#18252D] group-hover:text-[#C47D68] transition-colors">
                            {conv.participantName}
                          </span>
                          <span className="text-[11px] text-[#999] flex-shrink-0">
                            {timeAgo(conv.lastMessageTime)}
                          </span>
                        </div>
                        <p className={`text-xs truncate font-serif leading-relaxed ${conv.unreadCount > 0 ? "text-[#18252D] font-semibold" : "text-[#6B6B6B]"}`}>
                          {conv.lastMessage || "No messages yet"}
                        </p>
                        <div className="flex items-center gap-2 mt-1.5 text-[11px] text-[#999]">
                          <span className="text-[#C47D68] font-medium flex items-center gap-1">
                            <TopicIcon topicId={topic?.id} size={12} className="text-[#C47D68]" />
                            <span>{conv.topic}</span>
                          </span>
                          <span>·</span>
                          <span>{conv.participantRegion}</span>
                          <span>·</span>
                          <span className="bg-[#F7F5F0] px-1.5 py-0.2 rounded text-[#6B6B6B]">
                            {getLangDisplayName(conv.participantLanguage)}
                          </span>
                        </div>
                      </div>

                      {/* Unread badge */}
                      {conv.unreadCount > 0 && (
                        <div className="flex-shrink-0 w-6 h-6 bg-[#C47D68] text-white rounded-full flex items-center justify-center font-bold text-xs shadow-xs">
                          {conv.unreadCount}
                        </div>
                      )}
                    </motion.div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
