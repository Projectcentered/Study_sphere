import type { ObjectId } from "mongodb";
import type {
  UserRole,
  UserStatus,
  SkillLevel,
  DayOfWeek,
  TimeSlot,
  StudyGoalValue,
  RequestStatus,
  ScheduleStatus,
  ReportStatus,
} from "@/lib/constants";

export interface User {
  _id: ObjectId;
  name: string;
  email: string;
  emailVerified: boolean;
  role: UserRole;
  dateOfBirth: Date;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface TopicItem {
  topic: string;
  level: SkillLevel;
  studyingSince: Date;
}

export interface AvailabilitySlot {
  day: DayOfWeek;
  slot: TimeSlot;
}

export interface Profile {
  _id?: ObjectId;
  userId: ObjectId;
  institution?: string;
  topics: TopicItem[];
  availability: AvailabilitySlot[];
  goal: StudyGoalValue;
  bio: string;
  profileComplete: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface StudyRequest {
  _id?: ObjectId;
  fromUserId: ObjectId;
  toUserId: ObjectId;
  topic: string;
  message: string;
  status: RequestStatus;
  matchScore: number;
  createdAt: Date;
  respondedAt?: Date;
}

export interface Message {
  _id?: ObjectId;
  requestId: ObjectId;
  senderId: ObjectId;
  text: string;
  createdAt: Date;
}

export interface Schedule {
  _id?: ObjectId;
  requestId: ObjectId;
  proposedBy: ObjectId;
  startsAt: Date;
  repeatWeekly: boolean;
  reminderSentAt?: Date;
  status: ScheduleStatus;
  createdAt?: Date;
}

export interface Report {
  _id?: ObjectId;
  reporterId: ObjectId;
  reportedUserId: ObjectId;
  reason: string;
  status: ReportStatus;
  createdAt: Date;
}

export interface Block {
  _id?: ObjectId;
  blockerId: ObjectId;
  blockedId: ObjectId;
  createdAt: Date;
}

export type MatchBucket = "Great Match" | "Good Match" | "Fair Match" | "Low Match";

export interface MatchScoreBreakdown {
  total: number;
  topicScore: number;
  levelScore: number;
  daysScore: number;
  availabilityScore: number;
  goalScore: number;
  bucket: MatchBucket;
}

export interface Session {
  id: string;
  userId: string;
  expiresAt: Date;
}
