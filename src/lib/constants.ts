export const FIXED_TOPICS = [
  "JavaScript",
  "Python",
  "DSA",
  "Web Development",
  "Other",
] as const;

export type FixedTopic = (typeof FIXED_TOPICS)[number];

export const SKILL_LEVELS = ["beginner", "intermediate", "advanced"] as const;
export type SkillLevel = (typeof SKILL_LEVELS)[number];

export const TIME_SLOTS = ["morning", "afternoon", "evening", "night"] as const;
export type TimeSlot = (typeof TIME_SLOTS)[number];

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

export const STUDY_GOALS = [
  { value: "skill", label: "Learn a skill" },
  { value: "exam", label: "Prepare for an exam" },
  { value: "college_subject", label: "A college subject" },
  { value: "other", label: "Other" },
] as const;
export type StudyGoalValue = (typeof STUDY_GOALS)[number]["value"];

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
