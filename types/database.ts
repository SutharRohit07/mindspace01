// Minimal database types — full generation via `supabase gen types typescript`
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: Partial<Profile>
        Update: Partial<Profile>
      }
      circles: {
        Row: Circle
        Insert: Partial<Circle>
        Update: Partial<Circle>
      }
      circle_members: {
        Row: CircleMember
        Insert: Partial<CircleMember>
        Update: Partial<CircleMember>
      }
      posts: {
        Row: Post
        Insert: Partial<Post>
        Update: Partial<Post>
      }
      replies: {
        Row: Reply
        Insert: Partial<Reply>
        Update: Partial<Reply>
      }
      reactions: {
        Row: Reaction
        Insert: Partial<Reaction>
        Update: Partial<Reaction>
      }
      reports: {
        Row: Report
        Insert: Partial<Report>
        Update: Partial<Report>
      }
      checkins: {
        Row: Checkin
        Insert: Partial<Checkin>
        Update: Partial<Checkin>
      }
      weekly_reflections: {
        Row: WeeklyReflection
        Insert: Partial<WeeklyReflection>
        Update: Partial<WeeklyReflection>
      }
      events: {
        Row: Event
        Insert: Partial<Event>
        Update: Partial<Event>
      }
      event_rsvps: {
        Row: EventRsvp
        Insert: Partial<EventRsvp>
        Update: Partial<EventRsvp>
      }
      buddy_requests: {
        Row: BuddyRequest
        Insert: Partial<BuddyRequest>
        Update: Partial<BuddyRequest>
      }
      buddy_messages: {
        Row: BuddyMessage
        Insert: Partial<BuddyMessage>
        Update: Partial<BuddyMessage>
      }
      support_resources: {
        Row: SupportResource
        Insert: Partial<SupportResource>
        Update: Partial<SupportResource>
      }
      counsellor_requests: {
        Row: CounsellorRequest
        Insert: Partial<CounsellorRequest>
        Update: Partial<CounsellorRequest>
      }
    }
    Functions: {
      get_my_role: {
        Args: Record<string, never>
        Returns: string
      }
    }
  }
}

export interface Profile {
  id: string
  username: string
  avatar_emoji: string
  role: 'student' | 'moderator' | 'admin'
  is_suspended: boolean
  created_at: string
  updated_at: string
}

export interface Circle {
  id: string
  name: string
  description: string
  icon: string
  color: string
  created_by: string | null
  is_active: boolean
  created_at: string
}

export interface CircleMember {
  id: string
  circle_id: string
  user_id: string
  joined_at: string
}

export interface Post {
  id: string
  circle_id: string
  author_id: string
  content: string
  is_hidden: boolean
  edited_at: string | null
  created_at: string
  // Joined fields
  author?: Profile
  reaction_count?: number
  reply_count?: number
  user_reacted?: boolean
}

export interface Reply {
  id: string
  post_id: string
  author_id: string
  content: string
  parent_reply_id: string | null
  is_hidden: boolean
  edited_at: string | null
  created_at: string
  author?: Profile
  reaction_count?: number
  user_reacted?: boolean
}

export interface Reaction {
  id: string
  user_id: string
  post_id: string | null
  reply_id: string | null
  created_at: string
}

export interface Report {
  id: string
  reporter_id: string
  post_id: string | null
  reply_id: string | null
  reason: string
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed'
  moderator_id: string | null
  moderator_note: string | null
  created_at: string
  resolved_at: string | null
  reporter?: Profile
  post?: Post
  reply?: Reply
}

export interface Checkin {
  id: string
  user_id: string
  mood: 1 | 2 | 3 | 4 | 5
  tags: string[]
  note: string | null
  checked_in_at: string
  created_at: string
}

export interface WeeklyReflection {
  id: string
  user_id: string
  week_start: string
  went_okay: string | null
  small_try: string | null
  created_at: string
  updated_at: string
}

export interface Event {
  id: string
  title: string
  description: string
  event_type: 'event' | 'challenge' | 'group_project'
  location: string | null
  event_date: string
  created_by: string | null
  is_active: boolean
  buddy_matching_enabled: boolean
  created_at: string
  rsvp_count?: number
  user_rsvp?: EventRsvp | null
}

export interface EventRsvp {
  id: string
  event_id: string
  user_id: string
  wants_buddy: boolean
  created_at: string
}

export interface BuddyRequest {
  id: string
  event_id: string
  user1_id: string
  user2_id: string
  status: 'active' | 'ended'
  created_at: string
  event?: Event
  user1?: Profile
  user2?: Profile
}

export interface BuddyMessage {
  id: string
  buddy_request_id: string
  sender_id: string
  content: string
  created_at: string
  sender?: Profile
}

export interface SupportResource {
  id: string
  name: string
  resource_type: 'hotline' | 'counsellor' | 'emergency' | 'online'
  phone: string | null
  email: string | null
  url: string | null
  description: string | null
  timings: string | null
  is_verified: boolean
  display_order: number
  created_at: string
}

export interface CounsellorRequest {
  id: string
  user_id: string
  topic: string
  note: string | null
  status: 'pending' | 'in_progress' | 'resolved'
  created_at: string
  user?: Profile
}
