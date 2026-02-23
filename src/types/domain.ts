import { z } from 'zod';

/**
 * User Schema
 * Represents a user in the system
 */
export const UserSchema = z.object({
  id: z.number(),
  email: z.string().email(),
  username: z.string(),
  avatar_url: z.string().url().nullable().optional(),
});

export type User = z.infer<typeof UserSchema>;

/**
 * Group Schema
 * Represents a challenge group instance
 */
export const GroupSchema = z.object({
  id: z.number(),
  title: z.string().optional(),
  start_date: z.string(), // ISO 8601 date or datetime string
  integrity_score: z.string(),
  rules: z.record(z.any()),
});

export type Group = z.infer<typeof GroupSchema>;

/**
 * GroupStep Schema
 * Represents a step in a group's challenge stack
 * Note: status is a derived field computed on the client/backend, not stored in DB
 */
export const GroupStepSchema = z.object({
  id: z.number(),
  title: z.string(),
  position: z.number().int(),
  status: z.enum(['pending', 'completed', 'missed']),
  requirements: z.record(z.any()),
  /** Set when active-stack returns completed_today; used to discard (uncheck) the log */
  today_log_id: z.number().nullable().optional(),
});

export type GroupStep = z.infer<typeof GroupStepSchema>;

/**
 * ProgressLog Schema
 * Represents a logged progress entry for a group step
 */
export const ProgressLogSchema = z.object({
  id: z.number(),
  value: z.number(),
  proof_url: z.string().url().optional(),
  occurred_at: z.string().datetime(),
});

export type ProgressLog = z.infer<typeof ProgressLogSchema>;

/**
 * AuthResponse Schema
 * Response from authentication endpoints (login/signup)
 */
export const AuthResponseSchema = z.object({
  token: z.string(),
  refresh_token: z.string(),
  user: UserSchema,
});

export type AuthResponse = z.infer<typeof AuthResponseSchema>;
