import { z } from "zod";

export const createSessionSchema = z.object({
  roomName: z.string().optional(),
  userId: z.string(),
  sessionType: z.enum(["learning", "class"]).default("learning"),
  // Class session metadata (only for class sessions)
  standard: z.number().optional(),
  subject: z.string().optional(),
  chapter: z.string().optional(),
  startTime: z.date().optional(),
  endTime: z.date().optional(),
  status: z.enum(["active", "completed", "cancelled"]).default("active"),
  feedback: z.array(z.object({
    type: z.enum(["positive", "negative", "neutral"]),
    title: z.string(),
    content: z.string(),
    timestamp: z.date().default(() => new Date())
  })).optional(),
  chatHistory: z.array(z.object({
    message: z.string(),
    sender: z.string(),
    timestamp: z.date().default(() => new Date())
  })).optional()
});

export const updateSessionSchema = createSessionSchema.partial();

export const sessionResponseSchema = createSessionSchema.extend({
  id: z.string(),
  createdAt: z.date(),
  updatedAt: z.date()
});

export type CreateSessionInput = z.infer<typeof createSessionSchema>;
export type UpdateSessionInput = z.infer<typeof updateSessionSchema>;
export type SessionResponse = z.infer<typeof sessionResponseSchema>; 