// ============================================================
// BAATCHIT — Profile Service
// Communicates with Supabase profiles, user_languages, user_interests
// ============================================================

import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Database } from "@/types/database";
import type { UserProfile } from "@/types";

interface JoinedProfileRow {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  preferred_language: string;
  region: string | null;
  state: string | null;
  is_onboarded: boolean;
  created_at: string;
  user_languages: { language: string; proficiency: string; is_preferred: boolean }[] | null;
  user_interests: { interest: string }[] | null;
}

function mapJoinedProfile(p: JoinedProfileRow): UserProfile {
  const langs = p.user_languages || [];
  const spoken = langs.filter((l) => l.proficiency !== "understood").map((l) => l.language);
  const understoodOnly = langs.filter((l) => l.proficiency === "understood").map((l) => l.language);
  const interests = (p.user_interests || []).map((i) => i.interest);
  return {
    id: p.id,
    displayName: p.display_name || "Baatchit Member",
    bio: p.bio || "",
    avatarUrl: p.avatar_url || undefined,
    region: p.region || undefined,
    state: p.state || undefined,
    languagesSpoken: spoken,
    languagesUnderstood: understoodOnly.length > 0 ? understoodOnly : spoken,
    preferredLanguage: p.preferred_language || "hi",
    interests,
    conversationMode: "text",
    conversationMood: "casual",
    joinedAt: p.created_at,
    isOnboarded: p.is_onboarded,
  };
}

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

      const spoken = (languages || [])
        .filter((l) => l.proficiency !== "understood")
        .map((l) => l.language);
      const understoodOnly = (languages || [])
        .filter((l) => l.proficiency === "understood")
        .map((l) => l.language);
      const understood = understoodOnly.length > 0 ? understoodOnly : spoken;
      const userInterests = (interests || []).map((i) => i.interest);

      return {
        id: profile.id,
        displayName: profile.display_name || "Baatchit Member",
        bio: profile.bio || "",
        avatarUrl: profile.avatar_url || undefined,
        region: profile.region || undefined,
        state: profile.state || undefined,
        languagesSpoken: spoken,
        languagesUnderstood: understood,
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
      const updates: Database["public"]["Tables"]["profiles"]["Insert"] = { id: userId };
      if (data.displayName !== undefined) updates.display_name = data.displayName;
      if (data.bio !== undefined) updates.bio = data.bio;
      if (data.avatarUrl !== undefined) updates.avatar_url = data.avatarUrl;
      if (data.preferredLanguage !== undefined) updates.preferred_language = data.preferredLanguage;
      if (data.region !== undefined) updates.region = data.region;
      if (data.state !== undefined) updates.state = data.state;
      if (data.isOnboarded !== undefined) updates.is_onboarded = data.isOnboarded;

      const { error: profileError } = await supabase
        .from("profiles")
        .upsert(updates);

      if (profileError) {
        console.warn("Failed to update profiles in Supabase:", profileError);
        return false;
      }

      // Sync languages if provided
      if (Array.isArray(data.languagesSpoken) || Array.isArray(data.languagesUnderstood)) {
        if (Array.isArray(data.languagesSpoken)) {
          const { error: delSpokenErr } = await supabase
            .from("user_languages")
            .delete()
            .eq("user_id", userId)
            .neq("proficiency", "understood");
          if (delSpokenErr) {
            console.warn("Failed to clear spoken languages:", delSpokenErr);
            return false;
          }
          if (data.languagesSpoken.length > 0) {
            const spokenRows = Array.from(new Set(data.languagesSpoken)).map((lang) => ({
              user_id: userId,
              language: lang,
              proficiency: "fluent",
              is_preferred: lang === data.preferredLanguage,
            }));
            const { error: insSpokenErr } = await supabase.from("user_languages").insert(spokenRows);
            if (insSpokenErr) {
              console.warn("Failed to insert spoken languages:", insSpokenErr);
              return false;
            }
          }
        }

        if (Array.isArray(data.languagesUnderstood)) {
          const { error: delUndErr } = await supabase
            .from("user_languages")
            .delete()
            .eq("user_id", userId)
            .eq("proficiency", "understood");
          if (delUndErr) {
            console.warn("Failed to clear understood languages:", delUndErr);
            return false;
          }
          if (data.languagesUnderstood.length > 0) {
            const undRows = Array.from(new Set(data.languagesUnderstood)).map((lang) => ({
              user_id: userId,
              language: lang,
              proficiency: "understood",
              is_preferred: false,
            }));
            const { error: insUndErr } = await supabase.from("user_languages").insert(undRows);
            if (insUndErr) {
              console.warn("Failed to insert understood languages:", insUndErr);
              return false;
            }
          }
        }
      }

      // Sync interests if provided
      if (data.interests && Array.isArray(data.interests)) {
        const { error: delIntErr } = await supabase.from("user_interests").delete().eq("user_id", userId);
        if (delIntErr) {
          console.warn("Failed to clear interests:", delIntErr);
          return false;
        }
        if (data.interests.length > 0) {
          const interestRows = Array.from(new Set(data.interests)).map((interest) => ({
            user_id: userId,
            interest,
          }));
          const { error: insIntErr } = await supabase.from("user_interests").insert(interestRows);
          if (insIntErr) {
            console.warn("Failed to insert interests:", insIntErr);
            return false;
          }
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

      return (data as unknown as JoinedProfileRow[]).map(mapJoinedProfile);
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

      return (data as unknown as JoinedProfileRow[]).map(mapJoinedProfile);
    } catch (err) {
      console.warn("Error fetching all profiles:", err);
      return [];
    }
  },
};
