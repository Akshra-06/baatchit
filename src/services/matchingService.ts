// ============================================================
// DEMO MATCHING SERVICE
// Replace with real matching API (websockets / queue).
// ============================================================

import type { MatchProfile, MatchingPreferences, MatchingStatus } from "@/types";
import { MOCK_MATCH_PROFILES } from "@/data/mockUsers";

export const matchingService = {
  /** Simulate finding a match (replace with real queue subscription) */
  async findMatch(
    preferences: MatchingPreferences,
    onStatusChange: (status: MatchingStatus) => void,
  ): Promise<MatchProfile> {
    onStatusChange("searching");
    await new Promise((r) => setTimeout(r, 1200));

    onStatusChange("found");
    await new Promise((r) => setTimeout(r, 800));

    // Filter by topic interest if possible
    let candidates = MOCK_MATCH_PROFILES.filter((p) =>
      p.interests.includes(preferences.topicId),
    );
    if (candidates.length === 0) candidates = MOCK_MATCH_PROFILES;

    const match = candidates[Math.floor(Math.random() * candidates.length)];
    onStatusChange("connecting");
    await new Promise((r) => setTimeout(r, 600));
    onStatusChange("connected");
    return match;
  },

  /** Get a random match without preferences */
  async findRandomMatch(onStatusChange: (status: MatchingStatus) => void): Promise<MatchProfile> {
    onStatusChange("searching");
    await new Promise((r) => setTimeout(r, 1000));
    onStatusChange("found");
    await new Promise((r) => setTimeout(r, 600));
    const match = MOCK_MATCH_PROFILES[Math.floor(Math.random() * MOCK_MATCH_PROFILES.length)];
    onStatusChange("connected");
    return match;
  },
};
