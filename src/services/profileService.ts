// ============================================================
// BAATCHIT — Profile Service
// Communicates with Supabase profiles, user_languages, user_interests
// ============================================================

import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";
import type { UserProfile } from "@/types";

export const profileService = {
  /** Fetch a user's profile with their languages and interests */
  async getProfile(userId: string): Promise<UserProfile | null> {
    if (!isSupabaseConfigured()) {
      return null;
    }

    try {
      const { data: profile, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (error || !profile) {
        return null;
      }

      // Fetch languages
      const { data: languages } = await supabase
        .from("user_languages")
        .select("*")
        .eq("user_id", userId);

      // Fetch interests
      const { data: interests } = await supabase
        .from("user_interests")
        .select("interest")
        .eq("user_id", userId);

      const spoken = (languages || []).map((l) => l.language);
      const userInterests = (interests || []).map((i) => i.interest);

      return {
        id: profile.id,
        displayName: profile.display_name || "Baatchit Member",
        bio: profile.bio || "",
        avatarUrl: profile.avatar_url || undefined,
        region: profile.region || undefined,
        state: profile.state || undefined,
        languagesSpoken: spoken,
        languagesUnderstood: spoken,
        preferredLanguage: profile.preferred_language || "hi",
        interests: userInterests,
        conversationMode: "text",
        conversationMood: "casual",
        joinedAt: profile.created_at,
        isOnboarded: profile.is_onboarded,
      };
    } catch (err) {
      console.warn("Could not fetch profile from Supabase:", err);
      return null;
    }
  },

  /** Update user profile and associated languages and interests */
  async updateProfile(userId: string, data: Partial<UserProfile>): Promise<boolean> {
    if (!isSupabaseConfigured()) {
      return false;
    }

    try {
      const updates: Record<string, unknown> = {};
      if (data.displayName !== undefined) updates.display_name = data.displayName;
      if (data.bio !== undefined) updates.bio = data.bio;
      if (data.avatarUrl !== undefined) updates.avatar_url = data.avatarUrl;
      if (data.preferredLanguage !== undefined) updates.preferred_language = data.preferredLanguage;
      if (data.region !== undefined) updates.region = data.region;
      if (data.state !== undefined) updates.state = data.state;
      if (data.isOnboarded !== undefined) updates.is_onboarded = data.isOnboarded;

      const { error: profileError } = await supabase
        .from("profiles")
        .upsert({ id: userId, ...updates } as any);

      if (profileError) {
        console.warn("Failed to update profiles in Supabase:", profileError);
        return false;
      }

      // Sync languages if provided
      if (data.languagesSpoken && Array.isArray(data.languagesSpoken)) {
        await supabase.from("user_languages").delete().eq("user_id", userId);
        if (data.languagesSpoken.length > 0) {
          const langRows = data.languagesSpoken.map((lang) => ({
            user_id: userId,
            language: lang,
            proficiency: "fluent",
            is_preferred: lang === data.preferredLanguage,
          }));
          await supabase.from("user_languages").insert(langRows);
        }
      }

      // Sync interests if provided
      if (data.interests && Array.isArray(data.interests)) {
        await supabase.from("user_interests").delete().eq("user_id", userId);
        if (data.interests.length > 0) {
          const interestRows = data.interests.map((interest) => ({
            user_id: userId,
            interest,
          }));
          await supabase.from("user_interests").insert(interestRows);
        }
      }

      return true;
    } catch (err) {
      console.warn("Error updating profile in Supabase:", err);
      return false;
    }
  },

  /** Fetch multiple profiles by user IDs, joined with user_languages and user_interests */
  async getProfilesByIds(userIds: string[]): Promise<UserProfile[]> {
    if (!isSupabaseConfigured() || !userIds || userIds.length === 0) {
      return [];
    }

    // Filter out non-UUID strings (e.g. 'demo-user') to prevent Postgres 22P02 invalid UUID syntax error
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const validIds = userIds.filter((id) => uuidRegex.test(id));
    if (validIds.length === 0) {
      return [];
    }

    try {
      const { data, error } = await supabase
        .from("profiles")
        .select(`
          id,
          display_name,
          avatar_url,
          bio,
          preferred_language,
          region,
          state,
          is_onboarded,
          created_at,
          user_languages (language, proficiency, is_preferred),
          user_interests (interest)
        `)
        .in("id", validIds);

      if (error || !data) {
        console.warn("Failed to fetch profiles by IDs:", error);
        return [];
      }

      return data.map((p: any) => {
        const spoken = (p.user_languages || []).map((l: any) => l.language);
        const interests = (p.user_interests || []).map((i: any) => i.interest);
        return {
          id: p.id,
          displayName: p.display_name || "Baatchit Member",
          bio: p.bio || "",
          avatarUrl: p.avatar_url || undefined,
          region: p.region || undefined,
          state: p.state || undefined,
          languagesSpoken: spoken,
          languagesUnderstood: spoken,
          preferredLanguage: p.preferred_language || "hi",
          interests,
          conversationMode: "text",
          conversationMood: "casual",
          joinedAt: p.created_at,
          isOnboarded: p.is_onboarded,
        };
      });
    } catch (err) {
      console.warn("Error fetching profiles by IDs:", err);
      return [];
    }
  },

  /** Fetch all registered profiles from Supabase, joined with languages and interests */
  async getAllProfiles(limit = 50): Promise<UserProfile[]> {
    if (!isSupabaseConfigured()) {
      return [];
    }

    try {
      const { data, error } = await supabase
        .from("profiles")
        .select(`
          id,
          display_name,
          avatar_url,
          bio,
          preferred_language,
          region,
          state,
          is_onboarded,
          created_at,
          user_languages (language, proficiency, is_preferred),
          user_interests (interest)
        `)
        .order("created_at", { ascending: false })
        .limit(limit);

      if (error || !data) {
        console.warn("Failed to fetch all profiles:", error);
        return [];
      }

      return data.map((p: any) => {
        const spoken = (p.user_languages || []).map((l: any) => l.language);
        const interests = (p.user_interests || []).map((i: any) => i.interest);
        return {
          id: p.id,
          displayName: p.display_name || "Baatchit Member",
          bio: p.bio || "",
          avatarUrl: p.avatar_url || undefined,
          region: p.region || undefined,
          state: p.state || undefined,
          languagesSpoken: spoken,
          languagesUnderstood: spoken,
          preferredLanguage: p.preferred_language || "hi",
          interests,
          conversationMode: "text",
          conversationMood: "casual",
          joinedAt: p.created_at,
          isOnboarded: p.is_onboarded,
        };
      });
    } catch (err) {
      console.warn("Error fetching all profiles:", err);
      return [];
    }
  },
};
