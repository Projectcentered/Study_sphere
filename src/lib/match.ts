import type { Profile, MatchScoreBreakdown } from "@/types";

export function calculateMatchScore(
  currentProfile: Profile,
  peerProfile: Profile
): MatchScoreBreakdown {
  void currentProfile;
  void peerProfile;
  return {
    total: 0,
    topicScore: 0,
    levelScore: 0,
    daysScore: 0,
    availabilityScore: 0,
    goalScore: 0,
    bucket: "Low Match",
  };
}
