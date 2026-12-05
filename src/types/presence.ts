// ============================================================
// BAATCHIT — Real-Time Online Presence & Discovery Types
// ============================================================

export type UserAvailability = "available" | "busy" | "offline";

export interface UserPresenceState {
  userId: string;
  sessionId?: string;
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
  lastSeenAt?: string;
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

export type ConversationRequestStatus =
  | "pending"
  | "accepted"
  | "declined"
  | "cancelled"
  | "expired";

export interface ConversationRequest {
  id: string;
  requesterId: string;
  recipientId: string;
  requesterName?: string;
  requesterAvatar?: string;
  requesterLanguage?: string;
  requesterRegion?: string;
  recipientName?: string;
  recipientAvatar?: string;
  topicId: string;
  topic: string;
  status: ConversationRequestStatus;
  conversationId?: string | null;
  createdAt: string;
  updatedAt: string;
  respondedAt?: string | null;
}
