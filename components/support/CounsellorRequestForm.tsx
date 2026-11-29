'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent } from '@/components/ui/Card'
import { Input, Textarea } from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import toast from 'react-hot-toast'

export default function CounsellorRequestForm({ userId }: { userId: string }) {
  const [topic, setTopic] = useState('')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (topic.trim().length < 3) {
      toast.error('Please enter a topic (at least 3 characters)')
      return
    }
    setLoading(true)
    const { error } = await supabase.from('counsellor_requests').insert({
      user_id: userId,
      topic: topic.trim(),
      note: note.trim() || null,
    })
    if (error) {
      toast.error('Failed to submit request')
    } else {
      setSubmitted(true)
      setTopic('')
      setNote('')
      toast.success('Request sent to the campus counselling team 💚')
    }
    setLoading(false)
  }

  return (
    <Card>
      <CardContent className="p-5">
        {submitted ? (
          <div className="text-center py-4">
            <p className="text-sm font-medium text-teal-700 dark:text-teal-300 mb-2">
              ✅ Your request has been received
            </p>
            <p className="text-xs text-gray-500 mb-3">
              Only your anonymous username is shared with the counselling team.
            </p>
            <Button size="sm" variant="outline" onClick={() => setSubmitted(false)}>
              Submit another request
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="What would you like to talk about?"
              placeholder="e.g. Exam stress, feeling overwhelmed, adjusting to campus"
              value={topic}
              onChange={e => setTopic(e.target.value)}
              maxLength={200}
            />
            <Textarea
              label="Optional note"
              placeholder="Any context or preferred timings…"
              value={note}
              onChange={e => setNote(e.target.value)}
              rows={2}
              charCount={note.length}
              maxCount={500}
            />
            <Button type="submit" loading={loading} className="w-full">
              Send Request Anonymously
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  )
}
