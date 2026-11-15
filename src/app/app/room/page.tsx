"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Languages,
  Send,
  Sparkles,
  CheckCheck,
  Check,
  MoreVertical,
  Shield,
  LogOut,
  AlertCircle,
} from "lucide-react";
import { conversationService } from "@/services/conversationService";
import { messageService } from "@/services/messageService";
import { authService } from "@/services/authService";
import { presenceService } from "@/services/presenceService";
import { translationService } from "@/services/translationService";
import { TOPICS } from "@/data/topics";
import TopicIcon from "@/components/TopicIcon";
import type { Conversation, Message, TranslationView } from "@/types";

function ConversationRoomInner() {
  const router = useRouter();
  const params = useSearchParams();
  const convId = params.get("id");

  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [translationView, setTranslationView] = useState<TranslationView>("both");
  const [showMenu, setShowMenu] = useState(false);
  const [showTranslationMenu, setShowTranslationMenu] = useState(false);
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [showSafetyModal, setShowSafetyModal] = useState(false);
  const [replyIndex, setReplyIndex] = useState(0);
  const [partnerOnline, setPartnerOnline] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("baatchit_room_translation_view") as TranslationView;
      if (saved && ["both", "original", "translated"].includes(saved)) {
        setTranslationView(saved);
      }
    }
  }, []);

  const handleSelectTranslationView = (mode: TranslationView) => {
    setTranslationView(mode);
    if (typeof window !== "undefined") {
      localStorage.setItem("baatchit_room_translation_view", mode);
    }
    setShowTranslationMenu(false);
  };

  useEffect(() => {
    if (!convId) return;
    const currentUser = authService.getCurrentUser();
    const currentUserId = currentUser?.id || "demo-user";

    // Update availability in Realtime Presence
    presenceService.setAvailability("busy", convId);

    conversationService.getById(convId, currentUserId).then((conv) => {
      if (!conv) {
        router.push("/app/conversations");
        return;
      }
      setConversation(conv);
      setMessages(conv.messages);
      conversationService.markRead(convId);
    });

    // Real-time subscription to incoming messages
    const unsubscribe = messageService.subscribeToMessages(
      convId,
      currentUserId,
      (newMsg) => {
        setMessages((prev) => {
          if (prev.some((m) => m.id === newMsg.id)) return prev;
          return [...prev, newMsg];
        });
      }
    );

    // Track partner online presence
    const unsubPresence = presenceService.onPresenceChange((users) => {
      if (conversation?.participantId) {
        const isOnline = users.some((u) => u.userId === conversation.participantId);
        setPartnerOnline(isOnline);
      }
    });

    return () => {
      unsubscribe();
      unsubPresence();
      presenceService.setAvailability("available");
    };
  }, [convId, router, conversation?.participantId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const fmtTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  };

  const sendMessage = async (customText?: string) => {
    const text = (customText || inputText).trim();
    if (!text || sending || !convId) return;
    if (!customText) setInputText("");
    setSending(true);

    const currentUser = authService.getCurrentUser();
    const currentUserId = currentUser?.id || "demo-user";
    const isDemoSession =
      currentUserId.startsWith("demo-") ||
      currentUserId.startsWith("local-") ||
      convId.startsWith("conv-");

    try {
      const msg = await conversationService.sendMessage(convId, text, "English", currentUserId);
      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
    } catch (err: unknown) {
      console.error("Failed to send message:", err);
    } finally {
      setSending(false);
    }

    // Only simulate automated replies for demo sessions
    if (isDemoSession) {
      setTimeout(() => {
        setIsTyping(true);
        setTimeout(() => {
          setIsTyping(false);
          const partnerReply = translationService.getPartnerReply(
            conversation?.participantLanguage ?? "Kannada",
            replyIndex,
            "English"
          );

          const reply: Message = {
            id: `auto-${Date.now()}`,
            conversationId: convId,
            senderId: conversation?.participantId ?? "other",
            senderName: conversation?.participantName ?? "Partner",
            originalText: partnerReply.originalText,
            originalLanguage: partnerReply.originalLanguage,
            translatedText: partnerReply.translatedText,
            translatedLanguage: partnerReply.translatedLanguage,
            translatedToLanguage: partnerReply.translatedLanguage,
            translationStatus: "completed",
            timestamp: new Date().toISOString(),
            isOwn: false,
            status: "delivered",
          };
          setMessages((prev) => {
            if (prev.some((m) => m.id === reply.id)) return prev;
            return [...prev, reply];
          });
          conversationService.addMessage(convId, reply);
          setReplyIndex((i) => i + 1);
        }, 1500 + Math.random() * 1000);
      }, 500);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const topic = conversation ? TOPICS.find((t) => t.id === conversation.topicId) : null;
  const starters = topic?.conversationStarters ?? [];

  if (!conversation) {
    return (
      <div className="min-h-screen bg-[#F7F5F0] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#C47D68] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-[#F7F5F0]">
      {/* 1. Elegant Participant Header */}
      <header className="flex items-center justify-between px-4 sm:px-6 py-3.5 bg-white border-b border-[#E6E2DA] flex-shrink-0 z-30 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => router.push("/app/conversations")}
            className="p-1.5 text-[#6B6B6B] hover:text-[#18252D] rounded-lg hover:bg-[#F7F5F0] transition-colors"
            title="Back to conversations"
          >
            <ArrowLeft size={19} />
          </button>

          <div className="relative flex-shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={conversation.participantAvatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=80"}
              alt={conversation.participantName}
              className="w-10 h-10 rounded-full object-cover ring-2 ring-[#E6E2DA]"
            />
            <span
              className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ${
                partnerOnline ? "bg-[#8B9E82]" : "bg-[#999]"
              } ring-2 ring-white`}
              title={partnerOnline ? "Online" : "Offline"}
            />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-display font-bold text-base text-[#18252D] leading-tight truncate">
                {conversation.participantName}
              </h2>
              <span className="hidden sm:inline-block text-[11px] font-medium text-[#C47D68] bg-[#C47D68]/10 px-2 py-0.5 rounded-full">
                {conversation.participantLanguage}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-[#6B6B6B] truncate">
              <span>{conversation.participantRegion}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 text-[#18252D]/80">
                <TopicIcon topicId={topic?.id} size={12} className="text-[#C47D68]" />
                <span>{conversation.topic}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Translation & Options Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Translation mode selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowTranslationMenu(!showTranslationMenu);
                setShowMenu(false);
              }}
              className="px-3 py-1.5 rounded-xl text-[#18252D] hover:bg-[#F7F5F0] border border-[#E6E2DA] flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer"
              title="Translation options"
            >
              <Languages size={15} className="text-[#C47D68]" />
              <span className="hidden sm:inline">
                {translationView === "both" ? "Both" : translationView === "original" ? "Original" : "Translation"}
              </span>
            </button>

            <AnimatePresence>
              {showTranslationMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.95 }}
                  className="absolute right-0 top-12 w-64 bg-white border border-[#E6E2DA] rounded-2xl shadow-xl z-50 p-2"
                >
                  <p className="text-[11px] font-bold text-[#999] uppercase tracking-wider px-3 py-1.5 border-b border-[#E6E2DA]/60 mb-1">
                    Translation Display
                  </p>
                  {[
                    { mode: "both" as TranslationView, label: "Both (Translated & Original)", desc: "Show translation with original below" },
                    { mode: "original" as TranslationView, label: "Original Only", desc: "Display sender's exact native text" },
                    { mode: "translated" as TranslationView, label: "Translation Only", desc: "Display translated version only" },
                  ].map(({ mode, label, desc }) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => handleSelectTranslationView(mode)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl transition-colors cursor-pointer flex items-center justify-between ${
                        translationView === mode ? "bg-[#C47D68]/10 text-[#C47D68]" : "text-[#18252D] hover:bg-[#F7F5F0]"
                      }`}
                    >
                      <div>
                        <p className={`text-xs ${translationView === mode ? "font-bold" : "font-medium"}`}>{label}</p>
                        <p className="text-[10px] text-[#999] font-normal">{desc}</p>
                      </div>
                      {translationView === mode && <Check size={14} className="text-[#C47D68] flex-shrink-0" />}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* More options menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowMenu(!showMenu);
                setShowTranslationMenu(false);
              }}
              className="p-2 rounded-xl text-[#6B6B6B] hover:text-[#18252D] hover:bg-[#F7F5F0] transition-colors"
            >
              <MoreVertical size={18} />
            </button>

            <AnimatePresence>
              {showMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.95 }}
                  className="absolute right-0 top-12 w-52 bg-white border border-[#E6E2DA] rounded-2xl shadow-xl z-50 p-1.5"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setShowEndConfirm(true);
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs text-red-600 hover:bg-red-50 font-medium transition-colors flex items-center gap-2"
                  >
                    <LogOut size={14} /> End Conversation
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowSafetyModal(true);
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#6B6B6B] hover:bg-[#F7F5F0] transition-colors flex items-center gap-2"
                  >
                    <Shield size={14} /> Safety Guidelines
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* 2. Topic Starter Icebreaker Banner */}
      {starters.length > 0 && (
        <div className="bg-[#E6E2DA]/35 border-b border-[#E6E2DA] px-4 sm:px-6 py-2.5 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles size={14} className="text-[#C47D68] flex-shrink-0" />
            <p className="text-[#18252D] truncate font-serif italic">
              Conversation starter: &ldquo;{starters[0]}&rdquo;
            </p>
          </div>
          <button
            type="button"
            onClick={() => sendMessage(starters[0])}
            className="flex-shrink-0 text-[#C47D68] font-bold hover:underline ml-3 cursor-pointer"
          >
            Send this prompt →
          </button>
        </div>
      )}

      {/* 3. Messages Stream */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-4 max-w-3xl mx-auto w-full">
        {messages.map((msg) => {
          const isOwn = msg.isOwn;
          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.25 }}
              className={`flex items-end gap-2.5 ${isOwn ? "justify-end" : "justify-start"}`}
            >
              {!isOwn && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={conversation.participantAvatar}
                  alt=""
                  className="w-7 h-7 rounded-full object-cover flex-shrink-0 ring-1 ring-[#E6E2DA] mb-1"
                />
              )}

              <div
                className={`max-w-[85%] sm:max-w-md p-4 rounded-2xl shadow-xs text-sm leading-relaxed ${
                  isOwn
                    ? "bg-[#18252D] text-white rounded-br-xs"
                    : "bg-white text-[#18252D] border border-[#E6E2DA] rounded-bl-xs"
                }`}
              >
                {/* Message Text with Live Translation Logic */}
                {isOwn ? (
                  <div>
                    {translationView === "both" && msg.translatedText ? (
                      <div className="space-y-1.5">
                        <p className="font-serif text-[15px]">{msg.originalText}</p>
                        <div className="border-t border-white/15 pt-1.5 mt-1.5">
                          <p className="text-[10px] uppercase tracking-wider text-white/50 font-bold mb-0.5">
                            Translated ({msg.translatedLanguage || msg.translatedToLanguage || conversation.participantLanguage}):
                          </p>
                          <p className="text-xs text-white/85 font-serif italic">
                            &ldquo;{msg.translatedText}&rdquo;
                          </p>
                        </div>
                      </div>
                    ) : translationView === "translated" && msg.translatedText ? (
                      <div>
                        <p className="font-serif text-[15px]">{msg.translatedText}</p>
                        <span className="text-[10px] text-white/50 font-mono mt-1 block">
                          Translated to {msg.translatedLanguage || msg.translatedToLanguage || conversation.participantLanguage}
                        </span>
                      </div>
                    ) : (
                      <p className="font-serif text-[15px]">{msg.originalText}</p>
                    )}
                  </div>
                ) : (
                  <div>
                    {/* Mode 1: BOTH (Prominent Translated Message + Original Below) */}
                    {translationView === "both" && (
                      <div>
                        {msg.translationStatus === "loading" ? (
                          <div>
                            <p className="font-serif text-[15px]">{msg.originalText}</p>
                            <div className="mt-2 pt-1.5 border-t border-[#E6E2DA]/60 flex items-center gap-1.5 text-[11px] text-[#999]">
                              <span className="w-2.5 h-2.5 rounded-full border border-[#C47D68] border-t-transparent animate-spin" />
                              <span>Translating into English...</span>
                            </div>
                          </div>
                        ) : msg.translationStatus === "unavailable" || !msg.translatedText ? (
                          <div>
                            <p className="font-serif text-[15px]">{msg.originalText}</p>
                            <div className="mt-2 pt-1.5 border-t border-[#E6E2DA]/60 flex items-center justify-between text-[11px]">
                              <span className="text-[#8B9E82] font-semibold">Original ({msg.originalLanguage})</span>
                              <span className="text-[#C47D68] bg-[#C47D68]/10 px-2 py-0.5 rounded text-[10px] font-medium">
                                Translation unavailable
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div>
                            {/* Translated message prominently */}
                            <p className="font-serif text-[15px] text-[#18252D] leading-relaxed">
                              {msg.translatedText}
                            </p>
                            {/* Original native script below */}
                            <div className="mt-2.5 pt-2 border-t border-[#E6E2DA]/70">
                              <p className="text-[11px] font-bold text-[#8B9E82] tracking-wider uppercase mb-0.5">
                                Original ({msg.originalLanguage}):
                              </p>
                              <p className="text-xs sm:text-sm text-[#18252D]/85 font-serif leading-relaxed">
                                &ldquo;{msg.originalText}&rdquo;
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Mode 2: ORIGINAL ONLY */}
                    {translationView === "original" && (
                      <div>
                        <p className="font-serif text-[15px] leading-relaxed">{msg.originalText}</p>
                        <span className="text-[10px] text-[#8B9E82] font-mono mt-1 block">
                          Original ({msg.originalLanguage})
                        </span>
                      </div>
                    )}

                    {/* Mode 3: TRANSLATION ONLY */}
                    {translationView === "translated" && (
                      <div>
                        {msg.translationStatus === "loading" ? (
                          <div>
                            <p className="font-serif text-[15px]">{msg.originalText}</p>
                            <span className="inline-flex items-center gap-1 text-[10px] text-[#999] mt-1.5">
                              <span className="w-2.5 h-2.5 rounded-full border border-[#C47D68] border-t-transparent animate-spin" />
                              <span>Translating...</span>
                            </span>
                          </div>
                        ) : msg.translationStatus === "unavailable" || !msg.translatedText ? (
                          <div>
                            <p className="font-serif text-[15px]">{msg.originalText}</p>
                            <span className="inline-flex items-center text-[10px] text-[#C47D68] bg-[#C47D68]/10 px-2 py-0.5 rounded mt-1.5 font-medium">
                              Translation unavailable
                            </span>
                          </div>
                        ) : (
                          <div>
                            <p className="font-serif text-[15px] leading-relaxed">{msg.translatedText}</p>
                            <span className="text-[10px] text-[#8B9E82] font-mono mt-1 block">
                              Translated from {msg.originalLanguage}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Footer timestamp & status */}
                <div
                  className={`flex items-center justify-end gap-1 text-[10px] mt-1.5 ${
                    isOwn ? "text-white/50" : "text-[#999]"
                  }`}
                >
                  <span>{fmtTime(msg.timestamp)}</span>
                  {isOwn && <CheckCheck size={12} className="text-[#8B9E82]" />}
                </div>
              </div>
            </motion.div>
          );
        })}

        {/* Typing indicator */}
        {isTyping && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={conversation.participantAvatar}
              alt=""
              className="w-7 h-7 rounded-full object-cover flex-shrink-0 ring-1 ring-[#E6E2DA]"
            />
            <div className="bg-white border border-[#E6E2DA] px-4 py-2.5 rounded-2xl rounded-bl-xs shadow-xs flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C47D68] animate-bounce" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#C47D68] animate-bounce [animation-delay:0.2s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#C47D68] animate-bounce [animation-delay:0.4s]" />
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 4. Text Composer Interaction Area */}
      <div className="p-4 sm:p-5 bg-white border-t border-[#E6E2DA] flex-shrink-0">
        <div className="max-w-3xl mx-auto flex items-end gap-2.5">
          <div className="flex-1 bg-[#F7F5F0] border border-[#E6E2DA] rounded-2xl px-4 py-3 focus-within:border-[#C47D68] focus-within:ring-2 focus-within:ring-[#C47D68]/15 transition-all">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Write a thoughtful text message to ${conversation.participantName}...`}
              rows={1}
              className="w-full bg-transparent resize-none text-sm text-[#18252D] placeholder:text-[#999] focus:outline-none max-h-32 leading-relaxed"
            />
          </div>

          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            disabled={!inputText.trim() || sending}
            onClick={() => sendMessage()}
            className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors shadow-md flex-shrink-0 cursor-pointer ${
              inputText.trim()
                ? "bg-[#C47D68] text-white hover:bg-[#b56e5a]"
                : "bg-[#E6E2DA] text-[#999] cursor-not-allowed"
            }`}
            title="Send message (Enter)"
          >
            <Send size={18} />
          </motion.button>
        </div>
        <p className="text-[10px] text-center text-[#999] mt-2">
          Press Enter to send, Shift + Enter for a new line. Messages are auto-translated in real time.
        </p>
      </div>

      {/* End Conversation Modal */}
      <AnimatePresence>
        {showEndConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setShowEndConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white border border-[#E6E2DA] rounded-3xl p-6 sm:p-7 w-full max-w-sm shadow-2xl"
            >
              <h3 className="font-display font-bold text-xl text-[#18252D] mb-2">
                Conclude this conversation?
              </h3>
              <p className="text-xs text-[#6B6B6B] leading-relaxed mb-6 font-serif">
                You can always review your conversation history in the Chats section.
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowEndConfirm(false)}
                  className="flex-1 border border-[#E6E2DA] bg-[#F7F5F0] text-[#18252D] py-3 rounded-xl text-xs font-semibold hover:bg-[#E6E2DA] transition-colors cursor-pointer"
                >
                  Continue Chatting
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    setShowEndConfirm(false);
                    const currentUser = authService.getCurrentUser();
                    if (convId) {
                      await conversationService.endConversation(convId, currentUser?.id);
                    }
                    router.push("/app/conversations");
                  }}
                  className="flex-1 bg-[#18252D] text-white py-3 rounded-xl text-xs font-bold hover:bg-[#243540] transition-colors cursor-pointer"
                >
                  End Conversation
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Safety Guidelines Modal */}
      <AnimatePresence>
        {showSafetyModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setShowSafetyModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white border border-[#E6E2DA] rounded-3xl p-6 sm:p-7 w-full max-w-sm shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-2 text-[#C47D68]">
                <Shield size={20} />
                <h3 className="font-display font-bold text-lg text-[#18252D]">
                  Safety & Decorum
                </h3>
              </div>
              <ul className="text-xs text-[#6B6B6B] space-y-2 leading-relaxed">
                <li>• Keep personal contact information private until you feel comfortable.</li>
                <li>• Be respectful of diverse cultural perspectives, beliefs, and languages.</li>
                <li>• Any harassment or hate speech results in an immediate ban.</li>
              </ul>
              <button
                type="button"
                onClick={() => setShowSafetyModal(false)}
                className="w-full mt-4 bg-[#18252D] text-white py-2.5 rounded-xl text-xs font-bold hover:bg-[#243540] transition-colors"
              >
                Understood
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ConversationRoomPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F5F0] flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#C47D68] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <ConversationRoomInner />
    </Suspense>
  );
}
