'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Textarea } from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { contentFilter, detectCrisis } from '@/lib/safety'
import CrisisBanner from '@/components/ui/CrisisBanner'
import { checkRateLimit } from '@/lib/utils'
import toast from 'react-hot-toast'

export default function PostComposer({ circleId, userId }: { circleId: string; userId: string }) {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [showCrisis, setShowCrisis] = useState(false)
  const supabase = createClient()

  async function handlePost() {
    if (!content.trim()) return

    // Rate limit: 5 posts per minute
    if (!checkRateLimit(`post:${userId}`, 5, 60_000)) {
      toast.error('You\'re posting too fast. Please wait a moment.')
      return
    }

    // Content filter
    const filter = contentFilter(content)
    if (filter.blocked) {
      toast.error(filter.reason ?? 'Your post contains inappropriate content.', { duration: 6000 })
      return
    }

    // Crisis detection
    if (detectCrisis(content)) {
      setShowCrisis(true)
    }

    setLoading(true)
    try {
      const { error } = await supabase.from('posts').insert({
        circle_id: circleId,
        author_id: userId,
        content: content.trim(),
      })
      if (error) throw error
      setContent('')
      toast.success('Posted! 🌿')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to post')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {showCrisis && <CrisisBanner />}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-teal-100 dark:border-teal-900 p-4 mb-6 shadow-sm">
        <Textarea
          placeholder="Share something with this circle… (anonymous)"
          value={content}
          onChange={e => setContent(e.target.value)}
          rows={3}
          charCount={content.length}
          maxCount={2000}
          className="mb-3"
          aria-label="Write a post"
        />
        <div className="flex justify-between items-center">
          <p className="text-xs text-gray-400">Only your username is shown. Be kind 💚</p>
          <Button
            onClick={handlePost}
            loading={loading}
            disabled={!content.trim() || content.length > 2000}
            size="sm"
          >
            Post
          </Button>
        </div>
      </div>
    </>
  )
}
