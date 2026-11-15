// ============================================================
// BAATCHIT — Message Service & Real-Time Messaging Architecture
// Connects to Supabase messages table and Supabase Realtime channels
// ============================================================

import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Message, TranslationStatus } from "@/types";
import type { RealtimeChannel } from "@supabase/supabase-js";

export const messageService = {
  /** Fetch initial message history for a conversation */
  async getMessages(conversationId: string, currentUserId?: string): Promise<Message[]> {
    if (!isSupabaseConfigured()) {
      return [];
    }

    try {
      const { data, error } = await supabase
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

      if (error || !data) {
        if (error) console.warn("Supabase getMessages error:", error.message);
        return [];
      }

      return data.map((row: any) => ({
        id: row.id,
        conversationId: row.conversation_id,
        senderId: row.sender_id,
        senderName: row.profiles?.display_name || (row.sender_id === currentUserId ? "You" : "Stranger"),
        originalText: row.original_text,
        originalLanguage: row.original_language,
        translatedText: row.translated_text || undefined,
        translatedLanguage: row.translated_language || undefined,
        translatedToLanguage: row.translated_language || undefined,
        translationStatus: (row.translation_status as TranslationStatus) || "completed",
        timestamp: row.created_at,
        isOwn: currentUserId ? row.sender_id === currentUserId : false,
        status: "delivered",
      }));
    } catch (err) {
      console.warn("Could not fetch messages from Supabase:", err);
      return [];
    }
  },

  /** Send a message to a conversation — verifies session identity */
  async sendMessage(params: {
    conversationId: string;
    senderId?: string;
    senderName?: string;
    originalText: string;
    originalLanguage: string;
    translatedText?: string;
    translatedLanguage?: string;
  }): Promise<Message> {
    if (!isSupabaseConfigured()) {
      throw new Error("Supabase is not configured");
    }

    // Securely retrieve the authenticated user from the active session
    const { data: { user }, error: userErr } = await supabase.auth.getUser();
    if (userErr || !user) {
      throw new Error("You must be authenticated with Supabase to send messages");
    }

    const payload = {
      conversation_id: params.conversationId,
      sender_id: user.id, // Strictly use verified authenticated user ID
      original_text: params.originalText,
      original_language: params.originalLanguage || "English",
      translated_text: params.translatedText || null,
      translated_language: params.translatedLanguage || null,
      translation_status: "completed",
    };

    const { data, error } = await supabase
      .from("messages")
      .insert(payload)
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

    if (error || !data) {
      console.error("Failed to insert message into Supabase:", error);
      throw new Error(error?.message || "Failed to send message");
    }

    const row = data as any;
    return {
      id: row.id,
      conversationId: row.conversation_id,
      senderId: row.sender_id,
      senderName: params.senderName || row.profiles?.display_name || "You",
      originalText: row.original_text,
      originalLanguage: row.original_language,
      translatedText: row.translated_text || undefined,
      translatedLanguage: row.translated_language || undefined,
      translatedToLanguage: row.translated_language || undefined,
      translationStatus: (row.translation_status as TranslationStatus) || "completed",
      timestamp: row.created_at,
      isOwn: true,
      status: "sent",
    };
  },

  /**
   * Subscribe to real-time incoming messages for a specific conversation.
   * Returns a cleanup function that unsubscribes when leaving.
   */
  subscribeToMessages(
    conversationId: string,
    currentUserId: string,
    onNewMessage: (message: Message) => void
  ): () => void {
    if (!isSupabaseConfigured()) {
      return () => {};
    }

    const channelName = `conv-room-${conversationId}`;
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
        async (payload) => {
          const newRow = payload.new as any;
          if (!newRow || !newRow.id) return;

          const isOwn = currentUserId ? newRow.sender_id === currentUserId : false;

          const msg: Message = {
            id: newRow.id,
            conversationId: newRow.conversation_id,
            senderId: newRow.sender_id,
            senderName: isOwn ? "You" : "Stranger",
            originalText: newRow.original_text,
            originalLanguage: newRow.original_language,
            translatedText: newRow.translated_text || undefined,
            translatedLanguage: newRow.translated_language || undefined,
            translatedToLanguage: newRow.translated_language || undefined,
            translationStatus: (newRow.translation_status as TranslationStatus) || "completed",
            timestamp: newRow.created_at,
            isOwn,
            status: "delivered",
          };

          onNewMessage(msg);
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
};
