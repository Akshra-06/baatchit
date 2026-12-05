export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string | null;
          display_name: string | null;
          bio: string | null;
          avatar_url: string | null;
          preferred_language: string;
          region: string | null;
          state: string | null;
          is_onboarded: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          username?: string | null;
          display_name?: string | null;
          bio?: string | null;
          avatar_url?: string | null;
          preferred_language?: string;
          region?: string | null;
          state?: string | null;
          is_onboarded?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          username?: string | null;
          display_name?: string | null;
          bio?: string | null;
          avatar_url?: string | null;
          preferred_language?: string;
          region?: string | null;
          state?: string | null;
          is_onboarded?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey";
            columns: ["id"];
            isOneToOne: true;
            referencedRelation: "users";
            referencedColumns: ["id"];
          }
        ];
      };
      user_languages: {
        Row: {
          id: string;
          user_id: string;
          language: string;
          proficiency: string;
          is_preferred: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          language: string;
          proficiency?: string;
          is_preferred?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          language?: string;
          proficiency?: string;
          is_preferred?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_languages_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
      user_interests: {
        Row: {
          id: string;
          user_id: string;
          interest: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          interest: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          interest?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_interests_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
      user_preferences: {
        Row: {
          id: string;
          user_id: string;
          preferred_mood: string;
          translation_enabled: boolean;
          translation_view: string;
          regional_preference: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          preferred_mood?: string;
          translation_enabled?: boolean;
          translation_view?: string;
          regional_preference?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          preferred_mood?: string;
          translation_enabled?: boolean;
          translation_view?: string;
          regional_preference?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_preferences_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
      conversations: {
        Row: {
          id: string;
          topic: string;
          topic_id: string | null;
          status: "active" | "ended";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          topic: string;
          topic_id?: string | null;
          status?: "active" | "ended";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          topic?: string;
          topic_id?: string | null;
          status?: "active" | "ended";
          updated_at?: string;
        };
        Relationships: [];
      };
      conversation_participants: {
        Row: {
          id: string;
          conversation_id: string;
          user_id: string;
          joined_at: string;
        };
        Insert: {
          id?: string;
          conversation_id: string;
          user_id: string;
          joined_at?: string;
        };
        Update: {
          id?: string;
          conversation_id?: string;
          user_id?: string;
          joined_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "conversation_participants_conversation_id_fkey";
            columns: ["conversation_id"];
            isOneToOne: false;
            referencedRelation: "conversations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "conversation_participants_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
      conversation_requests: {
        Row: {
          id: string;
          requester_id: string;
          recipient_id: string;
          topic_id: string;
          topic: string;
          status: "pending" | "accepted" | "declined" | "cancelled" | "expired";
          conversation_id: string | null;
          created_at: string;
          updated_at: string;
          responded_at: string | null;
        };
        Insert: {
          id?: string;
          requester_id: string;
          recipient_id: string;
          topic_id: string;
          topic: string;
          status?: "pending" | "accepted" | "declined" | "cancelled" | "expired";
          conversation_id?: string | null;
          created_at?: string;
          updated_at?: string;
          responded_at?: string | null;
        };
        Update: {
          id?: string;
          requester_id?: string;
          recipient_id?: string;
          topic_id?: string;
          topic?: string;
          status?: "pending" | "accepted" | "declined" | "cancelled" | "expired";
          conversation_id?: string | null;
          updated_at?: string;
          responded_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "conversation_requests_requester_id_fkey";
            columns: ["requester_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "conversation_requests_recipient_id_fkey";
            columns: ["recipient_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "conversation_requests_conversation_id_fkey";
            columns: ["conversation_id"];
            isOneToOne: false;
            referencedRelation: "conversations";
            referencedColumns: ["id"];
          }
        ];
      };
      messages: {
        Row: {
          id: string;
          conversation_id: string;
          sender_id: string;
          original_text: string;
          original_language: string;
          translated_text: string | null;
          translated_language: string | null;
          translation_status: string;
          translation_provider: string | null;
          translated_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          conversation_id: string;
          sender_id: string;
          original_text: string;
          original_language: string;
          translated_text?: string | null;
          translated_language?: string | null;
          translation_status?: string;
          translation_provider?: string | null;
          translated_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          conversation_id?: string;
          sender_id?: string;
          original_text?: string;
          original_language?: string;
          translated_text?: string | null;
          translated_language?: string | null;
          translation_status?: string;
          translation_provider?: string | null;
          translated_at?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey";
            columns: ["conversation_id"];
            isOneToOne: false;
            referencedRelation: "conversations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "messages_sender_id_fkey";
            columns: ["sender_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_busy_user_ids: {
        Args: { p_user_ids: string[] };
        Returns: { user_id: string }[];
      };
      send_conversation_request: {
        Args: { p_recipient_id: string; p_topic_id: string; p_topic: string };
        Returns: Database["public"]["Tables"]["conversation_requests"]["Row"];
      };
      respond_to_conversation_request: {
        Args: { p_request_id: string; p_action: string };
        Returns: Database["public"]["Tables"]["conversation_requests"]["Row"];
      };
      end_conversation: {
        Args: { p_conversation_id: string };
        Returns: Database["public"]["Tables"]["conversations"]["Row"];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
