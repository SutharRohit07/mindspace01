'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Button from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Input'
import toast from 'react-hot-toast'

export default function ReportModal({
  postId,
  replyId,
  reporterId,
  onClose,
}: {
  postId?: string
  replyId?: string
  reporterId: string
  onClose: () => void
}) {
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  async function handleSubmit() {
    if (reason.length < 10) {
      toast.error('Please describe the issue (at least 10 characters)')
      return
    }
    setLoading(true)
    const payload: Record<string, unknown> = {
      reporter_id: reporterId,
      reason,
    }
    if (postId) payload.post_id = postId
    if (replyId) payload.reply_id = replyId

    const { error } = await supabase.from('reports').insert(payload)
    if (error) {
      toast.error('Failed to submit report')
    } else {
      toast.success('Report submitted. Thank you for keeping the community safe.')
      onClose()
    }
    setLoading(false)
  }

  return (
    <div
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-gray-900 rounded-2xl max-w-sm w-full p-5 shadow-xl"
        onClick={e => e.stopPropagation()}
      >
        <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-1">Report Content</h3>
        <p className="text-xs text-gray-500 mb-4">
          Reports are reviewed by moderators. Please describe what&apos;s wrong.
        </p>
        <Textarea
          label="Reason"
          placeholder="e.g. This post contains bullying / harmful content…"
          value={reason}
          onChange={e => setReason(e.target.value)}
          rows={3}
          charCount={reason.length}
          maxCount={500}
        />
        <div className="flex gap-2 mt-4">
          <Button size="sm" onClick={handleSubmit} loading={loading}>Submit Report</Button>
          <Button size="sm" variant="ghost" onClick={onClose}>Cancel</Button>
        </div>
      </div>
    </div>
  )
}
