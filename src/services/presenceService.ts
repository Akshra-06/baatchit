// ============================================================
// BAATCHIT — Real-Time Online Presence & Active User Discovery Service
// Uses Supabase Realtime Presence over the shared 'online-users' channel.
// ============================================================

import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";
import type { RealtimeChannel } from "@supabase/supabase-js";
import type {
  UserPresenceState,
  UserAvailability,
  ConversationInvitePayload,
  AuthUser,
} from "@/types";

type PresenceListener = (users: UserPresenceState[]) => void;
type InviteListener = (invite: ConversationInvitePayload) => void;
type StatusListener = (status: string) => void;

class PresenceService {
  private channel: RealtimeChannel | null = null;
  private currentUser: AuthUser | null = null;
  private currentAvailability: UserAvailability = "available";
  private currentConversationId?: string;
  private presenceListeners: Set<PresenceListener> = new Set();
  private inviteListeners: Set<InviteListener> = new Set();
  private statusListeners: Set<StatusListener> = new Set();
  private isConnected = false;
  private subscriptionStatus = "DISCONNECTED";
  private visibilityHandler: (() => void) | null = null;

  /** Initialize presence tracking for authenticated user */
  async init(user: AuthUser) {
    if (!isSupabaseConfigured() || !user || !user.id) {
      return;
    }

    // If already tracking this user on the active channel, just update state
    if (this.channel && this.currentUser?.id === user.id) {
      this.currentUser = user;
      await this.syncTrack();
      return;
    }

    // Clean up previous channel if user changed
    if (this.channel) {
      await this.cleanup();
    }

    this.currentUser = user;
    this.subscriptionStatus = "CONNECTING";
    this.notifyStatusChange();
    const channelName = "online-users";

    this.channel = supabase.channel(channelName, {
      config: {
        presence: {
          key: user.id, // Strictly use authenticated user ID as unique key
        },
      },
    });

    // Listen to presence state sync (initial state and whenever changes occur)
    this.channel
      .on("presence", { event: "sync" }, () => {
        this.notifyPresenceChange();
      })
      .on("presence", { event: "join" }, () => {
        this.notifyPresenceChange();
      })
      .on("presence", { event: "leave" }, () => {
        this.notifyPresenceChange();
      });

    // Listen to real-time conversation invitation broadcasts (supporting both naming formats)
    const handleInviteEvent = (event: { payload: ConversationInvitePayload }) => {
      const payload = event.payload;
      if (payload && payload.targetUserId === this.currentUser?.id) {
        this.inviteListeners.forEach((listener) => {
          try {
            listener(payload);
          } catch (err) {
            console.error("Error in conversation invite listener:", err);
          }
        });
      }
    };

    this.channel.on("broadcast", { event: "conversation_invite" }, handleInviteEvent);
    this.channel.on("broadcast", { event: "conversation-invite" }, handleInviteEvent);

    // Subscribe to channel and track presence
    this.channel.subscribe(async (status) => {
      this.subscriptionStatus = status;
      this.notifyStatusChange();

      if (status === "SUBSCRIBED") {
        this.isConnected = true;
        await this.syncTrack();
      } else if (status === "CLOSED" || status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        this.isConnected = false;
      }
    });

    // Handle tab visibility to ensure presence remains accurate
    if (typeof window !== "undefined") {
      this.visibilityHandler = () => {
        if (document.visibilityState === "visible" && this.isConnected) {
          this.syncTrack().catch((err) =>
            console.warn("Presence visibility re-sync error:", err)
          );
        }
      };
      document.addEventListener("visibilitychange", this.visibilityHandler);
      window.addEventListener("beforeunload", () => {
        this.cleanupSync();
      });
    }
  }

  /** Build safe presence payload (no email, passwords or private settings) */
  private getPayload(): UserPresenceState {
    const profile = this.currentUser?.profile;
    return {
      userId: this.currentUser?.id || "",
      displayName: profile?.displayName || "Baatchit Member",
      avatarUrl: profile?.avatarUrl || undefined,
      preferredLanguage: profile?.preferredLanguage || "en",
      languagesSpoken: profile?.languagesSpoken || [],
      interests: profile?.interests || [],
      region: profile?.region || undefined,
      state: profile?.state || undefined,
      availability: this.currentAvailability,
      currentConversationId: this.currentConversationId,
      onlineAt: new Date().toISOString(),
    };
  }

  /** Track or update current user presence in the channel */
  private async syncTrack() {
    if (!this.channel || !this.currentUser) return;
    try {
      const payload = this.getPayload();
      await this.channel.track(payload);
    } catch (err) {
      console.warn("Failed to track presence:", err);
    }
  }

  /** Update availability status ("available" vs "busy" when in conversation) */
  async setAvailability(
    availability: UserAvailability,
    conversationId?: string
  ) {
    this.currentAvailability = availability;
    this.currentConversationId = conversationId;
    if (this.isConnected) {
      await this.syncTrack();
    }
  }

  /** Get current availability */
  getAvailability(): UserAvailability {
    return this.currentAvailability;
  }

  /**
   * Return deduplicated list of online users from Presence state.
   * Multiple browser tabs with the same user key are automatically merged.
   */
  getOnlineUsers(includeSelf = false): UserPresenceState[] {
    if (!this.channel) return [];

    const state = this.channel.presenceState<UserPresenceState>();
    const users: UserPresenceState[] = [];
    const currentId = this.currentUser?.id;

    for (const [key, presences] of Object.entries(state)) {
      if (!includeSelf && currentId && key === currentId) {
        continue;
      }
      if (Array.isArray(presences) && presences.length > 0) {
        // Take the latest presence record for this user
        const latest = presences[presences.length - 1];
        if (latest && latest.userId) {
          users.push(latest);
        }
      }
    }

    return users;
  }

  /** Check if a specific target user is currently online and available */
  isUserAvailable(targetUserId: string): boolean {
    const users = this.getOnlineUsers(true);
    const target = users.find((u) => u.userId === targetUserId);
    return Boolean(target && target.availability === "available");
  }

  /** Send a direct conversation invite broadcast to target user */
  async sendConversationInvite(invite: ConversationInvitePayload): Promise<boolean> {
    if (!this.channel || !this.isConnected) {
      return false;
    }

    try {
      await this.channel.send({
        type: "broadcast",
        event: "conversation_invite",
        payload: invite,
      });
      return true;
    } catch (err) {
      console.warn("Failed to broadcast conversation invite:", err);
      return false;
    }
  }

  /** Return current subscription status */
  getSubscriptionStatus(): string {
    return this.subscriptionStatus;
  }

  /** Subscribe to channel status changes */
  onStatusChange(listener: StatusListener): () => void {
    this.statusListeners.add(listener);
    listener(this.subscriptionStatus);
    return () => {
      this.statusListeners.delete(listener);
    };
  }

  /** Notify listeners of subscription status update */
  private notifyStatusChange() {
    this.statusListeners.forEach((listener) => {
      try {
        listener(this.subscriptionStatus);
      } catch (err) {
        console.error("Error in status listener:", err);
      }
    });
  }

  /** Return list of unique online user IDs currently in presence state */
  getPresenceKeys(): string[] {
    if (!this.channel) return [];
    const state = this.channel.presenceState();
    return Object.keys(state);
  }

  /** Return a map of userId -> latest UserPresenceState */
  getPresenceMap(): Map<string, UserPresenceState> {
    const map = new Map<string, UserPresenceState>();
    if (!this.channel) return map;

    const state = this.channel.presenceState<UserPresenceState>();
    for (const [key, presences] of Object.entries(state)) {
      if (Array.isArray(presences) && presences.length > 0) {
        const latest = presences[presences.length - 1];
        if (latest) {
          map.set(key, latest);
        }
      }
    }
    return map;
  }

  /** Check if presence service has an initialized channel */
  isInitialized(): boolean {
    return Boolean(this.channel);
  }

  /** Subscribe to presence changes */
  onPresenceChange(listener: PresenceListener): () => void {
    this.presenceListeners.add(listener);
    // Immediately invoke with current state
    listener(this.getOnlineUsers());

    return () => {
      this.presenceListeners.delete(listener);
    };
  }

  /** Subscribe to incoming conversation invites */
  onConversationInvite(listener: InviteListener): () => void {
    this.inviteListeners.add(listener);
    return () => {
      this.inviteListeners.delete(listener);
    };
  }

  /** Notify all listeners of presence state updates */
  private notifyPresenceChange() {
    const users = this.getOnlineUsers();
    this.presenceListeners.forEach((listener) => {
      try {
        listener(users);
      } catch (err) {
        console.error("Error in presence listener:", err);
      }
    });
  }

  /** Synchronous cleanup on page unload */
  private cleanupSync() {
    if (this.channel) {
      try {
        this.channel.untrack();
      } catch {
        // ignore on unload
      }
    }
  }

  /** Full cleanup on logout or unmount */
  async cleanup() {
    if (this.visibilityHandler && typeof window !== "undefined") {
      document.removeEventListener("visibilitychange", this.visibilityHandler);
      this.visibilityHandler = null;
    }

    if (this.channel) {
      try {
        await this.channel.untrack();
        supabase.removeChannel(this.channel);
      } catch (err) {
        console.warn("Error during presence channel cleanup:", err);
      }
      this.channel = null;
    }

    this.currentUser = null;
    this.isConnected = false;
    this.currentAvailability = "available";
    this.currentConversationId = undefined;
    this.presenceListeners.clear();
    this.inviteListeners.clear();
  }
}

export const presenceService = new PresenceService();
