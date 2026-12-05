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

const HEARTBEAT_INTERVAL_MS = 20_000;
const STALE_PRESENCE_MS = 90_000;

function isDemoOrLocal(userId?: string | null): boolean {
  if (!userId) return true;
  return userId.startsWith("demo-") || userId.startsWith("local-");
}

function isPresenceFresh(entry: UserPresenceState, nowMs: number): boolean {
  const ts = entry.lastSeenAt || entry.onlineAt;
  if (!ts) return true;
  const parsed = Date.parse(ts);
  if (Number.isNaN(parsed)) return true;
  return nowMs - parsed <= STALE_PRESENCE_MS;
}

class PresenceService {
  private channel: RealtimeChannel | null = null;
  private currentUser: AuthUser | null = null;
  private sessionId: string =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  private currentAvailability: UserAvailability = "available";
  private currentConversationId?: string;
  private presenceListeners: Set<PresenceListener> = new Set();
  private inviteListeners: Set<InviteListener> = new Set();
  private statusListeners: Set<StatusListener> = new Set();
  private isConnected = false;
  private subscriptionStatus = "DISCONNECTED";
  private visibilityHandler: (() => void) | null = null;
  private beforeUnloadHandler: (() => void) | null = null;
  private pageHideHandler: (() => void) | null = null;
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private stalePruneTimer: ReturnType<typeof setInterval> | null = null;

  /** Initialize presence tracking for authenticated Supabase user */
  async init(user: AuthUser) {
    if (!isSupabaseConfigured() || !user || isDemoOrLocal(user.id)) {
      return;
    }

    // If already tracking this user on the active channel, just update state
    if (this.channel && this.currentUser?.id === user.id) {
      this.currentUser = user;
      if (this.isConnected) {
        await this.syncTrack();
      }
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

    // Listen to real-time conversation invitation broadcasts (legacy compatibility)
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
        this.startHeartbeat();
      } else if (status === "CLOSED" || status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        this.isConnected = false;
        this.stopHeartbeat();
      }
    });

    // Handle tab visibility and unload to ensure stale presence is prevented
    if (typeof window !== "undefined") {
      this.visibilityHandler = () => {
        if (document.visibilityState === "visible" && this.isConnected) {
          this.syncTrack().catch((err) =>
            console.warn("Presence visibility re-sync error:", err)
          );
        }
      };
      this.beforeUnloadHandler = () => {
        this.cleanupSync();
      };
      this.pageHideHandler = () => {
        this.cleanupSync();
      };

      document.addEventListener("visibilitychange", this.visibilityHandler);
      window.addEventListener("beforeunload", this.beforeUnloadHandler);
      window.addEventListener("pagehide", this.pageHideHandler);
    }
  }

  private startHeartbeat() {
    this.stopHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      if (this.isConnected && this.channel && this.currentUser) {
        this.syncTrack().catch(() => {});
      }
    }, HEARTBEAT_INTERVAL_MS);

    // Periodically notify listeners so stale entries expire out of UI even without new events
    this.stalePruneTimer = setInterval(() => {
      if (this.channel && this.presenceListeners.size > 0) {
        this.notifyPresenceChange();
      }
    }, 30_000);
  }

  private stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    if (this.stalePruneTimer) {
      clearInterval(this.stalePruneTimer);
      this.stalePruneTimer = null;
    }
  }

  /** Update cached user profile and re-track */
  async updateUserProfile(user: AuthUser) {
    if (isDemoOrLocal(user.id)) return;
    this.currentUser = user;
    if (this.isConnected) {
      await this.syncTrack();
    }
  }

  /** Build safe presence payload (no email, passwords or private settings) */
  private getPayload(): UserPresenceState {
    const profile = this.currentUser?.profile;
    const now = new Date().toISOString();
    return {
      userId: this.currentUser?.id || "",
      sessionId: this.sessionId,
      displayName: profile?.displayName || "Baatchit Member",
      avatarUrl: profile?.avatarUrl || undefined,
      preferredLanguage: profile?.preferredLanguage || "en",
      languagesSpoken: profile?.languagesSpoken || [],
      interests: profile?.interests || [],
      region: profile?.region || undefined,
      state: profile?.state || undefined,
      availability: this.currentAvailability,
      currentConversationId: this.currentConversationId,
      onlineAt: now,
      lastSeenAt: now,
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
    this.currentConversationId = availability === "busy" ? conversationId : undefined;
    if (this.isConnected) {
      await this.syncTrack();
    }
  }

  /** Get current availability */
  getAvailability(): UserAvailability {
    return this.currentAvailability;
  }

  /**
   * Merge multi-tab presence entries for a user key.
   * Filters out stale sessions and ensures "busy" in any active tab takes precedence.
   */
  private mergePresences(presences: UserPresenceState[], nowMs: number): UserPresenceState | null {
    const fresh = presences.filter((p) => p && p.userId && isPresenceFresh(p, nowMs));
    if (fresh.length === 0) return null;

    // Sort newest first by lastSeenAt / onlineAt
    const sorted = [...fresh].sort((a, b) => {
      const ta = Date.parse(a.lastSeenAt || a.onlineAt || "") || 0;
      const tb = Date.parse(b.lastSeenAt || b.onlineAt || "") || 0;
      return tb - ta;
    });

    const latest = sorted[0];
    const busyEntry = sorted.find((p) => p.availability === "busy");
    if (busyEntry) {
      return {
        ...latest,
        availability: "busy",
        currentConversationId: busyEntry.currentConversationId || latest.currentConversationId,
      };
    }

    return latest;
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
    const nowMs = Date.now();

    for (const [key, presences] of Object.entries(state)) {
      if (!includeSelf && currentId && key === currentId) {
        continue;
      }
      if (Array.isArray(presences) && presences.length > 0) {
        const merged = this.mergePresences(presences, nowMs);
        if (merged) {
          users.push(merged);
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

  /** Return list of unique fresh online user IDs currently in presence state */
  getPresenceKeys(): string[] {
    return Array.from(this.getPresenceMap().keys());
  }

  /** Return a map of userId -> merged UserPresenceState (excluding stale sessions) */
  getPresenceMap(): Map<string, UserPresenceState> {
    const map = new Map<string, UserPresenceState>();
    if (!this.channel) return map;

    const state = this.channel.presenceState<UserPresenceState>();
    const nowMs = Date.now();
    for (const [key, presences] of Object.entries(state)) {
      if (Array.isArray(presences) && presences.length > 0) {
        const merged = this.mergePresences(presences, nowMs);
        if (merged) {
          map.set(key, merged);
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
    this.stopHeartbeat();

    if (typeof window !== "undefined") {
      if (this.visibilityHandler) {
        document.removeEventListener("visibilitychange", this.visibilityHandler);
        this.visibilityHandler = null;
      }
      if (this.beforeUnloadHandler) {
        window.removeEventListener("beforeunload", this.beforeUnloadHandler);
        this.beforeUnloadHandler = null;
      }
      if (this.pageHideHandler) {
        window.removeEventListener("pagehide", this.pageHideHandler);
        this.pageHideHandler = null;
      }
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
    this.subscriptionStatus = "DISCONNECTED";
    this.currentAvailability = "available";
    this.currentConversationId = undefined;
    this.notifyStatusChange();
    this.presenceListeners.clear();
    this.inviteListeners.clear();
  }
}

export const presenceService = new PresenceService();
