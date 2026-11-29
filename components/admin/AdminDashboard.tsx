'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, Badge } from '@/components/ui/Card'
import { Input, Textarea } from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { timeAgo, formatDateTime } from '@/lib/utils'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import type { Circle, Event } from '@/types/database'

interface CounsellorReq {
  id: string
  topic: string
  note: string | null
  status: string
  created_at: string
  user?: { username: string } | null
}

export default function AdminDashboard({
  userId,
  initialRequests,
  initialCircles,
  initialEvents,
}: {
  userId: string
  initialRequests: CounsellorReq[]
  initialCircles: Circle[]
  initialEvents: Event[]
}) {
  const [tab, setTab] = useState<'requests' | 'circles' | 'events'>('requests')
  const [requests, setRequests] = useState(initialRequests)
  const [circleName, setCircleName] = useState('')
  const [circleDesc, setCircleDesc] = useState('')
  const [circleIcon, setCircleIcon] = useState('🌿')
  const [eventTitle, setEventTitle] = useState('')
  const [eventDesc, setEventDesc] = useState('')
  const [eventLocation, setEventLocation] = useState('')
  const [eventDate, setEventDate] = useState('')
  const [loading, setLoading] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  async function updateRequestStatus(id: string, status: 'in_progress' | 'resolved') {
    const { error } = await supabase.from('counsellor_requests').update({ status }).eq('id', id)
    if (error) toast.error('Failed')
    else {
      setRequests(prev => prev.map(r => (r.id === id ? { ...r, status } : r)))
      toast.success(`Marked ${status}`)
    }
  }

  async function createCircle(e: React.FormEvent) {
    e.preventDefault()
    if (!circleName.trim() || !circleDesc.trim()) return
    setLoading(true)
    const { error } = await supabase.from('circles').insert({
      name: circleName.trim(),
      description: circleDesc.trim(),
      icon: circleIcon || '🌿',
      created_by: userId,
    })
    if (error) toast.error(error.message)
    else {
      toast.success('Circle created!')
      setCircleName('')
      setCircleDesc('')
      router.refresh()
    }
    setLoading(false)
  }

  async function createEvent(e: React.FormEvent) {
    e.preventDefault()
    if (!eventTitle.trim() || !eventDesc.trim() || !eventDate) return
    setLoading(true)
    const { error } = await supabase.from('events').insert({
      title: eventTitle.trim(),
      description: eventDesc.trim(),
      location: eventLocation.trim() || null,
      event_date: new Date(eventDate).toISOString(),
      event_type: 'event',
      created_by: userId,
    })
    if (error) toast.error(error.message)
    else {
      toast.success('Event created!')
      setEventTitle('')
      setEventDesc('')
      setEventLocation('')
      setEventDate('')
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <div>
      <div className="flex gap-2 mb-6 bg-teal-50 dark:bg-teal-950 p-1 rounded-xl">
        {(['requests', 'circles', 'events'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2 text-sm font-medium rounded-lg capitalize transition-colors ${
              tab === t
                ? 'bg-white dark:bg-gray-900 text-teal-700 dark:text-teal-300 shadow-sm'
                : 'text-gray-500'
            }`}
          >
            {t === 'requests' ? `Counsellor Requests (${requests.length})` : t}
          </button>
        ))}
      </div>

      {tab === 'requests' && (
        <div className="space-y-3">
          {requests.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-8">No counsellor requests yet.</p>
          ) : (
            requests.map(r => (
              <Card key={r.id}>
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant={r.status === 'pending' ? 'warning' : r.status === 'resolved' ? 'success' : 'info'}>
                      {r.status}
                    </Badge>
                    <span className="text-xs text-gray-400">
                      {r.user?.username ?? 'Anonymous'} • {timeAgo(r.created_at)}
                    </span>
                  </div>
                  <p className="font-medium text-sm text-gray-800 dark:text-gray-200">{r.topic}</p>
                  {r.note && <p className="text-xs text-gray-500">{r.note}</p>}
                  {r.status !== 'resolved' && (
                    <div className="flex gap-2 pt-1">
                      {r.status === 'pending' && (
                        <Button size="sm" variant="outline" onClick={() => updateRequestStatus(r.id, 'in_progress')}>
                          Mark In Progress
                        </Button>
                      )}
                      <Button size="sm" onClick={() => updateRequestStatus(r.id, 'resolved')}>
                        Resolve
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {tab === 'circles' && (
        <div className="space-y-6">
          <Card>
            <CardContent className="p-5">
              <h2 className="font-semibold text-sm mb-3">Create New Circle</h2>
              <form onSubmit={createCircle} className="space-y-3">
                <div className="grid grid-cols-4 gap-3">
                  <Input label="Icon" value={circleIcon} onChange={e => setCircleIcon(e.target.value)} maxLength={4} />
                  <div className="col-span-3">
                    <Input label="Circle Name" value={circleName} onChange={e => setCircleName(e.target.value)} placeholder="e.g. Mindfulness" />
                  </div>
                </div>
                <Textarea label="Description" value={circleDesc} onChange={e => setCircleDesc(e.target.value)} rows={2} />
                <Button type="submit" loading={loading} size="sm">Create Circle</Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-2">
            {initialCircles.map(c => (
              <Card key={c.id}>
                <CardContent className="p-3 flex items-center gap-3">
                  <span className="text-xl">{c.icon}</span>
                  <div>
                    <p className="text-sm font-medium">{c.name}</p>
                    <p className="text-xs text-gray-500">{c.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === 'events' && (
        <div className="space-y-6">
          <Card>
            <CardContent className="p-5">
              <h2 className="font-semibold text-sm mb-3">Create Campus Event</h2>
              <form onSubmit={createEvent} className="space-y-3">
                <Input label="Title" value={eventTitle} onChange={e => setEventTitle(e.target.value)} placeholder="e.g. Morning Walk & Chai" />
                <Textarea label="Description" value={eventDesc} onChange={e => setEventDesc(e.target.value)} rows={2} />
                <div className="grid sm:grid-cols-2 gap-3">
                  <Input label="Location" value={eventLocation} onChange={e => setEventLocation(e.target.value)} placeholder="Campus Lawn" />
                  <Input label="Date & Time" type="datetime-local" value={eventDate} onChange={e => setEventDate(e.target.value)} />
                </div>
                <Button type="submit" loading={loading} size="sm">Create Event</Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-2">
            {initialEvents.map(ev => (
              <Card key={ev.id}>
                <CardContent className="p-3">
                  <p className="text-sm font-medium">{ev.title}</p>
                  <p className="text-xs text-gray-500">{formatDateTime(ev.event_date)} {ev.location ? `• ${ev.location}` : ''}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
