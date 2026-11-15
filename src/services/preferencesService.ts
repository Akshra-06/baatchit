// ============================================================
// BAATCHIT — Preferences Service
// Communicates with Supabase user_preferences table
// ============================================================

import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";
import type { AppSettings, ConversationMood, TranslationView } from "@/types";

export interface UserPreferencesData {
  preferredMood: ConversationMood;
  translationEnabled: boolean;
  translationView: TranslationView;
  regionalPreference: string;
}

const DEFAULT_PREFERENCES: UserPreferencesData = {
  preferredMood: "deep",
  translationEnabled: true,
  translationView: "both",
  regionalPreference: "any",
};

export const preferencesService = {
  /** Fetch user preferences from Supabase */
  async getPreferences(userId: string): Promise<UserPreferencesData> {
    if (!isSupabaseConfigured()) {
      return DEFAULT_PREFERENCES;
    }

    try {
      const { data, error } = await supabase
        .from("user_preferences")
        .select("*")
        .eq("user_id", userId)
        .single();

      if (error || !data) {
        return DEFAULT_PREFERENCES;
      }

      return {
        preferredMood: (data.preferred_mood as ConversationMood) || "deep",
        translationEnabled: data.translation_enabled ?? true,
        translationView: (data.translation_view as TranslationView) || "both",
        regionalPreference: data.regional_preference || "any",
      };
    } catch (err) {
      console.warn("Could not load preferences from Supabase:", err);
      return DEFAULT_PREFERENCES;
    }
  },

  /** Save or update user preferences */
  async updatePreferences(userId: string, prefs: Partial<UserPreferencesData>): Promise<boolean> {
    if (!isSupabaseConfigured()) {
      return false;
    }

    try {
      const payload: Record<string, unknown> = {
        user_id: userId,
      };

      if (prefs.preferredMood !== undefined) payload.preferred_mood = prefs.preferredMood;
      if (prefs.translationEnabled !== undefined) payload.translation_enabled = prefs.translationEnabled;
      if (prefs.translationView !== undefined) payload.translation_view = prefs.translationView;
      if (prefs.regionalPreference !== undefined) payload.regional_preference = prefs.regionalPreference;

      const { error } = await supabase
        .from("user_preferences")
        .upsert(payload as any, { onConflict: "user_id" });

      if (error) {
        console.warn("Error updating user_preferences in Supabase:", error);
        return false;
      }

      return true;
    } catch (err) {
      console.warn("Exception updating preferences:", err);
      return false;
    }
  },
};
