import { z } from "zod";
import {
  LEVELS,
  DAYS,
  SLOTS,
  GOALS,
  MAX_MESSAGE_WORDS,
  REQUEST_STATUSES,
  SCHEDULE_STATUSES,
  REPORT_STATUSES,
  REPORT_REASON_VALUES,
} from "./constants";

export const topicItemSchema = z.object({
  topic: z.string().min(1, "Topic is required"),
  level: z.enum(LEVELS),
  studyingSince: z.union([z.number(), z.coerce.date(), z.string()]),
});

export const availabilitySlotSchema = z.object({
  day: z.enum(DAYS),
  slot: z.enum(SLOTS),
});

export const profileInputSchema = z.object({
  institution: z.string().max(100).optional().default(""),
  topics: z
    .array(topicItemSchema)
    .min(1, "At least one study topic is required")
    .max(10, "Maximum 10 topics allowed"),
  availability: z
    .array(availabilitySlotSchema)
    .min(1, "At least one availability slot is required"),
  goal: z.enum(GOALS),
  bio: z
    .string()
    .max(300, "Bio cannot exceed 300 characters")
    .optional()
    .default(""),
});

export const profileSchema = profileInputSchema.extend({
  userId: z.union([z.string(), z.any()]),
  profileComplete: z.boolean(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export const studyRequestInputSchema = z.object({
  toUserId: z.string().min(1, "Target peer ID is required"),
  topic: z.string().min(1, "Topic is required"),
  message: z
    .string()
    .min(1, "Message is required")
    .refine(
      (val) => {
        const words = val.trim().split(/\s+/).filter(Boolean);
        return words.length <= MAX_MESSAGE_WORDS;
      },
      {
        message: `Message cannot exceed ${MAX_MESSAGE_WORDS} words`,
      }
    ),
});

export const studyRequestSchema = studyRequestInputSchema.extend({
  fromUserId: z.union([z.string(), z.any()]),
  status: z.enum(REQUEST_STATUSES),
  matchScore: z.number().min(0).max(100),
  createdAt: z.date(),
  respondedAt: z.date().optional(),
});

export const messageInputSchema = z.object({
  requestId: z.string().min(1, "Request ID is required"),
  text: z
    .string()
    .min(1, "Message text is required")
    .max(1000, "Message cannot exceed 1000 characters"),
});

export const messageSchema = messageInputSchema.extend({
  senderId: z.union([z.string(), z.any()]),
  createdAt: z.date(),
});

export const scheduleInputSchema = z.object({
  requestId: z.string().min(1, "Request ID is required"),
  startsAt: z.coerce.date(),
  repeatWeekly: z.boolean().default(false),
});

export const scheduleSchema = scheduleInputSchema.extend({
  proposedBy: z.union([z.string(), z.any()]),
  reminderSentAt: z.date().optional(),
  nextStartsAt: z.date().optional(),
  status: z.enum(SCHEDULE_STATUSES),
  createdAt: z.date().optional(),
});

export const reportInputSchema = z.object({
  reportedUserId: z.string().min(1, "Reported user ID is required"),
  reason: z.enum(REPORT_REASON_VALUES, {
    message: "Please select a valid report reason",
  }),
  details: z
    .string()
    .max(500, "Details cannot exceed 500 characters")
    .optional()
    .default(""),
});

export const reportSchema = reportInputSchema.extend({
  reporterId: z.union([z.string(), z.any()]),
  status: z.enum(REPORT_STATUSES),
  reviewedBy: z.string().optional(),
  reviewedAt: z.date().optional(),
  createdAt: z.date(),
});

export const requestResponseSchema = z.object({
  status: z.enum(["accepted", "declined"], {
    message: "Status must be either accepted or declined",
  }),
});

export const blockInputSchema = z.object({
  blockedId: z.string().min(1, "Blocked user ID is required"),
});

export const blockSchema = blockInputSchema.extend({
  blockerId: z.union([z.string(), z.any()]),
  createdAt: z.date(),
});

export const peerQuerySchema = z.object({
  topic: z.string().optional(),
  level: z.enum(LEVELS).optional(),
  minDays: z.coerce.number().min(0).optional(),
  day: z.enum(DAYS).optional(),
  slot: z.enum(SLOTS).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export type ProfileInput = z.infer<typeof profileInputSchema>;
export type StudyRequestInput = z.infer<typeof studyRequestInputSchema>;
export type MessageInput = z.infer<typeof messageInputSchema>;
export type ScheduleInput = z.infer<typeof scheduleInputSchema>;
export type ReportInput = z.infer<typeof reportInputSchema>;
export type BlockInput = z.infer<typeof blockInputSchema>;
export type PeerQueryInput = z.infer<typeof peerQuerySchema>;
