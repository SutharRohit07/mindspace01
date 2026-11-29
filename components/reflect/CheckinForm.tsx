'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent } from '@/components/ui/Card'
import { Textarea } from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { moodLabel, moodEmoji, moodColor, MOOD_TAGS, cn } from '@/lib/utils'
import { detectCrisis, moodIsCrisis } from '@/lib/safety'
import CrisisBanner from '@/components/ui/CrisisBanner'
import toast from 'react-hot-toast'
import type { Checkin } from '@/types/database'

export default function CheckinForm({
  userId,
  existingCheckin,
  today,
}: {
  userId: string
  existingCheckin: Checkin | null
  today: string
}) {
  const [mood, setMood] = useState<number>(existingCheckin?.mood ?? 0)
  const [selectedTags, setSelectedTags] = useState<string[]>(existingCheckin?.tags ?? [])
  const [note, setNote] = useState(existingCheckin?.note ?? '')
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(!!existingCheckin)
  const [showCrisis, setShowCrisis] = useState(false)
  const supabase = createClient()

  function toggleTag(tag: string) {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : prev.length < 5 ? [...prev, tag] : prev
    )
  }

  async function handleSave() {
    if (!mood) { toast.error('Please select a mood'); return }

    if (moodIsCrisis(mood) || detectCrisis(note)) setShowCrisis(true)

    setLoading(true)
    try {
      if (existingCheckin) {
        const { error } = await supabase
          .from('checkins')
          .update({ mood, tags: selectedTags, note: note || null })
          .eq('id', existingCheckin.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('checkins').insert({
          user_id: userId,
          mood,
          tags: selectedTags,
          note: note || null,
          checked_in_at: today,
        })
        if (error) throw error
      }
      setSaved(true)
      toast.success('Check-in saved 💚')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to save')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {showCrisis && <CrisisBanner />}
      <Card>
        <CardContent className="p-5">
          {saved && !loading && (
            <p className="text-xs text-teal-600 dark:text-teal-400 mb-3 font-medium">✅ Check-in saved for today</p>
          )}

          {/* Mood scale */}
          <div className="mb-5">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              How are you feeling right now?
            </p>
            <div className="flex justify-between gap-2">
              {[1, 2, 3, 4, 5].map(m => (
                <button
                  key={m}
                  onClick={() => setMood(m)}
                  aria-label={`Mood ${moodLabel(m)}`}
                  aria-pressed={mood === m}
                  className={cn(
                    'flex-1 flex flex-col items-center gap-1 py-3 rounded-xl border-2 transition-all text-2xl',
                    mood === m
                      ? 'border-teal-400 bg-teal-50 dark:bg-teal-900/40 scale-105 shadow-sm'
                      : 'border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-teal-200'
                  )}
                >
                  <span>{moodEmoji(m)}</span>
                  <span className={`text-xs font-medium ${mood === m ? moodColor(m) : 'text-gray-400'}`}>
                    {moodLabel(m)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div className="mb-4">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              What&apos;s on your mind? <span className="text-xs text-gray-400">(up to 5)</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {MOOD_TAGS.map(tag => (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  aria-pressed={selectedTags.includes(tag)}
                  className={cn(
                    'px-3 py-1 rounded-full text-xs transition-all border',
                    selectedTags.includes(tag)
                      ? 'bg-teal-100 dark:bg-teal-900 border-teal-300 dark:border-teal-700 text-teal-700 dark:text-teal-300'
                      : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-teal-200'
                  )}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Private note */}
          <Textarea
            label="Private note (optional)"
            placeholder="Anything you want to remember about today…"
            value={note}
            onChange={e => setNote(e.target.value)}
            rows={3}
            charCount={note.length}
            maxCount={1000}
            hint="Only you can see this"
          />

          <Button
            onClick={handleSave}
            loading={loading}
            disabled={!mood}
            className="w-full mt-4"
          >
            {saved ? 'Update Check-in' : 'Save Check-in'}
          </Button>
        </CardContent>
      </Card>
    </>
  )
}
