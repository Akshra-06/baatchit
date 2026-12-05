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
import { authService, isDemoUserId } from "@/services/authService";
import { presenceService } from "@/services/presenceService";
import {
  translationService,
  normalizeLanguageCode,
  getLanguageLabel,
} from "@/services/translationService";
import { TOPICS } from "@/data/topics";
import TopicIcon from "@/components/TopicIcon";
import type { AuthUser, Conversation, Message, TranslationView } from "@/types";

function getLangDisplayName(codeOrName: string | undefined): string {
  if (!codeOrName) return "Hindi";
  return getLanguageLabel(codeOrName);
}

function ConversationRoomInner() {
  const router = useRouter();
  const params = useSearchParams();
  const convId = params.get("id");

  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [translationView, setTranslationView] = useState<TranslationView>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("baatchit_room_translation_view") as TranslationView;
      if (saved && ["both", "original", "translated"].includes(saved)) {
        return saved;
      }
    }
    return "both";
  });
  const [showMenu, setShowMenu] = useState(false);
  const [showTranslationMenu, setShowTranslationMenu] = useState(false);
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [showSafetyModal, setShowSafetyModal] = useState(false);
  const [replyIndex, setReplyIndex] = useState(0);
  const [partnerOnline, setPartnerOnline] = useState(true);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [sendError, setSendError] = useState("");
  const [modelPreparing, setModelPreparing] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const participantIdRef = useRef<string | null>(null);
  const userLangRef = useRef<string>("hi");

  const handleSelectTranslationView = (mode: TranslationView) => {
    setTranslationView(mode);
    if (typeof window !== "undefined") {
      localStorage.setItem("baatchit_room_translation_view", mode);
    }
    setShowTranslationMenu(false);
  };

  useEffect(() => {
    if (!convId) return;
    let active = true;
    let unsubMessages: (() => void) | undefined;
    let unsubStatus: (() => void) | undefined;
    let unsubPresence: (() => void) | undefined;
    const pendingFallbackTimers = new Map<string, ReturnType<typeof setTimeout>>();

    const initRoom = async () => {
      const u = await authService.refreshSession();
      if (!active) return;

      const userId = u?.id || "demo-user";
      setCurrentUser(u);
      const myLang = normalizeLanguageCode(u?.profile?.preferredLanguage) || "hi";
      userLangRef.current = myLang;

      const conv = await conversationService.getById(convId, userId);
      if (!active) return;

      if (!conv) {
        router.push("/app/conversations");
        return;
      }

      participantIdRef.current = conv.participantId;
      setConversation(conv);
      setMessages(conv.messages);
      conversationService.markRead(convId, userId);

      // Pre-check browser Translator API availability for this room's language pair
      if (!isDemoUserId(userId)) {
        translationService.precheckPairAvailability(myLang, conv.participantLanguage);
        translationService.precheckPairAvailability(conv.participantLanguage, myLang);
      }

      // Keep availability accurate: busy only while conversation is active
      if (!isDemoUserId(userId)) {
        if (conv.status === "active") {
          await presenceService.setAvailability("busy", convId);
        } else {
          await presenceService.setAvailability("available");
        }
      }

      // Check initial partner online state
      const onlineNow = presenceService
        .getOnlineUsers(false)
        .some((p) => p.userId === conv.participantId);
      setPartnerOnline(onlineNow || isDemoUserId(userId));

      const runBrowserTranslationForPartnerMsg = (msg: Message) => {
        if (!active) return;
        translationService
          .translateMessage({
            messageId: msg.id,
            text: msg.originalText,
            sourceLanguage: msg.originalLanguage,
            targetLanguage: myLang,
            browserOnly: true,
            onProgress: (st) => {
              if (active) setModelPreparing(st === "downloading");
            },
          })
          .then((res) => {
            if (!active) return;
            setModelPreparing(false);
            setMessages((prev) =>
              prev.map((m) => {
                if (m.id !== msg.id) return m;
                if (m.translationStatus === "completed" && m.translatedText) return m;
                if (res.translationStatus === "completed" && res.translatedText) {
                  return {
                    ...m,
                    translatedText: res.translatedText,
                    translatedLanguage: res.translatedLanguage,
                    translatedToLanguage: res.translatedLanguage,
                    translationStatus: res.translationStatus,
                    translationProvider: res.translationProvider,
                    translatedAt: res.translatedAt,
                  };
                }
                return m.translationStatus === "loading"
                  ? { ...m, translationStatus: "unavailable" }
                  : m;
              })
            );
          });
      };

      const tryRecipientBrowserFallback = (msg: Message) => {
        if (
          isDemoUserId(userId) ||
          msg.isOwn ||
          !translationService.shouldTranslate(msg.originalLanguage, myLang)
        ) {
          return;
        }
        // Only attempt immediately if sender's translation failed/unavailable or target didn't match recipient's language
        const needsLocalForMyLang =
          msg.translationStatus === "unavailable" ||
          (msg.translationStatus === "completed" &&
            normalizeLanguageCode(msg.translatedLanguage) !== myLang);
        if (needsLocalForMyLang) {
          runBrowserTranslationForPartnerMsg(msg);
          return;
        }

        // If message arrived in 'loading' state and hasn't updated via Realtime within 2.5s, try local browser translation
        if (msg.translationStatus === "loading" && !pendingFallbackTimers.has(msg.id)) {
          const timer = setTimeout(() => {
            pendingFallbackTimers.delete(msg.id);
            runBrowserTranslationForPartnerMsg(msg);
          }, 2500);
          pendingFallbackTimers.set(msg.id, timer);
        }
      };

      // Attempt local browser translation for any historical partner messages missing translation
      conv.messages.forEach(tryRecipientBrowserFallback);

      // Real-time subscription to incoming INSERT and UPDATE events
      unsubMessages = messageService.subscribeToMessages(
        convId,
        userId,
        (newMsg) => {
          setMessages((prev) => {
            if (prev.some((m) => m.id === newMsg.id)) return prev;
            return [...prev, newMsg];
          });
          tryRecipientBrowserFallback(newMsg);
        },
        conv.participantName,
        (updatedMsg) => {
          const t = pendingFallbackTimers.get(updatedMsg.id);
          if (t && updatedMsg.translationStatus === "completed") {
            clearTimeout(t);
            pendingFallbackTimers.delete(updatedMsg.id);
          }
          setMessages((prev) =>
            prev.map((m) =>
              m.id === updatedMsg.id
                ? {
                  ...m,
                  translatedText: updatedMsg.translatedText,
                  translatedLanguage: updatedMsg.translatedLanguage,
                  translatedToLanguage: updatedMsg.translatedToLanguage,
                  translationStatus: updatedMsg.translationStatus,
                  translationProvider: updatedMsg.translationProvider,
                  translatedAt: updatedMsg.translatedAt,
                }
                : m
            )
          );
          if (updatedMsg.translationStatus === "unavailable") {
            tryRecipientBrowserFallback(updatedMsg);
          }
        }
      );

      // Real-time subscription to conversation status changes (ended by either participant)
      unsubStatus = messageService.subscribeToConversationStatus(convId, (newStatus) => {
        setConversation((prev) => (prev ? { ...prev, status: newStatus } : prev));
        if (newStatus === "ended") {
          presenceService.setAvailability("available");
        }
      });

      // Track partner online presence
      unsubPresence = presenceService.onPresenceChange((users) => {
        if (participantIdRef.current && !isDemoUserId(userId)) {
          const isOnline = users.some((p) => p.userId === participantIdRef.current);
          setPartnerOnline(isOnline);
        }
      });
    };

    initRoom();

    return () => {
      active = false;
      participantIdRef.current = null;
      pendingFallbackTimers.forEach((timer) => clearTimeout(timer));
      pendingFallbackTimers.clear();
      unsubMessages?.();
      unsubStatus?.();
      unsubPresence?.();
      translationService.releaseResources();
    };
  }, [convId, router]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const fmtTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  };

  const sendMessage = async (customText?: string) => {
    const text = (customText || inputText).trim();
    if (!text || sending || !convId || conversation?.status === "ended") return;
    if (!customText) setInputText("");
    setSending(true);
    setSendError("");

    const userId = currentUser?.id || authService.getCurrentUser()?.id || "demo-user";
    const senderName = currentUser?.profile?.displayName || "You";
    const isDemoSession = isDemoUserId(userId) || convId.startsWith("conv-");

    if (!isDemoSession) {
      try {
        // 1. Synchronously resolve source & target languages to preserve Chrome user-activation
        const syncGuess = translationService.resolveSourceLanguageSync(
          text,
          currentUser?.profile?.preferredLanguage
        );
        const sourceLang = syncGuess || userLangRef.current || "en";
        const targetLang =
          normalizeLanguageCode(conversation?.participantLanguage) || "en";
        const needsTranslation = translationService.shouldTranslate(
          sourceLang,
          targetLang
        );

        // Start hybrid translation immediately inside user gesture before any DB network await
        const translationPromise = needsTranslation
          ? translationService.translateMessage({
              text,
              sourceLanguage: sourceLang,
              targetLanguage: targetLang,
              onProgress: (st) => setModelPreparing(st === "downloading"),
            })
          : null;

        // 2. Deliver original message immediately without waiting for translation
        const insertedMsg = await conversationService.sendMessage(
          convId,
          text,
          sourceLang,
          userId,
          senderName,
          {
            translatedLanguage: needsTranslation ? targetLang : null,
            translationStatus: needsTranslation ? "loading" : "none",
            translationProvider: "none",
          }
        );

        setMessages((prev) => {
          if (prev.some((m) => m.id === insertedMsg.id)) return prev;
          return [...prev, insertedMsg];
        });
        setSending(false);

        // 3. Apply translation result asynchronously to UI & DB + Realtime
        if (translationPromise) {
          translationPromise.then(async (result) => {
            setModelPreparing(false);
            setMessages((prev) =>
              prev.map((m) =>
                m.id === insertedMsg.id
                  ? {
                      ...m,
                      translatedText: result.translatedText || undefined,
                      translatedLanguage: result.translatedLanguage,
                      translatedToLanguage: result.translatedLanguage,
                      translationStatus: result.translationStatus,
                      translationProvider: result.translationProvider,
                      translatedAt: result.translatedAt,
                    }
                  : m
              )
            );

            await messageService.updateMessageTranslation(insertedMsg.id, {
              translatedText: result.translatedText,
              translatedLanguage: result.translatedLanguage,
              translationStatus: result.translationStatus,
              translationProvider: result.translationProvider,
              translatedAt: result.translatedAt,
            });
          });
        }
      } catch (err: unknown) {
        console.error("Failed to send message:", err);
        setSendError(err instanceof Error ? err.message : "Failed to send message.");
        setSending(false);
      }
      return;
    }

    // Isolated Demo Mode flow
    if (!isDemoSession) {
      try {
        // 1. Resolve source language (uses preferred language hint; detects only if unknown)
        const sourceRes = await translationService.resolveSourceLanguage(
          text,
          currentUser?.profile?.preferredLanguage
        );
        const sourceLang = sourceRes.language || userLangRef.current || "en";
        const targetLang =
          normalizeLanguageCode(conversation?.participantLanguage) || "en";
        const needsTranslation = translationService.shouldTranslate(
          sourceLang,
          targetLang
        );

        // 2. Deliver original message immediately without waiting for translation
        const insertedMsg = await conversationService.sendMessage(
          convId,
          text,
          sourceLang,
          userId,
          senderName,
          {
            translatedLanguage: needsTranslation ? targetLang : null,
            translationStatus: needsTranslation ? "loading" : "none",
            translationProvider: "none",
          }
        );

        setMessages((prev) => {
          if (prev.some((m) => m.id === insertedMsg.id)) return prev;
          return [...prev, insertedMsg];
        });
        setSending(false);

        // 3. Run hybrid translation asynchronously and update message row + Realtime
        if (needsTranslation) {
          translationService
            .translateMessage({
              messageId: insertedMsg.id,
              text,
              sourceLanguage: sourceLang,
              targetLanguage: targetLang,
              onProgress: (st) => setModelPreparing(st === "downloading"),
            })
            .then(async (result) => {
              setModelPreparing(false);
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === insertedMsg.id
                    ? {
                      ...m,
                      translatedText: result.translatedText || undefined,
                      translatedLanguage: result.translatedLanguage,
                      translatedToLanguage: result.translatedLanguage,
                      translationStatus: result.translationStatus,
                      translationProvider: result.translationProvider,
                      translatedAt: result.translatedAt,
                    }
                    : m
                )
              );

              await messageService.updateMessageTranslation(insertedMsg.id, {
                translatedText: result.translatedText,
                translatedLanguage: result.translatedLanguage,
                translationStatus: result.translationStatus,
                translationProvider: result.translationProvider,
                translatedAt: result.translatedAt,
              });
            });
        }
      } catch (err: unknown) {
        console.error("Failed to send message:", err);
        setSendError(err instanceof Error ? err.message : "Failed to send message.");
        setSending(false);
      }
      return;
    }

    // Isolated Demo Mode flow
    try {
      const msg = await conversationService.sendMessage(
        convId,
        text,
        "en",
        userId,
        senderName
      );
      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
    } catch (err: unknown) {
      console.error("Failed to send message:", err);
      setSendError(err instanceof Error ? err.message : "Failed to send message.");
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

  const myPreferredLang = normalizeLanguageCode(currentUser?.profile?.preferredLanguage) || "hi";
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
            {conversation.participantAvatar ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={conversation.participantAvatar}
                alt={conversation.participantName}
                className="w-10 h-10 rounded-full object-cover ring-2 ring-[#E6E2DA]"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#18252D] text-white flex items-center justify-center font-bold text-sm ring-2 ring-[#E6E2DA]">
                {conversation.participantName.slice(0, 1).toUpperCase()}
              </div>
            )}
            <span
              className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ${partnerOnline ? "bg-[#8B9E82]" : "bg-[#999]"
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
                {getLangDisplayName(conversation.participantLanguage)}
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
                      className={`w-full text-left px-3 py-2.5 rounded-xl transition-colors cursor-pointer flex items-center justify-between ${translationView === mode ? "bg-[#C47D68]/10 text-[#C47D68]" : "text-[#18252D] hover:bg-[#F7F5F0]"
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
      {starters.length > 0 && conversation.status === "active" && (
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
                conversation.participantAvatar ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={conversation.participantAvatar}
                    alt=""
                    className="w-7 h-7 rounded-full object-cover flex-shrink-0 ring-1 ring-[#E6E2DA] mb-1"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-[#18252D] text-white flex items-center justify-center font-bold text-[10px] flex-shrink-0 ring-1 ring-[#E6E2DA] mb-1">
                    {conversation.participantName.slice(0, 1).toUpperCase()}
                  </div>
                )
              )}

              <div
                className={`max-w-[85%] sm:max-w-md p-4 rounded-2xl shadow-xs text-sm leading-relaxed ${isOwn
                  ? "bg-[#18252D] text-white rounded-br-xs"
                  : "bg-white text-[#18252D] border border-[#E6E2DA] rounded-bl-xs"
                  }`}
              >
                {/* Message Text with Live Translation Logic */}
                {isOwn ? (
                  <div>
                    {msg.translationStatus === "loading" ? (
                      <div>
                        <p className="font-serif text-[15px]">{msg.originalText}</p>
                        <div className="mt-1.5 pt-1 border-t border-white/15 flex items-center gap-1.5 text-[10px] text-white/65">
                          <span className="w-2 h-2 rounded-full border border-[#C47D68] border-t-transparent animate-spin" />
                          <span>
                            {modelPreparing
                              ? "Preparing translator..."
                              : `Translating to ${getLangDisplayName(msg.translatedLanguage || conversation.participantLanguage)}...`}
                          </span>
                        </div>
                      </div>
                    ) : msg.translationStatus === "unavailable" ? (
                      <div>
                        <p className="font-serif text-[15px]">{msg.originalText}</p>
                        <div className="mt-1.5 pt-1 border-t border-white/15 flex items-center justify-between text-[10px] text-white/60">
                          <span>{getLangDisplayName(msg.originalLanguage)}</span>
                          <span className="text-[#E6A15C]">Translation unavailable</span>
                        </div>
                      </div>
                    ) : translationView === "both" && msg.translatedText ? (
                      <div className="space-y-1.5">
                        <p className="font-serif text-[15px]">{msg.originalText}</p>
                        <div className="border-t border-white/15 pt-1.5 mt-1.5">
                          <p className="text-[10px] uppercase tracking-wider text-white/50 font-bold mb-0.5">
                            Translated ({getLangDisplayName(msg.translatedLanguage || msg.translatedToLanguage || conversation.participantLanguage)}):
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
                          Translated to {getLangDisplayName(msg.translatedLanguage || msg.translatedToLanguage || conversation.participantLanguage)}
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
                              <span>
                                {modelPreparing
                                  ? "Preparing translator..."
                                  : `Translating into ${getLangDisplayName(msg.translatedLanguage || myPreferredLang)}...`}
                              </span>
                            </div>
                          </div>
                        ) : msg.translationStatus === "unavailable" ? (
                          <div>
                            <p className="font-serif text-[15px]">{msg.originalText}</p>
                            <div className="mt-2 pt-1.5 border-t border-[#E6E2DA]/60 flex items-center justify-between text-[11px]">
                              <span className="text-[#8B9E82] font-semibold">
                                Original ({getLangDisplayName(msg.originalLanguage)})
                              </span>
                              <span className="text-[#C47D68] bg-[#C47D68]/10 px-2 py-0.5 rounded text-[10px] font-medium">
                                Translation unavailable
                              </span>
                            </div>
                          </div>
                        ) : msg.translationStatus === "none" || !msg.translatedText ? (
                          <div>
                            <p className="font-serif text-[15px]">{msg.originalText}</p>
                            <div className="mt-1.5 flex items-center justify-between text-[10px]">
                              <span className="text-[#8B9E82] font-semibold">
                                {getLangDisplayName(msg.originalLanguage)}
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
                                Original ({getLangDisplayName(msg.originalLanguage)}):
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
                          Original ({getLangDisplayName(msg.originalLanguage)})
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
                              <span>{modelPreparing ? "Preparing translator..." : "Translating..."}</span>
                            </span>
                          </div>
                        ) : msg.translationStatus === "unavailable" ? (
                          <div>
                            <p className="font-serif text-[15px]">{msg.originalText}</p>
                            <span className="inline-flex items-center text-[10px] text-[#C47D68] bg-[#C47D68]/10 px-2 py-0.5 rounded mt-1.5 font-medium">
                              Translation unavailable
                            </span>
                          </div>
                        ) : msg.translationStatus === "none" || !msg.translatedText ? (
                          <div>
                            <p className="font-serif text-[15px] leading-relaxed">{msg.originalText}</p>
                            <span className="text-[10px] text-[#8B9E82] font-mono mt-1 block">
                              {getLangDisplayName(msg.originalLanguage)}
                            </span>
                          </div>
                        ) : (
                          <div>
                            <p className="font-serif text-[15px] leading-relaxed">{msg.translatedText}</p>
                            <span className="text-[10px] text-[#8B9E82] font-mono mt-1 block">
                              Translated from {getLangDisplayName(msg.originalLanguage)}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Footer timestamp & status */}
                <div
                  className={`flex items-center justify-end gap-1 text-[10px] mt-1.5 ${isOwn ? "text-white/50" : "text-[#999]"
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

      {/* 4. Text Composer Interaction Area or Ended Banner */}
      {conversation.status === "ended" ? (
        <div className="p-5 sm:p-6 bg-white border-t border-[#E6E2DA] flex-shrink-0">
          <div className="max-w-3xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#F7F5F0] border border-[#E6E2DA] rounded-2xl px-5 py-4">
            <div>
              <p className="font-display font-bold text-sm text-[#18252D]">
                This conversation has ended
              </p>
              <p className="text-xs text-[#6B6B6B] font-serif mt-0.5">
                You are now marked as available to discover new people.
              </p>
            </div>
            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => router.push("/app/conversations")}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl border border-[#E6E2DA] bg-white text-xs font-semibold text-[#18252D] hover:bg-[#E6E2DA] transition cursor-pointer"
              >
                Chats
              </button>
              <button
                type="button"
                onClick={() => router.push("/app/find")}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-[#C47D68] text-white text-xs font-bold hover:bg-[#b56e5a] transition cursor-pointer"
              >
                Find Someone New
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-4 sm:p-5 bg-white border-t border-[#E6E2DA] flex-shrink-0">
          {sendError && (
            <div className="max-w-3xl mx-auto mb-2 px-3 py-2 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 flex items-center gap-2">
              <AlertCircle size={14} className="flex-shrink-0" />
              <span>{sendError}</span>
            </div>
          )}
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
              className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors shadow-md flex-shrink-0 cursor-pointer ${inputText.trim()
                ? "bg-[#C47D68] text-white hover:bg-[#b56e5a]"
                : "bg-[#E6E2DA] text-[#999] cursor-not-allowed"
                }`}
              title="Send message (Enter)"
            >
              <Send size={18} />
            </motion.button>
          </div>
          <p className="text-[10px] text-center text-[#999] mt-2">
            Press Enter to send, Shift + Enter for a new line.
          </p>
        </div>
      )}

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
                    const userId = currentUser?.id || authService.getCurrentUser()?.id;
                    if (convId) {
                      await conversationService.endConversation(convId, userId);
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
