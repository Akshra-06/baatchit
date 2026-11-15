// ============================================================
// BAATCHIT — Real-Time Online Presence & Discovery Types
// ============================================================

export type UserAvailability = "available" | "busy" | "offline";

export interface UserPresenceState {
  userId: string;
  displayName: string;
  avatarUrl?: string;
  preferredLanguage: string;
  languagesSpoken: string[];
  interests: string[];
  region?: string;
  state?: string;
  availability: UserAvailability;
  currentConversationId?: string;
  onlineAt: string;
}

export interface ConversationInvitePayload {
  conversationId: string;
  initiatorId: string;
  initiatorName: string;
  initiatorAvatar?: string;
  targetUserId: string;
  topicTitle: string;
  topicId: string;
  timestamp: string;
}
