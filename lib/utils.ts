import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { formatDistanceToNow, format, startOfWeek } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function timeAgo(date: string | Date): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}

export function formatDate(date: string | Date): string {
  return format(new Date(date), 'MMM d, yyyy')
}

export function formatDateTime(date: string | Date): string {
  return format(new Date(date), 'MMM d, yyyy • h:mm a')
}

export function getWeekStart(date: Date = new Date()): string {
  return format(startOfWeek(date, { weekStartsOn: 1 }), 'yyyy-MM-dd')
}

export function moodLabel(mood: number): string {
  const labels = ['', 'Very Low', 'Low', 'Okay', 'Good', 'Great']
  return labels[mood] ?? 'Unknown'
}

export function moodEmoji(mood: number): string {
  const emojis = ['', '😔', '😕', '😐', '🙂', '😊']
  return emojis[mood] ?? '❓'
}

export function moodColor(mood: number): string {
  const colors = ['', 'text-red-500', 'text-orange-400', 'text-yellow-400', 'text-green-400', 'text-teal-500']
  return colors[mood] ?? 'text-gray-400'
}

export function moodBg(mood: number): string {
  const colors = ['', 'bg-red-100 dark:bg-red-900/30', 'bg-orange-100 dark:bg-orange-900/30', 'bg-yellow-100 dark:bg-yellow-900/30', 'bg-green-100 dark:bg-green-900/30', 'bg-teal-100 dark:bg-teal-900/30']
  return colors[mood] ?? 'bg-gray-100'
}

export const MOOD_TAGS = [
  'academics', 'social', 'family', 'health', 'career',
  'sleep', 'creativity', 'exercise', 'friendship', 'loneliness',
  'anxiety', 'motivation', 'gratitude', 'stress', 'progress',
]

export const CIRCLE_COLORS: Record<string, string> = {
  purple: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800',
  orange: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800',
  blue:   'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
  teal:   'bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800',
  green:  'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800',
  pink:   'bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300 border-pink-200 dark:border-pink-800',
}

export const EVENT_TYPE_LABELS: Record<string, string> = {
  event: 'Event',
  challenge: 'Wellness Challenge',
  group_project: 'Group Project',
}

// Simple rate limiter store (in-memory, per request — use Redis in production)
const rateLimitStore = new Map<string, { count: number; resetAt: number }>()

export function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now()
  const existing = rateLimitStore.get(key)

  if (!existing || now > existing.resetAt) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs })
    return true
  }

  if (existing.count >= maxRequests) {
    return false
  }

  existing.count++
  return true
}
