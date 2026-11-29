import type { ObjectId } from "mongodb";
import type {
  Topic,
  Level,
  Day,
  Slot,
  Goal,
  UserRole,
  UserStatus,
  RequestStatus,
  ScheduleStatus,
  ReportStatus,
  MatchBucket,
} from "@/lib/constants";

export type {
  Topic,
  Level,
  Day,
  Slot,
  Goal,
  UserRole,
  UserStatus,
  RequestStatus,
  ScheduleStatus,
  ReportStatus,
  MatchBucket,
};

export interface User {
  _id: ObjectId | string;
  name: string;
  email: string;
  emailVerified: boolean;
  role: UserRole;
  dateOfBirth: Date;
  status: UserStatus;
  isDemo?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TopicItem {
  topic: Topic | string;
  level: Level;
  studyingSince: Date | string | number;
}

export interface AvailabilitySlot {
  day: Day | string;
  slot: Slot | string;
}

export interface Profile {
  _id?: ObjectId | string;
  userId: ObjectId | string;
  institution?: string;
  topics: TopicItem[];
  availability: AvailabilitySlot[];
  goal: Goal | string;
  bio?: string;
  profileComplete: boolean;
  isDemo?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface StudyRequest {
  _id?: ObjectId | string;
  fromUserId: ObjectId | string;
  toUserId: ObjectId | string;
  topic: string;
  message: string;
  status: RequestStatus;
  matchScore: number;
  isDemo?: boolean;
  createdAt: Date;
  respondedAt?: Date;
}

export interface Message {
  _id?: ObjectId | string;
  requestId: ObjectId | string;
  senderId: ObjectId | string;
  text: string;
  isDemo?: boolean;
  createdAt: Date;
}

export interface Schedule {
  _id?: ObjectId | string;
  requestId: ObjectId | string;
  proposedBy: ObjectId | string;
  startsAt: Date;
  repeatWeekly: boolean;
  reminderSentAt?: Date;
  nextStartsAt?: Date;
  status: ScheduleStatus;
  isDemo?: boolean;
  createdAt?: Date;
}

export interface Report {
  _id?: ObjectId | string;
  reporterId: ObjectId | string;
  reportedUserId: ObjectId | string;
  reason: string;
  details?: string;
  status: ReportStatus;
  reviewedBy?: ObjectId | string;
  reviewedAt?: Date;
  createdAt: Date;
}

export interface Block {
  _id?: ObjectId | string;
  blockerId: ObjectId | string;
  blockedId: ObjectId | string;
  createdAt: Date;
}

export interface MatchBreakdown {
  topicPoints: number;
  levelPoints: number;
  daysPoints: number;
  availabilityPoints: number;
  goalPoints: number;
  bestSharedTopic?: string;
  sharedTopicsCount: number;
  sharedSlotsCount: number;
  daysDifference?: number;
}

export interface MatchResult {
  score: number;
  bucket: MatchBucket;
  breakdown: MatchBreakdown;
}

export interface Session {
  id: string;
  userId: string;
  expiresAt: Date;
}
