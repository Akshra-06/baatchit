// ============================================================
// BAATCHIT — Conversation Service (Supabase Integration + Realtime Sync)
// Manages conversations, participants, and messaging with DB persistence
// ============================================================

import type { Conversation, Message, MatchProfile, UserPresenceState, AuthUser } from "@/types";
import { MOCK_CONVERSATIONS } from "@/data/mockUsers";
import { translationService } from "./translationService";
import { messageService } from "./messageService";
import { presenceService } from "./presenceService";
import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";

const STORAGE_KEY = "baatchit_conversations_v3";

function isBrowser() {
  return typeof window !== "undefined";
}

function loadLocal(): Conversation[] {
  if (!isBrowser()) return MOCK_CONVERSATIONS;
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      const parsed = JSON.parse(stored) as Conversation[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch {
      // Fallback
    }
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_CONVERSATIONS));
  return [...MOCK_CONVERSATIONS];
}

function saveLocal(conversations: Conversation[]) {
  if (isBrowser()) localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
}

export const conversationService = {
  /** Get all conversations for current user */
  async getAll(currentUserId?: string): Promise<Conversation[]> {
    if (isSupabaseConfigured() && currentUserId && !currentUserId.startsWith("demo-")) {
      try {
        const { data: convData, error } = await supabase
          .from("conversations")
          .select(`
            id,
            topic,
            topic_id,
            status,
            created_at,
            updated_at,
            conversation_participants!inner (
              user_id,
              profiles:user_id (
                id,
                display_name,
                avatar_url,
                preferred_language,
                state,
                region
              )
            )
          `)
          .eq("conversation_participants.user_id", currentUserId)
          .order("updated_at", { ascending: false });

        if (!error && convData && convData.length > 0) {
          // Format rows into application Conversation format
          const formatted: Conversation[] = await Promise.all(
            convData.map(async (c: any) => {
              const msgs = await messageService.getMessages(c.id, currentUserId);
              const lastMsg = msgs[msgs.length - 1];
              return {
                id: c.id,
                participantId: "partner-id",
                participantName: "Conversation Partner",
                participantAvatar: "",
                participantLanguage: "Kannada",
                participantRegion: "India",
                topic: c.topic,
                topicId: c.topic_id || "general",
                lastMessage: lastMsg?.translatedText || lastMsg?.originalText || "Conversation started",
                lastMessageTime: lastMsg?.timestamp || c.created_at,
                unreadCount: 0,
                mode: "text",
                status: c.status,
                startedAt: c.created_at,
                messages: msgs,
              };
            })
          );
          return formatted;
        }
      } catch (err) {
        console.warn("Could not query conversations from Supabase:", err);
      }
    }

    return loadLocal();
  },

  /** Get conversation by ID */
  async getById(id: string, currentUserId?: string): Promise<Conversation | null> {
    if (isSupabaseConfigured() && currentUserId && !currentUserId.startsWith("demo-")) {
      try {
        const { data: conv, error } = await supabase
          .from("conversations")
          .select(`
            *,
            conversation_participants (
              user_id,
              profiles:user_id (
                id,
                display_name,
                avatar_url,
                preferred_language,
                state,
                region
              )
            )
          `)
          .eq("id", id)
          .single();

        if (!error && conv) {
          const messages = await messageService.getMessages(id, currentUserId);
          const lastMsg = messages[messages.length - 1];

          // Find the other participant
          const otherParticipant = (conv.conversation_participants as any[])?.find(
            (p: any) => p.user_id !== currentUserId
          );
          const otherProfile = otherParticipant?.profiles;

          return {
            id: conv.id,
            participantId: otherProfile?.id || otherParticipant?.user_id || "partner-id",
            participantName: otherProfile?.display_name || "Conversation Partner",
            participantAvatar: otherProfile?.avatar_url || "",
            participantLanguage: otherProfile?.preferred_language || "Hindi",
            participantRegion: otherProfile?.state || otherProfile?.region || "India",
            topic: conv.topic,
            topicId: conv.topic_id || "general",
            lastMessage: lastMsg?.translatedText || lastMsg?.originalText || "",
            lastMessageTime: lastMsg?.timestamp || conv.created_at,
            unreadCount: 0,
            mode: "text",
            status: conv.status,
            startedAt: conv.created_at,
            messages,
          };
        }
      } catch (err) {
        console.warn("Could not fetch conversation by ID from Supabase:", err);
      }
    }

    const all = loadLocal();
    return all.find((c) => c.id === id) ?? null;
  },

  /** Create conversation from matching result */
  async createFromMatch(
    match: MatchProfile,
    topicId: string,
    topicTitle: string,
    currentUserId?: string
  ): Promise<Conversation> {
    const partnerLanguage = match.preferredLanguage || "Kannada";
    const starterReply = translationService.getPartnerReply(partnerLanguage, 0, "English");

    // If Supabase configured and real user, create in DB
    if (isSupabaseConfigured() && currentUserId && !currentUserId.startsWith("demo-")) {
      try {
        const convUuid = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `00000000-0000-4000-8000-${Date.now().toString().padStart(12, "0")}`;
        const { error: convErr } = await supabase
          .from("conversations")
          .insert({
            id: convUuid,
            topic: topicTitle,
            topic_id: topicId,
            status: "active",
          });

        if (!convErr) {
          // Add current user as participant
          await supabase.from("conversation_participants").insert({
            conversation_id: convUuid,
            user_id: currentUserId,
          });

          // Insert initial welcome message
          const initialMsg = await messageService.sendMessage({
            conversationId: convUuid,
            senderId: match.id,
            senderName: match.displayName,
            originalText: starterReply.originalText,
            originalLanguage: starterReply.originalLanguage,
            translatedText: starterReply.translatedText,
            translatedLanguage: starterReply.translatedLanguage,
          });

          return {
            id: convUuid,
            participantId: match.id,
            participantName: match.displayName,
            participantAvatar: match.avatarUrl,
            participantLanguage: partnerLanguage,
            participantRegion: `${match.state}`,
            topic: topicTitle,
            topicId,
            lastMessage: starterReply.translatedText,
            lastMessageTime: new Date().toISOString(),
            unreadCount: 1,
            mode: "text",
            status: "active",
            startedAt: new Date().toISOString(),
            messages: initialMsg ? [initialMsg] : [],
          };
        }
      } catch (err) {
        console.warn("Supabase conversation creation fallback:", err);
      }
    }

    // Fallback local conversation creation
    const all = loadLocal();
    const initialMessage: Message = {
      id: `msg-welcome-${Date.now()}`,
      conversationId: `conv-${Date.now()}`,
      senderId: match.id,
      senderName: match.displayName,
      originalText: starterReply.originalText,
      originalLanguage: starterReply.originalLanguage,
      translatedText: starterReply.translatedText,
      translatedLanguage: starterReply.translatedLanguage,
      translatedToLanguage: starterReply.translatedLanguage,
      translationStatus: "completed",
      timestamp: new Date().toISOString(),
      isOwn: false,
      status: "delivered",
    };

    const conv: Conversation = {
      id: initialMessage.conversationId,
      participantId: match.id,
      participantName: match.displayName,
      participantAvatar: match.avatarUrl,
      participantLanguage: partnerLanguage,
      participantRegion: `${match.state}`,
      topic: topicTitle,
      topicId,
      lastMessage: starterReply.translatedText,
      lastMessageTime: new Date().toISOString(),
      unreadCount: 1,
      mode: "text",
      status: "active",
      startedAt: new Date().toISOString(),
      messages: [initialMessage],
    };
    all.unshift(conv);
    saveLocal(all);
    return conv;
  },

  /** Send message in a conversation */
  async sendMessage(
    conversationId: string,
    text: string,
    senderLang = "English",
    currentUserId = "demo-user"
  ): Promise<Message> {
    const all = loadLocal();
    const conv = all.find((c) => c.id === conversationId);
    const targetLang = conv?.participantLanguage || "Hindi";

    // Real Supabase insert if real user
    if (isSupabaseConfigured() && !currentUserId.startsWith("demo-") && !currentUserId.startsWith("local-")) {
      const dbMsg = await messageService.sendMessage({
        conversationId,
        senderId: currentUserId,
        senderName: "You",
        originalText: text,
        originalLanguage: senderLang,
        translatedText: text,
        translatedLanguage: targetLang,
      });
      return dbMsg;
    }

    const message: Message = {
      id: `msg-${Date.now()}`,
      conversationId,
      senderId: currentUserId,
      senderName: "You",
      originalText: text,
      originalLanguage: senderLang,
      translatedLanguage: targetLang,
      translatedToLanguage: targetLang,
      translationStatus: "completed",
      timestamp: new Date().toISOString(),
      isOwn: true,
      status: "sent",
    };

    if (conv) {
      conv.messages.push(message);
      conv.lastMessage = text;
      conv.lastMessageTime = message.timestamp;
      saveLocal(all);
    }
    return message;
  },

  async addMessage(conversationId: string, message: Message): Promise<void> {
    const all = loadLocal();
    const conv = all.find((c) => c.id === conversationId);
    if (conv) {
      conv.messages.push(message);
      conv.lastMessage = message.translatedText || message.originalText;
      conv.lastMessageTime = message.timestamp;
      saveLocal(all);
    }
  },

  async markRead(conversationId: string): Promise<void> {
    const all = loadLocal();
    const conv = all.find((c) => c.id === conversationId);
    if (conv) {
      conv.unreadCount = 0;
      saveLocal(all);
    }
  },

  /**
   * Create a direct conversation between two live users from Active Discovery
   */
  async createDirectConversation(params: {
    targetUser: UserPresenceState;
    topicId: string;
    topicTitle: string;
    currentUser: AuthUser;
  }): Promise<Conversation> {
    const { targetUser, topicId, topicTitle, currentUser } = params;

    // 1. Verify that target user is still available
    if (presenceService.isUserAvailable(targetUser.userId) === false) {
      throw new Error(
        `${targetUser.displayName} is no longer available. They may have stepped away or entered another conversation.`
      );
    }

    // 2. Pre-generate UUID
    const convUuid =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `00000000-0000-4000-8000-${Date.now().toString().padStart(12, "0")}`;

    if (isSupabaseConfigured() && !currentUser.id.startsWith("demo-")) {
      // 3. Create conversation in DB
      const { error: convErr } = await supabase.from("conversations").insert({
        id: convUuid,
        topic: topicTitle,
        topic_id: topicId,
        status: "active",
      });

      if (convErr) {
        throw new Error(`Failed to create conversation: ${convErr.message}`);
      }

      // 4. Add initiator to participants
      const { error: part1Err } = await supabase.from("conversation_participants").insert({
        conversation_id: convUuid,
        user_id: currentUser.id,
      });

      if (part1Err) {
        throw new Error(`Failed to join conversation: ${part1Err.message}`);
      }

      // 5. Add target user to participants
      const { error: part2Err } = await supabase.from("conversation_participants").insert({
        conversation_id: convUuid,
        user_id: targetUser.userId,
      });

      if (part2Err) {
        throw new Error(`Failed to add partner to conversation: ${part2Err.message}`);
      }

      // 6. Broadcast Realtime invite to target user
      await presenceService.sendConversationInvite({
        conversationId: convUuid,
        initiatorId: currentUser.id,
        initiatorName: currentUser.profile?.displayName || "Baatchit Member",
        initiatorAvatar: currentUser.profile?.avatarUrl,
        targetUserId: targetUser.userId,
        topicTitle,
        topicId,
        timestamp: new Date().toISOString(),
      });

      // 7. Update current user availability to busy
      await presenceService.setAvailability("busy", convUuid);

      return {
        id: convUuid,
        participantId: targetUser.userId,
        participantName: targetUser.displayName,
        participantAvatar: targetUser.avatarUrl || "",
        participantLanguage: targetUser.preferredLanguage,
        participantRegion: targetUser.state || targetUser.region || "India",
        topic: topicTitle,
        topicId,
        lastMessage: "Conversation initiated",
        lastMessageTime: new Date().toISOString(),
        unreadCount: 0,
        mode: "text",
        status: "active",
        startedAt: new Date().toISOString(),
        messages: [],
      };
    }

    // Fallback for local demo mode
    const all = loadLocal();
    const demoConv: Conversation = {
      id: convUuid,
      participantId: targetUser.userId,
      participantName: targetUser.displayName,
      participantAvatar: targetUser.avatarUrl || "",
      participantLanguage: targetUser.preferredLanguage,
      participantRegion: targetUser.state || "India",
      topic: topicTitle,
      topicId,
      lastMessage: "Conversation initiated",
      lastMessageTime: new Date().toISOString(),
      unreadCount: 0,
      mode: "text",
      status: "active",
      startedAt: new Date().toISOString(),
      messages: [],
    };
    all.unshift(demoConv);
    saveLocal(all);
    return demoConv;
  },

  /**
   * End conversation and reset availability to available
   */
  async endConversation(conversationId: string, currentUserId?: string): Promise<void> {
    if (isSupabaseConfigured() && currentUserId && !currentUserId.startsWith("demo-")) {
      try {
        await supabase
          .from("conversations")
          .update({ status: "ended" })
          .eq("id", conversationId);
      } catch (err) {
        console.warn("Could not end conversation in Supabase:", err);
      }
    }

    // Set presence back to available
    await presenceService.setAvailability("available");

    // Also update local cache if present
    const all = loadLocal();
    const conv = all.find((c) => c.id === conversationId);
    if (conv) {
      conv.status = "ended";
      saveLocal(all);
    }
  },
};
