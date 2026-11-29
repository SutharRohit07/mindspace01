'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, Badge } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { formatDateTime, EVENT_TYPE_LABELS } from '@/lib/utils'
import { MapPin, Calendar, Users, MessageSquare } from 'lucide-react'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import type { Event } from '@/types/database'
import BuddyChatModal from '@/components/events/BuddyChatModal'

export default function EventCard({
  event,
  userId,
  rsvpCount,
  userRsvp,
  buddyRequestId,
}: {
  event: Event
  userId: string
  rsvpCount: number
  userRsvp: { id: string; wants_buddy: boolean } | null
  buddyRequestId: string | null
}) {
  const [loading, setLoading] = useState(false)
  const [showChat, setShowChat] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  async function handleRsvp(wantsBuddy: boolean) {
    setLoading(true)
    try {
      if (userRsvp) {
        const { error } = await supabase
          .from('event_rsvps')
          .delete()
          .eq('id', userRsvp.id)
        if (error) throw error
        toast.success('RSVP removed')
      } else {
        const { error } = await supabase
          .from('event_rsvps')
          .insert({ event_id: event.id, user_id: userId, wants_buddy: wantsBuddy })
        if (error) throw error

        // If wants buddy, try to match with another attendee who wants a buddy
        if (wantsBuddy) {
          const { data: candidates } = await supabase
            .from('event_rsvps')
            .select('user_id')
            .eq('event_id', event.id)
            .eq('wants_buddy', true)
            .neq('user_id', userId)
            .limit(1)

          if (candidates && candidates.length > 0) {
            const otherId = candidates[0].user_id
            const [u1, u2] = userId < otherId ? [userId, otherId] : [otherId, userId]
            await supabase.from('buddy_requests').upsert(
              { event_id: event.id, user1_id: u1, user2_id: u2, status: 'active' },
              { onConflict: 'event_id,user1_id,user2_id' }
            )
            toast.success('Matched with a buddy! Click "Buddy Chat" to say hi 🤝')
          } else {
            toast.success('RSVP saved! We\'ll match you when another buddy joins.')
          }
        } else {
          toast.success('RSVP confirmed! 📅')
        }
      }
      router.refresh()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to update RSVP')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Card>
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-2 mb-2">
            <Badge variant={event.event_type === 'challenge' ? 'success' : event.event_type === 'group_project' ? 'info' : 'default'}>
              {EVENT_TYPE_LABELS[event.event_type] ?? event.event_type}
            </Badge>
            <span className="flex items-center gap-1 text-xs text-gray-400">
              <Users size={12} />
              {rsvpCount} going
            </span>
          </div>

          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-1">{event.title}</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 leading-relaxed">{event.description}</p>

          <div className="flex flex-wrap gap-4 text-xs text-gray-500 mb-4">
            <span className="flex items-center gap-1">
              <Calendar size={13} />
              {formatDateTime(event.event_date)}
            </span>
            {event.location && (
              <span className="flex items-center gap-1">
                <MapPin size={13} />
                {event.location}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {userRsvp ? (
              <>
                <Button size="sm" variant="outline" onClick={() => handleRsvp(false)} loading={loading}>
                  Cancel RSVP
                </Button>
                {buddyRequestId && (
                  <Button size="sm" onClick={() => setShowChat(true)}>
                    <MessageSquare size={14} />
                    Buddy Chat
                  </Button>
                )}
              </>
            ) : (
              <>
                <Button size="sm" onClick={() => handleRsvp(false)} loading={loading}>
                  RSVP
                </Button>
                {event.buddy_matching_enabled && (
                  <Button size="sm" variant="secondary" onClick={() => handleRsvp(true)} loading={loading}>
                    RSVP + Find a Buddy 🤝
                  </Button>
                )}
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {showChat && buddyRequestId && (
        <BuddyChatModal
          buddyRequestId={buddyRequestId}
          userId={userId}
          eventTitle={event.title}
          onClose={() => setShowChat(false)}
        />
      )}
    </>
  )
}
