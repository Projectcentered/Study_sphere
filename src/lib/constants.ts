export const TOPICS = [
  "JavaScript",
  "Python",
  "Java",
  "C/C++",
  "DSA",
  "Web Development",
  "SQL and Databases",
  "Machine Learning",
  "Other",
] as const;
export type Topic = (typeof TOPICS)[number];
// Backward compatibility alias
export const FIXED_TOPICS = TOPICS;
export type FixedTopic = Topic;

export const LEVELS = ["beginner", "intermediate", "advanced"] as const;
export type Level = (typeof LEVELS)[number];
// Backward compatibility alias
export const SKILL_LEVELS = LEVELS;
export type SkillLevel = Level;

export const DAYS = [
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
  "sun",
] as const;
export type Day = (typeof DAYS)[number];
// Backward compatibility alias
export const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;
export type DayOfWeek = (typeof DAYS_OF_WEEK)[number];

export const SLOTS = ["morning", "afternoon", "evening", "night"] as const;
export type Slot = (typeof SLOTS)[number];
// Backward compatibility alias
export const TIME_SLOTS = SLOTS;
export type TimeSlot = Slot;

export const GOALS = [
  "skill",
  "exam",
  "college_subject",
  "other",
] as const;
export type Goal = (typeof GOALS)[number];
export const STUDY_GOALS = [
  { value: "skill", label: "Learn a skill" },
  { value: "exam", label: "Prepare for an exam" },
  { value: "college_subject", label: "A college subject" },
  { value: "other", label: "Other" },
] as const;
export type StudyGoalValue = Goal;

export const MAX_REQUESTS_PER_DAY = 10;
export const MAX_MESSAGE_WORDS = 40;

export const USER_ROLES = ["student", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const USER_STATUSES = ["active", "suspended"] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export const REQUEST_STATUSES = ["pending", "accepted", "declined"] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const SCHEDULE_STATUSES = ["proposed", "confirmed", "declined"] as const;
export type ScheduleStatus = (typeof SCHEDULE_STATUSES)[number];

export const REPORT_STATUSES = ["open", "reviewed"] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const REPORT_REASONS = [
  { value: "harassment", label: "Harassment or Bullying" },
  { value: "inappropriate_content", label: "Inappropriate or Offensive Content" },
  { value: "spam", label: "Spam or Commercial Solicitation" },
  { value: "fake_profile", label: "Fake Profile or Impersonation" },
  { value: "underage", label: "User Appears Under 18" },
  { value: "other", label: "Other Rule Violation" },
] as const;

export const REPORT_REASON_VALUES = [
  "harassment",
  "inappropriate_content",
  "spam",
  "fake_profile",
  "underage",
  "other",
] as const;
export type ReportReason = (typeof REPORT_REASON_VALUES)[number];

export const MATCH_BUCKETS = {
  GREAT: "Great Match",
  GOOD: "Good Match",
  FAIR: "Fair Match",
  LOW: "Low Match",
} as const;
export type MatchBucket = (typeof MATCH_BUCKETS)[keyof typeof MATCH_BUCKETS];
