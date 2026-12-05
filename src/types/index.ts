// ============================================================
// BAATCHIT — Core TypeScript Interfaces (Text-Only Platform)
// ============================================================

export type Language = {
  code: string;
  name: string;
  nativeName: string;
  script: string;
  fontClass?: string;
  region: string;
};

export type Topic = {
  id: string;
  title: string;
  description: string;
  icon: string;
  emoji?: string;
  imageUrl: string;
  questionCount: number;
  conversationStarters: string[];
  relatedTopics: string[];
  color: string;
};

export type ConversationMood = "deep" | "casual" | "fun" | "debate" | "surprise";
export type ConversationMode = "text";

export type UserProfile = {
  id: string;
  displayName: string;
  bio?: string;
  avatarUrl?: string;
  region?: string;
  state?: string;
  languagesSpoken: string[];
  languagesUnderstood: string[];
  preferredLanguage: string;
  interests: string[];
  conversationMode?: ConversationMode;
  conversationMood: ConversationMood;
  joinedAt: string;
  isOnboarded: boolean;
};

export type AuthUser = {
  id: string;
  email: string;
  profile: UserProfile | null;
};

export type MatchProfile = {
  id: string;
  displayName: string;
  avatarUrl: string;
  region: string;
  state: string;
  preferredLanguage: string;
  languages: string[];
  interests: string[];
  bio: string;
  mood: ConversationMood;
};

export type TranslationView = "translated" | "original" | "both";

export type TranslationStatus = "pending" | "completed" | "loading" | "unavailable" | "none";

export type Message = {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  originalText: string;
  originalLanguage: string;
  translatedText?: string;
  translatedLanguage?: string;
  translatedToLanguage?: string;
  translationStatus?: TranslationStatus;
  translationProvider?: string;
  translatedAt?: string;
  timestamp: string;
  isOwn: boolean;
  status: "sending" | "sent" | "delivered" | "read";
};

export type Conversation = {
  id: string;
  participantId: string;
  participantName: string;
  participantAvatar: string;
  participantLanguage: string;
  participantRegion: string;
  topic: string;
  topicId: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  mode?: ConversationMode;
  status: "active" | "ended";
  messages: Message[];
  startedAt: string;
};

export type MatchingPreferences = {
  topicId: string;
  language: "preferred" | "any" | "practice";
  mood: ConversationMood;
  region: string;
  mode?: ConversationMode;
};

export type MatchingStatus = "idle" | "searching" | "found" | "connecting" | "connected" | "cancelled";

export type NotificationPrefs = {
  newMessages: boolean;
  newMatches: boolean;
  platform: boolean;
};

export type PrivacySettings = {
  showRegion: boolean;
  showLanguages: boolean;
};

export type AppSettings = {
  theme: "light" | "dark" | "system";
  translationView: TranslationView;
  defaultLanguage: string;
  notifications: NotificationPrefs;
  privacy: PrivacySettings;
};

export type OnboardingData = {
  step: number;
  displayName: string;
  bio: string;
  avatarUrl?: string;
  languagesSpoken: string[];
  languagesUnderstood: string[];
  preferredLanguage: string;
  interests: string[];
  conversationMood: ConversationMood;
  conversationMode?: ConversationMode;
};

export * from "./presence";
