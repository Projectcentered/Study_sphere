import { describe, it, expect } from "vitest";
import { computeStudyMatch } from "../match";
import type { Profile } from "@/types";

describe("computeStudyMatch Unit Tests", () => {
  it("computes expected score 88 (Great) for Test Case 1", () => {
    // A: JavaScript beginner, studying for 10 days
    // B: JavaScript beginner, 20 days
    // Shared: 2 availability slots and the same goal
    const profileA: Profile = {
      userId: "user_a",
      topics: [
        {
          topic: "JavaScript",
          level: "beginner",
          studyingSince: 10,
        },
      ],
      availability: [
        { day: "mon", slot: "morning" },
        { day: "wed", slot: "evening" },
      ],
      goal: "skill",
      bio: "Learning JS",
      profileComplete: true,
    };

    const profileB: Profile = {
      userId: "user_b",
      topics: [
        {
          topic: "JavaScript",
          level: "beginner",
          studyingSince: 20,
        },
      ],
      availability: [
        { day: "mon", slot: "morning" },
        { day: "wed", slot: "evening" },
      ],
      goal: "skill",
      bio: "Learning JS too",
      profileComplete: true,
    };

    const result = computeStudyMatch(profileA, profileB);
    expect(result).not.toBeNull();
    if (!result) return;

    // Breakdown verification:
    // Topic: 25 (1 shared topic)
    // Level: 20 (both beginner)
    // Days: 15 * (1 - 10/90) = 15 * (80/90) = 13.33
    // Availability: 20 (2 shared slots)
    // Goal: 10 (both 'skill')
    // Raw sum = 88.33 -> round to 88
    expect(result.score).toBe(88);
    expect(result.bucket).toBe("Great Match");
    expect(result.breakdown.topicPoints).toBe(25);
    expect(result.breakdown.levelPoints).toBe(20);
    expect(result.breakdown.daysPoints).toBeCloseTo(13.33, 1);
    expect(result.breakdown.availabilityPoints).toBe(20);
    expect(result.breakdown.goalPoints).toBe(10);
    expect(result.breakdown.sharedTopicsCount).toBe(1);
    expect(result.breakdown.sharedSlotsCount).toBe(2);
  });

  it("computes expected score 35 (Low) for Test Case 2", () => {
    // A: JavaScript beginner, 10 days
    // B: JavaScript advanced, 200 days
    // Shared: 1 slot and different goals
    const profileA: Profile = {
      userId: "user_a",
      topics: [
        {
          topic: "JavaScript",
          level: "beginner",
          studyingSince: 10,
        },
      ],
      availability: [{ day: "mon", slot: "morning" }],
      goal: "skill",
      bio: "JS beginner",
      profileComplete: true,
    };

    const profileB: Profile = {
      userId: "user_b",
      topics: [
        {
          topic: "JavaScript",
          level: "advanced",
          studyingSince: 200,
        },
      ],
      availability: [
        { day: "mon", slot: "morning" },
        { day: "fri", slot: "night" },
      ],
      goal: "exam",
      bio: "JS pro",
      profileComplete: true,
    };

    const result = computeStudyMatch(profileA, profileB);
    expect(result).not.toBeNull();
    if (!result) return;

    // Breakdown verification:
    // Topic: 25 (1 shared topic)
    // Level: 0 (beginner vs advanced = 2 levels apart)
    // Days: 0 (d = 190 > 90)
    // Availability: 10 (1 shared slot)
    // Goal: 0 (skill vs exam)
    // Sum = 25 + 0 + 0 + 10 + 0 = 35
    expect(result.score).toBe(35);
    expect(result.bucket).toBe("Low Match");
    expect(result.breakdown.topicPoints).toBe(25);
    expect(result.breakdown.levelPoints).toBe(0);
    expect(result.breakdown.daysPoints).toBe(0);
    expect(result.breakdown.availabilityPoints).toBe(10);
    expect(result.breakdown.goalPoints).toBe(0);
  });

  it("returns null when there are no shared topics", () => {
    const profileA: Profile = {
      userId: "user_a",
      topics: [{ topic: "Python", level: "intermediate", studyingSince: 30 }],
      availability: [{ day: "mon", slot: "morning" }],
      goal: "skill",
      bio: "",
      profileComplete: true,
    };

    const profileB: Profile = {
      userId: "user_b",
      topics: [{ topic: "DSA", level: "intermediate", studyingSince: 30 }],
      availability: [{ day: "mon", slot: "morning" }],
      goal: "skill",
      bio: "",
      profileComplete: true,
    };

    const result = computeStudyMatch(profileA, profileB);
    expect(result).toBeNull();
  });

  it("handles empty availability gracefully (0 availability points)", () => {
    const profileA: Profile = {
      userId: "user_a",
      topics: [{ topic: "Python", level: "beginner", studyingSince: 10 }],
      availability: [],
      goal: "skill",
      bio: "",
      profileComplete: true,
    };

    const profileB: Profile = {
      userId: "user_b",
      topics: [{ topic: "Python", level: "beginner", studyingSince: 10 }],
      availability: [{ day: "tue", slot: "night" }],
      goal: "skill",
      bio: "",
      profileComplete: true,
    };

    const result = computeStudyMatch(profileA, profileB);
    expect(result).not.toBeNull();
    if (!result) return;

    expect(result.breakdown.availabilityPoints).toBe(0);
    expect(result.breakdown.sharedSlotsCount).toBe(0);
    // Topic: 25, Level: 20, Days: 15, Avail: 0, Goal: 10 -> Total = 70 ("Good Match")
    expect(result.score).toBe(70);
    expect(result.bucket).toBe("Good Match");
  });

  it("supports 'Other' topic matching", () => {
    const profileA: Profile = {
      userId: "user_a",
      topics: [{ topic: "Other", level: "intermediate", studyingSince: 40 }],
      availability: [
        { day: "sat", slot: "morning" },
        { day: "sun", slot: "evening" },
      ],
      goal: "college_subject",
      bio: "",
      profileComplete: true,
    };

    const profileB: Profile = {
      userId: "user_b",
      topics: [{ topic: "Other", level: "intermediate", studyingSince: 40 }],
      availability: [
        { day: "sat", slot: "morning" },
        { day: "sun", slot: "evening" },
      ],
      goal: "college_subject",
      bio: "",
      profileComplete: true,
    };

    const result = computeStudyMatch(profileA, profileB);
    expect(result).not.toBeNull();
    if (!result) return;

    // 1 shared topic: 25, same level: 20, d=0: 15, 2 slots: 20, same goal: 10 -> 90 ("Great Match")
    expect(result.score).toBe(90);
    expect(result.bucket).toBe("Great Match");
    expect(result.breakdown.bestSharedTopic).toBe("Other");
  });

  it("awards 35 points for 3 or more shared topics and chooses best matching level", () => {
    const profileA: Profile = {
      userId: "user_a",
      topics: [
        { topic: "JavaScript", level: "beginner", studyingSince: 10 },
        { topic: "Python", level: "intermediate", studyingSince: 30 },
        { topic: "DSA", level: "advanced", studyingSince: 60 },
      ],
      availability: [{ day: "wed", slot: "night" }],
      goal: "exam",
      bio: "",
      profileComplete: true,
    };

    const profileB: Profile = {
      userId: "user_b",
      topics: [
        { topic: "JavaScript", level: "advanced", studyingSince: 100 }, // 2 levels apart
        { topic: "Python", level: "intermediate", studyingSince: 30 }, // exactly same level & 0 days diff!
        { topic: "DSA", level: "beginner", studyingSince: 10 }, // 2 levels apart
      ],
      availability: [{ day: "wed", slot: "night" }],
      goal: "exam",
      bio: "",
      profileComplete: true,
    };

    const result = computeStudyMatch(profileA, profileB);
    expect(result).not.toBeNull();
    if (!result) return;

    // 3 shared topics: 35
    expect(result.breakdown.sharedTopicsCount).toBe(3);
    expect(result.breakdown.topicPoints).toBe(35);
    // Best matching topic should be Python (level same: 20, d=0: 15)
    expect(result.breakdown.bestSharedTopic).toBe("Python");
    expect(result.breakdown.levelPoints).toBe(20);
    expect(result.breakdown.daysPoints).toBe(15);
    // 1 slot: 10, same goal: 10
    // Total = 35 + 20 + 15 + 10 + 10 = 90
    expect(result.score).toBe(90);
    expect(result.bucket).toBe("Great Match");
  });

  it("awards 10 points for one level apart (e.g. beginner vs intermediate)", () => {
    const profileA: Profile = {
      userId: "user_a",
      topics: [{ topic: "Web Development", level: "beginner", studyingSince: 10 }],
      availability: [],
      goal: "skill",
      bio: "",
      profileComplete: true,
    };

    const profileB: Profile = {
      userId: "user_b",
      topics: [{ topic: "Web Development", level: "intermediate", studyingSince: 10 }],
      availability: [],
      goal: "other",
      bio: "",
      profileComplete: true,
    };

    const result = computeStudyMatch(profileA, profileB);
    expect(result).not.toBeNull();
    if (!result) return;

    expect(result.breakdown.levelPoints).toBe(10);
    // Topic: 25, Level: 10, Days: 15, Avail: 0, Goal: 0 -> Total = 50 ("Fair Match")
    expect(result.score).toBe(50);
    expect(result.bucket).toBe("Fair Match");
  });

  it("correctly handles Date instances for studyingSince", () => {
    const now = new Date();
    const date10DaysAgo = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000);
    const date20DaysAgo = new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000);

    const profileA: Profile = {
      userId: "user_a",
      topics: [{ topic: "SQL and Databases", level: "intermediate", studyingSince: date10DaysAgo }],
      availability: [{ day: "mon", slot: "morning" }, { day: "fri", slot: "evening" }],
      goal: "skill",
      bio: "",
      profileComplete: true,
    };

    const profileB: Profile = {
      userId: "user_b",
      topics: [{ topic: "SQL and Databases", level: "intermediate", studyingSince: date20DaysAgo }],
      availability: [{ day: "mon", slot: "morning" }, { day: "fri", slot: "evening" }],
      goal: "skill",
      bio: "",
      profileComplete: true,
    };

    const result = computeStudyMatch(profileA, profileB);
    expect(result).not.toBeNull();
    if (!result) return;

    // d = |10 - 20| = 10 days
    expect(result.score).toBe(88);
    expect(result.bucket).toBe("Great Match");
  });
});
