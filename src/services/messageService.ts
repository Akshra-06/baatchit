// ============================================================
// BAATCHIT — Message Service & Real-Time Messaging Architecture
// Connects to Supabase messages table and Supabase Realtime channels
// Supports immediate original delivery + async translation updates.
// ============================================================

import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Database } from "@/types/database";
import type { Message, TranslationStatus } from "@/types";
import type { RealtimeChannel } from "@supabase/supabase-js";

type DbMessageRow = Database["public"]["Tables"]["messages"]["Row"];
interface JoinedMessageRow extends Partial<DbMessageRow> {
  id: string;
  conversation_id: string;
  sender_id: string;
  original_text: string;
  original_language: string;
  translated_text: string | null;
  translated_language: string | null;
  translation_status: string;
  created_at: string;
  profiles?: { display_name: string | null } | null;
}

function mapRowToMessage(row: JoinedMessageRow, currentUserId?: string, partnerName?: string): Message {
  const isOwn = currentUserId ? row.sender_id === currentUserId : false;
  return {
    id: row.id,
    conversationId: row.conversation_id,
    senderId: row.sender_id,
    senderName:
      row.profiles?.display_name || (isOwn ? "You" : partnerName || "Partner"),
    originalText: row.original_text,
    originalLanguage: row.original_language,
    translatedText: row.translated_text || undefined,
    translatedLanguage: row.translated_language || undefined,
    translatedToLanguage: row.translated_language || undefined,
    translationStatus:
      (row.translation_status as TranslationStatus) ||
      (row.translated_text ? "completed" : "none"),
    translationProvider: row.translation_provider || undefined,
    translatedAt: row.translated_at || undefined,
    timestamp: row.created_at,
    isOwn,
    status: isOwn ? "sent" : "delivered",
  };
}

export const messageService = {
  /** Fetch initial message history for a conversation */
  async getMessages(conversationId: string, currentUserId?: string): Promise<Message[]> {
    if (!isSupabaseConfigured()) {
      return [];
    }

    try {
      let { data, error } = await supabase
        .from("messages")
        .select(`
          id,
          conversation_id,
          sender_id,
          original_text,
          original_language,
          translated_text,
          translated_language,
          translation_status,
          translation_provider,
          translated_at,
          created_at,
          profiles:sender_id (display_name)
        `)
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true });

      // Fallback if translation_provider/translated_at migration hasn't been applied yet
      if (error && error.code === "42703") {
        const retry = await supabase
          .from("messages")
          .select(`
            id,
            conversation_id,
            sender_id,
            original_text,
            original_language,
            translated_text,
            translated_language,
            translation_status,
            created_at,
            profiles:sender_id (display_name)
          `)
          .eq("conversation_id", conversationId)
          .order("created_at", { ascending: true });
        data = retry.data as typeof data;
        error = retry.error;
      }

      if (error || !data) {
        if (error) console.warn("Supabase getMessages error:", error.message);
        return [];
      }

      return (data as unknown as JoinedMessageRow[]).map((row) =>
        mapRowToMessage(row, currentUserId)
      );
    } catch (err) {
      console.warn("Could not fetch messages from Supabase:", err);
      return [];
    }
  },

  /** Send a message to a conversation immediately — verifies session identity */
  async sendMessage(params: {
    conversationId: string;
    senderId?: string;
    senderName?: string;
    originalText: string;
    originalLanguage: string;
    translatedText?: string | null;
    translatedLanguage?: string | null;
    translationStatus?: TranslationStatus;
    translationProvider?: string | null;
    translatedAt?: string | null;
  }): Promise<Message> {
    if (!isSupabaseConfigured()) {
      throw new Error("Supabase is not configured");
    }

    // Securely retrieve the authenticated user from the active session
    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser();
    if (userErr || !user) {
      throw new Error("You must be authenticated with Supabase to send messages");
    }

    const hasTranslation = Boolean(
      params.translatedText && params.translatedText.trim() !== params.originalText.trim()
    );
    const resolvedStatus: TranslationStatus =
      params.translationStatus || (hasTranslation ? "completed" : "none");

    const fullPayload = {
      conversation_id: params.conversationId,
      sender_id: user.id, // Strictly use verified authenticated user ID
      original_text: params.originalText,
      original_language: params.originalLanguage || "en",
      translated_text: hasTranslation ? params.translatedText! : null,
      translated_language: params.translatedLanguage || null,
      translation_status: resolvedStatus,
      translation_provider: params.translationProvider || "none",
      translated_at: params.translatedAt || (hasTranslation ? new Date().toISOString() : null),
    };

    let { data, error } = await supabase
      .from("messages")
      .insert(fullPayload)
      .select(`
        id,
        conversation_id,
        sender_id,
        original_text,
        original_language,
        translated_text,
        translated_language,
        translation_status,
        translation_provider,
        translated_at,
        created_at,
        profiles:sender_id (display_name)
      `)
      .single();

    if (error && error.code === "42703") {
      const legacyPayload = {
        conversation_id: params.conversationId,
        sender_id: user.id,
        original_text: params.originalText,
        original_language: params.originalLanguage || "en",
        translated_text: hasTranslation ? params.translatedText! : null,
        translated_language: params.translatedLanguage || null,
        translation_status: resolvedStatus,
      };
      const retry = await supabase
        .from("messages")
        .insert(legacyPayload)
        .select(`
          id,
          conversation_id,
          sender_id,
          original_text,
          original_language,
          translated_text,
          translated_language,
          translation_status,
          created_at,
          profiles:sender_id (display_name)
        `)
        .single();
      data = retry.data as typeof data;
      error = retry.error;
    }

    if (error || !data) {
      console.error("Failed to insert message into Supabase:", error);
      throw new Error(error?.message || "Failed to send message");
    }

    const mapped = mapRowToMessage(data as unknown as JoinedMessageRow, user.id);
    if (params.senderName) mapped.senderName = params.senderName;
    return mapped;
  },

  /**
   * Persist asynchronous translation results onto an existing message row
   * without altering original_text or original_language.
   */
  async updateMessageTranslation(
    messageId: string,
    update: {
      translatedText: string | null;
      translatedLanguage: string;
      translationStatus: TranslationStatus;
      translationProvider: string;
      translatedAt?: string;
    }
  ): Promise<boolean> {
    if (!isSupabaseConfigured()) return false;

    const fullUpdate = {
      translated_text: update.translatedText,
      translated_language: update.translatedLanguage,
      translation_status: update.translationStatus,
      translation_provider: update.translationProvider,
      translated_at:
        update.translatedAt ||
        (update.translationStatus === "completed" ? new Date().toISOString() : null),
    };

    let { error } = await supabase
      .from("messages")
      .update(fullUpdate)
      .eq("id", messageId);

    if (error && error.code === "42703") {
      const retry = await supabase
        .from("messages")
        .update({
          translated_text: update.translatedText,
          translated_language: update.translatedLanguage,
          translation_status: update.translationStatus,
        })
        .eq("id", messageId);
      error = retry.error;
    }

    if (error) {
      console.warn("Could not update message translation in DB:", error.message);
      return false;
    }
    return true;
  },

  /**
   * Subscribe to real-time INSERT and UPDATE events for a conversation's messages.
   */
  subscribeToMessages(
    conversationId: string,
    currentUserId: string,
    onNewMessage: (message: Message) => void,
    partnerName?: string,
    onMessageUpdated?: (message: Message) => void
  ): () => void {
    if (!isSupabaseConfigured()) {
      return () => {};
    }

    const channelName = `conv-room-${conversationId}-${Math.random().toString(36).slice(2, 7)}`;
    const channel: RealtimeChannel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const newRow = payload.new as JoinedMessageRow;
          if (!newRow || !newRow.id) return;
          onNewMessage(mapRowToMessage(newRow, currentUserId, partnerName));
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const updatedRow = payload.new as JoinedMessageRow;
          if (!updatedRow || !updatedRow.id) return;
          onMessageUpdated?.(mapRowToMessage(updatedRow, currentUserId, partnerName));
        }
      )
      .subscribe((status) => {
        if (status === "CHANNEL_ERROR") {
          console.warn(`Realtime channel error for conversation ${conversationId}`);
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  },

  /**
   * Subscribe to real-time status changes on a conversation (e.g. partner ends the chat).
   */
  subscribeToConversationStatus(
    conversationId: string,
    onStatusChange: (status: "active" | "ended") => void
  ): () => void {
    if (!isSupabaseConfigured()) {
      return () => {};
    }

    const channelName = `conv-status-${conversationId}-${Math.random().toString(36).slice(2, 7)}`;
    const channel: RealtimeChannel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "conversations",
          filter: `id=eq.${conversationId}`,
        },
        (payload) => {
          const newRow = payload.new as Partial<Database["public"]["Tables"]["conversations"]["Row"]>;
          if (newRow?.status === "ended" || newRow?.status === "active") {
            onStatusChange(newRow.status);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },
};
