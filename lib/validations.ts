import { z } from 'zod'

export const signUpSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(20, 'Username must be 20 characters or less')
    .regex(/^[a-zA-Z0-9_]+$/, 'Only letters, numbers and underscores allowed'),
  agreed: z.literal(true, { errorMap: () => ({ message: 'You must agree to the community guidelines' }) }),
})

export const signInSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

export const resetPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email'),
})

export const postSchema = z.object({
  content: z
    .string()
    .min(1, 'Post cannot be empty')
    .max(2000, 'Post is too long (max 2000 characters)'),
  circle_id: z.string().uuid(),
})

export const replySchema = z.object({
  content: z
    .string()
    .min(1, 'Reply cannot be empty')
    .max(1000, 'Reply is too long (max 1000 characters)'),
  post_id: z.string().uuid(),
  parent_reply_id: z.string().uuid().optional(),
})

export const checkinSchema = z.object({
  mood: z.number().int().min(1).max(5),
  tags: z.array(z.string()).max(5, 'Max 5 tags'),
  note: z.string().max(1000, 'Note is too long').optional(),
})

export const reflectionSchema = z.object({
  went_okay: z.string().max(500, 'Too long (max 500 chars)').optional(),
  small_try: z.string().max(500, 'Too long (max 500 chars)').optional(),
})

export const profileUpdateSchema = z.object({
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(20, 'Username must be 20 characters or less')
    .regex(/^[a-zA-Z0-9_]+$/, 'Only letters, numbers and underscores allowed'),
  avatar_emoji: z.string().emoji().optional(),
})

export const reportSchema = z.object({
  reason: z.string().min(10, 'Please describe the issue (min 10 chars)').max(500),
  post_id: z.string().uuid().optional(),
  reply_id: z.string().uuid().optional(),
})

export const counsellorRequestSchema = z.object({
  topic: z.string().min(3, 'Please describe your topic').max(200),
  note: z.string().max(500).optional(),
})

export const eventSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().min(10).max(2000),
  event_type: z.enum(['event', 'challenge', 'group_project']),
  location: z.string().max(200).optional(),
  event_date: z.string().datetime(),
  buddy_matching_enabled: z.boolean().default(true),
})

export const moderationActionSchema = z.object({
  report_id: z.string().uuid(),
  action: z.enum(['hide_content', 'remove_content', 'warn_user', 'suspend_user', 'dismiss', 'resolve']),
  moderator_note: z.string().max(500).optional(),
})
