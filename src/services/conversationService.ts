// ============================================================
// BAATCHIT — Conversation Service (Supabase Integration + Realtime Sync)
// Manages conversation requests, direct conversations, participants,
// and messaging with strict separation between Supabase and Demo mode.
// ============================================================

import type {
  Conversation,
  Message,
  MatchProfile,
  UserPresenceState,
  AuthUser,
  ConversationRequest,
  UserProfile,
} from "@/types";
import { MOCK_CONVERSATIONS } from "@/data/mockUsers";
import { translationService } from "./translationService";
import { messageService } from "./messageService";
import { presenceService } from "./presenceService";
import { profileService } from "./profileService";
import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Database } from "@/types/database";
import type { RealtimeChannel } from "@supabase/supabase-js";

type DbRequestRow = Database["public"]["Tables"]["conversation_requests"]["Row"];

interface JoinedParticipantProfile {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  preferred_language: string;
  state: string | null;
  region: string | null;
}

interface JoinedParticipant {
  user_id: string;
  profiles: JoinedParticipantProfile | null;
}

interface JoinedConversationRow {
  id: string;
  topic: string;
  topic_id: string | null;
  status: "active" | "ended";
  created_at: string;
  updated_at: string;
  conversation_participants: JoinedParticipant[] | null;
}

const STORAGE_KEY = "baatchit_conversations_v3";
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isBrowser() {
  return typeof window !== "undefined";
}

function isDemoOrLocal(userId?: string | null): boolean {
  if (!userId) return true;
  return userId.startsWith("demo-") || userId.startsWith("local-");
}

function isRealSupabaseUser(userId?: string | null): userId is string {
  return Boolean(isSupabaseConfigured() && userId && !isDemoOrLocal(userId) && UUID_REGEX.test(userId));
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

function mapRequestRow(
  row: DbRequestRow,
  profileMap?: Map<string, UserProfile>
): ConversationRequest {
  const reqProfile = profileMap?.get(row.requester_id);
  const recProfile = profileMap?.get(row.recipient_id);
  return {
    id: row.id,
    requesterId: row.requester_id,
    recipientId: row.recipient_id,
    requesterName: reqProfile?.displayName,
    requesterAvatar: reqProfile?.avatarUrl,
    requesterLanguage: reqProfile?.preferredLanguage,
    requesterRegion: reqProfile?.state || reqProfile?.region,
    recipientName: recProfile?.displayName,
    recipientAvatar: recProfile?.avatarUrl,
    topicId: row.topic_id,
    topic: row.topic,
    status: row.status,
    conversationId: row.conversation_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    respondedAt: row.responded_at,
  };
}

export const conversationService = {
  /** Get all conversations for current user */
  async getAll(currentUserId?: string): Promise<Conversation[]> {
    if (isRealSupabaseUser(currentUserId)) {
      try {
        const { data: participations, error: partErr } = await supabase
          .from("conversation_participants")
          .select("conversation_id")
          .eq("user_id", currentUserId);

        if (partErr) {
          console.warn("Could not query conversation participations:", partErr);
          return [];
        }

        const convIds = Array.from(
          new Set((participations || []).map((p) => p.conversation_id))
        );
        if (convIds.length === 0) {
          return [];
        }

        const { data: convData, error: convErr } = await supabase
          .from("conversations")
          .select(`
            id,
            topic,
            topic_id,
            status,
            created_at,
            updated_at,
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
          .in("id", convIds)
          .order("updated_at", { ascending: false });

        if (convErr || !convData) {
          console.warn("Could not query conversations from Supabase:", convErr);
          return [];
        }

        const formatted: Conversation[] = await Promise.all(
          (convData as unknown as JoinedConversationRow[]).map(async (c) => {
            const msgs = await messageService.getMessages(c.id, currentUserId);
            const lastMsg = msgs[msgs.length - 1];
            const otherParticipant = (c.conversation_participants || []).find(
              (p) => p.user_id !== currentUserId
            );
            const otherProfile = otherParticipant?.profiles;

            return {
              id: c.id,
              participantId: otherProfile?.id || otherParticipant?.user_id || "",
              participantName: otherProfile?.display_name || "Baatchit Member",
              participantAvatar: otherProfile?.avatar_url || "",
              participantLanguage: otherProfile?.preferred_language || "hi",
              participantRegion: otherProfile?.state || otherProfile?.region || "India",
              topic: c.topic,
              topicId: c.topic_id || "general",
              lastMessage:
                lastMsg?.translatedText || lastMsg?.originalText || "Conversation started",
              lastMessageTime: lastMsg?.timestamp || c.updated_at || c.created_at,
              unreadCount: 0,
              mode: "text",
              status: c.status,
              startedAt: c.created_at,
              messages: msgs,
            };
          })
        );

        return formatted;
      } catch (err) {
        console.warn("Could not query conversations from Supabase:", err);
        return [];
      }
    }

    // Isolated local demo mode only
    if (isDemoOrLocal(currentUserId)) {
      return loadLocal();
    }
    return [];
  },

  /** Get active conversation for current user (if any) */
  async getActiveConversation(currentUserId?: string): Promise<Conversation | null> {
    if (!isRealSupabaseUser(currentUserId)) return null;
    try {
      const { data: participations, error } = await supabase
        .from("conversation_participants")
        .select(`
          conversation_id,
          conversations!inner (
            id,
            topic,
            topic_id,
            status,
            created_at,
            updated_at
          )
        `)
        .eq("user_id", currentUserId)
        .eq("conversations.status", "active")
        .limit(1);

      if (error || !participations || participations.length === 0) {
        return null;
      }

      const activeId = (participations[0] as { conversation_id: string }).conversation_id;
      return await this.getById(activeId, currentUserId);
    } catch {
      return null;
    }
  },

  /** Get conversation by ID (verifies participant for real users) */
  async getById(id: string, currentUserId?: string): Promise<Conversation | null> {
    if (isRealSupabaseUser(currentUserId)) {
      if (!UUID_REGEX.test(id)) return null;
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

        if (error || !conv) {
          return null;
        }

        const typedConv = conv as unknown as JoinedConversationRow;
        const participants = typedConv.conversation_participants || [];
        const isParticipant = participants.some((p) => p.user_id === currentUserId);
        if (!isParticipant) {
          return null;
        }

        const messages = await messageService.getMessages(id, currentUserId);
        const lastMsg = messages[messages.length - 1];
        const otherParticipant = participants.find((p) => p.user_id !== currentUserId);
        const otherProfile = otherParticipant?.profiles;

        return {
          id: conv.id,
          participantId: otherProfile?.id || otherParticipant?.user_id || "",
          participantName: otherProfile?.display_name || "Baatchit Member",
          participantAvatar: otherProfile?.avatar_url || "",
          participantLanguage: otherProfile?.preferred_language || "hi",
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
      } catch (err) {
        console.warn("Could not fetch conversation by ID from Supabase:", err);
        return null;
      }
    }

    if (isDemoOrLocal(currentUserId)) {
      const all = loadLocal();
      return all.find((c) => c.id === id) ?? null;
    }
    return null;
  },

  /** Demo-only mock match conversation creation */
  async createFromMatch(
    match: MatchProfile,
    topicId: string,
    topicTitle: string,
    currentUserId?: string
  ): Promise<Conversation> {
    if (isRealSupabaseUser(currentUserId)) {
      throw new Error("Mock radar matching is disabled for authenticated users.");
    }

    const partnerLanguage = match.preferredLanguage || "Kannada";
    const starterReply = translationService.getPartnerReply(partnerLanguage, 0, "English");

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
    senderLang = "en",
    currentUserId = "demo-user",
    senderName = "You",
    translationOptions?: {
      translatedText?: string | null;
      translatedLanguage?: string | null;
      translationStatus?: Message["translationStatus"];
      translationProvider?: string | null;
      translatedAt?: string | null;
    }
  ): Promise<Message> {
    if (isRealSupabaseUser(currentUserId)) {
      return await messageService.sendMessage({
        conversationId,
        senderId: currentUserId,
        senderName,
        originalText: text,
        originalLanguage: senderLang,
        translatedText: translationOptions?.translatedText,
        translatedLanguage: translationOptions?.translatedLanguage,
        translationStatus: translationOptions?.translationStatus,
        translationProvider: translationOptions?.translationProvider,
        translatedAt: translationOptions?.translatedAt,
      });
    }

    const all = loadLocal();
    const conv = all.find((c) => c.id === conversationId);
    const targetLang = conv?.participantLanguage || "Hindi";

    const message: Message = {
      id: `msg-${Date.now()}`,
      conversationId,
      senderId: currentUserId,
      senderName: "You",
      originalText: text,
      originalLanguage: senderLang,
      translatedLanguage: targetLang,
      translatedToLanguage: targetLang,
      translationStatus: "none",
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

  async markRead(conversationId: string, currentUserId?: string): Promise<void> {
    if (isRealSupabaseUser(currentUserId)) return;
    const all = loadLocal();
    const conv = all.find((c) => c.id === conversationId);
    if (conv) {
      conv.unreadCount = 0;
      saveLocal(all);
    }
  },

  /**
   * Fetch user IDs currently participating in an active conversation in PostgreSQL.
   */
  async getBusyUserIds(userIds: string[]): Promise<Set<string>> {
    const busySet = new Set<string>();
    if (!isSupabaseConfigured() || !userIds.length) return busySet;

    const validIds = userIds.filter((id) => UUID_REGEX.test(id));
    if (validIds.length === 0) return busySet;

    try {
      const { data, error } = await supabase.rpc("get_busy_user_ids", {
        p_user_ids: validIds,
      });

      if (!error && Array.isArray(data)) {
        for (const row of data) {
          if (row.user_id) busySet.add(row.user_id);
        }
      }
    } catch (err) {
      console.warn("Could not query busy user IDs:", err);
    }

    return busySet;
  },

  /**
   * Send a persisted direct conversation request (requires recipient acceptance).
   */
  async sendRequest(params: {
    targetUser: UserPresenceState;
    topicId: string;
    topicTitle: string;
    currentUser: AuthUser;
  }): Promise<ConversationRequest> {
    const { targetUser, topicId, topicTitle, currentUser } = params;

    if (!isRealSupabaseUser(currentUser.id)) {
      throw new Error("Sign in with a registered account to request live conversations.");
    }

    if (!UUID_REGEX.test(targetUser.userId)) {
      throw new Error("Invalid recipient user ID.");
    }

    if (targetUser.userId === currentUser.id) {
      throw new Error("You cannot start a conversation with yourself.");
    }

    // Fast pre-check from presence, followed by authoritative DB RPC validation
    if (targetUser.availability === "busy") {
      throw new Error(`${targetUser.displayName} is currently in another conversation.`);
    }

    const { data, error } = await supabase.rpc("send_conversation_request", {
      p_recipient_id: targetUser.userId,
      p_topic_id: topicId,
      p_topic: topicTitle,
    });

    if (error || !data) {
      const msg = error?.message || "Failed to send conversation request.";
      throw new Error(msg);
    }

    return {
      ...mapRequestRow(data),
      requesterName: currentUser.profile?.displayName || "Baatchit Member",
      requesterAvatar: currentUser.profile?.avatarUrl,
      recipientName: targetUser.displayName,
      recipientAvatar: targetUser.avatarUrl,
    };
  },

  /**
   * Accept, decline, or cancel a persisted conversation request.
   */
  async respondToRequest(
    requestId: string,
    action: "accept" | "decline" | "cancel"
  ): Promise<ConversationRequest> {
    if (!isSupabaseConfigured()) {
      throw new Error("Supabase is not configured.");
    }

    const { data, error } = await supabase.rpc("respond_to_conversation_request", {
      p_request_id: requestId,
      p_action: action,
    });

    if (error || !data) {
      throw new Error(error?.message || `Failed to ${action} conversation request.`);
    }

    if (action === "accept" && data.conversation_id) {
      await presenceService.setAvailability("busy", data.conversation_id);
    }

    return mapRequestRow(data);
  },

  /**
   * Load pending incoming & outgoing requests for current user.
   */
  async getPendingRequests(currentUserId: string): Promise<{
    incoming: ConversationRequest[];
    outgoing: ConversationRequest[];
  }> {
    if (!isRealSupabaseUser(currentUserId)) {
      return { incoming: [], outgoing: [] };
    }

    const { data, error } = await supabase
      .from("conversation_requests")
      .select("*")
      .eq("status", "pending")
      .or(`recipient_id.eq.${currentUserId},requester_id.eq.${currentUserId}`)
      .order("created_at", { ascending: false });

    if (error || !data) {
      return { incoming: [], outgoing: [] };
    }

    const userIds = Array.from(
      new Set(data.flatMap((r) => [r.requester_id, r.recipient_id]))
    );
    const profiles = await profileService.getProfilesByIds(userIds);
    const profileMap = new Map(profiles.map((p) => [p.id, p]));

    const mapped = data.map((r) => mapRequestRow(r, profileMap));
    return {
      incoming: mapped.filter((r) => r.recipientId === currentUserId),
      outgoing: mapped.filter((r) => r.requesterId === currentUserId),
    };
  },

  /**
   * Subscribe to real-time incoming requests and request status updates.
   */
  subscribeToRequests(
    currentUserId: string,
    handlers: {
      onIncomingRequest?: (req: ConversationRequest) => void;
      onRequestUpdated?: (req: ConversationRequest) => void;
    }
  ): () => void {
    if (!isRealSupabaseUser(currentUserId)) {
      return () => {};
    }

    const channelName = `conv-requests-${currentUserId}-${Math.random().toString(36).slice(2, 7)}`;
    const channel: RealtimeChannel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "conversation_requests",
          filter: `recipient_id=eq.${currentUserId}`,
        },
        async (payload) => {
          const row = (payload.new || payload.old) as Partial<DbRequestRow>;
          if (!row?.id || !row.requester_id || !row.recipient_id) return;

          const profiles = await profileService.getProfilesByIds([
            row.requester_id,
            row.recipient_id,
          ]);
          const profileMap = new Map(profiles.map((p) => [p.id, p]));
          const req = mapRequestRow(row as DbRequestRow, profileMap);

          if (payload.eventType === "INSERT" && req.status === "pending") {
            handlers.onIncomingRequest?.(req);
          } else if (payload.eventType === "UPDATE") {
            handlers.onRequestUpdated?.(req);
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "conversation_requests",
          filter: `requester_id=eq.${currentUserId}`,
        },
        async (payload) => {
          const row = payload.new as Partial<DbRequestRow>;
          if (!row?.id || !row.requester_id || !row.recipient_id) return;

          const profiles = await profileService.getProfilesByIds([
            row.requester_id,
            row.recipient_id,
          ]);
          const profileMap = new Map(profiles.map((p) => [p.id, p]));
          const req = mapRequestRow(row as DbRequestRow, profileMap);
          handlers.onRequestUpdated?.(req);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  /**
   * End conversation and reset availability to available.
   */
  async endConversation(conversationId: string, currentUserId?: string): Promise<void> {
    if (isRealSupabaseUser(currentUserId)) {
      if (UUID_REGEX.test(conversationId)) {
        const { error } = await supabase.rpc("end_conversation", {
          p_conversation_id: conversationId,
        });
        if (error) {
          console.warn("RPC end_conversation error, falling back to update:", error.message);
          await supabase
            .from("conversations")
            .update({ status: "ended" })
            .eq("id", conversationId);
        }
      }
      await presenceService.setAvailability("available");
      return;
    }

    await presenceService.setAvailability("available");
    const all = loadLocal();
    const conv = all.find((c) => c.id === conversationId);
    if (conv) {
      conv.status = "ended";
      saveLocal(all);
    }
  },
};
