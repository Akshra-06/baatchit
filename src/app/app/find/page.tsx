"use client";

import React, { useState, useEffect, useMemo, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Shuffle,
  Check,
  Languages,
  Users,
  Search,
  Sparkles,
  Globe2,
  AlertCircle,
  MessageCircle,
  Radio,
  X,
  Compass,
  RefreshCw,
  Database,
} from "lucide-react";
import { TOPICS } from "@/data/topics";
import { LANGUAGES } from "@/data/languages";
import { MOCK_MATCH_PROFILES } from "@/data/mockUsers";
import { matchingService } from "@/services/matchingService";
import { conversationService } from "@/services/conversationService";
import { presenceService } from "@/services/presenceService";
import { authService, isDemoUserId } from "@/services/authService";
import { profileService } from "@/services/profileService";
import TopicIcon from "@/components/TopicIcon";
import type {
  MatchingPreferences,
  ConversationMood,
  MatchProfile,
  MatchingStatus,
  UserPresenceState,
  UserProfile,
  AuthUser,
  Topic,
  ConversationRequest,
} from "@/types";

const LANGUAGE_OPTIONS = [
  { value: "preferred", label: "My preferred language", desc: "Match with people who write in your primary tongue" },
  { value: "any", label: "Any language with live translation", desc: "Type in your language, read theirs translated automatically" },
  { value: "practice", label: "A language I want to practise", desc: "Converse with native writers to learn and explore" },
];

const MOOD_OPTIONS: { value: ConversationMood; label: string; desc: string }[] = [
  { value: "deep", label: "Deep & Reflective", desc: "Big questions, philosophy, and personal stories" },
  { value: "casual", label: "Casual & Warm", desc: "Everyday life, humor, and relaxed banter" },
  { value: "fun", label: "Lighthearted & Fun", desc: "Witty exchanges and curious thoughts" },
  { value: "debate", label: "Thoughtful Debate", desc: "Respectful exploration of differing viewpoints" },
  { value: "surprise", label: "Surprise Me", desc: "Open to whatever direction the conversation takes" },
];

const REGION_OPTIONS = [
  { value: "anywhere", label: "Anywhere in India" },
  { value: "North India", label: "North India" },
  { value: "South India", label: "South India" },
  { value: "West India", label: "West India" },
  { value: "East India", label: "East India" },
];

const SEARCHING_STAGES = [
  { text: "Scanning active conversations across India...", sub: "Connecting across 22 official languages" },
  { text: "Searching for shared curiosities and questions...", sub: "Matching thoughtful minds" },
  { text: "Aligning linguistic and contextual bridges...", sub: "Preparing real-time translation" },
  { text: "Pairing you with a conversation partner...", sub: "Almost there" },
];

/** Resolve language name or code for robust filtering */
function languageMatches(userLang: string | undefined, filterLang: string): boolean {
  if (!filterLang || filterLang === "all") return true;
  if (!userLang) return false;
  const f = filterLang.toLowerCase().trim();
  const u = userLang.toLowerCase().trim();
  if (f === u) return true;

  const filterObj = LANGUAGES.find((l) => l.code.toLowerCase() === f || l.name.toLowerCase() === f);
  const userObj = LANGUAGES.find((l) => l.code.toLowerCase() === u || l.name.toLowerCase() === u);

  if (filterObj && userObj && filterObj.code === userObj.code) return true;
  if (filterObj && filterObj.code === u) return true;
  if (userObj && userObj.code === f) return true;

  return u.includes(f) || f.includes(u);
}

function getLanguageDisplayName(codeOrName: string | undefined): string {
  if (!codeOrName) return "Hindi";
  const found = LANGUAGES.find(
    (l) => l.code.toLowerCase() === codeOrName.toLowerCase() || l.name.toLowerCase() === codeOrName.toLowerCase()
  );
  return found ? found.name : codeOrName;
}

function FindPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTopic = searchParams.get("topic") || "random";

  // Tab: "live" (Real-time active users) or "radar" (Topic match)
  const [activeTab, setActiveTab] = useState<"live" | "radar">("live");

  // Discovery mode inside live tab: "online" (presence + DB profiles) vs "all_registered" (all DB members)
  const [discoveryScope, setDiscoveryScope] = useState<"online" | "all_registered">("online");

  // Current authenticated user
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  // Database profiles & authoritative busy state
  const [dbProfiles, setDbProfiles] = useState<UserProfile[]>([]);
  const [dbBusyUserIds, setDbBusyUserIds] = useState<Set<string>>(new Set());
  const [dbLoading, setDbLoading] = useState(false);
  const [dbQueryError, setDbQueryError] = useState<string | null>(null);

  // Real-time online presence state
  const [presenceMap, setPresenceMap] = useState<Map<string, UserPresenceState>>(new Map());
  const [onlinePresenceKeys, setOnlinePresenceKeys] = useState<string[]>([]);
  const [subscriptionStatus, setSubscriptionStatus] = useState("DISCONNECTED");

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("all");
  const [selectedTopicFilter, setSelectedTopicFilter] = useState("all");
  const [onlyAvailable, setOnlyAvailable] = useState(true);

  // Direct conversation request state
  const [initiatingWithUser, setInitiatingWithUser] = useState<UserPresenceState | null>(null);
  const [chosenTopicId, setChosenTopicId] = useState(initialTopic === "random" ? "philosophy" : initialTopic);
  const [initiatingLoading, setInitiatingLoading] = useState(false);
  const [initiateError, setInitiateError] = useState("");
  const [activeOutgoingRequest, setActiveOutgoingRequest] = useState<ConversationRequest | null>(null);
  const [outgoingRequestsByRecipient, setOutgoingRequestsByRecipient] = useState<Map<string, ConversationRequest>>(new Map());
  const [requestNotice, setRequestNotice] = useState("");

  // Existing Radar matching state
  const [screen, setScreen] = useState<"prefs" | "matching" | "matched">("prefs");
  const [prefs, setPrefs] = useState<MatchingPreferences>({
    topicId: initialTopic,
    language: "preferred",
    mood: "casual",
    region: "anywhere",
  });
  const [status, setStatus] = useState<MatchingStatus>("idle");
  const [match, setMatch] = useState<MatchProfile | null>(null);
  const [radarRealMatch, setRadarRealMatch] = useState<UserPresenceState | null>(null);
  const [radarNoMatchMsg, setRadarNoMatchMsg] = useState("");
  const [stageIdx, setStageIdx] = useState(0);
  const [cycleAvatarIdx, setCycleAvatarIdx] = useState(0);
  const [radarLoading, setRadarLoading] = useState(false);

  const isDemoSession = isDemoUserId(currentUser?.id);

  // 1. Fetch registered profiles from Supabase database
  const refreshProfilesFromDb = useCallback(async (userId?: string) => {
    if (isDemoUserId(userId)) {
      setDbProfiles([]);
      return;
    }
    setDbLoading(true);
    try {
      const profiles = await profileService.getAllProfiles(100);
      setDbProfiles(profiles);
      const busyIds = await conversationService.getBusyUserIds(profiles.map((p) => p.id));
      setDbBusyUserIds(busyIds);
      setDbQueryError(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load profiles";
      console.error("Failed to query profiles from database:", err);
      setDbQueryError(msg);
    } finally {
      setDbLoading(false);
    }
  }, []);

  // 2. Initialize current user, fetch DB profiles, pending requests, and subscribe to Presence
  useEffect(() => {
    let mounted = true;
    let unsubRequests: (() => void) | undefined;

    const initFind = async () => {
      const u = await authService.refreshSession();
      if (!mounted || !u) return;
      setCurrentUser(u);

      if (!isDemoUserId(u.id)) {
        await refreshProfilesFromDb(u.id);
        const { outgoing } = await conversationService.getPendingRequests(u.id);
        if (mounted) {
          const map = new Map<string, ConversationRequest>();
          outgoing.forEach((r) => map.set(r.recipientId, r));
          setOutgoingRequestsByRecipient(map);
        }

        unsubRequests = conversationService.subscribeToRequests(u.id, {
          onRequestUpdated: (req) => {
            if (!mounted) return;
            if (req.requesterId === u.id) {
              setOutgoingRequestsByRecipient((prev) => {
                const next = new Map(prev);
                if (req.status === "pending") {
                  next.set(req.recipientId, req);
                } else {
                  next.delete(req.recipientId);
                }
                return next;
              });

              setActiveOutgoingRequest((curr) => {
                if (!curr || curr.id !== req.id) return curr;
                if (req.status === "accepted" && req.conversationId) {
                  setInitiatingWithUser(null);
                  return null;
                }
                if (req.status === "declined") {
                  setRequestNotice(`${req.recipientName || "The user"} declined your conversation request.`);
                  return null;
                }
                if (req.status === "expired" || req.status === "cancelled") {
                  setRequestNotice("Conversation request is no longer active.");
                  return null;
                }
                return req;
              });
            }
          },
        });
      }
    };

    initFind();

    // Subscribe to channel status changes
    const unsubStatus = presenceService.onStatusChange((st) => {
      setSubscriptionStatus(st);
    });

    // Subscribe to live presence changes (invokes immediately with initial snapshot)
    const unsubPresence = presenceService.onPresenceChange(() => {
      setPresenceMap(presenceService.getPresenceMap());
      setOnlinePresenceKeys(presenceService.getPresenceKeys());
    });

    return () => {
      mounted = false;
      unsubStatus();
      unsubPresence();
      unsubRequests?.();
    };
  }, [refreshProfilesFromDb]);

  // 2b. Whenever online Presence IDs change, fetch matching profiles + DB busy statuses
  useEffect(() => {
    if (!currentUser || isDemoUserId(currentUser.id) || onlinePresenceKeys.length === 0) {
      return;
    }

    let cancelled = false;
    const syncOnlineProfiles = async () => {
      const [fetched, busyIds] = await Promise.all([
        profileService.getProfilesByIds(onlinePresenceKeys),
        conversationService.getBusyUserIds(onlinePresenceKeys),
      ]);
      if (cancelled) return;

      setDbProfiles((prev) => {
        const merged = new Map(prev.map((p) => [p.id, p]));
        fetched.forEach((p) => merged.set(p.id, p));
        return Array.from(merged.values());
      });
      setDbBusyUserIds((prev) => {
        const next = new Set(prev);
        onlinePresenceKeys.forEach((id) => {
          if (busyIds.has(id)) next.add(id);
          else next.delete(id);
        });
        return next;
      });
    };

    syncOnlineProfiles();
    return () => {
      cancelled = true;
    };
  }, [onlinePresenceKeys, currentUser]);

  // 3. Reconcile online presence with Supabase profiles and apply filters
  const { reconciledUsers, matchedIds, excludedRecords } = useMemo(() => {
    const myId = currentUser?.id;
    const matched: string[] = [];
    const excluded: Array<{ id: string; name: string; reason: string }> = [];
    const resultList: UserPresenceState[] = [];

    // Fast lookup map for database profiles
    const profileMap = new Map<string, UserProfile>();
    dbProfiles.forEach((p) => profileMap.set(p.id, p));

    // Determine target user IDs based on discoveryScope
    const targetIds =
      discoveryScope === "all_registered"
        ? dbProfiles.map((p) => p.id)
        : onlinePresenceKeys;

    for (const userId of targetIds) {
      const pres = presenceMap.get(userId);
      const dbProfile = profileMap.get(userId);
      const isOnline = presenceMap.has(userId);

      if (dbProfile) {
        matched.push(userId);
      }

      // Check self-exclusion
      if (myId && userId === myId) {
        excluded.push({
          id: userId,
          name: dbProfile?.displayName || pres?.displayName || "You",
          reason: "Current authenticated user (self-exclusion)",
        });
        continue;
      }

      // In authenticated sessions, require an actual DB profile for registered users when available
      if (!isDemoSession && !dbProfile && discoveryScope === "all_registered") {
        continue;
      }

      // Resolve language, spoken tongues and interests from DB profile (falling back to presence)
      const resolvedLang = dbProfile?.preferredLanguage || pres?.preferredLanguage || "hi";
      const spokenLangs = dbProfile?.languagesSpoken?.length
        ? dbProfile.languagesSpoken
        : pres?.languagesSpoken?.length
        ? pres.languagesSpoken
        : [resolvedLang];
      const interests = dbProfile?.interests?.length
        ? dbProfile.interests
        : pres?.interests?.length
        ? pres.interests
        : [];

      // Authoritative availability: DB active conversation OR presence busy -> "busy"
      const isBusyInDb = dbBusyUserIds.has(userId);
      const resolvedAvailability: UserPresenceState["availability"] = !isOnline
        ? isBusyInDb
          ? "busy"
          : "offline"
        : isBusyInDb || pres?.availability === "busy"
        ? "busy"
        : "available";

      const userState: UserPresenceState = {
        userId,
        displayName: dbProfile?.displayName || pres?.displayName || "Baatchit Member",
        avatarUrl: dbProfile?.avatarUrl || pres?.avatarUrl,
        preferredLanguage: resolvedLang,
        languagesSpoken: spokenLangs,
        interests,
        region: dbProfile?.region || pres?.region,
        state: dbProfile?.state || pres?.state,
        availability: resolvedAvailability,
        currentConversationId: pres?.currentConversationId,
        onlineAt: pres?.onlineAt || (dbProfile ? dbProfile.joinedAt : new Date().toISOString()),
      };

      // Filter availability (only available vs all)
      if (onlyAvailable && userState.availability !== "available") {
        excluded.push({
          id: userId,
          name: userState.displayName,
          reason:
            userState.availability === "busy"
              ? "Status is 'busy' (in an active conversation)"
              : "Status is 'offline'",
        });
        continue;
      }

      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = userState.displayName.toLowerCase().includes(q);
        const matchRegion =
          userState.region?.toLowerCase().includes(q) ||
          userState.state?.toLowerCase().includes(q);
        if (!matchName && !matchRegion) {
          excluded.push({
            id: userId,
            name: userState.displayName,
            reason: `Does not match search query "${searchQuery}"`,
          });
          continue;
        }
      }

      // Language filter
      if (selectedLanguage !== "all") {
        const matchesPref = languageMatches(userState.preferredLanguage, selectedLanguage);
        const matchesSpoken = userState.languagesSpoken.some((l) =>
          languageMatches(l, selectedLanguage)
        );
        if (!matchesPref && !matchesSpoken) {
          excluded.push({
            id: userId,
            name: userState.displayName,
            reason: `Language mismatch: speaks [${userState.languagesSpoken.join(", ") || userState.preferredLanguage}], filter requires "${selectedLanguage}"`,
          });
          continue;
        }
      }

      // Topic filter
      if (selectedTopicFilter !== "all") {
        const matchesTopic = userState.interests.some(
          (i) => i.toLowerCase() === selectedTopicFilter.toLowerCase()
        );
        if (!matchesTopic) {
          excluded.push({
            id: userId,
            name: userState.displayName,
            reason: `Topic mismatch: filter requires "${selectedTopicFilter}", user has [${userState.interests.join(", ") || "none"}]`,
          });
          continue;
        }
      }

      resultList.push(userState);
    }

    return { reconciledUsers: resultList, matchedIds: matched, excludedRecords: excluded };
  }, [
    discoveryScope,
    onlinePresenceKeys,
    presenceMap,
    dbProfiles,
    dbBusyUserIds,
    currentUser?.id,
    isDemoSession,
    onlyAvailable,
    searchQuery,
    selectedLanguage,
    selectedTopicFilter,
  ]);

  const filteredUsers = reconciledUsers;

  const availableCount = useMemo(() => {
    const myId = currentUser?.id;
    return onlinePresenceKeys.filter((key) => {
      if (myId && key === myId) return false;
      if (dbBusyUserIds.has(key)) return false;
      const p = presenceMap.get(key);
      return (p?.availability || "available") === "available";
    }).length;
  }, [onlinePresenceKeys, presenceMap, dbBusyUserIds, currentUser?.id]);

  // Send direct conversation request to selected available user
  const handleStartDirectConversation = async () => {
    if (!initiatingWithUser || !currentUser) return;
    setInitiatingLoading(true);
    setInitiateError("");
    setRequestNotice("");

    try {
      const topicObj = TOPICS.find((t) => t.id === chosenTopicId) || TOPICS[0];
      const req = await conversationService.sendRequest({
        targetUser: initiatingWithUser,
        topicId: topicObj.id,
        topicTitle: topicObj.title,
        currentUser,
      });

      setActiveOutgoingRequest(req);
      setOutgoingRequestsByRecipient((prev) => {
        const next = new Map(prev);
        next.set(req.recipientId, req);
        return next;
      });
    } catch (err: unknown) {
      setInitiateError(err instanceof Error ? err.message : "Failed to send conversation request.");
    } finally {
      setInitiatingLoading(false);
    }
  };

  const handleCancelOutgoingRequest = async () => {
    if (!activeOutgoingRequest || initiatingLoading) return;
    setInitiatingLoading(true);
    setInitiateError("");
    try {
      await conversationService.respondToRequest(activeOutgoingRequest.id, "cancel");
      setOutgoingRequestsByRecipient((prev) => {
        const next = new Map(prev);
        next.delete(activeOutgoingRequest.recipientId);
        return next;
      });
      setActiveOutgoingRequest(null);
      setInitiatingWithUser(null);
    } catch (err: unknown) {
      setInitiateError(err instanceof Error ? err.message : "Failed to cancel request.");
    } finally {
      setInitiatingLoading(false);
    }
  };

  // Cycling radar portraits during matching (demo mode only)
  useEffect(() => {
    if (screen !== "matching" || !isDemoSession) return;
    const stageTimer = setInterval(() => {
      setStageIdx((i) => (i + 1) % SEARCHING_STAGES.length);
    }, 1800);

    const avatarTimer = setInterval(() => {
      setCycleAvatarIdx((i) => (i + 1) % MOCK_MATCH_PROFILES.length);
    }, 900);

    return () => {
      clearInterval(stageTimer);
      clearInterval(avatarTimer);
    };
  }, [screen, isDemoSession]);

  const startMatching = async (randomTopic = false) => {
    setRadarNoMatchMsg("");
    setRadarRealMatch(null);
    setMatch(null);

    if (!isDemoSession) {
      // Production real-user radar: only match against online, available registered users
      setScreen("matching");
      setStatus("searching");
      setRadarLoading(true);

      try {
        const myId = currentUser?.id;
        const profileMap = new Map(dbProfiles.map((p) => [p.id, p]));
        const onlineCandidates: UserPresenceState[] = [];

        for (const uid of onlinePresenceKeys) {
          if (myId && uid === myId) continue;
          if (dbBusyUserIds.has(uid)) continue;
          const pres = presenceMap.get(uid);
          if (!pres || pres.availability !== "available") continue;
          const prof = profileMap.get(uid);
          onlineCandidates.push({
            ...pres,
            displayName: prof?.displayName || pres.displayName,
            avatarUrl: prof?.avatarUrl || pres.avatarUrl,
            preferredLanguage: prof?.preferredLanguage || pres.preferredLanguage,
            languagesSpoken: prof?.languagesSpoken?.length ? prof.languagesSpoken : pres.languagesSpoken,
            interests: prof?.interests?.length ? prof.interests : pres.interests,
            region: prof?.region || pres.region,
            state: prof?.state || pres.state,
          });
        }

        const activeTopic = randomTopic ? "random" : prefs.topicId;
        let filtered = onlineCandidates;
        if (activeTopic !== "random") {
          const topicMatches = filtered.filter((u) => u.interests.includes(activeTopic));
          if (topicMatches.length > 0) filtered = topicMatches;
        }
        if (prefs.region && prefs.region !== "anywhere") {
          const regionMatches = filtered.filter(
            (u) => u.region?.toLowerCase() === prefs.region.toLowerCase()
          );
          if (regionMatches.length > 0) filtered = regionMatches;
        }

        if (filtered.length === 0) {
          setStatus("idle");
          setRadarNoMatchMsg("No available registered members are online right now. Check Active People Now or try again shortly.");
          setScreen("prefs");
          return;
        }

        const picked = filtered[Math.floor(Math.random() * filtered.length)];
        setRadarRealMatch(picked);
        setStatus("found");
        setScreen("matched");
      } finally {
        setRadarLoading(false);
      }
      return;
    }

    // Isolated Demo Mode radar
    setScreen("matching");
    setStatus("searching");
    setRadarLoading(true);

    try {
      const activePrefs = randomTopic ? { ...prefs, topicId: "random" } : prefs;
      let result: MatchProfile;
      if (randomTopic) {
        result = await matchingService.findRandomMatch(setStatus);
      } else {
        result = await matchingService.findMatch(activePrefs, setStatus);
      }
      setMatch(result);
      setTimeout(() => {
        setScreen("matched");
      }, 1000);
    } finally {
      setRadarLoading(false);
    }
  };

  const startTalking = async () => {
    if (!isDemoSession && radarRealMatch && currentUser) {
      const topic = TOPICS.find((t) => t.id === prefs.topicId) ?? TOPICS[0];
      setChosenTopicId(topic.id);
      setInitiatingWithUser(radarRealMatch);
      setInitiateError("");
      setRequestNotice("");
      setActiveOutgoingRequest(null);
      return;
    }
    if (!match || !isDemoSession) return;
    const topic = TOPICS.find((t) => t.id === prefs.topicId) ?? TOPICS[0];
    const conv = await conversationService.createFromMatch(match, topic.id, topic.title, currentUser?.id);
    router.push(`/app/room?id=${conv.id}`);
  };

  const tryAnother = async () => {
    setMatch(null);
    setRadarRealMatch(null);
    setScreen("matching");
    await startMatching();
  };

  const currentCyclingProfile = MOCK_MATCH_PROFILES[cycleAvatarIdx];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-8">
      {/* 1. Header with Tab Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E6E2DA] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#8B9E82] animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#C47D68]">
              Live Human Discovery
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#18252D] tracking-tight">
            Connect with Real People
          </h1>
          <p className="text-[#6B6B6B] text-sm sm:text-base font-serif mt-1 max-w-xl">
            Discover available people across India online right now, or explore topic-guided matching.
          </p>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-1.5 p-1.5 bg-white border border-[#E6E2DA] rounded-2xl shadow-xs self-start md:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab("live")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "live"
                ? "bg-[#18252D] text-white shadow-sm"
                : "text-[#6B6B6B] hover:text-[#18252D] hover:bg-[#F7F5F0]"
            }`}
          >
            <Radio size={14} className={activeTab === "live" ? "text-[#8B9E82] animate-pulse" : ""} />
            <span>Active People Now</span>
            <span className="ml-1 px-1.5 py-0.5 rounded-full bg-white/20 text-[10px]">
              {availableCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("radar")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "radar"
                ? "bg-[#18252D] text-white shadow-sm"
                : "text-[#6B6B6B] hover:text-[#18252D] hover:bg-[#F7F5F0]"
            }`}
          >
            <Compass size={14} />
            <span>Topic Radar Match</span>
          </button>
        </div>
      </div>

      {/* 2. TAB: ACTIVE PEOPLE ONLINE */}
      {activeTab === "live" && (
        <div className="space-y-6">
          {/* Development Diagnostics Section (Hidden in production) */}
          {process.env.NODE_ENV !== "production" && (
            <div className="bg-[#18252D] text-[#E6E2DA] border border-[#2D3E4A] rounded-2xl p-4 sm:p-5 shadow-lg space-y-3 font-mono text-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#8B9E82] animate-pulse" />
                  <span className="font-bold uppercase tracking-wider text-[#C47D68]">
                    Dev Diagnostics — Supabase Presence &amp; Profile Reconciler
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="text-[#888]">Channel:</span>
                  <span
                    className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                      subscriptionStatus === "SUBSCRIBED"
                        ? "bg-[#8B9E82]/20 text-[#8B9E82]"
                        : "bg-[#E6A15C]/20 text-[#E6A15C]"
                    }`}
                  >
                    {subscriptionStatus}
                  </span>
                  <button
                    type="button"
                    onClick={() => refreshProfilesFromDb(currentUser?.id)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer text-[10px]"
                  >
                    <RefreshCw size={11} className={dbLoading ? "animate-spin" : ""} />
                    <span>Re-fetch DB</span>
                  </button>
                </div>
              </div>

              {/* Diagnostics Key Indicators */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-[11px]">
                <div className="bg-black/20 p-2.5 rounded-xl border border-white/5">
                  <span className="text-[#888] block text-[10px] uppercase">Authenticated User ID</span>
                  <span className="font-semibold text-white truncate block" title={currentUser?.id || "None"}>
                    {currentUser?.id ? `${currentUser.id.slice(0, 8)}...` : "None"}
                  </span>
                </div>
                <div className="bg-black/20 p-2.5 rounded-xl border border-white/5">
                  <span className="text-[#888] block text-[10px] uppercase">Profile Query Count</span>
                  <span className="font-semibold text-white text-sm">{dbProfiles.length}</span>
                </div>
                <div className="bg-black/20 p-2.5 rounded-xl border border-white/5">
                  <span className="text-[#888] block text-[10px] uppercase">Online Presence Count</span>
                  <span className="font-semibold text-white text-sm">{onlinePresenceKeys.length}</span>
                </div>
                <div className="bg-black/20 p-2.5 rounded-xl border border-white/5">
                  <span className="text-[#888] block text-[10px] uppercase">Matched With Profiles</span>
                  <span className="font-semibold text-[#8B9E82] text-sm">{matchedIds.length}</span>
                </div>
              </div>

              {/* Detailed Lists */}
              <div className="space-y-1.5 text-[11px] pt-1 border-t border-white/10">
                <div>
                  <span className="text-[#888]">Database Profile IDs ({dbProfiles.length}): </span>
                  <span className="text-white/80">
                    {dbProfiles.length > 0 ? dbProfiles.map((p) => p.id.slice(0, 8)).join(", ") : "None returned"}
                  </span>
                </div>

                <div>
                  <span className="text-[#888]">Online Presence User IDs ({onlinePresenceKeys.length}): </span>
                  <span className="text-white/80">
                    {onlinePresenceKeys.length > 0
                      ? onlinePresenceKeys.map((k) => `${k.slice(0, 8)}${k === currentUser?.id ? " (you)" : ""}`).join(", ")
                      : "No active clients in 'online-users' channel"}
                  </span>
                </div>

                <div>
                  <span className="text-[#888]">IDs Successfully Matched ({matchedIds.length}): </span>
                  <span className="text-[#8B9E82] font-semibold">
                    {matchedIds.length > 0 ? matchedIds.map((id) => id.slice(0, 8)).join(", ") : "None"}
                  </span>
                </div>

                {/* Excluded Users & Reasons */}
                {excludedRecords.length > 0 && (
                  <div className="pt-2 border-t border-white/10">
                    <span className="text-[#C47D68] font-bold block mb-1">
                      Excluded Users &amp; Reasons ({excludedRecords.length}):
                    </span>
                    <ul className="space-y-1 text-white/70">
                      {excludedRecords.map((e, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-[#999]">•</span>
                          <span>
                            <strong className="text-white">{e.name}</strong> ({e.id.slice(0, 8)}):{" "}
                            <span className="text-[#E6A15C]">{e.reason}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Supabase Errors */}
                {dbQueryError && (
                  <div className="p-2.5 rounded-xl bg-red-900/30 border border-red-500/40 text-red-200 mt-2">
                    <strong>Supabase Query Error:</strong> {dbQueryError}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Scope Selector: Online Active vs All Database Members */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setDiscoveryScope("online");
                  setOnlyAvailable(true);
                }}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  discoveryScope === "online"
                    ? "bg-[#18252D] text-white shadow-xs"
                    : "bg-white text-[#6B6B6B] border border-[#E6E2DA] hover:text-[#18252D]"
                }`}
              >
                <Radio size={13} className={discoveryScope === "online" ? "text-[#8B9E82] animate-pulse" : ""} />
                <span>Online Presence ({availableCount})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDiscoveryScope("all_registered");
                  setOnlyAvailable(false);
                }}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  discoveryScope === "all_registered"
                    ? "bg-[#18252D] text-white shadow-xs"
                    : "bg-white text-[#6B6B6B] border border-[#E6E2DA] hover:text-[#18252D]"
                }`}
              >
                <Database size={13} />
                <span>All Database Members ({dbProfiles.length})</span>
              </button>
            </div>

            <span className="text-[11px] text-[#888] font-serif">
              {discoveryScope === "online"
                ? "Live presence reconciled with Supabase profiles"
                : "All registered members from profiles table"}
            </span>
          </div>

          {/* Controls & Filter Bar */}
          <div className="bg-white border border-[#E6E2DA] rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#999]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, state, or region..."
                className="w-full bg-[#F7F5F0] border border-[#E6E2DA] rounded-xl pl-10 pr-4 py-2 text-xs sm:text-sm text-[#18252D] placeholder:text-[#999] focus:outline-none focus:border-[#C47D68]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#999] hover:text-[#18252D]"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Filter Dropdowns */}
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              {/* Language Filter */}
              <div className="flex items-center gap-1.5 bg-[#F7F5F0] border border-[#E6E2DA] px-3 py-1.5 rounded-xl">
                <Languages size={14} className="text-[#C47D68]" />
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="bg-transparent text-xs text-[#18252D] font-medium focus:outline-none cursor-pointer"
                >
                  <option value="all">All Languages</option>
                  <option value="Hindi">Hindi</option>
                  <option value="English">English</option>
                  <option value="Kannada">Kannada</option>
                  <option value="Tamil">Tamil</option>
                  <option value="Telugu">Telugu</option>
                  <option value="Bengali">Bengali</option>
                  <option value="Marathi">Marathi</option>
                  <option value="Gujarati">Gujarati</option>
                  <option value="Punjabi">Punjabi</option>
                  <option value="Malayalam">Malayalam</option>
                </select>
              </div>

              {/* Topic Filter */}
              <div className="flex items-center gap-1.5 bg-[#F7F5F0] border border-[#E6E2DA] px-3 py-1.5 rounded-xl">
                <Sparkles size={14} className="text-[#C47D68]" />
                <select
                  value={selectedTopicFilter}
                  onChange={(e) => setSelectedTopicFilter(e.target.value)}
                  className="bg-transparent text-xs text-[#18252D] font-medium focus:outline-none cursor-pointer"
                >
                  <option value="all">All Topics</option>
                  {TOPICS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Available Only Toggle */}
              <button
                type="button"
                onClick={() => setOnlyAvailable(!onlyAvailable)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-medium transition-colors cursor-pointer border ${
                  onlyAvailable
                    ? "bg-[#8B9E82]/15 text-[#5A7350] border-[#8B9E82]/40"
                    : "bg-[#F7F5F0] text-[#6B6B6B] border-[#E6E2DA]"
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${onlyAvailable ? "bg-[#8B9E82]" : "bg-[#999]"}`} />
                <span>Available only</span>
              </button>
            </div>
          </div>

          {/* Active Users List */}
          {filteredUsers.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredUsers.map((person) => {
                const isAvailable = person.availability === "available";
                const isBusy = person.availability === "busy";
                const sharedInterests = person.interests?.filter((i) =>
                  currentUser?.profile?.interests?.includes(i)
                );

                return (
                  <motion.div
                    key={person.userId}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white border border-[#E6E2DA] rounded-3xl p-5 shadow-xs hover:border-[#C47D68]/40 transition-all flex flex-col justify-between group"
                  >
                    <div>
                      {/* User Avatar & Status */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            {person.avatarUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={person.avatarUrl}
                                alt={person.displayName}
                                className="w-12 h-12 rounded-2xl object-cover ring-2 ring-[#E6E2DA]"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#18252D] to-[#344955] text-white flex items-center justify-center font-bold text-base shadow-sm">
                                {person.displayName.slice(0, 1)}
                              </div>
                            )}
                            <span
                              className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full ring-2 ring-white ${
                                isAvailable ? "bg-[#8B9E82]" : isBusy ? "bg-[#E6A15C]" : "bg-[#999]"
                              }`}
                              title={isAvailable ? "Available" : isBusy ? "In conversation" : "Offline"}
                            />
                          </div>

                          <div>
                            <h3 className="font-display font-bold text-base text-[#18252D] leading-tight">
                              {person.displayName}
                            </h3>
                            <p className="text-[11px] text-[#6B6B6B] mt-0.5">
                              {person.state || person.region || "Pan-India"}
                            </p>
                          </div>
                        </div>

                        {/* Availability Pill */}
                        <span
                          className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 ${
                            isAvailable
                              ? "bg-[#8B9E82]/15 text-[#5A7350]"
                              : isBusy
                              ? "bg-[#E6A15C]/15 text-[#B87333]"
                              : "bg-gray-100 text-[#888]"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isAvailable ? "bg-[#8B9E82] animate-ping" : isBusy ? "bg-[#E6A15C]" : "bg-[#999]"
                            }`}
                          />
                          <span>{isAvailable ? "Available" : isBusy ? "In Chat" : "Offline"}</span>
                        </span>
                      </div>

                      {/* Languages */}
                      <div className="mb-3.5">
                        <div className="flex items-center gap-1.5 text-xs text-[#6B6B6B] mb-1.5 flex-wrap">
                          <Languages size={12} className="text-[#C47D68] flex-shrink-0" />
                          <span className="font-medium text-[#18252D]">
                            {getLanguageDisplayName(person.preferredLanguage)}
                          </span>
                          {person.languagesSpoken && person.languagesSpoken.length > 1 && (
                            <span className="text-[11px] text-[#999]">
                              ({person.languagesSpoken
                                .filter((l) => l.toLowerCase() !== person.preferredLanguage?.toLowerCase())
                                .slice(0, 2)
                                .map((l) => getLanguageDisplayName(l))
                                .join(", ")}
                              {person.languagesSpoken.length > 3 ? ` +${person.languagesSpoken.length - 3}` : ""})
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Interests / Topics */}
                      {person.interests && person.interests.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-5">
                          {person.interests.slice(0, 4).map((interest) => {
                            const isShared = currentUser?.profile?.interests?.includes(interest);
                            return (
                              <span
                                key={interest}
                                className={`text-[10px] px-2 py-0.5 rounded-lg font-medium capitalize ${
                                  isShared
                                    ? "bg-[#C47D68]/15 text-[#C47D68] font-bold"
                                    : "bg-[#F7F5F0] text-[#6B6B6B]"
                                }`}
                              >
                                {isShared && "★ "}
                                {interest}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Action Button */}
                    {(() => {
                      const existingPending = outgoingRequestsByRecipient.get(person.userId);
                      return (
                        <button
                          type="button"
                          disabled={!isAvailable}
                          onClick={() => {
                            setInitiatingWithUser(person);
                            setInitiateError("");
                            setRequestNotice("");
                            setActiveOutgoingRequest(existingPending || null);
                          }}
                          className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                            isAvailable
                              ? existingPending
                                ? "bg-[#C47D68] text-white hover:bg-[#b56e5a] shadow-xs cursor-pointer"
                                : "bg-[#18252D] text-white hover:bg-[#C47D68] shadow-xs cursor-pointer"
                              : "bg-[#E6E2DA]/60 text-[#999] cursor-not-allowed"
                          }`}
                        >
                          <MessageCircle size={14} />
                          <span>
                            {!isAvailable
                              ? isBusy
                                ? "Currently In Chat"
                                : "Offline"
                              : existingPending
                              ? "Request Pending"
                              : "Start conversation"}
                          </span>
                        </button>
                      );
                    })()}
                  </motion.div>
                );
              })}
            </div>
          ) : (
            /* Empty State */
            <div className="bg-white border border-[#E6E2DA] rounded-3xl p-10 sm:p-14 text-center max-w-lg mx-auto shadow-xs">
              <div className="w-16 h-16 rounded-full bg-[#C47D68]/10 text-[#C47D68] flex items-center justify-center mx-auto mb-4">
                <Users size={28} />
              </div>
              <h3 className="font-display font-bold text-xl text-[#18252D] mb-2">
                {availableCount === 0 ? "You're the pioneer online!" : "No active members match your filter"}
              </h3>
              <p className="text-xs sm:text-sm text-[#6B6B6B] leading-relaxed font-serif mb-6">
                {availableCount === 0
                  ? `${dbProfiles.length} registered members in Baatchit. When another member signs in or opens the app, their card appears here live in real-time. Switch to 'All Database Members' above to browse registered profiles.`
                  : "Try clearing your search terms or expanding language options to find more participants."}
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                {searchQuery || selectedLanguage !== "all" || selectedTopicFilter !== "all" ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedLanguage("all");
                      setSelectedTopicFilter("all");
                      setOnlyAvailable(false);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#18252D] text-white text-xs font-bold hover:bg-[#243540] transition cursor-pointer"
                  >
                    Reset All Filters
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveTab("radar")}
                    className="px-5 py-2.5 rounded-xl bg-[#C47D68] text-white text-xs font-bold hover:bg-[#b56e5a] transition cursor-pointer flex items-center gap-1.5"
                  >
                    <Compass size={14} />
                    <span>Try Topic Radar Match</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. INITIATE CONVERSATION TOPIC PICKER / REQUEST STATUS MODAL */}
      <AnimatePresence>
        {initiatingWithUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => {
              if (!initiatingLoading && !activeOutgoingRequest) setInitiatingWithUser(null);
            }}
          >
            <motion.div
              initial={{ scale: 0.95, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white border border-[#E6E2DA] rounded-3xl p-6 sm:p-7 w-full max-w-md shadow-2xl relative"
            >
              <button
                type="button"
                onClick={() => setInitiatingWithUser(null)}
                disabled={initiatingLoading}
                className="absolute top-5 right-5 text-[#999] hover:text-[#18252D] cursor-pointer"
              >
                <X size={18} />
              </button>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-[#C47D68]/15 text-[#C47D68] flex items-center justify-center font-bold text-lg overflow-hidden">
                  {initiatingWithUser.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={initiatingWithUser.avatarUrl}
                      alt=""
                      className="w-full h-full rounded-2xl object-cover"
                    />
                  ) : (
                    initiatingWithUser.displayName.slice(0, 1)
                  )}
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg text-[#18252D]">
                    Talk with {initiatingWithUser.displayName}
                  </h3>
                  <p className="text-xs text-[#6B6B6B]">
                    Primary tongue: {getLanguageDisplayName(initiatingWithUser.preferredLanguage)}
                  </p>
                </div>
              </div>

              {activeOutgoingRequest ? (
                <div className="py-4 space-y-4">
                  <div className="bg-[#F7F5F0] border border-[#E6E2DA] rounded-2xl p-5 text-center space-y-3">
                    <div className="w-10 h-10 mx-auto rounded-full border-2 border-[#C47D68] border-t-transparent animate-spin" />
                    <div>
                      <p className="font-display font-bold text-base text-[#18252D]">
                        Waiting for {initiatingWithUser.displayName}
                      </p>
                      <p className="text-xs text-[#6B6B6B] font-serif mt-1">
                        Request sent for <strong>{activeOutgoingRequest.topic}</strong>. You will enter the room automatically as soon as they accept.
                      </p>
                    </div>
                  </div>

                  {initiateError && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 flex items-center gap-2">
                      <AlertCircle size={14} className="flex-shrink-0" />
                      <span>{initiateError}</span>
                    </div>
                  )}

                  <div className="flex gap-3">
                    <button
                      type="button"
                      disabled={initiatingLoading}
                      onClick={handleCancelOutgoingRequest}
                      className="flex-1 py-3 border border-red-200 bg-red-50 text-red-700 rounded-xl text-xs font-bold hover:bg-red-100 transition cursor-pointer"
                    >
                      {initiatingLoading ? "Cancelling..." : "Cancel Request"}
                    </button>
                    <button
                      type="button"
                      disabled={initiatingLoading}
                      onClick={() => setInitiatingWithUser(null)}
                      className="flex-1 py-3 border border-[#E6E2DA] bg-[#F7F5F0] text-[#18252D] rounded-xl text-xs font-semibold hover:bg-[#E6E2DA] transition cursor-pointer"
                    >
                      Keep Browsing
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-xs text-[#6B6B6B] mb-4 font-serif">
                    Pick a conversation realm and send an invitation. Once {initiatingWithUser.displayName} accepts, you will both enter the room together.
                  </p>

                  {/* Topic Selector Grid */}
                  <div className="grid grid-cols-2 gap-2 mb-6 max-h-56 overflow-y-auto pr-1">
                    {TOPICS.map((topic) => {
                      const isSelected = chosenTopicId === topic.id;
                      return (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => setChosenTopicId(topic.id)}
                          className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                            isSelected
                              ? "bg-[#C47D68]/15 border-[#C47D68] ring-1 ring-[#C47D68]"
                              : "bg-[#F7F5F0] border-[#E6E2DA] hover:border-[#18252D]/30"
                          }`}
                        >
                          <TopicIcon topicId={topic.id} size={16} className={isSelected ? "text-[#C47D68]" : "text-[#6B6B6B]"} />
                          <span className={`text-xs font-semibold leading-tight ${isSelected ? "text-[#C47D68]" : "text-[#18252D]"}`}>
                            {topic.title}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {requestNotice && (
                    <div className="mb-4 p-3 bg-[#E6A15C]/15 border border-[#E6A15C]/40 rounded-xl text-xs text-[#8A531E] flex items-center gap-2">
                      <AlertCircle size={14} className="flex-shrink-0" />
                      <span>{requestNotice}</span>
                    </div>
                  )}

                  {initiateError && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 flex items-center gap-2">
                      <AlertCircle size={14} className="flex-shrink-0" />
                      <span>{initiateError}</span>
                    </div>
                  )}

                  <div className="flex gap-3">
                    <button
                      type="button"
                      disabled={initiatingLoading}
                      onClick={() => setInitiatingWithUser(null)}
                      className="flex-1 py-3 border border-[#E6E2DA] bg-[#F7F5F0] text-[#18252D] rounded-xl text-xs font-semibold hover:bg-[#E6E2DA] transition cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={initiatingLoading}
                      onClick={handleStartDirectConversation}
                      className="flex-1 py-3 bg-[#18252D] text-white rounded-xl text-xs font-bold hover:bg-[#C47D68] transition flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                    >
                      {initiatingLoading ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <span>Send Request</span>
                          <ArrowRight size={14} />
                        </>
                      )}
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. TAB: RADAR TOPIC MATCHING */}
      {activeTab === "radar" && (
        <AnimatePresence mode="wait">
          {/* 1. PREFERENCES SCREEN */}
          {screen === "prefs" && (
            <motion.div
              key="prefs"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.4 }}
              className="space-y-10"
            >
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#C47D68]">
                  Topic-Guided Matching
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#18252D] tracking-tight mt-1">
                  Who are you curious about today?
                </h2>
                <p className="text-[#6B6B6B] text-sm sm:text-base font-serif mt-1">
                  Select a topic realm, choose your language comfort, and we&apos;ll introduce you to an authentic partner for a text conversation.
                </p>
              </div>

              {/* A. Photographic Topic Selection */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-display font-bold text-base text-[#18252D]">1. Choose a Topic Realm</h3>
                    <p className="text-xs text-[#6B6B6B]">Each topic features curated icebreakers and thoughtful prompts</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPrefs({ ...prefs, topicId: "random" })}
                    className={`text-xs px-3 py-1.5 rounded-full font-semibold transition-all flex items-center gap-1.5 ${
                      prefs.topicId === "random"
                        ? "bg-[#C47D68] text-white"
                        : "bg-[#F7F5F0] text-[#18252D] hover:bg-[#E6E2DA]"
                    }`}
                  >
                    <Shuffle size={13} /> Surprise Topic
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
                  {TOPICS.map((topic) => {
                    const isSelected = prefs.topicId === topic.id;
                    return (
                      <motion.div
                        key={topic.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setPrefs({ ...prefs, topicId: topic.id })}
                        className={`relative h-40 sm:h-44 rounded-2xl overflow-hidden cursor-pointer transition-all border-2 ${
                          isSelected
                            ? "border-[#C47D68] ring-4 ring-[#C47D68]/20 shadow-lg"
                            : "border-transparent hover:border-[#18252D]/30 shadow-sm"
                        } group`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={topic.imageUrl}
                          alt={topic.title}
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#18252D]/95 via-[#18252D]/40 to-transparent" />

                        {isSelected && (
                          <div className="absolute top-2.5 right-2.5 z-20 w-6 h-6 rounded-full bg-[#C47D68] text-white flex items-center justify-center shadow">
                            <Check size={14} strokeWidth={3} />
                          </div>
                        )}

                        <div className="relative z-10 p-3.5 h-full flex flex-col justify-between text-white">
                          <div className="w-8 h-8 rounded-lg bg-black/30 backdrop-blur-md flex items-center justify-center text-white border border-white/15">
                            <TopicIcon topicId={topic.id} size={18} className="text-white" />
                          </div>
                          <div>
                            <p className="font-display font-bold text-sm text-white leading-tight">
                              {topic.title}
                            </p>
                            <p className="text-white/60 text-[11px] mt-0.5">
                              {topic.questionCount} questions
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* B. Language Preference */}
              <div>
                <h3 className="font-display font-bold text-base text-[#18252D] mb-1">2. Language & Translation</h3>
                <p className="text-xs text-[#6B6B6B] mb-4">India speaks 22+ languages; Baatchit bridges text conversations in real time</p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {LANGUAGE_OPTIONS.map((opt) => {
                    const isSelected = prefs.language === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setPrefs({ ...prefs, language: opt.value as "preferred" | "any" | "practice" })}
                        className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                          isSelected
                            ? "bg-[#C47D68]/10 border-[#C47D68] ring-2 ring-[#C47D68]/20"
                            : "bg-white border-[#E6E2DA] hover:border-[#C47D68]/40"
                        }`}
                      >
                        <div className="flex items-center justify-between w-full mb-2">
                          <span className="font-bold text-sm text-[#18252D]">{opt.label}</span>
                          <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${isSelected ? "border-[#C47D68] bg-[#C47D68]" : "border-[#D8D2C8]"}`}>
                            {isSelected && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                          </div>
                        </div>
                        <p className="text-xs text-[#6B6B6B] leading-relaxed">{opt.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* C. Conversation Mood */}
              <div>
                <h3 className="font-display font-bold text-base text-[#18252D] mb-1">3. Conversation Mood</h3>
                <p className="text-xs text-[#6B6B6B] mb-4">Set the tone for your text exchange</p>

                <div className="flex flex-wrap gap-2.5">
                  {MOOD_OPTIONS.map((opt) => {
                    const isSelected = prefs.mood === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setPrefs({ ...prefs, mood: opt.value })}
                        className={`px-4 py-2.5 rounded-xl border text-xs font-semibold transition-all ${
                          isSelected
                            ? "bg-[#C47D68] text-white border-[#C47D68] shadow-sm"
                            : "bg-white text-[#18252D] border-[#E6E2DA] hover:border-[#C47D68]/40"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* D. Regional Preference */}
              <div>
                <h3 className="font-display font-bold text-base text-[#18252D] mb-1">4. Regional Perspective</h3>
                <p className="text-xs text-[#6B6B6B] mb-4">Discover someone from a specific part of the country, or leave it open</p>

                <div className="flex flex-wrap gap-2">
                  {REGION_OPTIONS.map((r) => {
                    const isSelected = prefs.region === r.value;
                    return (
                      <button
                        key={r.value}
                        type="button"
                        onClick={() => setPrefs({ ...prefs, region: r.value })}
                        className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition-all ${
                          isSelected
                            ? "bg-[#18252D] text-white border-[#18252D] shadow-xs"
                            : "bg-white text-[#6B6B6B] border-[#E6E2DA] hover:border-[#18252D]/30"
                        }`}
                      >
                        {r.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Actions */}
              {radarNoMatchMsg && (
                <div className="p-4 bg-[#E6A15C]/15 border border-[#E6A15C]/40 rounded-2xl text-xs text-[#8A531E] flex items-center gap-2">
                  <AlertCircle size={15} className="flex-shrink-0" />
                  <span>{radarNoMatchMsg}</span>
                </div>
              )}

              <div className="pt-4 border-t border-[#E6E2DA] flex flex-col sm:flex-row gap-4">
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => startMatching(false)}
                  className="flex-1 flex items-center justify-center gap-3 bg-[#18252D] text-white py-4 rounded-2xl font-bold text-base hover:bg-[#243540] transition-colors shadow-lg group cursor-pointer"
                >
                  <span>Start Radar Search</span>
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => startMatching(true)}
                  className="flex items-center justify-center gap-2 border border-[#E6E2DA] bg-white text-[#18252D] px-6 py-4 rounded-2xl text-sm font-semibold hover:border-[#C47D68] hover:text-[#C47D68] transition-all cursor-pointer shadow-sm"
                >
                  <Shuffle size={16} /> Complete Surprise
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* 2. MATCHING RADAR SCREEN */}
          {screen === "matching" && (
            <motion.div
              key="matching"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-16 sm:py-24 flex flex-col items-center text-center max-w-lg mx-auto"
            >
              <div className="relative w-64 h-64 mb-10 flex items-center justify-center">
                <motion.div
                  animate={{ scale: [1, 1.25, 1], opacity: [0.15, 0.4, 0.15] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute inset-0 rounded-full border-2 border-[#C47D68]/40"
                />
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-4 rounded-full border border-dashed border-[#18252D]/20"
                />

                <div className="relative z-10 w-28 h-28 rounded-full p-1 bg-gradient-to-tr from-[#C47D68] to-[#8B9E82] shadow-2xl">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={currentCyclingProfile.id}
                      src={currentCyclingProfile.avatarUrl}
                      alt={currentCyclingProfile.displayName}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.4 }}
                      className="w-full h-full rounded-full object-cover"
                    />
                  </AnimatePresence>
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#8B9E82] border-2 border-white flex items-center justify-center">
                    <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                  </div>
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={stageIdx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="mb-8"
                >
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#18252D] mb-2">
                    {SEARCHING_STAGES[stageIdx].text}
                  </h2>
                  <p className="text-sm text-[#6B6B6B] font-serif">
                    {SEARCHING_STAGES[stageIdx].sub}
                  </p>
                </motion.div>
              </AnimatePresence>

              <button
                type="button"
                onClick={() => setScreen("prefs")}
                className="text-xs text-[#999] hover:text-[#18252D] transition-colors"
              >
                Cancel search
              </button>
            </motion.div>
          )}

          {/* 3. MATCHED RESULT SCREEN */}
          {screen === "matched" && (radarRealMatch || (isDemoSession && match)) && (() => {
            const displayMatch = !isDemoSession && radarRealMatch
              ? {
                  displayName: radarRealMatch.displayName,
                  avatarUrl: radarRealMatch.avatarUrl,
                  location: radarRealMatch.state || radarRealMatch.region || "India",
                  lang: getLanguageDisplayName(radarRealMatch.preferredLanguage),
                  bio: "Online and available for a conversation.",
                  interests: radarRealMatch.interests || [],
                }
              : {
                  displayName: match!.displayName,
                  avatarUrl: match!.avatarUrl,
                  location: match!.state,
                  lang: match!.preferredLanguage,
                  bio: match!.bio,
                  interests: match!.interests,
                };
            return (
              <motion.div
                key="matched"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="max-w-md mx-auto py-8 text-center space-y-6"
              >
                <div className="w-24 h-24 mx-auto rounded-3xl overflow-hidden ring-4 ring-[#C47D68]/20 shadow-xl bg-[#18252D] text-white flex items-center justify-center font-bold text-2xl">
                  {displayMatch.avatarUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={displayMatch.avatarUrl} alt={displayMatch.displayName} className="w-full h-full object-cover" />
                  ) : (
                    displayMatch.displayName.slice(0, 1)
                  )}
                </div>

                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#C47D68]">
                    Partner Found
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#18252D] mt-1">
                    {displayMatch.displayName}
                  </h2>
                  <p className="text-xs text-[#6B6B6B] mt-0.5">
                    {displayMatch.location} · Native language: {displayMatch.lang}
                  </p>
                </div>

                <div className="bg-white border border-[#E6E2DA] rounded-2xl p-5 text-left shadow-xs">
                  <p className="text-xs text-[#6B6B6B] font-serif italic mb-3">
                    &ldquo;{displayMatch.bio}&rdquo;
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {displayMatch.interests.map((interest) => (
                      <span key={interest} className="text-[10px] bg-[#F7F5F0] text-[#18252D] px-2.5 py-1 rounded-lg font-medium">
                        #{interest}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={startTalking}
                    className="w-full py-4 rounded-2xl bg-[#18252D] text-white font-bold text-sm hover:bg-[#C47D68] transition-colors flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                  >
                    <span>{isDemoSession ? "Enter Conversation Room" : "Send Conversation Request"}</span>
                    <ArrowRight size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={tryAnother}
                    className="text-xs text-[#6B6B6B] hover:text-[#18252D] transition-colors py-2 cursor-pointer"
                  >
                    Try someone else
                  </button>
                </div>
              </motion.div>
            );
          })()}
        </AnimatePresence>
      )}
    </div>
  );
}

export default function FindPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#C47D68] border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <FindPageInner />
    </Suspense>
  );
}
