'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent } from '@/components/ui/Card'
import { Textarea } from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import toast from 'react-hot-toast'
import type { WeeklyReflection } from '@/types/database'

export default function ReflectionForm({
  userId,
  weekStart,
  existing,
}: {
  userId: string
  weekStart: string
  existing: WeeklyReflection | null
}) {
  const [wentOkay, setWentOkay] = useState(existing?.went_okay ?? '')
  const [smallTry, setSmallTry] = useState(existing?.small_try ?? '')
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  async function handleSave() {
    setLoading(true)
    try {
      if (existing) {
        const { error } = await supabase
          .from('weekly_reflections')
          .update({ went_okay: wentOkay || null, small_try: smallTry || null })
          .eq('id', existing.id)
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('weekly_reflections')
          .insert({
            user_id: userId,
            week_start: weekStart,
            went_okay: wentOkay || null,
            small_try: smallTry || null,
          })
        if (error) throw error
      }
      toast.success('Reflection saved 🌱')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to save')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardContent className="p-5 space-y-4">
        <Textarea
          label="What went okay this week?"
          placeholder="Even small things count — a good conversation, finishing a task, getting enough rest…"
          value={wentOkay}
          onChange={e => setWentOkay(e.target.value)}
          rows={2}
          charCount={wentOkay.length}
          maxCount={500}
        />
        <Textarea
          label="One small thing to try next week"
          placeholder="Keep it gentle and realistic…"
          value={smallTry}
          onChange={e => setSmallTry(e.target.value)}
          rows={2}
          charCount={smallTry.length}
          maxCount={500}
        />
        <Button onClick={handleSave} loading={loading} className="w-full">
          {existing ? 'Update Reflection' : 'Save Reflection'}
        </Button>
      </CardContent>
    </Card>
  )
}
