import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { EmptyState } from '@/components/ui/Card'
import EventCard from '@/components/events/EventCard'

export default async function EventsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/')

  const { data: events } = await supabase
    .from('events')
    .select('*')
    .eq('is_active', true)
    .order('event_date', { ascending: true })

  const { data: rsvps } = await supabase
    .from('event_rsvps')
    .select('*')

  const { data: buddyMatches } = await supabase
    .from('buddy_requests')
    .select('*')
    .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`)
    .eq('status', 'active')

  const rsvpCountMap: Record<string, number> = {}
  const userRsvpMap: Record<string, { id: string; wants_buddy: boolean }> = {}

  rsvps?.forEach(r => {
    rsvpCountMap[r.event_id] = (rsvpCountMap[r.event_id] ?? 0) + 1
    if (r.user_id === user.id) {
      userRsvpMap[r.event_id] = { id: r.id, wants_buddy: r.wants_buddy }
    }
  })

  const buddyMap: Record<string, string> = {}
  buddyMatches?.forEach(b => {
    buddyMap[b.event_id] = b.id
  })

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-teal-800 dark:text-teal-200">Campus Challenges & Events 🎯</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          RSVP to activities, join wellness challenges, or opt in to find an anonymous buddy.
        </p>
      </div>

      {!events || events.length === 0 ? (
        <EmptyState
          icon="📅"
          title="No upcoming events"
          description="Check back soon — moderators and admins can post new campus events and challenges."
        />
      ) : (
        <div className="space-y-4">
          {events.map(event => (
            <EventCard
              key={event.id}
              event={event}
              userId={user.id}
              rsvpCount={rsvpCountMap[event.id] ?? 0}
              userRsvp={userRsvpMap[event.id] ?? null}
              buddyRequestId={buddyMap[event.id] ?? null}
            />
          ))}
        </div>
      )}
    </div>
  )
}
