import type {
  Profile,
  TopicItem,
  AvailabilitySlot,
  MatchResult,
  MatchBucket,
  MatchBreakdown,
  Level,
} from "@/types";
import { MATCH_BUCKETS } from "./constants";

const LEVEL_RANKS: Record<Level, number> = {
  beginner: 0,
  intermediate: 1,
  advanced: 2,
};

/**
 * Calculates days studying from a Date, ISO string, or numeric day count.
 */
function parseDaysStudying(val: Date | string | number | undefined): number {
  if (val === undefined || val === null) {
    return 0;
  }
  if (typeof val === "number") {
    return Math.max(0, val);
  }
  const date = new Date(val);
  if (isNaN(date.getTime())) {
    return 0;
  }
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

/**
 * Computes the rule-based Study Match score (0 to 100) between two profiles.
 * Follows PRD Section 6:
 * - Same topic (35): 1 shared topic = 25, 2 = 30, 3+ = 35. None = returns null.
 * - Level match (20): Same level = 20, 1 apart = 10, 2 apart = 0 (on best-matching shared topic).
 * - Days studying (15): d = difference in days. Points = 15 * max(0, 1 - d/90).
 * - Availability overlap (20): 2+ shared slots = 20, 1 = 10, 0 = 0.
 * - Study goal (10): Same goal = 10, otherwise 0.
 *
 * Final score is rounded to the nearest integer.
 * Buckets:
 * - Great Match: 80 to 100
 * - Good Match: 60 to 79
 * - Fair Match: 40 to 59
 * - Low Match: below 40
 */
export function computeStudyMatch(a: Profile, b: Profile): MatchResult | null {
  if (!a || !b || !a.topics || !b.topics) {
    return null;
  }

  // 1. Same topic (35 points max)
  const sharedTopicPairs: {
    topic: string;
    itemA: TopicItem;
    itemB: TopicItem;
  }[] = [];

  for (const itemA of a.topics) {
    const topicNormA = (itemA.topic || "").trim().toLowerCase();
    if (!topicNormA) continue;

    for (const itemB of b.topics) {
      const topicNormB = (itemB.topic || "").trim().toLowerCase();
      if (topicNormA === topicNormB) {
        sharedTopicPairs.push({
          topic: itemA.topic,
          itemA,
          itemB,
        });
        break; // Match once per itemA
      }
    }
  }

  if (sharedTopicPairs.length === 0) {
    return null;
  }

  let topicPoints = 0;
  if (sharedTopicPairs.length === 1) {
    topicPoints = 25;
  } else if (sharedTopicPairs.length === 2) {
    topicPoints = 30;
  } else {
    topicPoints = 35;
  }

  // 2. Level match (20 points max) & 3. Days studying (15 points max)
  // Evaluate each shared topic to find the best-matching shared topic
  let bestLevelPoints = -1;
  let bestDaysPoints = -1;
  let bestDaysDifference = 0;
  let bestSharedTopic = sharedTopicPairs[0].topic;

  for (const pair of sharedTopicPairs) {
    const rankA = LEVEL_RANKS[pair.itemA.level as Level] ?? 0;
    const rankB = LEVEL_RANKS[pair.itemB.level as Level] ?? 0;
    const levelDiff = Math.abs(rankA - rankB);

    let levelPts = 0;
    if (levelDiff === 0) {
      levelPts = 20;
    } else if (levelDiff === 1) {
      levelPts = 10;
    } else {
      levelPts = 0;
    }

    const daysA = parseDaysStudying(pair.itemA.studyingSince);
    const daysB = parseDaysStudying(pair.itemB.studyingSince);
    const d = Math.abs(daysA - daysB);
    const daysPts = 15 * Math.max(0, 1 - d / 90);

    // Best-matching shared topic prioritizes level match, then days studying
    const candidateCombined = levelPts + daysPts;
    const currentBestCombined = bestLevelPoints + bestDaysPoints;

    if (candidateCombined > currentBestCombined) {
      bestLevelPoints = levelPts;
      bestDaysPoints = daysPts;
      bestDaysDifference = d;
      bestSharedTopic = pair.topic;
    }
  }

  // 4. Availability overlap (20 points max)
  const normSlot = (s: AvailabilitySlot) =>
    `${(s.day || "").trim().toLowerCase()}_${(s.slot || "").trim().toLowerCase()}`;

  const availabilitySetB = new Set((b.availability || []).map(normSlot));
  const seenSlotsA = new Set<string>();
  let sharedSlotsCount = 0;

  for (const slotA of a.availability || []) {
    const key = normSlot(slotA);
    if (!seenSlotsA.has(key)) {
      seenSlotsA.add(key);
      if (availabilitySetB.has(key)) {
        sharedSlotsCount++;
      }
    }
  }

  let availabilityPoints = 0;
  if (sharedSlotsCount >= 2) {
    availabilityPoints = 20;
  } else if (sharedSlotsCount === 1) {
    availabilityPoints = 10;
  } else {
    availabilityPoints = 0;
  }

  // 5. Study goal (10 points max)
  const goalA = (a.goal || "").trim().toLowerCase();
  const goalB = (b.goal || "").trim().toLowerCase();
  const goalPoints = goalA && goalB && goalA === goalB ? 10 : 0;

  // Final score calculation
  const rawTotal =
    topicPoints +
    bestLevelPoints +
    bestDaysPoints +
    availabilityPoints +
    goalPoints;
  const score = Math.round(rawTotal);

  // Bucket classification
  let bucket: MatchBucket;
  if (score >= 80) {
    bucket = MATCH_BUCKETS.GREAT;
  } else if (score >= 60) {
    bucket = MATCH_BUCKETS.GOOD;
  } else if (score >= 40) {
    bucket = MATCH_BUCKETS.FAIR;
  } else {
    bucket = MATCH_BUCKETS.LOW;
  }

  const breakdown: MatchBreakdown = {
    topicPoints,
    levelPoints: bestLevelPoints,
    daysPoints: Math.round(bestDaysPoints * 100) / 100,
    availabilityPoints,
    goalPoints,
    bestSharedTopic,
    sharedTopicsCount: sharedTopicPairs.length,
    sharedSlotsCount,
    daysDifference: bestDaysDifference,
  };

  return {
    score,
    bucket,
    breakdown,
  };
}

/**
 * Backward compatibility alias for UI/legacy code.
 */
export function calculateMatchScore(
  currentProfile: Profile,
  peerProfile: Profile
) {
  const result = computeStudyMatch(currentProfile, peerProfile);
  if (!result) {
    return {
      total: 0,
      topicScore: 0,
      levelScore: 0,
      daysScore: 0,
      availabilityScore: 0,
      goalScore: 0,
      bucket: MATCH_BUCKETS.LOW,
    };
  }
  return {
    total: result.score,
    topicScore: result.breakdown.topicPoints,
    levelScore: result.breakdown.levelPoints,
    daysScore: result.breakdown.daysPoints,
    availabilityScore: result.breakdown.availabilityPoints,
    goalScore: result.breakdown.goalPoints,
    bucket: result.bucket,
  };
}
