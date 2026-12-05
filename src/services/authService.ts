// ============================================================
// BAATCHIT — Authentication Service (Supabase Integration + Demo Support)
// Handles Sign Up, Login, Logout, Session Persistence, Password Recovery,
// and Profile Synchronization.
// ============================================================

import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";
import { profileService } from "./profileService";
import type { AuthUser, UserProfile } from "@/types";

const STORAGE_KEY = "baatchit_demo_user";

const DEFAULT_SETTINGS = {
  theme: "light" as const,
  translationView: "both" as const,
  defaultLanguage: "hi",
  notifications: { newMessages: true, newMatches: true, platform: false },
  privacy: { showRegion: true, showLanguages: true },
};

function isBrowser() {
  return typeof window !== "undefined";
}

export function isDemoUserId(userId?: string | null): boolean {
  if (!userId) return true;
  return userId.startsWith("demo-") || userId.startsWith("local-");
}

export const authService = {
  /** Sign in with email and password via Supabase Auth */
  async signIn(email: string, password: string): Promise<AuthUser> {
    if (isSupabaseConfigured()) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw new Error(error.message);
      }

      if (data.user) {
        // Fetch or create profile
        let profile = await profileService.getProfile(data.user.id);
        if (!profile) {
          const defaultName =
            data.user.user_metadata?.display_name ||
            email.split("@")[0] ||
            "Baatchit Member";
          profile = {
            id: data.user.id,
            displayName: defaultName,
            languagesSpoken: ["en", "hi"],
            languagesUnderstood: ["en", "hi"],
            preferredLanguage: "hi",
            interests: ["life", "culture"],
            conversationMode: "text",
            conversationMood: "casual",
            joinedAt: data.user.created_at,
            isOnboarded: false,
          };
          // Try to create in DB
          await profileService.updateProfile(data.user.id, profile);
        }

        const authUser: AuthUser = {
          id: data.user.id,
          email: data.user.email || email,
          profile,
        };

        if (isBrowser()) {
          localStorage.removeItem("baatchit_conversations_v3");
          localStorage.setItem(STORAGE_KEY, JSON.stringify(authUser));
        }

        return authUser;
      }
    }

    // Fallback demo sign in ONLY when Supabase is not configured
    if (isSupabaseConfigured()) {
      throw new Error("Invalid email or password.");
    }
    if (!isBrowser()) throw new Error("Not in browser");
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const user = JSON.parse(stored) as AuthUser;
      if (user.email === email) return user;
    }
    throw new Error("Invalid credentials. Try your registered Supabase account or continue as demo user.");
  },

  /** Sign up new user with Supabase Auth */
  async signUp(email: string, password: string, displayName: string): Promise<AuthUser> {
    if (isSupabaseConfigured()) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: displayName,
            preferred_language: "hi",
          },
        },
      });

      if (error) {
        throw new Error(error.message);
      }

      if (data.user) {
        const profile: UserProfile = {
          id: data.user.id,
          displayName: displayName.trim() || email.split("@")[0] || "Baatchit Member",
          languagesSpoken: ["hi"],
          languagesUnderstood: ["hi"],
          preferredLanguage: "hi",
          interests: [],
          conversationMode: "text",
          conversationMood: "casual",
          joinedAt: new Date().toISOString(),
          isOnboarded: false,
        };

        // Initialize profile in Supabase with sensible defaults
        const saved = await profileService.updateProfile(data.user.id, profile);
        if (!saved) {
          console.warn("Initial profile sync returned false; DB trigger may still create profile.");
        }

        const authUser: AuthUser = {
          id: data.user.id,
          email: data.user.email || email,
          profile,
        };

        if (isBrowser()) {
          localStorage.removeItem("baatchit_conversations_v3");
          localStorage.setItem(STORAGE_KEY, JSON.stringify(authUser));
        }

        return authUser;
      }
    }

    if (isSupabaseConfigured()) {
      throw new Error("Could not create account. Please try again.");
    }

    // Local fallback sign up
    if (!isBrowser()) throw new Error("Not in browser");
    const localUser: AuthUser = {
      id: `local-${Date.now()}`,
      email,
      profile: {
        id: `local-${Date.now()}`,
        displayName,
        languagesSpoken: [],
        languagesUnderstood: [],
        preferredLanguage: "hi",
        interests: [],
        conversationMode: "text",
        conversationMood: "casual",
        joinedAt: new Date().toISOString(),
        isOnboarded: false,
      },
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(localUser));
    return localUser;
  },

  /** Send password recovery email via Supabase */
  async resetPassword(email: string): Promise<void> {
    if (isSupabaseConfigured()) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: typeof window !== "undefined" ? `${window.location.origin}/login` : undefined,
      });
      if (error) {
        throw new Error(error.message);
      }
    }
  },

  /** Sign in with instant demo account for testing */
  async signInDemo(): Promise<AuthUser> {
    if (!isBrowser()) throw new Error("Not in browser");
    const user: AuthUser = {
      id: "demo-user",
      email: "demo@baatchit.in",
      profile: {
        id: "demo-user",
        displayName: "You",
        bio: "Curious about everything. Here to explore new conversations across India.",
        avatarUrl: undefined,
        region: "Pan-India",
        state: "Maharashtra",
        languagesSpoken: ["en", "hi"],
        languagesUnderstood: ["en", "hi", "mr"],
        preferredLanguage: "hi",
        interests: ["life", "philosophy", "cinema", "culture"],
        conversationMode: "text",
        conversationMood: "deep",
        joinedAt: new Date().toISOString(),
        isOnboarded: true,
      },
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    return user;
  },

  /** Get current active session user */
  getCurrentUser(): AuthUser | null {
    if (!isBrowser()) return null;
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? (JSON.parse(stored) as AuthUser) : null;
  },

  /** Asynchronously refresh session from Supabase if active */
  async refreshSession(): Promise<AuthUser | null> {
    const cached = this.getCurrentUser();
    if (!isSupabaseConfigured()) {
      return cached;
    }

    // Keep explicit demo user isolated in local demo mode
    if (cached && isDemoUserId(cached.id)) {
      return cached;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        if (isBrowser()) {
          localStorage.removeItem(STORAGE_KEY);
        }
        return null;
      }

      const profile = await profileService.getProfile(session.user.id);
      const user: AuthUser = {
        id: session.user.id,
        email: session.user.email || "",
        profile: profile || {
          id: session.user.id,
          displayName: session.user.user_metadata?.display_name || "Baatchit Member",
          languagesSpoken: [],
          languagesUnderstood: [],
          preferredLanguage: "hi",
          interests: [],
          conversationMode: "text",
          conversationMood: "casual",
          joinedAt: session.user.created_at,
          isOnboarded: false,
        },
      };

      if (isBrowser()) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      }
      return user;
    } catch {
      return cached;
    }
  },

  /** Sign out from Supabase and clear local cache */
  async signOut(): Promise<void> {
    if (isSupabaseConfigured()) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.warn("Supabase sign out error:", err);
      }
    }
    if (isBrowser()) {
      localStorage.removeItem(STORAGE_KEY);
    }
  },

  /** Update profile data in Supabase and local cache */
  async updateProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
    if (!isBrowser()) throw new Error("Not in browser");
    const user = this.getCurrentUser();
    if (!user) throw new Error("Not authenticated");

    // Update remote Supabase profile first if configured and real user
    if (isSupabaseConfigured() && !isDemoUserId(user.id)) {
      const ok = await profileService.updateProfile(user.id, profile);
      if (!ok) {
        throw new Error("Could not save profile changes to database.");
      }
    }

    const updated: UserProfile = { ...user.profile!, ...profile };
    const updatedUser: AuthUser = { ...user, profile: updated };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUser));

    window.dispatchEvent(new CustomEvent("baatchit:profile-updated", { detail: updatedUser }));
    return updated;
  },

  /** Listen to Supabase auth state transitions */
  onAuthStateChange(callback: (user: AuthUser | null) => void) {
    if (!isSupabaseConfigured()) {
      return { unsubscribe: () => {} };
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const refreshed = await authService.refreshSession();
        callback(refreshed);
      } else if (event === "SIGNED_OUT") {
        callback(null);
      }
    });

    return subscription;
  },

  getDefaultSettings() {
    return DEFAULT_SETTINGS;
  },
};
